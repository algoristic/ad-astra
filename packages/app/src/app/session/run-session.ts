import {
  createRun,
  dispatch,
  prepareDeparture,
  restoreRun,
  runWorldContentSchema,
  snapshot,
  tick,
  toSave,
} from '@ad-astra/core';
import type {
  BodyPlan,
  Command,
  CommandResult,
  DepartureChoices,
  DepartureStatus,
  PartsContent,
  PhaseId,
  Run,
  Save,
  Snapshot,
  Species,
} from '@ad-astra/core';
import { defaultAppearance } from '@ad-astra/core';
import runWorldJson from '@ad-astra/content/run-world.json';
import { createRenderSurface } from '@ad-astra/render';
import type { RenderSurface } from '@ad-astra/render';
import type { PressAction } from '../../input/actions';
import { InputController } from '../../input/input-controller';
import type { KeyBindings } from '../../input/key-bindings';
import { GameLoop, speedIn } from '../loop/game-loop';
import type { LoopStats, Speed } from '../loop/game-loop';
import type { PhaseBundle, PhaseHud, PhaseView, PhaseViewHost } from '../phases/phase-bundle';
import { loadPhase, NEXT_PHASE } from '../phases/phase-loader';
import type { LoadablePhase } from '../phases/phase-loader';
import { loadParts } from '../phases/parts-loader';

/** Duration of the departure staging: the camera pulls back without ticks (R3, OKR-4). */
export const DEPARTURE_STAGING_MS = 3000;

export interface PhaseChangeTiming {
  readonly from: PhaseId;
  readonly to: PhaseId;
  /** Real time from the confirming click until the first frame with ticks of the new phase. */
  readonly departToControlMs: number;
}

/** What the departure dialog needs to know; `null` fields mean "no departure from here". */
export interface DepartureInfo {
  readonly from: PhaseId;
  readonly to: PhaseId | null;
  readonly status: DepartureStatus;
  /** The next phase is loaded and handed to the core. */
  readonly prepared: boolean;
  readonly species: Species;
}

/**
 * How a session starts: a new run from a seed, or from a checked save (`resumeSave` or
 * `phaseStartSave`). `clickedAt` marks a "continue" whose duration is measured (OKR-5).
 */
export type RunStart =
  | { readonly kind: 'new'; readonly seed: number }
  | { readonly kind: 'restore'; readonly save: Save; readonly clickedAt?: number };

export interface RunSessionOptions {
  readonly start: RunStart;
  readonly canvas: HTMLCanvasElement;
  readonly width: number;
  readonly height: number;
  readonly bindings: () => KeyBindings;
  readonly onPress: (action: PressAction) => void;
  readonly onHud: (hud: PhaseHud) => void;
  readonly onStats: (stats: LoopStats) => void;
  readonly onPlayTime: (phase: PhaseId, ms: number) => void;
  readonly onStaging: (staging: boolean) => void;
  readonly onPhaseChange: (timing: PhaseChangeTiming) => void;
  /** After each successful departure: the state right after `enter` of the new phase (R10). */
  readonly onPhaseStart: (save: Save) => void;
  /** After a "continue": real time from the click until the first frame with ticks (OKR-5). */
  readonly onResumed: (resumeToControlMs: number) => void;
}

interface Staging {
  started: number | null;
  readonly view: PhaseView;
  readonly frozen: Snapshot;
  readonly from: PhaseId;
  readonly clickedAt: number;
}

/**
 * A run across phases, loaded lazily: owns the run, the render surface, input, and the game
 * loop, and swaps phase bundles at a departure. Angular only sees throttled values (AD-5).
 */
export class RunSession {
  private readonly loop: GameLoop;
  private readonly input: InputController;
  private readonly host: PhaseViewHost;
  private view: PhaseView;
  private next: PhaseBundle | null = null;
  private preloading = false;
  private paused = false;
  private speed: Speed = 1;
  private staging: Staging | null = null;
  private awaitingControl: { from: PhaseId; clickedAt: number } | null = null;
  private awaitingResume: number | null = null;
  private destroyed = false;

