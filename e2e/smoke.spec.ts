import { expect, test } from '@playwright/test';

test('the app starts and a new run begins in phase 1', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('./');
  await page.getByRole('button', { name: 'Neuer Durchlauf' }).click();

  await expect(page.getByTestId('game-canvas')).toBeVisible();
  const hud = page.getByTestId('p1-hud');
  await expect(hud).toBeVisible();
  await expect(hud).toContainText('Phase 1');
  await expect(hud).toContainText('Generation 1');
  await expect(page.getByTestId('spawn-offspring')).toBeDisabled();
  expect(errors).toEqual([]);
});

test('the overlay switch shows FPS in the production build', async ({ page }) => {
  await page.goto('./?overlay=1');
  await page.getByRole('button', { name: 'Neuer Durchlauf' }).click();
  await expect(page.getByTestId('fps-overlay')).toContainText('FPS');
});
