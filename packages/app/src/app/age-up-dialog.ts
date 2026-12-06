import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { formatText } from '../texts/de/common';
import { DEPARTURE_TEXTS } from '../texts/de/departure';
import { P3_TEXTS } from '../texts/de/p3';

/** Age-up dialog of phase 3 (R7): the values points of the age-up go to military and economy. */
@Component({
  selector: 'app-age-up-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="panel dialog"
      role="dialog"
      aria-modal="true"
      [attr.aria-label]="title()"
      data-testid="age-up-dialog"
    >
      <h2>{{ title() }}</h2>
      <p>
        {{ intro() }} <span class="left">{{ leftText() }}</span>
      </p>
      @for (option of options; track option; let i = $index) {
        <div class="points">
          <span>{{ optionTexts[option] }}</span>
          <button type="button" [disabled]="values()[i] === 0" (click)="change(i, -1)">−</button>
          <span class="value">{{ values()[i] }}</span>
          <button type="button" [disabled]="left() === 0" (click)="change(i, 1)">+</button>
        </div>
      }
      @if (message()) {
        <p class="message" role="status">{{ message() }}</p>
      }
      <div class="buttons">
        <button type="button" (click)="cancel.emit()">{{ texts.cancel }}</button>
        <button type="button" [disabled]="left() !== 0" (click)="confirmValues()">
          {{ texts.confirm }}
        </button>
      </div>
    </div>
  `,
  styles: `
    .dialog {
      min-width: 22rem;
    }
    h2 {
      margin-top: 0;
      font-weight: 400;
    }
    .left {
      color: var(--muted);
    }
    .points {
      display: grid;
      grid-template-columns: 1fr 2.2rem 2rem 2.2rem;
      align-items: center;
      gap: 0.3rem;
      margin: 0.3rem 0;
    }
    .points button {
      padding: 0.1rem 0;
    }
    .value {
      text-align: center;
    }
    .message {
      color: #e0b070;
    }
    .buttons {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
      margin-top: 1rem;
    }
  `,
})
export class AgeUpDialog {
  readonly points = input.required<number>();
  readonly age = input.required<string>();
  readonly message = input<string>('');
  readonly confirm = output<{ military: number; economy: number }>();
  readonly cancel = output();
  protected readonly texts = P3_TEXTS.ageUpDialog;
  protected readonly optionTexts = DEPARTURE_TEXTS.options;
  protected readonly options = ['military', 'economy'] as const;
  protected readonly values = signal<[number, number]>([0, 0]);

  protected readonly title = computed(() =>
    formatText(P3_TEXTS.ageUpDialog.title, { age: P3_TEXTS.ages[this.age()] ?? this.age() }),
  );
  protected readonly intro = computed(() =>
    formatText(P3_TEXTS.ageUpDialog.text, { points: this.points() }),
  );
  protected readonly left = computed(() => this.points() - this.values()[0] - this.values()[1]);
  protected readonly leftText = computed(() =>
    formatText(P3_TEXTS.ageUpDialog.left, { left: this.left() }),
  );

  protected change(index: number, delta: number): void {
    this.values.update((values) => {
      const next: [number, number] = [...values];
      next[index] = Math.max(0, (next[index] ?? 0) + delta);
      return this.points() - next[0] - next[1] < 0 ? values : next;
    });
  }

  protected confirmValues(): void {
    const [military, economy] = this.values();
    this.confirm.emit({ military, economy });
  }
}
