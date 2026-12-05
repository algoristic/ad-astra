---
title: 'Story 1.1 – Ein Durchlauf startet als graue Zelle in Phase 1'
type: feature
ticket: '1'
created: '2026-12-05'
status: built
baseline_revision: '396c1dfc1f0ffd64b1ead9c69f5e321be4a1a87b'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 2
context:
  - '{project-root}/_bmad-output/initiative-ad-astra-mvp/arch-spine-ad-astra/arch-spine-ad-astra.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Es gibt noch keinen Code. Story 1.1 legt Workspace, CI mit Pages-Deployment, Regelkern, Spielschleife und Messpunkte an, auf denen Story 1.2–1.4 und E2–E6 aufbauen, und macht Phase 1 grau spielbar.

**Approach:** Ein pnpm-Workspace mit `core`, `content`, `render` und `app` wird aus dem Quellcode eingebunden (Angular-Probe bestanden, siehe Design Notes). `core` ist eine deterministische 60-Hz-Simulation mit `dispatch` und Momentaufnahme. `app` besitzt die einzige rAF-Schleife mit höchstens N = 8 Ticks je Frame. Jede Zeile aus *Durchsetzung der Konventionen* wird durch eine ESLint-Regel, die Typprüfung, ein Schema oder einen Konventionstest abgesichert, und ein Konventionstest belegt jede davon mit einem absichtlichen Verstoß.

## Boundaries & Constraints

**Always:** Spine AD-1–AD-3, AD-5–AD-7, AD-9–AD-13 und die Glossar-Bezeichner. Alle Spiel-Startwerte liegen in `packages/content` (auch die vorläufigen, siehe Design Notes), keiner im Code. Die Typen der Verträge entstehen nur über `z.infer`. Abgelehnte Befehle ändern nichts. Stack-Versionen laut Spine, gepinnt mit `~`.

**Never:** Phase 2–4a, Aufbruch, Aufbruch-Bedingung, Hinweis und Kamera-Rückzug (Story 1.2); Verb-Set und Chronik (Story 1.3); Spielstände `resumeSave`/`phaseStartSave` und `save.ts` (Story 1.4); Bauteil-Wirkungen, EM, Freischaltungen, Räuber, Lebenspunkte, Tod und Feel-Tuning (E2); `mcp-editor` (E2). PT1-Code nicht lesen und nicht kopieren (B-D40). Nichts stagen oder committen.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|---|---|---|---|
| Nachwuchs | Energie ≥ `offspring.energyThreshold`, `p1.spawnOffspring` | `generation + 1`, Energie = `offspring.offspringEnergy`; `app` öffnet den Editor-Stub | — |
| Nachwuchs zu früh | Energie < Schwelle | Zustand unverändert (Deep-Equal) | `{ ok:false, reason:'p1.offspring.notEnoughEnergy' }` |
| Bauteil erhöhen | `editor.addPart` mit vorhandener `partId` | `level + 1`, Erscheinung ersetzt | ab `maxLevel`: `editor.part.maxLevel` |
| Mund tauschen | `mouth-filter` vorhanden, `mouth-biter` hinzu | ersetzt den Mund (ein Typ) | unbekannte `partId`: `editor.part.unknown` |
| Körperbauplan | `editor.setBodyPlan` | Achse `bodyPlan.value` gesetzt, `locked:false` | Achse gesperrt: `editor.bodyPlan.locked` |
| Fremder Befehl | Befehl einer anderen Phase oder schema-ungültig | unverändert | `command.wrongPhase` / `command.invalid` |
| Pause | Pause, Menü, Editor offen, Tab versteckt | keine Ticks, Spielzeit im Messprotokoll steht | — |
| Frame-Stau | Frame dauert > 8 Ticks | höchstens 8 Ticks, Rest verworfen | — |

</frozen-after-approval>

## Code Map

Greenfield: Das Repo enthält nur `_bmad*`, `README.md` und `skills-lock.json`; nichts davon wird geändert außer einem Abschnitt in `README.md`.

- Probe-Workspace (Wegwerf): `/tmp/claude-1000/s/334269606900/scratchpad/probe` belegt die Einbindungs-Konfiguration (`exports` → `.ts`, `prebundle.exclude`).
- pure-rand 8.4: `xoroshiro128plus(seed)`, `xoroshiro128plusFromState(state)`, `rng.next()` (verändert den Generator), `rng.getState()`; Verteilungen unter `pure-rand/distribution/*`.

## Tasks & Acceptance

