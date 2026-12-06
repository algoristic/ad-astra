---
title: 'Story 1.2 – Der Aufbruch trägt die Spezies von Phase 1 bis in Phase 3'
type: feature
ticket: '2'
created: '2026-12-05'
status: built
baseline_revision: '7a0d5c4ce861fae7c9df71eb28675b481065cf59'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 1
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
- `packages/core/src/schemas/commands.ts` -- `commandLogEntrySchema` ist `{ tick, command }`; bekommt `issuer` (siehe Design Notes „Rivalen-KI über Befehle“).
- `packages/core/src/sim/commands.ts` -- `dispatch(run, command)` protokolliert angenommene Befehle; bekommt den Absender als dritten Parameter.

## Tasks & Acceptance

**Execution:**
- [x] `packages/core/src/schemas/content/{p1-content,p2-content,p3-content,options}.ts` -- p1 um `departure { minComplexity, basePoints { ascensionPath } }`; p2/p3-Inhalte; Optionen mit Freischaltungen als Textschlüssel -- AD-11, Contract index
- [x] `packages/core/src/transitions/{p1-p2,p2-p3}.ts`, `packages/core/src/schemas/{departure,p2-state,p3-state,commands,run-state}.ts` -- Übertrag-Schemas, `departureChoices`, Zustände, Befehle `run.depart`, `p2.*`, `p3.*` -- AD-8
- [x] `packages/core/src/species/species.ts`, `packages/core/src/phases/phase-module.ts` -- `lockAxis`, `addBasePoints`, `setCommunication`; Schnittstelle mit `departure` und `exit`
- [x] `packages/core/src/phases/p1/{departure,exit,index}.ts` -- Bedingung (Komplexität ≥ Inhaltswert, Körperbauplan gewählt), `exit` schreibt Körperbau fest, Punkte gut, Übertrag `{ bonusPartLevels: 0 }` -- R2, R4
- [x] `packages/core/src/phases/p2/*`, `packages/core/src/p2.ts` -- Phase 2 grau: Bewegung, Anschluss im Radius, Gruppe folgt, `p2.setCommunication`, Bedingung, `exit` mit `{ gatherers }` -- R6, R4
- [x] `packages/core/src/phases/p3/*`, `packages/core/src/p3.ts` -- Phase 3 grau: Einheiten, Bewegen, Nahkampf, Rivale greift nach Inhaltszeit an, Eroberung und Verlust per Halten, `p3.ageUp` -- R7
- [x] `packages/core/src/sim/{run,commands,snapshot}.ts`, `packages/core/src/index.ts`, `packages/core/package.json` -- `prepareDeparture`, `run.depart`, Snapshot-Union, Einstiegspunkte `./p2`, `./p3` -- AD-8
- [x] `packages/core/test/{departure,p2,p3,transitions}.test.ts`, `fixtures.ts` -- Matrix oben; je Übergang: `enter` übernimmt den Übertrag aus `exit`; `exit` verändert die Eingaben nicht; JSON-Rundlauf in p2/p3; Befehls-Namensmuster -- AC1, AC4–AC7
- [x] `packages/content/{p1/p1-start-values,p2/p2-start-values,p3/p3-start-values,options}.json`, `package.json`, `test/content.test.ts` -- Werte siehe Design Notes, Schema-Prüfung
- [x] `packages/render/src/render-module.ts`, `p1/p1-render-module.ts`, `p2/*`, `p3/*`, `package.json` -- `pullBack`, `worldToScreen`; p2 Draufsicht grau; p3 isometrisch grau mit Auswahlrahmen -- AC2, AD-13
- [x] `packages/app/src/app/session/run-session.ts`, `packages/app/src/app/phases/{phase-bundle,phase-loader}.ts`, `phases/{p1,p2,p3}/*-phase.ts` -- Sitzung über Phasen; Vorladen beim ersten „bereit“; Inszenierung 3 s ohne Ticks, dann Modulwechsel -- AC2, OKR-4
- [x] `packages/app/src/app/{game-view,departure-dialog,age-up-dialog,defeat-view}.ts`, `packages/app/src/texts/de/{common,departure,p2,p3}.ts` -- HUD je Phase, Hinweis, Dialog mit Punkteverteilung und ausgegrauten Abzweigungen, Niederlage → Hauptmenü -- AC1, AC3, AC5–AC7
- [x] `packages/app/src/input/*`, `packages/app/src/app/loop/game-loop.ts`, `packages/app/test/{game-loop,key-bindings,input-prefix}.test.ts` -- Aktionen `depart` (B), `speed1/2/3` (Digit1–3), Leertaste zusätzlich Pause; Tempo; Belegung ergänzen -- AC8
- [x] `packages/app/src/measurement/measurement-log.ts` -- `phaseChanges[{ from, to, departToControlMs }]`, Spielzeit je Phase -- AC9
- [x] `e2e/smoke.spec.ts` -- unverändert grün; kein neuer E2E-Test (Aufbruch braucht Minuten Spielzeit)

