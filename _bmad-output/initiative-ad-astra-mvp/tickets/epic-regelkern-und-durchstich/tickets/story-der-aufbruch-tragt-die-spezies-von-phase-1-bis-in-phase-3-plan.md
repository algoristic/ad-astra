---
title: 'Story 1.2 – Der Aufbruch trägt die Spezies von Phase 1 bis in Phase 3'
type: feature
ticket: '2'
created: '2026-12-05'
status: ready-for-dev
baseline_revision: ''
route: full
route_source: auto
risk: medium
review: ''
review_source: ''
lenses_ran: []
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/initiative-ad-astra-mvp/arch-spine-ad-astra/arch-spine-ad-astra.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Ein Durchlauf endet heute in Phase 1. Story 1.2 baut den Phasenrahmen (Bedingung, Hinweis, `run.depart`, `exit`/`enter`, Übertrag, Inszenierung, Dialog) und die grauen Phasen 2 und 3, damit Körperbau und Kommunikation festgeschrieben in Phase 3 ankommen.

**Approach:** `PhaseModule` bekommt `departure` (Bedingung) und `exit`. `run.depart` ist ein normaler Befehl über `dispatch`, der das von `app` vorab geladene Folgemodul nutzt. Die App wird von `P1Session` auf eine phasenneutrale `RunSession` umgebaut, die Phasenpakete (Kernmodul, Inhalte, Render-Modul, HUD-Werte) lazy lädt und die Inszenierung steuert.

## Boundaries & Constraints

**Always:** Spine AD-3, AD-5, AD-7, AD-8, AD-11, AD-13 und Glossar. Alle Spielwerte der grauen Phasen 2/3 und die vereinfachten Aufbruch-Bedingungen liegen in `packages/content`. `exit` und `enter` sind reine Funktionen: Sie verändern ihre Eingaben nicht. Eine Phase liest nie den Zustand einer anderen; die Verbindung läuft nur über `transitions/`. Phase 1 verhält sich wie in Story 1.1 (alle bestehenden Tests bleiben grün).

**Never:** Übertrag nach GDD-Tabelle und echte Aufbruch-Bedingungen (E2, E3); Editor in Phase 2 (E3); Aufbruch 3→4a, Verb-Set, Chronik (1.3); Spielstände und Neustart ab Phasenbeginn (1.4); Kamera schwenken und Zoom in Phase 3 (E4); Neigungspunkte (E2–E4). Nichts stagen oder committen.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|---|---|---|---|
| Zu früh aufbrechen | `run.depart` vor erfüllter Bedingung | Zustand unverändert (Deep-Equal) | Grund der Phase, z. B. `p1.departure.complexity` |
| Folgephase fehlt | Bedingung erfüllt, Modul nicht vorbereitet | unverändert | `run.departure.notPrepared` |
| Punkte falsch verteilt | Summe ≠ Grundpunkte des Übergangs oder negativ | unverändert | `run.departure.points` |
| Aufbruch 1→2 | Bedingung erfüllt, Punkte korrekt | `bodyPlan.locked`, Grundpunkte gutgeschrieben, `phase.id = 'p2'`, Körper unverändert | — |
| Achse gesperrt | `editor.setBodyPlan` bzw. `p2.setCommunication` nach dem Festschreiben | unverändert | `editor.bodyPlan.locked` / `p2.communication.locked` |
| Aufstieg | `p3.ageUp` mit korrekter Werte-Verteilung | Werte-Grundpunkte erhöht, Zeitalter `village` | falsche Summe `p3.ageUp.points`; zweites Mal `p3.ageUp.maxAge` |
| Eroberung | ≥ 1 eigene, keine fremde Einheit im Radius für `holdSeconds` | `rival.takenOver = true`, Phase läuft weiter | — |
| Heimat verloren | gleiche Regel für den Rivalen an der Heimatsiedlung | `outcome = 'lost'`, keine Ticks mehr wirksam | weitere `p3.*`: `p3.lost` |
| Tempo | Taste 1/2/3 in Phase 3 | 1×/2×/3× Ticks je Spielsekunde, höchstens 8 je Frame | in Phase 1/2 ohne Wirkung |

