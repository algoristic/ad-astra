import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { optionsContentSchema, valuesFocus } from '@ad-astra/core';
import type { DepartureChoices, OptionsContent, PhaseId, Values } from '@ad-astra/core';
import optionsJson from '@ad-astra/content/options.json';
import { DEPARTURE_TEXTS } from '../texts/de/departure';
import { formatText } from '../texts/de/common';
import type { DepartureInfo } from './session/run-session';

const OPTIONS: OptionsContent = optionsContentSchema.parse(optionsJson);

/** The axis each departure locks (spine, *Achsen*). */
const LOCKED_AXIS: Partial<Record<PhaseId, 'bodyPlan' | 'communication' | 'values'>> = {
  p1: 'bodyPlan',
  p2: 'communication',
  p3: 'values',
};

const VALUES: readonly Values[] = ['military', 'economy'];

type PoolKey = 'ascensionPath' | 'values';
const POOL_OPTIONS: Record<PoolKey, readonly [string, string]> = {
  ascensionPath: ['biology', 'ingenuity'],
  values: ['military', 'economy'],
};

interface Branch {
  readonly name: string;
  readonly taken: boolean;
  readonly unlocks: readonly string[];
}

/**
 * Departure dialog (R3): what the species can do newly, the branch not taken greyed out with a
 * question mark, and the distribution of the transition's base points. At 3→4a with a values tie
 * the player chooses the values here (R4). Confirming is possible only once every point is placed
 * and, on a tie, the values are chosen; the run pauses while it is open.
 */
