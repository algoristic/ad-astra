---
id: 1
type: story
title: "Ein Durchlauf startet als graue Zelle in Phase 1"
parent: epic-regelkern-und-durchstich
covers: [R1, R5, R9, R13, R14, R15]
after: []
refined: true
hitl: true
risk: high
---

# Ein Durchlauf startet als graue Zelle in Phase 1

## Description

Über den Pages-Link aus `main` startet der Spieler einen Durchlauf mit frischem Seed und schwimmt, frisst und vermehrt sich als graue Zelle; im Editor-Stub wählt er Körperbauplan und ein Bauteil. Workspace, CI mit Deployment, Regelkern, Spielschleife und Messpunkte entstehen hier für alle folgenden Stories, und der Entwickler legt Referenzgerät, Repo und Pages fest.

Die Story ist der erste Teil des Durchstichs (Epic R1, R5, R9, R13–R15): Sie legt alle Pakete und Verträge an, die das Epic für E2–E6 zusagt, und füllt sie so weit, dass Phase 1 grau spielbar ist. Phase 2 bis 4a hängen sich in Story 2 und 3 an dieselben Schnittstellen.

## Requirements

1. **Neuer Durchlauf mit frischem Seed** (R1)
   **Given** das Hauptmenü über den Pages-Link
   **When** der Spieler einen neuen Durchlauf startet
   **Then** sieht er seine graue Zelle in Phase 1
   **And** das Messprotokoll enthält einen Seed, der sich vom Seed des vorigen Durchlaufs unterscheidet.

2. **Gleicher Seed, gleiche Welt** (R1)
   **Given** zwei Weltmodelle, im Test aus demselben festen Seed erzeugt
   **When** beide verglichen werden, ebenso die daraus erzeugte Karte von Phase 1
   **Then** sind beide gleich, mit Rivalen und genau einem Antagonisten im Nachbarsystem
   **And** ein anderer Seed ergibt eine andere Karte von Phase 1.

3. **Schwimmen mit PT1-Werten** (R5)
   **Given** die Zelle in Phase 1
   **When** der Spieler Schub gibt und dreht, mit Tastatur und mit gehaltener Maustaste
   **Then** bewegt sich die Zelle träge mit Höchsttempo, Widerstand, Drehträgheit und Strömung aus den PT1-Werten
   **And** diese Werte liegen als Startwerte in den Inhalten, nicht im Code.

4. **Fressen und Nachwuchs** (R5)
   **Given** die Zelle in Phase 1 neben Nahrung
   **When** der Spieler frisst, bis die Energie für Nachwuchs reicht, und dann Nachwuchs erzeugt
   **Then** steigt die Energie beim Fressen, und ein Nachkomme der nächsten Generation entsteht
   **And** unterhalb der nötigen Energie wird der Befehl „Nachwuchs“ mit Grund abgelehnt, und der Zustand bleibt unverändert.

5. **Editor-Stub** (R5, R9)
   **Given** der Editor-Stub ist offen
   **When** der Spieler einen Körperbauplan wählt und ein Bauteil hinzufügt
   **Then** trägt die Spezies den gewählten Körperbauplan, noch nicht festgeschrieben, und das Bauteil mit Typ und Stufe
   **And** die Erscheinung des Bauteils liegt getrennt davon und ändert keinen Regelwert.

6. **Speziesmodell und Rechenregel** (R9)
   **Given** das Speziesmodell mit Körper, drei Achsen mit Festschreib-Status, den Punktesystemen Werte und Aufstiegspfad mit Grund- und Neigungspunkten und Modifikatoren mit Quelle
   **When** die Vitest-Suite des Regelkerns ohne Darstellung läuft
   **Then** belegen Tests die Rechenregel aus AD-10, auch mit gemischten `add`- und `pct`-Modifikatoren und mehreren Stufen einer Quelle
   **And** ein Modifikator ohne Quelle wird von Schema und Typprüfung abgewiesen.

7. **Pause und Tastenbelegung** (R13)
   **Given** Phase 1 läuft
   **When** der Spieler pausiert, das Menü öffnet oder den Editor-Stub öffnet
   **Then** bewegt sich nichts, und die Spielzeit im Messprotokoll steht still
   **And** belegt der Spieler eine Taste um, wirkt die neue Taste nach einem Neuladen der Seite noch, und die alte wirkt nicht mehr.