**Execution:**
- [x] `package.json`, `pnpm-workspace.yaml`, `.nvmrc` (26.14.0), `tsconfig.base.json`, `.prettierrc.json`, `.prettierignore`, `.gitignore`, `vitest.config.ts` (projects) -- Root-Workspace und Skripte `typecheck`, `format:check`, `lint`, `test`, `build`, `e2e` -- R14
- [x] `packages/core/src/schemas/{common,species,run-world,commands,p1-state}.ts`, `packages/core/src/schemas/content/{run-world-content,p1-content,parts}.ts` -- alle Verträge als zod-Schemas (Felder siehe Design Notes) -- R9, Contract index
- [x] `packages/core/src/species/{modifier,body,species}.ts` -- `effectiveValue`, `upsertModifier`, `complexity`, `createSpecies` -- AD-10, AD-12
- [x] `packages/core/src/run-world/{streams,run-world}.ts` -- Ströme `<phaseId>.<teilsystem>` (FNV-1a über den Schlüssel, XOR mit dem Seed), `createRunWorld` mit Rivalen und genau einem Antagonisten -- AD-9
- [x] `packages/core/src/sim/{run,commands,snapshot,deep-readonly,ticks}.ts` -- `createRun`, `tick`, `dispatch` (zod-Prüfung, Phasenweiche, Befehlsprotokoll), `snapshot`, `TICKS_PER_SECOND = 60` -- AD-3, AD-7
- [x] `packages/core/src/phases/phase-module.ts`, `packages/core/src/phases/p1/{index,enter,map,movement,food,commands,snapshot,rules}.ts` -- Phase 1 grau; `rules.ts` rechnet die Inhalte einmal in Werte je Tick um -- AD-8, AD-11
- [x] `packages/core/src/index.ts`, `packages/core/src/p1.ts`, `packages/core/package.json` -- Einstiegspunkte `.` und `./p1`
- [x] `packages/core/test/*.test.ts` -- Rechenregel (gemischt `add`/`pct`, mehrere Stufen einer Quelle), Modifikator ohne Quelle (Schema + `@ts-expect-error`), Seed-Gleichheit/-Ungleichheit, Bewegung, Fressen, Nachwuchs, Editor, Ablehnung = Deep-Equal, JSON-Rundlauf, Befehls-Namensmuster, Matrix oben -- AC2, AC4–AC6, AC9
- [x] `packages/content/{package.json,run-world.json,p1/p1-start-values.json,p1/parts.json}`, `packages/content/test/content.test.ts` -- Startwerte, alle Dateien gegen die Schemas geprüft -- AD-11, AC3
- [x] `packages/render/src/{index,render-module,renderer}.ts`, `packages/render/src/p1/{index,p1-render-module}.ts` -- PixiJS 8 über `autoDetectRenderer` ohne Ticker, graue Kreise, Kamera folgt der Zelle, `screenToWorld` -- AD-2, AD-13
- [x] `packages/app/{angular.json,tsconfig*.json,package.json}`, `packages/app/src/{main.ts,index.html,styles.css}` -- zoneless, `prebundle.exclude` für die Workspace-Pakete -- AD-5
- [x] `packages/app/src/app/loop/game-loop.ts` -- rAF, Akkumulator, `MAX_TICKS_PER_FRAME = 8`, Pause und verstecktes Tab = keine Ticks, `alpha`, gedrosseltes Signal (≤ 10 Hz) -- AD-13
- [x] `packages/app/src/app/input/{actions,key-bindings,input-controller}.ts` -- Belegungstabelle → Aktionen → zustandssetzende Befehle, nur bei Wertänderung; Maus über `screenToWorld` -- AC3, AC7
- [x] `packages/app/src/app/storage/db.ts`, `packages/app/src/app/measurement/measurement-log.ts` -- `idb`, Datenbank `ad-astra` v1 mit den Speichern `keyBindings` und `measurement`; Seed (garantiert ≠ vorigem), Spielzeit p1 alle 5 s und bei `pagehide`, Ladezeit bis Hauptmenü -- AC1, AC11
- [x] `packages/app/src/app/{app,main-menu,game-view,editor-stub,pause-menu,key-bindings-view,fps-overlay}.ts` + `packages/app/src/app/phases/p1/p1-session.ts` (lazy) + `packages/app/src/texts/de/{common,p1}.ts` -- Oberfläche; Overlay mit `isDevMode() || ?overlay=1` -- AC1, AC5, AC7, AC10
- [x] `eslint.config.js`, `tools/conventions/{lint-rules,files}.test.ts`, `tools/conventions/fixtures/**` -- ein absichtlicher Verstoß je Zeile der Durchsetzungs-Tabelle über die ESLint-API -- AC9
- [x] `e2e/smoke.spec.ts`, `playwright.config.ts`, `tools/static-server.mjs` -- Rauchtest gegen den Produktions-Build mit Base `/ad-astra/` -- AC8
- [x] `.github/workflows/ci.yml` -- Jobs `check` → `build` → `e2e` → `deploy` (`needs`, nur auf `main`, `actions/deploy-pages`), `404.html`-Kopie -- AC8
- [x] `README.md` -- Abschnitt Entwicklung: Node über `.nvmrc`, pnpm 12, Skripte
- [x] `packages/core/src/schemas/{commands,p1-state}.ts`, `packages/core/src/phases/p1/{commands,movement,enter}.ts`, `packages/core/test/{p1,commands}.test.ts` -- `p1.setSteerTarget`/`input.steerTarget` ersetzen durch `p1.setSteerDirection { direction: number(−π..π) | null }`/`input.steerDirection`; `steering()`: Schub 1, `turn = clamp(wrapAngle(direction − heading), −1, 1)`; Tests: Zelle dreht zur Richtung und bewegt sich dorthin, `null` gibt frei, Schema lehnt Werte außerhalb −π..π ab -- AC3, Plan Change Log 1
- [x] `packages/core/src/phases/p1/{rules,movement}.ts`, `packages/core/test/p1.test.ts` -- Mauslenkung gedämpft: `turn = clamp(wrapAngle(direction − heading) − angularVelocity·turnInertia (in s), −1, 1)`; dazu in `P1Rules` ein abgeleiteter Wert (z. B. `turnDampingTicks = turnInertia / dt`, damit das Produkt mit der Drehrate je Tick die Einheit s·rad/s ergibt). Mit Drehrate R und Trägheit τ ergibt das ζ = (1+Rτ)/(2√(Rτ)) ≥ 1, also kein Überschwingen. Test: 90°- und 180°-Drehung, über 10 s abgetastet, überschwingt nie über die Zielrichtung hinaus (> 0,02 rad) und liegt innerhalb 0,02 rad nach 4 s (90°) bzw. 4,5 s (180°, länger wegen der Kappung von `turn` auf ±1); der bisherige Test, der genau bei 3 s prüft, wird ersetzt -- AC3, Plan Change Log 2
- [x] `packages/app/src/input/{input-controller,steer-direction}.ts`, `packages/app/test/steer-direction.test.ts` -- reine Funktion `steerDirection(pointer, center)`: Winkel vom Zellmittelpunkt auf dem Bildschirm (Bildschirmmitte, die Kamera folgt der Zelle) zum Cursor, auf 0,01 rad gerundet, `null` innerhalb 4 px um die Mitte (dann bleibt die zuletzt gesendete Richtung); `InputController` sendet `p1.setSteerDirection` nur bei pointerdown/pointermove und nur bei Wertänderung, `null` bei loslassen, Fokusverlust und Blockierung -- AC3, AD-3
- [x] `packages/app/src/app/game-view.ts`, `packages/app/src/texts/de/p1.ts` -- Schaltfläche „Nachwuchs erzeugen“ im HUD (`pointer-events: auto` nur für sie), immer sichtbar, `disabled` solange `!canSpawnOffspring`, Klick ruft dieselbe Methode wie die Taste F; Text mit Tastenhinweis aus der Belegung -- AC4, GDD Controls and Input

