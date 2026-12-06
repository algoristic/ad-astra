import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { P3_TEXTS } from '../texts/de/p3';

/** Texts of a defeat: title, what happened, the buttons. */
export interface DefeatTexts {
  readonly title: string;
  readonly text: string;
  readonly restart: string;
  readonly mainMenu: string;
}

/** Defeat of phase 3 or 4a (R7, R8): restart the phase from its `phaseStartSave` (R10) or quit. */
@Component({
  selector: 'app-defeat-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="panel defeat"
      role="alertdialog"
      aria-modal="true"
      [attr.aria-label]="texts().title"
      data-testid="defeat-view"
    >
      <h2>{{ texts().title }}</h2>
      <p>{{ texts().text }}</p>
      <div class="buttons">
        <button #restartButton type="button" (click)="restart.emit()" data-testid="restart-phase">
          {{ texts().restart }}
        </button>
        <button type="button" (click)="mainMenu.emit()">{{ texts().mainMenu }}</button>
      </div>
    </div>
  `,
  styles: `
    .defeat {
      min-width: 20rem;
      text-align: center;
    }
    .buttons {
      display: flex;
      gap: 0.6rem;
      justify-content: center;
    }
    h2 {
      margin-top: 0;
      font-weight: 400;
      letter-spacing: 0.1em;
    }
  `,
})
export class DefeatView {
  readonly texts = input<DefeatTexts>(P3_TEXTS.defeat);
  readonly restart = output();
  readonly mainMenu = output();
  private readonly restartButton =
    viewChild.required<ElementRef<HTMLButtonElement>>('restartButton');

  constructor() {
    // The dialog appears during the game, so `autofocus` does not apply; "restart" gets the focus.
    afterNextRender(() => this.restartButton().nativeElement.focus());
  }
}
