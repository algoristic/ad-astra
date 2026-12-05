import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  inject,
  output,
  signal,
} from '@angular/core';
import { COMMON_TEXTS } from '../texts/de/common';
import { ACTIONS } from '../input/actions';
import type { Action } from '../input/actions';
import { KeyBindingsService } from '../input/key-bindings-service';

const KEY_LABELS: Record<string, string> = {
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Escape: 'Esc',
  Space: 'Leertaste',
};

export function keyLabel(code: string): string {
  return KEY_LABELS[code] ?? code.replace(/^Key/, '').replace(/^Digit/, '');
}

@Component({
  selector: 'app-key-bindings-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="panel" role="dialog" aria-modal="true" [attr.aria-label]="texts.title">
      <h2>{{ texts.title }}</h2>
      <table>
        @for (action of actions; track action) {
          <tr>
            <th scope="row">{{ actionTexts[action] }}</th>
            <td>
              @for (code of slots(action); track $index) {
                <button
                  type="button"
                  [attr.data-testid]="'bind-' + action + '-' + $index"
                  [attr.aria-pressed]="isCapturing(action, $index)"
                  (click)="capture(action, $index)"
                >
                  {{ isCapturing(action, $index) ? texts.pressKey : code ? label(code) : '–' }}
                </button>
              }
            </td>
          </tr>
        }
      </table>
      <p class="hint">{{ texts.mouseHint }}</p>
      <div class="buttons">
        <button type="button" (click)="reset()">{{ texts.reset }}</button>
        <button type="button" (click)="closed.emit()">{{ texts.close }}</button>
      </div>
    </div>
  `,
  styles: `
    table {
      border-collapse: collapse;
    }
    th {
      text-align: left;
      font-weight: 400;
      padding-right: 1.5rem;
    }
    td {
      display: flex;
      gap: 0.4rem;
      padding: 0.2rem 0;
    }
    td button {
      min-width: 5.5rem;
    }
    .hint {
      color: var(--muted);
      font-size: 0.9em;
    }
    .buttons {
      display: flex;
      gap: 0.5rem;
      justify-content: flex-end;
    }
  `,
})
export class KeyBindingsView {
  readonly closed = output();
  private readonly service = inject(KeyBindingsService);
  protected readonly actions = ACTIONS;
  protected readonly texts = COMMON_TEXTS.keyBindings;
  protected readonly actionTexts = COMMON_TEXTS.actions;
  protected readonly capturing = signal<{ action: Action; index: number } | null>(null);
  protected readonly label = keyLabel;

  /** Every bound key plus one empty slot for a second key. */
  protected slots(action: Action): (string | null)[] {
    const codes = this.service.bindings()[action];
    return codes.length < 2 ? [...codes, null] : codes;
  }

  protected isCapturing(action: Action, index: number): boolean {
    const capturing = this.capturing();
    return capturing?.action === action && capturing.index === index;
  }

  protected capture(action: Action, index: number): void {
    this.capturing.set({ action, index });
  }

  protected reset(): void {
    void this.service.reset();
  }

  @HostListener('window:keydown', ['$event'])
  protected onKeyDown(event: KeyboardEvent): void {
    const capturing = this.capturing();
    if (!capturing) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    this.capturing.set(null);
    void this.service.rebind(capturing.action, capturing.index, event.code);
  }
}