**Acceptance Criteria:** Story-AC1–AC11 gelten unverändert. Zusätzlich:
- Given ein Frame-Stau von 0,5 s, when die Schleife läuft, then rechnet sie 8 Ticks, und die Spielzeit läuft langsamer, ohne nachzuholen.
- Given `pnpm lint` auf einer Fixture je Durchsetzungs-Zeile, when der Konventionstest läuft, then meldet er genau die erwartete Regel.

## Implementation Notes

- Zusätzliche Dateien: `packages/core/src/schemas/run-state.ts` (zod-Schema für `RunState` inkl. Stromschlüssel), `packages/core/src/sim/math.ts` (`TAU`, `HALF`, `clamp`, `wrapAngle`; hält Zahlenliterale aus `phases/`), `packages/core/test/fixtures.ts` (eigene Testinhalte, weil `core` kein anderes Paket importiert).
- Laufzeitobjekt `Run = { state, parts, phase: { module, rules } }`: `tick(run)`, `dispatch(run, command)`, `snapshot(run)`. Nur `state` ist JSON; die aus den Inhalten abgeleiteten Regeln liegen daneben. `PhaseModule` hat `createRules`, `enter`, `tick`, `dispatch`, `view`; `exit` folgt mit Story 1.2.
- Phasenweiche: `pX.*` einer anderen Phase und `editor.*` außerhalb von `EDITOR_PHASES = ['p1']` → `command.wrongPhase`; danach Schema-Prüfung → `command.invalid`.
- Ein Bauteil je `partType`: gleiche `partId` erhöht die Stufe, anderer Teil desselben Typs ersetzt ihn (Stufe 1). `maxLevel` 3 laut GDD (8 Bauteile × 3 Stufen).
- `offspring.cost` liegt in den Inhalten, wird aber nicht verrechnet: Laut Matrix setzt Nachwuchs die Energie auf `offspringEnergy`.
- Zusätzliches Vitest-Projekt `app` mit `packages/app/test/game-loop.test.ts` (Frame-Stau 0,5 s → 8 Ticks, Pause, verstecktes Tab).
- `packages/app` hängt direkt von `pixi.js`, `pure-rand` und `zod` ab: Ohne diese Einträge löst `ng serve` die nackten Importe aus `core`/`render` nicht auf (pnpm isoliert), `ng build` war davon nicht betroffen.
- Messprotokoll: Spielzeit ist echte Zeit, solange Ticks laufen (nicht pausiert, Tab sichtbar); Ladezeit ist `performance.now()` beim ersten Rendern des Hauptmenüs.
- `input/` und `measurement/` liegen unter `packages/app/src/input/` und `packages/app/src/measurement/` (statt `packages/app/src/app/…` wie in den Tasks), passend zum Contract index des Spines. Der Angular-Dienst `KeyBindingsService` liegt in `input/key-bindings-service.ts`, damit `key-bindings.ts` ohne Angular testbar bleibt.
- Die Maus setzt die Lenkrichtung nur bei Zeigerereignissen (pointerdown/pointermove, Winkel relativ zur Bildschirmmitte, an der die Kamera die Zelle hält; loslassen, Fokusverlust oder Pause setzen `null`), nie je Frame. Ersetzt das frühere Weltziel (Plan Change Log 1).
- CI-Actions auf den aktuellen Major-Versionen (checkout v7, setup-node v7, pnpm/action-setup v6, upload-artifact v7, download-artifact v8, upload-pages-artifact v5, deploy-pages v5).

