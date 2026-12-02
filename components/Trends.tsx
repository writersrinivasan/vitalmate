"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { METRICS, type MetricKey, type Trends as TrendsData } from "@/lib/trends";

const HUE: Record<MetricKey, string> = {
  sleep_h: "var(--sleep)",
  steps: "var(--steps)",
  water_l: "var(--water)",
  mood: "var(--mood)",
};

type Point = { date: string; label: string } & Record<MetricKey, number | null>;

function MetricTooltip({
  active,
  payload,
  unit,
}: {
  active?: boolean;
  payload?: { payload: Point; value: number | null }[];
  unit: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const p = payload[0];
  const val = p.value;
  return (
    <div
      className="card"
      style={{ padding: "8px 10px", fontSize: 13, boxShadow: "0 2px 8px rgba(0,0,0,0.12)" }}
    >
      <div style={{ color: "var(--text-secondary)", marginBottom: 2 }}>{p.payload.date}</div>
      <div style={{ fontWeight: 600 }}>
        {val === null ? "No entry" : `${val.toLocaleString()}${unit ? ` ${unit}` : ""}`}
      </div>
    </div>
  );
}

function MetricChart({ series, metricKey, unit }: { series: Point[]; metricKey: MetricKey; unit: string }) {
  const hue = HUE[metricKey];
  const gradId = `grad-${metricKey}`;
  return (
    <ResponsiveContainer width="100%" height={140}>
      <AreaChart data={series} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={hue} stopOpacity={0.28} />
            <stop offset="100%" stopColor={hue} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--gridline)" strokeWidth={1} />
        <XAxis
          dataKey="label"
          tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
          axisLine={{ stroke: "var(--baseline)" }}
          tickLine={false}
        />
        <YAxis
          width={44}
          tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          allowDecimals={metricKey !== "steps"}
        />
        <Tooltip
          content={<MetricTooltip unit={unit} />}
          cursor={{ stroke: "var(--baseline)", strokeWidth: 1 }}
        />
        <Area
          type="monotone"
          dataKey={metricKey}
          stroke={hue}
          strokeWidth={2}
          fill={`url(#${gradId})`}
          connectNulls
          dot={{ r: 3, fill: hue, strokeWidth: 0 }}
          activeDot={{ r: 5, fill: hue, stroke: "var(--surface)", strokeWidth: 2 }}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function TrendsCharts({ trends }: { trends: TrendsData }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
        gap: 12,
      }}
    >
      {METRICS.map((m) => (
        <div key={m.key} className="card" style={{ padding: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: HUE[m.key] }} aria-hidden />
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>
              {m.label}
              {m.unit ? ` (${m.unit.trim()})` : ""} — last 7 days
            </h3>
          </div>
          <MetricChart series={trends.series as Point[]} metricKey={m.key} unit={m.unit.trim()} />
        </div>
      ))}
    </div>
  );
}
