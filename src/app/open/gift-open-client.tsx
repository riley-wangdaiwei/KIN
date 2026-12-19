"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  formatCountdown,
  normalizeCode,
  type GiftOpenResult,
} from "@/features/gift-codes/gift-codes";
import { storage } from "@/lib/storage";
import styles from "./open.module.css";

type View =
  | { kind: "checking" }
  | { kind: "input" }
  | {
      kind: "waiting";
      recipientName: string | null;
      giverName: string | null;
      lines: string[];
      unlockAt: string | null;
    }
  | {
      kind: "open";
      recipientName: string | null;
      giverName: string | null;
      giftUrl: string;
    };

const NOT_FOUND_MESSAGE = "We couldn't find that code.";
const RATE_LIMITED_MESSAGE =
  "Too many tries. Please wait a few minutes and try again.";
const GENERIC_MESSAGE = "Something went wrong. Please try again.";

function namesLine(
  recipientName: string | null,
  giverName: string | null,
): string | null {
  if (recipientName && giverName) return `For ${recipientName}, from ${giverName}`;
  if (recipientName) return `For ${recipientName}`;
  if (giverName) return `From ${giverName}`;
  return null;
}

function Logo() {
  return (
    <a
      className={styles.logoLink}
      href="https://www.r3kin.info"
      aria-label="R3kin home"
    >
      <Image
        className={styles.logo}
        src="/r3kin-logo-white-transparent-v3.png"
        alt="R3kin"
        width={2940}
        height={1336}
        sizes="144px"
        priority
      />
    </a>
  );
}

// One line at a time, fading in and out in a loop, about 4 seconds each.
// Reduced motion shows every line at once, still.
function FadingLines({ lines }: { lines: string[] }) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(query.matches);
    syncMotion();
    query.addEventListener("change", syncMotion);
    return () => query.removeEventListener("change", syncMotion);
  }, []);

  useEffect(() => {
    if (reducedMotion || lines.length === 0) return;
    let fadeOut: number | undefined;
    let advance: number | undefined;
    const fadeIn = window.setTimeout(() => setVisible(true), 60);
    const cycle = () => {
      fadeOut = window.setTimeout(() => setVisible(false), 3200);
      advance = window.setTimeout(() => {
        setIndex((current) => (current + 1) % lines.length);
        setVisible(true);
        cycle();
      }, 4000);
    };
    cycle();
    return () => {
      window.clearTimeout(fadeIn);
      window.clearTimeout(fadeOut);
      window.clearTimeout(advance);
    };
  }, [lines, reducedMotion]);

  if (lines.length === 0) return null;
  if (reducedMotion) {
    return (
      <div className={styles.linesStatic}>
        {lines.map((line, lineIndex) => (
          <p key={lineIndex}>{line}</p>
        ))}
      </div>
    );
  }
  return (
    <p
      className={styles.line}
      style={{ opacity: visible ? 1 : 0 }}
      aria-live="off"
    >
      {lines[index % lines.length]}
    </p>
  );
}

function Countdown({
  unlockAt,
  onDue,
}: {
  unlockAt: string;
  onDue: () => void;
}) {
  const [remainingMs, setRemainingMs] = useState(
    () => new Date(unlockAt).getTime() - Date.now(),
  );
  const dueFired = useRef(false);

  useEffect(() => {
    dueFired.current = false;
    const tick = () => {
      const remaining = new Date(unlockAt).getTime() - Date.now();
      setRemainingMs(remaining);
      if (remaining <= 0 && !dueFired.current) {
        dueFired.current = true;
        onDue();
      }
    };
    tick();
    const interval = window.setInterval(tick, 20_000);
    return () => window.clearInterval(interval);
  }, [unlockAt, onDue]);

  if (remainingMs <= 0) return null;
  return <p className={styles.countdown}>{formatCountdown(remainingMs)}</p>;
}

