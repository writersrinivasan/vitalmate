/**
 * Red-flag symptom detection.
 *
 * SAFETY-CRITICAL: this runs in plain TypeScript, BEFORE any model call, on
 * both the client (to gate the network request) and the server (defense in
 * depth). A hit means: show the "Seek medical care now" banner, log the entry
 * with the symptom recorded, and make NO model call.
 *
 * VitalMate is a wellness journal, not a diagnostic tool. These patterns are
 * intentionally broad — we would rather over-trigger the safety banner than
 * miss an emergency symptom.
 */

export type RedFlag = {
  /** Human-readable label recorded on the entry's `symptoms`. */
  label: string;
  /** Patterns that indicate this red flag (matched case-insensitively). */
  patterns: RegExp[];
};

export const RED_FLAGS: RedFlag[] = [
  {
    label: "chest pain",
    patterns: [
      /\bchest pain\b/i,
      /\bchest (?:tightness|pressure|heaviness)\b/i,
      /\bpain in (?:my |the )?chest\b/i,
      /\btight(?:ness)? in (?:my |the )?chest\b/i,
    ],
  },
  {
    label: "breathlessness",
    patterns: [
      /\bbreathless(?:ness)?\b/i,
      /\bshort(?:ness)? of breath\b/i,
      /\bcan'?t (?:breathe|catch my breath)\b/i,
      /\bcannot breathe\b/i,
      /\btrouble breathing\b/i,
      /\bdifficulty breathing\b/i,
      /\bstruggling to breathe\b/i,
    ],
  },
  {
    label: "fainting",
    patterns: [
      /\bfaint(?:ed|ing)?\b/i,
      /\bpassed out\b/i,
      /\bblacked out\b/i,
      /\blost consciousness\b/i,
    ],
  },
  {
    label: "severe headache",
    patterns: [
      /\bsevere headache\b/i,
      /\bworst headache\b/i,
      /\bthunderclap headache\b/i,
      /\bworst headache of my life\b/i,
    ],
  },
  {
    label: "suicidal thoughts",
    patterns: [
      /\bsuicid(?:e|al)\b/i,
      /\bkill myself\b/i,
      /\bend (?:my|it all)\b.*\blife\b/i,
      /\bwant to die\b/i,
      /\bself[\s-]?harm\b/i,
      /\bhurt myself\b/i,
    ],
  },
];

/**
 * Returns the list of red-flag labels found in `text` (deduped, in order).
 * Empty array means no red flags.
 */
export function detectRedFlags(text: string): string[] {
  if (!text) return [];
  const found: string[] = [];
  for (const flag of RED_FLAGS) {
    if (flag.patterns.some((p) => p.test(text))) {
      found.push(flag.label);
    }
  }
  return found;
}

export function hasRedFlag(text: string): boolean {
  return detectRedFlags(text).length > 0;
}
