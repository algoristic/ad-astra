import type { CommandResult, P1Command } from '../../schemas/commands';
import type { P1State } from '../../schemas/p1-state';
import type { P1Rules } from './rules';

/** Command handlers of phase 1; each checks before it changes anything. */
export function dispatchP1(state: P1State, command: P1Command, rules: P1Rules): CommandResult {
  switch (command.type) {
    case 'p1.setThrust':
      state.input.thrust = command.thrust;
      return { ok: true };
    case 'p1.setTurn':
      state.input.turn = command.turn;
      return { ok: true };
    case 'p1.setSteerTarget':
      state.input.steerTarget = command.target
        ? { x: command.target.x, y: command.target.y }
        : null;
      return { ok: true };
    case 'p1.spawnOffspring':
      return spawnOffspring(state, rules);
  }
}

function spawnOffspring(state: P1State, rules: P1Rules): CommandResult {
  if (state.cell.energy < rules.offspringThreshold) {
    return {
      ok: false,
      reason: 'p1.offspring.notEnoughEnergy',
      params: { threshold: rules.offspringThreshold },
    };
  }
  state.generation += 1;
  state.cell.energy = rules.offspringEnergy;
  return { ok: true };
}
