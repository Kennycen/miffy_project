import { chatRequestSchema } from '@/lib/gemini/api';
import { parseBody } from '@/lib/gemini/parse';
import { PERSONA_FILES, readPersona } from '@/lib/gemini/persona';
import { buildSystemPrompt } from '@/lib/gemini/prompt';
import { createRateLimiter } from '@/lib/gemini/rate-limit';
import { classifyError, errorResponse, geminiClient, geminiConfig, visitorKey } from '@/lib/gemini/server';

// per visitor: 6 questions a minute, 60 a day (keeps friends from using up the shared free quota)
const limiter = createRateLimiter([
  { windowMs: 60_000, max: 6 },
  { windowMs: 86_400_000, max: 60 },
]);

/** Ask the companion: streams the answer back as plain text, chunk by chunk, in the picked companion's voice. */
export async function POST(request: Request) {
  const config = geminiConfig();
  if (!config) return errorResponse('not_configured');
  const body = await parseBody(request, chatRequestSchema);
  if (!body) return errorResponse('bad_request');
  if (!limiter.hit(visitorKey(request.headers), Date.now())) return errorResponse('rate_limited');

  const systemInstruction = buildSystemPrompt(
    await readPersona(PERSONA_FILES[body.companion], body.companion),
    body.context,
    'chat',
  );
  let iterator: AsyncIterator<{ text?: string }>;
  let first: IteratorResult<{ text?: string }>;
  try {
    const stream = await geminiClient(config.apiKey).models.generateContentStream({
      model: config.model,
      contents: body.messages.map((m) => ({ role: m.role === 'miffy' ? 'model' : 'user', parts: [{ text: m.text }] })),
      config: { systemInstruction, maxOutputTokens: 1024, temperature: 0.8, abortSignal: request.signal },
    });
    iterator = stream[Symbol.asyncIterator]();
    // wait for the first chunk so quota / auth errors still get a proper status code
    first = await iterator.next();
  } catch (err) {
    return errorResponse(classifyError(err));
  }

  const encoder = new TextEncoder();
  const out = new ReadableStream<Uint8Array>({
    start(controller) {
      if (first.done) controller.close();
      else if (first.value.text) controller.enqueue(encoder.encode(first.value.text));
    },
    async pull(controller) {
      try {
        const next = await iterator.next();
        if (next.done) controller.close();
        else if (next.value.text) controller.enqueue(encoder.encode(next.value.text));
      } catch (err) {
        controller.error(err);
      }
    },
    cancel() {
      void iterator.return?.();
    },
  });
  return new Response(out, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
