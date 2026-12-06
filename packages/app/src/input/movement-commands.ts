import type { Command, PhaseId } from '@ad-astra/core';

/** Phases that share the swimming and walking controls: keys and mouse steer the player. */
export const MOVEMENT_PHASES = ['p1', 'p2'] as const;
export type MovementPhase = (typeof MOVEMENT_PHASES)[number];

export function isMovementPhase(phase: PhaseId): phase is MovementPhase {
  return (MOVEMENT_PHASES as readonly PhaseId[]).includes(phase);
}

/** `<phase>.setThrust` of the active movement phase. */
export function setThrust(phase: MovementPhase, thrust: number): Command {
  return phase === 'p1' ? { type: 'p1.setThrust', thrust } : { type: 'p2.setThrust', thrust };
}

/** `<phase>.setTurn` of the active movement phase. */
export function setTurn(phase: MovementPhase, turn: number): Command {
  return phase === 'p1' ? { type: 'p1.setTurn', turn } : { type: 'p2.setTurn', turn };
}

/** `<phase>.setSteerDirection` of the active movement phase. */
export function setSteerDirection(phase: MovementPhase, direction: number | null): Command {
  return phase === 'p1'
    ? { type: 'p1.setSteerDirection', direction }
    : { type: 'p2.setSteerDirection', direction };
}
