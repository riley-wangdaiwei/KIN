"use client";

import { useState } from "react";
import styles from "./page.module.css";

type TierId = "template" | "form" | "commission";

const SWATCHES = [
  { name: "Purple", value: "#6a4fc6" },
  { name: "Pink", value: "#e58bb1" },
  { name: "Green", value: "#5f8f6a" },
  { name: "Blue", value: "#5b7fb8" },
  { name: "Yellow", value: "#e3b93e" },
];

export default function TiersDemo() {
  const [tier, setTier] = useState<TierId>("template");

  // Tier C tweak demo
  const [giftName, setGiftName] = useState("Mia");
  const [color, setColor] = useState(SWATCHES[0]);
  const [card, setCard] = useState(false);
  const templatePrice = 10;
  const templateTotal = templatePrice + (card ? 5 : 0);

  // Tier B form demo, flat $30
  const [occasion, setOccasion] = useState("Birthday");
  const [formNames, setFormNames] = useState("Mia and Leo");
  const [formMessage, setFormMessage] = useState("Two years, two cities, one cat.");
  const [formStyle, setFormStyle] = useState("Warm and funny");

  // Tier A counters
  const [calls, setCalls] = useState(1);
  const [versions, setVersions] = useState(2);
  const commissionTotal = calls * 20 + versions * 35;

  return (
    <div>
      <div className={styles.tierTabs} role="tablist" aria-label="Gift tiers">
        <button
          type="button"
          role="tab"
          aria-selected={tier === "template"}
          className={tier === "template" ? styles.tabActive : styles.tab}
          onClick={() => setTier("template")}
        >
          Tier C. Template
          <span>$5 to $15</span>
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
        <section className={styles.panel}>
          <h2 className={styles.heading}>Tier C. Template</h2>
          <p className={styles.price}>$5 to $15 each</p>
          <div className={styles.body}>
            <p>
              The artist cooks the template once. You tweak it like building a burger, layer by
              layer. Names. Colors. Small details. A short questionnaire walks you through it,
              like a game.
            </p>
            <p>We build your tweaks into a full gift website. The artist does not redo work for each order.</p>
            <p>Templates also come as a deck. Pick a bundle and save. No subscription needed to use them all.</p>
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
              <p className={styles.previewSmall}>A gift for</p>
              <p className={styles.previewName}>{giftName.trim() || "Mia"}</p>
              <p className={styles.previewSmall}>made with a R3kin artist</p>
            </div>
            <p className={styles.total}>
              This template ${templatePrice}
              {card ? " + card $5" : ""} = ${templateTotal}
            </p>
          </div>
        </section>
      )}

      {tier === "form" && (
        <section className={styles.panel}>
          <h2 className={styles.heading}>Tier B. Form custom</h2>
          <p className={styles.price}>$30 flat</p>
          <div className={styles.body}>
            <p>
              You fill in a form. The occasion. The names. What you want to say. The artist sees
              your form and makes your gift.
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
        </section>
      )}

      {tier === "commission" && (
        <section className={styles.panel}>
          <h2 className={styles.heading}>Tier A. Full commission</h2>
          <p className={styles.price}>from $90</p>
          <div className={styles.body}>
            <p>
              The full thing. You and the artist design it together from scratch. But the process
              is priced clearly, step by step, before you commit.
            </p>
            <p>
              One call is $20. One version is $35. You always know what the next step costs. It
              stays cheaper and simpler than commissioning an artist privately on your own.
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
                <button type="button" aria-label="Fewer versions" onClick={() => setVersions(Math.max(1, versions - 1))}>
                  −
                </button>
                {versions}
                <button type="button" aria-label="More versions" onClick={() => setVersions(Math.min(6, versions + 1))}>
                  +
                </button>
              </span>
            </div>
            <p className={styles.total}>
              {calls} call{calls > 1 ? "s" : ""} + {versions} version{versions > 1 ? "s" : ""} = ${commissionTotal}
            </p>
          </div>
        </section>
      )}

      <section className={styles.panel}>
        <h2 className={styles.heading}>For artists</h2>
        <div className={styles.body}>
          <p>
            Cook a template once and it can sell again and again. Take form orders when you want
            quick work. Take commissions when you want the deep ones.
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
  );
}