**Acceptance Criteria:** Story-AC1–AC9 gelten unverändert. Zusätzlich:
- Given ein Durchlauf von Phase 1 bis zur Eroberung in Phase 3, when die JSON-Rundlauf-Prüfung nach jedem Schritt läuft, then ist der Zustand JSON-gleich.
- Given eine gespeicherte Tastenbelegung aus Story 1.1, when die App lädt, then bleiben die eigenen Tasten erhalten, und die neuen Aktionen haben ihre Standardtasten.

## Implementation Notes

- Rivalen-KI nach Change 1: `PhaseModule.ai` (rein), `tick` gibt jeden KI-Befehl über `dispatch(run, command, 'rival')` ab; Protokoll `{ tick, issuer, command }`. Der Absender `rival` darf keine `run.*`/`editor.*`-Befehle senden (`command.wrongIssuer`) und nicht aufsteigen (`p3.ageUp.notOwn`).
- Zusätzliche Ablehnungsgründe in Phase 3: `p3.moveUnits.unknown`, `p3.moveUnits.outsideMap`.
- Kern: `sim/active-phase.ts` bindet Modul, Regeln und Zustand der aktiven Phase; `sim/context.ts` (`phaseContext` mit `species`), `sim/departure.ts` (`run.depart`), `sim/clone.ts` (`cloneJson`).
- `options.phases` ist `z.partialRecord` (nur Phasen mit Freischaltungen).
- JSON-Rundlauf nach jedem Schritt im Gesamtlauf über `isDeepStrictEqual` (Object.is wie `toStrictEqual`), sonst Zeitüberschreitung.
- Manuell im Produktions-Build (Playwright-Skript, mit vorübergehend erhöhter Startenergie und 300 Wildtieren, danach zurückgesetzt): beide Aufbrüche, Dialog, Inszenierung, Aufstieg, Tempo 3×, Eroberung, Niederlage → Hauptmenü; `phaseChanges` je ca. 3,1 s (headless, nicht das Referenzgerät).
- Beobachtung: Mit den grauen Startwerten verliert eine untätige Verteidigung (6 Krieger gegen 4 Angreifer) in 3 von 10 Seeds, weil Krieger außerhalb der Eingreifreichweite einzeln nachrücken. Balance gehört E4.

## Plan Change Log

### Change 1 – 2026-12-05 (Review-Schleife 1)

- **Auslöser:**
  - Review-Befund 2: Die Rivalen-KI rief `orderMove` direkt im Tick auf, am Befehlsweg vorbei, und nichts landete im Befehlsprotokoll. Das verstößt gegen AD-3 („KI-Gegner handeln ausschließlich über dieselben Befehle wie der Spieler“).
  - Mitgenommen: Patch-Befund 3, die Leertaste löste fokussierte Dialog-Schaltflächen nicht aus.
- **Geändert:**
  - Design Notes: „Rivalen-KI über Befehle (AD-3)“ und „Tasten auf Schaltflächen“ neu.
  - Code Map: Einträge für `commands.ts` (Schema und `dispatch`) ergänzt.
  - Aufgaben wieder offen; Implementation Notes geleert, weil der Code verworfen wurde.
