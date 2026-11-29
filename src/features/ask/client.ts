import type { CompanionId } from '@/lib/companion-ids';
import type { ChatRequest, LineBatch, StudyContext } from '@/lib/gemini/api';
import { ASK_ERRORS, type AskError } from './schema';

/** Browser side of /api/miffy/*. The Gemini key never touches the browser; these just call our server. */

export type ChatResult = { ok: true } | { ok: false; error: AskError };

const isAbort = (e: unknown) => e instanceof DOMException && e.name === 'AbortError';

async function readError(res: Response): Promise<AskError> {
  try {
    const { error } = (await res.json()) as { error?: string };
    return (ASK_ERRORS as readonly string[]).includes(error ?? '') ? (error as AskError) : 'upstream';
  } catch {
    return 'upstream';
  }
}

export async function fetchEnabled(): Promise<boolean> {
  try {
    const res = await fetch('/api/miffy/status', { cache: 'no-store' });
    return res.ok && ((await res.json()) as { enabled?: boolean }).enabled === true;
  } catch {
    return false;
  }
}

/** Streams the companion's answer, calling `onChunk` with each new piece of text. Stopping (abort) counts as ok. */
export async function streamChat(
  body: ChatRequest,
  signal: AbortSignal,
  onChunk: (text: string) => void,
): Promise<ChatResult> {
  let res: Response;
  try {
    res = await fetch('/api/miffy/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
  } catch (e) {
    return isAbort(e) ? { ok: true } : { ok: false, error: 'offline' };
  }
  if (!res.ok || !res.body) return { ok: false, error: await readError(res) };
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      const text = decoder.decode(value, { stream: true });
      if (text) onChunk(text);
    }
  } catch (e) {
    return isAbort(e) || signal.aborted ? { ok: true } : { ok: false, error: 'interrupted' };
  }
  return { ok: true };
}

export async function fetchLines(context: StudyContext, companion: CompanionId): Promise<LineBatch | null> {
  try {
    const res = await fetch('/api/miffy/lines', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ context, companion }),
    });
    if (!res.ok) return null;
    return ((await res.json()) as { lines?: LineBatch }).lines ?? null;
  } catch {
    return null;
  }
}
