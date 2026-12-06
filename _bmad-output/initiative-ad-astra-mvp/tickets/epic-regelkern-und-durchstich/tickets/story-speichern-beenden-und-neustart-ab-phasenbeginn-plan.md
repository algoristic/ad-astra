---
title: 'Story 1.4 – Speichern & Beenden und Neustart ab Phasenbeginn'
type: feature
ticket: '4'
created: '2026-12-06'
status: built
baseline_revision: '9aa923743910b3d7eff14af5fb9c51fef7cec37c'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/initiative-ad-astra-mvp/arch-spine-ad-astra/arch-spine-ad-astra.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Ein Durchlauf lässt sich nicht unterbrechen, und eine Niederlage in Phase 3 oder 4a führt nur ins Hauptmenü. Story 1.4 liefert die beiden Spielstände aus R10 (Fortsetzen-Stand, Phasenbeginn-Stand), das Verwerfen unpassender Stände und die Messung des Fortsetzens (R15, OKR-5).

**Approach:** `core` bekommt das versionierte Spielstand-Format (`schemas/save.ts`: Formatversion + `runStateSchema`) und `restoreRun`, das aus einem geprüften `RunState` mit Modul und Inhalten der aktiven Phase wieder einen `Run` baut. `app` legt `resumeSave` und `phaseStartSave` in einem neuen Speicher `saves` der Datenbank `ad-astra` ab, startet eine Sitzung wahlweise neu oder aus einem Stand und führt Fortsetzen und Neustart im Messprotokoll.

## Boundaries & Constraints

**Always:** Spine AD-3, AD-6, AD-7, AD-13, Konvention *Spielstände*, Glossar (`resumeSave`, `phaseStartSave`). Ein Spielstand ist nur `{ formatVersion, state }`; geprüft wird mit zod, Unpassendes verwirft beide Stände. Tastenbelegung und Messprotokoll bleiben in ihren eigenen Speichern und werden nie mit einem Stand verworfen. Fortsetzen lädt nur die aktive Phase (plus die Bauteil-Inhalte). Kamera, Auswahl, Hover, Tempo, Pause und vorgemerkte Invasion (`P4aPointer`) sind Oberflächenzustand und nicht im Stand. Alle bestehenden Tests, auch der Wiederholungstest, bleiben grün.

**Entscheidungen des Menschen (2026-12-06):**
- Der Fortsetzen-Stand bleibt nach dem Laden bestehen, bis „Speichern & Beenden“ ihn ersetzt; gelöscht wird er beim neuen Durchlauf und nach dem Sieg (Roh-Chronik → Hauptmenü). „Zum Hauptmenü“ ohne Speichern lässt den alten Stand stehen.
- Der Niederlage-Dialog bietet „Phase neu starten“ (Fokus) und „Zum Hauptmenü“. Der Phasenbeginn-Stand bleibt; ein Neustart ändert den Fortsetzen-Stand nicht.

**Never:** Migration alter Stände, Auswahl mehrerer Stände, manuelles Laden; Hash von Schema oder Inhalten im Stand (Spine *Explicitly deferred*); Änderungen an Regeln, `exit`/`enter` oder KI einer Phase; Download des Messprotokolls (E6). Nichts stagen oder committen.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|---|---|---|---|
| Speichern & Beenden | laufender Durchlauf p1/p2/p3/p4a, Menü offen | `resumeSave` ersetzt den alten, Hauptmenü zeigt „Fortsetzen“; `phaseStartSave` unverändert | Schreibfehler: Hinweis, Spiel bleibt offen |
| Fortsetzen | gültiger `resumeSave` | gleiche Phase, gleicher `RunState`; Messprotokoll: Lauf mit dem Seed fortgeführt, Dauer Klick → erster Frame mit Ticks | — |
| Aufbruch | `run.depart` ok | `phaseStartSave` = Zustand direkt nach `enter` der neuen Phase | Schreibfehler: nur Warnung |
| Niederlage p3/p4a | `lost`, `phaseStartSave` dieses Seeds und dieser Phase | Phase startet aus dem Stand neu; Messprotokoll verzeichnet den Neustart | Stand fehlt/unpassend → wie „unpassender Stand“ |
| Unpassender Stand | andere `formatVersion`, Schemafehler, kein JSON-Objekt | beide Stände gelöscht, Hinweis, „Neuer Durchlauf“ angeboten | Tastenbelegung und Messprotokoll bleiben |
| Neuer Durchlauf / Sieg | Stände vorhanden | beide Stände gelöscht | — |
| Falsches Modul | `restoreRun` mit Modul ≠ `state.phase.id` | Programmierfehler | `throw` |

