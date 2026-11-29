# Ask Mochi (Gemini) + swappable character + taste pass — design

_2026-11-29 · status: draft for Kenny's approval. Items marked "my call" were filled in by Claude._

## Intent

Make Mochi smarter and more personal. Students can **ask Mochi questions** while studying and get kind, AI-written
answers, and Mochi's **speech bubbles fit what you're actually studying** (task, course, exam). Kenny wants to
shape Mochi's behaviour himself by **writing a plain-text persona file**, and wants the mascot built so a developer
or another AI can later **turn her into a different animal** by following written instructions. The UI gets a
polish pass with the taste skill.

## Who and where

- Kenny plus friends on one Vercel deploy, all sharing Kenny's **free-tier** Gemini quota (Kenny is fine with that).
- Users are not technical: **nobody pastes a key in the app.** Kenny sets `GEMINI_API_KEY` in Vercel's
  environment variables (and `.env.local` for dev).

## Goals

1. **Ask Mochi chat** (`ask.mochi` window): type a question, answer streams in word by word, in Mochi's voice.
   Quick-start chips: "Explain simply", "Quiz me", "Make a study plan", "Cheer me up".
2. **Smart bubble lines (batches):** one Gemini request writes a small set of lines tailored to the current task,
   course and exam; Mochi rotates through them. Built-in lines stay as the fallback.
3. **Persona file Kenny writes by hand:** `prompts/mochi-persona.md`, plain Markdown, read by the server on
   every request (edit → redeploy). Ships with a starter template in Mochi's original voice.
4. **Swappable character:** one source of truth `src/features/mascot/character.ts` (name, species, look,
   signature item, treat, aria labels, built-in lines), plus a step-by-step "Make Mochi a different animal"
   guide in `docs/mascot.md` that a dev or an AI can follow.
5. **Taste pass** over the home screen, the new chat window, and /stats, inside the pixel rules.
6. **Works with no key:** chat window shows a friendly "Mochi's thinking cap isn't set up yet" state; bubbles use
   built-in lines; nothing errors.

## Non-goals

- No accounts, no server database, no per-user keys, no paid tier handling.
- No image/file upload to Mochi (text only). No voice.
- No markdown library: answers are plain text with a tiny renderer for `- ` lists and `**bold**` (my call).
- Not renaming localStorage keys (`mochi-*`) when the character changes; that would wipe saved data.

## Anti-goals (failure even if it "works")

- Leaking the API key to the browser (it must only exist in server code / env).
- Burning the whole daily quota by lunchtime (e.g. one request per bubble, or a retry loop on 429).
- Shaming or cold copy from the AI; answers that ramble for screens.
- Breaking the pixel rules (radius, fractional sprite scale, non-`steps()` motion, raw colors).
- The app breaking or looking broken when the key is missing or Gemini is down / rate-limited.

## Constraints

- **Free tier is tight and changing.** Recent reports: full Flash ≈ 5 RPM / 20 requests a day; Flash-Lite
  ≈ 15 RPM / 500 a day. Limits are per Google Cloud project. Free-tier prompts may be used by Google to improve
  products → UI note "Answers come from Google Gemini, so skip anything private."
- Default model `gemini-flash-lite-latest` (alias that tracks the newest Flash-Lite), overridable with
  `GEMINI_MODEL` (my call; verified against the real key with a models list once Kenny pastes it).
- Next 16 route handlers (`src/app/api/...`), `server-only` for server helpers. Persona file read with
  `fs.readFile(process.cwd() + '/prompts/mochi-persona.md')`; `outputFileTracingIncludes: { '/api/mochi/*':
['./prompts/**'] }` so Vercel bundles it.
- New dependency **`@google/genai`** (Kenny approved the SDK). Record in roadmap Stack + decisions.md.
- Project rules: features don't import other features' components; no `Date.now()`/`Math.random()` in render;
  new persisted store → `STORAGE_KEYS` + `hydrate-stores.ts`; settings shape change → version bump + migration.
