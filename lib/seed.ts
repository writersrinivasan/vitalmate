import type { Entry } from "./types";
import { toDateKey } from "./trends";

/**
 * Seven days of realistic seed data, ending today. Generated relative to the
 * current date so the "last 7 days" view is always populated on first run.
 *
 * Deliberately includes some `null` fields (days the user didn't mention a
 * metric) to exercise the "unknown = null, never guess" rule end to end.
 */
type SeedDay = {
  sleep_h: number | null;
  steps: number | null;
  water_l: number | null;
  meals: string[];
  mood: number | null;
  symptoms: string[];
  raw: string;
};

// Index 0 = 6 days ago (oldest), index 6 = today (newest).
const SEED_DAYS: SeedDay[] = [
  {
    sleep_h: 7.5,
    steps: 8200,
    water_l: 2,
    meals: ["oatmeal", "chicken salad", "pasta"],
    mood: 7,
    symptoms: [],
    raw: "Slept 7.5h, walked 8.2k steps, 2L water. Oatmeal, chicken salad, pasta. Felt good, mood about 7.",
  },
  {
    sleep_h: 6,
    steps: 5400,
    water_l: 1.5,
    meals: ["skipped breakfast", "sandwich", "rice and dal"],
    mood: 5,
    symptoms: ["tired"],
    raw: "Only 6h sleep, 5.4k steps, 1.5L water. Skipped breakfast, had a sandwich and rice and dal. Pretty tired, mood 5.",
  },
  {
    sleep_h: 8,
    steps: 11000,
    water_l: 2.5,
    meals: ["eggs and toast", "burrito", "grilled fish"],
    mood: 8,
    symptoms: [],
    raw: "Great day — 8h sleep, 11k steps, 2.5L water. Eggs and toast, a burrito, grilled fish. Mood 8.",
  },
  {
    sleep_h: null,
    steps: 6800,
    water_l: null,
    meals: ["smoothie", "leftover pasta"],
    mood: 6,
    symptoms: ["mild headache"],
    raw: "Forgot to track sleep and water. 6.8k steps, smoothie and leftover pasta. Mild headache in the afternoon, mood 6.",
  },
  {
    sleep_h: 7,
    steps: 9300,
    water_l: 2,
    meals: ["yogurt and granola", "poke bowl", "soup"],
    mood: 7,
    symptoms: [],
    raw: "7h sleep, 9.3k steps, 2L water. Yogurt and granola, poke bowl, soup for dinner. Mood 7.",
  },
  {
    sleep_h: 5.5,
    steps: 3200,
    water_l: 1,
    meals: ["coffee only", "pizza"],
    mood: 4,
    symptoms: ["tired", "sore throat"],
    raw: "Rough night, 5.5h sleep, barely moved (3.2k steps), only 1L water. Coffee for breakfast, pizza later. Sore throat and tired, mood 4.",
  },
  {
    sleep_h: 7.5,
    steps: 7600,
    water_l: 2.2,
    meals: ["oatmeal and berries", "wrap", "stir fry"],
    mood: 7,
    symptoms: [],
    raw: "Back on track — 7.5h sleep, 7.6k steps, 2.2L water. Oatmeal and berries, a wrap, veggie stir fry. Mood 7.",
  },
];

/** Build the seed entries ending on `today` (default: now). */
export function buildSeedEntries(today = new Date()): Entry[] {
  return SEED_DAYS.map((day, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (SEED_DAYS.length - 1 - i));
    return {
      date: toDateKey(d),
      sleep_h: day.sleep_h,
      steps: day.steps,
      water_l: day.water_l,
      meals: day.meals,
      mood: day.mood,
      symptoms: day.symptoms,
      raw: day.raw,
      redFlag: false,
    };
  });
}
