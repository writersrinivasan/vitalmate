# VitalMate — personal health journal agent

Type one free-text sentence a day. VitalMate parses it into a structured entry,
shows your 7-day trends, and writes a short weekly reflection on demand.

> **VitalMate is a wellness journal, not medical advice.** It never diagnoses
> conditions or suggests treatments. Red-flag symptoms (chest pain,
> breathlessness, fainting, severe headache, suicidal thoughts) are detected in
> code **before** any AI call — on a hit, the app shows a "Seek medical care
> now" banner, logs the note, and makes **no** model call.

## Stack

- **Next.js** (App Router) + **TypeScript**, **Tailwind CSS**, **Recharts**
- **Groq** (OpenAI-compatible API) — called **only** in `app/api/agent/route.ts`
- **localStorage** only — no database, no auth, no accounts
- Deployable to **Vercel** with no required secrets (bring your own key)

## How it works

- **Daily log** → `/api/agent` (`action: "parse"`) turns the sentence into
  `{ sleep_h, steps, water_l, meals[], mood, symptoms[] }`. Anything not stated
  is `null` / `[]` — never guessed. A `zod` schema enforces this.
- **Trends** (`lib/trends.ts`) are computed in TypeScript, never by the model.
- **Weekly reflection** → `/api/agent` (`action: "insight"`) writes prose about
  the already-computed trends. It is instructed to stay general and never
  diagnose or recommend medication.
- **Red-flag detection** (`lib/redflags.ts`) runs on both the client (to gate
  the request) and the server (defense in depth).

## Bring your own key (BYOK)

VitalMate uses **Groq**. Get a free API key at
[console.groq.com/keys](https://console.groq.com/keys), then either:

1. **In the app:** open **Settings** and paste your key. It's stored only in
   your browser's `localStorage` and sent per-request to this app's own
   `/api/agent` route. (Recommended for personal use.)
2. **Server env var:** copy `.env.local.example` to `.env.local` and set
   `GROQ_API_KEY`. On Vercel, add it in Project → Settings → Environment
   Variables.

The per-user key from Settings takes precedence over the env var.

The default model is `openai/gpt-oss-120b` (editable in Settings). Groq rotates
its hosted models — see the live list at
[console.groq.com/docs/models](https://console.groq.com/docs/models).

## Run locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

On first run the app seeds 7 days of realistic sample data so the charts aren't
empty. Clear everything from the History list to start fresh.

## Scripts

- `npm run dev` — start the dev server
- `npm run build` — production build (Vercel-ready)
- `npm run typecheck` — `tsc --noEmit` (the production build also type-checks and lints)
