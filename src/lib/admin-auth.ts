import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// Password gate for /admin. The password lives in KIN_ADMIN_PASSWORD; the
// session cookie is `expiryMs.hmac` where the HMAC is keyed with the
// password, so rotating the password invalidates every session. Server
// only — never import from a client component.

export const ADMIN_COOKIE = "kin_admin";
export const ADMIN_SESSION_MS = 7 * 24 * 60 * 60 * 1000;

export function getAdminPassword(): string | null {
  if (typeof window !== "undefined") {
    throw new Error("Admin auth is server-only.");
  }
  const password = process.env.KIN_ADMIN_PASSWORD;
  return password ? password : null;
}

// Constant-time compare: hash both sides first so length leaks nothing.
export function passwordMatches(candidate: unknown, password: string): boolean {
  if (typeof candidate !== "string" || candidate.length === 0) return false;
  const candidateHash = createHash("sha256").update(candidate).digest();
  const passwordHash = createHash("sha256").update(password).digest();
  return timingSafeEqual(candidateHash, passwordHash);
}

function sign(expiryMs: number, password: string): string {
  return createHmac("sha256", password).update(String(expiryMs)).digest("hex");
}

export function createSessionCookieValue(password: string): string {
  const expiryMs = Date.now() + ADMIN_SESSION_MS;
  return `${expiryMs}.${sign(expiryMs, password)}`;
}

export function isValidSession(
  cookieValue: string | null | undefined,
  password: string,
): boolean {
  if (!cookieValue) return false;
  const separator = cookieValue.indexOf(".");
  if (separator <= 0) return false;
  const expiryMs = Number(cookieValue.slice(0, separator));
  const signature = cookieValue.slice(separator + 1);
  if (!Number.isFinite(expiryMs) || expiryMs <= Date.now()) return false;

  const expected = Buffer.from(sign(expiryMs, password), "utf8");
  const actual = Buffer.from(signature, "utf8");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get("cookie");
  if (!header) return null;
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

export type AdminCheck =
  | { ok: true }
  | { ok: false; status: 401 | 503; error: string };

// Gate for every admin API route.
export function checkAdmin(request: Request): AdminCheck {
  const password = getAdminPassword();
  if (!password) {
    return { ok: false, status: 503, error: "Admin password is not configured." };
  }
  if (!isValidSession(readCookie(request, ADMIN_COOKIE), password)) {
    return { ok: false, status: 401, error: "Not signed in." };
  }
  return { ok: true };
}
