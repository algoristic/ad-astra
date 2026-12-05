import {
  createRun,
  defaultAppearance,
  dispatch,
  p1ContentSchema,
  partsContentSchema,
  runWorldContentSchema,
  snapshot,
  tick,
} from '@ad-astra/core';
import type { BodyPlan, Command, CommandResult, PartsContent, Run, Species } from '@ad-astra/core';
import { p1Module } from '@ad-astra/core/p1';
import p1StartValues from '@ad-astra/content/p1/p1-start-values.json';
import partsJson from '@ad-astra/content/p1/parts.json';
import runWorldJson from '@ad-astra/content/run-world.json';
import { createRenderSurface } from '@ad-astra/render';
import type { RenderSurface } from '@ad-astra/render';
import { createP1RenderModule } from '@ad-astra/render/p1';
import type { PressAction } from '../../../input/actions';
import { InputController } from '../../../input/input-controller';
import type { KeyBindings } from '../../../input/key-bindings';
import { GameLoop } from '../../loop/game-loop';
import type { LoopStats } from '../../loop/game-loop';

/** HUD values of phase 1, published at most 10 times per second. */
export interface P1Hud {
  energy: number;
  energyMax: number;
  generation: number;
  canSpawnOffspring: boolean;
}

export interface P1SessionOptions {
  readonly seed: number;
  readonly canvas: HTMLCanvasElement;
  readonly width: number;
  readonly height: number;
  readonly bindings: () => KeyBindings;
  readonly onPress: (action: PressAction) => void;
  readonly onHud: (hud: P1Hud) => void;
  readonly onStats: (stats: LoopStats) => void;
  readonly onPlayTime: (ms: number) => void;
}

/**
 * Phase 1, loaded lazily: owns the run, the render module, input and the game loop. Angular only
 * sees throttled values (AD-5).
 */
export class P1Session {
  readonly parts: Readonly<PartsContent>;
  private readonly loop: GameLoop;
  private readonly input: InputController;
  private blocked = false;

  private constructor(
    private readonly run: Run,
    private readonly surface: RenderSurface,
    options: P1SessionOptions,
  ) {
    this.parts = run.parts;
    const view = createP1RenderModule();
    view.mount(surface);
    this.input = new InputController(
      options.bindings,
      {
        dispatch: (command) => void this.dispatch(command),
        screenToWorld: (point) => view.screenToWorld(point),
        onPress: options.onPress,
        isBlocked: () => this.blocked,
      },
      options.canvas,
    );
    this.loop = new GameLoop({
      beforeTicks: () => this.input.update(),
      tick: () => tick(this.run),
      render: (alpha) => {
        view.draw(snapshot(this.run), alpha);
        surface.render();
      },
      playTime: options.onPlayTime,
      publish: (stats) => {
        const p1 = snapshot(this.run).p1;
        options.onHud({
          energy: Math.floor(p1.cell.energy),
          energyMax: p1.energyMax,
          generation: p1.generation,
          canSpawnOffspring: p1.canSpawnOffspring,
        });
        options.onStats(stats);
      },
    });
    this.destroyView = () => view.destroy();
  }

  private readonly destroyView: () => void;

  static async create(options: P1SessionOptions): Promise<P1Session> {
    const p1Content = p1ContentSchema.parse(p1StartValues);
    const run = createRun({
      seed: options.seed,
      runWorld: runWorldContentSchema.parse(runWorldJson),
      parts: partsContentSchema.parse(partsJson),
      startBody: p1Content.startBody,
      phase: { module: p1Module, content: p1Content },
    });
    const surface = await createRenderSurface(options.canvas, options.width, options.height);
    const session = new P1Session(run, surface, options);
    session.input.attach();
    document.addEventListener('visibilitychange', session.onVisibilityChange);
    session.loop.start();
    return session;
  }

  /** Pause, menu, editor: no ticks, and held input counts as released (AD-3). */
  setPaused(paused: boolean): void {
    this.blocked = paused;
    if (paused) this.input.update();
    this.loop.paused = paused;
  }

  dispatch(command: Command): CommandResult {
    return dispatch(this.run, command);
  }

  addPart(partId: string): CommandResult {
    const partType = this.parts.find((part) => part.id === partId)?.partType ?? partId;
    return this.dispatch({
      type: 'editor.addPart',
      partId,
      appearance: defaultAppearance(partType),
    });
  }

  setBodyPlan(bodyPlan: BodyPlan): CommandResult {
    return this.dispatch({ type: 'editor.setBodyPlan', bodyPlan });
  }

  /** A copy of the species for the editor UI. */
  species(): Species {
    return structuredClone(this.run.state.species);
  }

  resize(width: number, height: number): void {
    this.surface.resize(width, height);
  }

  destroy(): void {
    this.loop.stop();
    this.input.detach();
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.destroyView();
    this.surface.destroy();
  }

  private readonly onVisibilityChange = (): void => this.loop.resetClock();
}
