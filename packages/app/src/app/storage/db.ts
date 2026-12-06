import { openDB } from 'idb';
import type { DBSchema, IDBPDatabase } from 'idb';
import type { Save } from '@ad-astra/core';
import type { KeyBindings } from '../../input/key-bindings';
import type { MeasurementLog } from '../../measurement/measurement-log';

/** Database `ad-astra` (AD-6): one per origin, shared by all GitHub Pages sites of an account. */
export interface AdAstraDb extends DBSchema {
  keyBindings: { key: string; value: KeyBindings };
  measurement: { key: string; value: MeasurementLog };
  /**
   * `resumeSave` and `phaseStartSave` (AD-6). Values are read as `unknown` and checked with
   * `parseSave`; whatever was stored may be from another format version.
   */
  saves: { key: SaveKey; value: Save };
}

/** The two saves of a run, one key each (R10). */
export type SaveKey = 'resumeSave' | 'phaseStartSave';

export const DB_NAME = 'ad-astra';
export const DB_VERSION = 2;

let connection: Promise<IDBPDatabase<AdAstraDb>> | null = null;

export function openAdAstraDb(): Promise<IDBPDatabase<AdAstraDb>> {
  connection ??= openDB<AdAstraDb>(DB_NAME, DB_VERSION, {
    // Each version only adds its own stores, so key bindings and measurement log survive (AD-6).
    upgrade(db, oldVersion) {
      if (oldVersion < 1) {
        db.createObjectStore('keyBindings');
        db.createObjectStore('measurement');
      }
      if (oldVersion < 2) db.createObjectStore('saves');
    },
  });
  return connection;
}
