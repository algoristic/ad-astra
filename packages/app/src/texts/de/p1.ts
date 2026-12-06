/** German texts of phase 1. */
export const P1_TEXTS = {
  phase: 'Phase 1 – Ursuppe',
  generation: 'Generation {generation}',
  energy: 'Energie',
  spawnOffspring: 'Nachwuchs erzeugen ({key})',
  editor: {
    title: 'Editor',
    bodyPlan: 'Körperbauplan',
    bodyPlans: { segmented: 'gegliedert', vertebrate: 'Wirbeltier' } as Record<string, string>,
    parts: 'Bauteile',
    add: 'Hinzufügen',
    level: 'Stufe {level}',
    done: 'Weiter schwimmen',
  },
  parts: {
    flagellum: 'Geißel',
    fin: 'Flosse',
    'mouth-filter': 'Mund: Filter',
    'mouth-biter': 'Mund: Beißer',
  } as Record<string, string>,
  reasons: {
    'p1.offspring.notEnoughEnergy': 'Zu wenig Energie für Nachwuchs (ab {threshold}).',
    'p1.departure.complexity':
      'Noch kein Aufbruch: Dein Körper braucht Komplexität {required} (jetzt {current}). Baue im Editor aus.',
    'p1.departure.bodyPlan': 'Noch kein Aufbruch: Wähle im Editor einen Körperbauplan.',
  } as Record<string, string>,
};
