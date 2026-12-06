import type { ChronicleEntry } from '@ad-astra/core';
import { formatText } from './common';
import { DEPARTURE_TEXTS } from './departure';
import { P1_TEXTS } from './p1';

/** German texts of the raw chronicle (R12); E6 brings the full chronicle with its own tone. */
export const CHRONICLE_TEXTS = {
  title: 'Sieg – Roh-Chronik',
  intro: 'Du kontrollierst das Nachbarsystem. So ist deine Spezies hierher gekommen:',
  axes: 'Festgeschriebene Achsen',
  phase: '{phase} (Aufbruch {departure})',
  mainMenu: 'Zum Hauptmenü',
  axisNames: {
    bodyPlan: 'Körperbau',
    communication: 'Kommunikation',
    values: 'Werte',
  } as Record<string, string>,
  verbSets: { base: 'Basis', swarm: 'Schwarm', traders: 'Händlervolk' } as Record<string, string>,
  yesNo: { true: 'ja', false: 'nein' } as Record<string, string>,
  entries: {
    'chronicle.body': 'Körper: {parts} (Komplexität {complexity})',
    'chronicle.axis': '{axis} festgeschrieben: {value}',
    'chronicle.inclinations':
      'Neigungspunkte: Militär {military}, Wirtschaft {economy}, Biologie {biology}, Erfindergeist {ingenuity}',
    'chronicle.values':
      'Werte: Militär {militaryBase} Grund- + {militaryInclination} Neigungspunkte, Wirtschaft {economyBase} Grund- + {economyInclination} Neigungspunkte',
    'chronicle.ascensionPath':
      'Aufstiegspfad: Biologie {biologyBase} Grund- + {biologyInclination} Neigungspunkte, Erfindergeist {ingenuityBase} Grund- + {ingenuityInclination} Neigungspunkte',
    'chronicle.verbSetFactors':
      'Verb-Set {verbSet} aus Kommunikation {communication}, Werte-Schwerpunkt {valuesFocus}, Bioformen {bioforms}',
    'chronicle.worldMovesOn': 'Die Welt wartet nicht: {seconds} s in Phase 3 verbracht',
  } as Record<string, string>,
};

const option = (value: string | number) => DEPARTURE_TEXTS.options[String(value)] ?? String(value);

/** Display values of the parameters: axis, option, verb-set and part names in German. */
function displayParams(entry: ChronicleEntry): Record<string, string | number> {
  const params: Record<string, string | number> = { ...entry.params };
  for (const key of ['value', 'communication', 'valuesFocus']) {
    if (key in params) params[key] = option(params[key] ?? '');
  }
  if ('axis' in params) {
    params['axis'] = CHRONICLE_TEXTS.axisNames[String(params['axis'])] ?? String(params['axis']);
  }
  if ('verbSet' in params) {
    const verbSet = String(params['verbSet']);
    params['verbSet'] = CHRONICLE_TEXTS.verbSets[verbSet] ?? verbSet;
  }
  if ('bioforms' in params) {
    const bioforms = String(params['bioforms']);
    params['bioforms'] = CHRONICLE_TEXTS.yesNo[bioforms] ?? bioforms;
  }
  if (typeof params['parts'] === 'string') {
    params['parts'] = params['parts']
      .split(',')
      .filter((part) => part !== '')
      .map((part) => {
        const [partId = '', level = ''] = part.split(':');
        return `${P1_TEXTS.parts[partId] ?? partId} ${level}`;
      })
      .join(', ');
  }
  return params;
}

/** One line of the raw chronicle for an entry; unknown keys show the key itself. */
export function chronicleLine(entry: ChronicleEntry): string {
  const template = CHRONICLE_TEXTS.entries[entry.key] ?? entry.key;
  return formatText(template, displayParams(entry));
}
