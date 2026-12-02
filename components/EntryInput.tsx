"use client";

import { useState } from "react";

export function EntryInput({
  onLog,
  busy,
}: {
  onLog: (text: string) => void | Promise<void>;
  busy: boolean;
}) {
  const [text, setText] = useState("");

  const submit = async () => {
    const t = text.trim();
    if (!t || busy) return;
    await onLog(t);
    setText("");
  };

  return (
    <div className="card" style={{ padding: 20 }}>
      <label htmlFor="entry" style={{ fontSize: 14, fontWeight: 600, color: "var(--text-secondary)" }}>
        How was today?
      </label>
      <div style={{ display: "flex", gap: 10, marginTop: 10, flexWrap: "wrap" }}>
        <textarea
          id="entry"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") submit();
          }}
          rows={2}
          placeholder="e.g. Slept 7h, walked 8k steps, 2L water, oatmeal and pasta, felt good"
          style={{
            flex: 1,
            minWidth: 240,
            resize: "vertical",
            padding: "10px 12px",
            borderRadius: 10,
            border: "1px solid var(--border)",
            background: "var(--page)",
            color: "var(--text-primary)",
            fontSize: 15,
            fontFamily: "inherit",
          }}
        />
        <button
          onClick={submit}
          disabled={busy || !text.trim()}
          style={{
            alignSelf: "stretch",
            background: busy || !text.trim() ? "var(--baseline)" : "var(--sleep)",
            color: "#fff",
            border: "none",
            borderRadius: 10,
            padding: "0 20px",
            fontSize: 15,
            fontWeight: 600,
            cursor: busy || !text.trim() ? "default" : "pointer",
            minWidth: 110,
          }}
        >
          {busy ? "Logging…" : "Log today"}
        </button>
      </div>
      <p style={{ margin: "8px 2px 0", fontSize: 12, color: "var(--text-secondary)" }}>
        One sentence is enough. ⌘/Ctrl+Enter to log. Anything not mentioned stays blank — it&apos;s never guessed.
      </p>
    </div>
  );
}