</frozen-after-approval>

## Code Map

- `packages/core/src/schemas/run-state.ts` -- `runStateSchema`; JSON-only, `parse` ergibt den gleichen Zustand (belegt in `replay.test.ts:50`, `p4a.test.ts:299`).
- `packages/core/src/sim/run.ts` -- `createRun`, `Run { state, parts, phase, next }`, Überladungen von `prepareDeparture` als Vorbild für `restoreRun`; `next` ist kein Spielzustand und bleibt `null`.
- `packages/core/src/sim/active-phase.ts` -- `ActivePhase`; Regeln entstehen nur aus `module.createRules(content)`.
- `packages/core/src/index.ts` -- Exporte ergänzen.
- `packages/core/test/replay.test.ts` -- `journey`/`replay` als Vorbild; `fixtures.ts` (`newRun`, `prepareNext`, `toP2`–`toP4a`, `winP4a`, `p4aContent`, `parts`) wiederverwenden.
- `packages/app/src/app/storage/db.ts` -- `DB_VERSION` 1 → 2, `upgrade(db, oldVersion)` legt `saves` an, ohne bestehende Speicher neu zu erzeugen.
- `packages/app/src/app/session/run-session.ts` -- `RunSession.create` lädt heute fest p1; `awaitingControl` misst schon Klick → erster Tick (Vorbild für das Fortsetzen); `depart` ist die Stelle für den Phasenbeginn-Stand; `preloadNext` lädt nach dem Wiederherstellen von selbst vor.
- `packages/app/src/app/phases/p1/p1-phase.ts` -- `parts` aus `@ad-astra/content/p1/parts.json`; für p2–p4a als eigener kleiner Chunk laden.
- `packages/app/src/app/{app,main-menu,pause-menu,game-view,defeat-view}.ts` -- Bildschirme; `GameView.onHud` erkennt `lost`, `DefeatView` hat nur „Zum Hauptmenü“.
- `packages/app/src/measurement/measurement-log.ts` -- `RunMeasurement`, `startRun`, `recordPhaseChange` als Vorbild.
- `packages/app/src/texts/de/common.ts` -- Texte für Menüs und Hinweis.
- `e2e/smoke.spec.ts` -- Rauchtest erweitern.

## Tasks & Acceptance

**Execution:**
- [x] `packages/core/src/schemas/save.ts`, `src/sim/save.ts`, `src/sim/run.ts`, `src/index.ts` -- `SAVE_FORMAT_VERSION = 1`, `saveSchema`, `Save`, `toSave(run)`, `parseSave(value: unknown): Save | null`, `restoreRun` (siehe Design Notes) -- AD-6, Contract index
- [x] `packages/core/test/save.test.ts` -- je Phase p1, p2, p3, p4a: Stand mitten in der Phase über JSON und `parseSave` → `restoreRun` → restliche Spielerbefehle einspielen → Endzustand und `combats` gleich dem ununterbrochenen Lauf; `parseSave` verwirft andere Version, fehlendes Feld, falschen Typ, `null`; `restoreRun` wirft bei falschem Modul -- Req 1, 5
- [x] `packages/app/src/app/storage/{db,save-store}.ts` -- Speicher `saves`, Dienst `SaveStore` mit `readResume`, `writeResume`, `readPhaseStart`, `writePhaseStart`, `clear`, `hasResume` -- Req 2, 3
- [x] `packages/app/src/app/phases/parts-loader.ts` -- `loadParts()` als Lazy-Chunk -- OKR-5
- [x] `packages/app/src/app/session/run-session.ts` -- `RunStart = { kind: 'new'; seed } | { kind: 'restore'; save; clickedAt? }`; `save(): Save`; Rückruf `onPhaseStart(save)` nach erfolgreichem `depart`; Rückruf `onResumed(ms)` beim ersten Tick nach `restore` mit `clickedAt` -- Req 1, 3, 6
- [x] `packages/app/src/measurement/measurement-log.ts` -- `resumeRun(seed)` (letzter Lauf mit diesem Seed, sonst neuer Eintrag), `recordResume(resumeToControlMs)`, `recordRestart(phase)`; optionale Felder `resumes`, `restarts` -- Req 4, 6
- [x] `packages/app/src/app/{app,main-menu,pause-menu,game-view,defeat-view}.ts`, `texts/de/common.ts`, `texts/de/{p3,p4a}.ts` -- „Fortsetzen“ im Hauptmenü, „Speichern & Beenden“ im Pausenmenü, Hinweis bei unpassendem Stand, Neustart-Knopf in der Niederlage; `GameView` mit Eingabe `start` statt `seed`, neu erzeugt bei jedem Start -- Req 1–5
- [x] `e2e/smoke.spec.ts` -- Speichern & Beenden → „Fortsetzen“ → p1-HUD; ungültiger Stand per `page.evaluate` in IndexedDB → „Fortsetzen“ → Hinweis, „Neuer Durchlauf“ führt in p1 -- Req 1, 5

