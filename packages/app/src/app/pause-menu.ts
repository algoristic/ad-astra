import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { COMMON_TEXTS } from '../texts/de/common';

@Component({
  selector: 'app-pause-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="panel menu" role="dialog" aria-modal="true" [attr.aria-label]="texts.title">
      <h2>{{ texts.title }}</h2>
      <button type="button" (click)="resume.emit()" autofocus>{{ texts.resume }}</button>
      <button type="button" (click)="keyBindings.emit()">{{ texts.keyBindings }}</button>
      <button type="button" (click)="saveAndQuit.emit()">{{ texts.saveAndQuit }}</button>
      <button type="button" (click)="mainMenu.emit()">{{ texts.mainMenu }}</button>
    </div>
  `,
  styles: `
    .menu {
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      min-width: 14rem;
    }
    h2 {
      margin: 0 0 0.5rem;
      font-weight: 400;
    }
  `,
})
export class PauseMenu {
  readonly resume = output();
  readonly keyBindings = output();
  /** "Save & quit": the run becomes the `resumeSave`, then the main menu (R10). */
  readonly saveAndQuit = output();
  readonly mainMenu = output();
  protected readonly texts = COMMON_TEXTS.pauseMenu;
}
