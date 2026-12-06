import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { COMMON_TEXTS } from '../texts/de/common';

/** `discarded`: a save did not fit and was deleted; `loadFailed`: the store could not be read. */
export type MenuNotice = 'discarded' | 'loadFailed';

@Component({
  selector: 'app-main-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="menu">
      <h1>{{ texts.title }}</h1>
      @switch (notice()) {
        @case ('discarded') {
          <p class="notice" role="alert" data-testid="save-discarded">
            {{ texts.mainMenu.saveDiscarded }}
          </p>
        }
        @case ('loadFailed') {
          <p class="notice" role="alert" data-testid="save-load-failed">
            {{ texts.mainMenu.saveLoadFailed }}
          </p>
        }
      }
      @if (canResume()) {
        <button #first type="button" (click)="resume.emit()">{{ texts.mainMenu.resume }}</button>
        <button type="button" (click)="newRun.emit()">{{ texts.mainMenu.newRun }}</button>
      } @else {
        <button #first type="button" (click)="newRun.emit()">{{ texts.mainMenu.newRun }}</button>
      }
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
    .notice {
      max-width: 24rem;
      text-align: center;
      margin: 0 0 0.75rem;
    }
  `,
})
export class MainMenu {
  /** A `resumeSave` exists: "continue" is offered first. */
  readonly canResume = input(false);
  /** Why the last start from a save failed (AD-6). */
  readonly notice = input<MenuNotice | null>(null);
  readonly newRun = output();
  readonly resume = output();
  readonly keyBindings = output();
  protected readonly texts = COMMON_TEXTS;
  private readonly first = viewChild.required<ElementRef<HTMLButtonElement>>('first');

  constructor() {
    // `canResume` arrives after the first render and swaps the buttons, so `autofocus` does not
    // apply; the first button ("continue" when offered) gets the focus after each swap.
    afterRenderEffect(() => {
      this.canResume();
      this.first().nativeElement.focus();
    });
  }
}
