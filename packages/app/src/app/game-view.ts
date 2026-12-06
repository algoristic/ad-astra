import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  isDevMode,
  output,
  signal,
  viewChild,
} from '@angular/core';
import type {
  CommandResult,
  Communication,
  DepartureChoices,
  P4aCombat,
  PhaseId,
  Species,
} from '@ad-astra/core';
import { COMMON_TEXTS, formatText } from '../texts/de/common';
import { DEPARTURE_TEXTS } from '../texts/de/departure';
import { P1_TEXTS } from '../texts/de/p1';
import { P2_TEXTS } from '../texts/de/p2';
import { P3_TEXTS } from '../texts/de/p3';
import { P4A_TEXTS } from '../texts/de/p4a';
import type { Action, PressAction } from '../input/actions';
import { KeyBindingsService } from '../input/key-bindings-service';
import { MeasurementLogService } from '../measurement/measurement-log';
import { AgeUpDialog } from './age-up-dialog';
import { DefeatView } from './defeat-view';
import type { DefeatTexts } from './defeat-view';
import { DepartureDialog } from './departure-dialog';
import { EditorStub } from './editor-stub';
import { FpsOverlay } from './fps-overlay';
import { KeyBindingsView, keyLabel } from './key-bindings-view';
import type { LoopStats, Speed } from './loop/game-loop';
import { PauseMenu } from './pause-menu';
import { RawChronicleView } from './raw-chronicle-view';
import type { PhaseHud } from './phases/phase-bundle';
import type { DepartureInfo, RunSession, RunStart } from './session/run-session';
import { SaveStore } from './storage/save-store';

const MESSAGE_MS = 2500;

/** A restart after a defeat: the run's seed and the lost phase, to match the `phaseStartSave`. */
export interface RestartRequest {
  readonly seed: number;
  readonly phase: PhaseId;
}
const SPEED_ACTIONS: Partial<Record<PressAction, Speed>> = { speed1: 1, speed2: 2, speed3: 3 };
const COMMUNICATIONS: readonly Communication[] = ['acoustic', 'telepathic'];

/** HUD values change only when a value changes (AD-5). */
function sameHud(a: PhaseHud | null, b: PhaseHud | null): boolean {
  return a === b || (a !== null && b !== null && JSON.stringify(a) === JSON.stringify(b));
}

const REASON_TEXTS: readonly Readonly<Record<string, string>>[] = [
  P1_TEXTS.reasons,
  P2_TEXTS.reasons,
  P3_TEXTS.reasons,
  P4A_TEXTS.reasons,
  DEPARTURE_TEXTS.reasons,
  COMMON_TEXTS.reasons,
];

/** Parameters the core returns as ids and the UI shows in German, e.g. `{ age: 'city' }`. */
const PARAM_TEXTS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  age: P3_TEXTS.ages,
};

export function reasonText(result: CommandResult): string {
  if (result.ok) return '';
  const template =
    REASON_TEXTS.map((texts) => texts[result.reason]).find((text) => text !== undefined) ??
    COMMON_TEXTS.unknownReason;
  const params = Object.fromEntries(
    Object.entries(result.params ?? {}).map(([key, value]) => [
      key,
      PARAM_TEXTS[key]?.[String(value)] ?? value,
    ]),
  );
  return formatText(template, params);
}

/** The outcome of an auto-combat from the player's side. */
function combatText(combat: P4aCombat): string {
  const own = combat.attacker === 'player';
  const won = combat.winner === 'player';
  const template = own
    ? won
      ? P4A_TEXTS.combat.won
      : P4A_TEXTS.combat.lost
    : won
      ? P4A_TEXTS.combat.defended
      : P4A_TEXTS.combat.fallen;
  return formatText(template, {
    attackerShips: combat.attackerShips,
    defenderShips: combat.defenderShips,
  });
}

