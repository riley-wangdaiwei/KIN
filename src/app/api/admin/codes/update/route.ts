import { NextResponse } from "next/server";
import {
  GIFT_CODE_STATUSES,
  type AdminGiftCode,
  type GiftCodeRow,
  type GiftCodeStatus,
} from "@/features/gift-codes/gift-codes";
import { checkAdmin } from "@/lib/admin-auth";
import { getServiceSupabase } from "@/lib/supabase/service";

// Update one gift code: status, gift URL, unlock moment (stored as UTC
// plus the recipient's timezone name), names, and waiting-page lines.

function json(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store, private" },
  });
}

function optionalText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

export async function POST(request: Request) {
  const auth = checkAdmin(request);
  if (!auth.ok) return json({ error: auth.error }, auth.status);

  const supabase = getServiceSupabase();
  if (!supabase) {
    return json({ error: "Gift codes are not configured yet." }, 503);
  }

  const body = (await request.json().catch(() => null)) as {
    id?: unknown;
    status?: unknown;
    giftUrl?: unknown;
    unlockAt?: unknown;
    unlockTimezone?: unknown;
    recipientName?: unknown;
    giverName?: unknown;
    lines?: unknown;
  } | null;

  const id = optionalText(body?.id);
  if (!id) {
    return json({ error: "Missing code id." }, 400);
  }

  const status = body?.status as GiftCodeStatus;
  if (!GIFT_CODE_STATUSES.includes(status)) {
    return json({ error: "Unknown status." }, 400);
  }

  const giftUrl = optionalText(body?.giftUrl);
  if (giftUrl) {
    let parsed: URL;
    try {
      parsed = new URL(giftUrl);
    } catch {
      return json({ error: "Gift URL must be a valid URL." }, 400);
    }
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return json({ error: "Gift URL must start with http:// or https://." }, 400);
    }
  }

  let unlockAt: string | null = null;
  if (typeof body?.unlockAt === "string" && body.unlockAt.trim()) {
    const parsed = new Date(body.unlockAt);
    if (Number.isNaN(parsed.getTime())) {
      return json({ error: "Unlock date is not a valid date." }, 400);
    }
    unlockAt = parsed.toISOString();
  }

  const lines = Array.isArray(body?.lines)
    ? body.lines
        .filter((line): line is string => typeof line === "string")
        .map((line) => line.trim())
        .filter(Boolean)
    : [];

  const { data, error } = await supabase
    .from("gift_codes")
    .update({
      status,
      gift_url: giftUrl,
      unlock_at: unlockAt,
      unlock_timezone: optionalText(body?.unlockTimezone),
      recipient_name: optionalText(body?.recipientName),
      giver_name: optionalText(body?.giverName),
      lines,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select(
      "id,code,status,gift_url,unlock_at,unlock_timezone,recipient_name,giver_name,lines,created_at,updated_at",
    )
    .maybeSingle();
  if (error) {
    return json({ error: "Could not save that code." }, 500);
  }
  if (!data) {
    return json({ error: "That code no longer exists." }, 404);
  }

  const row = data as GiftCodeRow;
  const code: AdminGiftCode = {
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
  return json({ code });
}
