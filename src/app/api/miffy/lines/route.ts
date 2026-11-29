import { linesRequestSchema } from '@/lib/gemini/api';
import { cleanLines, LINE_COUNTS } from '@/lib/gemini/lines';
import { parseBody } from '@/lib/gemini/parse';
import { PERSONA_FILES, readPersona } from '@/lib/gemini/persona';
import { buildSystemPrompt } from '@/lib/gemini/prompt';
import { createRateLimiter } from '@/lib/gemini/rate-limit';
import { classifyError, errorResponse, geminiClient, geminiConfig, visitorKey } from '@/lib/gemini/server';

// one batch per visitor every 5 minutes (the browser asks far less often than that)
const limiter = createRateLimiter([{ windowMs: 5 * 60_000, max: 1 }]);

const group = (n: number) => ({ type: 'array', items: { type: 'string' }, minItems: 1, maxItems: n });
const SCHEMA = {
  type: 'object',
  properties: { focus: group(LINE_COUNTS.focus), break: group(LINE_COUNTS.break), idle: group(LINE_COUNTS.idle) },
  required: ['focus', 'break', 'idle'],
};

/** Writes one small batch of speech-bubble lines that fit what the student is studying. */
export async function POST(request: Request) {
  const config = geminiConfig();
  if (!config) return errorResponse('not_configured');
  const body = await parseBody(request, linesRequestSchema);
  if (!body) return errorResponse('bad_request');
  if (!limiter.hit(visitorKey(request.headers), Date.now())) return errorResponse('rate_limited');

  try {
    const res = await geminiClient(config.apiKey).models.generateContent({
      model: config.model,
      contents: [{ role: 'user', parts: [{ text: 'Write the lines now.' }] }],
      config: {
        systemInstruction: buildSystemPrompt(
          await readPersona(PERSONA_FILES[body.companion], body.companion),
          body.context,
          'lines',
        ),
        responseMimeType: 'application/json',
        responseJsonSchema: SCHEMA,
        maxOutputTokens: 600,
        temperature: 1,
        abortSignal: request.signal,
      },
    });
    let parsed: unknown = null;
    try {
      parsed = JSON.parse(res.text ?? '');
    } catch {
      // fall through to upstream
    }
    const lines = cleanLines(parsed);
    if (!lines) return errorResponse('upstream');
    return Response.json({ lines }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    return errorResponse(classifyError(err));
  }
}
