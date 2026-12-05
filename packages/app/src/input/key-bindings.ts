import { ACTIONS } from './actions';
import type { Action } from './actions';

/** Per action a list of `KeyboardEvent.code` values. The mouse is not bindable. */
export type KeyBindings = Record<Action, string[]>;

/** Defaults from the GDD *Controls and Input*; P for pause is set here (GDD names none). */
export const DEFAULT_KEY_BINDINGS: KeyBindings = {
  thrust: ['KeyW', 'ArrowUp'],
  turnLeft: ['KeyA', 'ArrowLeft'],
  turnRight: ['KeyD', 'ArrowRight'],
  spawnOffspring: ['KeyF'],
  menu: ['Escape'],
  pause: ['KeyP'],
};

export function cloneBindings(bindings: KeyBindings): KeyBindings {
  return Object.fromEntries(ACTIONS.map((a) => [a, [...bindings[a]]])) as KeyBindings;
}

export function isKeyBindings(value: unknown): value is KeyBindings {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  return ACTIONS.every((action) => {
    const codes = record[action];
    return Array.isArray(codes) && codes.every((code) => typeof code === 'string');
  });
}

/** Actions bound to a key code. */
export function actionsForCode(bindings: KeyBindings, code: string): Action[] {
  return ACTIONS.filter((action) => bindings[action].includes(code));
}

/**
 * Binds `code` to slot `index` of `action`; the previous key of that slot stops working. If another
 * action holds `code`, it gets the slot's previous key instead (swap). If the slot was empty and
 * that action would be left without a key, the rebind is refused and the bindings stay unchanged.
 */
export function rebind(
  bindings: KeyBindings,
  action: Action,
  index: number,
  code: string,
): KeyBindings {
  const previous = bindings[action][index];
  const next = cloneBindings(bindings);
  for (const other of ACTIONS) {
    if (other === action || !next[other].includes(code)) continue;
    const swapped = next[other].map((c) => (c === code ? previous : c));
    const codes = swapped.filter((c): c is string => c !== undefined);
    if (codes.length === 0) return bindings;
    next[other] = codes.filter((c, i) => codes.indexOf(c) === i);
  }
  const codes = next[action];
  if (index < codes.length) codes[index] = code;
  else codes.push(code);
  next[action] = codes.filter((c, i) => codes.indexOf(c) === i);
  return next;
}
