/** German UI texts shared by all phases. The core only returns text keys (convention *Texte*). */
export const COMMON_TEXTS = {
  title: 'Ad Astra',
  loading: 'Lädt …',
  mainMenu: {
    newRun: 'Neuer Durchlauf',
    resume: 'Fortsetzen',
    keyBindings: 'Tastenbelegung',
    saveDiscarded:
      'Der Spielstand passt nicht zu dieser Version des Spiels und wurde verworfen. Beginne einen neuen Durchlauf.',
    saveLoadFailed:
      'Der Spielstand konnte nicht gelesen werden. Er bleibt erhalten; versuche es noch einmal.',
  },
  pauseMenu: {
    title: 'Menü',
    resume: 'Weiter',
    keyBindings: 'Tastenbelegung',
    saveAndQuit: 'Speichern & Beenden',
    mainMenu: 'Zum Hauptmenü',
    saveFailed: 'Speichern fehlgeschlagen. Das Spiel bleibt offen.',
  },
  paused: 'Pausiert – {key} drücken zum Fortsetzen',
  keyBindings: {
    title: 'Tastenbelegung',
    pressKey: 'Taste drücken …',
    reset: 'Standard wiederherstellen',
    close: 'Schließen',
    mouseHint:
      'Phase 1 und 2: linke Maustaste halten für Schub Richtung Mauszeiger. Phase 3: Linksklick oder Rahmen wählt Einheiten, Rechtsklick schickt sie los. Phase 4a: Linksklick wählt eine Flotte, Rechtsklick auf eine Welt verlegt sie.',
  },
  actions: {
    thrust: 'Schub',
    turnLeft: 'Links drehen',
    turnRight: 'Rechts drehen',
    spawnOffspring: 'Nachwuchs',
    depart: 'Aufbrechen',
    buildShip: 'Schiff bauen (Phase 4a)',
    invade: 'Invasion (Phase 4a)',
    speed1: 'Tempo 1× (Phase 3/4a)',
    speed2: 'Tempo 2× (Phase 3/4a)',
    speed3: 'Tempo 3× (Phase 3/4a)',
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
