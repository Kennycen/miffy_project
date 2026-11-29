import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings, useSettingsStore } from '@/features/settings/store';
import { CompanionPicker } from './companion-picker';
import { Mascot } from './mascot';

beforeAll(() => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })),
  );
});
beforeEach(() => useSettingsStore.setState({ ...defaultSettings }));

describe('CompanionPicker', () => {
  it('starts on the bunny and swaps the room to Pip when picked', async () => {
    render(
      <>
        <CompanionPicker />
        <Mascot state="idle" />
      </>,
    );
    expect(screen.getByRole('radio', { name: /miffy/i }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('Miffy');

    await userEvent.click(screen.getByRole('radio', { name: /pip/i }));

    expect(useSettingsStore.getState().companion).toBe('hamster');
    expect(screen.getByRole('radio', { name: /pip/i }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('Pip the hamster');
  });
});
