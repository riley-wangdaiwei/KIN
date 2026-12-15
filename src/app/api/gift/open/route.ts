import { createHmac } from "node:crypto";
import { NextResponse } from "next/server";
import {
  evaluateGiftCode,
  normalizeCode,
  type GiftCodeRow,
} from "@/features/gift-codes/gift-codes";
import { getServiceSupabase } from "@/lib/supabase/service";

// Look up a printed card's code. The gift URL is only ever sent once the
// gift is open; missing and unassigned codes answer identically. Wrong
// tries are rate limited per hashed IP: 5 failures per 10 minutes.

const MAX_FAILURES = 5;
const WINDOW_MS = 10 * 60 * 1000;

function json(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store, private" },
  });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    code?: unknown;
  } | null;
  const code = normalizeCode(body?.code);
  if (!code) {
    return json({ state: "not_found" });
  }

  const supabase = getServiceSupabase();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabase || !serviceRoleKey) {
    return json({ error: "Gift opening is not configured yet." }, 503);
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip =
    forwardedFor?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const ipHash = createHmac("sha256", serviceRoleKey)
    .update(ip)
    .digest("hex");

  const windowStart = new Date(Date.now() - WINDOW_MS).toISOString();
  const { count, error: countError } = await supabase
    .from("gift_code_attempts")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .eq("success", false)
    .gte("created_at", windowStart);
  if (countError) {
    return json({ error: "Could not check that code." }, 500);
  }
  if ((count ?? 0) >= MAX_FAILURES) {
    return json({ state: "rate_limited" });
  }

  const { data: row, error: lookupError } = await supabase
    .from("gift_codes")
    .select(
      "id,code,status,gift_url,unlock_at,unlock_timezone,recipient_name,giver_name,lines,created_at,updated_at",
    )
    .eq("code", code)
    .maybeSingle();
  if (lookupError) {
    return json({ error: "Could not check that code." }, 500);
  }

  const result = evaluateGiftCode(row as GiftCodeRow | null, new Date());
  const success = result.state !== "not_found";

  // Record the attempt; a bookkeeping failure must not break the page.
  await supabase
    .from("gift_code_attempts")
    .insert({ ip_hash: ipHash, success });

  if (success) {
    // Opportunistic cleanup so the attempts table stays small.
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    await supabase
      .from("gift_code_attempts")
      .delete()
      .lt("created_at", dayAgo);
  }

  return json(result);
}
