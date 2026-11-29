# Ask Miffy (Gemini)

Miffy can answer study questions (**ask.miffy** window) and write speech-bubble lines that fit what you're
studying (**smart speech bubbles**). Both use Google Gemini's free tier through our own server, so the API key
never reaches anyone's browser. Without a key the app works exactly as before: the chat window says it isn't
switched on, and Miffy uses her built-in lines.

## Turn it on

1. Get a free key at <https://aistudio.google.com/apikey>.
2. **Vercel:** Project → Settings → Environment Variables → add `GEMINI_API_KEY` (Production, and Preview if you
   want it there too) → **Redeploy** (env changes only apply to new deployments).
3. **Local:** put `GEMINI_API_KEY=...` in `.env.local` (git-ignored), restart `pnpm dev`.
4. Optional: `GEMINI_MODEL` picks the model. Default `gemini-3.5-flash-lite` (most free requests a day). Model ids
   change; the list is at <https://ai.google.dev/gemini-api/docs/models>. If chat fails, the server logs the reason
   as `[ask-miffy] Gemini request failed …` (terminal in dev, Vercel → Logs in production).

## Free tier: what to expect

- Limits are per Google project and change over time (late 2026 reports: Flash-Lite ≈ 15 requests/min and a few
  hundred a day; full Flash much less, ≈ 20 a day). Check yours in AI Studio → Usage.
- Everyone using your deploy shares your quota. To protect it, each visitor (by IP) gets **6 questions a minute
  and 60 a day**, and **1 bubble batch per 5 minutes**. These counters live in server memory, so on Vercel they're
  best-effort; Google's own limit is the backstop. When it's hit, Miffy says she needs a little nap.
- We never auto-retry a rate-limited request.
- On the free tier Google may use prompts to improve its products. The chat says "skip anything private".

## How a reply is built

```
browser (features/ask)                          server (app/api/miffy/*, lib/gemini/*)
ChatPanel ── POST /api/miffy/chat ──────────►   zod-validate body (≤10 turns, ≤1000 chars each)
  {messages, context}                           rate limit per visitor
                                                system prompt = persona file + study context + house rules
                                                Gemini generateContentStream ──► plain-text stream back
useSmartLines ── POST /api/miffy/lines ─────►   same prompt + "write 4 focus / 2 break / 2 idle lines" as JSON
AskEffects ── GET /api/miffy/status ────────►   { enabled: GEMINI_API_KEY is set }
```

- **Study context** (`features/ask/read-context.ts`): local time, timer mode/status, current task + course tag,
  exam name + days left, sessions and minutes today. Nothing else from your data is sent.
- **System prompt** (`lib/gemini/prompt.ts`): your persona file first, then the context, then the fixed
  **house rules** (kind, never shaming, short answers, plain text, refuse harmful requests, don't claim to be
  human). The house rules come last so the persona can't switch them off.
- **Bubble batches** (`features/ask/use-smart-lines.ts`): requested when a focus session starts or the current
  task changes, only if the cached batch is for a different task/course/exam or older than 3 hours, and never
  more than once every 10 minutes. Miffy then uses AI lines 2 out of 3 times for focus/break/idle bubbles.
  Turn off in Settings → Miffy → Smart speech bubbles.
- **Chat history** stays in the browser (`miffy-ask` in localStorage, last 30 messages; included in backups).
  Only the last 10 turns are sent with each question.

## Change how Miffy talks

Edit **`prompts/miffy-persona.md`**: plain Markdown, written to Miffy ("You are…"). `<!-- comments -->` are
stripped. It's read on every request (`lib/gemini/persona.ts`) and shipped to Vercel via
`outputFileTracingIncludes` in `next.config.ts`. Save → redeploy. Max 8,000 characters are used.
If the file is missing or empty, a short built-in persona is used instead.

## One persona per companion

Each companion has its own persona file: `prompts/miffy-persona.md` for the bunny, `prompts/hamster-persona.md`
for Pip. The browser sends the picked companion's id with every chat and lines request (`companion` in
`lib/gemini/api.ts`, default `miffy`); the route picks the file from `PERSONA_FILES`. Only known ids are
accepted, so nothing from the request reaches the filesystem. Bubble-line batches are cached per companion
(the cache key includes the id), so swapping stops reusing the old companion's AI lines.

## Files

| File                                             | Does                                                           |
| ------------------------------------------------ | -------------------------------------------------------------- |
| `prompts/miffy-persona.md`                       | Miffy's personality and world (hand-written)                   |
| `prompts/hamster-persona.md`                     | Pip the hamster's personality and world (hand-written)         |
| `src/lib/gemini/prompt.ts`                       | study context schema, house rules, `buildSystemPrompt()`       |
| `src/lib/gemini/persona.ts`                      | reads the persona file (server only)                           |
| `src/lib/gemini/server.ts`                       | key/model from env, SDK client, error mapping (server only)    |
| `src/lib/gemini/rate-limit.ts`                   | in-memory per-visitor sliding window                           |
| `src/lib/gemini/lines.ts`                        | validates AI bubble lines (≤ 90 chars, 4/2/2)                  |
| `src/lib/gemini/api.ts`                          | request schemas shared by browser and server                   |
| `src/app/api/miffy/{status,chat,lines}/route.ts` | the three route handlers                                       |
| `src/features/ask/`                              | chat store + UI, client calls, study context, smart-lines hook |
| `src/app/_components/ask-miffy.tsx`              | chat window with a Miffy avatar that reads while thinking      |
| `src/app/_components/ask-effects.tsx`            | app-wide: status check + smart-lines trigger                   |
