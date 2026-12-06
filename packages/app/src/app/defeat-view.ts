import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { P3_TEXTS } from '../texts/de/p3';

/** Texts of a defeat: title, what happened, the button. */
export interface DefeatTexts {
  readonly title: string;
  readonly text: string;
  readonly mainMenu: string;
}

/** Defeat of phase 3 or 4a (R7, R8); the restart from the phase start comes with Story 1.4. */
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
      <button type="button" (click)="mainMenu.emit()" autofocus>{{ texts().mainMenu }}</button>
    </div>
  `,
  styles: `
    .defeat {
      min-width: 20rem;
      text-align: center;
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
  readonly mainMenu = output();
}