- **Vermiedener Zustand:**
  - KI-Logik, die Spielzustand direkt ändert oder einen eigenen Merker setzt (`attackLaunched` per KI).
  - KI-Befehle ohne Protokolleintrag, eine Wiederholung, die KI-Befehle doppelt einspielt, und Befehle mit Fraktionsfeld, mit denen der Spieler Rivalen-Einheiten steuern könnte.
- **Entscheidung des Menschen (bleibt gültig):** Matrixzeile „Achse gesperrt“: Über `dispatch` antworten `editor.setBodyPlan` und `p2.setCommunication` nach dem Aufbruch mit `command.wrongPhase`. Die Gründe `editor.bodyPlan.locked` / `p2.communication.locked` liefert die Speziesregel; Tests prüfen beides.
- **KEEP (aus Durchlauf 1 bewährt, beim Neuableiten erhalten):**
  - *Regelkern-Grundlagen:*
    - `PhaseContext` trägt `species`: `p2.setCommunication` und `p3.ageUp` schreiben sofort ins Speziesmodell.
    - `exit` klont Spezies und Laufwelt (`cloneJson`) und ändert seine Eingaben nicht.
    - `run.depart` prüft in dieser Reihenfolge: Bedingung der Phase → `run.departure.notPrepared` → `run.departure.points`. Der Übertrag wird gegen sein Schema in `transitions/` geprüft.
    - `DepartureStatus` bei `ready` liefert die Grundpunkte `{ ascensionPath, values }`. `ActivePhase`, `Snapshot` und `departureStatus` sind Unions, die über `id` zusammenhängen. `prepareDeparture` wirft bei einem Modul, das nicht folgt.
  - *Phase 3 – Inhalt und Regeln:*
    - Inhaltsfelder über die Design Notes hinaus:
      - `warrior.engageRange` (3 Kacheln): Stehende Einheiten gehen auf den nächsten Gegner in Reichweite zu. Ohne das kämpfen Verteidiger nie, und die Eroberung bleibt hängen.
      - Siedlungen: Heimat 4/4, Rivale 20/20.
      - `spawnRadius` 1,5 und `ageUp.ages` `['tribe','village']`.
    - Nahkampf: Schaden aller Einheiten erst sammeln, dann gleichzeitig anwenden.
    - Phase 3 hat noch kein `exit`; `departure` antwortet `p3.departure.unavailable`.
  - *Inhalte und Texte:* `options.json` enthält die Freischaltungen je Achse, Pfad und Folgephase als Textschlüssel; die deutschen Texte stehen in `app/src/texts/de/departure.ts`.
  - *Darstellung:* Render-Schnittstelle mit `pullBack` (`pullBackZoom`/`easeInOut`) und `worldToScreen`. Die Inszenierung zeichnet eine `structuredClone`-Kopie der letzten Momentaufnahme 3 s lang mit dem alten Render-Modul.
  - *App – Sitzung und Phasen:*
    - `RunSession` mit Phasenpaketen und `phase-loader.ts`.
    - Lazy-Chunks `p1-phase`/`p2-phase`/`p3-phase`.
    - Vorladen beim ersten „bereit“.
    - `departToControlMs` misst vom Klick bis zum ersten Frame mit Ticks.
  - *App – Eingabe:*
    - Eingabe-Controller mit `setPhase(phase, pointerHandler)`, `movement-commands.ts` und eigenem Zeiger-Handler für p3 (Rahmenauswahl, Rechtsklick).
    - Tastenbelegung: Pause-Standard `KeyP` + `Space`, Aktionen `depart` (B) und `speed1/2/3`.
    - `mergeStoredBindings` (eigene Tasten bleiben; neue Aktionen bekommen Standardtasten ohne bereits belegte). Im Rebind-Test Slot 2 statt Slot 1.
  - *App – Tempo und Messung:*
    - `speedIn(phase, speed)` in `game-loop.ts`: Tempo nur in p3/p4a, sonst 1×; mit Test.
    - `recordPhaseChange` im Messprotokoll.
  - *Tests:*
    - Ganzer Lauf p1 → Eroberung mit JSON-Rundlauf nach jedem Schritt und Wiederholung.
    - `freeze`-Tests, dass `exit`/`enter` ihre Eingaben nicht ändern.
    - Befehls-Namensmuster.
    - Bestehende Core-Tests nur typseitig angepasst (`viewOf`, `P1Run`).

