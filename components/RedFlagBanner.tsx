"use client";

export function RedFlagBanner({ symptoms, onDismiss }: { symptoms: string[]; onDismiss: () => void }) {
  return (
    <div
      role="alert"
      style={{
        background: "var(--critical)",
        color: "#ffffff",
        borderRadius: 14,
        padding: "18px 20px",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <span aria-hidden style={{ fontSize: 24, lineHeight: 1 }}>
          ⚠️
        </span>
        <div style={{ flex: 1 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>Seek medical care now</h2>
          <p style={{ margin: "6px 0 0", fontSize: 15, lineHeight: 1.5 }}>
            You mentioned a symptom that can be serious
            {symptoms.length > 0 ? ` (${symptoms.join(", ")})` : ""}. VitalMate is a wellness journal and cannot assess
            this. If you are in danger or this is an emergency, call your local emergency number now, or go to the
            nearest emergency department.
          </p>
          <p style={{ margin: "8px 0 0", fontSize: 14, lineHeight: 1.5, opacity: 0.95 }}>
            For thoughts of self-harm or suicide, you can also reach a crisis line (e.g. dial/text <strong>988</strong>{" "}
            in the US, or your country&apos;s equivalent) to talk to someone right away.
          </p>
          <p style={{ margin: "8px 0 0", fontSize: 13, opacity: 0.9 }}>
            Your note was saved, but no AI coaching was generated for it.
          </p>
        </div>
        <button
          onClick={onDismiss}
          aria-label="Dismiss"
          style={{
            background: "rgba(255,255,255,0.2)",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            padding: "4px 10px",
            cursor: "pointer",
            fontSize: 14,
          }}
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}
