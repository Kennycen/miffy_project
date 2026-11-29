import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
const { DEFAULT_PERSONA, DEFAULT_PERSONAS, PERSONA_FILES, readPersona } = await import('./persona');

describe('readPersona', () => {
  it('reads the file and strips <!-- comments --> meant for the editor', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'persona-'));
    const file = join(dir, 'p.md');
    writeFileSync(file, '<!-- note for Kenny -->\n# Who you are\nYou love radishes.\n<!--\nmulti\nline\n-->');
    const text = await readPersona(file);
    expect(text).toContain('You love radishes.');
    expect(text).not.toContain('note for Kenny');
    expect(text).not.toContain('multi');
  });

  it('falls back to the built-in persona when the file is missing', async () => {
    expect(await readPersona('/nope/missing.md')).toBe(DEFAULT_PERSONA);
  });

  it('falls back when the file is only comments', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'persona-'));
    const file = join(dir, 'p.md');
    writeFileSync(file, '<!-- empty -->\n\n');
    expect(await readPersona(file)).toBe(DEFAULT_PERSONA);
  });

  it('each companion has its own shipped persona file', async () => {
    expect(PERSONA_FILES.hamster).toMatch(/hamster-persona\.md$/);
    const pip = await readPersona(PERSONA_FILES.hamster);
    expect(pip).toContain('Pip');
    expect(pip).not.toContain('<!--');
    expect(await readPersona(PERSONA_FILES.miffy)).toBe(await readPersona());
  });

  it("falls back to that companion's own built-in persona", async () => {
    expect(await readPersona('/nope/missing.md', 'hamster')).toBe(DEFAULT_PERSONAS.hamster);
    expect(DEFAULT_PERSONAS.hamster).toContain('Pip');
  });

  it('the shipped persona file sends only the persona, not the editing notes', async () => {
    const text = await readPersona();
    expect(text).toContain('# Who you are');
    expect(text).not.toContain('How to edit');
    expect(text).not.toContain('-->');
    expect(text).not.toContain('<!--');
  });
});
