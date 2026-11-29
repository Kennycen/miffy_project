import { beforeEach, describe, expect, it } from 'vitest';
import { MAX_STORED_MESSAGES, useAskStore } from './store';

beforeEach(() => useAskStore.setState({ messages: [], lines: undefined }));

describe('useAskStore', () => {
  it('adds messages and appends streamed text to one', () => {
    const id = useAskStore.getState().add({ role: 'mochi', text: '' }, 1);
    useAskStore.getState().append(id, 'Hello ');
    useAskStore.getState().append(id, 'there');
    expect(useAskStore.getState().messages[0]).toMatchObject({ id, role: 'mochi', text: 'Hello there' });
  });

  it('keeps only the last 30 messages', () => {
    expect(MAX_STORED_MESSAGES).toBe(30);
    for (let i = 0; i < 35; i++) useAskStore.getState().add({ role: 'user', text: `q${i}` }, i);
    const msgs = useAskStore.getState().messages;
    expect(msgs).toHaveLength(30);
    expect(msgs[0].text).toBe('q5');
  });

  it('marks a message as failed', () => {
    const id = useAskStore.getState().add({ role: 'mochi', text: '' }, 1);
    useAskStore.getState().fail(id, 'rate_limited');
    expect(useAskStore.getState().messages[0].error).toBe('rate_limited');
  });

  it('clears the chat but keeps the cached lines', () => {
    useAskStore.getState().add({ role: 'user', text: 'hi' }, 1);
    useAskStore
      .getState()
      .setLines({ contextKey: 'k', createdAt: 1, lines: { focus: ['a'], break: ['b'], idle: ['c'] } });
    useAskStore.getState().clear();
    expect(useAskStore.getState().messages).toEqual([]);
    expect(useAskStore.getState().lines?.contextKey).toBe('k');
  });
});
