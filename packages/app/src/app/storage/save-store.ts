import { Injectable } from '@angular/core';
import type { Save } from '@ad-astra/core';
import { openAdAstraDb } from './db';
import type { SaveKey } from './db';

/**
 * The two saves of a run in the store `saves` (AD-6, R10): `resumeSave` from "save & quit" and
 * `phaseStartSave` from each departure. Reads return the raw stored value; the caller checks it
 * with `parseSave`. Key bindings and measurement log live in their own stores and are never
 * touched here.
 */
@Injectable({ providedIn: 'root' })
export class SaveStore {
  readResume(): Promise<unknown> {
    return this.read('resumeSave');
  }

  writeResume(save: Save): Promise<void> {
    return this.write('resumeSave', save);
  }

  readPhaseStart(): Promise<unknown> {
    return this.read('phaseStartSave');
  }

  writePhaseStart(save: Save): Promise<void> {
    return this.write('phaseStartSave', save);
  }

  /** Whether a `resumeSave` exists; it is not checked here (that happens on "continue"). */
  async hasResume(): Promise<boolean> {
    try {
      return (await (await openAdAstraDb()).count('saves', 'resumeSave')) > 0;
    } catch (error) {
      console.warn('saves not readable', error);
      return false;
    }
  }

  /** Deletes both saves: a new run, the win, or a save that does not fit. */
  async clear(): Promise<void> {
    try {
      await (await openAdAstraDb()).clear('saves');
    } catch (error) {
      console.warn('saves not cleared', error);
    }
  }

  private async read(key: SaveKey): Promise<unknown> {
    return (await openAdAstraDb()).get('saves', key);
  }

  private async write(key: SaveKey, save: Save): Promise<void> {
    await (await openAdAstraDb()).put('saves', save, key);
  }
}
