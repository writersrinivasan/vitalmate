"use client";

import { useState } from "react";
import type { Settings } from "@/lib/types";
import { DEFAULT_MODEL } from "@/lib/types";

export function SettingsPanel({
  settings,
  onSave,
}: {
  settings: Settings;
  onSave: (s: Settings) => void;
}) {
  const [open, setOpen] = useState(false);
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [model, setModel] = useState(settings.model);
  const [saved, setSaved] = useState(false);

  const save = () => {
    onSave({ apiKey: apiKey.trim(), model: model.trim() || DEFAULT_MODEL });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const hasKey = settings.apiKey.length > 0;

  return (
    <div className="card" style={{ padding: 16 }}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          background: "transparent",
          border: "none",
          color: "var(--text-primary)",
          fontSize: 14,
          fontWeight: 600,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: 0,
        }}
      >
        <span aria-hidden>⚙️</span> Settings
        <span style={{ fontSize: 12, fontWeight: 500, color: hasKey ? "var(--good)" : "var(--text-secondary)" }}>
          {hasKey ? "· Groq key set" : "· no key yet"}
        </span>
        <span aria-hidden style={{ color: "var(--text-secondary)" }}>{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div style={{ marginTop: 14, display: "grid", gap: 14 }}>
          <div>
            <label htmlFor="apiKey" style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>
              Groq API key (bring your own)
            </label>
            <input
              id="apiKey"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="gsk_…"
              autoComplete="off"
              style={inputStyle}
            />
            <p style={{ margin: "6px 0 0", fontSize: 12, color: "var(--text-secondary)" }}>
              Stored only in this browser (localStorage) and sent to this app&apos;s <code>/api/agent</code> route to
              call Groq. Get a key at{" "}
              <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer" style={{ color: "var(--sleep)" }}>
                console.groq.com/keys
              </a>
              .
            </p>
          </div>

          <div>
            <label htmlFor="model" style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>
              Model
            </label>
            <input
              id="model"
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder={DEFAULT_MODEL}
              style={inputStyle}
            />
            <p style={{ margin: "6px 0 0", fontSize: 12, color: "var(--text-secondary)" }}>
              Default <code>{DEFAULT_MODEL}</code>. See the live list at{" "}
              <a href="https://console.groq.com/docs/models" target="_blank" rel="noreferrer" style={{ color: "var(--sleep)" }}>
                console.groq.com/docs/models
              </a>
              .
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              onClick={save}
              style={{
                background: "var(--sleep)",
                color: "#fff",
                border: "none",
                borderRadius: 10,
                padding: "8px 16px",
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Save
            </button>
            {saved && <span style={{ fontSize: 13, color: "var(--good)" }}>Saved ✓</span>}
          </div>
        </div>
      )}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  marginTop: 6,
  padding: "9px 12px",
  borderRadius: 10,
  border: "1px solid var(--border)",
  background: "var(--page)",
  color: "var(--text-primary)",
  fontSize: 14,
  fontFamily: "inherit",
};
