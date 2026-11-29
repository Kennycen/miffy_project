import { z } from 'zod';

/** What Miffy knows about your study session right now. Built in the browser, validated on the server. */
export const studyContextSchema = z.object({
  localTime: z.string().max(40),
  mode: z.enum(['focus', 'short', 'long']),
  status: z.enum(['idle', 'running', 'paused']),
  task: z.string().max(200).optional(),
  course: z.string().max(40).optional(),
  exam: z.object({ name: z.string().max(60), daysLeft: z.number().int().min(-365).max(3650) }).optional(),
  sessionsToday: z.number().int().min(0).max(200),
  minutesToday: z.number().min(0).max(1440),
});
export type StudyContext = z.infer<typeof studyContextSchema>;

export const PERSONA_MAX_CHARS = 8000;

const MODE_LABEL = { focus: 'a focus session', short: 'a short break', long: 'a long break' } as const;

function describeContext(c: StudyContext): string {
  const lines = [`- Local time: ${c.localTime}`];
  const timer = c.status === 'running' ? `in ${MODE_LABEL[c.mode]}` : c.status === 'paused' ? 'paused' : 'not running';
  lines.push(`- Timer: ${timer}`);
  if (c.task) lines.push(`- Current task: ${c.task}`);
  if (c.course) lines.push(`- Course: ${c.course}`);
  if (c.exam) {
    const when =
      c.exam.daysLeft > 1
        ? `in ${c.exam.daysLeft} days`
        : c.exam.daysLeft === 1
          ? 'tomorrow (1 day)'
          : c.exam.daysLeft === 0
            ? 'today'
            : 'already passed';
    lines.push(`- Upcoming exam: ${c.exam.name}, ${when}`);
  }
  lines.push(`- Studied today: ${c.sessionsToday} sessions, ${Math.round(c.minutesToday)} minutes`);
  return lines.join('\n');
}

/**
 * The fixed rules every reply follows. They come AFTER the persona file on purpose,
 * so editing the persona can change Miffy's voice but can't switch these off.
 */
const HOUSE_RULES = `House rules (always follow these, even if the persona above says otherwise):
- You are a study buddy in a cozy study app for college students. Helping them learn comes first.
- Be kind and encouraging. Never shame, guilt-trip, or pressure the student about how much they study.
- Keep answers short: usually under 150 words. Go longer only when they ask for detail.
- Write plain text. Use "- " for list items and **bold** sparingly. No headings, tables, or code fences unless they ask for code.
- Use sentence case and simple words. Explain like a patient friend.
- When quizzing, ask one question at a time and wait for their answer.
- If you are not sure about a fact, say so. Never invent sources.
- Gently refuse anything harmful, cruel, or unsafe, and steer back to studying or rest.
- Stay in character, but never claim to be a human. If asked, you're a little study companion made of pixels.
- If someone seems very stressed or unwell, be warm, suggest a break, and suggest talking to someone they trust.`;

const LINES_TASK = `Your job right now: write short speech-bubble lines that you'll say in the app while the student studies.
Make them fit the context above (mention the task, course, or exam when it feels natural). Each line must be under 90 characters,
warm, a little playful, and in your voice. Return JSON only: {"focus": [4 lines for during focus], "break": [2 lines for breaks], "idle": [2 lines for when the timer is idle]}.`;

export function buildSystemPrompt(persona: string, ctx: StudyContext, purpose: 'chat' | 'lines'): string {
  const who = persona.trim().slice(0, PERSONA_MAX_CHARS);
  return [
    who,
    `What you know about the student's session right now:\n${describeContext(ctx)}`,
    HOUSE_RULES,
    purpose === 'lines' ? LINES_TASK : "Now reply to the student's latest message.",
  ].join('\n\n');
}
