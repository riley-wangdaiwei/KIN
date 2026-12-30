"use client";

import { useState } from "react";
import styles from "./page.module.css";

type Step = "pick" | "bundle" | "tiers" | "review" | "done";
type TierId = "template" | "form" | "commission";

const TEMPLATES = [
  {
    id: "world",
    name: "Interactive world. Jack and Jill",
    price: 15,
    example: "Mia and Leo walk their street. Tap the bakery, their first date pops up.",
  },
  {
    id: "calendar",
    name: "Calendar",
    price: 5,
    example: "June opens with your photo. The 14th says: one year.",
  },
  {
    id: "album",
    name: "Photo album",
    price: 10,
    example: "Page one, the beach. Page two, her laugh. Flip.",
  },
  {
    id: "map",
    name: "Map",
    price: 10,
    example: "Pins on Lisbon, Kyoto, home. Each pin holds a photo.",
  },
  {
    id: "poetry",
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

const WORLD_STYLES = ["Watercolor", "Pixel", "Clay"];

const COLORS = ["#6a4fc6", "#c64f6a", "#4f8ac6", "#4fc68a", "#c6a44f"];

export default function TiersDemo() {
  const [step, setStep] = useState<Step>("pick");
  const [picked, setPicked] = useState<string[]>([]);
  const [bundle, setBundle] = useState(false);
  const [tier, setTier] = useState<TierId>("template");
  const [name, setName] = useState("");
  const [color, setColor] = useState(COLORS[0]);
  const [card, setCard] = useState(false);
  const [occasion, setOccasion] = useState("Birthday");
  const [style, setStyle] = useState("Warm and funny");
  const [calls, setCalls] = useState(1);
  const [versions, setVersions] = useState(2);
  const [page, setPage] = useState(0);
  const [poem, setPoem] = useState(0);
  const [worldStyle, setWorldStyle] = useState(WORLD_STYLES[0]);

  const chosen = TEMPLATES.filter((t) => picked.includes(t.id));
  const first = chosen[0];

  const total = bundle
    ? 10
    : tier === "template"
      ? (first?.price ?? 0) + (card ? 5 : 0)
      : tier === "form"
        ? 30
        : calls * 20 + versions * 35;
  const dueToday = !bundle && tier === "commission" ? total / 2 : total;

  function openTemplate(id: string) {
    setBundle(false);
    setPicked([id]);
    setStep("tiers");
  }

  function toggleBundlePick(id: string) {
    setPicked((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : prev.length < 2 ? [...prev, id] : prev,
    );
  }

  if (step === "pick") {
    return (
      <section className={styles.panel}>
        <p className={styles.stepLabel}>Step 1. Pick a template</p>
        <div className={styles.list}>
          {TEMPLATES.map((t) => (
            <button key={t.id} type="button" className={styles.row} onClick={() => openTemplate(t.id)}>
              <span>
                {t.name}
                <span className={styles.example}>{t.example}</span>
              </span>
              <span>${t.price}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className={styles.bigButton}
          onClick={() => {
            setBundle(true);
            setPicked([]);
            setStep("bundle");
          }}
        >
          Bundle up. 2 for $10
        </button>
      </section>
    );
  }

  if (step === "bundle") {
    return (
      <section className={styles.panel}>
        <button type="button" className={styles.back} onClick={() => setStep("pick")}>
          Back
        </button>
        <p className={styles.stepLabel}>Pick two. $10</p>
        <div className={styles.list}>
          {TEMPLATES.map((t) => {
            const on = picked.includes(t.id);
            return (
              <button
                key={t.id}
                type="button"
                className={on ? styles.rowPicked : styles.row}
                onClick={() => toggleBundlePick(t.id)}
              >
                <span>
                  {t.name}
                  <span className={styles.example}>{t.example}</span>
                </span>
                <span>{on ? "Picked" : `$${t.price}`}</span>
              </button>
            );
          })}
        </div>
        <p className={styles.total}>
          {picked.length}/2 picked{picked.length === 2 ? ". Total $10" : ""}
        </p>
        {picked.length === 2 && (
          <button type="button" className={styles.bigButton} onClick={() => setStep("review")}>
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
        <p className={styles.stepLabel}>Step 2. {first.name}</p>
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
            <p className={styles.line}>Just cook the kiln. We make you the gift.</p>
            <label className={styles.field}>
              Name
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jack and Jill" />
            </label>
            <div className={styles.field}>
              Color
              <div className={styles.swatches}>
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={c}
                    className={c === color ? styles.swatchActive : styles.swatch}
                    style={{ backgroundColor: c }}
                    onClick={() => setColor(c)}
                  />
                ))}
              </div>
            </div>
            <div className={styles.preview} style={{ backgroundColor: color }}>
              {first.id === "world" && (
                <>
                  <p className={styles.previewName}>{name || "Mia and Leo"}</p>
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
                      <span key={i} className={i === 13 ? styles.calDayOn : styles.calDay}>
                        {i + 1}
                      </span>
                    ))}
                  </p>
                  <p className={styles.previewLine}>14th: one year.</p>
                </>
              )}
              {first.id === "album" && (
                <>
                  <p className={styles.previewName}>
                    {["The beach", "Her laugh", "Home again"][page]}
                  </p>
                  <p className={styles.previewLine}>
                    Page {page + 1} of 3. For {name || "Sam"}.
                  </p>
                </>
              )}
              {first.id === "map" && (
                <>
                  <p className={styles.previewName}>{name || "Us, so far"}</p>
                  <p className={styles.previewLine}>● Lisbon&nbsp;&nbsp;● Kyoto&nbsp;&nbsp;● Home</p>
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
            <label className={styles.check}>
              <input type="checkbox" checked={card} onChange={(e) => setCard(e.target.checked)} />
              Physical card +$5
            </label>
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
        <button type="button" className={styles.bigButton} onClick={() => setStep("review")}>
          Continue
        </button>
      </section>
    );
  }

  if (step === "review") {
    return (
      <section className={styles.panel}>
        <button type="button" className={styles.back} onClick={() => setStep(bundle ? "bundle" : "tiers")}>
          Back
        </button>
        <p className={styles.stepLabel}>Step 3. Pre-order</p>
        {chosen.map((t) => (
          <p key={t.id} className={styles.line}>{t.name}</p>
        ))}
        {!bundle && tier === "template" && card && <p className={styles.line}>Physical card</p>}
        {!bundle && tier === "form" && (
          <p className={styles.line}>Form. {occasion}. {style}.</p>
        )}
        {!bundle && tier === "commission" && (
          <p className={styles.line}>Commission. {calls} call. {versions} versions.</p>
        )}
        <p className={styles.total}>Total ${total}. Due today ${dueToday}.</p>
        <button type="button" className={styles.bigButton} onClick={() => setStep("done")}>
          Pre-order. Pay ${dueToday}
        </button>
      </section>
    );
  }

  return (
    <section className={styles.panel}>
      <p className={styles.stepLabel}>Done</p>
      <p className={styles.line}>Pre-order placed. Demo only. No payment taken.</p>
      <button
        type="button"
        className={styles.bigButton}
        onClick={() => {
          setPicked([]);
          setBundle(false);
          setStep("pick");
        }}
      >
        Start again
      </button>
    </section>
  );
}