/** Hosts the canvas; the run session runs outside change detection (AD-5). */
@Component({
  selector: 'app-game-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    EditorStub,
    PauseMenu,
    KeyBindingsView,
    FpsOverlay,
    DepartureDialog,
    AgeUpDialog,
    DefeatView,
    RawChronicleView,
  ],
  template: `
    <div class="stage" #stage>
      <canvas #canvas data-testid="game-canvas"></canvas>
      @if (staging()) {
        <!-- The departure staging shows only the camera pull-back. -->
      } @else if (hud(); as h) {
        @switch (h.phase) {
          @case ('p1') {
            <div class="hud" data-testid="p1-hud">
              <div class="phase">{{ p1Texts.phase }}</div>
              <div>{{ generationText(h.generation) }}</div>
              <div class="energy">
                <span>{{ p1Texts.energy }}</span>
                <div
                  class="bar"
                  role="meter"
                  [attr.aria-valuenow]="h.energy"
                  aria-valuemin="0"
                  [attr.aria-valuemax]="h.energyMax"
                >
                  <div class="fill" [style.width.%]="(100 * h.energy) / h.energyMax"></div>
                </div>
                <span>{{ h.energy }}</span>
              </div>
              <button
                type="button"
                class="action"
                data-testid="spawn-offspring"
                [disabled]="!h.canSpawnOffspring"
                (mousedown)="$event.preventDefault()"
                (click)="spawnOffspring()"
              >
                {{ offspringText() }}
              </button>
              <button
                type="button"
                class="action"
                data-testid="depart"
                (mousedown)="$event.preventDefault()"
                (click)="openDeparture()"
              >
                {{ keyText(departureTexts.button, 'depart') }}
              </button>
            </div>
          }
          @case ('p2') {
            <div class="hud" data-testid="p2-hud">
              <div class="phase">{{ p2Texts.phase }}</div>
              <div>{{ groupText(h.groupSize, h.minGroupSize) }}</div>
              @if (h.groupSize < h.minGroupSize) {
                <div class="muted">{{ p2Texts.groupHint }}</div>
              }
              <div class="muted">{{ p2Texts.communication }}</div>
              <div class="row">
                @for (organ of communications; track organ) {
                  <button
                    type="button"
                    class="action"
                    [attr.aria-pressed]="h.communication === organ"
                    [attr.data-testid]="'communication-' + organ"
                    (mousedown)="$event.preventDefault()"
                    (click)="setCommunication(organ)"
                  >
                    {{ p2Texts.communications[organ] }}
                  </button>
                }
              </div>
              <button
                type="button"
                class="action"
                data-testid="depart"
                (mousedown)="$event.preventDefault()"
                (click)="openDeparture()"
              >
                {{ keyText(departureTexts.button, 'depart') }}
              </button>
            </div>
          }
          @case ('p3') {
            <div class="hud" data-testid="p3-hud">
              <div class="phase">{{ p3Texts.phase }}</div>
              <div>{{ ageText(h.age) }}</div>
              <div>{{ gatherersText(h.gatherers) }}</div>
              <div>{{ unitsText(h.playerUnits, h.rivalUnits) }}</div>
              @if (h.rivalTakenOver) {
                <div data-testid="rival-taken-over">{{ p3Texts.rivalTakenOver }}</div>
              }
              <div class="muted">{{ speedText() }}</div>
              <div class="muted">{{ p3Texts.controls }}</div>
              @if (h.nextAge; as nextAge) {
                <button
                  type="button"
                  class="action"
                  data-testid="age-up"
                  [disabled]="h.lost"
                  (mousedown)="$event.preventDefault()"
                  (click)="openAgeUp()"
                >
                  {{ ageUpText(nextAge) }}
                </button>
              }
            </div>
          }
          @case ('p4a') {
            <div class="hud" data-testid="p4a-hud">
              <div class="phase">{{ p4aTexts.phase }}</div>
              <div>{{ materialText(h.material) }}</div>
              <div>{{ shipsText(h.playerShips, h.maxShips, h.antagonistShips) }}</div>
              @if (h.queue > 0) {
                <div>{{ queueText(h.queue, h.buildProgress) }}</div>
              }
              @if (h.lastCombat; as combat) {
                <div data-testid="last-combat">{{ combatText(combat) }}</div>
              }
              <div class="muted">{{ speedText() }}</div>
              <div class="muted">{{ p4aTexts.controls }}</div>
              <div class="row">
                <button
                  type="button"
                  class="action"
                  data-testid="build-ship"
                  [disabled]="!h.canBuild"
                  (mousedown)="$event.preventDefault()"
                  (click)="pressPhase('buildShip')"
                >
                  {{ buildShipText(h.shipCost) }}
                </button>
                <button
                  type="button"
                  class="action"
                  data-testid="invade"
                  [disabled]="!h.canInvade"
                  (mousedown)="$event.preventDefault()"
                  (click)="pressPhase('invade')"
                >
                  {{ keyText(p4aTexts.invade, 'invade') }}
                </button>
              </div>
            </div>
          }
        }
        @if (h.departureReady) {
          <div class="hint" role="status" data-testid="departure-hint">
            {{ keyText(departureTexts.hint, 'depart') }}
          </div>
        }
      } @else {
        <div class="overlay-center">{{ texts.loading }}</div>
      }
      @if (message()) {
        <div class="message" role="status">{{ message() }}</div>
      }
      @if (paused() && !overlayOpen()) {
        <div class="paused">{{ pausedText() }}</div>
      }
      @if (editorOpen() && editorSpecies(); as species) {
        <div class="overlay-center">
          <app-editor-stub
            [species]="species"
            [parts]="session?.parts ?? []"
            [message]="editorMessage()"
            (bodyPlan)="editorCommand(session?.setBodyPlan($event))"
            (addPart)="editorCommand(session?.addPart($event))"
            (done)="closeEditor()"
          />
        </div>
      }
      @if (departure(); as info) {
        <div class="overlay-center">
          <app-departure-dialog
            [info]="info"
            [message]="dialogMessage()"
            (confirm)="confirmDeparture($event)"
            (cancel)="closeDeparture()"
          />
        </div>
      }
      @if (ageUp(); as up) {
        <div class="overlay-center">
          <app-age-up-dialog
            [points]="up.points"
            [age]="up.age"
            [message]="dialogMessage()"
            (confirm)="confirmAgeUp($event)"
            (cancel)="closeAgeUp()"
          />
        </div>
      }
      @if (defeated(); as texts) {
        <div class="overlay-center">
          <app-defeat-view [texts]="texts" (restart)="restartPhase()" (mainMenu)="exit.emit()" />
        </div>
      }
      @if (chronicle(); as species) {
        <div class="overlay-center">
          <app-raw-chronicle-view [species]="species" (mainMenu)="won.emit()" />
        </div>
      }
      @if (menuOpen()) {
        <div class="overlay-center">
          @if (keyBindingsOpen()) {
            <app-key-bindings-view (closed)="keyBindingsOpen.set(false)" />
          } @else {
            <app-pause-menu
              (resume)="setMenu(false)"
              (keyBindings)="keyBindingsOpen.set(true)"
              (saveAndQuit)="saveAndQuit()"
              (mainMenu)="exit.emit()"
            />
          }
        </div>
      }
      @if (showOverlay && stats(); as s) {
        <app-fps-overlay [stats]="s" />
      }
    </div>
  `,
  styles: `
    .stage {
      position: relative;
      width: 100vw;
      height: 100vh;
      overflow: hidden;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
      touch-action: none;
    }
    .hud {
      position: absolute;
      top: 0.75rem;
      left: 0.75rem;
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
      background: rgb(0 0 0 / 45%);
      padding: 0.6rem 0.8rem;
      border-radius: 4px;
      pointer-events: none;
      max-width: 20rem;
    }
    .phase,
    .muted {
      color: var(--muted);
      font-size: 0.85em;
    }
    .row {
      display: flex;
      gap: 0.4rem;
    }
    .energy {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .bar {
      width: 9rem;
      height: 0.5rem;
      background: #333;
      border-radius: 3px;
      overflow: hidden;
    }
    .fill {
      height: 100%;
      background: var(--accent);
    }
    .action {
      pointer-events: auto;
      align-self: flex-start;
      margin-top: 0.2rem;
    }
    .action:disabled {
      opacity: 0.5;
      cursor: default;
      border-color: var(--panel-edge);
    }
    .hint {
      position: absolute;
      top: 0.75rem;
      left: 50%;
      transform: translateX(-50%);
      background: rgb(0 0 0 / 65%);
      border: 1px solid var(--accent);
      padding: 0.5rem 1rem;
      border-radius: 4px;
      pointer-events: none;
    }
    .message {
      position: absolute;
      bottom: 1.5rem;
      left: 50%;
      transform: translateX(-50%);
      background: rgb(0 0 0 / 65%);
      padding: 0.5rem 1rem;
      border-radius: 4px;
    }
    .paused {
      position: absolute;
      top: 40%;
      width: 100%;
      text-align: center;
      font-size: 1.4rem;
      pointer-events: none;
    }
  `,
})
export class GameView {
  /** A new run or a save; each start gets a fresh game view (the app tracks starts by id). */
  readonly start = input.required<RunStart>();
  /** Back to the main menu; the saves stay as they are. */
  readonly exit = output();
  /** The raw chronicle after the win was closed; the app deletes both saves. */
  readonly won = output();
  /** "Restart phase" after a defeat. */
  readonly restart = output<RestartRequest>();

