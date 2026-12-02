"use client";

import { METRICS, type Trends } from "@/lib/trends";

const HUE: Record<string, string> = {
  sleep_h: "var(--sleep)",
  steps: "var(--steps)",
  water_l: "var(--water)",
  mood: "var(--mood)",
};

function fmt(value: number | null, precision: number): string {
  if (value === null) return "—";
  return value.toLocaleString(undefined, {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  });
}

export function StatTiles({ trends }: { trends: Trends }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
        gap: 12,
      }}
    >
      {METRICS.map((m) => {
        const s = trends.summaries[m.key];
        const delta = s.delta;
        const deltaStr =
          delta === null
            ? null
            : `${delta > 0 ? "▲" : delta < 0 ? "▼" : "•"} ${fmt(Math.abs(delta), m.precision)}${m.unit}`;
        return (
          <div key={m.key} className="card" style={{ padding: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: HUE[m.key] }} aria-hidden />
              <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>{m.label}</span>
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 8, lineHeight: 1 }}>
              {fmt(s.average, m.precision)}
              {s.average !== null && m.unit && (
                <span style={{ fontSize: 14, fontWeight: 500, color: "var(--text-secondary)" }}> {m.unit}</span>
              )}
            </div>
            <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 6 }}>
              7-day avg · {s.count}/7 days
              {deltaStr && <span style={{ marginLeft: 6 }}>{deltaStr}</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
