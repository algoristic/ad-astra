/** German texts of phase 3. */
export const P3_TEXTS = {
  phase: 'Phase 3 – Stamm',
  age: 'Zeitalter: {age}',
  ages: { tribe: 'Stamm', village: 'Dorf', city: 'Stadt' } as Record<string, string>,
  gatherers: 'Sammler: {count}',
  units: 'Krieger: {player} · Rivale: {rival}',
  rivalTakenOver: 'Der Rivale ist übernommen.',
  speed: 'Tempo {speed}× ({keys})',
  ageUp: 'Aufstieg zum {age}',
  controls: 'Linksklick/Rahmen: wählen · Rechtsklick: hinschicken',
  ageUpDialog: {
    title: 'Aufstieg zum {age}',
    text: 'Verteile {points} Werte-Punkte.',
    left: '{left} übrig',
    confirm: 'Aufsteigen',
    cancel: 'Abbrechen',
  },
  defeat: {
    title: 'Niederlage',
    text: 'Der Rivale hat deine Heimatsiedlung eingenommen.',
    mainMenu: 'Zum Hauptmenü',
  },
  reasons: {
    'p3.departure.unavailable': 'Der Aufbruch ins All folgt in einer späteren Version.',
    'p3.ageUp.maxAge': 'Höchstes Zeitalter erreicht.',
    'p3.ageUp.points': 'Verteile genau {points} Werte-Punkte.',
    'p3.ageUp.notOwn': 'Nur der Spieler steigt auf.',
    'p3.moveUnits.notOwn': 'Das ist keine eigene Einheit.',
    'p3.moveUnits.unknown': 'Diese Einheit gibt es nicht mehr.',
    'p3.moveUnits.outsideMap': 'Das Ziel liegt außerhalb der Karte.',
    'p3.lost': 'Die Phase ist verloren.',
  } as Record<string, string>,
};
