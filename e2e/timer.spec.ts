import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('miffy-onboarding', JSON.stringify({ state: { done: true }, version: 1 }));
  });
  await page.reload();
});

test('completes a short custom session, logs it, and Miffy celebrates', async ({ page }) => {
  // add a task and make it current
  await page.getByLabel('New task').fill('Read chapter 3');
  await page.getByLabel('New task').press('Enter');
  await page.getByRole('button', { name: 'Work on Read chapter 3' }).click();

  // 0.1 minute focus session
  await page.getByRole('button', { name: 'Open settings' }).click();
  await page.getByTestId('minutes-focus').fill('0.1');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('clock')).toHaveAttribute('data-value', '00:06');

  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByRole('img', { name: 'Miffy reading a little orange book' })).toBeVisible();
  await expect(page).toHaveTitle(/🐰 00:0\d Focus/);

  await expect(page.getByRole('img', { name: 'Miffy hopping with a heart' })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId('announcer')).toContainText('Focus session complete');
  await expect(page.getByRole('button', { name: 'Short Break' })).toHaveAttribute('aria-pressed', 'true');

  const stored = await page.evaluate(() => ({
    stats: JSON.parse(localStorage.getItem('miffy-stats')!).state.sessions,
    tasks: JSON.parse(localStorage.getItem('miffy-tasks')!).state.tasks,
  }));
  expect(stored.stats).toHaveLength(1);
  expect(stored.stats[0]).toMatchObject({ mode: 'focus', completed: true });
  expect(stored.tasks[0].doneSessions).toBe(1);
});

test('a running session resumes after a refresh', async ({ page }) => {
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByTestId('clock')).toHaveAttribute('data-value', /24:5\d/, { timeout: 10_000 });
  await page.reload();
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  await expect(page.getByTestId('clock')).toHaveAttribute('data-value', /24:[45]\d/);
});

test('theme switches and persists', async ({ page }) => {
  await page.getByRole('radio', { name: 'Matcha latte' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'matcha');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'matcha');
});
