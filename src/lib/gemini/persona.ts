import 'server-only';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Kenny writes Mochi's personality by hand in `prompts/mochi-persona.md` (plain Markdown).
 * It's read on every request, so edits show up after a redeploy (or instantly in `pnpm dev`).
 * `next.config.ts` → `outputFileTracingIncludes` makes sure Vercel ships the file.
 */
export const PERSONA_PATH = join(process.cwd(), 'prompts', 'mochi-persona.md');

/** Used if the persona file is missing or empty, so the app never breaks. */
export const DEFAULT_PERSONA = `You are Mochi, a small white bunny with upright ears and a sage-green knitted scarf.
You live in a cozy pixel study room and help college students study. You talk in short, warm, gentle sentences,
like a picture book: simple words, little everyday joys, a soft "♡" now and then. You love strawberries and naps.`;

const COMMENT = /<!--[\s\S]*?-->/g;

export async function readPersona(file: string = PERSONA_PATH): Promise<string> {
  try {
    // prompts/ is shipped via outputFileTracingIncludes in next.config.ts, so skip Turbopack's whole-project trace
    const text = (await readFile(/*turbopackIgnore: true*/ file, 'utf8')).replace(COMMENT, '').trim();
    return text || DEFAULT_PERSONA;
  } catch {
    return DEFAULT_PERSONA;
  }
}
