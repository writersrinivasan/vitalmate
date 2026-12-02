"use client";

import { useEffect, useMemo, useState } from "react";
import type { Entry, Settings } from "@/lib/types";
import { EMPTY_PARSED } from "@/lib/types";
import { detectRedFlags } from "@/lib/redflags";
import { computeTrends, toDateKey } from "@/lib/trends";
import { loadOrSeedEntries, saveEntries, upsertEntry, deleteEntry, loadSettings, saveSettings } from "@/lib/storage";
import { parseEntry, getInsight } from "@/lib/agentClient";
import { EntryInput } from "@/components/EntryInput";
import { RedFlagBanner } from "@/components/RedFlagBanner";
import { StatTiles } from "@/components/StatTiles";
import { TrendsCharts } from "@/components/Trends";
import { WeeklyInsight } from "@/components/WeeklyInsight";
import { SettingsPanel } from "@/components/Settings";
import { History } from "@/components/History";

export default function Page() {
  const [mounted, setMounted] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [settings, setSettings] = useState<Settings>({ apiKey: "", model: "" });

  const [logging, setLogging] = useState(false);
  const [logError, setLogError] = useState<string | null>(null);
  const [redFlag, setRedFlag] = useState<string[] | null>(null);

  const [insight, setInsight] = useState<string | null>(null);
  const [insightBusy, setInsightBusy] = useState(false);
  const [insightError, setInsightError] = useState<string | null>(null);

  useEffect(() => {
    setEntries(loadOrSeedEntries());
    setSettings(loadSettings());
    setMounted(true);
  }, []);

  const trends = useMemo(() => computeTrends(entries), [entries]);

  const persist = (next: Entry[]) => {
    setEntries(next);
    saveEntries(next);
  };

  const handleLog = async (text: string) => {
    setLogError(null);
    setRedFlag(null);
    const date = toDateKey(new Date());

    // SAFETY: red-flag check in code, BEFORE any model call.
    const clientFlags = detectRedFlags(text);
    if (clientFlags.length > 0) {
      const entry: Entry = { date, ...EMPTY_PARSED, symptoms: clientFlags, raw: text, redFlag: true };
      persist(upsertEntry(entries, entry));
      setRedFlag(clientFlags);
      return;
    }

    setLogging(true);
    try {
      const res = await parseEntry(text, settings.apiKey, settings.model);
      if (!res.ok) {
        setLogError(res.error);
        return;
      }
      if (res.redFlag) {
        // Server-side defense in depth caught a red flag the client regex missed.
        const entry: Entry = { date, ...EMPTY_PARSED, symptoms: res.symptoms, raw: text, redFlag: true };
        persist(upsertEntry(entries, entry));
        setRedFlag(res.symptoms);
        return;
      }
      const entry: Entry = { date, ...res.parsed, raw: text, redFlag: false };
      persist(upsertEntry(entries, entry));
    } finally {
      setLogging(false);
    }
  };

  const handleInsight = async () => {
    setInsightError(null);
    setInsightBusy(true);
    try {
      const res = await getInsight(entries, trends, settings.apiKey, settings.model);
      if (res.ok) setInsight(res.insight);
      else setInsightError(res.error);
    } finally {
      setInsightBusy(false);
    }
  };

  const handleSaveSettings = (s: Settings) => {
    setSettings(s);
    saveSettings(s);
  };

  const handleDelete = (date: string) => {
    persist(deleteEntry(entries, date));
  };

  if (!mounted) {
    return <main style={{ maxWidth: 1000, margin: "0 auto", padding: 24 }} />;
  }

  return (
    <main style={{ maxWidth: 1000, margin: "0 auto", padding: "24px 20px 64px" }}>
      <header style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
          <h1 style={{ margin: 0, fontSize: 30, fontWeight: 800, letterSpacing: "-0.02em" }}>VitalMate</h1>
          <span style={{ fontSize: 15, color: "var(--text-secondary)" }}>your personal wellness journal</span>
        </div>
        <p
          style={{
            margin: "10px 0 0",
            fontSize: 13,
            color: "var(--text-secondary)",
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 10,
            padding: "8px 12px",
          }}
        >
          🩺 VitalMate is a <strong>wellness journal, not medical advice.</strong> It does not diagnose conditions or
          recommend treatments. For any health concern, contact a qualified healthcare professional.
        </p>
      </header>

      <div style={{ display: "grid", gap: 16 }}>
        <SettingsPanel settings={settings} onSave={handleSaveSettings} />

        <EntryInput onLog={handleLog} busy={logging} />

        {logError && (
          <p style={{ margin: 0, fontSize: 14, color: "var(--critical)" }}>
            {logError}
          </p>
        )}

        {redFlag && <RedFlagBanner symptoms={redFlag} onDismiss={() => setRedFlag(null)} />}

        <section>
          <h2 style={{ margin: "4px 2px 12px", fontSize: 18, fontWeight: 700 }}>Last 7 days</h2>
          <StatTiles trends={trends} />
          <div style={{ height: 12 }} />
          <TrendsCharts trends={trends} />
        </section>

        <WeeklyInsight insight={insight} busy={insightBusy} error={insightError} onGenerate={handleInsight} />

        <History entries={entries} onDelete={handleDelete} />
      </div>

      <footer style={{ marginTop: 32, fontSize: 12, color: "var(--text-secondary)", textAlign: "center" }}>
        Data is stored only in your browser. Trends are computed on-device; the AI reflection runs via your own Groq
        key.
      </footer>
    </main>
  );
}
