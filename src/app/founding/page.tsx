"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import EditorialPage from "@/components/site/EditorialPage";
import styles from "./page.module.css";

const leaderboard = [
  { rank: "1", name: "Sample name A", invites: "12 invited", voucher: "$50" },
  { rank: "2", name: "Sample name B", invites: "9 invited", voucher: "$30" },
  { rank: "3", name: "Sample name C", invites: "7 invited", voucher: "$20" },
];

function FoundingContent() {
  const params = useSearchParams();
  const ref = params.get("ref") || "";
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [joined, setJoined] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const inviteLink =
    "https://www.r3kin.info/founding?ref=" + encodeURIComponent(email.trim());

  async function joinList() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email and try again.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/founding-list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), ref }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "That could not be saved. Try again.");
        setBusy(false);
        return;
      }
      setJoined(true);
    } catch {
      setError("That could not be saved. Try again.");
    }
    setBusy(false);
  }

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <EditorialPage
      eyebrow="FOUNDING COHORT"
      title="First 50 in."
      intro="Templates are coming. Reserve your spot now."
      homepageChrome
    >
      <section className={styles.panel}>
        <p className={styles.big}>Join the email list.</p>
        <p className={styles.line}>Limited to 50 people.</p>
        {!joined ? (
          <>
            <label className={styles.field}>
              Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") joinList();
                }}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </label>
            <button
              type="button"
              className={styles.bigButton}
              onClick={joinList}
              disabled={busy}
            >
              {busy ? "Adding..." : "Add me to the list"}
            </button>
          </>
        ) : (
          <>
            <p className={styles.big}>You are in.</p>
            <p className={styles.line}>
              Invite friends to the list with your link. Top three inviters
              win vouchers.
            </p>
            <p className={styles.line}>{inviteLink}</p>
            <button
              type="button"
              className={styles.bigButton}
              onClick={copyInvite}
            >
              {copied ? "Copied" : "Copy invite link"}
            </button>
          </>
        )}
        {error && <p className={styles.line}>{error}</p>}
      </section>

      <section className={styles.panel}>
        <h2 className={styles.stepLabel}>How it works</h2>
        <ol className={styles.steps}>
          <li>1. Add your email to the list</li>
          <li>2. Invite friends with your link</li>
          <li>3. Templates open. You are first in</li>
        </ol>
      </section>

      <section className={styles.panel}>
        <h2 className={styles.stepLabel}>Bring friends</h2>
        <p className={styles.line}>
          Top three inviters win vouchers. Sample leaderboard.
        </p>
        <div className={styles.list}>
          {leaderboard.map((row) => (
            <div key={row.rank} className={styles.row}>
              <span>
                {row.rank}. {row.name}
              </span>
              <span>{row.invites}</span>
              <span>{row.voucher}</span>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.panel}>
        <h2 className={styles.stepLabel}>Raffle</h2>
        <p className={styles.line}>
          Everyone in the cohort is entered. One winner gets a free Tier B
          custom gift, made by an artist.
        </p>
      </section>
    </EditorialPage>
  );
}

export default function FoundingPage() {
  return (
    <Suspense>
      <FoundingContent />
    </Suspense>
  );
}