</frozen-after-approval>

## Code Map

- `packages/core/src/phases/phase-module.ts` -- Schnittstelle erweitern (`departure`, `exit`); `PhaseEnterInput` bleibt.
- `packages/core/src/sim/run.ts` -- `ActivePhase` wird Union je Phase; `createRun` unverändert für p1; neu `prepareDeparture(run, module, content)` legt `run.next` ab (kein Spielzustand).
- `packages/core/src/sim/commands.ts` -- `isForActivePhase`: Bereich `run` gilt immer; `handle` bekommt `run.depart`. `EDITOR_PHASES` bleibt `['p1']`.
- `packages/core/src/sim/snapshot.ts` -- `Snapshot` wird Union nach `phaseId` mit `p1|p2|p3`-Sicht und `departure`-Status.
- `packages/core/src/schemas/{commands,run-state}.ts` -- Befehls- und Zustands-Unions erweitern; `streamKeySchema` deckt `p2`/`p3` bereits ab.
- `packages/core/src/species/species.ts` -- `setBodyPlan` als Vorbild für `setCommunication`; dort `lockAxis`, `addBasePoints`.
- `packages/core/src/phases/p1/*` -- nur `departure.ts`/`exit.ts` neu, Index ergänzen; Bewegung, Fressen, Nachwuchs unverändert.
- `packages/render/src/{render-module,p1/p1-render-module}.ts` -- Schnittstelle um `pullBack(progress)` und `worldToScreen` ergänzen; p1 setzt `camera.zoom`.
- `packages/app/src/app/phases/p1/p1-session.ts` -- wird aufgelöst: Schleife, Eingabe, Fläche gehen in die neue `RunSession`, der p1-Teil in `phases/p1/p1-phase.ts`.
- `packages/app/src/app/game-view.ts` -- HUD je Phase, Hinweis, Dialog, Inszenierung, Niederlage; Pausenlogik `syncPause` erweitern.
- `packages/app/src/input/input-controller.ts` -- Befehlspräfix je Phase (`p1.`/`p2.`), in p3 keine Bewegungsbefehle; Zeiger-Logik für p3 separat.
- `packages/app/src/input/{actions,key-bindings,key-bindings-service}.ts` -- neue Aktionen; gespeicherte Belegung ohne neue Aktionen mit Standard ergänzen statt verwerfen.
- `packages/app/src/app/loop/game-loop.ts` -- `speed` (1–3) multipliziert die gesammelte Zeit; `MAX_TICKS_PER_FRAME` bleibt.
- `packages/app/src/measurement/measurement-log.ts` -- `addPlayTime(phase)` gibt es; neu `recordPhaseChange`.
- `eslint.config.js` -- Phasenregeln greifen bereits für `p2`/`p3` in `core/src/phases`, `render/src`, `app/src/app/phases`; `transitions/` ist für Phasen erlaubt.
- `packages/core/test/fixtures.ts` -- eigene Testinhalte, um p2/p3 erweitern.

## Tasks & Acceptance

