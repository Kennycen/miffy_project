import { expect, test } from '@playwright/test';

test('swap the study companion to Pip; the pick survives a reload', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() =>
    localStorage.setItem('miffy-onboarding', JSON.stringify({ state: { done: true }, version: 1 })),
  );
  await page.reload();
  await expect(page.getByLabel('Miffy’s room')).toBeVisible();

  await page.getByRole('button', { name: 'Open settings' }).click();
  await page.getByRole('radio', { name: /Pip/ }).click();
  await page.keyboard.press('Escape');

  await expect(page.getByLabel('Pip’s room')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Pet Pip' })).toBeVisible();

  await page.reload();
  await expect(page.getByLabel('Pip’s room')).toBeVisible();
  await expect(page.getByRole('img', { name: /Pip the hamster/ })).toBeVisible();
  await expect(page.getByText('ask.pip')).toBeVisible();
});