@Component({
  selector: 'app-departure-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="panel dialog"
      role="dialog"
      aria-modal="true"
      [attr.aria-label]="title()"
      data-testid="departure-dialog"
    >
      <h2>{{ title() }}</h2>
      <h3>{{ texts.newAbilities }}</h3>
      <ul class="unlocks">
        @for (key of newUnlocks(); track key) {
          <li>{{ unlockText(key) }}</li>
        }
      </ul>
      @if (axisTitle(); as heading) {
        <h3>{{ heading }}</h3>
        @if (valuesTie()) {
          <p class="tie">{{ texts.valuesTie }}</p>
          <div class="row">
            @for (value of valueOptions; track value) {
              <button
                type="button"
                [attr.aria-pressed]="valuesChoice() === value"
                [attr.data-testid]="'values-' + value"
                (click)="valuesChoice.set(value)"
              >
                {{ texts.options[value] }}
              </button>
            }
          </div>
        }
        <div class="branches">
          @for (branch of branches(); track branch.name) {
            <div
              class="branch"
              [class.not-taken]="!branch.taken"
              [attr.title]="branch.taken ? null : texts.notTaken"
            >
              <strong>{{ branch.taken ? branch.name : texts.unknown + ' ' + branch.name }}</strong>
              <ul>
                @for (key of branch.unlocks; track key) {
                  <li>{{ branch.taken ? unlockText(key) : texts.unknown }}</li>
                }
              </ul>
            </div>
          }
        </div>
      }
      <h3>{{ texts.points }}</h3>
      @for (pool of pools(); track pool.key) {
        <div class="pool">
          <span class="pool-name">{{ texts.pools[pool.key] }}</span>
          <span class="left">{{ leftText(pool.key) }}</span>
          @for (option of pool.options; track option; let i = $index) {
            <div class="points">
              <span>{{ texts.options[option] }}</span>
              <button
                type="button"
                [disabled]="value(pool.key, i) === 0"
                (click)="change(pool.key, i, -1)"
                [attr.data-testid]="'minus-' + option"
              >
                −
              </button>
              <span class="value">{{ value(pool.key, i) }}</span>
              <button
                type="button"
                [disabled]="left(pool.key) === 0"
                (click)="change(pool.key, i, 1)"
                [attr.data-testid]="'plus-' + option"
              >
                +
              </button>
            </div>
          }
        </div>
      }
      @if (message()) {
        <p class="message" role="status">{{ message() }}</p>
      }
      <div class="buttons">
        <button type="button" (click)="cancel.emit()">{{ texts.cancel }}</button>
        <button
          type="button"
          data-testid="confirm-departure"
          [disabled]="!complete()"
          [attr.title]="complete() ? null : missingText()"
          (click)="confirm.emit(choices())"
        >
          {{ texts.confirm }}
        </button>
      </div>
    </div>
  `,
  styles: `
    .dialog {
      min-width: 26rem;
      max-width: 34rem;
    }
    h2 {
      margin-top: 0;
      font-weight: 400;
    }
    h3 {
      font-size: 0.95em;
      color: var(--muted);
      font-weight: 400;
      margin: 1rem 0 0.4rem;
    }
    ul {
      margin: 0;
      padding-left: 1.2rem;
    }
    .branches {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem;
    }
    .branch {
      border: 1px solid var(--panel-edge);
      border-radius: 4px;
      padding: 0.5rem 0.6rem;
    }
    .not-taken {
      opacity: 0.4;
    }
    .pool {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 0.3rem 0.75rem;
      margin-bottom: 0.5rem;
    }
    .pool-name {
      font-weight: 500;
    }
    .left {
      color: var(--muted);
      text-align: right;
    }
    .points {
      grid-column: 1 / -1;
      display: grid;
      grid-template-columns: 1fr 2.2rem 2rem 2.2rem;
      align-items: center;
      gap: 0.3rem;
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
    .tie {
      margin: 0 0 0.4rem;
    }
    .row {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 0.6rem;
    }
    button[aria-pressed='true'] {
      border-color: var(--accent);
    }
    .buttons {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
      margin-top: 1rem;
    }
  `,
})
export class DepartureDialog {
  readonly info = input.required<DepartureInfo>();
  readonly message = input<string>('');
  readonly confirm = output<DepartureChoices>();
  readonly cancel = output();
  protected readonly texts = DEPARTURE_TEXTS;
  protected readonly valueOptions = VALUES;
  /** The values chosen on a tie at 3→4a; `null` until the player chooses. */
  protected readonly valuesChoice = signal<Values | null>(null);
  private readonly points = signal<Record<PoolKey, [number, number]>>({
    ascensionPath: [0, 0],
    values: [0, 0],
  });

  private readonly basePoints = computed(() => {
    const status = this.info().status;
    return status.ready ? status.basePoints : { ascensionPath: 0, values: 0 };
  });

  protected readonly title = computed(() => {
    const { from, to } = this.info();
    return formatText(DEPARTURE_TEXTS.title, {
      from: DEPARTURE_TEXTS.phases[from] ?? from,
      to: to ? (DEPARTURE_TEXTS.phases[to] ?? to) : '–',
    });
  });

  private readonly axis = computed(() => LOCKED_AXIS[this.info().from] ?? null);

  /** The phase reports a values tie: the player chooses the values. */
  protected readonly valuesTie = computed(() => {
    const status = this.info().status;
    return status.ready && status.valuesTie === true;
  });

  /** The option the departure locks: the chosen one; for the values their focus or the choice. */
  private readonly chosen = computed((): string | null => {
    const axis = this.axis();
    if (!axis) return null;
    if (axis !== 'values') return this.info().species.axes[axis].value;
    return valuesFocus(this.info().species) ?? this.valuesChoice();
  });

  protected readonly axisTitle = computed(() => {
    const axis = this.axis();
    return axis ? (DEPARTURE_TEXTS.lockedAxis[axis] ?? null) : null;
  });

  /** The chosen option of the axis and the one not taken. */
  protected readonly branches = computed((): Branch[] => {
    const axis = this.axis();
    if (!axis) return [];
    const chosen = this.chosen();
    return Object.entries(OPTIONS.axes[axis]).map(([name, option]) => ({
      name: DEPARTURE_TEXTS.options[name] ?? name,
      taken: name === chosen,
      unlocks: option.unlocks,
    }));
  });

  /** What the next phase brings plus the unlocks of the chosen branch. */
  protected readonly newUnlocks = computed(() => {
    const to = this.info().to;
    const phase = to ? (OPTIONS.phases[to]?.unlocks ?? []) : [];
    const axis = this.axis();
    const chosen = this.chosen();
    const branch =
      axis && chosen ? (OPTIONS.axes[axis] as Record<string, { unlocks: string[] }>)[chosen] : null;
    return [...phase, ...(branch?.unlocks ?? [])];
  });

  protected readonly pools = computed(() =>
    (['ascensionPath', 'values'] as const)
      .filter((key) => this.basePoints()[key] > 0)
      .map((key) => ({ key, options: POOL_OPTIONS[key] })),
  );

  protected readonly complete = computed(
    () =>
      (['ascensionPath', 'values'] as const).every((key) => this.left(key) === 0) &&
      (!this.valuesTie() || this.valuesChoice() !== null),
  );

  protected missingText(): string {
    return (['ascensionPath', 'values'] as const).some((key) => this.left(key) !== 0)
      ? DEPARTURE_TEXTS.pointsMissing
      : DEPARTURE_TEXTS.valuesChoiceMissing;
  }

  protected unlockText(key: string): string {
    return DEPARTURE_TEXTS.unlocks[key] ?? key;
  }

  protected value(pool: PoolKey, index: number): number {
    return this.points()[pool][index] ?? 0;
  }

  protected left(pool: PoolKey): number {
    const [a, b] = this.points()[pool];
    return this.basePoints()[pool] - a - b;
  }

  protected leftText(pool: PoolKey): string {
    return formatText(DEPARTURE_TEXTS.left, { left: this.left(pool) });
  }

  protected change(pool: PoolKey, index: number, delta: number): void {
    const next = this.value(pool, index) + delta;
    if (next < 0 || (delta > 0 && this.left(pool) <= 0)) return;
    this.points.update((points) => {
      const values: [number, number] = [...points[pool]];
      values[index] = next;
      return { ...points, [pool]: values };
    });
  }

  protected choices(): DepartureChoices {
    const { ascensionPath, values } = this.points();
    const choices: DepartureChoices = {
      ascensionPath: { biology: ascensionPath[0], ingenuity: ascensionPath[1] },
    };
    if (this.basePoints().values > 0) {
      choices.values = { military: values[0], economy: values[1] };
    }
    const valuesChoice = this.valuesChoice();
    if (this.valuesTie() && valuesChoice) choices.valuesChoice = valuesChoice;
    return choices;
  }
}
