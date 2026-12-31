"use client";

import { useEffect, useState } from "react";
import styles from "./page.module.css";

type Step = "pick" | "bundle" | "tiers" | "fillings" | "card" | "review" | "done";
type TierId = "template" | "form" | "commission";

const TEMPLATES = [
  {
    id: "world",
    image: "/shop-world.svg",
    name: "Interactive world. Jack and Jill",
    price: 15,
    example: "Mia and Leo walk their street. Tap the bakery, their first date pops up.",
  },
  {
    id: "calendar",
    image: "/gift_beginning.jpg",
    name: "Calendar",
    price: 5,
    example: "June opens with your photo. The 14th says: one year.",
  },
  {
    id: "album",
    image: "/gift_photos.jpg",
    name: "Photo album",
    price: 10,
    example: "Page one, the beach. Page two, her laugh. Flip.",
  },
  {
    id: "map",
    image: "/gift_cities.jpg",
    name: "Map",
    price: 10,
    example: "Pins on Lisbon, Kyoto, home. Each pin holds a photo.",
  },
  {
    id: "poetry",
    image: "/shop-poetry.svg",
    name: "Build your own poetry",
    price: 8,
    example: "Pick lines. Stack them. A poem for Sam.",
  },
];

const POEMS = [
  ["you left your scarf", "on my chair again", "keep it there"],
  ["the train was late", "you saved me the window", "still my favorite view"],
  ["small kitchen, loud laugh", "burnt toast, good morning", "again tomorrow"],
];

const FILLINGS = [
  { id: "book", name: "A book", from: "Partner bookstore", price: 18, image: "/gift_fillings.jpg" },
  { id: "flowers", name: "Flowers", from: "Partner florist", price: 25, image: "/gift_curiosity.jpg" },
  { id: "treats", name: "Treats", from: "Partner shop", price: 12, image: "/gift_conversation.jpg" },
];

const CARD_TYPES = [
  { id: "folded", name: "Folded card", price: 8.5, note: "Opens like a greeting card.", front: "/cards/card-folded.svg", back: "" },
  { id: "seed", name: "Seed card", price: 6.5, note: "Plant this card. It grows.", front: "/cards/card-seed-front.svg", back: "/cards/card-seed-back.svg" },
  { id: "regular", name: "Regular card", price: 3.5, note: "The classic purple card.", front: "/cards/card-regular-front.svg", back: "/cards/card-regular-back.svg" },
];

const WORLD_STYLES = ["Watercolor", "Pixel", "Clay"];

const COLOR_TWEAKS: Record<string, { label: string; colors: string[] }> = {
  world: { label: "Hair color", colors: ["#1a1a1a", "#6b3f2a", "#d9b45b", "#b34a2e", "#e58bb1"] },
  calendar: { label: "Circled date color", colors: ["#c63d3d", "#6a4fc6", "#2e7d5b", "#c67a1f", "#2b5ea7"] },
  album: { label: "Frame color", colors: ["#6a4fc6", "#b34a2e", "#2e7d5b", "#1a1a1a", "#c6a44f"] },
  map: { label: "Pin and route color", colors: ["#c63d3d", "#6a4fc6", "#2e7d5b", "#c67a1f", "#2b5ea7"] },
  poetry: { label: "Paper color", colors: ["#f6ecd9", "#f3d9dc", "#d9ead9", "#d7e5f2", "#e3dcf5"] },
};

