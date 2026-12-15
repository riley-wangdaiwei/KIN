"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  GIFT_CODE_STATUSES,
  utcToZonedInputValue,
  zonedTimeToUtc,
  type AdminGiftCode,
  type GiftCodeStatus,
} from "@/features/gift-codes/gift-codes";
import styles from "./admin.module.css";

type Phase = "loading" | "login" | "unconfigured" | "ready";

interface EditForm {
  status: GiftCodeStatus;
  giftUrl: string;
  unlockLocal: string;
  unlockTimezone: string;
  recipientName: string;
  giverName: string;
  linesText: string;
}

const STATUS_LABELS: Record<GiftCodeStatus, string> = {
  unassigned: "Unassigned",
  scheduled: "Scheduled",
  hold: "Hold",
  open: "Open now",
};

function browserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

function timeZoneOptions(current: string): string[] {
  let zones: string[] = [];
  try {
    zones =
      typeof Intl.supportedValuesOf === "function"
        ? Intl.supportedValuesOf("timeZone")
        : [];
  } catch {
    zones = [];
  }
  if (zones.length === 0) {
    zones = [
      "UTC",
      "Asia/Shanghai",
      "America/New_York",
      "America/Chicago",
      "America/Denver",
      "America/Los_Angeles",
      "Europe/London",
      "Europe/Paris",
    ];
  }
  return zones.includes(current) ? zones : [current, ...zones];
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export default function AdminClient() {
  const [phase, setPhase] = useState<Phase>("loading");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  const [codes, setCodes] = useState<AdminGiftCode[]>([]);
  const [filter, setFilter] = useState("");
  const [generateCount, setGenerateCount] = useState("20");
  const [createdCodes, setCreatedCodes] = useState<string[]>([]);
  const [generateMessage, setGenerateMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<EditForm | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const loadCodes = useCallback(async () => {
    const response = await fetch("/api/admin/codes", { cache: "no-store" });
    if (response.status === 401) {
      setPhase("login");
      return;
    }
    if (response.status === 503) {
      setPhase("unconfigured");
      return;
    }
    if (!response.ok) throw new Error("load failed");
    const data = (await response.json()) as { codes: AdminGiftCode[] };
    setCodes(data.codes);
    setPhase("ready");
  }, []);

  // Initial load decides between the login form and the panel; the session
  // cookie can only be checked from the browser after mount.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    loadCodes().catch(() => setPhase("login"));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [loadCodes]);

  const login = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoginError(null);
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (response.status === 503) {
      setPhase("unconfigured");
      return;
    }
    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      setLoginError(data?.error ?? "Could not sign in.");
      return;
    }
    setPassword("");
    await loadCodes().catch(() => setLoginError("Could not load codes."));
  };

  const generate = async () => {
    setBusy(true);
    setGenerateMessage(null);
    try {
      const response = await fetch("/api/admin/codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count: Number(generateCount) }),
      });
      const data = (await response.json().catch(() => null)) as {
        codes?: string[];
        error?: string;
      } | null;
      if (!response.ok) {
        setGenerateMessage(data?.error ?? "Could not generate codes.");
        if (data?.codes) setCreatedCodes(data.codes);
        return;
      }
      setCreatedCodes(data?.codes ?? []);
      setGenerateMessage(
        `Created ${data?.codes?.length ?? 0} codes. Write one on each card.`,
      );
      await loadCodes();
    } catch {
      setGenerateMessage("Could not generate codes.");
    } finally {
      setBusy(false);
    }
  };

  const selectCode = (code: AdminGiftCode) => {
    const timeZone = code.unlockTimezone || browserTimeZone();
    setSelectedId(code.id);
    setSaveMessage(null);
    setForm({
      status: code.status,
      giftUrl: code.giftUrl ?? "",
      unlockLocal: code.unlockAt
        ? utcToZonedInputValue(new Date(code.unlockAt), timeZone)
        : "",
      unlockTimezone: timeZone,
      recipientName: code.recipientName ?? "",
      giverName: code.giverName ?? "",
      linesText: code.lines.join("\n"),
    });
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedId || !form) return;
    setBusy(true);
    setSaveMessage(null);
    try {
      const unlockDate = form.unlockLocal
        ? zonedTimeToUtc(form.unlockLocal, form.unlockTimezone)
        : null;
      if (form.unlockLocal && !unlockDate) {
        setSaveMessage("That unlock date/time could not be read.");
        return;
      }
      const response = await fetch("/api/admin/codes/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedId,
          status: form.status,
          giftUrl: form.giftUrl,
          unlockAt: unlockDate ? unlockDate.toISOString() : null,
          unlockTimezone: form.unlockTimezone,
          recipientName: form.recipientName,
          giverName: form.giverName,
          lines: form.linesText.split("\n"),
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        code?: AdminGiftCode;
        error?: string;
      } | null;
      if (!response.ok || !data?.code) {
        setSaveMessage(data?.error ?? "Could not save.");
        return;
      }
      const saved = data.code;
      setCodes((current) =>
        current.map((code) => (code.id === saved.id ? saved : code)),
      );
      setSaveMessage(`Saved ${saved.code}.`);
    } catch {
      setSaveMessage("Could not save.");
    } finally {
      setBusy(false);
    }
  };

  const visibleCodes = useMemo(() => {
    const needle = filter.trim().toLowerCase();
    if (!needle) return codes;
    return codes.filter((code) =>
      [code.code, code.status, code.recipientName ?? "", code.giverName ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [codes, filter]);

  const selected = codes.find((code) => code.id === selectedId) ?? null;

  if (phase === "loading") {
    return (
      <div className={styles.wrap}>
        <h1 className={styles.title}>Gift codes</h1>
        <p>Loading…</p>
      </div>
    );
  }

  if (phase === "unconfigured") {
    return (
      <div className={styles.wrap}>
        <h1 className={styles.title}>Gift codes</h1>
        <p>
          Admin password is not configured. Set KIN_ADMIN_PASSWORD in the
          environment, then reload this page.
        </p>
      </div>
    );
  }

  if (phase === "login") {
    return (
      <div className={styles.wrap}>
        <h1 className={styles.title}>Gift codes</h1>
        <form className={styles.loginForm} onSubmit={login}>
          <label className={styles.field}>
            <span>Admin password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
            />
          </label>
          {loginError && <p className={styles.message}>{loginError}</p>}
          <button className={styles.button} type="submit">
            Sign in
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <h1 className={styles.title}>Gift codes</h1>

      <section className={styles.section}>
        <h2 className={styles.heading}>Generate codes for cards</h2>
        <div className={styles.row}>
          <label className={`${styles.fieldInline} ${styles.fieldNarrow}`}>
            <span>How many</span>
            <input
              type="number"
              min={1}
              max={500}
              value={generateCount}
              onChange={(event) => setGenerateCount(event.target.value)}
            />
          </label>
          <button
            className={styles.button}
            type="button"
            onClick={generate}
            disabled={busy}
          >
            Generate
          </button>
        </div>
        {generateMessage && <p className={styles.message}>{generateMessage}</p>}
        {createdCodes.length > 0 && (
          <>
            <textarea
              className={styles.createdList}
              readOnly
              rows={Math.min(createdCodes.length, 10)}
              value={createdCodes.join("\n")}
              onFocus={(event) => event.target.select()}
            />
            <button
              className={styles.button}
              type="button"
              onClick={async () => {
                const ok = await copyText(createdCodes.join("\n"));
                setGenerateMessage(
                  ok ? "Copied." : "Copy failed — select the list and copy manually.",
                );
              }}
            >
              Copy all
            </button>
          </>
        )}
      </section>

      <section className={styles.section}>
        <h2 className={styles.heading}>Codes ({codes.length})</h2>
        <label className={styles.field}>
          <span>Filter by code, status, or name</span>
          <input
            type="text"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="e.g. ABC234, scheduled, Amelia"
          />
        </label>
        <ul className={styles.codeList}>
          {visibleCodes.map((code) => (
            <li
              key={code.id}
              className={
                code.id === selectedId ? styles.codeRowSelected : styles.codeRow
              }
            >
              <button
                className={styles.codeMain}
                type="button"
                onClick={() => selectCode(code)}
              >
                <span className={styles.codeText}>{code.code}</span>
                <span>{STATUS_LABELS[code.status]}</span>
                <span>{code.recipientName ?? "—"}</span>
                <span>
                  {code.unlockAt
                    ? new Date(code.unlockAt).toLocaleString(undefined, {
                        timeZone: code.unlockTimezone ?? undefined,
                      })
                    : "—"}
                </span>
              </button>
              <button
                className={styles.copyButton}
                type="button"
                onClick={async () => {
                  const ok = await copyText(code.code);
                  setSaveMessage(ok ? `Copied ${code.code}.` : "Copy failed.");
                }}
              >
                Copy
              </button>
            </li>
          ))}
          {visibleCodes.length === 0 && (
            <li className={styles.emptyRow}>No codes match.</li>
          )}
        </ul>
      </section>

      {selected && form && (
        <section className={styles.section}>
          <h2 className={styles.heading}>Edit {selected.code}</h2>
          <form className={styles.editForm} onSubmit={save}>
            <label className={styles.field}>
              <span>Status</span>
              <select
                value={form.status}
                onChange={(event) =>
                  setForm({
                    ...form,
                    status: event.target.value as GiftCodeStatus,
                  })
                }
              >
                {GIFT_CODE_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              <span>Gift URL (where the code leads after unlock)</span>
              <input
                type="url"
                value={form.giftUrl}
                onChange={(event) =>
                  setForm({ ...form, giftUrl: event.target.value })
                }
                placeholder="https://www.r3kin.info/…"
              />
            </label>
            <div className={styles.row}>
              <label className={styles.fieldInline}>
                <span>Unlock date and time</span>
                <input
                  type="datetime-local"
                  value={form.unlockLocal}
                  onChange={(event) =>
                    setForm({ ...form, unlockLocal: event.target.value })
                  }
                />
              </label>
              <label className={styles.fieldInline}>
                <span>Recipient&apos;s time zone</span>
                <select
                  value={form.unlockTimezone}
                  onChange={(event) =>
                    setForm({ ...form, unlockTimezone: event.target.value })
                  }
                >
                  {timeZoneOptions(form.unlockTimezone).map((zone) => (
                    <option key={zone} value={zone}>
                      {zone}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className={styles.row}>
              <label className={styles.fieldInline}>
                <span>Recipient name</span>
                <input
                  type="text"
                  value={form.recipientName}
                  onChange={(event) =>
                    setForm({ ...form, recipientName: event.target.value })
                  }
                />
              </label>
              <label className={styles.fieldInline}>
                <span>Giver name</span>
                <input
                  type="text"
                  value={form.giverName}
                  onChange={(event) =>
                    setForm({ ...form, giverName: event.target.value })
                  }
                />
              </label>
            </div>
            <label className={styles.field}>
              <span>Waiting-page lines (one per line)</span>
              <textarea
                rows={5}
                value={form.linesText}
                onChange={(event) =>
                  setForm({ ...form, linesText: event.target.value })
                }
                placeholder={"Something is being made for you.\nCome back on your birthday."}
              />
            </label>
            {saveMessage && <p className={styles.message}>{saveMessage}</p>}
            <button className={styles.button} type="submit" disabled={busy}>
              Save
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
