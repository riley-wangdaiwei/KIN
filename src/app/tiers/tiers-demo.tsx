"use client";

import { useEffect, useState } from "react";
import styles from "./page.module.css";

type TierId = "template" | "form" | "commission";

type Template = {
  id: string;
  name: string;
  price: number;
  blurb: string;
  detail: string;
};

const TEMPLATES: Template[] = [
  {
    id: "world",
    name: "Interactive world. Jack and Jill",
    price: 15,
    blurb: "A little world to walk through. Jack and Jill, told your way.",
    detail:
      "One scenario. Many artists. Each artist cooks their own Jack and Jill in their own style and adds it to the shelf, like a release. You pick the style you love, buy the template, then tweak the names, colors and details. We build it into a full gift website.",
  },
  {
    id: "calendar",
    name: "Calendar",
    price: 5,
    blurb: "A year of small dates that matter. Illustrated, month by month.",
    detail:
      "Pick the dates. Birthdays, first meetings, inside jokes. The artist template holds the art. You tweak the names and dates. We make the finished calendar gift.",
  },
  {
    id: "album",
    name: "Photo album",
    price: 10,
    blurb: "Your photos, laid out like a story instead of a camera roll.",
    detail:
      "Drop in your photos and captions. The template gives them a shape and a rhythm. Tweak the title and colors. We turn it into a gift website they can keep opening.",
  },
  {
    id: "map",
    name: "Map",
    price: 10,
    blurb: "The places your story happened. Drawn, not pinned.",
    detail:
      "Mark the spots. Where you met, where you got lost, where you want to go next. Tweak the labels and route. We build the map into a finished gift.",
  },
  {
    id: "poetry",
    name: "Build your own poetry",
    price: 8,
    blurb: "Poem pieces you assemble yourself. Like a game with words.",
    detail:
      "The artist cooks the pieces. Lines, images, little fragments. You move them around and build the poem. We set it into a finished gift page, ready to give.",
  },
];

const SWATCHES = [
  { name: "Purple", value: "#6a4fc6" },
  { name: "Pink", value: "#e58bb1" },
  { name: "Green", value: "#5f8f6a" },
  { name: "Blue", value: "#5b7fb8" },
  { name: "Yellow", value: "#e3b93e" },
];