  private readonly keyBindings = inject(KeyBindingsService);
  private readonly measurement = inject(MeasurementLogService);
  private readonly saves = inject(SaveStore);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly stage = viewChild.required<ElementRef<HTMLDivElement>>('stage');

  protected readonly texts = COMMON_TEXTS;
  protected readonly p1Texts = P1_TEXTS;
  protected readonly p2Texts = P2_TEXTS;
  protected readonly p3Texts = P3_TEXTS;
  protected readonly p4aTexts = P4A_TEXTS;
  protected readonly departureTexts = DEPARTURE_TEXTS;
  protected readonly communications = COMMUNICATIONS;
  protected readonly showOverlay =
    isDevMode() || new URLSearchParams(location.search).get('overlay') === '1';

  protected readonly hud = signal<PhaseHud | null>(null, { equal: sameHud });
  protected readonly stats = signal<LoopStats | null>(null);
  protected readonly message = signal('');
  protected readonly paused = signal(false);
  protected readonly menuOpen = signal(false);
  protected readonly keyBindingsOpen = signal(false);
  protected readonly editorOpen = signal(false);
  protected readonly editorSpecies = signal<Species | null>(null);
  protected readonly editorMessage = signal('');
  protected readonly departure = signal<DepartureInfo | null>(null);
  protected readonly ageUp = signal<{ points: number; age: string } | null>(null);
  protected readonly dialogMessage = signal('');
  protected readonly staging = signal(false);
  /** The defeat with its texts (phase 3 or 4a), `null` while the run goes on. */
  protected readonly defeated = signal<DefeatTexts | null>(null);
  /** The species after the MVP win, for the raw chronicle (R12). */
  protected readonly chronicle = signal<Species | null>(null);
  protected readonly speed = signal<Speed>(1);

