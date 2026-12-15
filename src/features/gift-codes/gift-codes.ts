// Pure domain logic for gift codes: normalization, generation, the
// open/waiting decision, countdown copy, and timezone conversion for the
// admin unlock picker. No UI, no I/O — the API routes and pages compose
// these.

export type GiftCodeStatus = "unassigned" | "scheduled" | "hold" | "open";

export const GIFT_CODE_STATUSES: GiftCodeStatus[] = [
  "unassigned",
  "scheduled",
  "hold",
  "open",
];

// 31 characters, no look-alikes: no 0, O, 1, I, L. Codes are handwritten on
// printed cards, so every character must be unambiguous to read back.
export const CODE_CHARSET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const CODE_LENGTH = 6;

// Accept lowercase, spaces, and dashes (and any other whitespace) from the
// recipient typing the handwritten code.
export function normalizeCode(input: unknown): string {
  if (typeof input !== "string") return "";
  return input.replace(/[\s-]+/g, "").toUpperCase();
}

// Crypto-random code, never sequential. Rejection sampling avoids modulo
// bias: bytes >= 248 (31 * 8) are discarded.
export function generateCode(): string {
  const limit = Math.floor(256 / CODE_CHARSET.length) * CODE_CHARSET.length;
  let code = "";
  while (code.length < CODE_LENGTH) {
    const bytes = new Uint8Array(CODE_LENGTH * 2);
    globalThis.crypto.getRandomValues(bytes);
    for (const byte of bytes) {
      if (byte >= limit) continue;
      code += CODE_CHARSET[byte % CODE_CHARSET.length];
      if (code.length === CODE_LENGTH) break;
    }
  }
  return code;
}

export interface GiftCodeRow {
  id: string;
  code: string;
  status: GiftCodeStatus;
  gift_url: string | null;
  unlock_at: string | null;
  unlock_timezone: string | null;
  recipient_name: string | null;
  giver_name: string | null;
  lines: string[];
  created_at: string;
  updated_at: string;
}

// The full record as the admin API returns it (camelCase). Only ever sent
// to a signed-in admin — never to gift recipients.
export interface AdminGiftCode {
  id: string;
  code: string;
  status: GiftCodeStatus;
  giftUrl: string | null;
  unlockAt: string | null;
  unlockTimezone: string | null;
  recipientName: string | null;
  giverName: string | null;
  lines: string[];
  createdAt: string;
  updatedAt: string;
}

// What POST /api/gift/open may send to the browser. The gift URL appears
// only in the open state; the status never leaves the server.
export type GiftOpenResult =
  | { state: "not_found" }
  | { state: "rate_limited" }
  | {
      state: "waiting";
      recipientName: string | null;
      giverName: string | null;
      lines: string[];
      unlockAt: string | null;
    }
  | {
      state: "open";
      recipientName: string | null;
      giverName: string | null;
      giftUrl: string;
    };

// Decide what a looked-up code shows. `row` is null when the code does not
// exist; unassigned codes answer exactly like missing ones so printed but
// unassigned cards reveal nothing.
export function evaluateGiftCode(
  row: GiftCodeRow | null,
  now: Date,
): GiftOpenResult {
  if (!row || row.status === "unassigned") {
    return { state: "not_found" };
  }

  const unlockAt = row.unlock_at ? new Date(row.unlock_at) : null;
  const scheduledOpen =
    row.status === "scheduled" &&
    unlockAt !== null &&
    now.getTime() >= unlockAt.getTime() &&
    Boolean(row.gift_url);
  const isOpen = (row.status === "open" || scheduledOpen) && row.gift_url;

  if (isOpen) {
    return {
      state: "open",
      recipientName: row.recipient_name,
      giverName: row.giver_name,
      giftUrl: row.gift_url as string,
    };
  }

  // Waiting. The countdown timestamp is shared only while a scheduled
  // unlock is still in the future; hold (and open-without-URL) wait with
  // no countdown.
  const showCountdown =
    row.status === "scheduled" &&
    unlockAt !== null &&
    unlockAt.getTime() > now.getTime();
  return {
    state: "waiting",
    recipientName: row.recipient_name,
    giverName: row.giver_name,
    lines: row.lines ?? [],
    unlockAt: showCountdown ? (row.unlock_at as string) : null,
  };
}

// "Opens in 2 days, 5 hours, 40 minutes" — zero units are dropped, but
// minutes always show so the line never disappears near the unlock.
export function formatCountdown(remainingMs: number): string {
  const totalMinutes = Math.max(0, Math.floor(remainingMs / 60_000));
  const days = Math.floor(totalMinutes / (24 * 60));
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
  const minutes = totalMinutes % 60;

  const parts: string[] = [];
  if (days > 0) parts.push(`${days} ${days === 1 ? "day" : "days"}`);
  if (hours > 0) parts.push(`${hours} ${hours === 1 ? "hour" : "hours"}`);
  if (minutes > 0 || parts.length === 0) {
    parts.push(`${minutes} ${minutes === 1 ? "minute" : "minutes"}`);
  }
  return `Opens in ${parts.join(", ")}`;
}

// --- Timezone conversion (Intl only, no dependencies) ---

interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

function zonedParts(date: Date, timeZone: string): ZonedParts {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value ?? "0");
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour") % 24,
    minute: get("minute"),
    second: get("second"),
  };
}

// How far the zone's wall clock is ahead of UTC at a given instant.
function zoneOffsetMs(date: Date, timeZone: string): number {
  const parts = zonedParts(date, timeZone);
  const wallAsUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
  return wallAsUtc - Math.floor(date.getTime() / 1000) * 1000;
}

// Interpret a datetime-local value ("YYYY-MM-DDTHH:mm") as wall time in
// `timeZone` and return the UTC instant. Two passes so the offset is read
// on the correct side of a DST transition.
export function zonedTimeToUtc(
  localValue: string,
  timeZone: string,
): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(localValue);
  if (!match) return null;
  const [, year, month, day, hour, minute] = match.map(Number);
  const wallAsUtc = Date.UTC(year, month - 1, day, hour, minute);
  try {
    let utc = wallAsUtc - zoneOffsetMs(new Date(wallAsUtc), timeZone);
    const refinedOffset = zoneOffsetMs(new Date(utc), timeZone);
    if (wallAsUtc - refinedOffset !== utc) {
      utc = wallAsUtc - refinedOffset;
    }
    return new Date(utc);
  } catch {
    return null;
  }
}

// Render a UTC instant as a datetime-local value in `timeZone`, for
// pre-filling the admin edit form.
export function utcToZonedInputValue(date: Date, timeZone: string): string {
  const parts = zonedParts(date, timeZone);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}T${pad(parts.hour)}:${pad(parts.minute)}`;
}
