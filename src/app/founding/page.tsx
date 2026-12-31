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
  const paid = params.get("paid") === "1";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function reserve() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          returnPath: "/founding",
          items: [
            { name: "R3kin founding cohort reserve", amount: 500, quantity: 1 },
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        setError(data.error || "Payment could not start. Try again.");
        setBusy(false);
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("Payment could not start. Try again.");
      setBusy(false);
    }
  }

  return (
    <EditorialPage
      eyebrow="FOUNDING COHORT"
      title="First 50 in."
      intro="Templates are coming. Reserve your spot now."
      homepageChrome
    >
      {paid && (
        <section className={styles.panel}>
          <p className={styles.big}>You are in. Payment received.</p>
          <p className={styles.line}>
            Your $5 becomes $15 credit when templates open. We will be in
            touch.
          </p>
        </section>
      )}

      <section className={styles.panel}>
        <p className={styles.big}>$5 today. $15 credit later.</p>
        <p className={styles.line}>Limited to 50 people.</p>
        <button
          type="button"
          className={styles.bigButton}
          onClick={reserve}
          disabled={busy}
        >
          {busy ? "Opening checkout..." : "Reserve for $5"}
        </button>
        {error && <p className={styles.line}>{error}</p>}
      </section>

      <section className={styles.panel}>
        <h2 className={styles.stepLabel}>How it works</h2>
        <ol className={styles.steps}>
          <li>1. Reserve for $5</li>
          <li>2. Invite friends with your link</li>
          <li>3. Templates open. Your $5 is $15 credit</li>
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
