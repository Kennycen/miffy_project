import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { persistOptions } from '@/lib/storage/persist';
import { askStateSchema, type AskError, type AskState, type ChatMessage, type LinesCache } from './schema';

export const ASK_KEY = 'miffy-ask';
export const MAX_STORED_MESSAGES = 30;

interface AskActions {
  /** Adds a message and returns its id. */
  add: (msg: Pick<ChatMessage, 'role' | 'text'>, now: number) => string;
  /** Appends streamed text to a message. */
  append: (id: string, text: string) => void;
  fail: (id: string, error: AskError) => void;
  clear: () => void;
  setLines: (cache: LinesCache) => void;
}

/** Not persisted: is Gemini set up on the server? null until /api/miffy/status answers. */
interface AskRuntime {
  enabled: boolean | null;
  streaming: boolean;
  lastLinesRequestAt: number;
}

export type AskStore = AskState & AskRuntime & AskActions;

let seq = 0;

export const useAskStore = create<AskStore>()(
  persist(
    (set) => ({
      messages: [],
      lines: undefined,
      enabled: null,
      streaming: false,
      lastLinesRequestAt: 0,
      add: (msg, now) => {
        const id = `${now.toString(36)}-${(seq++).toString(36)}`;
        set((s) => ({ messages: [...s.messages, { ...msg, id, at: now }].slice(-MAX_STORED_MESSAGES) }));
        return id;
      },
      append: (id, text) =>
        set((s) => ({ messages: s.messages.map((m) => (m.id === id ? { ...m, text: m.text + text } : m)) })),
      fail: (id, error) => set((s) => ({ messages: s.messages.map((m) => (m.id === id ? { ...m, error } : m)) })),
      clear: () => set({ messages: [] }),
      setLines: (lines) => set({ lines }),
    }),
    {
      ...persistOptions<AskStore, AskState>({
        name: ASK_KEY,
        version: 1,
        schema: askStateSchema,
        partialize: ({ messages, lines }) => ({ messages, lines }),
      }),
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
