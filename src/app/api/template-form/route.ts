import { NextResponse } from "next/server";

/* Template brainstorm + materials submissions from
   /template-form. Emails the team inbox (teams@) with
   labeled fields; Muse files each submission into the
   "R3kin template submissions" sheet. */

const labels: Record<string, string> = {
  name: "Name",
  email: "Email",
  templateType: "Template type",
  concept: "Concept",
  occasion: "Who / occasion",
  structure: "Structure",
  variations: "Variations designed in",
  materials: "Materials links",
  sampleText: "Sample text",
  tierBTweaks: "Tier B specific tweaks",
  tierBQuestions: "Tier B questionnaire",
  tierBInputs: "Tier B customer inputs",
  commission: "Commissions / process",
  timeline: "Timeline",
  needs: "Needs from R3kin",
  questions: "Questions",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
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
      lines.push(`${label}: ${value.trim().slice(0, 4000)}`);
    }
  }
  if (lines.length === 0) {
    return NextResponse.json({ error: "Empty." }, { status: 400 });
  }
  const attachments: { filename: string; content: string }[] = [];
  if (Array.isArray(body.attachments)) {
    for (const item of body.attachments.slice(0, 5)) {
      if (
        item &&
        typeof item === "object" &&
        typeof (item as Record<string, unknown>).filename === "string" &&
        typeof (item as Record<string, unknown>).content === "string"
      ) {
        const filename = String((item as Record<string, unknown>).filename).slice(0, 120);
        const content = String((item as Record<string, unknown>).content);
        // ~4MB per image once base64-decoded.
        if (content.length <= 5_600_000) attachments.push({ filename, content });
      }
    }
  }
  if (attachments.length > 0) {
    lines.push(`Uploaded images: ${attachments.map((a) => a.filename).join(", ")}`);
  }
  const name = typeof body.name === "string" && body.name.trim() ? body.name.trim().slice(0, 80) : "an artist";
  const type = typeof body.templateType === "string" && body.templateType.trim() ? body.templateType.trim().slice(0, 60) : "template";
  const replyTo = typeof body.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim()) ? body.email.trim() : undefined;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [inbox],
      ...(replyTo ? { reply_to: replyTo } : {}),
      subject: `Template submission: ${name} · ${type}`,
      ...(attachments.length > 0 ? { attachments } : {}),
      text: lines.join("\n\n"),
      html: `<h1>Template submission: ${escapeHtml(name)}</h1>` + lines.map((l) => `<p>${escapeHtml(l).replace(/\n/g, "<br>")}</p>`).join(""),
    }),
    cache: "no-store",
  });
  if (!response.ok) {
    return NextResponse.json({ error: "Email failed." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