  private constructor(
    private readonly run: Run,
    private bundle: PhaseBundle,
    readonly parts: Readonly<PartsContent>,
    private readonly surface: RenderSurface,
    private readonly options: RunSessionOptions,
  ) {
    this.host = {
      snapshot: () => snapshot(this.run),
      dispatch: (command) => this.dispatch(command),
    };
    this.view = bundle.createView(this.host);
    this.view.render.mount(surface);
    this.input = new InputController(
      options.bindings,
      {
        dispatch: (command) => void this.dispatch(command),
        onPress: options.onPress,
        isBlocked: () => this.paused || this.staging !== null,
      },
      options.canvas,
    );
    this.input.setPhase(run.phase.id, this.view.pointer);
    this.loop = new GameLoop({
      beforeTicks: () => this.input.update(),
      tick: () => this.tick(),
      render: (alpha) => this.render(alpha),
      playTime: (ms) => options.onPlayTime(this.run.phase.id, ms),
      publish: (stats) => this.publish(stats),
    });
  }

  static async create(options: RunSessionOptions): Promise<RunSession> {
    const { start } = options;
    const { run, bundle } =
      start.kind === 'new'
        ? await RunSession.newRun(start.seed)
        : await RunSession.restore(start.save);
    const surface = await createRenderSurface(options.canvas, options.width, options.height);
    const session = new RunSession(run, bundle, run.parts, surface, options);
    if (start.kind === 'restore' && start.clickedAt !== undefined) {
      session.awaitingResume = start.clickedAt;
    }
    session.input.attach();
    document.addEventListener('visibilitychange', session.onVisibilityChange);
    session.loop.start();
    return session;
  }

  private static async newRun(seed: number): Promise<{ run: Run; bundle: PhaseBundle }> {
    const bundle = await loadPhase('p1');
    if (bundle.id !== 'p1') throw new Error('a run starts in phase 1');
    const run = createRun({
      seed,
      runWorld: runWorldContentSchema.parse(runWorldJson),
      parts: bundle.parts,
      startBody: bundle.content.startBody,
      phase: { module: bundle.module, content: bundle.content },
    });
    return { run, bundle };
  }

  /** Loads only the saved phase (plus the parts) and builds the run from the save (OKR-5). */
  private static async restore(save: Save): Promise<{ run: Run; bundle: PhaseBundle }> {
    const id = save.state.phase.id;
    const [bundle, loadedParts] = await Promise.all([
      loadPhase(id),
      id === 'p1' ? null : loadParts(),
    ]);
    const parts = bundle.id === 'p1' ? bundle.parts : loadedParts;
    if (!parts) throw new Error(`no parts loaded for ${bundle.id}`);
    switch (bundle.id) {
      case 'p1':
        return { run: restoreRun({ save, parts, phase: bundle }), bundle };
      case 'p2':
        return { run: restoreRun({ save, parts, phase: bundle }), bundle };
      case 'p3':
        return { run: restoreRun({ save, parts, phase: bundle }), bundle };
      case 'p4a':
        return { run: restoreRun({ save, parts, phase: bundle }), bundle };
    }
  }

  phaseId(): PhaseId {
    return this.run.phase.id;
  }

