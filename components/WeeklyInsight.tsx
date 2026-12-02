"use client";

export function WeeklyInsight({
  insight,
  busy,
  error,
  onGenerate,
}: {
  insight: string | null;
  busy: boolean;
  error: string | null;
  onGenerate: () => void;
}) {
  return (
    <div className="card" style={{ padding: 20 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Weekly reflection</h2>
        <button
          onClick={onGenerate}
          disabled={busy}
          style={{
            background: busy ? "var(--baseline)" : "var(--mood)",
            color: "#fff",
            border: "none",
            borderRadius: 10,
            padding: "8px 16px",
            fontSize: 14,
            fontWeight: 600,
            cursor: busy ? "default" : "pointer",
          }}
        >
          {busy ? "Thinking…" : insight ? "Regenerate" : "Generate weekly insight"}
        </button>
      </div>

      {error && (
        <p style={{ marginTop: 12, fontSize: 14, color: "var(--critical)" }}>{error}</p>
      )}

      {insight ? (
        <p style={{ marginTop: 12, fontSize: 15, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{insight}</p>
      ) : (
        !error && (
          <p style={{ marginTop: 12, fontSize: 14, color: "var(--text-secondary)" }}>
            Generate a short, encouraging reflection on your week, based on the trends above.
          </p>
        )
      )}

      <p style={{ marginTop: 14, fontSize: 12, color: "var(--text-secondary)", borderTop: "1px solid var(--border)", paddingTop: 10 }}>
        This reflection is for general wellness support only — it is <strong>not medical advice</strong>, diagnosis, or
        treatment. For any health concern, talk to a qualified healthcare professional.
      </p>
    </div>
  );
}
