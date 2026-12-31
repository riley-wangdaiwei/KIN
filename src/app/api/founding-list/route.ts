import { NextResponse } from "next/server";

/* Founding cohort email list: the /founding page posts an
   email here, and it lands in the team inbox (teams@) —
   that inbox is the list. `ref` is the inviter's email
   when the signup came through an invite link, so invites
   can be counted for the leaderboard. */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validEmail(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
  );
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  const inbox =
    process.env.KIN_INBOX_EMAIL?.trim() ||
    process.env.KIN_ORDERS_EMAIL?.trim();
  const from =
    process.env.KIN_FROM_EMAIL?.trim() || "R3kin <hello@r3kin.info>";

  if (!apiKey || !inbox) {
    return NextResponse.json(
      { error: "The email list is not configured. Please try again later." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "That was not valid." }, { status: 400 });
  }

  if (!isRecord(body) || !validEmail(body.email)) {
    return NextResponse.json(
      { error: "Enter a valid email and try again." },
      { status: 400 },
    );
  }
  const email = body.email.trim();
  const ref = validEmail(body.ref) ? body.ref.trim() : "";

  const lines = [
    `Email: ${email}`,
    ref ? `Invited by: ${ref}` : "Invited by: direct / unknown",
  ];

  let response: Response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `founding-list-${email.toLowerCase()}`,
      },
      body: JSON.stringify({
        from,
        to: [inbox],
        reply_to: email,
        subject: `Founding cohort email list: ${email}`,
        text: lines.join("\n"),
        html: `<h1>Founding cohort email list</h1><p>${lines.join("<br>")}</p>`,
      }),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { error: "The email service could not be reached. Try again." },
      { status: 502 },
    );
  }

  if (!response.ok) {
    return NextResponse.json(
      { error: "That could not be saved. Try again." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