## Review Triage Log

| # | Fundstelle | Befund | Urteil | Beleg | Route |
|---|---|---|---|---|---|
| 1 | Story AC9 | Phasenwechsel nicht auf dem Referenzgerät gemessen | false | Kein Codefehler: Der Plan führt die Messung unter Verification als Entwicklerschritt (hitl); der Messweg (`recordPhaseChange`) ist gebaut. Bleibt als offener hitl-Schritt. | abgelehnt |
| 2 | `core/src/phases/p3/settlements.ts` `rivalAi` | Rivalen-KI handelt am Befehlsweg vorbei | medium | AD-3: „Jede Eingabe von … KI-Gegner … ist ein Befehl“, „ausschließlich über dieselben Befehle wie der Spieler“; `rivalAi` ruft `orderMove` direkt im Tick, nichts im `commandLog`. Die Kommunikationsregeln aus E4 (prüft der Befehls-Handler) würden die KI so nie treffen. Die Korrektur braucht einen Befehl mit Absender/Fraktion und eine Stelle, die KI-Befehle zwischen Ticks abgibt – das legt der Plan nicht fest. | bad_plan |
| 3 | `app/src/input/input-controller.ts:131` | Leertaste löst fokussierte Dialog-Schaltflächen nicht mehr aus | medium | `onKeyDown` ruft `preventDefault` für jede belegte Taste außer in `<input>`; Space ist jetzt belegt, Pause ist bei offenem Overlay gesperrt → Taste wirkungslos auf Schaltflächen (Niederlage-Ansicht hat `autofocus`). | patch |
| 4 | `app/src/input/key-bindings.ts` `mergeStoredBindings` | Gespeicherte 1.1-Belegung bekommt Space nicht für Pause | low | Stimmt, aber das Plan-AC verlangt Standardtasten nur für neue Aktionen; nur Entwickler-Belegungen aus 1.1 betroffen; Abhilfe bräuchte einen Sonderfall. | abgelehnt |
| 5 | `app/src/app/session/run-session.ts` `preloadNext` | Fehlgeschlagenes Laden wird alle 100 ms wiederholt | low | Stimmt, nur bei dauerhaftem Ladefehler (Konsolen-Spam, Spieler sieht „lädt noch“); Abhilfe bräuchte zusätzlichen Zustand (Backoff). | abgelehnt |
| 6 | `core/src/sim/departure.ts` `depart` | Halb geänderter Zustand, wenn `enter` wirft | low | `enter` wirft nur bei kaputtem Inhalt (`rivalCount` 0, keine Zeitalter) – laut, nicht still; `enter` verändert über Ids/RNG ohnehin den Zustand, eine Umordnung allein macht es nicht atomar. | abgelehnt |
| 7 | `app/src/input/input-controller.ts:132` | Escape wirkt nicht, solange eine Schaltfläche den Fokus hat | medium | `onKeyDown` übergeht jede Taste auf `<button>`; Dialog- und Menü-Schaltflächen behalten nach Klick bzw. `autofocus` den Fokus → `menu` erreicht `onPress` nicht. Ursache war die zu weite Design Note; Abhilfe: nur Leertaste/Enter übergehen. | patch |
| 8 | `core/src/phases/p3/combat.ts` `fight` | Kampfergebnis hängt von der Listenreihenfolge ab | medium | Bewegung geschieht in derselben Schleife wie die Reichweitenprüfung; spätere Einheiten (Rivale nach Spieler) sehen bereits bewegte Positionen. | patch |
| 9 | `core/src/phases/phase-module.ts` `ai?`, `departure` | Reinheit von KI und Aufbruch-Prüfung weder per Lint noch per Test gesichert | low | Flaches `Readonly`; Spine *Durchsetzung* verlangt Regel oder Test. Abhilfe ist ein Freeze-Test. | patch |
| 10 | Spine-Glossar | Neue Begriffe (`issuer`, `leader`, `animal`, `outcome`, `staging` …) fehlen im Glossar | low | Plan „Always: Glossar“; der Spine wird nicht berührt. Abhilfe ändert den Spine (Agent-Kontext, als final markiert). | defer |
| 11 | `app/src/texts/de/p3.ts` `speed` | Tempo-Tasten 1/2/3 fest im Text | low | Alle anderen Tastenhinweise laufen über die Belegung; `speed1–3` sind umbelegbar und können leer sein. | patch |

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