**Acceptance Criteria:** Story-Requirements 1–6 gelten unverändert. Zusätzlich:
- Given ein Stand, der in Phase p3 mitten in einem Befehls-Tick geschrieben wurde, when er wiederhergestellt und mit den restlichen Spielerbefehlen weitergespielt wird, then ist der Endzustand gleich dem ununterbrochenen Lauf (KI-Befehle entstehen von selbst).
- Given eine Datenbank `ad-astra` in Version 1 mit Tastenbelegung und Messprotokoll, when die App startet, then bleiben beide erhalten und der Speicher `saves` existiert.

## Implementation Notes

- `toSave` and `restoreRun` copy the state with `cloneJson` instead of `structuredClone`: core compiles against `ES2024` without DOM/Node types, and the state is JSON-only (convention *Zustand*). `restoreRun` copies too, so the run never shares state with the save it came from.
- `parts.ts` holds the checked part content; the p1 bundle imports it, `loadParts()` loads it as its own chunk. Checked in the build: continuing in p2/p3/p4a requests no p1-phase chunk.
- `parseSave` is imported statically in `app.ts`; the save schema adds about 7 kB raw (1.4 kB transfer) to `main` (648.7 → 655.5 kB), since core was in `main` already.
- `DefeatView` focuses „Phase neu starten“ via `afterNextRender`; `autofocus` has no effect on a dialog inserted during the game.
- A restart whose `phaseStartSave` is missing or does not match seed/phase ends the measured run, deletes both saves and shows the discard notice in the main menu.
- Additional e2e test for the acceptance criterion „Datenbank in Version 1“: creates a v1 database on a routed blank page of the same origin, then starts the app.

## Plan Change Log

## Review Triage Log

| # | Finding | Verdict | Evidence | Route |
|---|---|---|---|---|
| 1 | Req 6: `resumeToControlMs` nicht im Epic eingetragen | false | Kein Code-Defekt: der Plan weist die Messung über den Pages-Link ausdrücklich dem Entwickler zu (Manual checks, hitl); der Code misst und protokolliert. | reject (Messung nachgetragen: 67 ms Median) |
| 2 | `App.readSave`: Lesefehler von IndexedDB verwirft beide Stände wie ein unpassender Stand | low | Stimmt (`catch` → `null` → `discard()`), tritt aber nur bei seltenen Speicherfehlern auf; die Abhilfe braucht einen eigenen Zweig und Hinweistext. Auf Wunsch des Entwicklers doch umgesetzt: Lesefehler behält beide Stände, eigener Hinweis `save-load-failed`, zwei e2e-Tests. | patch (nachträglich) |
| 3 | `db.ts`: Upgrade auf v2 hängt, solange ein v1-Tab offen ist (kein `blocked`/`blocking`) | low | Stimmt für den Sonderfall zweier Tabs beim Deploy; ein v1-Tab lässt sich aus v2 nicht schließen, ein Handler wirkt erst bei der nächsten Erhöhung. Selten, Abhilfe fügt Handler hinzu. | reject |
| 4 | `e2e/saves.spec.ts` importiert `core/src` und `core/test/fixtures` relativ | low | Die Konvention (Spine, AD-1) gilt für Pakete; `e2e/` ist keins und liegt außerhalb der Lint-Regel. Kopplung an Fixtures zeigt sich höchstens als roter e2e-Test. | reject (dem Menschen genannt) |
| 5 | `MainMenu`: „Fortsetzen“ bekommt keinen Fokus, Fokus fällt auf `<body>` | low | Stimmt: `canResume` wird asynchron `true`, der `@if`-Tausch ersetzt den fokussierten Knopf; `autofocus` greift für später eingefügte Knöpfe nicht (wie in `DefeatView` bemerkt). Trifft jeden Start mit Stand. | patch |
| 6 | `App.discarded`: Hinweis erscheint nach Tastenbelegung → zurück erneut | low | Stimmt: `discarded` wird nur in `startGame` zurückgesetzt, `showMenu` lässt es stehen. Direkte Korrektur. | patch |
| 7 | `GameView.saveAndQuit`: Menü per Esc schließbar, während geschrieben wird | low | Fenster ist bei gesunder DB wenige ms; der Stand ist der vom Klick, verloren gehen höchstens diese ms. Vernachlässigbar, Abhilfe wäre ein weiterer Wächter. | reject |

