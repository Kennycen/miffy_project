import { describe, expect, it } from 'vitest';
import { APP_NAME, APP_SHORT_NAME } from './brand';

describe('brand', () => {
  it('names the app on its own, not after any companion', () => {
    expect(APP_NAME).toBe('Study Burrow');
    expect(APP_SHORT_NAME).toBe('Burrow');
    expect(APP_NAME.toLowerCase()).not.toContain('miffy');
  });
});
