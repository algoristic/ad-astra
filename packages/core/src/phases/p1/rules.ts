import type { P1Content } from '../../schemas/content/p1-content';
import type { CurrentClass } from '../../schemas/p1-state';
import { SECONDS_PER_TICK } from '../../sim/ticks';

interface Range {
  readonly min: number;
  readonly max: number;
}

/** Phase 1 content converted once into per-tick values (AD-11). */
export interface P1Rules {
  readonly map: {
    readonly width: number;
    readonly height: number;
    readonly zoneColumns: number;
    readonly zoneRows: number;
  };
  /** Velocity gain per tick at full thrust, in world units per tick per tick. */
  readonly thrustPerTick: number;
  /** Velocity factor per tick, `exp(-drag·dt)`. */
  readonly dragFactor: number;
  readonly maxSpeedPerTick: number;
  readonly turnRatePerTick: number;
  /** Share by which the turn speed approaches its target per tick (time constant `turnInertia`). */
  readonly turnBlend: number;
  /**
   * `turnInertia` in ticks. Times the turn speed per tick it gives `angularVelocity·turnInertia`
   * in radians, the damping term of the mouse steering.
   */
  readonly turnDampingTicks: number;
  readonly currentPerTick: Readonly<Record<CurrentClass, Range>>;
  readonly foodCount: number;
  readonly foodEnergy: number;
  readonly eatRadiusSquared: number;
  readonly energyMax: number;
  readonly energyStart: number;
  readonly basalPerTick: number;
  readonly thrustEnergyPerTick: number;
  readonly offspringThreshold: number;
  readonly offspringEnergy: number;
  readonly departure: {
    readonly minComplexity: number;
    readonly basePoints: { readonly ascensionPath: number };
  };
}

const perTick = (range: Range): Range => ({
  min: range.min * SECONDS_PER_TICK,
  max: range.max * SECONDS_PER_TICK,
});

export function createP1Rules(content: Readonly<P1Content>): P1Rules {
  const dt = SECONDS_PER_TICK;
  return {
    map: { ...content.map },
    thrustPerTick: content.movement.thrust * dt * dt,
    dragFactor: Math.exp(-content.movement.drag * dt),
    maxSpeedPerTick: content.movement.maxSpeed * dt,
    turnRatePerTick: content.movement.turnRate * dt,
    turnBlend: 1 - Math.exp(-dt / content.movement.turnInertia),
    turnDampingTicks: content.movement.turnInertia / dt,
    currentPerTick: {
      calm: perTick(content.current.calm),
      medium: perTick(content.current.medium),
      strong: perTick(content.current.strong),
    },
    foodCount: content.food.count,
    foodEnergy: content.food.energy,
    eatRadiusSquared: content.food.eatRadius * content.food.eatRadius,
    energyMax: content.energy.max,
    energyStart: content.energy.start,
    basalPerTick: content.energy.basalPerSecond * dt,
    thrustEnergyPerTick: content.energy.thrustPerSecond * dt,
    offspringThreshold: content.offspring.energyThreshold,
    offspringEnergy: content.offspring.offspringEnergy,
    departure: {
      minComplexity: content.departure.minComplexity,
      basePoints: { ...content.departure.basePoints },
    },
  };
}
