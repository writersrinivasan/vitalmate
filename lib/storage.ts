import type { Entry, Settings } from "./types";
import { DEFAULT_MODEL } from "./types";
import { buildSeedEntries } from "./seed";

const ENTRIES_KEY = "vitalmate.entries";
const SETTINGS_KEY = "vitalmate.settings";
const SEEDED_KEY = "vitalmate.seeded";

function canUseStorage(): boolean {
  return typeof window !== "undefined" && !!window.localStorage;
}

/* ----------------------------- Entries ----------------------------- */

export function loadEntries(): Entry[] {
  if (!canUseStorage()) return [];
  try {
    const raw = window.localStorage.getItem(ENTRIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Entry[];
  } catch {
    return [];
  }
}

export function saveEntries(entries: Entry[]): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
}

/** Insert or replace the entry for its date, returning the new sorted list. */
export function upsertEntry(entries: Entry[], entry: Entry): Entry[] {
  const next = entries.filter((e) => e.date !== entry.date);
  next.push(entry);
  next.sort((a, b) => a.date.localeCompare(b.date));
  return next;
}

export function deleteEntry(entries: Entry[], date: string): Entry[] {
  return entries.filter((e) => e.date !== date);
}

/**
 * Load entries, seeding 7 days of realistic data on the very first run
 * (tracked by a separate flag so a user who clears all entries isn't re-seeded).
 */
export function loadOrSeedEntries(): Entry[] {
  if (!canUseStorage()) return buildSeedEntries();
  const existing = loadEntries();
  const seeded = window.localStorage.getItem(SEEDED_KEY);
  if (existing.length === 0 && !seeded) {
    const seed = buildSeedEntries();
    saveEntries(seed);
    window.localStorage.setItem(SEEDED_KEY, "1");
    return seed;
  }
  return existing;
}

/* ----------------------------- Settings ----------------------------- */

export function loadSettings(): Settings {
  const fallback: Settings = { apiKey: "", model: DEFAULT_MODEL };
  if (!canUseStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      apiKey: typeof parsed.apiKey === "string" ? parsed.apiKey : "",
      model: typeof parsed.model === "string" && parsed.model ? parsed.model : DEFAULT_MODEL,
    };
  } catch {
    return fallback;
  }
}

export function saveSettings(settings: Settings): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