**Execution:**
- [ ] `packages/core/src/schemas/content/{p1-content,p2-content,p3-content,options}.ts` -- p1 um `departure { minComplexity, basePoints { ascensionPath } }`; p2/p3-Inhalte; Optionen mit Freischaltungen als Textschlüssel -- AD-11, Contract index
- [ ] `packages/core/src/transitions/{p1-p2,p2-p3}.ts`, `packages/core/src/schemas/{departure,p2-state,p3-state,commands,run-state}.ts` -- Übertrag-Schemas, `departureChoices`, Zustände, Befehle `run.depart`, `p2.*`, `p3.*` -- AD-8
- [ ] `packages/core/src/species/species.ts`, `packages/core/src/phases/phase-module.ts` -- `lockAxis`, `addBasePoints`, `setCommunication`; Schnittstelle mit `departure` und `exit`
- [ ] `packages/core/src/phases/p1/{departure,exit,index}.ts` -- Bedingung (Komplexität ≥ Inhaltswert, Körperbauplan gewählt), `exit` schreibt Körperbau fest, Punkte gut, Übertrag `{ bonusPartLevels: 0 }` -- R2, R4
- [ ] `packages/core/src/phases/p2/*`, `packages/core/src/p2.ts` -- Phase 2 grau: Bewegung, Anschluss im Radius, Gruppe folgt, `p2.setCommunication`, Bedingung, `exit` mit `{ gatherers }` -- R6, R4
- [ ] `packages/core/src/phases/p3/*`, `packages/core/src/p3.ts` -- Phase 3 grau: Einheiten, Bewegen, Nahkampf, Rivale greift nach Inhaltszeit an, Eroberung und Verlust per Halten, `p3.ageUp` -- R7
- [ ] `packages/core/src/sim/{run,commands,snapshot}.ts`, `packages/core/src/index.ts`, `packages/core/package.json` -- `prepareDeparture`, `run.depart`, Snapshot-Union, Einstiegspunkte `./p2`, `./p3` -- AD-8
- [ ] `packages/core/test/{departure,p2,p3,transitions}.test.ts`, `fixtures.ts` -- Matrix oben; je Übergang: `enter` übernimmt den Übertrag aus `exit`; `exit` verändert die Eingaben nicht; JSON-Rundlauf in p2/p3; Befehls-Namensmuster -- AC1, AC4–AC7
- [ ] `packages/content/{p1/p1-start-values,p2/p2-start-values,p3/p3-start-values,options}.json`, `package.json`, `test/content.test.ts` -- Werte siehe Design Notes, Schema-Prüfung
- [ ] `packages/render/src/render-module.ts`, `p1/p1-render-module.ts`, `p2/*`, `p3/*`, `package.json` -- `pullBack`, `worldToScreen`; p2 Draufsicht grau; p3 isometrisch grau mit Auswahlrahmen -- AC2, AD-13
- [ ] `packages/app/src/app/session/run-session.ts`, `packages/app/src/app/phases/{phase-bundle,phase-loader}.ts`, `phases/{p1,p2,p3}/*-phase.ts` -- Sitzung über Phasen; Vorladen beim ersten „bereit“; Inszenierung 3 s ohne Ticks, dann Modulwechsel -- AC2, OKR-4
- [ ] `packages/app/src/app/{game-view,departure-dialog,age-up-dialog,defeat-view}.ts`, `packages/app/src/texts/de/{common,departure,p2,p3}.ts` -- HUD je Phase, Hinweis, Dialog mit Punkteverteilung und ausgegrauten Abzweigungen, Niederlage → Hauptmenü -- AC1, AC3, AC5–AC7
- [ ] `packages/app/src/input/*`, `packages/app/src/app/loop/game-loop.ts`, `packages/app/test/{game-loop,key-bindings,input-prefix}.test.ts` -- Aktionen `depart` (B), `speed1/2/3` (Digit1–3), Leertaste zusätzlich Pause; Tempo; Belegung ergänzen -- AC8
- [ ] `packages/app/src/measurement/measurement-log.ts` -- `phaseChanges[{ from, to, departToControlMs }]`, Spielzeit je Phase -- AC9
- [ ] `e2e/smoke.spec.ts` -- unverändert grün; kein neuer E2E-Test (Aufbruch braucht Minuten Spielzeit)

**Acceptance Criteria:** Story-AC1–AC9 gelten unverändert. Zusätzlich:
- Given ein Durchlauf von Phase 1 bis zur Eroberung in Phase 3, when die JSON-Rundlauf-Prüfung nach jedem Schritt läuft, then ist der Zustand JSON-gleich.
- Given eine gespeicherte Tastenbelegung aus Story 1.1, when die App lädt, then bleiben die eigenen Tasten erhalten, und die neuen Aktionen haben ihre Standardtasten.

## Implementation Notes

## Plan Change Log

## Review Triage Log

## Design Notes

**Ablauf des Aufbruchs:** Hinweis im HUD, sobald `snapshot.departure.ready` (Phase läuft weiter); dann lädt `app` das Folgepaket vor und ruft `prepareDeparture`. Taste B oder Schaltfläche öffnet den Dialog (pausiert); bei nicht erfüllter Bedingung kommt stattdessen die Meldung mit Grund. Bestätigen → `dispatch({ type: 'run.depart', choices })`; bei Erfolg ruft die App 3 s lang `pullBack(t)` des alten Moduls ohne Ticks, baut es ab, hängt das neue ein und gibt die Schleife frei. `departToControlMs` misst vom Klick bis zum ersten Frame mit Ticks.

