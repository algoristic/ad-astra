import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { BodyPlan, PartsContent, Species } from '@ad-astra/core';
import { P1_TEXTS } from '../texts/de/p1';

const BODY_PLANS: readonly BodyPlan[] = ['segmented', 'vertebrate'];

/** Editor stub: choose the body plan and add a part. Every change is a command (AD-5). */
@Component({
  selector: 'app-editor-stub',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="panel editor" role="dialog" aria-modal="true" [attr.aria-label]="texts.title">
      <h2>{{ texts.title }}</h2>
      <h3>{{ texts.bodyPlan }}</h3>
      <div class="row">
        @for (plan of bodyPlans; track plan) {
          <button
            type="button"
            [attr.aria-pressed]="species().axes.bodyPlan.value === plan"
            [disabled]="species().axes.bodyPlan.locked"
            (click)="bodyPlan.emit(plan)"
          >
            {{ texts.bodyPlans[plan] }}
          </button>
        }
      </div>
      <h3>{{ texts.parts }}</h3>
      <ul>
        @for (part of parts(); track part.id) {
          <li>
            <span>{{ partName(part.id) }}</span>
            <span class="level">{{ levelText(part.id) }}</span>
            <button type="button" (click)="addPart.emit(part.id)">{{ texts.add }}</button>
          </li>
        }
      </ul>
      @if (message()) {
        <p class="message" role="status">{{ message() }}</p>
      }
      <button type="button" class="done" (click)="done.emit()">{{ texts.done }}</button>
    </div>
  `,
  styles: `
    .editor {
      min-width: 22rem;
    }
    h2 {
      margin-top: 0;
      font-weight: 400;
    }
    h3 {
      font-size: 0.95em;
      color: var(--muted);
      font-weight: 400;
    }
    .row {
      display: flex;
      gap: 0.5rem;
    }
    ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }
    li {
      display: grid;
      grid-template-columns: 1fr 5rem auto;
      align-items: center;
      gap: 0.5rem;
      padding: 0.2rem 0;
    }
    .level {
      color: var(--muted);
    }
    .message {
      color: #e0b070;
    }
    .done {
      margin-top: 1rem;
      width: 100%;
    }
  `,
})
export class EditorStub {
  readonly species = input.required<Species>();
  readonly parts = input.required<Readonly<PartsContent>>();
  readonly message = input<string>('');
  readonly bodyPlan = output<BodyPlan>();
  readonly addPart = output<string>();
  readonly done = output();
  protected readonly texts = P1_TEXTS.editor;
  protected readonly bodyPlans = BODY_PLANS;

  protected partName(partId: string): string {
    return P1_TEXTS.parts[partId] ?? partId;
  }

  protected levelText(partId: string): string {
    const part = this.species().body.parts.find((p) => p.partId === partId);
    return part ? this.texts.level.replace('{level}', String(part.level)) : '';
  }
}
