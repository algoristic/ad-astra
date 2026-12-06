---
type: epic
title: "Regelkern und Durchstich"
parent: initiative-ad-astra-mvp
covers: [R1]
sources:
  - _bmad-output/initiative-ad-astra-mvp/initiative-ad-astra-mvp.md
  - _bmad-output/gdd-ad-astra/epics.md
  - _bmad-output/gdd-ad-astra/gdd-ad-astra.md
companions:
  - _bmad-output/initiative-ad-astra-mvp/arch-spine-ad-astra/arch-spine-ad-astra.md
after: []
refined: true
risk: high
status: done
---

# Regelkern und Durchstich

## Description

Der Durchstich zuerst (GDD-D21): Alle vier Phasen sind als graue Minimal-Loops auf einem soliden, getesteten Regelkern verkettet. Ab hier sind „Nichts geht verloren“ (Säule 2) und das Festschreiben der Achsen (Säule 3) erlebbar. E1 legt das Gerüst aller Pakete, alle epic-übergreifenden Verträge und die CI mit Deployment an, auf denen E2–E6 aufbauen.

## Outcome

Der Entwickler spielt im Browser einen grauen Durchlauf von der Zelle bis zur Nachbar-Kontrolle und sieht, dass Achsen und Übertrag über alle Phasen ankommen.

## Requirements