- Work on `main` (Kenny's instruction).

## Approaches considered

- **Bubble lines**
  - **A. Batches — picked by Kenny.** One request per study context, cached; ~5–15 requests a day.
  - B. Every bubble live. Rejected: exhausts the free quota.
  - C. Chat only, no AI bubbles. Rejected: drops the "customize messages" goal.
- **Key location**
  - **Server env var + route handlers — picked.** Matches Spotify's pattern; key never reaches the browser.
  - Per-user key in Settings. Rejected by Kenny: users aren't technical.
- **Gemini client:** official `@google/genai` SDK on the server (Kenny OK'd it) rather than raw `fetch`.
- **Persona format:** a Markdown file Kenny edits (picked) rather than a TS string (scary for non-devs) or a
  Settings textarea (would need storage + is per-browser, not per-site).

## Design

### Server (`src/app/api/mochi/`, helpers in `src/lib/gemini/`)

| Route                   | Does                                                               | Returns                                                                                                                                 |
| ----------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/mochi/status` | Is a key configured?                                               | `{ enabled: boolean }` (no-store)                                                                                                       |
| `POST /api/mochi/chat`  | `{ messages: {role,text}[] (last 10), context }` → streamed answer | `text/plain` stream; errors as JSON `{ error: 'not_configured' \| 'rate_limited' \| 'bad_request' \| 'upstream' }` with 503/429/400/502 |
| `POST /api/mochi/lines` | `{ context }` → one batch of lines                                 | `{ lines: { focus: string[4], break: string[2], idle: string[2] } }` via JSON response schema                                           |

- `lib/gemini/server.ts` (`server-only`): `geminiConfig()` reads `GEMINI_API_KEY`, `GEMINI_MODEL`; creates client.
- `lib/gemini/prompt.ts` (pure, tested): `buildSystemPrompt(persona, context, purpose)` = fixed **house rules**
  (kind, never shaming, study helper first, short answers ≤ ~150 words unless asked, plain text with `- ` lists,
  sentence case, refuse harmful requests gently, stay in character, don't claim to be human) + Kenny's persona
  file + **context** (local time of day, current task title, course tag, exam name + days left, sessions today,
  timer mode). House rules come last so persona text can't remove them (my call).
- `lib/gemini/rate-limit.ts` (pure, tested): in-memory sliding window per IP. Chat 6/min and 60/day; lines
  1 per 5 min. Best-effort on Vercel (instances are short-lived) — Google's own 429 is the real backstop (my call).
- Input validation with zod: ≤ 10 messages, each ≤ 1,000 chars; context fields length-capped.
- Gemini 429 → our `rate_limited`; never auto-retry.
- Lines are validated/trimmed server-side (≤ 90 chars each, non-empty); bad JSON → `upstream`.

### Client (`src/features/ask/`)

- `schema.ts` + `store.ts`: persisted store **`mochi-ask`** (added to `STORAGE_KEYS` + hydrate): last 30 chat
  messages, and the cached line batch `{ contextKey, createdAt, lines }`. Not-persisted: `status`, `streaming`.
- `context.ts` (pure, tested): builds the study context from timer/tasks/exam/stats stores, and a `contextKey`
  (task id + course + exam + mode family) for the cache.
- `use-smart-lines.ts`: when a focus session starts, or the task changes, and the cache key differs or is
  > 3 h old, and ≥ 10 min since the last request, fetch a batch. Only when `status.enabled` and the setting is on.
- `features/mascot/state.ts`: `pickMessage` gains optional AI pools — for focus/break/idle, when a batch exists,
  2 of 3 rotations use AI lines, 1 uses built-in (keeps her familiar). Celebrate/pet/treat stay built-in.
- `components/chat-panel.tsx`: message list (`role="log"`, `aria-live="polite"`), textarea (Enter sends,
  Shift+Enter newline), chips, Stop button while streaming, "Clear chat", disabled + friendly copy when not
  configured, kind error copy ("Mochi needs a little nap, try again in a minute ♡" on 429).
- Composition `app/_components/ask-mochi.tsx` (shell): wraps `ChatPanel` with a small Mochi avatar that reads
  (focus sprite) while an answer streams and goes happy when it lands; also makes the room's speech bubble say
  "Let me think…" while thinking.
- Settings → Mochi: toggle **"Smart lines (uses Gemini)"**, default on. Settings v3 → v4 migration (tested).
- Keyboard: `/` focuses the Ask box (added to the shortcuts help); existing Space/S/R ignore typing targets already.

### Persona file `prompts/mochi-persona.md`

Plain Markdown with commented sections Kenny fills in: **Who you are**, **How you talk**, **Your world**
(places, friends, favourite things), **What you love helping with**, **Things you never do**. Starter content:
Mochi's original voice and an original world (Clover Hollow, a sleepy hedgehog, a library-loving owl). Header
comment explains: edit freely, redeploy to apply, the app adds safety rules on top. Max ~8,000 chars read
(truncated beyond, to protect tokens).

### Swappable character

- `features/mascot/character.ts`: `CHARACTER = { name, species, pronouns, look (one-paragraph description),
signature: 'sage knitted scarf', treat: 'strawberry', labels: Record<MascotState,string>, lines: MESSAGES }`.
  `MESSAGES` and the `LABEL` map move here; user-facing "Mochi" strings in components use `CHARACTER.name`.
- `docs/mascot.md` gains **"Make it a different animal"**: a numbered checklist (edit `character.ts`; redraw each
  sprite file using the legend; which rows hold ears/face/body; keep 32x32 and ≤ 6 colors; update palette if
  needed; update persona file; run `pnpm test` + view `/dev/components`; what NOT to rename), plus an
  "AI prompt you can paste" section for asking another AI to do the conversion.
- Each sprite file gets a short header comment (what the frames show, rows that matter).

### Taste pass (my call on scope)

Load the taste skill and apply it to: header (fix the 375px overflow from known gaps), home layout hierarchy
(room + timer as the hero, ask.mochi placed under the room, right column tasks → sounds → music), the chat
window, and /stats. Keep every pixel rule; screenshot before/after with Playwright and self-critique.

### Docs

`docs/ai.md` (new: setup on Vercel + local, model, free-tier limits, how prompts are assembled, how to edit the
persona, cost/quota tips), `.env.example` (`GEMINI_API_KEY=`, `GEMINI_MODEL=`), `docs/architecture.md`,
`docs/decisions.md` entries, `docs/progress.md` milestone **M8 Ask Mochi**, CLAUDE.md folder map.

### Testing

Unit: prompt builder, rate limiter, line validation, context + contextKey, store, settings migration,
`pickMessage` with AI pools, chat panel (mocked fetch stream; not-configured and 429 states), route handlers with
the SDK mocked (no key → 503). E2E: chat window renders the not-configured state; with `page.route` mocking the
chat endpoint, a question gets an answer. Then `pnpm check` + `pnpm build`.

## Left to the builder

Exact copy, chip wording, the avatar size (integer scale), layout details from the taste pass, and how the
tiny renderer handles edge cases.
