"use client";

import { useState } from "react";
import styles from "./page.module.css";

const fields = [
  { key: "name", label: "Your name", type: "input" },
  { key: "email", label: "Your email", type: "input" },
  { key: "bio", label: "A short bio for customers", type: "textarea" },
  { key: "format", label: "A gift format you would love to make, in your style", type: "textarea", placeholder: "For example: a hand-drawn map of a couple's first year together. Or: their chat history turned into a small comic." },
  { key: "availability", label: "Your availability for commissions", type: "select", options: ["1 to 2 per month", "3 to 5 per month", "More than 5 per month", "Only occasionally, ask me first", "Not right now"] },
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
        <p className={styles.intro}>
          Don't stress about writing long answers. We just want to get a feel of what you're thinking, and we can talk in detail later.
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
