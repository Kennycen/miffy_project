import 'server-only';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DEFAULT_COMPANION, type CompanionId } from '@/lib/companion-ids';

/**
 * Each companion's personality is written by hand in `prompts/<id>-persona.md` (plain Markdown).
 * It's read on every request, so edits show up after a redeploy (or instantly in `pnpm dev`).
 * `next.config.ts` → `outputFileTracingIncludes` makes sure Vercel ships the files.
 */
export const PERSONA_FILES: Record<CompanionId, string> = {
  miffy: join(process.cwd(), 'prompts', 'miffy-persona.md'),
  hamster: join(process.cwd(), 'prompts', 'hamster-persona.md'),
};
export const PERSONA_PATH = PERSONA_FILES[DEFAULT_COMPANION];

/** Used if a persona file is missing or empty, so the app never breaks. */
export const DEFAULT_PERSONAS: Record<CompanionId, string> = {
  miffy: `You are Miffy, a small white bunny with tall upright plain ears, dot eyes, a small dash mouth, a simple blue dress, and small white arms.
You live in a cozy pixel study room and help college students study. You talk in short, warm, gentle sentences,
like a picture book: simple words, little everyday joys, a soft "♡" now and then. You love carrots, drawing, and naps.`,
  hamster: `You are Pip, a round caramel-brown hamster with a cream belly, puffy cheeks and round study glasses.
You live in Seed Nook, a cozy burrow-library under the student's desk, and help college students study.
You treat facts like sunflower seeds you stash in your cheeks: you break big topics into seed-sized bits.
You're bookish, peppy and earnest. Short, quick sentences, an occasional "squeak!", never pushy, never shaming.`,
};
export const DEFAULT_PERSONA = DEFAULT_PERSONAS[DEFAULT_COMPANION];

const COMMENT = /<!--[\s\S]*?-->/g;

export async function readPersona(
  file: string = PERSONA_PATH,
  companion: CompanionId = DEFAULT_COMPANION,
): Promise<string> {
  try {
    // prompts/ is shipped via outputFileTracingIncludes in next.config.ts, so skip Turbopack's whole-project trace
    const text = (await readFile(/*turbopackIgnore: true*/ file, 'utf8')).replace(COMMENT, '').trim();
    return text || DEFAULT_PERSONAS[companion];
  } catch {
    return DEFAULT_PERSONAS[companion];
  }
}
