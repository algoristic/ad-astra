import type { Vec2 } from '../../schemas/common';
import type { P4aContent } from '../../schemas/content/p4a-content';
import { SECONDS_PER_TICK, TICKS_PER_SECOND } from '../../sim/ticks';

/** Phase 4a content converted once into per-tick values (AD-11). Distances in world units. */
export interface P4aRules {
  readonly worlds: { readonly home: Readonly<Vec2>; readonly antagonistHome: Readonly<Vec2> };
  readonly startMaterial: number;
  readonly materialPerTick: number;
  readonly ship: {
    readonly cost: number;
    readonly buildTicks: number;
    readonly combatPower: number;
  };
  readonly maxShips: number;
  readonly fleetSpeedPerTick: number;
  readonly supplyRangeTicks: number;
  readonly supplyFactorFar: number;
  readonly randomFactor: { readonly min: number; readonly max: number };
  readonly lossShare: number;
  readonly antagonist: {
    readonly startShips: number;
    readonly defenders: number;
    readonly attackMinShips: number;
    readonly attackRatio: number;
  };
}

const toTicks = (seconds: number) => Math.round(seconds * TICKS_PER_SECOND);

export function createP4aRules(content: Readonly<P4aContent>): P4aRules {
  return {
    worlds: {
      home: { ...content.worlds.home },
      antagonistHome: { ...content.worlds.antagonistHome },
    },
    startMaterial: content.material.start,
    materialPerTick: content.material.perSecond * SECONDS_PER_TICK,
    ship: {
      cost: content.ship.cost,
      buildTicks: Math.max(1, toTicks(content.ship.buildSeconds)),
      combatPower: content.ship.combatPower,
    },
    maxShips: content.fleet.maxShips,
    fleetSpeedPerTick: content.fleet.speed * SECONDS_PER_TICK,
    supplyRangeTicks: toTicks(content.supply.rangeSeconds),
    supplyFactorFar: content.supply.farFactor,
    randomFactor: { ...content.combat.randomFactor },
    lossShare: content.combat.lossShare,
    antagonist: { ...content.antagonist },
  };
}

/** Travel time between two points in ticks, at least one tick. */
export function travelTicks(rules: P4aRules, from: Readonly<Vec2>, to: Readonly<Vec2>): number {
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  return Math.max(1, Math.round(distance / rules.fleetSpeedPerTick));
}