## Plan Change Log

1. 2026-12-05 — Manueller Test durch den Entwickler nach dem Bau (Commit 7404ae3). **Auslöser:** Triage #8–#11. **Geändert:** Mausvertrag `p1.setSteerTarget` (Weltpunkt) → `p1.setSteerDirection` (Richtung); Nachwuchs-Schaltfläche im HUD; drei neue Tasks. **Vermiedener Zustand:** Ein Weltziel, das nur bei Zeigerereignissen gesetzt wird, entfernt sich vom Cursor, sobald die Kamera der Zelle folgt, und die Zelle kreist um das Ziel (Wenderadius ≈ 88 E). Ein Weltziel je Frame verletzt AD-3. **KEEP:** Der übrige Bau aus 7404ae3 bleibt unverändert und wird nicht zurückgesetzt. Befehle nur bei Wertänderung und nie je Frame. Tastatursteuerung unverändert. Vorläufige Werte (`turnRate`, `food.count`, `eatRadius`) bleiben auf Entscheid des Entwicklers bis E2.
2. 2026-12-05 — **Auslöser:** Triage #12–#13. **Geändert:** Die Lenkformel der Maus bekommt einen Dämpfungsterm aus `angularVelocity` und `turnInertia`; neuer Task. **Vermiedener Zustand:** `turn = clamp(offset)` ohne Dämpfung ist mit der Drehträgheit ein unterdämpftes System (ζ ≈ 0,39): 90° überschwingen um ≈ 21°, 180° um ≈ 28°, die Zelle schlingert um die Cursorrichtung. **KEEP:** Vertrag `p1.setSteerDirection`, `steerDirection()`, Totzone 4 px, Befehle nur bei Wertänderung, die HUD-Schaltfläche, Tastatursteuerung unverändert (Dämpfung nur für die Mauslenkung).

## Review Triage Log

