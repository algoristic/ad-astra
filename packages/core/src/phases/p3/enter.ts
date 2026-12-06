import type { Vec2 } from '../../schemas/common';
import type { Faction, P3State, P3Unit } from '../../schemas/p3-state';
import { TAU } from '../../sim/math';
import type { P2P3Carryover } from '../../transitions/p2-p3';
import type { PhaseContext, PhaseEnterInput } from '../phase-module';
import type { P3Rules } from './rules';

/** Start state of phase 3: home settlement, the rival of the run world, warriors (AD-8, AD-9). */
export function enterP3(
  input: PhaseEnterInput<P3Rules, P2P3Carryover>,
  ctx: PhaseContext,
): P3State {
  const { rules, runWorld, carryover } = input;
  const rival = runWorld.rivals[0];
  if (!rival) throw new Error('phase 3 needs a rival in the run world');
  const first = rules.ages[0];
  if (!first) throw new Error('phase 3 needs at least one age');

  const random = ctx.random('p3.spawn');
  const spawn = (faction: Faction, around: Readonly<Vec2>): P3Unit => {
    const angle = random.range(0, TAU);
    const distance = random.range(0, rules.spawnRadius);
    const position = {
      x: around.x + Math.cos(angle) * distance + 0,
      y: around.y + Math.sin(angle) * distance + 0,
    };
    return {
      id: ctx.ids.next(),
      faction,
      position,
      prevPosition: { ...position },
      hitPoints: rules.warrior.hitPoints,
      order: null,
    };
  };

  const home = { id: ctx.ids.next(), position: { ...rules.home }, holdTicks: 0 };
  const settlementId = ctx.ids.next();
  const units = Array.from({ length: rules.playerWarriors }, () => spawn('player', rules.home));
  for (let i = 0; i < rules.rivalDefenders; i += 1) {
    units.push(spawn('rival', rules.rivalSettlement));
  }
  const attackers = Array.from({ length: rules.rivalAttackers }, () =>
    spawn('rival', rules.rivalSettlement),
  );
  units.push(...attackers);

  return {
    map: { ...rules.map },
    elapsedTicks: 0,
    age: first,
    gatherers: carryover.gatherers,
    units,
    home,
    rival: {
      id: settlementId,
      rivalId: rival.id,
      position: { ...rules.rivalSettlement },
      holdTicks: 0,
      takenOver: false,
      attackerIds: attackers.map((unit) => unit.id),
    },
    outcome: 'running',
  };
}
