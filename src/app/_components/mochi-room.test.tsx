import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { useMascotStore } from '@/features/mascot/store';
import { useRoomStore } from '@/features/room/store';
import { MochiRoom } from './mochi-room';

beforeAll(() => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })),
  );
});

beforeEach(() => {
  useRoomStore.setState({ stars: 0, owned: [], placed: [] });
  useMascotStore.setState({ happyUntil: 0, munchUntil: 0, pets: [], override: null });
});

const room = () =>
  render(<MochiRoom state="idle" message="Hi" sessionsToday={0} minutesToday={0} dailyGoal={60} now={1000} />);

describe('playing with Mochi in her room', () => {
  it('petting Mochi makes her happy', () => {
    room();
    fireEvent.click(screen.getByRole('button', { name: 'Pet Mochi' }));
    expect(useMascotStore.getState().happyUntil).toBeGreaterThan(0);
  });

  it('treats need a star', () => {
    room();
    expect((screen.getByRole('button', { name: /give a treat/i }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText('Earn a star first ♡')).toBeTruthy();
  });

  it('a treat spends one star and Mochi munches', () => {
    useRoomStore.setState({ stars: 2 });
    room();
    fireEvent.click(screen.getByRole('button', { name: /give a treat/i }));
    expect(useRoomStore.getState().stars).toBe(1);
    expect(useMascotStore.getState().munchUntil).toBeGreaterThan(0);
  });

  it('hearts only float up when motion is allowed (they would otherwise stay stuck)', () => {
    room();
    fireEvent.click(screen.getByRole('button', { name: 'Pet Mochi' }));
    expect(screen.queryByTestId('pet-hearts')).toBeTruthy();
  });

  it('no hearts for reduced motion', () => {
    vi.mocked(window.matchMedia).mockImplementation(
      (query: string) => ({ matches: true, media: query, addEventListener() {}, removeEventListener() {} }) as never,
    );
    room();
    fireEvent.click(screen.getByRole('button', { name: 'Pet Mochi' }));
    expect(screen.queryByTestId('pet-hearts')).toBeNull();
    vi.mocked(window.matchMedia).mockImplementation(
      (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }) as never,
    );
  });
});