- R1 (epics.md E1 Story 1; Spine AD-9): Ein neuer Durchlauf erhält einen frischen Seed, aus dem ein Weltmodell mit Karten, Rivalen und einem garantierten Antagonisten im Nachbarsystem entsteht (#85), und beginnt als Zelle in Phase 1; gleicher Seed ergibt in jeder Phase dieselbe Startwelt.
- R2 (epics.md E1 Story 2; gdd-ad-astra.md Phasenübergänge): Ist eine Phasenbedingung erfüllt, zeigt das Spiel einen Hinweis; aufgebrochen wird nur, wenn der Spieler es auslöst.
- R3 (epics.md E1 Story 3; GDD-D26, #18, #19): Beim Aufbruch zieht die Kamera ca. 3 s zurück; der Aufbruch-Dialog zeigt, was neu möglich wird, nicht genommene Abzweigungen ausgegraut mit Fragezeichen, und sammelt die Aufbruch-Entscheidungen (Grundpunkte bei 1→2 und 2→3, Wahl bei Werte-Gleichstand 3→4a).
- R4 (epics.md E1 Story 4; Spine AD-8): Jeder Aufbruch schreibt die Achse fest (Körperbau 1→2, Kommunikation 2→3, Werte 3→4a), und der Übertrag kommt über `exit`/`enter` in der nächsten Phase an; die Berechnung nach der GDD-Tabelle liefern E2–E4.
- R5 (epics.md E1 Graue Minimal-Loops): Phase 1 grau: Die Zelle schwimmt mit PT1-Werten, frisst und erzeugt Nachwuchs; im Editor-Stub wählt der Spieler den Körperbauplan und fügt ein Bauteil hinzu.
- R6 (epics.md E1 Graue Minimal-Loops): Phase 2 grau: Eine Gruppe folgt dem Spieler, und er wählt ein Kommunikationsorgan.
- R7 (epics.md E1 Graue Minimal-Loops; gdd-ad-astra.md Win/Loss Conditions): Phase 3 grau: ein Rivale, ein Zeitalter-Aufstieg mit Verteilung der Werte-Punkte und Eroberung seiner Siedlung; Verlust der Heimatsiedlung verliert die Phase.
- R8 (epics.md E1 Graue Minimal-Loops; gdd-ad-astra.md M9): Phase 4a grau: eine Welt und der Antagonist, Basis-Verben Flotte und Invasion mit Auto-Kampf, Verb-Set-Zuordnung als Platzhalter, das Verb-Set des Antagonisten als Platzhalter per Seed im Weltmodell; Kontrolle über die Heimatwelt des Antagonisten ist der Sieg, Verlust der eigenen Heimatwelt die Niederlage.
- R9 (epics.md E1 Speziesmodell; Spine AD-10, AD-12): Ein Speziesmodell überdauert alle Phasen mit Körper (Bauteile mit Typ und Stufe, Erscheinung getrennt), drei Achsen mit Festschreib-Status, den Punktesystemen Werte und Aufstiegspfad mit Grund- und Neigungspunkten sowie Modifikatoren mit Quelle; Tests belegen die Rechenregel aus AD-10.
- R10 (epics.md E1 Stories 5–6; GDD-D8, GDD-D10, Spine AD-6): „Speichern & Beenden“ setzt genau dort fort, eine Niederlage in Phase 3 oder 4a startet ab dem Phasenbeginn-Stand neu, und unpassende Spielstände werden mit Hinweis verworfen.
- R11 (epics.md E1 Story 7; Spine INV-3): Der Wiederholungstest zeigt, dass gleicher Seed und gleiche Befehle denselben Endzustand und dasselbe Ergebnis des Auto-Kampfs ergeben.
- R12 (epics.md E1 Story 8; Spine Contract index): Der Regelkern legt Chronik-Einträge aller Kategorien aus gdd-ad-astra.md *Win/Loss Conditions* an, und am Ende listet eine Roh-Chronik als Text alle Festschreibungen und Punkte.
- R13 (gdd-ad-astra.md Controls and Input): Jede Phase hat eine Pause, auch ein offenes Menü oder der offene Editor pausiert, und die Tasten sind frei belegbar.
- R14 (Spine Structural seed and operations, Durchsetzung der Konventionen): Das Repo ist ein pnpm-Workspace mit allen Paketen; die CI prüft Typen, Formatierung und Lint mit allen Regeln, führt Vitest, Build und Playwright-Rauchtest aus und deployt auf Pages, wobei ein roter Schritt das Deployment verhindert.
- R15 (Spine Design paradigm and boundaries, Messpunkte): Das Referenzgerät ist festgelegt, das FPS-Overlay ist im Entwicklungsmodus an und im Produktions-Build per URL-Schalter zuschaltbar, und das Messprotokoll-Gerüst (Seed, Spielzeit je Phase, Ladezeit, Phasenwechsel, Fortsetzen) liegt in IndexedDB.

## Done when

- Über den Pages-Link aus `main` dauert ein grauer Durchlauf von der Zelle bis zur Nachbar-Kontrolle ≤ 10 min, und die Roh-Chronik listet alle drei festgeschriebenen Achsen und alle Punkte.
- „Speichern & Beenden“ setzt genau dort fort; eine Niederlage in Phase 3 oder 4a startet ab dem Phasenbeginn-Stand neu; unpassende Spielstände werden mit Hinweis verworfen.
- Der Wiederholungstest ist grün: Aufgezeichnete Befehle mit Seed ergeben denselben Endzustand und dasselbe Ergebnis des Auto-Kampfs.
- Die CI (Typprüfung, Formatter, Lint mit allen Regeln aus *Durchsetzung der Konventionen*, Vitest, Build, Playwright-Rauchtest) verhindert bei Rot das Deployment.
- Das Referenzgerät ist festgelegt; FPS-Overlay und Messprotokoll-Gerüst laufen, und Ladezeit, Phasenwechsel und Fortsetzen sind einmal gemessen (OKR-3 bis OKR-5).

## Boundaries

- Out: Feel-Tuning über die PT1-Werte hinaus, echte Grafik, Schwarm und Händlervolk, KI über Minimalverhalten hinaus (epics.md E1).
- Gehört den Geschwistern: die ausgearbeiteten Regeln jeder Phase samt `exit`/`enter` (E2–E5); die vollständige Darstellung der Chronik (E6). E1 legt alle Kategorien der Chronik-Einträge im Regelkern an und zeigt sie nur roh.
- Verb-Set-Zuordnung nur als Platzhalter; vollständig in E4.

## References

- parent — _bmad-output/initiative-ad-astra-mvp/initiative-ad-astra-mvp.md, Requirements R1
- source — _bmad-output/gdd-ad-astra/epics.md, E1: Regelkern und Durchstich
- source — _bmad-output/gdd-ad-astra/gdd-ad-astra.md, Phasenübergänge, Win/Loss Conditions, Controls and Input
- architecture — _bmad-output/initiative-ad-astra-mvp/arch-spine-ad-astra/arch-spine-ad-astra.md, Capability map (E1), AD-1–AD-3, AD-5–AD-13, Consistency conventions, Contract index, Structural seed and operations

## Messwerte

Gemessen auf dem Referenzgerät im Produktions-Build über den Pages-Link (OKR-3 bis OKR-5). Build und Bedingungen stehen je Zeile. Lokale Werte (localhost, Retro F3) stehen nur zum Vergleich da und belegen nichts.

| Messpunkt | Ziel | Wert (Pages) | Bedingungen | Story |
|---|---|---|---|---|
| Ladezeit bis Hauptmenü (`loadToMenuMs`) | ≤ 10 s (OKR-3) | 194 ms (Median aus 5; Spanne 171–255 ms; erster Lauf nach Deploy 529 ms) | Pages, Stand 1.1; kalter Cache, frisches Browser-Profil, 50 Mbit/s Download, 10 Mbit/s Upload, 20 ms Latenz. Zusätzlich 513 ms am 2026-12-06 um 05:32:06Z auf Pages, Build `5dc03f5`, ungedrosselt, Cache-Zustand nicht protokolliert | 1.1 |
| Phasenwechsel (`departToControlMs`) | ≤ 5 s (OKR-4) | 3045 ms (Median aus 3; Spanne 3040–3045 ms; 1→2 3045, 2→3 3040, 3→4a 3045 ms), davon 3000 ms Kamera-Rückzug | Pages, Build `5dc03f5` (CI-Lauf 47613244425, Deploy 05:32:00Z); 1 Durchlauf am 2026-12-06 (Seed 2446917440), ungedrosselt. Lokal zum Vergleich: 3036 ms (Median aus 7) | 1.2 |
| Durchlauf Zelle bis Sieg (Summe `playTimeMs` + `departToControlMs`) | ≤ 10 min | 4:48 min (Seed 2446917440: p1 58 s, p2 14 s, p3 39 s, p4a 167 s, 3 Phasenwechsel 9 s); Sieg vom Nutzer bestätigt | Pages, Build `5dc03f5`; Start 05:32:17Z am 2026-12-06, ungedrosselt. Lokal zum Vergleich: 7:46 min (Seed 1896238172, Sieg) | 1.3 |
| Fortsetzen (`resumeToControlMs`) | ≤ 2 s (OKR-5) | 222 ms (1 Messung, 2026-12-06 um 05:35:02Z) | Pages, Build `5dc03f5`; Speichern & Beenden, Neuladen, Fortsetzen im Durchlauf mit Seed 2446917440. Lokal zum Vergleich: 67 ms (Median aus 4) | 1.4 |

## Notes

- Decision: 2026-12-05 — Die Angular-Probe in Story 1.1 ist bestanden: Die App bindet `core` und `render` aus dem Quellcode ein, auch mit Einstiegspunkten je Phase. Festgehalten in `docs/decisions/adr-workspace-pakete-aus-dem-quellcode-einbinden.md` (ersetzt die Annahme aus der Spine-Open-question).
- Decision: 2026-12-05 — Story 1.1 hat festgelegt: Vertragsfelder im Bauplan 1.1, höchstens 8 Ticks je Frame mit Verwerfen des Rückstaus, ESLint mit typescript-eslint und Prettier als Werkzeuge, Referenzgerät lokal (siehe unten). Begründung im Plan 1.1, Design Notes (ersetzt die Annahme aus *Explicitly deferred decisions* im Spine).
- Assumption: Die grauen Phasen nutzen vereinfachte Aufbruch-Bedingungen als Inhaltswerte, damit ein Durchlauf ≤ 10 min bleibt; die Bedingungen aus dem GDD bringen E2–E5.
- Decision: 2026-12-05 — Kein `prd-epic` für E1: epics.md und GDD klären die Spielerseite, der Spine die Technik. Bei Hobby-Stakes keine eigenen UX- oder Architektur-Companions für E1.
- Decision: 2026-12-05 — E1 wird in vier Stories geschnitten, eine geordnete Spur ohne parallele Arbeit: (1) Durchlauf startet in Phase 1 mit dem ganzen Gerüst, (2) Aufbruch 1→2→3 mit Phase 2 und 3 grau, (3) Phase 4a bis Sieg mit Roh-Chronik, (4) Speichern & Beenden und Phasenbeginn-Neustart zuletzt, weil beide Stände erst mit allen Phasen und beiden Niederlagen prüfbar sind. Story 1 bleibt trotz Größe eine Story, weil vorher kein Ablauf durchgehend prüfbar ist.
- Decision: 2026-12-05 — E1 liefert das Verb-Set des Antagonisten als Platzhalter per Seed im Weltmodell (R8, Story 3), weil E5 es laut seinem `after` von E1 erwartet (Spine AD-9).
- Decision: 2026-12-05 — Alle vier Stories werden jetzt als Refined Stories ausgearbeitet; nur Story 1 bekommt `plan_checkpoint` (Angular-Probe, Vertragsfelder, Werkzeuge).
- Decision: 2026-12-05 — Das Referenzgerät ist festgelegt (Modell, Grafik, Browser, Version). Weil das Repository öffentlich ist, stehen die Gerätedaten nur beim Entwickler lokal in `_bmad-output/initiative-ad-astra-mvp/reference-device.local.md`, das per `.git/info/exclude` nie committet wird.
- Decision: 2026-12-06 — Die Messwerte-Tabelle zeigt jetzt die Pages-Reihe nach dem Deploy von `5dc03f5` (Retro A2, F3). Origin ist Pages (Angabe des Nutzers). Dass der Build `5dc03f5` ist, zeigt der Zeitpunkt: Das Deploy endete um 05:32:00Z, die Ladung war um 05:32:06Z, und seitdem hat sich am Spielcode nichts geändert. Die früheren Werte von 1.2–1.4 liefen lokal und stehen nur noch zum Vergleich da.
- Decision: 2026-12-06 — Die Pages-Reihe nach dem Deploy von `5dc03f5` lief auf dem Referenzgerät (Bestätigung des Nutzers).
- Decision: 2026-12-06 — Der Nutzer hat am Ende des Pages-Laufs mit Seed 2446917440 gesehen, dass die Roh-Chronik alle drei festgeschriebenen Achsen und alle Punkte listet. Das belegt *Done when* 1 zusammen mit `chronicle.test.ts`.
- Decision: 2026-12-06 — Die Stories 1.2–1.4 wurden zusammen gepusht und erst mit `5dc03f5` grün deployt (CI-Lauf 47613244425). Für E1 gilt das als Done-Beleg. Ab E2 wird jede Story einzeln gepusht (Retro E1 A8).
- Decision: 2026-12-06 — Die Ladezeit wird auf `5dc03f5` nicht unter OKR-3-Bedingungen nachgemessen. Gedrosselt waren es auf Stand 1.1 194 ms, ungedrosselt auf `5dc03f5` 513 ms, das Ziel ist 10 s. E6 misst den Gesamtstand.
- Decision: 2026-12-06 — Epic E1 ist abgeschlossen. Die Abschlussprüfung gegen Requirements und *Done when* ist bestanden, der Nutzer hat bestätigt. Offen und zugeordnet bleiben Retro A3 (erste E2-Story), A4, A5, A6, A8 und A9.