  /** Pause, menu, editor, dialogs: no ticks, and held input counts as released (AD-3). */
  setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) this.input.update();
    this.syncLoop();
  }

  /** A press action of the active phase (e.g. build a ship); `null` if the phase has none. */
  press(action: PressAction): CommandResult | null {
    if (this.staging) return null;
    return this.view.press?.(action) ?? null;
  }

  /** Speed 1×/2×/3×; it only applies in phases with selectable speed (phase 3 and 4a). */
  setSpeed(speed: Speed): void {
    this.speed = speed;
    this.syncLoop();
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

  /** The seed of the run, to match a `phaseStartSave` against it. */
  seed(): number {
    return this.run.state.seed;
  }

  /** A save of the run as it is now, for "save & quit" (R10); UI state is not part of it. */
  save(): Save {
    return toSave(this.run);
  }

  /** A copy of the species for the UI. */
  species(): Species {
    return structuredClone(this.run.state.species);
  }

  departureInfo(): DepartureInfo {
    const from = this.run.phase.id;
    return {
      from,
      to: NEXT_PHASE[from],
      status: snapshot(this.run).departure,
      prepared: this.next !== null,
      species: this.species(),
    };
  }

  /**
   * Confirms the departure (R3): `run.depart` through `dispatch`; on success the old render module
   * pulls back for `DEPARTURE_STAGING_MS` without ticks, then the new phase takes over.
   */
  depart(choices: DepartureChoices, clickedAt: number): CommandResult {
    const from = this.run.phase.id;
    const next = this.next;
    const frozen = structuredClone(snapshot(this.run));
    const result = this.dispatch({ type: 'run.depart', choices });
    if (!result.ok || !next) return result;
    this.options.onPhaseStart(toSave(this.run));
    this.staging = { started: null, view: this.view, frozen, from, clickedAt };
    this.bundle = next;
    this.next = null;
    this.input.setPhase(this.run.phase.id, null);
    this.syncLoop();
    this.options.onStaging(true);
    return result;
  }

  resize(width: number, height: number): void {
    this.surface.resize(width, height);
  }

  destroy(): void {
    this.destroyed = true;
    this.loop.stop();
    this.input.detach();
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.staging?.view.render.destroy();
    this.view.render.destroy();
    this.surface.destroy();
  }

  private syncLoop(): void {
    this.loop.paused = this.paused || this.staging !== null;
    this.loop.speed = speedIn(this.run.phase.id, this.speed);
  }

  private tick(): void {
    tick(this.run);
    if (!this.staging) this.view.afterTick?.();
    if (this.awaitingControl) {
      const { from, clickedAt } = this.awaitingControl;
      this.awaitingControl = null;
      this.options.onPhaseChange({
        from,
        to: this.run.phase.id,
        departToControlMs: performance.now() - clickedAt,
      });
    }
    if (this.awaitingResume !== null) {
      const clickedAt = this.awaitingResume;
      this.awaitingResume = null;
      this.options.onResumed(performance.now() - clickedAt);
    }
  }

  private render(alpha: number): void {
    if (this.staging) this.renderStaging(this.staging);
    else this.view.render.draw(snapshot(this.run), alpha);
    this.surface.render();
  }

  /** Draws the last snapshot of the old phase with the old module while the camera pulls back. */
  private renderStaging(staging: Staging): void {
    const now = performance.now();
    staging.started ??= now;
    const progress = Math.min(1, (now - staging.started) / DEPARTURE_STAGING_MS);
    staging.view.render.pullBack(progress);
    staging.view.render.draw(staging.frozen, 1);
    if (progress < 1) return;

    staging.view.render.destroy();
    this.view = this.bundle.createView(this.host);
    this.view.render.mount(this.surface);
    this.input.setPhase(this.run.phase.id, this.view.pointer);
    this.view.render.draw(snapshot(this.run), 0);
    this.staging = null;
    this.awaitingControl = { from: staging.from, clickedAt: staging.clickedAt };
    this.syncLoop();
    this.options.onStaging(false);
  }

  private publish(stats: LoopStats): void {
    if (!this.staging) {
      const view = snapshot(this.run);
      this.options.onHud(this.bundle.hud(view));
      if (view.departure.ready) this.preloadNext();
    }
    this.options.onStats(stats);
  }

  /** Loads the next phase ahead once its departure is possible for the first time (OKR-4). */
  private preloadNext(): void {
    const from = this.run.phase.id;
    const to: LoadablePhase | null = NEXT_PHASE[from];
    if (!to || this.next || this.preloading) return;
    this.preloading = true;
    loadPhase(to)
      .then((bundle) => {
        if (this.destroyed || this.run.phase.id !== from) return;
        if (bundle.id === 'p2') prepareDeparture(this.run, bundle.module, bundle.content);
        else if (bundle.id === 'p3') prepareDeparture(this.run, bundle.module, bundle.content);
        else if (bundle.id === 'p4a') prepareDeparture(this.run, bundle.module, bundle.content);
        else throw new Error(`${bundle.id} cannot follow ${from}`);
        this.next = bundle;
      })
      .catch((error: unknown) => console.warn(`phase ${to} not loaded`, error))
      .finally(() => (this.preloading = false));
  }

  private readonly onVisibilityChange = (): void => this.loop.resetClock();
}
