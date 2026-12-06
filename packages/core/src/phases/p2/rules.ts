import type { P2Content } from '../../schemas/content/p2-content';
import { SECONDS_PER_TICK } from '../../sim/ticks';

/** Phase 2 content converted once into per-tick values (AD-11). */
export interface P2Rules {
  readonly map: { readonly width: number; readonly height: number };
  readonly speedPerTick: number;
  readonly turnRatePerTick: number;
  readonly wildlifeCount: number;
  readonly joinRadiusSquared: number;
  readonly followDistance: number;
  readonly departure: {
    readonly minGroupSize: number;
    readonly basePoints: { readonly ascensionPath: number; readonly values: number };
  };
}

export function createP2Rules(content: Readonly<P2Content>): P2Rules {
  return {
    map: { ...content.map },
    speedPerTick: content.movement.speed * SECONDS_PER_TICK,
    turnRatePerTick: content.movement.turnRate * SECONDS_PER_TICK,
    wildlifeCount: content.wildlife.count,
    joinRadiusSquared: content.group.joinRadius * content.group.joinRadius,
    followDistance: content.group.followDistance,
    departure: {
      minGroupSize: content.departure.minGroupSize,
      basePoints: { ...content.departure.basePoints },
    },
  };
}
