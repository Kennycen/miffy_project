import { describe, expect, it } from 'vitest';
import { buildSystemPrompt, PERSONA_MAX_CHARS, type StudyContext } from './prompt';

const ctx: StudyContext = {
  localTime: 'Tuesday 21:40',
  mode: 'focus',
  status: 'running',
  task: 'Read chapter 4',
  course: 'BIO 101',
  exam: { name: 'Bio midterm', daysLeft: 3 },
  sessionsToday: 2,
  minutesToday: 50,
};

describe('buildSystemPrompt', () => {
  it('includes the persona and the study context', () => {
    const p = buildSystemPrompt('You love radishes.', ctx, 'chat');
    expect(p).toContain('You love radishes.');
    expect(p).toContain('Read chapter 4');
    expect(p).toContain('BIO 101');
    expect(p).toContain('Bio midterm');
    expect(p).toContain('3 days');
  });

  it('puts the house rules after the persona so the persona cannot remove them', () => {
    const p = buildSystemPrompt('PERSONA_MARKER', ctx, 'chat');
    expect(p.indexOf('PERSONA_MARKER')).toBeLessThan(p.indexOf('House rules'));
  });

  it('truncates a very long persona', () => {
    const long = 'a'.repeat(PERSONA_MAX_CHARS + 500);
    const p = buildSystemPrompt(long, ctx, 'chat');
    expect(p).not.toContain('a'.repeat(PERSONA_MAX_CHARS + 1));
    expect(PERSONA_MAX_CHARS).toBe(8000);
  });

  it('asks for JSON lines when writing bubble lines', () => {
    const p = buildSystemPrompt('x', ctx, 'lines');
    expect(p).toMatch(/90 characters/);
  });

  it('leaves out optional context it does not have', () => {
    const p = buildSystemPrompt('x', { ...ctx, task: undefined, course: undefined, exam: undefined }, 'chat');
    expect(p).not.toContain('undefined');
  });
});
