---
id: 4
type: story
title: "Speichern & Beenden und Neustart ab Phasenbeginn"
parent: epic-regelkern-und-durchstich
covers: [R10, R15]
after: [3]
refined: true
hitl: false
risk: medium
---

# Speichern & Beenden und Neustart ab Phasenbeginn

## Description

Der Spieler beendet in jeder Phase mit „Speichern & Beenden“ und setzt genau dort fort; nach einer Niederlage in Phase 3 oder 4a startet die Phase ab dem Phasenbeginn-Stand neu, und unpassende Spielstände werden mit Hinweis verworfen. Nutzt die Phasenwechsel aus Story 2 und die Niederlage in 4a aus Story 3.

Die Story liefert die beiden Speicherstände des Epics (R10) und die letzte Messung aus R15. Sie ersetzt die vorläufige Rückkehr ins Hauptmenü nach einer Niederlage aus Story 2 und 3.

## Requirements

1. **Speichern & Beenden und Fortsetzen** (R10)
   **Given** ein laufender Durchlauf in Phase 1, 2, 3 oder 4a
   **When** der Spieler im Menü „Speichern & Beenden“ wählt, die Seite schließt, sie wieder öffnet und fortsetzt
   **Then** steht er in derselben Phase mit demselben Spielzustand, Seed und Befehlsprotokoll wie beim Beenden
   **And** ein Vitest-Test belegt für jede Phase: Spielstand schreiben und laden ergibt denselben Zustand, und die Simulation läuft danach gleich weiter wie ohne Unterbrechung.

2. **Ein Fortsetzen-Stand** (R10)
   **Given** ein vorhandener Fortsetzen-Stand
   **When** der Spieler erneut „Speichern & Beenden“ wählt
   **Then** ersetzt der neue Stand den alten; es gibt keine Auswahl mehrerer Stände
   **And** der Phasenbeginn-Stand bleibt davon unberührt.

3. **Phasenbeginn-Stand** (R10)
   **Given** ein bestätigter Aufbruch
   **When** die neue Phase beginnt
   **Then** schreibt das Spiel automatisch einen Phasenbeginn-Stand dieser Phase.

4. **Neustart nach Niederlage in Phase 3 oder 4a** (R10)
   **Given** ein Durchlauf in Phase 3 bzw. 4a
   **When** der Spieler die Heimatsiedlung bzw. die Heimatwelt verliert
   **Then** startet die Phase ab dem Phasenbeginn-Stand neu, mit der Spezies und Welt vom Phasenbeginn
   **And** das Messprotokoll bleibt erhalten und verzeichnet den Neustart.

5. **Unpassender Spielstand** (R10)
   **Given** ein Spielstand mit anderer Formatversion oder einem Fehler gegen das Schema
   **When** der Spieler fortsetzen will
   **Then** verwirft das Spiel den Stand mit einem Hinweis und bietet einen neuen Durchlauf an
   **And** Tastenbelegung und Messprotokoll bleiben erhalten.

6. **Fortsetzen gemessen** (R15)
   **Given** ein Fortsetzen-Stand auf dem Referenzgerät im Produktions-Build
   **When** der Spieler fortsetzt
   **Then** enthält das Messprotokoll die Dauer des Fortsetzens
   **And** sie ist einmal gemessen und im Epic notiert (Ziel OKR-5 ≤ 2 s).

## Boundaries

- Must not change: Ablauf und Ergebnis eines Durchlaufs ohne Speichern aus Story 1 bis 3; der Wiederholungstest bleibt grün.
- Keine Migration alter Stände und kein manuelles Laden beliebiger Stände.
- Kamera, Auswahl und Hover gehören nicht in den Spielstand.

## References

- parent — _bmad-output/initiative-ad-astra-mvp/tickets/epic-regelkern-und-durchstich/epic-regelkern-und-durchstich.md, Requirements R10, R15
- architecture — _bmad-output/initiative-ad-astra-mvp/arch-spine-ad-astra/arch-spine-ad-astra.md, AD-6, AD-13, Consistency conventions (Spielstände), Design paradigm and boundaries (Messpunkte)
- source — _bmad-output/gdd-ad-astra/gdd-ad-astra.md, Win/Loss Conditions (Niederlage, Speichern)
- source — _bmad-output/gdd-ad-astra/decision-log.md, GDD-D8, GDD-D10
