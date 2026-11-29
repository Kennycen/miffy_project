# Readable Font Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Swap hard-to-read pixel lettering for Zen Maru Gothic in reading text; pixel font only for titles.

**Architecture:** Font tokens in `globals.css` `@theme`; fonts loaded in `layout.tsx` via `next/font/google`.

**Tech Stack:** Next 16 `next/font/google`, Tailwind v4 `@theme` tokens.

**Spec:** `docs/superpowers/specs/2026-11-29-readable-font-design.md`

## Global Constraints

- No new dependencies. Work on `main`, one commit, don't push without asking.
- Minimum text size 12px. Pixel font (Pixelify Sans) ≥ 16px where kept.
- Don't run repo-wide `pnpm format`; format only touched files (`pnpm prettier --write <files>`).

## Review Focus

1. Any leftover `font-press` class renders in a fallback monospace → grep test (Task 1).
2. Text that overflowed before may wrap differently (task rows, buttons, header on phones) → screenshots at 375px and 1280px.
3. Night theme readability of the medium weight on dark backgrounds → screenshot.

---

### Task 1: Font tokens and usages

**Files:** Modify `src/app/layout.tsx`, `src/app/globals.css`, `src/components/ui/pixel-button.tsx`, `pixel-card.tsx`, `pixel-modal.tsx`, `pixel-slider.tsx`, `src/app/_components/{app-providers,app-header,shortcuts-help}.tsx`, `src/features/tasks/components/task-item.tsx`, `src/features/mascot/components/miffy-surprise.tsx`, `src/app/dev/components/_components/style-guide.tsx`; Create `src/app/fonts.test.ts`

- [ ] Step 1: test `no component uses the removed Press Start font`: read every `src/**/*.{ts,tsx,css}` (node `fs` recursive) and expect none to contain `font-press` or `Press_Start_2P`. Run `pnpm vitest run src/app/fonts.test.ts` → FAIL (12 hits).
- [ ] Step 2: `layout.tsx`: replace `Press_Start_2P` with `Zen_Maru_Gothic({ variable: '--font-zen-maru', subsets: ['latin'], weight: ['400','500','700'] })`. `globals.css`: `--font-round: var(--font-zen-maru), ui-rounded, system-ui, sans-serif;`, drop `--font-press`; body `font-round`. Titles/logo/loading/style-guide headings → `font-pixel` at ≥ 16px; kbd, task tag, slider output → round, `font-bold`, ≥ 12px; `PixelButton` drops `font-pixel` (inherits round, `font-medium`).
- [ ] Step 3: run test → PASS; `pnpm check` → PASS.
- [ ] Step 4: screenshots (home, settings, pop-up; strawberry + night; 1280 and 375 wide); adjust base size/weights; self-critique.

### Task 2: Docs, verify, commit

- [ ] `docs/roadmap.md` Stack fonts line → "Zen Maru Gothic (reading text) + Pixelify Sans (titles)"; `docs/decisions.md` append entry 18; `docs/progress.md` note.
- [ ] `pnpm check`, `pnpm build`, `pnpm test:e2e` → all pass. Commit on `main`.
