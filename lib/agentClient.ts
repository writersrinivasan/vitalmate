import type { Entry, ParsedFields } from "./types";
import type { Trends } from "./trends";

export type AgentError = { error: string };

export type ParseResponse =
  | { ok: true; redFlag: false; parsed: ParsedFields }
  | { ok: true; redFlag: true; symptoms: string[] }
  | ({ ok: false } & AgentError);

export type InsightResponse =
  | { ok: true; insight: string }
  | ({ ok: false } & AgentError);

async function postAgent(body: Record<string, unknown>): Promise<unknown> {
  const res = await fetch("/api/agent", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({ error: "Invalid server response" }));
  if (!res.ok) {
    const msg = (data && typeof data === "object" && "error" in data && data.error) || `Request failed (${res.status})`;
    throw new Error(String(msg));
  }
  return data;
}

/** Ask the agent to parse a free-text sentence into structured fields. */
export async function parseEntry(
  text: string,
  apiKey: string,
  model: string,
): Promise<ParseResponse> {
  try {
    const data = (await postAgent({ action: "parse", text, apiKey, model })) as Record<string, unknown>;
    if (data.redFlag) {
      return { ok: true, redFlag: true, symptoms: (data.symptoms as string[]) ?? [] };
    }
    return { ok: true, redFlag: false, parsed: data.parsed as ParsedFields };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Unknown error" };
  }
}

/** Ask the agent for a weekly insight from entries + TS-computed trends. */
export async function getInsight(
  entries: Entry[],
  trends: Trends,
  apiKey: string,
  model: string,
): Promise<InsightResponse> {
  try {
    const data = (await postAgent({ action: "insight", entries, trends, apiKey, model })) as Record<string, unknown>;
    return { ok: true, insight: String(data.insight ?? "") };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Unknown error" };
  }
}
