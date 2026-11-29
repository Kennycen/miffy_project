import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { useOnboardingStore } from '@/features/onboarding/store';
import { useRoomStore } from '@/features/room/store';
import { useSettingsStore } from '@/features/settings/store';
import { usePlayStore } from '../play-store';
import { SURPRISE_IDLE_MS } from '../surprise';
import { useSurpriseStore } from '../surprise-store';
import { MiffySurprise } from './miffy-surprise';

beforeAll(() => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })),
  );
});

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 10, 29, 12, 0));
  useSurpriseStore.setState({ open: null });
  useRoomStore.setState({ stars: 0, owned: [], placed: [] });
  usePlayStore.setState({ catchDay: undefined, catchesToday: 0 });
  useOnboardingStore.setState({ done: true });
  useSettingsStore.setState({ surprises: 'often' });
});

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

const show = (kind: Parameters<ReturnType<typeof useSurpriseStore.getState>['show']>[0]) =>
  act(() => useSurpriseStore.getState().show(kind));

describe('surprise pop-up', () => {
  it('peekaboo: catching Miffy earns a star', () => {
    render(<MiffySurprise rand={() => 0} />);
    show('peekaboo');
    expect(screen.getByRole('dialog', { name: 'miffy.exe' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Catch Miffy' }));
    expect(useRoomStore.getState().stars).toBe(1);
    expect(screen.getByText('Gotcha! +1★')).toBeTruthy();
  });

  it('Esc closes it', () => {
    render(<MiffySurprise rand={() => 0} />);
    show('boop');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('leaves on its own when ignored', () => {
    render(<MiffySurprise rand={() => 0} />);
    show('water');
    act(() => vi.advanceTimersByTime(SURPRISE_IDLE_MS + 10));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('never moves focus away from what you are typing', () => {
    const input = document.createElement('input');
    document.body.appendChild(input);
    input.focus();
    render(<MiffySurprise rand={() => 0} />);
    show('boop');
    expect(document.activeElement).toBe(input);
  });

  it('waits while a dialog is open, then pops in', () => {
    const dialog = document.createElement('dialog');
    dialog.setAttribute('open', '');
    document.body.appendChild(dialog);
    render(<MiffySurprise rand={() => 0} />);
    act(() => vi.advanceTimersByTime(5 * 60_000 + 5_000)); // "often" with rand 0 = 5 min
    expect(useSurpriseStore.getState().open).toBeNull();
    dialog.remove();
    act(() => vi.advanceTimersByTime(35_000));
    expect(useSurpriseStore.getState().open).toBe('peekaboo');
  });

  it('stays away when surprises are off', () => {
    useSettingsStore.setState({ surprises: 'off' });
    render(<MiffySurprise rand={() => 0} />);
    act(() => vi.advanceTimersByTime(60 * 60_000));
    expect(useSurpriseStore.getState().open).toBeNull();
  });
});
