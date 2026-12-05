import { openDB } from 'idb';
import type { DBSchema, IDBPDatabase } from 'idb';
import type { KeyBindings } from '../../input/key-bindings';
import type { MeasurementLog } from '../../measurement/measurement-log';

/** Database `ad-astra` (AD-6): one per origin, shared by all GitHub Pages sites of an account. */
export interface AdAstraDb extends DBSchema {
  keyBindings: { key: string; value: KeyBindings };
  measurement: { key: string; value: MeasurementLog };
}

export const DB_NAME = 'ad-astra';
export const DB_VERSION = 1;

let connection: Promise<IDBPDatabase<AdAstraDb>> | null = null;

export function openAdAstraDb(): Promise<IDBPDatabase<AdAstraDb>> {
  connection ??= openDB<AdAstraDb>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      db.createObjectStore('keyBindings');
      db.createObjectStore('measurement');
    },
  });
  return connection;
}
