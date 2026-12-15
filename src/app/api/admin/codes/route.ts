import { NextResponse } from "next/server";
import {
  generateCode,
  type AdminGiftCode,
  type GiftCodeRow,
} from "@/features/gift-codes/gift-codes";
import { checkAdmin } from "@/lib/admin-auth";
import { getServiceSupabase } from "@/lib/supabase/service";

// Admin code management: list (newest first) and bulk-generate fresh
// unassigned codes for printing on cards.

const MAX_GENERATE = 500;
const LIST_CAP = 500;

function json(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store, private" },
  });
}

function toAdminCode(row: GiftCodeRow): AdminGiftCode {
  return {
    id: row.id,
    code: row.code,
    status: row.status,
    giftUrl: row.gift_url,
    unlockAt: row.unlock_at,
    unlockTimezone: row.unlock_timezone,
    recipientName: row.recipient_name,
    giverName: row.giver_name,
    lines: row.lines ?? [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function GET(request: Request) {
  const auth = checkAdmin(request);
  if (!auth.ok) return json({ error: auth.error }, auth.status);

  const supabase = getServiceSupabase();
  if (!supabase) {
    return json({ error: "Gift codes are not configured yet." }, 503);
  }

  const { data, error } = await supabase
    .from("gift_codes")
    .select(
      "id,code,status,gift_url,unlock_at,unlock_timezone,recipient_name,giver_name,lines,created_at,updated_at",
    )
    .order("created_at", { ascending: false })
    .limit(LIST_CAP);
  if (error) {
    return json({ error: "Could not load gift codes." }, 500);
  }

  return json({
    codes: (data as GiftCodeRow[]).map(toAdminCode),
  });
}

export async function POST(request: Request) {
  const auth = checkAdmin(request);
  if (!auth.ok) return json({ error: auth.error }, auth.status);

  const supabase = getServiceSupabase();
  if (!supabase) {
    return json({ error: "Gift codes are not configured yet." }, 503);
  }

  const body = (await request.json().catch(() => null)) as {
    count?: unknown;
  } | null;
  const requested = Number(body?.count);
  if (!Number.isFinite(requested) || requested < 1) {
    return json({ error: "Count must be at least 1." }, 400);
  }
  const count = Math.min(Math.floor(requested), MAX_GENERATE);

  // Insert ignoring conflicts, then top up: collisions against existing
  // codes (or within the batch) are simply replaced with fresh draws.
  const created: string[] = [];
  for (let round = 0; round < 10 && created.length < count; round += 1) {
    const needed = count - created.length;
    const batch = Array.from({ length: needed }, () => ({
      code: generateCode(),
    }));
    const { data, error } = await supabase
      .from("gift_codes")
      .upsert(batch, { onConflict: "code", ignoreDuplicates: true })
      .select("code");
    if (error) {
      return json({ error: "Could not generate gift codes." }, 500);
    }
    for (const row of data ?? []) {
      created.push(row.code as string);
    }
  }

  if (created.length < count) {
    return json(
      { error: "Could not generate that many unique codes.", codes: created },
      500,
    );
  }
  return json({ codes: created });
}
