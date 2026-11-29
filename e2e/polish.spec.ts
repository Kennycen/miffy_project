import { expect, test } from '@playwright/test';

test('first visit shows Miffy onboarding once', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Hi, I’m Miffy!');
  await dialog.getByRole('button', { name: 'Next', exact: true }).click();
  await dialog.getByRole('button', { name: 'Next', exact: true }).click();
  await dialog.getByRole('button', { name: 'Let’s study', exact: true }).click();
  await expect(dialog).toBeHidden();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Start' })).toBeVisible();
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('? opens keyboard shortcuts; backup downloads', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() =>
    localStorage.setItem('miffy-onboarding', JSON.stringify({ state: { done: true }, version: 1 })),
  );
  await page.reload();
  await page.keyboard.press('?');
  await expect(page.getByRole('dialog')).toContainText('Start or pause the timer');
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Open settings' }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download backup' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^study-burrow-backup-\d{4}-\d{2}-\d{2}\.json$/);
});

test('style guide is hidden in production', async ({ page }) => {
  const res = await page.goto('/dev/components');
  expect(res?.status()).toBe(404);
});
