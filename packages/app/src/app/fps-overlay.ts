import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { COMMON_TEXTS } from '../texts/de/common';
import type { LoopStats } from './loop/game-loop';

/** FPS and compute time per tick (OKR-1, OKR-2); on in dev mode, else with `?overlay=1`. */
@Component({
  selector: 'app-fps-overlay',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="overlay" data-testid="fps-overlay">
      {{ texts.fps }} {{ stats().fps.toFixed(0) }} · {{ texts.tick }}
      {{ stats().tickMs.toFixed(3) }} ms
    </div>
  `,
  styles: `
    .overlay {
      position: absolute;
      top: 0.5rem;
      right: 0.5rem;
      font:
        12px ui-monospace,
        monospace;
      background: rgb(0 0 0 / 60%);
      padding: 0.25rem 0.5rem;
      border-radius: 3px;
      pointer-events: none;
    }
  `,
})
export class FpsOverlay {
  readonly stats = input.required<LoopStats>();
  protected readonly texts = COMMON_TEXTS.overlay;
}
