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
import type { CommandResult, Species } from '@ad-astra/core';
import { COMMON_TEXTS, formatText } from '../texts/de/common';
import { P1_TEXTS } from '../texts/de/p1';
import { EditorStub } from './editor-stub';
import { FpsOverlay } from './fps-overlay';
import type { PressAction } from '../input/actions';
import { KeyBindingsService } from '../input/key-bindings-service';
import { KeyBindingsView, keyLabel } from './key-bindings-view';
import type { LoopStats } from './loop/game-loop';
import { MeasurementLogService } from '../measurement/measurement-log';
import { PauseMenu } from './pause-menu';
import type { P1Hud, P1Session } from './phases/p1/p1-session';

const MESSAGE_MS = 2500;

function sameHud(a: P1Hud | null, b: P1Hud | null): boolean {
  return (
    a === b ||
    (a !== null &&
      b !== null &&
      a.energy === b.energy &&
      a.energyMax === b.energyMax &&
      a.generation === b.generation &&
      a.canSpawnOffspring === b.canSpawnOffspring)
  );
}

export function reasonText(result: CommandResult): string {
  if (result.ok) return '';
  const template =
    P1_TEXTS.reasons[result.reason] ??
    COMMON_TEXTS.reasons[result.reason] ??
    COMMON_TEXTS.unknownReason;
  return formatText(template, result.params);
}

/** Hosts the canvas; the phase session runs outside change detection (AD-5). */
@Component({
  selector: 'app-game-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EditorStub, PauseMenu, KeyBindingsView, FpsOverlay],
  template: `
    <div class="stage" #stage>
      <canvas #canvas data-testid="game-canvas"></canvas>
      @if (hud(); as h) {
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
            class="offspring"
            data-testid="spawn-offspring"
            [disabled]="!h.canSpawnOffspring"
            (mousedown)="$event.preventDefault()"
            (click)="spawnOffspring()"
          >
            {{ offspringText() }}
          </button>
        </div>
      } @else {
        <div class="overlay-center">{{ texts.loading }}</div>
      }
      @if (message()) {
        <div class="message" role="status">{{ message() }}</div>
      }
      @if (paused() && !menuOpen() && !editorOpen()) {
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
      @if (menuOpen()) {
        <div class="overlay-center">
          @if (keyBindingsOpen()) {
            <app-key-bindings-view (closed)="keyBindingsOpen.set(false)" />
          } @else {
            <app-pause-menu
              (resume)="setMenu(false)"
              (keyBindings)="keyBindingsOpen.set(true)"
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
    }
    .phase {
      color: var(--muted);
      font-size: 0.85em;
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
    .offspring {
      pointer-events: auto;
      align-self: flex-start;
      margin-top: 0.2rem;
    }
    .offspring:disabled {
      opacity: 0.5;
      cursor: default;
      border-color: var(--panel-edge);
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
  readonly seed = input.required<number>();
  readonly exit = output();

  private readonly keyBindings = inject(KeyBindingsService);
  private readonly measurement = inject(MeasurementLogService);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly stage = viewChild.required<ElementRef<HTMLDivElement>>('stage');

  protected readonly texts = COMMON_TEXTS;
  protected readonly p1Texts = P1_TEXTS;
  protected readonly showOverlay =
    isDevMode() || new URLSearchParams(location.search).get('overlay') === '1';

  protected readonly hud = signal<P1Hud | null>(null, { equal: sameHud });
  protected readonly stats = signal<LoopStats | null>(null);
  protected readonly message = signal('');
  protected readonly paused = signal(false);
  protected readonly menuOpen = signal(false);
  protected readonly keyBindingsOpen = signal(false);
  protected readonly editorOpen = signal(false);
  protected readonly editorSpecies = signal<Species | null>(null);
  protected readonly editorMessage = signal('');

  protected session: P1Session | null = null;
  private destroyed = false;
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
    const { P1Session } = await import('./phases/p1/p1-session');
    if (this.destroyed) return;
    const canvas = this.canvas().nativeElement;
    const stage = this.stage().nativeElement;
    const session = await P1Session.create({
      seed: this.seed(),
      canvas,
      width: stage.clientWidth,
      height: stage.clientHeight,
      bindings: () => this.keyBindings.bindings(),
      onPress: (action) => this.onPress(action),
      onHud: (hud) => this.hud.set(hud),
      onStats: (stats) => {
        if (this.showOverlay) this.stats.set(stats);
      },
      onPlayTime: (ms) => this.measurement.addPlayTime('p1', ms),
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

  private onPress(action: PressAction): void {
    if (this.keyBindingsOpen()) return;
    switch (action) {
      case 'menu':
        if (this.editorOpen()) this.closeEditor();
        else this.setMenu(!this.menuOpen());
        return;
      case 'pause':
        if (this.menuOpen() || this.editorOpen()) return;
        this.paused.update((paused) => !paused);
        this.syncPause();
        return;
      case 'spawnOffspring':
        this.spawnOffspring();
        return;
    }
  }

  protected spawnOffspring(): void {
    if (!this.session || this.paused() || this.menuOpen() || this.editorOpen()) return;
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

  protected setMenu(open: boolean): void {
    this.menuOpen.set(open);
    if (!open) this.keyBindingsOpen.set(false);
    this.syncPause();
  }

  protected generationText(generation: number): string {
    return formatText(P1_TEXTS.generation, { generation });
  }

  protected offspringText(): string {
    const key = this.keyBindings.bindings().spawnOffspring[0];
    return formatText(P1_TEXTS.spawnOffspring, { key: key ? keyLabel(key) : '–' });
  }

  protected pausedText(): string {
    const key = this.keyBindings.bindings().pause[0];
    return formatText(COMMON_TEXTS.paused, { key: key ? keyLabel(key) : '–' });
  }

  private syncPause(): void {
    this.session?.setPaused(this.paused() || this.menuOpen() || this.editorOpen());
  }

  private showMessage(text: string): void {
    this.message.set(text);
    if (this.messageTimer !== null) clearTimeout(this.messageTimer);
    this.messageTimer = setTimeout(() => this.message.set(''), MESSAGE_MS);
  }
}
