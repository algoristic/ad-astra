---
id: 3
type: story
title: "Phase 4a endet mit dem Sieg und der Roh-Chronik"
parent: epic-regelkern-und-durchstich
covers: [R3, R4, R8, R11, R12, R13]
after: [2]
refined: true
hitl: false
risk: medium
---

# Phase 4a endet mit dem Sieg und der Roh-Chronik

## Description

Über den Aufbruch-Ablauf aus Story 2 kommt die Spezies mit festgeschriebenen Werten in die graue Phase 4a, trifft auf den Antagonisten mit einem Platzhalter-Verb-Set aus dem Seed und erobert mit Flotte, Invasion und deterministischem Auto-Kampf seine Heimatwelt; nach dem Sieg listet die Roh-Chronik alle Festschreibungen und Punkte. Story 4 nutzt die Niederlage in 4a, E5 und E6 nutzen Auto-Kampf und Chronik-Einträge.

Die Story schließt den grauen Durchlauf des Epics: den Übergang 3→4a (R3, R4), die graue Phase 4a (R8), den Wiederholungstest (R11) und die Chronik-Einträge mit Roh-Chronik (R12).

## Requirements

1. **Aufbruch 3→4a mit Werte-Gleichstand** (R3, R4)
   **Given** die Aufbruch-Bedingung in Phase 3 ist erfüllt, und Militär und Wirtschaft haben gleich viele Werte-Punkte
   **When** der Spieler aufbricht
   **Then** fragt der Aufbruch-Dialog nach Militär oder Wirtschaft, mit Inszenierung und ausgegrauten Abzweigungen wie in Story 2
   **And** in Phase 4a sind die Werte mit der Wahl festgeschrieben; ohne Gleichstand schreibt der Schwerpunkt der Punkte die Werte fest, ohne Frage.

2. **Antagonist aus dem Seed** (R8)
   **Given** zwei Durchläufe, im Test mit demselben festen Seed erzeugt
   **When** beide Phase 4a beginnen
   **Then** haben beide dieselbe Welt mit demselben Antagonisten und demselben Platzhalter-Verb-Set im Weltmodell
   **And** die Verb-Set-Zuordnung des Spielers liefert ein Platzhalter-Ergebnis über dieselbe Funktion, die E4 vollständig macht.

3. **Sieg über den Antagonisten** (R8)
   **Given** die graue Phase 4a
   **When** der Spieler eine Flotte baut, sie verlegt und mit Invasion die Heimatwelt des Antagonisten angreift und den Auto-Kampf gewinnt
   **Then** hat er die Kontrolle über den Nachbarn, und der Durchlauf endet mit dem MVP-Sieg
   **And** ein verlorener Auto-Kampf kostet die angreifende Flotte, und der Durchlauf läuft weiter.

4. **Niederlage in 4a** (R8)
   **Given** die graue Phase 4a
   **When** der Antagonist die Heimatwelt des Spielers einnimmt
   **Then** ist die Phase verloren, und das Spiel zeigt die Niederlage
   **And** die Phase lässt sich ab dem Phasenbeginn-Stand neu starten (geliefert von Story 4; vorher führte die Niederlage zurück ins Hauptmenü).

5. **Auto-Kampf nach der GDD-Regel** (R8)
   **Given** Flotten mit bekannter Kampfkraft, Modifikatoren und Nachschubfaktor
   **When** Vitest-Tests den Auto-Kampf ohne Darstellung rechnen
   **Then** gewinnt die Seite mit höherem K × Zufallsfaktor, und die Verluste folgen der Regel aus M9
   **And** der Zufallsfaktor kommt aus dem eigenen Kampf-Strom des Seeds.

6. **Wiederholungstest** (R11)
   **Given** ein aufgezeichneter Durchlauf mit Seed und Befehlsprotokoll von Phase 1 bis zu einem Auto-Kampf in 4a
   **When** der Wiederholungstest die Befehle in Vitest erneut abspielt
   **Then** sind Endzustand und Ergebnis des Auto-Kampfs gleich
   **And** der Test läuft in der CI, und ein absichtlich geänderter Befehl führt zu einem anderen Endzustand.

7. **Chronik-Einträge aller Kategorien** (R12)
   **Given** die Kategorien der Chronik aus GDD *Win/Loss Conditions* (Körper, festgeschriebene Achse, Neigungen, Werte-Verteilung, Aufstiegspfad, Faktoren des Verb-Sets, Modifikatoren aus „Die Welt wartet nicht“)
   **When** ein Vitest-Durchlauf alle vier Phasen spielt
   **Then** hat der Regelkern für jede Kategorie Einträge mit Quelle angelegt, auch wenn graue Phasen einzelne Kategorien leer lassen
   **And** die Einträge sind Textschlüssel mit Parametern, keine Anzeigetexte.

8. **Roh-Chronik am Ende** (R12)
   **Given** der MVP-Sieg
   **When** die Roh-Chronik erscheint
   **Then** listet sie als Text alle drei festgeschriebenen Achsen und alle Grund- und Neigungspunkte je Phase.

9. **Grauer Durchlauf ≤ 10 min** (R8, R12)
   **Given** der Pages-Link aus `main`
   **When** der Entwickler einen neuen Durchlauf von der Zelle bis zum MVP-Sieg spielt
   **Then** dauert er laut Messprotokoll höchstens 10 min Spielzeit
   **And** die Dauer ist im Epic notiert.

10. **Pause in 4a** (R13)
    **Given** Phase 4a
    **When** der Spieler pausiert oder ein Menü offen ist
    **Then** läuft keine Spielzeit, und kein Auto-Kampf wird entschieden
    **And** die Tasten 1/2/3 schalten das Tempo.

## Boundaries

- Must not change: Aufbrüche 1→2 und 2→3, Phase 1 bis 3 aus Story 1 und 2.
- Schwarm und Händlervolk, die vollständige Verb-Set-Zuordnung und KI über Minimalverhalten hinaus gehören E4 und E5; die vollständige Darstellung der Chronik gehört E6.

## References

- parent — _bmad-output/initiative-ad-astra-mvp/tickets/epic-regelkern-und-durchstich/epic-regelkern-und-durchstich.md, Requirements R3, R4, R8, R11, R12, R13
- architecture — _bmad-output/initiative-ad-astra-mvp/arch-spine-ad-astra/arch-spine-ad-astra.md, AD-3, AD-8, AD-9, AD-10, Contract index (Chronik-Eintrag, Verb-Set-Zuordnung, Weltmodell)
- source — _bmad-output/gdd-ad-astra/gdd-ad-astra.md, Phasenübergänge, Win/Loss Conditions, M9 Verb-Sets in Phase 4a (Auto-Kampf)

## Notes

- Decision: 2026-12-06 — Der Text zur Niederlage folgt jetzt Story 4: Statt ins Hauptmenü führt sie zum Neustart ab dem Phasenbeginn-Stand (Retro E1 F19, A7).
