import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { COMMON_TEXTS } from '../texts/de/common';

@Component({
  selector: 'app-main-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="menu">
      <h1>{{ texts.title }}</h1>
      <button type="button" (click)="newRun.emit()" autofocus>{{ texts.mainMenu.newRun }}</button>
      <button type="button" (click)="keyBindings.emit()">{{ texts.mainMenu.keyBindings }}</button>
    </main>
  `,
  styles: `
    .menu {
      height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
    }
    h1 {
      font-weight: 300;
      letter-spacing: 0.3em;
      text-transform: uppercase;
      margin-bottom: 1.5rem;
    }
    button {
      min-width: 14rem;
    }
  `,
})
export class MainMenu {
  readonly newRun = output();
  readonly keyBindings = output();
  protected readonly texts = COMMON_TEXTS;
}