8. **CI mit Deployment** (R14)
   **Given** ein Push auf `main`
   **When** die CI läuft
   **Then** prüft sie Typen, Formatierung und Lint mit allen Regeln aus *Durchsetzung der Konventionen*, führt Vitest, Build und den Playwright-Rauchtest aus (App startet, Durchlauf beginnt in Phase 1) und deployt auf Pages
   **And** ein Push mit einem Verstoß gegen eine Lint-Regel des Regelkerns, z. B. `Math.random` in `core`, macht die CI rot, und Pages bleibt auf dem vorigen Stand.

9. **Konventionen abgesichert** (R14)
   **Given** die Liste *Durchsetzung der Konventionen* im Spine
   **When** jede Zeile mit einem absichtlichen Verstoß geprüft wird
   **Then** schlägt die genannte Lint-Regel, Typprüfung, Schema-Prüfung oder der Konventionstest fehl
   **And** dazu gehört der Test, dass Spielzustand → JSON → zurück denselben Zustand ergibt.

10. **Referenzgerät und FPS-Overlay** (R15)
    **Given** der Produktions-Build über den Pages-Link
    **When** der Entwickler den URL-Schalter für das Overlay setzt
    **Then** zeigt das Overlay FPS und Rechenzeit je Tick, im Entwicklungsmodus ist es immer an
    **And** das Referenzgerät ist mit Modell, Grafik, Browser und Version notiert, lokal beim Entwickler (Decision 2026-12-05 im Epic).

11. **Messprotokoll-Gerüst** (R15)
    **Given** ein Durchlauf in Phase 1
    **When** der Spieler die Seite neu lädt
    **Then** enthält das Messprotokoll in IndexedDB den Seed, die Spielzeit in Phase 1 und die Ladezeit bis zum Hauptmenü
    **And** auf dem Referenzgerät ist die Ladezeit einmal mit kaltem Cache gemessen und im Epic notiert (Ziel OKR-3 ≤ 10 s).

## Boundaries

- Keine Phase außer Phase 1 ist spielbar; Aufbruch, Speichern und Chronik kommen in Story 2 bis 4.
- Feel-Tuning über die PT1-Werte hinaus gehört E2.
- Kamera, Auswahl und Tastenbelegung liegen außerhalb des Spielzustands.

## References

- parent — _bmad-output/initiative-ad-astra-mvp/tickets/epic-regelkern-und-durchstich/epic-regelkern-und-durchstich.md, Requirements R1, R5, R9, R13, R14, R15
- architecture — _bmad-output/initiative-ad-astra-mvp/arch-spine-ad-astra/arch-spine-ad-astra.md, Structural seed and operations, Consistency conventions, Contract index, Design paradigm and boundaries (Messpunkte), AD-1–AD-3, AD-5–AD-7, AD-9–AD-13
- source — _bmad-output/prototypes/p1-schwimmgefuehl.md, Werte, die sich richtig anfühlen
- source — _bmad-output/gdd-ad-astra/gdd-ad-astra.md, Controls and Input

## Notes

- Decision: 2026-12-05 — `plan_checkpoint`: Der Entwickler gibt den Bauplan frei, bevor gebaut wird (Angular-Probe, Vertragsfelder, Werkzeuge).
- Schritte des Entwicklers (hitl): GitHub-Repo und Pages einrichten; Referenzgerät wählen und lokal notieren; Ladezeit auf dem Referenzgerät messen.
- Prüfung über die Kriterien hinaus (hohes Risiko): Vor dem Bauplan die Angular-Probe aus den Epic-Notes ausführen und das Ergebnis im Plan festhalten; dabei bindet die App `core` und `render` mit einem Einstiegspunkt je Phase ein.
- Die Vertragsfelder, das Lint- und Formatter-Werkzeug und die Obergrenze N Ticks je Frame legt diese Story fest (Epic Notes); was sie festlegt, steht im Bauplan.
- Decision: 2026-12-06 — AC10: Das Referenzgerät steht nur lokal in `reference-device.local.md`, weil das Repository öffentlich ist (Decision 2026-12-05 im Epic; Retro E1 F19, A7).
- Decision: 2026-12-06 — AC8: Den absichtlich roten Lint-Push gab es nicht. Als Beleg, dass ein roter Lauf das Deployment verhindert, gilt CI-Lauf 47611352460 (rot, Pages blieb auf dem vorigen Stand). Retro E1 F4, A7.