```ts
// phase-module.ts (Auszug)
departure(state: State, species: Readonly<Species>, rules: Rules): DepartureStatus; // { ready:true } | { ready:false, reason, params? }
exit?(input: { species; runWorld; state; choices: DepartureChoices; rules }): { species; runWorld; carryover: CarryoverOut };
// DepartureChoices = { ascensionPath: { biology, ingenuity }, values?: { military, economy } }
```

**Graue Startwerte (Inhalte, vorläufig bis E2–E4):** p1 `minComplexity` 3 (eine Editor-Stufe), Grundpunkte 2 Aufstiegspfad. p2: Karte 2000², Tempo 160 E/s, Drehrate 3 rad/s, 8 Wildtiere, Anschlussradius 60, Folgeabstand 50, `minGroupSize` 3, Grundpunkte 2 Aufstiegspfad + 2 Werte. p3: Karte 24×24 Kacheln, Krieger Tempo 1,5 Kacheln/s, 100 LP, 10 Schaden/s, Reichweite 1; Spieler 6 Krieger, Rivale 3 Verteidiger + 4 Angreifer, Angriff nach 120 s, Eroberungsradius 2, Haltezeit 5 s, Aufstieg 3 Werte-Punkte, ein Aufstieg (Stamm → Dorf). Der Rivale der Phase ist `runWorld.rivals[0]`.

**Kommunikationsorgan:** `p2.setCommunication` setzt `axes.communication.value` (ungesperrt, wie `setBodyPlan`); Auswahl im p2-HUD (Stimmorgan, Hirndrüse). Kein Bauteil, weil der Phase-2-Editor E3 gehört.

**Übertrag grau:** p1→p2 `{ bonusPartLevels: 0 }` (Platzhalter, GDD-Rechnung E2), p2→p3 `{ gatherers }` = Größe der Gruppe; p3 zeigt Sammler nur als Zahl und Punkte an der Heimat.

**Eingabe:** Phase 1/2 teilen Aktionen und Maussteuerung; der Controller sendet `<phase>.setThrust` usw. Phase 3: Linksklick oder Rahmen wählt eigene Einheiten (Auswahl ist App-Zustand, über `worldToScreen`), Rechtsklick sendet `p3.moveUnits { unitIds, target }` über `screenToWorld`. Tempo ist App-Zustand der Schleife, nicht im Regelkern.

**Phasenpakete:** Jede Phase hat in `app/phases/pX/` ein Paket `{ module, content, createRenderModule, hud(snapshot) }`; `phase-loader.ts` (außerhalb der Phasenordner) bildet `PhaseId` → `import()`. Neue Paketeinträge `@ad-astra/core/p2|p3`, `@ad-astra/render/p2|p3` und `prebundle.exclude` bleiben gleich.

## Verification

**Commands:**
- `pnpm typecheck && pnpm format:check && pnpm lint` -- ohne Fehler
- `pnpm test` -- alle Vitest-Projekte grün, inkl. neuer Übergangs-, p2- und p3-Tests
- `pnpm build` -- eigene Lazy-Chunks für p1, p2, p3
- `pnpm e2e` -- Rauchtest grün

**Manual checks:**
- `pnpm start`: Phase 1 bis Hinweis, B vor der Bedingung (Meldung), Dialog mit ausgegrauter Abzweigung, Punkte verteilen, 3 s Rückzug, Phase 2: Gruppe sammeln, Organ wählen, Aufbruch mit Wechsel zur Isometrie, Phase 3: Aufstieg, Eroberung; zweiter Lauf: Heimat verlieren → Niederlage → Hauptmenü; Pause, Esc, Tempo 1/2/3.
- Entwicklerschritt (hitl): Phasenwechsel auf dem Referenzgerät im Produktions-Build messen (`phaseChanges[].departToControlMs`) und in die Messwerte-Tabelle des Epics eintragen.