**Rivalen-KI über Befehle (AD-3):** KI-Gegner handeln ausschließlich über dieselben Befehle wie der Spieler und landen im Befehlsprotokoll.
- `dispatch(run, command, issuer: Issuer = 'player')`, `Issuer = 'player' | 'rival'` (Schema in `schemas/commands.ts`). Der Protokolleintrag wird `{ tick, issuer, command }`. Der Befehl selbst trägt keine Fraktion.
- `p3.moveUnits` bewegt nur Einheiten der Fraktion des Absenders, sonst `p3.moveUnits.notOwn`. Spieler und MCP-Agent können also keine Rivalen-Einheiten befehligen und umgekehrt.
- Die KI ist eine reine Funktion der Phase, `ai?(state, rules): Command[]` am `PhaseModule`. Sie liest nur den Zustand und ändert ihn nie. `tick(run)` im Regelkern ruft sie vor dem Phasen-Tick auf und gibt jeden Befehl über `dispatch(run, command, 'rival')` ab.
- Was die KI sich merken müsste, folgt aus dem Zustand. Beispiel: Der Angriffsbefehl geht in dem Tick hinaus, in dem die Phasen-Ticks die Angriffszeit erreichen; kein Merker, den die KI selbst setzt.
- Wiederholung spielt nur Einträge mit `issuer: 'player'` erneut ein; KI-Befehle entstehen in `tick` von selbst wieder.
- Tests:
  - Nach der Angriffszeit steht ein `p3.moveUnits` mit `issuer: 'rival'` im Protokoll.
  - Ein Rivalen-Befehl an Spielereinheiten wird abgelehnt.
  - Der Lauf bis zur Eroberung lässt sich wiederholen und endet im gleichen Zustand.

**Tasten auf Schaltflächen:** `onKeyDown` im Eingabe-Controller übergeht Tasten in einem `<input>` sowie Leertaste und Enter auf einem `<button>` (kein `preventDefault`, keine Aktion). So lösen Leertaste und Enter fokussierte Dialog-Schaltflächen weiter aus, obwohl die Leertaste jetzt Pause ist; Escape und alle anderen belegten Tasten wirken auch dann (Review-Befund 7).

## Verification

**Commands:**
- `pnpm typecheck && pnpm format:check && pnpm lint` -- ohne Fehler
- `pnpm test` -- alle Vitest-Projekte grün, inkl. neuer Übergangs-, p2- und p3-Tests
- `pnpm build` -- eigene Lazy-Chunks für p1, p2, p3
- `pnpm e2e` -- Rauchtest grün

**Manual checks:**
- `pnpm start`: Phase 1 bis Hinweis, B vor der Bedingung (Meldung), Dialog mit ausgegrauter Abzweigung, Punkte verteilen, 3 s Rückzug, Phase 2: Gruppe sammeln, Organ wählen, Aufbruch mit Wechsel zur Isometrie, Phase 3: Aufstieg, Eroberung; zweiter Lauf: Heimat verlieren → Niederlage → Hauptmenü; Pause, Esc, Tempo 1/2/3.
- Entwicklerschritt (hitl): Phasenwechsel auf dem Referenzgerät im Produktions-Build messen (`phaseChanges[].departToControlMs`) und in die Messwerte-Tabelle des Epics eintragen.
