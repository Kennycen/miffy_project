import { expect, test } from '@playwright/test';

test('works without Spotify configured', async ({ request, page }) => {
  expect(await (await request.get('/api/spotify/status')).json()).toEqual({ configured: false, connected: false });
  expect((await request.get('/api/spotify/login', { maxRedirects: 0 })).status()).toBe(503);

  await page.goto('/');
  await page.evaluate(() =>
    localStorage.setItem('miffy-onboarding', JSON.stringify({ state: { done: true }, version: 1 })),
  );
  await page.reload();
  await page.getByRole('radio', { name: 'Spotify' }).click();
  await expect(page.getByText('Spotify login isn’t set up on this server')).toBeVisible();
  await page.getByLabel('Focus playlist').fill('https://open.spotify.com/playlist/37i9dQZF1DWWQRwui0ExPn');
  await expect(page.locator('iframe[title="Spotify playlist"]')).toHaveAttribute(
    'src',
    /open\.spotify\.com\/embed\/playlist\/37i9dQZF1DWWQRwui0ExPn/,
  );
});

test('is installable: manifest, icons, service worker', async ({ request, page }) => {
  const manifest = await (await request.get('/manifest.webmanifest')).json();
  expect(manifest).toMatchObject({ name: 'Study Burrow', display: 'standalone', start_url: '/' });
  for (const icon of manifest.icons) expect((await request.get(icon.src)).ok()).toBe(true);
  await page.goto('/');
  await expect
    .poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.active?.state ?? null))
    .toBe('activated');
});
