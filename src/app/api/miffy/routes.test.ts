import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('next/server', async (orig) => ({
  ...(await orig<typeof import('next/server')>()),
  connection: async () => {},
}));

const sdk = vi.hoisted(() => ({
  generateContentStream: vi.fn(),
  generateContent: vi.fn(),
}));
vi.mock('@google/genai', () => {
  class ApiError extends Error {
    status: number;
    constructor(o: { message: string; status: number }) {
      super(o.message);
      this.status = o.status;
    }
  }
  class GoogleGenAI {
    models = sdk;
  }
  return { ApiError, GoogleGenAI };
});

const { GET: status } = await import('./status/route');
const { POST: chat } = await import('./chat/route');
const { POST: lines } = await import('./lines/route');
const { ApiError } = await import('@google/genai');

const context = {
  localTime: 'Tue 10:00',
  mode: 'focus',
  status: 'running',
  task: 'Read ch. 4',
  sessionsToday: 1,
  minutesToday: 25,
};
let ip = 0;
function req(body: unknown, rawBody?: string) {
  ip += 1;
  return new Request('http://localhost/api/miffy/x', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': `10.0.0.${ip}` },
    body: rawBody ?? JSON.stringify(body),
  });
}
const chatBody = { messages: [{ role: 'user', text: 'What is osmosis?' }], context };

async function* chunks(...texts: string[]) {
  for (const text of texts) yield { text };
}

beforeEach(() => {
  vi.stubEnv('GEMINI_API_KEY', 'test-key');
  sdk.generateContentStream.mockReset();
  sdk.generateContent.mockReset();
});
afterEach(() => vi.unstubAllEnvs());

describe('GET /api/miffy/status', () => {
  it('reports enabled when a key is set', async () => {
    expect(await (await status()).json()).toEqual({ enabled: true });
  });
  it('reports disabled without a key', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    expect(await (await status()).json()).toEqual({ enabled: false });
  });
});

describe('POST /api/miffy/chat', () => {
  it('streams the answer as plain text', async () => {
    sdk.generateContentStream.mockResolvedValue(chunks('Osmosis is ', 'water moving ♡'));
    const res = await chat(req(chatBody));
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/plain');
    expect(await res.text()).toBe('Osmosis is water moving ♡');
    const call = sdk.generateContentStream.mock.calls[0][0];
    expect(call.model).toBe('gemini-3.5-flash-lite');
    expect(call.contents).toEqual([{ role: 'user', parts: [{ text: 'What is osmosis?' }] }]);
    expect(call.config.systemInstruction).toContain('Read ch. 4');
  });

  it('maps Miffy turns to the model role', async () => {
    sdk.generateContentStream.mockResolvedValue(chunks('ok'));
    const messages = [
      { role: 'user', text: 'hi' },
      { role: 'miffy', text: 'hello ♡' },
      { role: 'user', text: 'quiz me' },
    ];
    await (await chat(req({ messages, context }))).text();
    expect(sdk.generateContentStream.mock.calls[0][0].contents[1].role).toBe('model');
  });

  it("speaks as the picked companion (Pip's persona for the hamster)", async () => {
    sdk.generateContentStream.mockResolvedValue(chunks('squeak'));
    await (await chat(req({ ...chatBody, companion: 'hamster' }))).text();
    expect(sdk.generateContentStream.mock.calls[0][0].config.systemInstruction).toContain('Pip');
  });

  it('rejects an unknown companion', async () => {
    expect((await chat(req({ ...chatBody, companion: '../../etc/passwd' }))).status).toBe(400);
  });

  it('returns 503 without a key', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    const res = await chat(req(chatBody));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: 'not_configured' });
  });

  it.each([
    ['not JSON', undefined, '{oops'],
    ['no messages', { messages: [], context }, undefined],
    [
      'too many messages',
      { messages: Array.from({ length: 11 }, () => ({ role: 'user', text: 'x' })), context },
      undefined,
    ],
    ['a message over 1000 chars', { messages: [{ role: 'user', text: 'x'.repeat(1001) }], context }, undefined],
    ['last turn not from the user', { messages: [{ role: 'miffy', text: 'hi' }], context }, undefined],
    ['missing context', { messages: chatBody.messages }, undefined],
  ])('returns 400 for %s and never calls Gemini', async (_name, body, raw) => {
    const res = await chat(req(body, raw));
    expect(res.status).toBe(400);
    expect(sdk.generateContentStream).not.toHaveBeenCalled();
  });

  it('limits one visitor to 6 questions a minute', async () => {
    sdk.generateContentStream.mockImplementation(async () => chunks('ok'));
    const fixed = () =>
      new Request('http://localhost/api/miffy/chat', {
        method: 'POST',
        headers: { 'x-forwarded-for': '9.9.9.9' },
        body: JSON.stringify(chatBody),
      });
    for (let i = 0; i < 6; i++) expect((await chat(fixed())).status).toBe(200);
    const res = await chat(fixed());
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ error: 'rate_limited' });
  });

  it('turns a Gemini 429 into rate_limited', async () => {
    sdk.generateContentStream.mockRejectedValue(new ApiError({ message: 'quota', status: 429 }));
    const res = await chat(req(chatBody));
    expect(res.status).toBe(429);
    expect(sdk.generateContentStream).toHaveBeenCalledTimes(1);
  });

  it('turns other Gemini failures into upstream and logs why (without the key)', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    sdk.generateContentStream.mockRejectedValue(new ApiError({ message: 'model not found', status: 404 }));
    expect((await chat(req(chatBody))).status).toBe(502);
    const logged = log.mock.calls.flat().join(' ');
    expect(logged).toContain('model not found');
    expect(logged).toContain('404');
    expect(logged).not.toContain('test-key');
    log.mockRestore();
  });
});

describe('POST /api/miffy/lines', () => {
  it('returns a cleaned batch of lines', async () => {
    sdk.generateContent.mockResolvedValue({
      text: JSON.stringify({ focus: [' Go go! ', 'Ch. 4 is cozy'], break: ['Stretch~'], idle: ['Ready?'] }),
    });
    const res = await lines(req({ context }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      lines: { focus: ['Go go!', 'Ch. 4 is cozy'], break: ['Stretch~'], idle: ['Ready?'] },
    });
    expect(sdk.generateContent.mock.calls[0][0].config.responseMimeType).toBe('application/json');
  });

  it("writes lines in the picked companion's voice", async () => {
    sdk.generateContent.mockResolvedValue({ text: JSON.stringify({ focus: ['a'], break: ['b'], idle: ['c'] }) });
    await lines(req({ context, companion: 'hamster' }));
    expect(sdk.generateContent.mock.calls[0][0].config.systemInstruction).toContain('Pip');
  });

  it('returns 502 when the model sends junk', async () => {
    sdk.generateContent.mockResolvedValue({ text: 'not json' });
    expect((await lines(req({ context }))).status).toBe(502);
  });

  it('returns 400 for a bad context', async () => {
    expect((await lines(req({ context: { mode: 'nap' } }))).status).toBe(400);
  });

  it('allows one batch per visitor every 5 minutes', async () => {
    sdk.generateContent.mockResolvedValue({ text: JSON.stringify({ focus: ['a'], break: ['b'], idle: ['c'] }) });
    const fixed = () =>
      new Request('http://localhost/api/miffy/lines', {
        method: 'POST',
        headers: { 'x-forwarded-for': '8.8.8.8' },
        body: JSON.stringify({ context }),
      });
    expect((await lines(fixed())).status).toBe(200);
    expect((await lines(fixed())).status).toBe(429);
  });
});
