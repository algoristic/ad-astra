import { Injectable, signal } from '@angular/core';
import { openAdAstraDb } from '../app/storage/db';
import type { Action } from './actions';
import { cloneBindings, DEFAULT_KEY_BINDINGS, mergeStoredBindings, rebind } from './key-bindings';
import type { KeyBindings } from './key-bindings';

const STORAGE_KEY = 'current';

/** Freely changeable key binding table, stored in IndexedDB beside the saves (AD-6, AD-13). */
@Injectable({ providedIn: 'root' })
export class KeyBindingsService {
  readonly bindings = signal<KeyBindings>(cloneBindings(DEFAULT_KEY_BINDINGS));

  async load(): Promise<void> {
    try {
      const stored: unknown = await (await openAdAstraDb()).get('keyBindings', STORAGE_KEY);
      const bindings = mergeStoredBindings(stored);
      if (bindings) this.bindings.set(bindings);
    } catch (error) {
      console.warn('key bindings not loaded', error);
    }
  }

  async rebind(action: Action, index: number, code: string): Promise<void> {
    await this.save(rebind(this.bindings(), action, index, code));
  }

  async reset(): Promise<void> {
    await this.save(cloneBindings(DEFAULT_KEY_BINDINGS));
  }

  private async save(bindings: KeyBindings): Promise<void> {
    this.bindings.set(bindings);
    try {
      await (await openAdAstraDb()).put('keyBindings', cloneBindings(bindings), STORAGE_KEY);
    } catch (error) {
      console.warn('key bindings not saved', error);
    }
  }
}
