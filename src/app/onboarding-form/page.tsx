"use client";

import { useState } from "react";
import styles from "./page.module.css";

const fields = [
  { key: "name", label: "Your name", type: "input" },
  { key: "email", label: "Your email", type: "input" },
  { key: "bio", label: "A short bio for customers (2 to 3 sentences)", type: "textarea" },
  { key: "format", label: "A gift format you would love to make, in your style (1 to 2 sentences)", type: "textarea", placeholder: "Example, illustrator: "Our Map". Fixed style and frame. Customer gives 3 places, one line each. You hand-draw one tiny custom detail, like their dog at the cafe where they met." },
  { key: "availability", label: "Each order needs one small hand-made touch, about 15 to 20 minutes. How many can you take?", type: "select", options: ["Up to 5 per month", "5 to 15 per month", "15 to 30 per month", "As many as come in", "Not right now"] },
  { key: "turnaround", label: "How quickly can you finish one order?", type: "select", options: ["Within 24 hours", "Within 2 to 3 days", "Within a week"] },
  { key: "instagram", label: "Your Instagram, so we can tag you", type: "input" },
  { key: "pageFixes", label: "Anything to fix on your artist page? Bio, images, links", type: "textarea" },
  { key: "demoCall", label: "Would you like a demo call with us?", type: "select", options: ["Yes, I would love to see the project and how my work could fit", "No, email is enough"] },
  { key: "contact", label: "Preferred communication method", type: "select", options: ["Email", "WhatsApp", "Instagram DM", "Other"] },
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
          Thank you for being one of the most important parts of this project. We are building something that brings fair pay for human artists, anthropological methods, and real attention to the people around us.
        </p>
        <form className={styles.form} onSubmit={submit}>
          {fields.map((field) => (
            <label key={field.key} className={styles.label}>
              <span>{field.label}</span>
              {field.type === "select" ? (
                <select
                  required
                  value={values[field.key] ?? ""}
                  onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                >
                  <option value="" disabled>Choose one</option>
                  {field.options.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              ) : null}
              {field.key === "contact" && values.contact === "Other" && (
                <input
                  required
                  placeholder="Tell us which"
                  value={values.contactOther ?? ""}
                  onChange={(e) => setValues({ ...values, contactOther: e.target.value })}
                />
              )}
              {field.type === "select" ? null : field.type === "textarea" ? (
                <textarea
                  required
                  rows={3}
                  placeholder={"placeholder" in field ? field.placeholder : undefined}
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
