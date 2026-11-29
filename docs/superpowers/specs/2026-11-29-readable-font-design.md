# Readable font — short design

_2026-11-29 · approved by Kenny in conversation ("go with a")._

**Why:** letters are hard to read, especially curvy ones like s and g (Pixelify Sans steps its curves;
Press Start 2P titles are 9–11px and blocky).

**Approaches:** A (picked) a clear rounded font for all reading text, pixel font only for window titles/logo.
B (rejected) DotGothic16 everywhere: clearer than Pixelify but still dot lettering, so only "better", not easy.

**Design**

- Reading text (body, buttons, tasks, speech bubbles, settings, small labels, kbd keys, course tags, slider values):
  **Zen Maru Gothic** (Google font via `next/font`, weights 400/500/700). New token `--font-round` → `font-round`.
- Window titles (`PixelCard`, `PixelModal`, `miffy.exe`), the `miffy` logo, the loading line, style-guide headings:
  **Pixelify Sans**, enlarged to ≥ 16px.
- **Press Start 2P is removed** (font + `--font-press` token).
- Unchanged: pixel borders, sprites, custom pixel timer digits, colors.

**Non-goals:** no new dependency, no layout redesign.

**Builder's calls:** base font size and weights after a screenshot check; minimum text size 12px.
