'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { PixelButton } from '@/components/ui/pixel-button';
import { currentCompanion, useCompanion } from '@/features/mascot/use-companion';
import { MAX_TURNS, MESSAGE_MAX_CHARS, type StudyContext } from '@/lib/gemini/api';
import { streamChat } from '../client';
import type { AskError, ChatMessage } from '../schema';
import { useAskStore } from '../store';
import { RichText } from './rich-text';

/** Kind words for every way an answer can fail. */
export const ERROR_COPY: Record<AskError, string> = {
  rate_limited: 'I need a little nap. Try again in a minute ♡',
  upstream: 'My thinking cap slipped off. Could you ask again?',
  offline: 'I can’t reach the internet right now. Check your connection?',
  interrupted: 'Oops, I got cut off there.',
  not_configured: 'Chat isn’t switched on yet.',
  bad_request: 'Hmm, I couldn’t read that one. Try a shorter question?',
};

/** `send`: asks right away. `start`: puts the words in the box so you can finish the question. */
const CHIPS: { label: string; text: string; kind: 'send' | 'start' }[] = [
  { label: 'Explain it', text: 'Explain simply: ', kind: 'start' },
  { label: 'Quiz me', text: 'Quiz me on what I’m studying, one question at a time.', kind: 'send' },
  { label: 'Make a plan', text: 'Help me make a small study plan for today.', kind: 'send' },
  { label: 'Cheer me up', text: 'I’m feeling a bit stuck. Cheer me up?', kind: 'send' },
];

/** The last few turns that went well, in the shape the server wants (it must start with a question). */
function history(messages: ChatMessage[]) {
  const turns = messages
    .filter((m) => !m.error && m.text.trim())
    .slice(-MAX_TURNS)
    .map((m) => ({ role: m.role, text: m.text.slice(0, MESSAGE_MAX_CHARS) }));
  while (turns.length > 1 && turns[0].role === 'miffy') turns.shift();
  return turns;
}

/**
 * Sends one question and streams the answer into the store. Lives outside the component so it
 * can read the clock (it only ever runs from a click or key press).
 */
async function askQuestion(
  raw: string,
  getContext: () => StudyContext,
  ctrl: AbortController,
  onThinkingChange?: (thinking: boolean, ok?: boolean) => void,
) {
  const text = raw.trim().slice(0, MESSAGE_MAX_CHARS);
  const store = useAskStore.getState();
  if (!text || store.streaming) return;
  const now = Date.now();
  store.add({ role: 'user', text }, now);
  const turns = history(useAskStore.getState().messages);
  const id = store.add({ role: 'miffy', text: '' }, now + 1);
  useAskStore.setState({ streaming: true });
  onThinkingChange?.(true);
  const result = await streamChat(
    { messages: turns, context: getContext(), companion: currentCompanion().id },
    ctrl.signal,
    (chunk) => useAskStore.getState().append(id, chunk),
  );
  const answer = useAskStore.getState().messages.find((m) => m.id === id);
  if (!result.ok) store.fail(id, result.error);
  else if (ctrl.signal.aborted && !answer?.text) store.fail(id, 'interrupted');
  useAskStore.setState({ streaming: false });
  onThinkingChange?.(false, result.ok);
}

function Thinking() {
  const { name } = useCompanion();
  return (
    <span className="inline-flex items-center gap-1.5 py-1" role="status">
      <span className="sr-only">{name} is thinking</span>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          aria-hidden
          className="block h-2 w-2 animate-twinkle bg-accent-strong"
          style={{ animationDelay: `${i * 0.2}s` }}
        />
      ))}
    </span>
  );
}

function Bubble({ msg, thinking }: { msg: ChatMessage; thinking: boolean }) {
  const { name } = useCompanion();
  if (msg.role === 'user') {
    return (
      <li className="flex justify-end">
        <p className="pixel-border-sm max-w-[85%] bg-accent px-3 py-2 break-words whitespace-pre-wrap text-accent-text">
          <span className="sr-only">You: </span>
          {msg.text}
        </p>
      </li>
    );
  }
  return (
    <li className="flex justify-start">
      <div className="pixel-border-sm max-w-[92%] bg-paper px-3 py-2 break-words">
        <span className="sr-only">{name}: </span>
        {msg.text ? <RichText text={msg.text} /> : thinking ? <Thinking /> : null}
        {(msg.error || (!msg.text && !thinking)) && (
          <p className={`text-text-soft ${msg.text ? 'mt-2 border-t-2 border-dashed border-line/30 pt-2' : ''}`}>
            {ERROR_COPY[msg.error ?? 'interrupted']}
          </p>
        )}
      </div>
    </li>
  );
}

