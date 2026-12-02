import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import { detectRedFlags } from "@/lib/redflags";
import { coerceParsed, DEFAULT_MODEL, type Entry } from "@/lib/types";
import type { Trends } from "@/lib/trends";

export const runtime = "nodejs";

type Body = {
  action?: "parse" | "insight";
  text?: string;
  entries?: Entry[];
  trends?: Trends;
  apiKey?: string;
  model?: string;
};

function resolveKey(bodyKey?: string): string | null {
  const key = (bodyKey && bodyKey.trim()) || process.env.GROQ_API_KEY || "";
  return key ? key : null;
}

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

/** Pull a JSON object out of a model response, tolerating stray prose. */
function extractJson(content: string): unknown {
  try {
    return JSON.parse(content);
  } catch {
    const start = content.indexOf("{");
    const end = content.lastIndexOf("}");
    if (start !== -1 && end !== -1 && end > start) {
      try {
        return JSON.parse(content.slice(start, end + 1));
      } catch {
        /* fall through */
      }
    }
    return {};
  }
}

const PARSE_SYSTEM = `You extract structured data from a single free-text health-journal sentence.
Return ONLY a JSON object with exactly these keys:
- "sleep_h": hours of sleep as a number, or null
- "steps": step count as an integer, or null
- "water_l": litres of water as a number, or null
- "meals": array of short meal/food strings (empty array if none mentioned)
- "mood": integer 1-10, or null
- "symptoms": array of short symptom strings (empty array if none mentioned)

Rules:
- If a value is not clearly stated, use null (for numbers/mood) or [] (for arrays). NEVER guess or infer a number that was not given.
- Convert obvious units (e.g. "8k steps" -> 8000, "90 min sleep" -> 1.5).
- Do not include any commentary. Output JSON only.`;

const INSIGHT_SYSTEM = `You are VitalMate, a supportive wellness journaling companion.
This is a WELLNESS JOURNAL, NOT medical advice. You must:
- NEVER diagnose, name conditions, or suggest medication, supplements, or treatments.
- NEVER tell the user whether something is or isn't serious.
- Keep it to a short, encouraging weekly reflection (3-5 sentences) grounded in the numbers provided.
- Reference the user's own trends (sleep, steps, water, mood) and gently suggest general lifestyle habits (rest, hydration, movement, routine).
- If symptoms appear, acknowledge them kindly and suggest they speak with a healthcare professional if anything persists or worsens — without judging severity.
Write in warm, plain language addressed to the user ("you").`;

async function handleParse(body: Body) {
  const text = (body.text ?? "").trim();
  if (!text) return errorResponse("No text provided.", 400);

  // SAFETY: red-flag check happens in code BEFORE any model call.
  const flags = detectRedFlags(text);
  if (flags.length > 0) {
    return NextResponse.json({ redFlag: true, symptoms: flags });
  }

  const key = resolveKey(body.apiKey);
  if (!key) {
    return errorResponse("No Groq API key. Add your key in Settings (or set GROQ_API_KEY).", 400);
  }

  const groq = new Groq({ apiKey: key });
  const model = body.model?.trim() || DEFAULT_MODEL;

  const completion = await groq.chat.completions.create({
    model,
    temperature: 0,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: PARSE_SYSTEM },
      { role: "user", content: text },
    ],
  });

  const content = completion.choices[0]?.message?.content ?? "{}";
  const parsed = coerceParsed(extractJson(content));
  return NextResponse.json({ redFlag: false, parsed });
}

async function handleInsight(body: Body) {
  const key = resolveKey(body.apiKey);
  if (!key) {
    return errorResponse("No Groq API key. Add your key in Settings (or set GROQ_API_KEY).", 400);
  }

  const entries = Array.isArray(body.entries) ? body.entries : [];
  const trends = body.trends;
  if (!trends) return errorResponse("Missing trends data.", 400);

  const groq = new Groq({ apiKey: key });
  const model = body.model?.trim() || DEFAULT_MODEL;

  // Trends are computed in TypeScript on the client and passed in — the model
  // only writes prose about them, it does not compute them.
  const payload = {
    summaries: trends.summaries,
    days: trends.series,
    recentNotes: entries.slice(-7).map((e) => ({ date: e.date, symptoms: e.symptoms, note: e.raw })),
  };

  const completion = await groq.chat.completions.create({
    model,
    temperature: 0.6,
    messages: [
      { role: "system", content: INSIGHT_SYSTEM },
      {
        role: "user",
        content:
          "Here is my last 7 days of wellness data (trends already computed). Write my weekly reflection.\n\n" +
          JSON.stringify(payload),
      },
    ],
  });

  const insight = completion.choices[0]?.message?.content?.trim() ?? "";
  return NextResponse.json({ insight });
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return errorResponse("Invalid request body.", 400);
  }

  try {
    if (body.action === "parse") return await handleParse(body);
    if (body.action === "insight") return await handleInsight(body);
    return errorResponse("Unknown action.", 400);
  } catch (e) {
    // Map Groq/API errors to a clean message for the UI.
    if (e instanceof Groq.APIError) {
      const status = e.status ?? 502;
      const msg =
        status === 401
          ? "Groq rejected the API key. Check your key in Settings."
          : status === 404
            ? "That Groq model isn't available. Pick another model in Settings."
            : `Groq error (${status}): ${e.message}`;
      return errorResponse(msg, status >= 400 && status < 500 ? status : 502);
    }
    return errorResponse(e instanceof Error ? e.message : "Unexpected error.", 500);
  }
}