## Design Notes

**Core:**
```ts
// schemas/save.ts
export const SAVE_FORMAT_VERSION = 1;
export const saveSchema = z.object({ formatVersion: z.literal(SAVE_FORMAT_VERSION), state: runStateSchema });
// sim/save.ts
toSave(run): Save                 // { formatVersion, state: structuredClone(run.state) }
parseSave(value: unknown): Save | null   // safeParse; kein throw
// sim/run.ts – Überladungen je Phase wie prepareDeparture; next = null
restoreRun({ save, parts, phase: { module, content } }): Run
```
Der Wiederherstellungstest erfasst `commandLog.length` beim Schreiben und spielt danach nur die späteren Spielerbefehle ein; so ist auch ein Stand zwischen zwei Befehlen desselben Ticks exakt.

**App-Ablauf:** Bildschirm `game` trägt `start: RunStart` und eine laufende Nummer; `@for (… ; track id)` erzeugt `GameView` bei jedem Start neu, statt Sitzung und Signale von Hand zurückzusetzen. Neuer Durchlauf: `SaveStore.clear()`, dann `measurement.startRun()`. Fortsetzen: `readResume` → `parseSave`; `null` → `clear()`, Hinweis im Hauptmenü. Gültig → `measurement.resumeRun(seed)`, Start mit `clickedAt`. Neustart nach Niederlage: `readPhaseStart` → `parseSave`, prüfen `seed` und `phase.id` gegen den laufenden Durchlauf → `recordRestart(phase)` → Start ohne `clickedAt` (nicht als Fortsetzen gemessen). Unpassend → Hauptmenü mit Hinweis.

**Wiederherstellen in der Sitzung:** `loadPhase(state.phase.id)`, Bauteile aus dem p1-Bundle bzw. `loadParts()`, dann `restoreRun`. Keine Inszenierung; die Ansicht der Phase startet direkt.

**Messprotokoll:** `resumes?: { at; resumeToControlMs }[]`, `restarts?: { phase; at }[]` am `RunMeasurement`; `flush` kopiert beide mit.

## Verification

**Commands:**
- `pnpm typecheck && pnpm format:check && pnpm lint` -- ohne Fehler
- `pnpm test` -- alle Vitest-Projekte grün, inkl. `save.test.ts` und `replay.test.ts`
- `pnpm build` -- Build ok, p2–p4a laden ohne p1-Chunk beim Fortsetzen
- `pnpm e2e` -- Rauchtest grün, inkl. Fortsetzen und unpassender Stand

**Manual checks:**
- `pnpm start`: in jeder Phase Esc → „Speichern & Beenden“ → Seite neu laden → „Fortsetzen“ → gleiche Phase, gleiche Werte; in p3 und p4a verlieren → „Phase neu starten“ → Phasenbeginn; Messprotokoll in IndexedDB zeigt `resumes` und `restarts`.
- Entwicklerschritt (hitl): Über den Pages-Link einmal fortsetzen, `resumeToControlMs` in die Messwerte-Tabelle des Epics eintragen (Req 6, OKR-5 ≤ 2 s).
