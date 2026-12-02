"use client";

import type { Entry } from "@/lib/types";

function chips(entry: Entry): { label: string; value: string }[] {
  const out: { label: string; value: string }[] = [];
  if (entry.sleep_h !== null) out.push({ label: "sleep", value: `${entry.sleep_h}h` });
  if (entry.steps !== null) out.push({ label: "steps", value: entry.steps.toLocaleString() });
  if (entry.water_l !== null) out.push({ label: "water", value: `${entry.water_l}L` });
  if (entry.mood !== null) out.push({ label: "mood", value: `${entry.mood}/10` });
  return out;
}

export function History({ entries, onDelete }: { entries: Entry[]; onDelete: (date: string) => void }) {
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="card" style={{ padding: 20 }}>
      <h2 style={{ margin: "0 0 12px", fontSize: 18, fontWeight: 700 }}>History</h2>
      {sorted.length === 0 ? (
        <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>No entries yet. Log your first day above.</p>
      ) : (
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10 }}>
          {sorted.map((e) => (
            <li
              key={e.date}
              style={{
                borderBottom: "1px solid var(--border)",
                paddingBottom: 10,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "baseline" }}>
                <strong style={{ fontSize: 14 }}>{e.date}</strong>
                <button
                  onClick={() => onDelete(e.date)}
                  aria-label={`Delete entry for ${e.date}`}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "var(--text-secondary)",
                    cursor: "pointer",
                    fontSize: 13,
                  }}
                >
                  Delete
                </button>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
                {e.redFlag && (
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      background: "var(--critical)",
                      color: "#fff",
                      borderRadius: 6,
                      padding: "2px 8px",
                    }}
                  >
                    ⚠️ flagged — seek care
                  </span>
                )}
                {chips(e).map((c) => (
                  <span
                    key={c.label}
                    style={{
                      fontSize: 12,
                      background: "var(--page)",
                      border: "1px solid var(--border)",
                      borderRadius: 6,
                      padding: "2px 8px",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {c.label}: <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>{c.value}</span>
                  </span>
                ))}
                {e.symptoms.map((s) => (
                  <span
                    key={s}
                    style={{
                      fontSize: 12,
                      background: "var(--page)",
                      border: "1px solid var(--border)",
                      borderRadius: 6,
                      padding: "2px 8px",
                    }}
                  >
                    {s}
                  </span>
                ))}
              </div>
              {e.meals.length > 0 && (
                <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 6 }}>
                  meals: {e.meals.join(", ")}
                </div>
              )}
              <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "6px 0 0", fontStyle: "italic" }}>
                “{e.raw}”
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
