import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useSettingsStore } from '@/features/settings/store';
import { useAskStore } from './store';
import { useSmartLines } from './use-smart-lines';

const batch = { focus: ['Ch. 4 time!'], break: ['Stretch~'], idle: ['Ready?'] };

beforeEach(() => {
  vi.unstubAllGlobals();
  useAskStore.setState({ enabled: true, lines: undefined, lastLinesRequestAt: 0 });
  useSettingsStore.setState({ smartLines: true });
});

describe('useSmartLines', () => {
  it('fetches one batch for the current study context and caches it', async () => {
    const fetchMock = vi.fn(async () => Response.json({ lines: batch }));
    vi.stubGlobal('fetch', fetchMock);
    const { rerender } = renderHook(({ t }) => useSmartLines(t), { initialProps: { t: 'focus|t1' as string | null } });
    await waitFor(() => expect(useAskStore.getState().lines?.lines).toEqual(batch));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect((fetchMock.mock.calls[0] as unknown as [string])[0]).toBe('/api/miffy/lines');
    rerender({ t: 'focus|t2' });
    expect(fetchMock).toHaveBeenCalledTimes(1); // less than 10 minutes since the last request
  });

  it('does nothing when the setting is off, Gemini is not set up, or there is no trigger', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    useSettingsStore.setState({ smartLines: false });
    renderHook(() => useSmartLines('focus|t1')).unmount();
    useSettingsStore.setState({ smartLines: true });
    useAskStore.setState({ enabled: false });
    renderHook(() => useSmartLines('focus|t1')).unmount();
    useAskStore.setState({ enabled: true });
    renderHook(() => useSmartLines(null));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('keeps built-in lines when the request fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ error: 'rate_limited' }, { status: 429 })),
    );
    renderHook(() => useSmartLines('focus|t1'));
    await waitFor(() => expect(useAskStore.getState().lastLinesRequestAt).toBeGreaterThan(0));
    expect(useAskStore.getState().lines).toBeUndefined();
  });
});
