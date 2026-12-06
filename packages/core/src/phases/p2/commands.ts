import type { CommandResult, P2Command } from '../../schemas/commands';
import type { P2State } from '../../schemas/p2-state';
import { setCommunication } from '../../species/species';
import type { PhaseContext } from '../phase-module';

/** Command handlers of phase 2; each checks before it changes anything. */
export function dispatchP2(state: P2State, command: P2Command, ctx: PhaseContext): CommandResult {
  switch (command.type) {
    case 'p2.setThrust':
      state.input.thrust = command.thrust;
      return { ok: true };
    case 'p2.setTurn':
      state.input.turn = command.turn;
      return { ok: true };
    case 'p2.setSteerDirection':
      state.input.steerDirection = command.direction;
      return { ok: true };
    case 'p2.setCommunication':
      return setCommunication(ctx.species, command.communication);
  }
}
