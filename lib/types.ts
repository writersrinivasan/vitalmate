import { z } from "zod";

/**
 * A single day's health-journal entry.
 * Unknown numeric fields are `null` — never guessed.
 */
export type Entry = {
  date: string; // YYYY-MM-DD (one entry per day)
  sleep_h: number | null;
  steps: number | null;
  water_l: number | null;
  meals: string[];
  mood: number | null; // 1–10
  symptoms: string[];
  raw: string; // original free-text sentence
  redFlag: boolean; // true if a red-flag symptom was detected
};

export type Settings = {
  apiKey: string;
  model: string;
};

export const DEFAULT_MODEL = "openai/gpt-oss-120b";

/**
 * Schema for the structured fields the model is allowed to return from a
 * `parse` call. Everything is nullable/optional so a stray value can't corrupt
 * an entry — we coerce missing/invalid data to null/[] in `coerceParsed`.
 */
export const ParsedEntrySchema = z.object({
  sleep_h: z.number().nonnegative().max(24).nullable(),
  steps: z.number().int().nonnegative().max(200000).nullable(),
  water_l: z.number().nonnegative().max(20).nullable(),
  meals: z.array(z.string()),
  mood: z.number().int().min(1).max(10).nullable(),
  symptoms: z.array(z.string()),
});

export type ParsedEntry = z.infer<typeof ParsedEntrySchema>;

/** The fields of an Entry that come from parsing (no date/raw/redFlag). */
export type ParsedFields = ParsedEntry;

export const EMPTY_PARSED: ParsedFields = {
  sleep_h: null,
  steps: null,
  water_l: null,
  meals: [],
  mood: null,
  symptoms: [],
};

/**
 * Best-effort coercion of arbitrary model JSON into a valid ParsedFields.
 * Unknown / invalid values become null (numbers) or [] (arrays) — never guesses.
 */
export function coerceParsed(raw: unknown): ParsedFields {
  const result = ParsedEntrySchema.safeParse(raw);
  if (result.success) return result.data;

  // Field-by-field salvage so one bad field doesn't discard the whole parse.
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const num = (v: unknown, min: number, max: number, int = false): number | null => {
    const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : NaN;
    if (!Number.isFinite(n) || n < min || n > max) return null;
    return int ? Math.round(n) : n;
  };
  const strArr = (v: unknown): string[] =>
    Array.isArray(v) ? v.filter((x) => typeof x === "string" && x.trim()).map((x) => String(x).trim()) : [];

  return {
    sleep_h: num(obj.sleep_h, 0, 24),
    steps: num(obj.steps, 0, 200000, true),
    water_l: num(obj.water_l, 0, 20),
    mood: num(obj.mood, 1, 10, true),
    meals: strArr(obj.meals),
    symptoms: strArr(obj.symptoms),
  };
}
