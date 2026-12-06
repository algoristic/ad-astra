/** German texts of phase 2. */
export const P2_TEXTS = {
  phase: 'Phase 2 – Land',
  group: 'Gruppe {size} / {required}',
  groupHint: 'Laufe zu Artgenossen, damit sie sich anschließen.',
  communication: 'Kommunikationsorgan',
  communications: { acoustic: 'Stimmorgan', telepathic: 'Hirndrüse' } as Record<string, string>,
  reasons: {
    'p2.departure.groupSize':
      'Noch kein Aufbruch: Deine Gruppe braucht {required} Mitglieder (jetzt {current}).',
    'p2.departure.communication': 'Noch kein Aufbruch: Wähle ein Kommunikationsorgan.',
    'p2.communication.locked': 'Die Kommunikation ist festgeschrieben.',
  } as Record<string, string>,
};
