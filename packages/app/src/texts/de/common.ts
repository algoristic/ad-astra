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
    mouseHint: 'Linke Maustaste halten: Schub Richtung Mauszeiger',
  },
  actions: {
    thrust: 'Schub',
    turnLeft: 'Links drehen',
    turnRight: 'Rechts drehen',
    spawnOffspring: 'Nachwuchs',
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