  protected session: RunSession | null = null;
  private destroyed = false;
  private saving = false;
  private resizeObserver: ResizeObserver | null = null;
  private messageTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => {
      this.destroyed = true;
      this.resizeObserver?.disconnect();
      this.session?.destroy();
      this.session = null;
      if (this.messageTimer !== null) clearTimeout(this.messageTimer);
    });
    afterNextRender(() => void this.startSession());
  }

  private async startSession(): Promise<void> {
    const { RunSession } = await import('./session/run-session');
    if (this.destroyed) return;
    const canvas = this.canvas().nativeElement;
    const stage = this.stage().nativeElement;
    const session = await RunSession.create({
      start: this.start(),
      canvas,
      width: stage.clientWidth,
      height: stage.clientHeight,
      bindings: () => this.keyBindings.bindings(),
      onPress: (action) => this.onPress(action),
      onHud: (hud) => this.onHud(hud),
      onStats: (stats) => {
        if (this.showOverlay) this.stats.set(stats);
      },
      onPlayTime: (phase, ms) => this.measurement.addPlayTime(phase, ms),
      onStaging: (staging) => this.staging.set(staging),
      onPhaseChange: ({ from, to, departToControlMs }) =>
        void this.measurement.recordPhaseChange(from, to, departToControlMs),
      onPhaseStart: (save) =>
        void this.saves
          .writePhaseStart(save)
          .catch((error: unknown) => console.warn('phase start save not written', error)),
      onResumed: (ms) => void this.measurement.recordResume(ms),
    });
    if (this.destroyed) {
      session.destroy();
      return;
    }
    this.session = session;
    this.resizeObserver = new ResizeObserver(() =>
      session.resize(stage.clientWidth, stage.clientHeight),
    );
    this.resizeObserver.observe(stage);
    this.syncPause();
  }

  private onHud(hud: PhaseHud): void {
    this.hud.set(hud);
    if (this.defeated() || this.chronicle()) return;
    if ((hud.phase === 'p3' || hud.phase === 'p4a') && hud.lost) {
      this.closeDialogs();
      this.defeated.set(hud.phase === 'p3' ? P3_TEXTS.defeat : P4A_TEXTS.defeat);
      this.syncPause();
    } else if (hud.phase === 'p4a' && hud.won && this.session) {
      this.closeDialogs();
      this.chronicle.set(this.session.species());
      this.syncPause();
    }
  }

  private closeDialogs(): void {
    this.departure.set(null);
    this.ageUp.set(null);
    this.menuOpen.set(false);
    this.keyBindingsOpen.set(false);
  }

  /** A dialog, the editor, the defeat or the menu is open; the run pauses meanwhile. */
  protected overlayOpen(): boolean {
    return (
      this.menuOpen() ||
      this.editorOpen() ||
      this.departure() !== null ||
      this.ageUp() !== null ||
      this.defeated() !== null ||
      this.chronicle() !== null
    );
  }

  private onPress(action: PressAction): void {
    if (this.keyBindingsOpen() || this.staging()) return;
    switch (action) {
      case 'menu':
        if (this.editorOpen()) this.closeEditor();
        else if (this.departure()) this.closeDeparture();
        else if (this.ageUp()) this.closeAgeUp();
        else if (!this.defeated() && !this.chronicle()) this.setMenu(!this.menuOpen());
        return;
      case 'pause':
        if (this.overlayOpen()) return;
        this.paused.update((paused) => !paused);
        this.syncPause();
        return;
      case 'spawnOffspring':
        if (this.hud()?.phase === 'p1') this.spawnOffspring();
        return;
      case 'depart':
        this.openDeparture();
        return;
      case 'buildShip':
      case 'invade':
        this.pressPhase(action);
        return;
      case 'speed1':
      case 'speed2':
      case 'speed3':
        this.setSpeed(SPEED_ACTIONS[action] ?? 1);
        return;
    }
  }

  private blocked(): boolean {
    return !this.session || this.paused() || this.overlayOpen() || this.staging();
  }

  protected spawnOffspring(): void {
    if (!this.session || this.blocked()) return;
    const result = this.session.dispatch({ type: 'p1.spawnOffspring' });
    if (!result.ok) {
      this.showMessage(reasonText(result));
      return;
    }
    this.editorMessage.set('');
    this.editorSpecies.set(this.session.species());
    this.editorOpen.set(true);
    this.syncPause();
  }

  protected editorCommand(result: CommandResult | undefined): void {
    if (!result || !this.session) return;
    this.editorMessage.set(reasonText(result));
    this.editorSpecies.set(this.session.species());
  }

  protected closeEditor(): void {
    this.editorOpen.set(false);
    this.syncPause();
  }

  /** Opens the departure dialog, or says why the departure is not possible yet (R2, R3). */
  protected openDeparture(): void {
    if (!this.session || this.blocked()) return;
    const info = this.session.departureInfo();
    if (!info.status.ready) {
      this.showMessage(reasonText({ ok: false, ...info.status }));
      return;
    }
    if (!info.prepared) {
      this.showMessage(reasonText({ ok: false, reason: 'run.departure.notPrepared' }));
      return;
    }
    this.dialogMessage.set('');
    this.departure.set(info);
    this.syncPause();
  }

  protected confirmDeparture(choices: DepartureChoices): void {
    if (!this.session) return;
    const result = this.session.depart(choices, performance.now());
    if (!result.ok) {
      this.dialogMessage.set(reasonText(result));
      return;
    }
    this.departure.set(null);
    this.speed.set(1);
    this.session.setSpeed(1);
    this.syncPause();
  }

  protected closeDeparture(): void {
    this.departure.set(null);
    this.syncPause();
  }

  /** A press action of the active phase, from a key or a HUD button. */
  protected pressPhase(action: PressAction): void {
    if (!this.session || this.blocked()) return;
    const result = this.session.press(action);
    if (result && !result.ok) this.showMessage(reasonText(result));
  }

  protected setCommunication(communication: Communication): void {
    if (!this.session || this.blocked()) return;
    const result = this.session.dispatch({ type: 'p2.setCommunication', communication });
    if (!result.ok) this.showMessage(reasonText(result));
  }

  protected openAgeUp(): void {
    const hud = this.hud();
    if (!this.session || this.blocked() || hud?.phase !== 'p3' || !hud.nextAge) return;
    this.dialogMessage.set('');
    this.ageUp.set({ points: hud.ageUpPoints, age: hud.nextAge });
    this.syncPause();
  }

  protected confirmAgeUp(values: { military: number; economy: number }): void {
    if (!this.session) return;
    const result = this.session.dispatch({ type: 'p3.ageUp', values });
    if (!result.ok) {
      this.dialogMessage.set(reasonText(result));
      return;
    }
    this.closeAgeUp();
  }

  protected closeAgeUp(): void {
    this.ageUp.set(null);
    this.syncPause();
  }

  private setSpeed(speed: Speed): void {
    const phase = this.hud()?.phase;
    if (phase !== 'p3' && phase !== 'p4a') return;
    this.speed.set(speed);
    this.session?.setSpeed(speed);
  }

  /** "Save & quit" (R10): replaces the `resumeSave`; on a write error the game stays open. */
  protected async saveAndQuit(): Promise<void> {
    const session = this.session;
    if (!session || this.saving) return;
    this.saving = true;
    try {
      await this.saves.writeResume(session.save());
    } catch (error) {
      console.warn('resume save not written', error);
      this.showMessage(COMMON_TEXTS.pauseMenu.saveFailed);
      return;
    } finally {
      this.saving = false;
    }
    this.exit.emit();
  }

  /** "Restart phase" after a defeat; the app checks the `phaseStartSave` against seed and phase. */
  protected restartPhase(): void {
    const session = this.session;
    if (!session) return;
    this.restart.emit({ seed: session.seed(), phase: session.phaseId() });
  }

  protected setMenu(open: boolean): void {
    this.menuOpen.set(open);
    if (!open) this.keyBindingsOpen.set(false);
    this.syncPause();
  }

  protected generationText(generation: number): string {
    return formatText(P1_TEXTS.generation, { generation });
  }

  protected groupText(size: number, required: number): string {
    return formatText(P2_TEXTS.group, { size, required });
  }

  protected ageText(age: string): string {
    return formatText(P3_TEXTS.age, { age: P3_TEXTS.ages[age] ?? age });
  }

  protected ageUpText(age: string): string {
    return formatText(P3_TEXTS.ageUp, { age: P3_TEXTS.ages[age] ?? age });
  }

  protected gatherersText(count: number): string {
    return formatText(P3_TEXTS.gatherers, { count });
  }

  protected unitsText(player: number, rival: number): string {
    return formatText(P3_TEXTS.units, { player, rival });
  }

  protected materialText(material: number): string {
    return formatText(P4A_TEXTS.material, { material });
  }

  protected shipsText(player: number, max: number, antagonist: number): string {
    return formatText(P4A_TEXTS.ships, { player, max, antagonist });
  }

  protected queueText(queue: number, progress: number): string {
    return formatText(P4A_TEXTS.queue, { queue, progress });
  }

  protected buildShipText(cost: number): string {
    return formatText(this.keyText(P4A_TEXTS.buildShip, 'buildShip'), { cost });
  }

  protected combatText(combat: P4aCombat): string {
    return combatText(combat);
  }

  protected speedText(): string {
    const keys = (['speed1', 'speed2', 'speed3'] as const)
      .map((action) => {
        const key = this.keyBindings.bindings()[action][0];
        return key ? keyLabel(key) : '–';
      })
      .join('/');
    return formatText(P3_TEXTS.speed, { speed: this.speed(), keys });
  }

  protected offspringText(): string {
    return this.keyText(P1_TEXTS.spawnOffspring, 'spawnOffspring');
  }

  /** A text with the first key bound to `action` as `{key}`. */
  protected keyText(template: string, action: Action): string {
    const key = this.keyBindings.bindings()[action][0];
    return formatText(template, { key: key ? keyLabel(key) : '–' });
  }

  protected pausedText(): string {
    return this.keyText(COMMON_TEXTS.paused, 'pause');
  }

  private syncPause(): void {
    this.session?.setPaused(this.paused() || this.overlayOpen());
  }

  private showMessage(text: string): void {
    this.message.set(text);
    if (this.messageTimer !== null) clearTimeout(this.messageTimer);
    this.messageTimer = setTimeout(() => this.message.set(''), MESSAGE_MS);
  }
}
