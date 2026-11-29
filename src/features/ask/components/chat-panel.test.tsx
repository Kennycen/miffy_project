import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { StudyContext } from '@/lib/gemini/api';
import { useAskStore } from '../store';
import { ChatPanel } from './chat-panel';

const context: StudyContext = {
  localTime: 'Tue 10:00',
  mode: 'focus',
  status: 'idle',
  sessionsToday: 0,
  minutesToday: 0,
};

function textStream(...parts: string[]) {
  const enc = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    start(c) {
      parts.forEach((p) => c.enqueue(enc.encode(p)));
      c.close();
    },
  });
}

function renderPanel() {
  return render(<ChatPanel getContext={() => context} />);
}

beforeEach(() => {
  useAskStore.setState({ messages: [], enabled: true, streaming: false });
  vi.unstubAllGlobals();
});

describe('ChatPanel', () => {
  it('explains kindly when Ask Miffy is not set up', () => {
    useAskStore.setState({ enabled: false });
    renderPanel();
    expect(screen.getByText(/isn’t switched on yet/i)).toBeTruthy();
    expect((screen.getByRole('textbox', { name: /ask miffy/i }) as HTMLTextAreaElement).disabled).toBe(true);
  });

  it('sends a question and shows the streamed answer', async () => {
    const fetchMock = vi.fn(async () => new Response(textStream('Osmosis is ', 'water moving ♡')));
    vi.stubGlobal('fetch', fetchMock);
    renderPanel();
    await userEvent.type(screen.getByRole('textbox', { name: /ask miffy/i }), 'What is osmosis?');
    await userEvent.click(screen.getByRole('button', { name: /^send/i }));
    expect(await screen.findByText('Osmosis is water moving ♡')).toBeTruthy();
    expect(screen.getByText('What is osmosis?')).toBeTruthy();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/miffy/chat');
    expect(JSON.parse(init.body as string)).toEqual({
      messages: [{ role: 'user', text: 'What is osmosis?' }],
      context,
      companion: 'miffy',
    });
    expect((screen.getByRole('textbox', { name: /ask miffy/i }) as HTMLTextAreaElement).value).toBe('');
  });

  it('shows a kind nap message on a rate limit and keeps the box usable', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ error: 'rate_limited' }, { status: 429 })),
    );
    renderPanel();
    await userEvent.type(screen.getByRole('textbox', { name: /ask miffy/i }), 'hi{Enter}');
    expect(await screen.findByText(/little nap/i)).toBeTruthy();
    expect((screen.getByRole('textbox', { name: /ask miffy/i }) as HTMLTextAreaElement).disabled).toBe(false);
  });

  it('says so when the connection drops', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Promise.reject(new TypeError('Failed to fetch'))),
    );
    renderPanel();
    await userEvent.type(screen.getByRole('textbox', { name: /ask miffy/i }), 'hi{Enter}');
    expect(await screen.findByText(/can’t reach/i)).toBeTruthy();
  });

  it('Stop aborts the answer, and you cannot send twice meanwhile', async () => {
    let signal: AbortSignal | undefined;
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      signal = init.signal ?? undefined;
      const s = new ReadableStream<Uint8Array>({
        start(c) {
          c.enqueue(new TextEncoder().encode('Thinking about '));
          init.signal?.addEventListener('abort', () => c.error(new DOMException('aborted', 'AbortError')));
        },
      });
      return new Response(s);
    });
    vi.stubGlobal('fetch', fetchMock);
    renderPanel();
    const box = screen.getByRole('textbox', { name: /ask miffy/i });
    await userEvent.type(box, 'first{Enter}');
    expect(await screen.findByText('Thinking about')).toBeTruthy();
    await userEvent.type(box, 'second{Enter}');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: /stop/i }));
    expect(signal?.aborted).toBe(true);
    await waitFor(() => expect(screen.getByRole('button', { name: /^send/i })).toBeTruthy());
    expect(screen.getByText('Thinking about')).toBeTruthy();
  });

  it('sends at most 10 earlier turns, starting with a question, and skips failed answers', async () => {
    act(() => {
      for (let i = 0; i < 6; i++) {
        useAskStore.getState().add({ role: 'user', text: `q${i}` }, i * 2);
        const id = useAskStore.getState().add({ role: 'miffy', text: `a${i}` }, i * 2 + 1);
        if (i === 5) useAskStore.getState().fail(id, 'upstream');
      }
    });
    const fetchMock = vi.fn(async () => new Response(textStream('ok')));
    vi.stubGlobal('fetch', fetchMock);
    renderPanel();
    await userEvent.type(screen.getByRole('textbox', { name: /ask miffy/i }), 'next{Enter}');
    await screen.findByText('ok');
    const init = (fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1];
    const sent = JSON.parse(init.body as string).messages as { role: string; text: string }[];
    expect(sent.length).toBeLessThanOrEqual(10);
    expect(sent[0].role).toBe('user');
    expect(sent.at(-1)).toEqual({ role: 'user', text: 'next' });
    expect(sent.map((m) => m.text)).not.toContain('a5');
  });

  it('an answer left empty by a reload says it was cut off', () => {
    act(() => {
      useAskStore.getState().add({ role: 'user', text: 'hi' }, 1);
      useAskStore.getState().add({ role: 'miffy', text: '' }, 2);
    });
    renderPanel();
    expect(screen.getByText(/got cut off/i)).toBeTruthy();
  });

  it('tells the shell whether the answer worked', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ error: 'upstream' }, { status: 502 })),
    );
    const onThinkingChange = vi.fn();
    render(<ChatPanel getContext={() => context} onThinkingChange={onThinkingChange} />);
    await userEvent.type(screen.getByRole('textbox', { name: /ask miffy/i }), 'hi{Enter}');
    await screen.findByText(/thinking cap slipped/i);
    expect(onThinkingChange).toHaveBeenNthCalledWith(1, true);
    expect(onThinkingChange).toHaveBeenNthCalledWith(2, false, false);
  });

  it('a quick chip sends right away', async () => {
    const fetchMock = vi.fn(async () => new Response(textStream('You’re doing great ♡')));
    vi.stubGlobal('fetch', fetchMock);
    renderPanel();
    await userEvent.click(screen.getByRole('button', { name: /cheer me up/i }));
    expect(await screen.findByText('You’re doing great ♡')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('"Explain simply" starts a question in the box instead of sending', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    renderPanel();
    await userEvent.click(screen.getByRole('button', { name: /explain it/i }));
    expect((screen.getByRole('textbox', { name: /ask miffy/i }) as HTMLTextAreaElement).value).toBe('Explain simply: ');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('renders simple lists and bold from Miffy', async () => {
    act(() => {
      useAskStore.getState().add({ role: 'user', text: 'plan?' }, 1);
      useAskStore.getState().add({ role: 'miffy', text: 'Try this:\n- **Read** ch. 4\n- Take notes' }, 2);
    });
    renderPanel();
    const list = screen.getByRole('list');
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('Read').tagName).toBe('STRONG');
  });
});
