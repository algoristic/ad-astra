import type {
  Age,
  Command,
  CommandResult,
  Communication,
  P1Content,
  P2Content,
  P3Content,
  P4aCombat,
  P4aContent,
  PartsContent,
  Snapshot,
} from '@ad-astra/core';
import type { P1Module } from '@ad-astra/core/p1';
import type { P2Module } from '@ad-astra/core/p2';
import type { P3Module } from '@ad-astra/core/p3';
import type { P4aModule } from '@ad-astra/core/p4a';
import type { RenderModule } from '@ad-astra/render';
import type { PressAction } from '../../input/actions';
import type { PointerHandler } from '../../input/input-controller';

/** What the view of a phase may use from the session. */
export interface PhaseViewHost {
  /** A fresh snapshot of the run, valid until the next tick (AD-7). */
  snapshot(): Snapshot;
  dispatch(command: Command): CommandResult;
}

/** Render module of a phase plus its own pointer input (`null`: the shared movement controls). */
export interface PhaseView {
  readonly render: RenderModule<Snapshot>;
  readonly pointer: PointerHandler | null;
  /**
   * Called after every tick, between two ticks: orders the player gave in advance (e.g. invade on
   * arrival) go out as commands here, so they are logged like any other (AD-3).
   */
  afterTick?(): void;
  /** Press actions of the phase (e.g. build a ship); `null`: the phase has no such action. */
  press?(action: PressAction): CommandResult | null;
}

/** HUD values, published at most 10 times per second (AD-5). */
export interface P1Hud {
  readonly phase: 'p1';
  readonly energy: number;
  readonly energyMax: number;
  readonly generation: number;
  readonly canSpawnOffspring: boolean;
  readonly departureReady: boolean;
}

export interface P2Hud {
  readonly phase: 'p2';
  readonly groupSize: number;
  readonly minGroupSize: number;
  readonly communication: Communication | null;
  readonly departureReady: boolean;
}

export interface P3Hud {
  readonly phase: 'p3';
  readonly age: Age;
  readonly nextAge: Age | null;
  readonly ageUpPoints: number;
  readonly gatherers: number;
  readonly playerUnits: number;
  readonly rivalUnits: number;
  readonly rivalTakenOver: boolean;
  readonly lost: boolean;
  readonly departureReady: boolean;
}

export interface P4aHud {
  readonly phase: 'p4a';
  readonly material: number;
  readonly shipCost: number;
  readonly queue: number;
  /** Build progress of the ship in work in percent. */
  readonly buildProgress: number;
  readonly playerShips: number;
  readonly maxShips: number;
  readonly antagonistShips: number;
  readonly canBuild: boolean;
  /** An own fleet stands at a foreign world and may invade. */
  readonly canInvade: boolean;
  readonly lastCombat: P4aCombat | null;
  readonly won: boolean;
  readonly lost: boolean;
  readonly departureReady: boolean;
}

export type PhaseHud = P1Hud | P2Hud | P3Hud | P4aHud;

interface BundleBase {
  createView(host: PhaseViewHost): PhaseView;
  hud(view: Snapshot): PhaseHud;
}

/**
 * Everything of a phase that the app loads lazily as one chunk: core module, validated content,
 * render module and HUD values (OKR-3, OKR-4).
 */
export type PhaseBundle =
  | (BundleBase & {
      readonly id: 'p1';
      readonly module: P1Module;
      readonly content: P1Content;
      readonly parts: PartsContent;
    })
  | (BundleBase & { readonly id: 'p2'; readonly module: P2Module; readonly content: P2Content })
  | (BundleBase & { readonly id: 'p3'; readonly module: P3Module; readonly content: P3Content })
  | (BundleBase & {
      readonly id: 'p4a';
      readonly module: P4aModule;
      readonly content: P4aContent;
    });
