import { ACTIONS } from './actions';
import type { Action } from './actions';

/** Per action a list of `KeyboardEvent.code` values. The mouse is not bindable. */
export type KeyBindings = Record<Action, string[]>;

/**
 * Defaults from the GDD *Controls and Input*: Space pauses, 1/2/3 switch the speed in phase 3 and
 * 4a. P for pause, B for departure, N for a ship and I for the invasion are set here (the GDD
 * names none).
 */
export const DEFAULT_KEY_BINDINGS: KeyBindings = {
  thrust: ['KeyW', 'ArrowUp'],
  turnLeft: ['KeyA', 'ArrowLeft'],
  turnRight: ['KeyD', 'ArrowRight'],
  spawnOffspring: ['KeyF'],
  depart: ['KeyB'],
  buildShip: ['KeyN'],
  invade: ['KeyI'],
  speed1: ['Digit1'],
  speed2: ['Digit2'],
  speed3: ['Digit3'],
  menu: ['Escape'],
  pause: ['KeyP', 'Space'],
};

export function cloneBindings(bindings: KeyBindings): KeyBindings {
  return Object.fromEntries(ACTIONS.map((a) => [a, [...bindings[a]]])) as KeyBindings;
}

const isCodeList = (codes: unknown): codes is string[] =>
  Array.isArray(codes) && codes.every((code) => typeof code === 'string');

/**
 * Bindings from storage: every stored action keeps its own keys; an action the stored table does
 * not know yet (e.g. a table from an older version) gets its default keys, except keys another
 * action already holds. Returns `null` if the stored value is no binding table at all.
 */
export function mergeStoredBindings(stored: unknown): KeyBindings | null {
  if (typeof stored !== 'object' || stored === null) return null;
  const record = stored as Record<string, unknown>;
  const known = ACTIONS.filter((action) => isCodeList(record[action]));
  if (known.length === 0) return null;
  const next = {} as KeyBindings;
  for (const action of known) next[action] = [...(record[action] as string[])];
  const taken = new Set(known.flatMap((action) => next[action]));
  for (const action of ACTIONS) {
    if (known.includes(action)) continue;
    next[action] = DEFAULT_KEY_BINDINGS[action].filter((code) => !taken.has(code));
    for (const code of next[action]) taken.add(code);
  }
  return next;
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
