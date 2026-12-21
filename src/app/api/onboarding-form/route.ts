import { NextResponse } from "next/server";

const labels: Record<string, string> = {
  name: "Name",
  email: "Email",
  motto: "Motto",
  bio: "Short bio",
  format: "Gift format idea",
  pricing: "Pricing",
  capacity: "Commissions per month",
  turnaround: "Turnaround",
  materials: "Needs from customer",
  revisions: "Revision rounds",
  process: "Show sketch/process photos",
  instagram: "Instagram",
  pageFixes: "Artist page fixes",
  contact: "Preferred contact",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>\"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  const inbox = process.env.KIN_INBOX_EMAIL?.trim() || process.env.KIN_ORDERS_EMAIL?.trim();
  const from = process.env.KIN_FROM_EMAIL?.trim() || "R3kin <hello@r3kin.info>";
  if (!apiKey || !inbox) {
    return NextResponse.json({ error: "Not configured." }, { status: 503 });
  }
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid." }, { status: 400 });
  }
  const lines: string[] = [];
  for (const [key, label] of Object.entries(labels)) {
    const value = body[key];
    if (typeof value === "string" && value.trim()) {
      lines.push(`${label}: ${value.trim().slice(0, 2000)}`);
    }
  }
  if (lines.length === 0) {
    return NextResponse.json({ error: "Empty." }, { status: 400 });
  }
  const name = typeof body.name === "string" && body.name.trim() ? body.name.trim().slice(0, 80) : "an artist";
  const replyTo = typeof body.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim()) ? body.email.trim() : undefined;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [inbox],
      ...(replyTo ? { reply_to: replyTo } : {}),
      subject: `Onboarding form: ${name}`,
      text: lines.join("\n\n"),
      html: `<h1>Onboarding form: ${escapeHtml(name)}</h1>` + lines.map((l) => `<p>${escapeHtml(l).replace(/\n/g, "<br>")}</p>`).join(""),
    }),
    cache: "no-store",
  });
  if (!response.ok) {
    return NextResponse.json({ error: "Email failed." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
