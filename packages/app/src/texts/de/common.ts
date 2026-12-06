/** German UI texts shared by all phases. The core only returns text keys (convention *Texte*). */
export const COMMON_TEXTS = {
  title: 'Ad Astra',
  loading: 'Lädt …',
  mainMenu: {
    newRun: 'Neuer Durchlauf',
    keyBindings: 'Tastenbelegung',
  },
  pauseMenu: {
    title: 'Menü',
    resume: 'Weiter',
    keyBindings: 'Tastenbelegung',
    mainMenu: 'Zum Hauptmenü',
  },
  paused: 'Pausiert – {key} drücken zum Fortsetzen',
  keyBindings: {
    title: 'Tastenbelegung',
    pressKey: 'Taste drücken …',
    reset: 'Standard wiederherstellen',
    close: 'Schließen',
    mouseHint:
      'Phase 1 und 2: linke Maustaste halten für Schub Richtung Mauszeiger. Phase 3: Linksklick oder Rahmen wählt Einheiten, Rechtsklick schickt sie los.',
  },
  actions: {
    thrust: 'Schub',
    turnLeft: 'Links drehen',
    turnRight: 'Rechts drehen',
    spawnOffspring: 'Nachwuchs',
    depart: 'Aufbrechen',
    speed1: 'Tempo 1× (Phase 3)',
    speed2: 'Tempo 2× (Phase 3)',
    speed3: 'Tempo 3× (Phase 3)',
    menu: 'Menü',
    pause: 'Pause',
  },
  overlay: {
    fps: 'FPS',
    tick: 'Tick',
  },
  reasons: {
    'command.invalid': 'Ungültiger Befehl.',
    'command.wrongPhase': 'Das geht in dieser Phase nicht.',
    'command.wrongIssuer': 'Dieser Befehl ist dem Spieler vorbehalten.',
    'editor.part.unknown': 'Unbekanntes Bauteil.',
    'editor.part.maxLevel': 'Höchste Stufe erreicht ({maxLevel}).',
    'editor.bodyPlan.locked': 'Der Körperbauplan ist festgeschrieben.',
  } as Record<string, string>,
  unknownReason: 'Nicht möglich.',
};

/** Fills `{name}` placeholders with parameters. */
export function formatText(
  template: string,
  params: Readonly<Record<string, string | number>> = {},
): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}
