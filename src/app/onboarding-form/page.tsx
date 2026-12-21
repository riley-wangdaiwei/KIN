"use client";

import { useState } from "react";
import styles from "./page.module.css";

const fields = [
  { key: "name", label: "Your name", type: "input" },
  { key: "email", label: "Your email", type: "input" },
  { key: "motto", label: "A one-line motto for your artist page", type: "input" },
  { key: "bio", label: "A short bio for customers (2 to 3 sentences)", type: "textarea" },
  { key: "format", label: "A gift format you would love to make, in your style (1 to 2 sentences)", type: "textarea" },
  { key: "pricing", label: "How would you like to price it? Per piece, or a base price plus personalization? A rough range is fine.", type: "textarea" },
  { key: "capacity", label: "How many commissions could you take per month?", type: "input" },
  { key: "turnaround", label: "How long does one piece usually take?", type: "input" },
  { key: "materials", label: "What do you need from the customer? Photos, stories, letters?", type: "textarea" },
  { key: "revisions", label: "How many rounds of revisions feel fair to you?", type: "input" },
  { key: "process", label: "Can we show your sketch or process photos? (yes / no / ask me each time)", type: "input" },
  { key: "instagram", label: "Your Instagram, so we can tag you", type: "input" },
  { key: "pageFixes", label: "Anything to fix on your artist page? Bio, images, links", type: "textarea" },
  { key: "contact", label: "How do you prefer to talk? Demo call, email, or WhatsApp?", type: "input" },
] as const;

export default function ArtistFormPage() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("sending");
    try {
      const response = await fetch("/api/onboarding-form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      setState(response.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <main className={styles.page}>
        <div className={styles.column}>
          <h1>Thank you.</h1>
          <p>We got your answers. We will write back within a week.</p>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.column}>
        <h1>Artist onboarding form</h1>
        <p className={styles.intro}>
          To make it easier for you, we put our questions in one place.
          It takes a few minutes. Every question needs an answer.
        </p>
        <form className={styles.form} onSubmit={submit}>
          {fields.map((field) => (
            <label key={field.key} className={styles.label}>
              <span>{field.label}</span>
              {field.type === "textarea" ? (
                <textarea
                  required
                  rows={3}
                  value={values[field.key] ?? ""}
                  onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                />
              ) : (
                <input
                  required
                  value={values[field.key] ?? ""}
                  onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                />
              )}
            </label>
          ))}
          <button type="submit" disabled={state === "sending"}>
            {state === "sending" ? "Sending..." : "Send to R3kin"}
          </button>
          {state === "error" && <p>Something went wrong. Please try again, or reply by email.</p>}
        </form>
      </div>
    </main>
  );
}
