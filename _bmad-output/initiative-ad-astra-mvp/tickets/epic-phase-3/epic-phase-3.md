---
type: epic
title: "Phase 3"
parent: initiative-ad-astra-mvp
covers: [R4]
sources: []
companions: []
after: []
refined: false
risk: high
---

# Phase 3

## Description

RTS-light auf einer isometrischen Region von 64 × 64 Kacheln: Die Werte entscheiden, wie der Planet übernommen wird (M7), der Körperbau, wie Einheiten entstehen (GDD-D24). Zeitalter (M8), Punktevergabe nach dem Hybridmodell (M5), Bioformen (M6) und eine zustandsbasierte Rivalen-KI kommen hinzu. Der Aufbruch 3→4a schreibt die Werte fest und ordnet das Verb-Set zu (M9).

## Outcome

Der Spieler übernimmt Rivalen je nach Werten durch Eroberung, Anschluss oder Freikauf und sieht beim Aufbruch ins All, welches Verb-Set seine Spezies erhält und warum.

## Done when

- Phase 3 dauert 10–15 min nach der Pacing-Zeitleiste im GDD.
- Ein Militär-Durchlauf übernimmt Rivalen per Eroberung, ein Wirtschaft-Durchlauf per Anschluss oder Freikauf.
- Gegliedert und Wirbeltier unterscheiden sich in der Produktionsregel (Trupps à 3 gegenüber Veteranenstufen).
- Die Verb-Set-Zuordnung ist eine vollständige reine Funktion; `exit` von Phase 3 ist gegen die GDD-Tabellen getestet.
- Das Lastszenario mit 150 Einheiten hält ≥ 30 FPS auch bei Tempo 3× (OKR-2); bei Verfehlen ist über den Web Worker entschieden. Der Wiederholungstest bleibt mit Rivalen-KI grün.
- Fortsetzen- und Phasenbeginn-Stand stellen Phase 3 korrekt wieder her; alles spielbar über den Link.

## Boundaries

- Out: ganzer Planet als Karte, echter Einheiten- und Gebäude-Baukasten, Diplomatie und Glaube, Handel als Forschung, eigene Siedlungen gründen (epics.md E4).
- Gehört den Geschwistern: Antagonist und Verb-Sets in 4a (E5); Darstellung der Verb-Set-Begründung in der Chronik (E6).

## References

- parent — _bmad-output/initiative-ad-astra-mvp/initiative-ad-astra-mvp.md, Requirements R4, Constraints C9
- source — _bmad-output/gdd-ad-astra/epics.md, E4: Phase 3
- architecture — _bmad-output/initiative-ad-astra-mvp/arch-spine-ad-astra/arch-spine-ad-astra.md, Capability map (E4), AD-3, AD-7, AD-8, AD-10, AD-14, Explicitly deferred decisions

## Notes

- Waits on the PT3 decision point and the PT2 report (C9, GDD-D29), then a spine update reviewing the species model and point systems with the architect (Decision 2026-12-05 in der Initiative).
- Waits on the initiative's open question on the clock formulas: Erfasst E4 die Verweildauer in Phase 3 für die Startstärke des Antagonisten? Antwort im GDD vor E4.
- Unknown: Wegfindung in Phase 3; entschieden zu Beginn von E4 (Spine Explicitly deferred decisions).
- Bestehendes Verhalten aus E1, das bleiben soll (Retro E1 F20, A7): die Ablehnungsgründe `p3.moveUnits.notOwn` und `p3.moveUnits.outsideMap`.
