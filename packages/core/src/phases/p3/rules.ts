import type { Vec2 } from '../../schemas/common';
import type { P3Content } from '../../schemas/content/p3-content';
import type { Age } from '../../schemas/p3-state';
import { SECONDS_PER_TICK, TICKS_PER_SECOND } from '../../sim/ticks';

/** Phase 3 content converted once into per-tick values (AD-11). Distances in tiles. */
export interface P3Rules {
  readonly map: { readonly width: number; readonly height: number };
  readonly warrior: {
    readonly speedPerTick: number;
    readonly hitPoints: number;
    readonly damagePerTick: number;
    readonly rangeSquared: number;
    readonly engageRangeSquared: number;
  };
  readonly home: Readonly<Vec2>;
  readonly rivalSettlement: Readonly<Vec2>;
  readonly spawnRadius: number;
  readonly playerWarriors: number;
  readonly rivalDefenders: number;
  readonly rivalAttackers: number;
  readonly attackAfterTicks: number;
  readonly takeoverRadiusSquared: number;
  readonly holdTicks: number;
  readonly ageUpPoints: number;
  readonly ages: readonly Age[];
  readonly departure: {
    readonly basePoints: { readonly ascensionPath: number; readonly values: number };
  };
}

const toTicks = (seconds: number) => Math.round(seconds * TICKS_PER_SECOND);
const squared = (value: number) => value * value;

export function createP3Rules(content: Readonly<P3Content>): P3Rules {
  const { warrior } = content;
  return {
    map: { ...content.map },
    warrior: {
      speedPerTick: warrior.speed * SECONDS_PER_TICK,
      hitPoints: warrior.hitPoints,
      damagePerTick: warrior.damagePerSecond * SECONDS_PER_TICK,
      rangeSquared: squared(warrior.range),
      engageRangeSquared: squared(warrior.engageRange),
    },
    home: { ...content.settlements.home },
    rivalSettlement: { ...content.settlements.rival },
    spawnRadius: content.settlements.spawnRadius,
    playerWarriors: content.player.warriors,
    rivalDefenders: content.rival.defenders,
    rivalAttackers: content.rival.attackers,
    attackAfterTicks: toTicks(content.rival.attackAfterSeconds),
    takeoverRadiusSquared: squared(content.takeover.radius),
    holdTicks: toTicks(content.takeover.holdSeconds),
    ageUpPoints: content.ageUp.points,
    ages: [...content.ageUp.ages],
    departure: { basePoints: { ...content.departure.basePoints } },
  };
}