export default function TiersDemo() {
  const [selectedId, setSelectedId] = useState(TEMPLATES[0].id);
  const [bundle, setBundle] = useState<string[]>([]);
  const [tier, setTier] = useState<TierId>("template");

  const selected = TEMPLATES.find((t) => t.id === selectedId) ?? TEMPLATES[0];

  const bundleItems = bundle
    .map((id) => TEMPLATES.find((t) => t.id === id))
    .filter((t): t is Template => Boolean(t));
  const bundleListTotal = bundleItems.reduce((sum, t) => sum + t.price, 0);
  const pairs = Math.floor(bundleItems.length / 2);
  const waiting = bundleItems.length % 2 === 1 ? bundleItems[bundleItems.length - 1] : null;
  const bundleTotal = pairs * 10 + (waiting ? waiting.price : 0);
  const bundleSavings = bundleListTotal - bundleTotal;
  const bundlePairs = Array.from({ length: Math.ceil(bundleItems.length / 2) }, (_, i) =>
    bundleItems.slice(i * 2, i * 2 + 2),
  );

  function toggleBundle(id: string) {
    setBundle((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  // Tier C tweak demo
  const [giftName, setGiftName] = useState("Mia");
  const [color, setColor] = useState(SWATCHES[0]);
  const [card, setCard] = useState(false);
  const templateTotal = selected.price + (card ? 5 : 0);

  // Tier B form demo, flat $30
  const [occasion, setOccasion] = useState("Birthday");
  const [formNames, setFormNames] = useState("Mia and Leo");
  const [formMessage, setFormMessage] = useState("Two years, two cities, one cat.");
  const [formStyle, setFormStyle] = useState("Warm and funny");

  // Tier A counters
  const [calls, setCalls] = useState(1);
  const [versions, setVersions] = useState(2);
  const commissionTotal = calls * 20 + versions * 35;

  // Step 3 review + Step 4 pre-order. Commission deposit follows the
  // A/ R3kin Artist Agreement: 50% on acceptance, 50% on proof approval.
  const orderTotal = tier === "template" ? templateTotal : tier === "form" ? 30 : commissionTotal;
  const dueToday = tier === "commission" ? Math.round(orderTotal / 2) : orderTotal;
  const dueLater = orderTotal - dueToday;
  const [placed, setPlaced] = useState(false);
  useEffect(() => {
    setPlaced(false);
  }, [selectedId, tier, giftName, color, card, occasion, formNames, formMessage, formStyle, calls, versions]);

  return (
    <div className={styles.layout}>
      <div className={styles.mainColumn}>
      <section className={styles.panel}>
        <p className={styles.demoLabel}>Step 1. Pick your template</p>
        <div className={styles.body}>
          <p>
            Pick one template to see its three tiers on the right. Or pick two for a bundle, 2 for $10. Starting
            prices below.
          </p>
        </div>
        <div className={styles.shop}>
          {TEMPLATES.map((t) => {
            const pickIndex = bundle.indexOf(t.id);
            const picked = pickIndex >= 0;
            return (
            <article key={t.id} className={picked ? styles.shopItemPicked : styles.shopItem}>
              {picked && <p className={styles.pickBadge}>Picked {pickIndex + 1}</p>}
              <button
                type="button"
                className={selectedId === t.id ? styles.shopNameActive : styles.shopName}
                onClick={() => setSelectedId(t.id)}
              >
                {t.name}
              </button>
              <p className={styles.shopPrice}>from ${t.price}</p>
              <p className={styles.shopBlurb}>{t.blurb}</p>
              <div className={styles.shopActions}>
                <button type="button" className={styles.textButton} onClick={() => setSelectedId(t.id)}>
                  See the tiers
                </button>
                <button
                  type="button"
                  aria-pressed={bundle.includes(t.id)}
                  className={styles.textButton}
                  onClick={() => toggleBundle(t.id)}
                >
                  {picked ? "Picked. Tap to unpick" : "Pick for bundle"}
                </button>
              </div>
            </article>
            );
          })}
        </div>

        <div className={styles.bundle}>
          <h2 className={styles.heading}>Bundles. 2 for $10</h2>
          <div className={styles.body}>
            <p>Pick any two templates. Pay $10 for the pair. Pick two more and the next pair is $10 too. No subscription. The templates are yours to tweak.</p>
          </div>

          <div className={styles.pairSlots} aria-live="polite">
            {(bundlePairs.length > 0 ? bundlePairs : [[]]).map((pair, pairIndex) => (
              <div key={pairIndex} className={styles.pair}>
                <p className={styles.demoLabel}>
                  Pair {pairIndex + 1}
                  {pair.length === 2 ? ". 2 for $10 applied" : ""}
                </p>
                <div className={styles.slots}>
                  {[0, 1].map((slot) => {
                    const item = pair[slot];
                    return item ? (
                      <button
                        key={slot}
                        type="button"
                        className={styles.slotFilled}
                        onClick={() => toggleBundle(item.id)}
                        aria-label={`Unpick ${item.name}`}
                      >
                        <span>{item.name}</span>
                        <span>from ${item.price}. Tap to unpick</span>
                      </button>
                    ) : (
                      <p key={slot} className={styles.slotEmpty}>
                        {bundleItems.length === 0 && slot === 0
                          ? "Pick a template above"
                          : "Pick one more"}
                      </p>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {bundleItems.length === 0 ? (
            <p className={styles.total}>Nothing picked yet. Pick two templates and the bundle price appears here.</p>
          ) : (
            <>
              <p className={styles.total}>
                {waiting
                  ? `${bundleItems.length} picked. One more makes ${pairs > 0 ? "another" : "your"} pair 2 for $10.`
                  : `${bundleItems.length} picked. ${pairs} pair${pairs > 1 ? "s" : ""} at 2 for $10.`}
              </p>
              <p className={styles.total}>
                List ${bundleListTotal}. Bundle price ${bundleTotal}
                {bundleSavings > 0 ? `. You save $${bundleSavings}` : ""}
                {waiting ? `. The waiting one is still at list price until you pick its pair.` : ""}
              </p>
              <button type="button" className={styles.textButton} onClick={() => setBundle([])}>
                Clear picks
              </button>
            </>
          )}
          <p className={styles.nextStep}>Next, Step 2 on the right. Choose a tier and make it yours.</p>
        </div>
      </section>

      <section className={styles.panel}>
        <h2 className={styles.heading}>For artists</h2>
        <div className={styles.body}>
          <p>
            Just cook the kiln. We will make you the gift. Cook a template once and we turn it straight into finished
            gifts, again and again. Add your own Jack and Jill to the shelf. Take form orders when you want quick
            work. Take commissions when you want the deep ones.
          </p>
          <p>We find the customers. We collect the story. We build and deliver the gift page. You make the art.</p>
          <p>
            <a className={styles.link} href="/partner-with-kin">
              Work with us
            </a>
          </p>
        </div>
      </section>
      </div>

      <aside className={styles.sideColumn}>
      <section className={styles.panel}>
        <p className={styles.demoLabel}>Step 2. You picked</p>
        <h2 className={styles.heading}>{selected.name}</h2>
        <p className={styles.price}>from ${selected.price}</p>
        <div className={styles.body}>
          <p>{selected.detail}</p>
          <p>Every template comes in three tiers. Pick how much of the artist you want in it, then tweak it or fill the form below.</p>
        </div>

        <div className={styles.tierTabs} role="tablist" aria-label="Gift tiers">
          <button
            type="button"
            role="tab"
            aria-selected={tier === "template"}
            className={tier === "template" ? styles.tabActive : styles.tab}
            onClick={() => setTier("template")}
          >
            Tier C. Template
            <span>${selected.price}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tier === "form"}
            className={tier === "form" ? styles.tabActive : styles.tab}
            onClick={() => setTier("form")}
          >
            Tier B. Form custom
            <span>$30</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tier === "commission"}
            className={tier === "commission" ? styles.tabActive : styles.tab}
            onClick={() => setTier("commission")}
          >
            Tier A. Full commission
            <span>from $90</span>
          </button>
        </div>

        {tier === "template" && (
          <div>
            <h3 className={styles.heading}>Tier C. Template</h3>
            <p className={styles.price}>${selected.price}</p>
            <div className={styles.body}>
              <p>Just cook the kiln. We will make you the gift.</p>
              <p>
                The artist cooks the template once. That template goes straight into a finished gift. You tweak it
                like building a burger, layer by layer. Names. Colors. Small details. A short questionnaire walks
                you through it, like a game.
              </p>
              <p>
                Then we turn those tweaks straight into a full gift website. Ready to give. The artist does not
                process each order. Cook it once. It can become a gift again and again.
              </p>
            </div>

            <div className={styles.demo}>
              <p className={styles.demoLabel}>Try the tweak</p>
              <label className={styles.field}>
                Name on the gift
                <input
                  value={giftName}
                  maxLength={20}
                  onChange={(e) => setGiftName(e.target.value)}
                  placeholder="Mia"
                />
              </label>
              <div className={styles.field}>
                <span>Main color</span>
                <div className={styles.swatches}>
                  {SWATCHES.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      aria-label={s.name}
                      aria-pressed={color.value === s.value}
                      className={color.value === s.value ? styles.swatchActive : styles.swatch}
                      style={{ backgroundColor: s.value }}
                      onClick={() => setColor(s)}
                    />
                  ))}
                </div>
              </div>
              <label className={styles.check}>
                <input type="checkbox" checked={card} onChange={(e) => setCard(e.target.checked)} />
                Add a physical card, mailed by us. +$5
              </label>

              <div className={styles.preview} style={{ backgroundColor: color.value }}>
                <p className={styles.previewSmall}>{selected.name}</p>
                <p className={styles.previewName}>{giftName.trim() || "Mia"}</p>
                <p className={styles.previewSmall}>made with a R3kin artist</p>
              </div>
              <p className={styles.total}>
                This template ${selected.price}
                {card ? " + card $5" : ""} = ${templateTotal}
              </p>
            </div>
          </div>
        )}

        {tier === "form" && (
          <div>
            <h3 className={styles.heading}>Tier B. Form custom</h3>
            <p className={styles.price}>$30 flat</p>
            <div className={styles.body}>
              <p>
                You fill in a form. The occasion. The names. What you want to say. The artist sees your form and
                makes your gift, in the spirit of this template.
              </p>
              <p>One price. $30. Fill it in and the artist cooks from it.</p>
            </div>

            <div className={styles.demo}>
              <p className={styles.demoLabel}>Try the form</p>
              <label className={styles.field}>
                Occasion
                <select value={occasion} onChange={(e) => setOccasion(e.target.value)}>
                  <option>Birthday</option>
                  <option>Anniversary</option>
                  <option>Thank you</option>
                  <option>Just because</option>
                </select>
              </label>
              <label className={styles.field}>
                Names
                <input
                  value={formNames}
                  maxLength={40}
                  onChange={(e) => setFormNames(e.target.value)}
                  placeholder="Mia and Leo"
                />
              </label>
              <label className={styles.field}>
                Your message
                <textarea
                  value={formMessage}
                  maxLength={120}
                  rows={2}
                  onChange={(e) => setFormMessage(e.target.value)}
                  placeholder="Two years, two cities, one cat."
                />
              </label>
              <label className={styles.field}>
                Style
                <select value={formStyle} onChange={(e) => setFormStyle(e.target.value)}>
                  <option>Warm and funny</option>
                  <option>Quiet and tender</option>
                  <option>Bold and bright</option>
                </select>
              </label>
              <p className={styles.total}>
                {occasion} for {formNames.trim() || "Mia and Leo"}. {formStyle}. Total $30
              </p>
            </div>
          </div>
        )}

        {tier === "commission" && (
          <div>
            <h3 className={styles.heading}>Tier A. Full commission</h3>
            <p className={styles.price}>from $90</p>
            <div className={styles.body}>
              <p>
                The full thing. You and the artist design it together from scratch. But the process is priced
                clearly, step by step, before you commit.
              </p>
              <p>
                One call is $20. One version is $35. You always know what the next step costs. It stays cheaper and
                simpler than commissioning an artist privately on your own.
              </p>
            </div>

            <div className={styles.demo}>
              <p className={styles.demoLabel}>Build your commission</p>
              <div className={styles.counter}>
                <span>Calls with the artist. $20 each</span>
                <span className={styles.counterControls}>
                  <button type="button" aria-label="Fewer calls" onClick={() => setCalls(Math.max(1, calls - 1))}>
                    −
                  </button>
                  {calls}
                  <button type="button" aria-label="More calls" onClick={() => setCalls(Math.min(5, calls + 1))}>
                    +
                  </button>
                </span>
              </div>
              <div className={styles.counter}>
                <span>Versions of the work. $35 each</span>
                <span className={styles.counterControls}>
                  <button
                    type="button"
                    aria-label="Fewer versions"
                    onClick={() => setVersions(Math.max(1, versions - 1))}
                  >
                    −
                  </button>
                  {versions}
                  <button
                    type="button"
                    aria-label="More versions"
                    onClick={() => setVersions(Math.min(6, versions + 1))}
                  >
                    +
                  </button>
                </span>
              </div>
              <p className={styles.total}>
                {calls} call{calls > 1 ? "s" : ""} + {versions} version{versions > 1 ? "s" : ""} = ${commissionTotal}
              </p>
            </div>
          </div>
        )}

        <div className={styles.stepBlock}>
          <p className={styles.demoLabel}>Step 3. Review your price</p>
          <div className={styles.body}>
            {tier === "template" && (
              <p>
                {selected.name}. Tier C template for {giftName.trim() || "Mia"}, {color.name.toLowerCase()}
                {card ? ", with a mailed card" : ""}. We build the finished gift website.
              </p>
            )}
            {tier === "form" && (
              <p>
                {selected.name}. Tier B form custom. {occasion} for {formNames.trim() || "Mia and Leo"},{" "}
                {formStyle.toLowerCase()}. The artist sees your form and makes it.
              </p>
            )}
            {tier === "commission" && (
              <p>
                {selected.name}. Tier A full commission. {calls} call{calls > 1 ? "s" : ""} and {versions} version
                {versions > 1 ? "s" : ""} with the artist.
              </p>
            )}
          </div>
          <p className={styles.total}>Total ${orderTotal}</p>
          {tier === "commission" ? (
            <p className={styles.total}>
              Deposit due today ${dueToday}. The other ${dueLater} is due when you approve the proof, before we
              release the final gift.
            </p>
          ) : (
            <p className={styles.total}>Due today ${dueToday}. Paid in full, nothing later.</p>
          )}
        </div>

        <div className={styles.stepBlock}>
          <p className={styles.demoLabel}>Step 4. Pre-order</p>
          {placed ? (
            <div className={styles.body}>
              <p>
                Pre-order placed. This is a demo, so no payment was taken.
                {tier === "commission"
                  ? " Next, we book your first call with the artist. You pay the rest only when you approve the proof."
                  : tier === "form"
                    ? " Next, the artist sees your form and starts making your gift."
                    : " Next, we build your gift website from your tweaks and send you the link."}
              </p>
              <button type="button" className={styles.textButton} onClick={() => setPlaced(false)}>
                Change something
              </button>
            </div>
          ) : (
            <>
              <button type="button" className={styles.preorderButton} onClick={() => setPlaced(true)}>
                {tier === "commission"
                  ? `Pre-order. Pay $${dueToday} deposit today`
                  : `Pre-order. Pay $${dueToday} today`}
              </button>
              <div className={styles.body}>
                <p>Demo checkout. No real payment, nothing is charged.</p>
              </div>
            </>
          )}
        </div>
      </section>

      </aside>
    </div>
  );
}
