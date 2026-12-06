/// <reference lib="dom" />
// Rows of the save matrix (Story 1.4) against the production build. The saves come from the core
// test fixtures, so they always match the current save format.
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { toSave } from '../packages/core/src/index';
import type { Save } from '../packages/core/src/index';
import { newRun, readyP1, toP2, toP3, toP4a, winP4a } from '../packages/core/test/fixtures';

function withOutcome(save: Save, outcome: 'lost' | 'won'): Save {
  const copy = structuredClone(save);
  if (copy.state.phase.id === 'p3' && outcome === 'lost') copy.state.phase.state.outcome = 'lost';
  else if (copy.state.phase.id === 'p4a') copy.state.phase.state.outcome = outcome;
  else throw new Error(`no ${outcome} in ${copy.state.phase.id}`);
  return copy;
}

const run = newRun(11);
readyP1(run);
const p1Ready = toSave(run);
toP2(run);
toP3(run);
const p3Start = toSave(run);
toP4a(run);
const p4aStart = toSave(run);
winP4a(run);
const p4aWon = toSave(run);
const p3Lost = withOutcome(p3Start, 'lost');
const p4aLost = withOutcome(p4aStart, 'lost');

type SaveKey = 'resumeSave' | 'phaseStartSave';

/** Writes saves into the store `saves`; `null` deletes the key. */
async function putSaves(page: Page, saves: Partial<Record<SaveKey, Save | null>>): Promise<void> {
  await page.evaluate(
    (saves) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('ad-astra');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const tx = open.result.transaction('saves', 'readwrite');
          for (const [key, value] of Object.entries(saves)) {
            if (value === null) tx.objectStore('saves').delete(key);
            else tx.objectStore('saves').put(value, key);
          }
          tx.oncomplete = () => {
            open.result.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
      }),
    saves,
  );
}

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

const readSave = (page: Page, key: SaveKey) =>
  readDb(page, 'saves', key) as Promise<Save | undefined>;

interface LoggedRun {
  seed: number;
  restarts?: { phase: string }[];
}

async function lastRun(page: Page): Promise<LoggedRun | undefined> {
  const log = (await readDb(page, 'measurement', 'log')) as { runs: LoggedRun[] } | undefined;
  return log?.runs.at(-1);
}

/** Opens the app with the given saves in place and returns once the main menu shows. */
async function openWith(page: Page, saves: Partial<Record<SaveKey, Save | null>>): Promise<void> {
  await page.goto('./');
  await expect(page.getByRole('button', { name: 'Neuer Durchlauf' })).toBeVisible();
  await putSaves(page, saves);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Neuer Durchlauf' })).toBeVisible();
}

let errors: string[] = [];
test.beforeEach(({ page }) => {
  errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
});
test.afterEach(() => expect(errors).toEqual([]));

test('save & quit: a write error shows a notice and the game stays open', async ({ page }) => {
  await page.addInitScript(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (this: IDBObjectStore, ...args) {
      const fail = (window as unknown as { failSaves?: boolean }).failSaves;
      if (fail && this.name === 'saves') throw new DOMException('disk full', 'QuotaExceededError');
      return put.apply(this, args);
    };
  });
  await openWith(page, { resumeSave: null, phaseStartSave: null });
  await page.getByRole('button', { name: 'Neuer Durchlauf' }).click();
  await expect(page.getByTestId('p1-hud')).toBeVisible();
  await page.evaluate(() => ((window as unknown as { failSaves: boolean }).failSaves = true));
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Speichern & Beenden' }).click();

  await expect(page.getByText('Speichern fehlgeschlagen. Das Spiel bleibt offen.')).toBeVisible();
  await expect(page.getByTestId('game-canvas')).toBeVisible();
  await expect(page.getByTestId('p1-hud')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Speichern & Beenden' })).toBeVisible();
  expect(await readSave(page, 'resumeSave')).toBeUndefined();
});