export interface ChatPanelProps {
  /** what the mascot knows about the session; read when you send */
  getContext: () => StudyContext;
  /** a small animated mascot, rendered by the app shell (features don't import each other's components) */
  avatar?: ReactNode;
  /** `ok` is false when the answer failed (rate limit, offline…) */
  onThinkingChange?: (thinking: boolean, ok?: boolean) => void;
}

/** Ask Miffy: a small chat where answers stream in, in the mascot's own voice. */
export function ChatPanel({ getContext, avatar, onThinkingChange }: ChatPanelProps) {
  const { name, pronouns } = useCompanion();
  const They = pronouns.subject.replace(/^./, (c) => c.toUpperCase());
  const messages = useAskStore((s) => s.messages);
  const enabled = useAskStore((s) => s.enabled);
  const streaming = useAskStore((s) => s.streaming);
  const [draft, setDraft] = useState('');
  const abortRef = useRef<AbortController | null>(null);
  const logRef = useRef<HTMLOListElement>(null);
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const off = enabled === false;

  // keep the newest words in view while an answer streams in
  const last = messages[messages.length - 1];
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages.length, last?.text, last?.error]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const send = (raw: string) => {
    // one answer at a time: while one streams, Enter does nothing (and Stop keeps its controller)
    if (off || !raw.trim() || useAskStore.getState().streaming) return;
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setDraft('');
    void askQuestion(raw, getContext, ctrl, onThinkingChange).finally(() => {
      if (abortRef.current === ctrl) abortRef.current = null;
    });
  };

  const chip = (c: (typeof CHIPS)[number]) => {
    if (c.kind === 'send') return send(c.text);
    setDraft((d) => (d.trim() ? `${c.text}${d.trim()}` : c.text));
    boxRef.current?.focus();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        {avatar && (
          <div aria-hidden className="pixel-inset shrink-0 bg-paper-2 px-1 pt-1">
            {avatar}
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="font-pixel text-lg leading-tight">Ask {name} anything</p>
          <p className="text-sm text-text-soft">
            {off ? ERROR_COPY.not_configured : `${They} explains, quizzes, and plans, and knows your current task.`}
          </p>
        </div>
      </div>

      <ol
        ref={logRef}
        role="log"
        aria-live="polite"
        aria-label={`Chat with ${name}`}
        className="pixel-inset flex h-72 flex-col gap-3 overflow-y-auto bg-paper-2 p-3 text-base leading-relaxed"
      >
        {messages.length === 0 ? (
          <li className="flex justify-start">
            <p className="pixel-border-sm max-w-[92%] bg-paper px-3 py-2">
              {off
                ? `When the site owner switches this on, I can explain things, quiz you, and help you plan ♡`
                : `Hi! Ask me about anything you’re studying. I can explain it simply, quiz you, or help you plan ♡`}
            </p>
          </li>
        ) : (
          messages.map((m) => <Bubble key={m.id} msg={m} thinking={streaming && m.id === last?.id} />)
        )}
      </ol>

      <div className="flex flex-wrap gap-2" aria-label="Quick questions" role="group">
        {CHIPS.map((c) => (
          <PixelButton key={c.label} size="sm" variant="ghost" disabled={off || streaming} onClick={() => chip(c)}>
            {c.label}
          </PixelButton>
        ))}
      </div>

      <form
        className="flex items-stretch gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
      >
        <label htmlFor="ask-box" className="sr-only">
          Ask {name}
        </label>
        <textarea
          id="ask-box"
          ref={boxRef}
          data-ask-box
          rows={2}
          maxLength={MESSAGE_MAX_CHARS}
          value={draft}
          disabled={off}
          placeholder={off ? 'Not switched on yet' : 'Ask me anything…'}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send(draft);
            }
          }}
          className="pixel-inset min-h-12 flex-1 resize-none bg-paper px-3 py-2 text-base text-text placeholder:text-text-soft disabled:opacity-60"
        />
        {streaming ? (
          <PixelButton type="button" onClick={() => abortRef.current?.abort()} icon="pause">
            Stop
          </PixelButton>
        ) : (
          <PixelButton type="submit" variant="primary" icon="heart" disabled={off || !draft.trim()}>
            Send
          </PixelButton>
        )}
      </form>
      <div className="flex items-start justify-between gap-4 text-sm text-text-soft">
        <p>Answers come from Google Gemini and can be wrong. Skip anything private.</p>
        {messages.length > 0 && (
          <button
            type="button"
            disabled={streaming}
            onClick={() => useAskStore.getState().clear()}
            className="shrink-0 cursor-pointer underline decoration-dotted underline-offset-4 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Clear chat
          </button>
        )}
      </div>
    </div>
  );
}
