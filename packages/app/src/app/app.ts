import { afterNextRender, ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { GameView } from './game-view';
import { KeyBindingsService } from '../input/key-bindings-service';
import { KeyBindingsView } from './key-bindings-view';
import { MainMenu } from './main-menu';
import { MeasurementLogService } from '../measurement/measurement-log';

type Screen = { kind: 'menu' } | { kind: 'keyBindings' } | { kind: 'game'; seed: number };

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MainMenu, GameView, KeyBindingsView],
  template: `
    @switch (screen().kind) {
      @case ('menu') {
        <app-main-menu (newRun)="startRun()" (keyBindings)="screen.set({ kind: 'keyBindings' })" />
      }
      @case ('keyBindings') {
        <div class="overlay-center">
          <app-key-bindings-view (closed)="screen.set({ kind: 'menu' })" />
        </div>
      }
      @case ('game') {
        <app-game-view [seed]="seed()" (exit)="endRun()" />
      }
    }
  `,
})
export class App {
  private readonly measurement = inject(MeasurementLogService);
  private readonly keyBindings = inject(KeyBindingsService);
  protected readonly screen = signal<Screen>({ kind: 'menu' });
  private starting = false;

  constructor() {
    void this.keyBindings.load();
    afterNextRender(() => void this.measurement.recordLoad(performance.now()));
  }

  protected seed(): number {
    const screen = this.screen();
    return screen.kind === 'game' ? screen.seed : 0;
  }

  protected async startRun(): Promise<void> {
    if (this.starting) return;
    this.starting = true;
    try {
      const seed = await this.measurement.startRun();
      this.screen.set({ kind: 'game', seed });
    } finally {
      this.starting = false;
    }
  }

  protected async endRun(): Promise<void> {
    await this.measurement.endRun();
    this.screen.set({ kind: 'menu' });
  }
}