| # | Lens | Finding | Verdict | Route | Evidence |
|---|---|---|---|---|---|
| 1 | quick | `input-controller.ts` `update()`: Maus gehalten → `p1.setSteerTarget` fast jeden Frame | medium | patch | Kamera folgt der interpolierten Zelle, daher ändert sich das gerundete Weltziel bei Bewegung jeden Frame; verletzt AD-3 („nie ein Befehl je Frame“) und lässt `commandLog` um ~60 Einträge/s wachsen. Fix: Ziel nur bei Zeiger-Ereignissen (down/move/up) setzen. |
| 2 | quick | `p1-render-module.ts` `drawPart` wählt die Form nach `partType` statt nach `appearance.shape` | low | patch | AD-12: Zeichnen nur aus dem Erscheinungsteil. Fällt heute nicht auf, weil `defaultAppearance` shape = partType setzt; der Editor in E2 würde abweichen. Direkte Korrektur. Farbe bleibt grau (Phase 1 grau). |
| 3 | quick | `StartPart` (interface) und `RngStore` doppeln Schema-Typen | low | patch | Plan-Always: Vertragstypen nur über `z.infer`. Zwei Quellen für `startBody` und `rng`. Direkte Ersetzung durch abgeleitete Typen. |
| 4 | quick | `input/` und `measurement/` liegen unter `app/src/app/` statt unter `app/src/` wie im Contract index des Spine | low | patch | Spine-Zeilen 405–406 nennen `packages/app/src/input/` und `packages/app/src/measurement/`; Story 1.2+ suchen dort. Ordner verschieben, Importe anpassen. |
| 5 | quick | `isForActivePhase`: Befehlstyp ohne Punkt wird als Bereich gelesen (`'p2x'` → `command.wrongPhase`) | low | patch | `indexOf('.')` = −1 → `slice(0,-1)`; Matrix verlangt für schema-ungültig `command.invalid`. Direkte Korrektur. |
| 6 | quick | `rebind()` kann einer Aktion die letzte Taste nehmen (z. B. `menu` leer) | medium | patch | Esc auf Schub legen leert `menu`; im Durchlauf kein Pausenmenü mehr, nur ein Neuladen hilft. Fix: tauschen, d. h. die verdrängte Aktion erhält die bisherige Taste des Slots. Der Punkt „kein Abbrechen beim Erfassen“ ist abgelehnt (selten; das Tauschen macht ihn umkehrbar). |
| 7 | quick | AC8 (Pages, rote CI), AC10 und AC11 (Epic-Notizen) fehlen im Diff | false | reject | Das sind die Entwicklerschritte (hitl) aus den Design Notes; sie sind dem Nutzer nach dem Bau zugewiesen und kein Code-Defekt. |
| 8 | human | Maussteuerung „quasi unbenutzbar“ | high | bad_plan | `input-controller.ts`: Das Weltziel wird nur bei Zeigerereignissen gesetzt (Fix #1), die Kamera folgt der Zelle, also weicht das Ziel vom Cursor ab. `movement.ts`: Schub bleibt am Ziel 1, die Zelle kreist (Wenderadius 220/2,5 ≈ 88 E). Der Vertrag in den Design Notes trägt den Fehler → Plan Change Log 1. |
| 9 | human | Kein Baukasten-Platzhalter gesehen | medium | reject (Werte) / bad_plan (Schaltfläche) | Der Editor-Stub öffnet nur nach Nachwuchs (Matrix, GDD M2). Mit den vorläufigen Werten (300 Nahrung, Radius 20) bringt Dauerschub etwa +5 je 6–7 s bei −0,6/s, also werden 80 kaum erreicht. Der Entwickler belässt die Werte bis E2. Die fehlende Maus-Schaltfläche für Nachwuchs (GDD Controls) kommt hinzu. |
| 10 | human | Steuerung träger als im Prototyp, Nahrung schwer zu sammeln | medium | reject | Die vorläufige `turnRate` 2,5 rad/s und die Nahrungsdichte sind Feel-Tuning (Never: E2). Der Entwickler hat entschieden: bis E2 lassen. |
| 11 | human | Andere Bauteile ohne spürbare Wirkung | false | reject | Die Intent-Never schließen Bauteil-Wirkungen aus (E2); AC5 verlangt, dass die Erscheinung keinen Regelwert ändert. So gewollt. |
| 12 | quick | `movement.ts` `steering()`: Mauslenkung überschwingt und schlingert | medium | bad_plan | Linearisiert τθ″ + θ′ = R·e mit R = 2,5, τ = 0,65 ergibt ζ = 1/(2√(Rτ)) ≈ 0,39, also Überschwingen. Die Formel stand so in Task 1 des Plan Change Log 1 → Plan Change Log 2. |
| 13 | quick | `p1.test.ts`: Richtungstest trifft bei 3 s zufällig einen Nulldurchgang | medium | bad_plan | Gleiche Ursache wie #12; der Test verdeckt das Überschwingen. Wird mit dem neuen Task ersetzt. |
| 14 | quick | AC10: Referenzgerät nicht im Epic, nur lokal | false | reject | Die Änderung am Epic stammt vom Entwickler selbst (Decision 2026-12-05: öffentliches Repo, Gerätedaten nur lokal). Sie ist kein Code-Defekt dieses Baus; die AC-Abweichung entscheidet der Entwickler. |
| 15 | quick | `input-controller.ts` rechnet den Winkel aus der Bildschirmmitte statt über `screenToWorld` (Spine Z. 215) | low | reject | Laut Plan Change Log 1 ist die Lenkrichtung relativ zur von der Kamera zentrierten Zelle definiert; Kamera ohne Drehung, Versatz und Randbegrenzung. Eine Änderung der Kamera muss das neu prüfen. Kein Fehler im Alltag; der Fix bräuchte eine neue Schnittstelle in `render`. |
| 17 | quick | `p1.test.ts`: 180° prüft erst bei 4,5 s statt der 4 s aus dem Task | low | reject | Die 4 s waren eine Schätzung im Plan, keine Vorgabe des Entwicklers; 180° braucht ≈ 4,3 s, weil `turn` lange auf ±1 gekappt ist, ohne Überschwingen. Task-Text korrigiert. |
| 18 | quick | `input-controller.ts` `update()`: `steerToPointer()` läuft je Frame, solange der Zeiger in der Totzone liegt | low | patch | Kein Befehl (AD-3 hält), aber Layout-Abfrage je Frame und Docstring falsch. Fix: nur beim Übergang blockiert → frei. |
| 19 | quick | `game-view.ts`: Nachwuchs-Schaltfläche behält nach Klick den Fokus, Leertaste/Enter lösen Nachwuchs aus | low | patch | Leertaste/Enter sind nicht belegt; ein Eingabeweg an der Belegung vorbei. Fix: kein Fokus beim Mausdruck. |
| 16 | quick | Maus gehalten über Pause/Editor hinweg: nach dem Fortsetzen keine Lenkung bis zur nächsten Mausbewegung | low | patch | `update()` sendet beim Blockieren `null`, `mouseHeld` bleibt aber `true`; `steerToPointer()` läuft nur bei Zeigerereignissen. Fix: In `update()` nicht blockiert, `mouseHeld` und `sent.direction === null` → `steerToPointer()` (sendet nur bei Wertänderung). |

## Design Notes

**Angular-Probe (bestanden, 2026-12-05):** Angular CLI 22.3.0, TypeScript 6.0.3, pnpm 12.27.0 und Node 26.14.0. `core` und `render` werden als Workspace-Pakete direkt aus dem Quellcode eingebunden, mit `exports: { ".": "./src/index.ts", "./p1": "./src/p1.ts" }`. Ein Vorab-Build ist nicht nötig. `ng build` legt `import('@ad-astra/render/p1')` als eigenen Lazy-Chunk ab, und Code, der aus `core` geteilt wird, landet in einem gemeinsamen Chunk. Zwei Bedingungen gelten: (1) relative Importe ohne `.ts`-Endung, weil der Angular-Compiler `allowImportingTsExtensions` ablehnt (TS5096); (2) `ng serve` braucht `prebundle: { exclude: ['@ad-astra/core','@ad-astra/render','@ad-astra/content'] }`, sonst scheitert die Vite-Vorab-Bündelung an den Importen ohne Endung. Lokal läuft nur Node 22.12, deshalb ist 26.14.0 über nvm installiert.

**Verträge (zod, Typen nur per `z.infer`):**
- `Modifier = { target: /^(p1|p2|p3|p4a|species)\.[a-z][A-Za-z]*$/, kind: 'add'|'pct', value: number, source: { kind: 'part'|'bodyPlan'|'communication'|'values'|'ascensionPath'|'verbSet'|'worldMovesOn', id: kebab } }`. „Nur in der Chronik“ wird aus `source.kind === 'worldMovesOn'` abgeleitet, statt ein zweites Feld zu speichern. Es gibt einen Modifikator je (Quelle, Ziel); `upsertModifier` addiert die Stufen, und eine andere `kind` für dasselbe Paar wirft.
- `Species = { body: { parts: Part[] }, axes: { bodyPlan|communication|values: { value: <Enum>|null, locked: boolean } }, pointPools: { values: { military, economy }, ascensionPath: { biology, ingenuity } }` mit je `{ basePoints, inclinationPoints }`, `modifiers: Modifier[] }`. `Part = { partId: kebab, partType: kebab, level: int ≥ 1, appearance: { shape: kebab, size, color: '#rrggbb', instances: [{ x, y, angle }] } }`, wobei `instances` Position und Kopien sind (AD-12). Die Chronik fehlt (Story 1.3), Generation und Energie liegen im Phasenzustand.
- `RunWorld = { seed: uint32, rivals: [{ id, personality: 'aggressive'|'trading'|'isolationist' }] (Anzahl aus content), antagonist: { id } }`. Weil `antagonist` ein Einzelobjekt ist, gibt es genau einen, und sein Ort ist per Definition das Nachbarsystem. Das Verb-Set kommt in Story 1.3.
- `RunState = { seed, tick, nextId, runWorld, species, phase: { id:'p1', state: P1State }` (Union, Story 1.2 erweitert), `rng: Record<'<phaseId>.<teilsystem>', number[]>, commandLog: [{ tick, command }] }`. `tick` und `dispatch` ändern `RunState` an Ort und Stelle; geprüft wird vor jeder Änderung.
- `P1State = { map: { width, height, zones: [{ x, y, w, h, currentClass, currentSpeed, direction }] }, cell: { id, position, prevPosition, velocity, heading, prevHeading, angularVelocity, energy }, input: { thrust: 0..1, turn: -1..1, steerDirection: number|null }, food: [{ id, position }], generation }`.
- Befehle: `p1.setThrust { thrust }`, `p1.setTurn { turn }`, `p1.setSteerDirection { direction: number (−π..π) | null }` (Maus, Winkel in rad), `p1.spawnOffspring`, `editor.setBodyPlan { bodyPlan }`, `editor.addPart { partId, appearance }`. Ergebnis: `{ ok: true } | { ok: false, reason, params? }`.
- `Snapshot = DeepReadonly<{ tick, phaseId:'p1', species, p1: { cell (inkl. prev…), food, zones, mapSize, generation, energyMax, canSpawnOffspring } }>`. Es ist eine Sicht ohne Kopie, und Phase 1 grau sieht alles (Sicht nach AD-14 erst ab E2).
- Inhalte: `RunWorldContent = { rivalCount }`, `P1Content = { movement { thrust, drag, turnInertia, maxSpeed, turnRate }, current { calm|medium|strong: { min, max } }, map { width, height, zoneColumns, zoneRows }, food { count, energy, eatRadius }, energy { max, start, basalPerSecond, thrustPerSecond }, offspring { energyThreshold, cost, offspringEnergy }, startBody [{ partId, level }] }`, `Parts = [{ id: kebab, partType: kebab, maxLevel }]`. Die Liste der Bauteile enthält nur die Basis-Bauteile Geißel, Flosse, Mund: Filter und Mund: Beißer (ohne Wirkungen, E2).

**Startwerte:** Aus dem PT1-Bericht stammen Schub 420 E/s², Widerstand 1,6 /s, Drehträgheit 0,65 s, Höchsttempo 220 E/s und Strömung mittel 45 E/s. Aus dem GDD stammen ruhig 0–20, stark 90, Karte 4000², Nahrung +5, Energie 0–100, Grundumsatz 0,1/s, Schub 0,5/s, Nachwuchs ab 80 mit Kosten 60, Nachkomme 40, Startkörper Geißel 1 + Mund: Filter 1 und 3 Rivalen. Fünf Werte sind **vorläufig gesetzt**, weil weder der Bericht noch das GDD sie nennt; E2 ersetzt sie: `turnRate` 2,5 rad/s, `food.count` 300, `eatRadius` 20 E, `energy.start` 40 (wie ein Nachkomme), `zoneColumns`/`zoneRows` 4×4. Räubertempo 140 kommt erst mit Räubern (E2). Das Bewegungsmodell ist eigenständig: Die Drehrate nähert sich `turn × turnRate` mit der Zeitkonstante `turnInertia`. Der Schub wirkt entlang der Blickrichtung, die Geschwindigkeit fällt mit `exp(−drag·dt)` und wird auf `maxSpeed` gekappt, dazu kommt die Strömung der Zone. Die Maus setzt eine Richtung (Winkel vom Zellmittelpunkt zum Cursor); die Zelle dreht dorthin und gibt Schub. Gefressen wird bei Berührung (Filtermund).

**Tastenbelegung (Standard, GDD *Controls and Input*):** `thrust` W/↑, `turnLeft` A/←, `turnRight` D/→, `spawnOffspring` F, `menu` Esc (pausiert), `pause` P. Für die eigene Pause-Taste nennt das GDD für Phase 1 keine Taste, deshalb ist P gesetzt. Die Maus ist nicht belegbar: Linke Taste halten heißt Schub Richtung Cursor. Nachwuchs per Maus über die HUD-Schaltfläche. Gespeichert wird je Aktion eine Liste von `KeyboardEvent.code`.

**Obergrenze N = 8 Ticks je Frame:** Bei Tempo 3× (Phase 3/4a) und 30 FPS (Untergrenze von OKR-2) sind 6 Ticks je Frame fällig, bei 1× und 60 FPS nur einer. N = 8 greift erst unter 22,5 FPS bei 3× bzw. 7,5 FPS bei 1×, also weit unterhalb von OKR-1 und OKR-2, und begrenzt einen Rückstau auf 8 Ticks. N ist eine Konstante der Schleife in `app`, kein Spiel-Startwert.

**Werkzeuge:** ESLint 10.16 (Flat Config) + typescript-eslint 8.74 (Peer TS < 6.1 passt zu 6.0) + eslint-plugin-check-file 3.3 + eslint-config-prettier 10.1; Prettier 3.10. Biome und oxlint wurden verworfen, weil ihnen die verlangten Regeln für Import-Grenzen und AST-Selektoren fehlen.

| Durchsetzungs-Zeile | Umsetzung |
|---|---|
| Paketgrenzen | `no-restricted-imports` je Paket (`core`: `@ad-astra/*`, `pixi.js`, `@angular/*`, `idb`; alle: `@ad-astra/*/src/**`, relative Pfade in Nachbarpakete); `no-restricted-globals` für `window`, `document`, `localStorage`, `indexedDB`, `navigator` in `core`; dazu ist `core` mit `lib: ["ES2024"]` ohne DOM getypt |
| Phasen getrennt | aus einer Schleife über `p1/p2/p3/p4a` erzeugte `no-restricted-imports`-Regex-Muster gegen fremde Phasenordner |
| Zufall und Zeit | `no-restricted-properties` `Math.random`; `no-restricted-globals` `Date`, `performance`, `setTimeout`, `setInterval`, `requestAnimationFrame` in `core` |
| Logging | `no-console: error` in `core` |
| Eine Spielschleife | in `render`: `no-restricted-globals` `requestAnimationFrame`, `no-restricted-imports` `Ticker` aus `pixi.js`, `no-restricted-syntax` gegen `.ticker` |
| Keine Startwerte | `no-restricted-syntax` `Literal[raw=/^(?!(?:0|1)$)[0-9.]/]` in `core/src/phases/**` (−1 ist `-` + `1`) |
| Momentaufnahme nur lesen | `DeepReadonly` + Typtest mit `@ts-expect-error` (im `typecheck` enthalten) |
| Modifikator mit Quelle | Pflichtfeld im Schema + Typtest; die Formatversion folgt mit `save.ts` in Story 1.4 |
| Dateinamen | `check-file/filename-naming-convention` und `folder-naming-convention` KEBAB_CASE; JSON-Dateien und andere Nicht-TS-Dateien prüft `tools/conventions/files.test.ts` |
| Inhalts-IDs | Kebab-Regex in den Schemas; `content.test.ts` prüft alle JSON-Dateien |
| Befehle | Konventionstest über die registrierten Befehlstypen |
| Zustand nur JSON | `toStrictEqual(JSON.parse(JSON.stringify(state)))` nach Ticks und Befehlen |
| Typen aus Schemas | `no-restricted-syntax` in `core/src/schemas/**`: `TSInterfaceDeclaration` und `TSTypeAliasDeclaration`, die nicht `z.infer` sind |
| Formatierung, strikt | `prettier --check .`; `strict` + `noUncheckedIndexedAccess` in `tsconfig.base.json` |

**Entwicklerschritte (hitl):** (1) Nach dem Bau: GitHub-Repo `ad-astra` anlegen und Pages auf „GitHub Actions“ stellen. Ein anderer Repo-Name ändert `--base-href`. (2) Erster grüner Lauf: das Referenzgerät wählen und Modell, Grafik, Browser mit Version ins Epic unter Notes eintragen. (3) Die Ladezeit bis zum Hauptmenü mit kaltem Cache bei 50 Mbit/s (DevTools-Drosselung) messen, mit dem Wert `loads[].loadToMenuMs` aus dem Messprotokoll, und ins Epic eintragen. (4) Einen Push mit `Math.random` in `core` machen, um rote CI und unverändertes Pages zu zeigen.

## Verification

**Commands:**
- `pnpm install --frozen-lockfile` -- erfolgreich
- `pnpm typecheck && pnpm format:check && pnpm lint` -- ohne Fehler
- `pnpm test` -- alle Vitest-Projekte grün (core, content, conventions)
- `pnpm build` -- App-Build mit `--base-href=/ad-astra/`, eigener Lazy-Chunk für Phase 1
- `pnpm e2e` -- Rauchtest grün (Hauptmenü → neuer Durchlauf → Zellen-Canvas und Phase-1-HUD sichtbar)

**Manual checks:**
- `pnpm start`: schwimmen mit Tastatur und Maus, fressen, Nachwuchs mit F, Editor-Stub, Pause und Esc, Taste umbelegen und neu laden, Overlay; Messprotokoll in den DevTools unter IndexedDB `ad-astra`.
