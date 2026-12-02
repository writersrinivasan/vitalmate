import type { Entry } from "./types";

/** A metric we track over time. */
export type MetricKey = "sleep_h" | "steps" | "water_l" | "mood";

export type MetricMeta = {
  key: MetricKey;
  label: string;
  unit: string;
  /** Number of decimal places to show for averages. */
  precision: number;
};

export const METRICS: MetricMeta[] = [
  { key: "sleep_h", label: "Sleep", unit: "h", precision: 1 },
  { key: "steps", label: "Steps", unit: "", precision: 0 },
  { key: "water_l", label: "Water", unit: "L", precision: 1 },
  { key: "mood", label: "Mood", unit: "/10", precision: 1 },
];

export type DayPoint = {
  date: string; // YYYY-MM-DD
  label: string; // e.g. "Mon"
} & Record<MetricKey, number | null>;

export type MetricSummary = {
  key: MetricKey;
  average: number | null; // null if no data in window
  count: number; // number of non-null days
  /** Change from first half to second half of the window (null if insufficient). */
  delta: number | null;
};

export type Trends = {
  /** One point per day, oldest → newest, exactly `days` long. */
  series: DayPoint[];
  summaries: Record<MetricKey, MetricSummary>;
};

/** Local YYYY-MM-DD for a Date. */
export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function weekdayLabel(dateKey: string): string {
  const d = new Date(`${dateKey}T00:00:00`);
  return d.toLocaleDateString(undefined, { weekday: "short" });
}

function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

/**
 * Compute the last `days` (default 7) of trends from entries.
 *
 * Trends are computed here in TypeScript — never by the LLM. Missing days are
 * included as null points; nulls are excluded from averages and deltas.
 */
export function computeTrends(entries: Entry[], days = 7, today = new Date()): Trends {
  const byDate = new Map(entries.map((e) => [e.date, e]));

  const series: DayPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = toDateKey(d);
    const entry = byDate.get(key);
    series.push({
      date: key,
      label: weekdayLabel(key),
      sleep_h: entry?.sleep_h ?? null,
      steps: entry?.steps ?? null,
      water_l: entry?.water_l ?? null,
      mood: entry?.mood ?? null,
    });
  }

  const summaries = {} as Record<MetricKey, MetricSummary>;
  for (const meta of METRICS) {
    const vals = series
      .map((p) => p[meta.key])
      .filter((v): v is number => v !== null);

    // Delta: compare average of the older half vs the newer half.
    const mid = Math.floor(series.length / 2);
    const firstHalf = series.slice(0, mid).map((p) => p[meta.key]).filter((v): v is number => v !== null);
    const secondHalf = series.slice(mid).map((p) => p[meta.key]).filter((v): v is number => v !== null);
    const a1 = average(firstHalf);
    const a2 = average(secondHalf);
    const delta = a1 !== null && a2 !== null ? a2 - a1 : null;

    summaries[meta.key] = {
      key: meta.key,
      average: average(vals),
      count: vals.length,
      delta,
    };
  }

  return { series, summaries };
}