test('save & quit replaces the resume save and leaves the phase start save alone', async ({
  page,
}) => {
  await openWith(page, { resumeSave: p3Start, phaseStartSave: p3Start });
  await page.getByRole('button', { name: 'Fortsetzen' }).click();
  await expect(page.getByTestId('p3-hud')).toBeVisible();
  await page.waitForTimeout(500);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Speichern & Beenden' }).click();
  await expect(page.getByRole('button', { name: 'Fortsetzen' })).toBeVisible();

  const resume = await readSave(page, 'resumeSave');
  expect(resume?.state.phase.id).toBe('p3');
  expect(resume?.state.tick).toBeGreaterThan(p3Start.state.tick);
  expect(await readSave(page, 'phaseStartSave')).toEqual(p3Start);
});

test('a departure writes the phase start save right after enter; the resume save stays', async ({
  page,
}) => {
  await openWith(page, { resumeSave: p1Ready, phaseStartSave: null });
  await page.getByRole('button', { name: 'Fortsetzen' }).click();
  await expect(page.getByTestId('departure-hint')).toBeVisible({ timeout: 10_000 });
  await page.getByTestId('depart').click();
  await expect(page.getByTestId('departure-dialog')).toBeVisible();
  for (let i = 0; i < 4; i += 1) {
    const plus = page.locator('[data-testid^=plus-]:enabled').first();
    if (await plus.count()) await plus.click();
  }
  await page.getByTestId('confirm-departure').click();
  await expect(page.getByTestId('p2-hud')).toBeVisible({ timeout: 10_000 });

  const phaseStart = await readSave(page, 'phaseStartSave');
  expect(phaseStart?.state.phase.id).toBe('p2');
  expect(phaseStart?.state.seed).toBe(p1Ready.state.seed);
  const last = phaseStart?.state.commandLog.at(-1);
  expect(last?.command.type).toBe('run.depart');
  // Right after `enter`: the departure was the last thing in that tick, no tick of p2 ran yet.
  expect(last?.tick).toBe(phaseStart?.state.tick);
  expect(await readSave(page, 'resumeSave')).toEqual(p1Ready);
});

for (const [phase, lost, start, hud] of [
  ['p3', p3Lost, p3Start, 'p3-hud'],
  ['p4a', p4aLost, p4aStart, 'p4a-hud'],
] as const) {
  test(`a defeat in ${phase} restarts the phase from the phase start save`, async ({ page }) => {
    await openWith(page, { resumeSave: lost, phaseStartSave: start });
    await page.getByRole('button', { name: 'Fortsetzen' }).click();
    await expect(page.getByTestId('defeat-view')).toBeVisible();
    await expect(page.getByTestId('restart-phase')).toBeFocused();
    await page.getByTestId('restart-phase').click();

    await expect(page.getByTestId('defeat-view')).toHaveCount(0);
    await expect(page.getByTestId(hud)).toBeVisible();
    await page.waitForTimeout(500);
    await expect(page.getByTestId('defeat-view')).toHaveCount(0);
    await expect
      .poll(async () => (await lastRun(page))?.restarts)
      .toEqual([expect.objectContaining({ phase })]);
    expect((await lastRun(page))?.seed).toBe(start.state.seed);
    // A restart changes neither save.
    expect(await readSave(page, 'phaseStartSave')).toEqual(start);
    expect(await readSave(page, 'resumeSave')).toEqual(lost);
  });
}

