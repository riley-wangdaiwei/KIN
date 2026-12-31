import { NextResponse, type NextRequest } from "next/server";

type CheckoutItem = {
  name: string;
  amount: number;
  quantity: number;
};

function parseItems(value: unknown): CheckoutItem[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > 20) {
    return null;
  }
  const items: CheckoutItem[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") return null;
    const { name, amount, quantity } = entry as Record<string, unknown>;
    if (typeof name !== "string" || name.trim().length === 0 || name.length > 120) {
      return null;
    }
    if (
      typeof amount !== "number" ||
      !Number.isInteger(amount) ||
      amount < 50 ||
      amount > 1000000
    ) {
      return null;
    }
    const qty = quantity === undefined ? 1 : quantity;
    if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1 || qty > 10) {
      return null;
    }
    items.push({ name: name.trim(), amount, quantity: qty });
  }
  return items;
}

export async function POST(request: NextRequest) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    return NextResponse.json(
      { error: "Payment is not set up yet." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const items = parseItems((body as Record<string, unknown>)?.items);
  if (!items) {
    return NextResponse.json({ error: "Invalid items." }, { status: 400 });
  }

  const returnPath =
    (body as Record<string, unknown>)?.returnPath === "/founding"
      ? "/founding"
      : "/tiers";
  const origin = new URL(request.url).origin;
  const params = new URLSearchParams();
  params.set("mode", "payment");
  params.set("success_url", `${origin}${returnPath}?paid=1`);
  params.set("cancel_url", `${origin}${returnPath}?cancelled=1`);
  items.forEach((item, index) => {
    params.set(`line_items[${index}][price_data][currency]`, "usd");
    params.set(`line_items[${index}][price_data][product_data][name]`, item.name);
    params.set(`line_items[${index}][price_data][unit_amount]`, String(item.amount));
    params.set(`line_items[${index}][quantity]`, String(item.quantity));
  });

  let response: Response;
  try {
    response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });
  } catch {
    return NextResponse.json(
      { error: "Payment could not start. Please try again." },
      { status: 502 },
    );
  }

  const data = (await response.json().catch(() => null)) as { url?: string } | null;
  if (!response.ok || !data?.url) {
    return NextResponse.json(
      { error: "Payment could not start. Please try again." },
      { status: 502 },
    );
  }

  return NextResponse.json({ url: data.url });
}
