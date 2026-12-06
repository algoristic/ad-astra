/** Player actions; keys map to actions, actions map to commands (AD-13). */
export const ACTIONS = [
  'thrust',
  'turnLeft',
  'turnRight',
  'spawnOffspring',
  'depart',
  'buildShip',
  'invade',
  'speed1',
  'speed2',
  'speed3',
  'menu',
  'pause',
] as const;
export type Action = (typeof ACTIONS)[number];

/** Actions that hold a value while the key is down (state-setting commands, AD-3). */
export const HELD_ACTIONS = ['thrust', 'turnLeft', 'turnRight'] as const;

/** Actions that fire once per key press. */
export const PRESS_ACTIONS = [
  'spawnOffspring',
  'depart',
  'buildShip',
  'invade',
  'speed1',
  'speed2',
  'speed3',
  'menu',
  'pause',
] as const;
export type PressAction = (typeof PRESS_ACTIONS)[number];

export function isPressAction(action: Action): action is PressAction {
  return (PRESS_ACTIONS as readonly Action[]).includes(action);
}
