"use client";

import Link from "next/link";
import { useState } from "react";
import BookingTrigger from "@/components/site/BookingTrigger";
import styles from "./how-it-works-content.module.css";

const navigation = [
  { href: "/how-it-works", label: "What is R3kin" },
  { href: "/gifts", label: "Gift packages" },
  { href: "/artists", label: "For artists and partners" },
  { href: "/my-gifting-identity", label: "A gifting identity" },
];

const footerLinks = [
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms" },
  { href: "/artist-terms", label: "Artist Terms" },
  { href: "/contact", label: "Contact" },
  { href: "/partner-with-kin", label: "Partner with R3kin" },
];

const steps = [
  {
    number: "01",
    title: "Collect little impressions",
    details: [
      "Think of it as a canvas for the people you love",
      "What color is your best friend? What movie do they remind you of?",
      "What would their childhood smell like?",
    ],
  },
  {
    number: "02",
    title: "Swap ideas, meet an artist",
    details: [
      "Swap ideas with fellow gifters",
      "Pick an artist template, or tell us who the gift is for",
      "We connect you with an artist who fits them. You talk to the artist directly",
    ],
  },
  {
    number: "03",
    title: "Make it entirely their own",
    details: [
      "Work with an artist to turn those impressions into something entirely their own, at a fair price",
      "A designed digital publication gathers selected memories as the hero gift",
      "Books, flowers, and treats from partner stores can be fillings",
      "Free with a partner-store purchase, and free for Emory, Sciences Po, and Kingston School of Art students. Or we will mail you one for $5.",
      "It can include selected memories, photos, and artwork you have permission to share",
      "Your personal message becomes a dedication, and the README explains the private link and keepsake PDF",
      "The story of its making is included. The artist’s process note explains their choices, and you send your friend the private link",
      "Because the story behind a gift is part of the gift",
    ],
  },
  {
    number: "04",
    title: "A personal portfolio",
    details: [
      "Every gift builds your personal portfolio",
      "It shows which artists you worked with",
      "It shows your gifting style",
      "We help curate your personal gifting style",
      "You share it and collaborate with more artists",
      "You gift more people in your own style",
      "The loop keeps going",
    ],
  },
];

export default function HowItWorksContent() {
  const [flipped, setFlipped] = useState<boolean[]>(() =>
    steps.map(() => false),
  );

  function toggleCard(index: number) {
    setFlipped((current) =>
      current.map((isFlipped, cardIndex) =>
        cardIndex === index ? !isFlipped : isFlipped,
      ),
    );
  }

  return (
    <>
      <header className={styles.header}>
        <Link className={styles.wordmark} href="/" aria-label="R3kin home">
          R3kin
        </Link>
        <nav className={styles.navigation} aria-label="Main navigation">
          {navigation.map((item) => (
            <Link href={item.href} key={item.href}>
              {item.label}
            </Link>
          ))}
          <BookingTrigger
            className={`${styles.navigationCta} kin-glass-hover`}
          >
            book a free curation meeting
          </BookingTrigger>
        </nav>
      </header>

      <section className={styles.hero}>
        <h1>how to become an artist in gifting?</h1>
      </section>

      <section aria-label="The gifting process" className={styles.steps}>
        {steps.map((step, index) => (
          <button
            aria-label={`${step.number} ${step.title}. Flip to read the step.`}
            aria-pressed={flipped[index]}
            className={`${styles.card} ${flipped[index] ? styles.isFlipped : ""}`}
            key={step.number}
            onClick={() => toggleCard(index)}
            type="button"
          >
            <span className={styles.cardInner}>
              <span className={styles.cardFront}>
                <span className={styles.cardNumber}>{step.number}</span>
                <span className={styles.cardTitle}>
                  <em>{step.title}</em>
                </span>
                <span className={styles.hint}>flip to read</span>
              </span>
              <span className={styles.cardBack}>
                <span className={styles.cardNumber}>{step.number}</span>
                <span className={styles.details}>
                  {step.details.map((detail) => (
                    <span className={styles.detailLine} key={detail}>
                      {detail}
                    </span>
                  ))}
                </span>
                <span className={styles.hint}>flip back</span>
              </span>
            </span>
          </button>
        ))}
      </section>

      <div className={styles.ctaWrap}>
        <BookingTrigger
          className={`${styles.navigationCta} kin-glass-hover`}
        >
          book a free curation meeting
        </BookingTrigger>
      </div>

    </>
  );
}

export function HowItWorksFooter() {
  return (
    <footer className={styles.footer}>
      <Link className={styles.footerWordmark} href="/" aria-label="R3kin home">
        R3kin
      </Link>
      <nav className={styles.footerLinks} aria-label="Footer navigation">
        {footerLinks.map((item) => (
          <Link href={item.href} key={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>
      <span className={styles.footerNote}>© {new Date().getFullYear()} R3kin</span>
    </footer>
  );
}