export default function TiersDemo() {
  const [step, setStep] = useState<Step>("pick");
  const [picked, setPicked] = useState<string[]>([]);
  const [bundle, setBundle] = useState(false);
  const [tier, setTier] = useState<TierId>("template");
  const [name, setName] = useState("");
  const [color, setColor] = useState(COLOR_TWEAKS.world.colors[0]);
  const [fillings, setFillings] = useState<string[]>([]);
  const [cardMode, setCardMode] = useState<"none" | "mail" | "store">("none");
  const [cardType, setCardType] = useState("regular");
  const [occasion, setOccasion] = useState("Birthday");
  const [style, setStyle] = useState("Warm and funny");
  const [calls, setCalls] = useState(1);
  const [versions, setVersions] = useState(2);
  const [page, setPage] = useState(0);
  const [poem, setPoem] = useState(0);
  const [worldStyle, setWorldStyle] = useState(WORLD_STYLES[0]);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("paid") === "1") {
      setPaid(true);
      setStep("done");
    }
  }, []);

  const chosen = TEMPLATES.filter((t) => picked.includes(t.id));
  const first = chosen[0];

  const fillingsTotal = FILLINGS.filter((f) => fillings.includes(f.id)).reduce(
    (sum, f) => sum + f.price,
    0,
  );
  const bundlePrice =
    chosen.length === 2
      ? Math.max(chosen[0].price, chosen[1].price) +
        Math.min(chosen[0].price, chosen[1].price) / 2
      : 0;
  const base = bundle
    ? bundlePrice
    : tier === "template"
      ? (first?.price ?? 0)
      : tier === "form"
        ? 30
        : calls * 20 + versions * 35;
  const selectedCard = CARD_TYPES.find((c) => c.id === cardType) ?? CARD_TYPES[2];
  const cardPrice = selectedCard.price;
  const total = base + fillingsTotal + (cardMode === "mail" ? cardPrice : 0);
  const dueToday = !bundle && tier === "commission" ? total / 2 : total;

  function openTemplate(id: string) {
    setColor(COLOR_TWEAKS[id].colors[0]);
    setBundle(false);
    setPicked([id]);
    setStep("tiers");
  }

  async function checkout() {
    const deposit = !bundle && tier === "commission";
    const cents = (dollars: number) => Math.round(dollars * 100 * (deposit ? 0.5 : 1));
    const suffix = deposit ? " (50% deposit)" : "";
    const items: { name: string; amount: number; quantity: number }[] = [];
    if (bundle) {
      items.push({
        name: `Bundle. ${chosen.map((t) => t.name).join(" + ")}`,
        amount: cents(bundlePrice),
        quantity: 1,
      });
    } else if (first && tier === "template") {
      items.push({ name: `${first.name}. Tier C template${suffix}`, amount: cents(first.price), quantity: 1 });
    } else if (first && tier === "form") {
      items.push({ name: `${first.name}. Tier B form${suffix}`, amount: cents(30), quantity: 1 });
    } else if (first) {
      items.push({
        name: `${first.name}. Tier A commission. ${calls} call, ${versions} versions${suffix}`,
        amount: cents(calls * 20 + versions * 35),
        quantity: 1,
      });
    }
    for (const f of FILLINGS.filter((x) => fillings.includes(x.id))) {
      items.push({ name: `${f.name}. ${f.from}${suffix}`, amount: cents(f.price), quantity: 1 });
    }
    if (cardMode === "mail") {
      items.push({ name: `${selectedCard.name} by mail${suffix}`, amount: cents(cardPrice), quantity: 1 });
    }

    setPaying(true);
    setPayError("");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const data = (await response.json().catch(() => null)) as
        | { url?: string; error?: string }
        | null;
      if (response.ok && data?.url) {
        window.location.href = data.url;
        return;
      }
      setPayError(data?.error ?? "Payment is not set up yet.");
    } catch {
      setPayError("Payment could not start. Please try again.");
    }
    setPaying(false);
  }

  function toggleBundlePick(id: string) {
    setPicked((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : prev.length < 2 ? [...prev, id] : prev,
    );
  }

  if (step === "pick") {
    return (
      <section className={styles.panel}>
        <div className={styles.grid}>
          {TEMPLATES.map((t) => (
            <button key={t.id} type="button" className={styles.card} onClick={() => openTemplate(t.id)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={t.image} alt="" className={styles.cardImage} />
              <span className={styles.cardMeta}>
                <span>{t.name}</span>
                <span className={styles.price}>${t.price}</span>
              </span>
            </button>
          ))}
          <button
            type="button"
            className={styles.card}
            onClick={() => {
              setBundle(true);
              setPicked([]);
              setStep("bundle");
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/gift_artists.jpg" alt="" className={styles.cardImage} />
            <span className={styles.cardMeta}>
              <span>Bundle up</span>
              <span className={styles.price}>Second half price</span>
            </span>
          </button>
        </div>
      </section>
    );
  }

  if (step === "bundle") {
    return (
      <section className={styles.panel}>
        <button type="button" className={styles.back} onClick={() => setStep("pick")}>
          Back
        </button>
        <div className={styles.grid}>
          {TEMPLATES.map((t) => {
            const on = picked.includes(t.id);
            return (
              <button
                key={t.id}
                type="button"
                className={on ? styles.cardPicked : styles.card}
                onClick={() => toggleBundlePick(t.id)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={t.image} alt="" className={styles.cardImage} />
                <span className={styles.cardMeta}>
                  <span>{t.name}</span>
                  <span className={styles.price}>{on ? "Picked" : `$${t.price}`}</span>
                </span>
              </button>
            );
          })}
        </div>
        <p className={styles.total}>
          {picked.length}/2
          {picked.length === 2
            ? ` · $${bundlePrice.toFixed(2)} · second half price`
            : ""}
        </p>
        {picked.length === 2 && (
          <button type="button" className={styles.bigButton} onClick={() => setStep("fillings")}>
            Continue
          </button>
        )}
      </section>
    );
  }

  if (step === "tiers" && first) {
    return (
      <section className={styles.panel}>
        <button type="button" className={styles.back} onClick={() => setStep("pick")}>
          Back
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={first.image} alt="" className={styles.heroImage} />
        <p className={styles.stepLabel}>{first.name}</p>
        <div className={styles.tierTabs}>
          <button type="button" className={tier === "template" ? styles.tabActive : styles.tab} onClick={() => setTier("template")}>
            <span>Tier C</span>Template ${first.price}
          </button>
          <button type="button" className={tier === "form" ? styles.tabActive : styles.tab} onClick={() => setTier("form")}>
            <span>Tier B</span>Form $30
          </button>
          <button type="button" className={tier === "commission" ? styles.tabActive : styles.tab} onClick={() => setTier("commission")}>
            <span>Tier A</span>Commission from $90
          </button>
        </div>

        {tier === "template" && (
          <div>
            <label className={styles.field}>
              Name
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jack and Jill" />
            </label>
            <div className={styles.field}>
              {COLOR_TWEAKS[first.id].label}
              <div className={styles.swatches}>
                {COLOR_TWEAKS[first.id].colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`${COLOR_TWEAKS[first.id].label} ${c}`}
                    className={c === color ? styles.swatchActive : styles.swatch}
                    style={{ backgroundColor: c }}
                    onClick={() => setColor(c)}
                  />
                ))}
              </div>
            </div>
            <div className={styles.preview} style={first.id === "poetry" ? { backgroundColor: color } : undefined}>
              {first.id === "world" && (
                <>
                  <p className={styles.previewName}>{name || "Mia and Leo"}</p>
                  <div className={styles.characters} aria-hidden="true">
                    {[0, 1].map((i) => (
                      <span key={i} className={styles.character}>
                        <span className={styles.hair} style={{ backgroundColor: color }} />
                        <span className={styles.face} />
                        <span className={styles.body} />
                      </span>
                    ))}
                  </div>
                  <p className={styles.previewLine}>Their street. Tap the bakery. First date pops up.</p>
                  <p className={styles.previewLine}>Style: {worldStyle}</p>
                </>
              )}
              {first.id === "calendar" && (
                <>
                  <p className={styles.previewName}>June</p>
                  <p className={styles.previewLine}>Your photo on top. For {name || "Sam"}.</p>
                  <p className={styles.calRow}>
                    {Array.from({ length: 14 }, (_, i) => (
                      <span key={i} className={i === 13 ? styles.calDayOn : styles.calDay} style={i === 13 ? { outlineColor: color, color } : undefined}>
                        {i + 1}
                      </span>
                    ))}
                  </p>
                  <p className={styles.previewLine}>14th: one year.</p>
                </>
              )}
              {first.id === "album" && (
                <div className={styles.albumFrame} style={{ borderColor: color }}>
                  <p className={styles.previewName}>
                    {["The beach", "Her laugh", "Home again"][page]}
                  </p>
                  <p className={styles.previewLine}>
                    Page {page + 1} of 3. For {name || "Sam"}.
                  </p>
                </div>
              )}
              {first.id === "map" && (
                <>
                  <p className={styles.previewName}>{name || "Us, so far"}</p>
                  <div className={styles.route} aria-hidden="true">
                    <span className={styles.pin} style={{ backgroundColor: color }} />
                    <span className={styles.routeLine} style={{ borderTopColor: color }} />
                    <span className={styles.pin} style={{ backgroundColor: color }} />
                    <span className={styles.routeLine} style={{ borderTopColor: color }} />
                    <span className={styles.pin} style={{ backgroundColor: color }} />
                  </div>
                  <p className={styles.previewLine}>Lisbon&nbsp;&nbsp;Kyoto&nbsp;&nbsp;Home</p>
                  <p className={styles.previewLine}>Tap a pin. A photo opens.</p>
                </>
              )}
              {first.id === "poetry" && (
                <>
                  {POEMS[poem].map((line) => (
                    <p key={line} className={styles.poemLine}>{line}</p>
                  ))}
                  <p className={styles.previewLine}>For {name || "Sam"}.</p>
                </>
              )}
            </div>
            {first.id === "world" && (
              <div className={styles.field}>
                Artist style
                <div className={styles.swatches}>
                  {WORLD_STYLES.map((w) => (
                    <button
                      key={w}
                      type="button"
                      className={w === worldStyle ? styles.chipActive : styles.chip}
                      onClick={() => setWorldStyle(w)}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {first.id === "album" && (
              <button type="button" className={styles.chip} onClick={() => setPage((page + 1) % 3)}>
                Flip page
              </button>
            )}
            {first.id === "poetry" && (
              <button type="button" className={styles.chip} onClick={() => setPoem((poem + 1) % POEMS.length)}>
                Shuffle lines
              </button>
            )}
          </div>
        )}

        {tier === "form" && (
          <div>
            <p className={styles.line}>Fill the form. Artist makes it. $30 flat.</p>
            <label className={styles.field}>
              Occasion
              <select value={occasion} onChange={(e) => setOccasion(e.target.value)}>
                <option>Birthday</option>
                <option>Anniversary</option>
                <option>Just because</option>
              </select>
            </label>
            <label className={styles.field}>
              Style
              <select value={style} onChange={(e) => setStyle(e.target.value)}>
                <option>Warm and funny</option>
                <option>Quiet and sweet</option>
                <option>Bold and bright</option>
              </select>
            </label>
            <label className={styles.field}>
              Names
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jack and Jill" />
            </label>
          </div>
        )}

        {tier === "commission" && (
          <div>
            <p className={styles.line}>50% deposit today. Rest on proof approval.</p>
            <div className={styles.counter}>
              Call $20
              <span className={styles.counterControls}>
                <button type="button" onClick={() => setCalls(Math.max(0, calls - 1))}>-</button>
                {calls}
                <button type="button" onClick={() => setCalls(calls + 1)}>+</button>
              </span>
            </div>
            <div className={styles.counter}>
              Version $35
              <span className={styles.counterControls}>
                <button type="button" onClick={() => setVersions(Math.max(1, versions - 1))}>-</button>
                {versions}
                <button type="button" onClick={() => setVersions(versions + 1)}>+</button>
              </span>
            </div>
          </div>
        )}

        <p className={styles.total}>Total ${total}</p>
        <button type="button" className={styles.bigButton} onClick={() => setStep("fillings")}>
          Continue
        </button>
      </section>
    );
  }

  if (step === "fillings") {
    return (
      <section className={styles.panel}>
        <button type="button" className={styles.back} onClick={() => setStep(bundle ? "bundle" : "tiers")}>
          Back
        </button>
        <p className={styles.stepLabel}>Fillings</p>
        <p className={styles.line}>From our partner stores. Optional.</p>
        <div className={styles.list}>
          {FILLINGS.map((f) => {
            const on = fillings.includes(f.id);
            return (
              <button
                key={f.id}
                type="button"
                className={on ? styles.rowPicked : styles.row}
                onClick={() =>
                  setFillings((prev) => (on ? prev.filter((x) => x !== f.id) : [...prev, f.id]))
                }
              >
                <span className={styles.fillingName}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.image} alt="" className={styles.thumb} />
                  <span>
                    {f.name}
                    <span className={styles.example}>{f.from}</span>
                  </span>
                </span>
                <span>{on ? "Added" : `$${f.price}`}</span>
              </button>
            );
          })}
        </div>
        <p className={styles.total}>Total ${total}</p>
        <button type="button" className={styles.bigButton} onClick={() => setStep("card")}>
          Continue
        </button>
      </section>
    );
  }

  if (step === "card") {
    return (
      <section className={styles.panel}>
        <button type="button" className={styles.back} onClick={() => setStep("fillings")}>
          Back
        </button>
        <p className={styles.stepLabel}>Card</p>
        <div className={styles.grid}>
          {CARD_TYPES.map((c) => (
            <button key={c.id} type="button" className={cardType === c.id && cardMode !== "none" ? styles.cardPicked : styles.card} onClick={() => { setCardType(c.id); if (cardMode === "none") setCardMode("mail"); }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.front} alt={c.name} className={styles.cardTypeImage} />
              {c.back && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.back} alt="" className={styles.cardTypeBack} />
              )}
              <span className={styles.cardMeta}>
                <span>{c.name}<span className={styles.example}>{c.note}</span></span>
                <span className={styles.price}>+${c.price.toFixed(2)}</span>
              </span>
            </button>
          ))}
        </div>
        <div className={`${styles.list} ${styles.listSpaced}`}>
          <button type="button" className={cardMode === "mail" ? styles.rowPicked : styles.row} onClick={() => setCardMode("mail")}>
            <span>Mail me this card</span>
            <span>+${cardPrice.toFixed(2)}</span>
          </button>
          <button type="button" className={cardMode === "store" ? styles.rowPicked : styles.row} onClick={() => setCardMode("store")}>
            <span>
              I got one free in a partner store
              <span className={styles.example}>With a purchase, or as an Emory, Sciences Po, or Kingston School of Art student. Save ${cardPrice.toFixed(2)}.</span>
            </span>
            <span>Free</span>
          </button>
          <button type="button" className={cardMode === "none" ? styles.rowPicked : styles.row} onClick={() => setCardMode("none")}>
            <span>No card. Link only</span>
            <span>Free</span>
          </button>
        </div>
        <p className={styles.total}>Total ${total.toFixed(2)}</p>
        <button type="button" className={styles.bigButton} onClick={() => setStep("review")}>
          Continue
        </button>
      </section>
    );
  }

  if (step === "review") {
    return (
      <section className={styles.panel}>
        <button type="button" className={styles.back} onClick={() => setStep("card")}>
          Back
        </button>
        <p className={styles.stepLabel}>Checkout</p>
        {chosen.map((t) => (
          <p key={t.id} className={styles.line}>{t.name}</p>
        ))}
        {FILLINGS.filter((f) => fillings.includes(f.id)).map((f) => (
          <p key={f.id} className={styles.line}>{f.name}. {f.from}. ${f.price}</p>
        ))}
        {cardMode === "mail" && <p className={styles.line}>{selectedCard.name} by mail. ${cardPrice.toFixed(2)}</p>}
        {cardMode === "store" && <p className={styles.line}>{selectedCard.name} free with a purchase at a partner store, or free for Emory, Sciences Po, and Kingston School of Art students. Save ${cardPrice.toFixed(2)}.</p>}
        {!bundle && tier === "form" && (
          <p className={styles.line}>Form. {occasion}. {style}.</p>
        )}
        {!bundle && tier === "commission" && (
          <p className={styles.line}>Commission. {calls} call. {versions} versions.</p>
        )}
        <p className={styles.total}>Total ${total.toFixed(2)}. Due today ${dueToday.toFixed(2)}.</p>
        {payError && <p className={styles.line}>{payError}</p>}
        <button type="button" className={styles.bigButton} onClick={checkout} disabled={paying}>
          {paying ? "Opening payment..." : `Pre-order. Pay $${dueToday.toFixed(2)}`}
        </button>
      </section>
    );
  }

  return (
    <section className={styles.panel}>
      <p className={styles.stepLabel}>Done</p>
      <p className={styles.line}>
        {paid ? "Payment received. Thank you. We will be in touch." : "Pre-order placed."}
      </p>
      <button
        type="button"
        className={styles.bigButton}
        onClick={() => {
          setPicked([]);
          setFillings([]);
          setCardMode("none");
          setBundle(false);
          setStep("pick");
        }}
      >
        Start again
      </button>
    </section>
  );
}
