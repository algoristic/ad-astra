---
type: epic
title: "Phase 1 und Kreaturen-Editor"
parent: initiative-ad-astra-mvp
covers: [R2]
sources: []
companions: []
after: []
refined: false
risk: medium
---

# Phase 1 und Kreaturen-Editor

## Description

Phase 1 ist das einzige echt ausgearbeitete Stück des MVP: Das Gefühl „träge und schwimmend“ steht, und die Steuerung wächst mit dem Körper (#100). Der Kreaturen-Editor (M2) mit 8 Bauteilen in 7 Typen × 3 Stufen ist auch per MCP für Agents steuerbar (B-D29). E2 schreibt das PT1-Bewegungsmodell als Formeln in seine Spezifikation (AD-11) und liefert `exit` von Phase 1 mit dem Übertrag nach Phase 2.

## Outcome

Der Spieler schwimmt als Zelle durch Strömungen, entkommt Räubern, gestaltet Generation für Generation seinen Nachwuchs und spürt jede Bauteiländerung in der Steuerung.

## Done when

- Phase 1 dauert 10–15 min und umfasst 3–4 Generationen; jede Generation, die ein Bewegungsbauteil ändert, ändert mindestens einen Bewegungsparameter um ≥ 10 %.
- Im direkten Vergleich mit PT1 fühlt sich das Schwimmen im festen 60-Hz-Takt gleich an (Spine Open questions).
- Ein Agent baut per MCP einen Organismus im Editor, und die Datei besteht die Schema-Prüfung.
- `exit` von Phase 1 ist gegen die GDD-Tabellen getestet (Übertrag 1→2, Punkte beim Übergang).
- Das Lastszenario mit 50 Organismen hält 60 FPS über 10 min auf dem Referenzgerät mit dem Produktions-Build (OKR-1).
- Fortsetzen- und Phasenbeginn-Stand stellen Phase 1 korrekt wieder her; alles spielbar über den Link.

## Boundaries

- Out: Phase-2-Bauteile (E3), weitere Biome (Kälte, Gift), Anzeige für den Selektionsdruck (#54, geparkt) (epics.md E2).
- Gehört den Geschwistern: Phase-2-Bauteile und die 5 Kreaturen (E3); Vorlagenkatalog ab Phase 3 (nach dem MVP).
- Must not change: Der Prototyp-Code von PT1 wird gelesen, nicht kopiert (C8).

## References

- parent — _bmad-output/initiative-ad-astra-mvp/initiative-ad-astra-mvp.md, Requirements R2
- source — _bmad-output/gdd-ad-astra/epics.md, E2: Phase 1 und Kreaturen-Editor
- source — _bmad-output/prototypes/p1-schwimmgefuehl.md (PT1)
- architecture — _bmad-output/initiative-ad-astra-mvp/arch-spine-ad-astra/arch-spine-ad-astra.md, Capability map (E2), AD-4, AD-10–AD-14

## Notes

- Unknown: Transport und Werkzeugliste des MCP-Servers sowie eine visuelle Vorschau für Agents; entschieden in der Story „Agent baut Organismus“ (Spine Explicitly deferred decisions).
- Open question: Brauchen Spielstände eine Inhaltsversion (Content-Hash), bevor E2 die Startwerte ernsthaft ändert? Heute baut `restoreRun` die Regeln aus dem aktuellen Content. Ein geänderter Wert kann einen alten Stand unbemerkt verändern, z. B. greift die p3-KI dann nie an. Der Spine führt das als *Explicitly deferred*. Klärt Winston vor E2 am Spine (Retro E1 F10, A7).
- Bestehendes Verhalten aus E1, das keine Spec verlangt hat, aber bleiben soll (Retro E1 F20, A7). Beim Umbau von `game-view.ts` (A6) und bei der Spielstand-Story (A3) nicht unwissentlich brechen:
  - Hinweis `save-load-failed`, bei dem beide Stände erhalten bleiben
  - Fehlerhinweis, wenn „Speichern & Beenden“ nicht schreiben kann
  - Umbelegen einer Taste tauscht sie mit der bisherigen Belegung
  - Leertaste als zweite Pause-Taste
  - Gespeicherte Belegungen werden mit neuen Standardtasten zusammengeführt
  - Grund `command.wrongIssuer` für Befehle mit falschem Absender