export default function GiftOpenClient() {
  const [view, setView] = useState<View>({ kind: "checking" });
  const [error, setError] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const currentCode = useRef<string | null>(null);

  const lookup = useCallback(
    async (rawCode: string, fromStorage: boolean) => {
      const code = normalizeCode(rawCode);
      if (!code) {
        setView({ kind: "input" });
        setError(NOT_FOUND_MESSAGE);
        return;
      }
      setSubmitting(true);
      try {
        const response = await fetch("/api/gift/open", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        });
        if (!response.ok) throw new Error("lookup failed");
        const result = (await response.json()) as GiftOpenResult;

        if (result.state === "waiting" || result.state === "open") {
          currentCode.current = code;
          try {
            storage.saveGiftCode(code);
          } catch {
            // Remembering is a convenience; never block the gift on it.
          }
          setError(null);
          setView(
            result.state === "waiting"
              ? {
                  kind: "waiting",
                  recipientName: result.recipientName,
                  giverName: result.giverName,
                  lines: result.lines,
                  unlockAt: result.unlockAt,
                }
              : {
                  kind: "open",
                  recipientName: result.recipientName,
                  giverName: result.giverName,
                  giftUrl: result.giftUrl,
                },
          );
        } else if (result.state === "rate_limited") {
          setView({ kind: "input" });
          setError(RATE_LIMITED_MESSAGE);
        } else {
          if (fromStorage) {
            try {
              storage.clearGiftCode();
            } catch {
              // Nothing to clear if storage is unavailable.
            }
            currentCode.current = null;
          }
          setView({ kind: "input" });
          setError(NOT_FOUND_MESSAGE);
        }
      } catch {
        setView({ kind: "input" });
        setError(GENERIC_MESSAGE);
      } finally {
        setSubmitting(false);
      }
    },
    [],
  );

  // Returning visitors skip the input: a remembered code goes straight to
  // its waiting/open state, with only the logo showing while we check.
  // Browser storage is only available after mount; this initializes the
  // hydrated UI.
  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = storage.getGiftCode();
    } catch {
      stored = null;
    }
    /* eslint-disable react-hooks/set-state-in-effect */
    if (stored) {
      void lookup(stored, true);
    } else {
      setView({ kind: "input" });
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [lookup]);

  const useDifferentCode = () => {
    try {
      storage.clearGiftCode();
    } catch {
      // Nothing to clear if storage is unavailable.
    }
    currentCode.current = null;
    setInput("");
    setError(null);
    setView({ kind: "input" });
  };

  const recheckAtUnlock = useCallback(() => {
    if (currentCode.current) {
      void lookup(currentCode.current, false);
    }
  }, [lookup]);

  const names =
    view.kind === "waiting" || view.kind === "open"
      ? namesLine(view.recipientName, view.giverName)
      : null;

  return (
    <div className={styles.column}>
      <header className={styles.header}>
        <Logo />
      </header>

      <div className={styles.middle}>
        {view.kind === "input" && (
          <form
            className={styles.form}
            onSubmit={(event) => {
              event.preventDefault();
              void lookup(input, false);
            }}
          >
            <label className={styles.label} htmlFor="gift-code">
              Enter the code on your card
            </label>
            <input
              id="gift-code"
              className={styles.input}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              autoCapitalize="characters"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              maxLength={24}
              placeholder="ABC-234"
            />
            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}
            <button
              className={styles.submit}
              type="submit"
              disabled={submitting}
            >
              Continue
            </button>
          </form>
        )}

        {(view.kind === "waiting" || view.kind === "open") && (
          <>
            {names && <p className={styles.names}>{names}</p>}
            {view.kind === "waiting" && (
              <>
                <div className={styles.linesArea}>
                  <FadingLines
                    key={view.lines.join("\n")}
                    lines={view.lines}
                  />
                </div>
                {view.unlockAt && (
                  <Countdown unlockAt={view.unlockAt} onDue={recheckAtUnlock} />
                )}
              </>
            )}
            {view.kind === "open" && (
              <a className={styles.openButton} href={view.giftUrl}>
                Open your gift
              </a>
            )}
            <button
              className={styles.differentCode}
              type="button"
              onClick={useDifferentCode}
            >
              Use a different code
            </button>
          </>
        )}
      </div>

      <footer className={styles.footer}>
        <p>This gift was made with an artist on R3kin</p>
        <a className={styles.makeGift} href="/my-gifting-identity">
          Make a gift for someone →
        </a>
      </footer>
    </div>
  );
}
