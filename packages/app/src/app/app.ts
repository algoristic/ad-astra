import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { parseSave } from '@ad-astra/core';
import type { PhaseId, Save } from '@ad-astra/core';
import { GameView } from './game-view';
import type { RestartRequest } from './game-view';
import { KeyBindingsService } from '../input/key-bindings-service';
import { KeyBindingsView } from './key-bindings-view';
import { MainMenu } from './main-menu';
import type { MenuNotice } from './main-menu';
import { MeasurementLogService } from '../measurement/measurement-log';
import type { RunStart } from './session/run-session';
import { SaveStore } from './storage/save-store';

/** `id` counts the starts: each start creates a fresh game view with a fresh session. */
type Screen =
  { kind: 'menu' } | { kind: 'keyBindings' } | { kind: 'game'; start: RunStart; id: number };

type GameScreen = Extract<Screen, { kind: 'game' }>;

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MainMenu, GameView, KeyBindingsView],
  template: `
    @switch (screen().kind) {
      @case ('menu') {
        <app-main-menu
          [canResume]="canResume()"
          [notice]="notice()"
          (newRun)="startRun()"
          (resume)="resumeRun()"
          (keyBindings)="openKeyBindings()"
        />
      }
      @case ('keyBindings') {
        <div class="overlay-center">
          <app-key-bindings-view (closed)="showMenu()" />
        </div>
      }
    }
    @for (game of game(); track game.id) {
      <app-game-view
        [start]="game.start"
        (exit)="endRun()"
        (won)="winRun()"
        (restart)="restartPhase($event)"
      />
    }
  `,
})
export class App {
  private readonly measurement = inject(MeasurementLogService);
  private readonly keyBindings = inject(KeyBindingsService);
  private readonly saves = inject(SaveStore);
  protected readonly screen = signal<Screen>({ kind: 'menu' });
  /** The running game as a list of zero or one, so `@for … track id` recreates the view. */
  protected readonly game = computed<GameScreen[]>(() => {
    const screen = this.screen();
    return screen.kind === 'game' ? [screen] : [];
  });
  /** A `resumeSave` exists (unchecked; it is checked on "continue"). */
  protected readonly canResume = signal(false);
  /** Why the last start from a save failed; the main menu says so until it is left. */
  protected readonly notice = signal<MenuNotice | null>(null);
  private busy = false;
  private nextGameId = 1;

  constructor() {
    void this.keyBindings.load();
    void this.refreshResume();
    afterNextRender(() => void this.measurement.recordLoad(performance.now()));
  }

  /** New run: both saves are deleted, then a fresh seed is logged. */
  protected async startRun(): Promise<void> {
    await this.exclusive(async () => {
      await this.saves.clear();
      const seed = await this.measurement.startRun();
      this.startGame({ kind: 'new', seed });
    });
  }

  /**
   * Continue from the `resumeSave`; a save that does not fit discards both saves (AD-6). A save
   * that cannot be read stays as it is.
   */
  protected async resumeRun(): Promise<void> {
    const clickedAt = performance.now();
    await this.exclusive(async () => {
      const save = await this.readSave(() => this.saves.readResume());
      if (save === 'failed') return this.loadFailed();
      if (save === 'unfit') return this.discard();
      await this.measurement.resumeRun(save.state.seed);
      this.startGame({ kind: 'restore', save, clickedAt });
    });
  }

  /** Restart after a defeat from the `phaseStartSave` of this seed and phase (R10). */
  protected async restartPhase(request: RestartRequest): Promise<void> {
    await this.exclusive(async () => {
      const save = await this.readSave(() => this.saves.readPhaseStart());
      if (save === 'failed' || save === 'unfit' || !fits(save, request.seed, request.phase)) {
        await this.measurement.endRun();
        return save === 'failed' ? this.loadFailed() : this.discard();
      }
      await this.measurement.recordRestart(request.phase);
      this.startGame({ kind: 'restore', save });
    });
  }

  /** Back to the main menu; saves stay as they are. */
  protected async endRun(): Promise<void> {
    await this.measurement.endRun();
    this.showMenu();
  }

  /** After the win (raw chronicle → main menu): both saves are deleted. */
  protected async winRun(): Promise<void> {
    await this.saves.clear();
    await this.endRun();
  }

  /** Leaving the main menu ends its notice. */
  protected openKeyBindings(): void {
    this.notice.set(null);
    this.screen.set({ kind: 'keyBindings' });
  }

  protected showMenu(): void {
    this.screen.set({ kind: 'menu' });
    void this.refreshResume();
  }

  private startGame(start: RunStart): void {
    this.notice.set(null);
    this.screen.set({ kind: 'game', start, id: this.nextGameId++ });
  }

  private async discard(): Promise<void> {
    await this.saves.clear();
    this.notice.set('discarded');
    this.showMenu();
  }

  /** The store could not be read: both saves stay, the player may try again (AD-6). */
  private loadFailed(): void {
    this.notice.set('loadFailed');
    this.showMenu();
  }

  /** `failed` when the store cannot be read, `unfit` when the save does not fit (or is missing). */
  private async readSave(read: () => Promise<unknown>): Promise<Save | 'unfit' | 'failed'> {
    let value: unknown;
    try {
      value = await read();
    } catch (error) {
      console.warn('save not loaded', error);
      return 'failed';
    }
    return parseSave(value) ?? 'unfit';
  }

  private async refreshResume(): Promise<void> {
    this.canResume.set(await this.saves.hasResume());
  }

  /** Runs one start at a time; double clicks start nothing twice. */
  private async exclusive(action: () => Promise<void>): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    try {
      await action();
    } finally {
      this.busy = false;
    }
  }
}

function fits(save: Save, seed: number, phase: PhaseId): boolean {
  return save.state.seed === seed && save.state.phase.id === phase;
}
