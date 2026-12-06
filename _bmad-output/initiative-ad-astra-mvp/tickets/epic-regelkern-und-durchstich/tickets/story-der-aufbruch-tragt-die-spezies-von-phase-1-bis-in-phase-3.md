---
id: 2
type: story
title: "Der Aufbruch trägt die Spezies von Phase 1 bis in Phase 3"
parent: epic-regelkern-und-durchstich
covers: [R2, R3, R4, R6, R7, R13, R15]
after: [1]
refined: true
hitl: false
risk: medium
---

# Der Aufbruch trägt die Spezies von Phase 1 bis in Phase 3

## Description

Der Spieler bricht nach einem Hinweis selbst auf, erlebt Kamera-Rückzug und Aufbruch-Dialog, und Körperbau und Kommunikation kommen festgeschrieben in der grauen Phase 2 (Gruppe folgt) und der grauen Phase 3 (Rivale, Aufstieg, Eroberung) an. Baut auf Story 1 auf; Story 3 nutzt den Aufbruch-Ablauf für 3→4a, Story 4 die Phasenwechsel für den Phasenbeginn-Stand.

Die Story liefert den Phasenrahmen des Epics für die Übergänge 1→2 und 2→3 (R2–R4) und die grauen Phasen 2 und 3 (R6, R7). Die vereinfachten Aufbruch-Bedingungen der grauen Phasen sind Inhaltswerte (Epic Notes); die GDD-Berechnung des Übertrags liefern E2 und E3.

## Requirements

1. **Hinweis statt automatischem Aufbruch** (R2)
   **Given** die graue Phase 1 und eine erfüllte Aufbruch-Bedingung
   **When** der Spieler weiterspielt, ohne aufzubrechen
   **Then** zeigt das Spiel einen Hinweis, dass ein Aufbruch möglich ist, und die Phase läuft weiter
   **And** ein Aufbruch-Befehl vor erfüllter Bedingung wird mit Grund abgelehnt, und der Zustand bleibt unverändert.

2. **Aufbruch-Inszenierung** (R3)
   **Given** eine erfüllte Aufbruch-Bedingung in Phase 1 bzw. Phase 2
   **When** der Spieler den Aufbruch auslöst
   **Then** zieht die Kamera ca. 3 s sichtbar zurück, dann erscheint die Ansicht der nächsten Phase
   **And** bei 2→3 wechselt die Darstellung von der Draufsicht zur Isometrie.

3. **Aufbruch-Dialog** (R3)
   **Given** der Aufbruch-Dialog bei 1→2 bzw. 2→3
   **When** der Dialog erscheint
   **Then** zeigt er, was die Spezies in der nächsten Phase neu kann, und die nicht genommenen Abzweigungen ausgegraut mit Fragezeichen
   **And** der Spieler verteilt dort die Grundpunkte des Übergangs, und erst dann lässt sich der Aufbruch bestätigen.

4. **Achse festgeschrieben, Übertrag kommt an** (R4)
   **Given** ein bestätigter Aufbruch 1→2 bzw. 2→3
   **When** die nächste Phase beginnt
   **Then** ist Körperbau (1→2) bzw. Kommunikation (2→3) in der Spezies festgeschrieben und lässt sich nicht mehr ändern
   **And** Körper, verteilte Grundpunkte und Übertrag sind in der neuen Phase vorhanden, und ein Vitest-Test belegt für jeden Übergang, dass `enter` den Übertrag aus `exit` übernimmt.

5. **Phase 2 grau** (R6)
   **Given** die graue Phase 2
   **When** der Spieler sich bewegt und ein Kommunikationsorgan wählt
   **Then** folgt ihm eine Gruppe
   **And** das gewählte Organ steht in der Spezies und wird beim Aufbruch 2→3 als Kommunikation festgeschrieben.

6. **Phase 3 grau: Aufstieg und Eroberung** (R7)
   **Given** die graue Phase 3 mit einem Rivalen
   **When** der Spieler einen Zeitalter-Aufstieg auslöst, dabei die Werte-Punkte verteilt und die Siedlung des Rivalen erobert
   **Then** stehen die verteilten Punkte im Punktesystem Werte der Spezies
   **And** der Rivale gilt als übernommen.

7. **Phase 3 verloren** (R7)
   **Given** die graue Phase 3
   **When** der Rivale die Heimatsiedlung des Spielers einnimmt
   **Then** ist die Phase verloren, und das Spiel zeigt die Niederlage
   **And** die Phase lässt sich ab dem Phasenbeginn-Stand neu starten (geliefert von Story 4; vorher führte die Niederlage zurück ins Hauptmenü).

8. **Pause in den neuen Phasen** (R13)
   **Given** Phase 2, Phase 3 oder der offene Aufbruch-Dialog
   **When** der Spieler pausiert oder ein Menü offen ist
   **Then** läuft keine Spielzeit
   **And** in Phase 3 schalten die Tasten 1/2/3 das Tempo, und die Spielzeit läuft entsprechend schneller.

9. **Phasenwechsel gemessen** (R15)
   **Given** ein Aufbruch auf dem Referenzgerät im Produktions-Build
   **When** der Spieler den Aufbruch bestätigt
   **Then** enthält das Messprotokoll die Dauer vom Aufbruch bis zur Steuerbarkeit und die Spielzeit jeder beendeten Phase
   **And** der Phasenwechsel ist einmal gemessen und im Epic notiert (Ziel OKR-4 ≤ 5 s).

## Boundaries

- Must not change: Schwimmen, Fressen, Nachwuchs, Editor-Stub und Pause in Phase 1 aus Story 1.
- Eine Phase liest nie den Zustand einer anderen Phase; Verbindung nur über den Übertrag.
- Die Berechnung des Übertrags nach der GDD-Tabelle und die echten Aufbruch-Bedingungen gehören E2 und E3.

## References

- parent — _bmad-output/initiative-ad-astra-mvp/tickets/epic-regelkern-und-durchstich/epic-regelkern-und-durchstich.md, Requirements R2, R3, R4, R6, R7, R13, R15
- architecture — _bmad-output/initiative-ad-astra-mvp/arch-spine-ad-astra/arch-spine-ad-astra.md, AD-8, AD-13, Contract index (Übertrag, Achsen- und Pfad-Optionen mit Freischaltungen)
- source — _bmad-output/gdd-ad-astra/gdd-ad-astra.md, Phasenübergänge, Win/Loss Conditions, Controls and Input

## Notes

- Decision: 2026-12-06 — Der Text zur Niederlage folgt jetzt Story 4: Statt ins Hauptmenü führt sie zum Neustart ab dem Phasenbeginn-Stand (Retro E1 F19, A7).
