/// <reference lib="dom" />
// page.evaluate runs in the browser and uses IndexedDB directly.
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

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

/** Reads `key` from store `store` of the database `ad-astra` in the page. */
function readDb(page: Page, store: string, key: string): Promise<unknown> {
  return page.evaluate(
    ([store, key]) =>
      new Promise<unknown>((resolve, reject) => {
        const open = indexedDB.open('ad-astra');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const request = open.result.transaction(store).objectStore(store).get(key);
          request.onerror = () => reject(request.error);
          request.onsuccess = () => {
            open.result.close();
            resolve(request.result);
          };
        };
      }),
    [store, key] as const,
  );
}

test('save & quit, reload and continue in phase 1 (R10, OKR-5)', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('./');
  await page.getByRole('button', { name: 'Neuer Durchlauf' }).click();
  await expect(page.getByTestId('p1-hud')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Speichern & Beenden' }).click();
  await expect(page.getByRole('button', { name: 'Fortsetzen' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('button', { name: 'Fortsetzen' })).toBeFocused();
  await page.getByRole('button', { name: 'Fortsetzen' }).click();
  await expect(page.getByTestId('p1-hud')).toContainText('Generation 1');
  await expect
    .poll(async () => {
      const log = (await readDb(page, 'measurement', 'log')) as {
        runs: { resumes?: { resumeToControlMs: number }[] }[];
      };
      return log.runs.at(-1)?.resumes?.length ?? 0;
    })
    .toBe(1);
  expect(errors).toEqual([]);
});

test('a save that does not fit is discarded with a notice (AD-6)', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('button', { name: 'Neuer Durchlauf' })).toBeVisible();
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('ad-astra');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const tx = open.result.transaction('saves', 'readwrite');
          tx.objectStore('saves').put({ formatVersion: 999, state: {} }, 'resumeSave');
          tx.oncomplete = () => {
            open.result.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
      }),
  );

  await page.reload();
  await page.getByRole('button', { name: 'Fortsetzen' }).click();
  await expect(page.getByTestId('save-discarded')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Fortsetzen' })).toHaveCount(0);
  expect(await readDb(page, 'saves', 'resumeSave')).toBeUndefined();
  expect(await readDb(page, 'measurement', 'log')).toBeDefined();
  await expect(page.getByRole('button', { name: 'Neuer Durchlauf' })).toBeFocused();

  await page.getByRole('button', { name: 'Tastenbelegung' }).click();
  await page.getByRole('button', { name: 'Schließen' }).click();
  await expect(page.getByTestId('save-discarded')).toHaveCount(0);

  await page.getByRole('button', { name: 'Neuer Durchlauf' }).click();
  await expect(page.getByTestId('p1-hud')).toBeVisible();
});

test('a database from version 1 keeps key bindings and measurement log (AD-6)', async ({
  page,
}) => {
  // An empty page of the same origin, so the database exists before the app opens it.
  await page.route('**/ad-astra/blank', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>blank</title>' }),
  );
  await page.goto('./blank');
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('ad-astra', 1);
        open.onerror = () => reject(open.error);
        open.onupgradeneeded = () => {
          open.result.createObjectStore('keyBindings');
          open.result.createObjectStore('measurement');
        };
        open.onsuccess = () => {
          const tx = open.result.transaction(['keyBindings', 'measurement'], 'readwrite');
          tx.objectStore('keyBindings').put({ pause: ['KeyO'] }, 'current');
          tx.objectStore('measurement').put({ runs: [], loads: [] }, 'log');
          tx.oncomplete = () => {
            open.result.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
      }),
  );

  await page.goto('./');
  await expect(page.getByRole('button', { name: 'Neuer Durchlauf' })).toBeVisible();
  await expect
    .poll(async () => ((await readDb(page, 'measurement', 'log')) as { loads: unknown[] }).loads)
    .toHaveLength(1);
  expect(await readDb(page, 'keyBindings', 'current')).toEqual({ pause: ['KeyO'] });
  expect(await readDb(page, 'saves', 'resumeSave')).toBeUndefined();
});