for (const [name, phaseStart] of [
  ['missing', null],
  ['of another phase', p4aStart],
  ['of another seed', { ...p3Start, state: { ...p3Start.state, seed: p3Start.state.seed + 1 } }],
  ['of another format', { ...p3Start, formatVersion: 999 } as unknown as Save],
] as const) {
  test(`a restart with a phase start save ${name} discards both saves`, async ({ page }) => {
    await openWith(page, { resumeSave: p3Lost, phaseStartSave: phaseStart });
    await page.getByRole('button', { name: 'Fortsetzen' }).click();
    await page.getByTestId('restart-phase').click();

    await expect(page.getByTestId('save-discarded')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Fortsetzen' })).toHaveCount(0);
    expect(await readSave(page, 'resumeSave')).toBeUndefined();
    expect(await readSave(page, 'phaseStartSave')).toBeUndefined();
    expect(await readDb(page, 'measurement', 'log')).toBeDefined();
  });
}

/** Makes reads from the store `saves` throw while `window.failReads` is set. */
async function failableReads(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const get = IDBObjectStore.prototype.get;
    IDBObjectStore.prototype.get = function (this: IDBObjectStore, ...args) {
      const fail = (window as unknown as { failReads?: boolean }).failReads;
      if (fail && this.name === 'saves') throw new DOMException('read failed', 'UnknownError');
      return get.apply(this, args);
    };
  });
}

const setFailReads = (page: Page, fail: boolean) =>
  page.evaluate((fail) => ((window as unknown as { failReads: boolean }).failReads = fail), fail);

test('continue: a read error keeps both saves and shows its own notice', async ({ page }) => {
  await failableReads(page);
  await openWith(page, { resumeSave: p3Start, phaseStartSave: p3Start });
  await setFailReads(page, true);
  await page.getByRole('button', { name: 'Fortsetzen' }).click();

  await expect(page.getByTestId('save-load-failed')).toBeVisible();
  await expect(page.getByTestId('save-discarded')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Fortsetzen' })).toBeVisible();
  await setFailReads(page, false);
  expect(await readSave(page, 'resumeSave')).toEqual(p3Start);
  expect(await readSave(page, 'phaseStartSave')).toEqual(p3Start);

  await page.getByRole('button', { name: 'Fortsetzen' }).click();
  await expect(page.getByTestId('p3-hud')).toBeVisible();
});

test('restart: a read error keeps both saves and shows its own notice', async ({ page }) => {
  await failableReads(page);
  await openWith(page, { resumeSave: p3Lost, phaseStartSave: p3Start });
  await page.getByRole('button', { name: 'Fortsetzen' }).click();
  await expect(page.getByTestId('defeat-view')).toBeVisible();
  await setFailReads(page, true);
  await page.getByTestId('restart-phase').click();

  await expect(page.getByTestId('save-load-failed')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Fortsetzen' })).toBeVisible();
  await setFailReads(page, false);
  expect(await readSave(page, 'resumeSave')).toEqual(p3Lost);
  expect(await readSave(page, 'phaseStartSave')).toEqual(p3Start);
});

test('a new run deletes both saves', async ({ page }) => {
  await openWith(page, { resumeSave: p3Start, phaseStartSave: p3Start });
  await page.getByRole('button', { name: 'Neuer Durchlauf' }).click();
  await expect(page.getByTestId('p1-hud')).toBeVisible();
  expect(await readSave(page, 'resumeSave')).toBeUndefined();
  expect(await readSave(page, 'phaseStartSave')).toBeUndefined();
});

test('the win (raw chronicle → main menu) deletes both saves', async ({ page }) => {
  expect(p4aWon.state.phase.id === 'p4a' && p4aWon.state.phase.state.outcome).toBe('won');
  await openWith(page, { resumeSave: p4aWon, phaseStartSave: p4aStart });
  await page.getByRole('button', { name: 'Fortsetzen' }).click();
  const chronicle = page.getByTestId('raw-chronicle');
  await expect(chronicle).toBeVisible();
  await chronicle.getByRole('button').last().click();

  await expect(page.getByRole('button', { name: 'Neuer Durchlauf' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Fortsetzen' })).toHaveCount(0);
  expect(await readSave(page, 'resumeSave')).toBeUndefined();
  expect(await readSave(page, 'phaseStartSave')).toBeUndefined();
});
