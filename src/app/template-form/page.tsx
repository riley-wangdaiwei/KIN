"use client";

import { useState } from "react";
import styles from "./page.module.css";

/* Template brainstorm + materials form for R3kin artists.
   Submissions email the team inbox; Muse files each one
   into the "R3kin template submissions" sheet. */

const fields = [
  { key: "name", label: "Your name", type: "input" },
  { key: "email", label: "Your email", type: "input" },
  {
    key: "templateType",
    label: "Template type",
    type: "select",
    options: [
      "Interactive world",
      "Calendar",
      "Photo album",
      "Map",
      "Build your own poetry",
      "Something else",
    ],
  },
  {
    key: "concept",
    label: "Your template idea, in a few sentences",
    type: "textarea",
    placeholder:
      "For example: a hand-drawn street where each shop holds a memory. Tap the bakery, their first date pops up.",
  },
  {
    key: "occasion",
    label: "Who is it for, and for what occasion?",
    type: "textarea",
    placeholder: "Couples, long distance, a birthday, a thank-you...",
  },
  {
    key: "structure",
    label: "How does it unfold? Pages, scenes, or steps",
    type: "textarea",
  },
  {
    key: "layers",
    label: "What can the customer tweak?",
    type: "textarea",
    placeholder:
      "Colors, patterns, swappable characters, names, photos, text. Which parts change per customer, and which stay fixed?",
  },
  {
    key: "materials",
    label: "Links to your materials",
    type: "textarea",
    placeholder:
      "Example images, files, fonts, colors. A Drive, Dropbox, or portfolio link is perfect.",
  },
  {
    key: "sampleText",
    label: "Sample text or wording, if any",
    type: "textarea",
  },
  {
    key: "needs",
    label: "What do you need from us?",
    type: "textarea",
    placeholder: "Photos from the customer, a story, technical help...",
  },
  {
    key: "timeline",
    label: "How long would it take you to make?",
    type: "select",
    options: ["Under a week", "1 to 2 weeks", "2 to 4 weeks", "Longer, ask me"],
  },
  { key: "questions", label: "Any questions for us?", type: "textarea" },
] as const;

export default function TemplateFormPage() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [images, setImages] = useState<File[]>([]);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">(
    "idle",
  );

  function pickImages(event: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(event.target.files ?? [])
      .filter((f) => f.type.startsWith("image/") && f.size <= 4 * 1024 * 1024)
      .slice(0, 5);
    setImages(picked);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("sending");
    try {
      const attachments = await Promise.all(
        images.map(
          (file) =>
            new Promise<{ filename: string; content: string }>(
              (resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () =>
                  resolve({
                    filename: file.name,
                    content: String(reader.result).split(",")[1] ?? "",
                  });
                reader.onerror = reject;
                reader.readAsDataURL(file);
              },
            ),
        ),
      );
      const response = await fetch("/api/template-form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, attachments }),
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
          <p>We got your template idea and materials. We will write back soon.</p>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.column}>
        <h1>Template brainstorm</h1>
        <p className={styles.intro}>
          This is where template ideas and materials come in. Rough is fine.
          A few sentences and a link to your examples beat a polished pitch.
        </p>
        <p className={styles.intro}>
          One principle: our simplest tier has to be makeable right away by
          tweaking simple things. So design the variations in. Different
          colors, different patterns, a few swappable characters. The
          customer picks, we assemble, it ships. No new drawing per order.
        </p>
        <form className={styles.form} onSubmit={submit}>
          {fields.map((field) => (
            <label key={field.key} className={styles.label}>
              <span>{field.label}</span>
              {field.type === "select" ? (
                <select
                  required
                  value={values[field.key] ?? ""}
                  onChange={(e) =>
                    setValues({ ...values, [field.key]: e.target.value })
                  }
                >
                  <option value="" disabled>
                    Choose one
                  </option>
                  {field.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : field.type === "textarea" ? (
                <textarea
                  rows={4}
                  placeholder={"placeholder" in field ? field.placeholder : undefined}
                  value={values[field.key] ?? ""}
                  onChange={(e) =>
                    setValues({ ...values, [field.key]: e.target.value })
                  }
                />
              ) : (
                <input
                  required={field.key === "name" || field.key === "email"}
                  type={field.key === "email" ? "email" : "text"}
                  value={values[field.key] ?? ""}
                  onChange={(e) =>
                    setValues({ ...values, [field.key]: e.target.value })
                  }
                />
              )}
            </label>
          ))}
          <label className={styles.label}>
            <span>Upload images (up to 5, 4MB each)</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={pickImages}
            />
            {images.length > 0 && (
              <span className={styles.intro}>
                {images.map((f) => f.name).join(", ")}
              </span>
            )}
          </label>
          <button type="submit" disabled={state === "sending"}>
            {state === "sending" ? "Sending..." : "Send"}
          </button>
          {state === "error" && (
            <p className={styles.intro}>
              That did not go through. Please try again, or email us at
              teams@r3kin.info.
            </p>
          )}
        </form>
      </div>
    </main>
  );
}
