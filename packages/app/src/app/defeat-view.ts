import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { P3_TEXTS } from '../texts/de/p3';

/** Defeat of phase 3 (R7); the restart from the phase start comes with Story 1.4. */
@Component({
  selector: 'app-defeat-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="panel defeat"
      role="alertdialog"
      aria-modal="true"
      [attr.aria-label]="texts.title"
      data-testid="defeat-view"
    >
      <h2>{{ texts.title }}</h2>
      <p>{{ texts.text }}</p>
      <button type="button" (click)="mainMenu.emit()" autofocus>{{ texts.mainMenu }}</button>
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
  readonly mainMenu = output();
  protected readonly texts = P3_TEXTS.defeat;
}
