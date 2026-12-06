import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type { ChronicleEntry, PhaseId, Species } from '@ad-astra/core';
import { CHRONICLE_TEXTS, chronicleLine } from '../texts/de/chronicle';
import { formatText } from '../texts/de/common';
import { DEPARTURE_TEXTS } from '../texts/de/departure';

const NEXT: Partial<Record<PhaseId, PhaseId>> = { p1: 'p2', p2: 'p3', p3: 'p4a' };

interface PhaseSection {
  readonly heading: string;
  readonly lines: readonly string[];
}

/**
 * Raw chronicle after the MVP win (R12): the three locked axes, then the chronicle entries of the
 * species per phase as plain text lines. The full chronicle comes with E6.
 */
@Component({
  selector: 'app-raw-chronicle-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="panel chronicle"
      role="dialog"
      aria-modal="true"
      [attr.aria-label]="texts.title"
      data-testid="raw-chronicle"
    >
      <h2>{{ texts.title }}</h2>
      <p>{{ texts.intro }}</p>
      <h3>{{ texts.axes }}</h3>
      <ul>
        @for (line of axes(); track line) {
          <li>{{ line }}</li>
        }
      </ul>
      @for (section of sections(); track section.heading) {
        <h3>{{ section.heading }}</h3>
        <ul>
          @for (line of section.lines; track $index) {
            <li>{{ line }}</li>
          }
        </ul>
      }
      <div class="buttons">
        <button type="button" (click)="mainMenu.emit()" autofocus>{{ texts.mainMenu }}</button>
      </div>
    </div>
  `,
  styles: `
    .chronicle {
      min-width: 28rem;
      max-width: 44rem;
      max-height: 85vh;
      overflow-y: auto;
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
    .buttons {
      display: flex;
      justify-content: flex-end;
      margin-top: 1rem;
    }
  `,
})
export class RawChronicleView {
  readonly species = input.required<Species>();
  readonly mainMenu = output();
  protected readonly texts = CHRONICLE_TEXTS;

  protected readonly axes = computed(() =>
    Object.entries(this.species().axes).map(([axis, { value }]) => {
      const name = CHRONICLE_TEXTS.axisNames[axis] ?? axis;
      const shown = value === null ? '–' : (DEPARTURE_TEXTS.options[value] ?? value);
      return `${name}: ${shown}`;
    }),
  );

  protected readonly sections = computed((): PhaseSection[] => {
    const byPhase = new Map<PhaseId, ChronicleEntry[]>();
    for (const entry of this.species().chronicle) {
      byPhase.set(entry.phase, [...(byPhase.get(entry.phase) ?? []), entry]);
    }
    return [...byPhase].map(([phase, entries]) => {
      const next = NEXT[phase];
      return {
        heading: formatText(CHRONICLE_TEXTS.phase, {
          phase: DEPARTURE_TEXTS.phases[phase] ?? phase,
          departure: next ? `${phase.slice(1)}→${next.slice(1)}` : '–',
        }),
        lines: entries.map(chronicleLine),
      };
    });
  });
}
