import { expect, test, type Page } from '@playwright/test';

async function skipOnboarding(page: Page) {
  await page.addInitScript(() =>
    localStorage.setItem('mochi-onboarding', JSON.stringify({ state: { done: true }, version: 1 })),
  );
}

test('without a Gemini key, Ask Mochi explains it is not switched on', async ({ page }) => {
  await skipOnboarding(page);
  await page.route('**/api/mochi/status', (r) => r.fulfill({ json: { enabled: false } }));
  await page.goto('/');
  const ask = page.getByRole('region', { name: 'ask.mochi' });
  await expect(ask).toContainText('isn’t switched on yet');
  await expect(ask.getByRole('textbox', { name: 'Ask Mochi' })).toBeDisabled();
});

test('asking Mochi streams an answer and she reacts in her room', async ({ page }) => {
  await skipOnboarding(page);
  await page.route('**/api/mochi/status', (r) => r.fulfill({ json: { enabled: true } }));
  await page.route('**/api/mochi/lines', (r) => r.fulfill({ status: 429, json: { error: 'rate_limited' } }));
  await page.route('**/api/mochi/chat', (r) =>
    r.fulfill({ contentType: 'text/plain; charset=utf-8', body: 'Osmosis is water moving through a thin wall ♡' }),
  );
  await page.goto('/');
  await page.keyboard.press('/');
  await expect(page.getByRole('textbox', { name: 'Ask Mochi' })).toBeFocused();
  await page.keyboard.type('What is osmosis?');
  await page.keyboard.press('Enter');
  const log = page.getByRole('log', { name: 'Chat with Mochi' });
  await expect(log).toContainText('What is osmosis?');
  await expect(log).toContainText('Osmosis is water moving through a thin wall ♡');
  await expect(page.getByLabel('Mochi’s room')).toContainText('There you go ♡');
});
