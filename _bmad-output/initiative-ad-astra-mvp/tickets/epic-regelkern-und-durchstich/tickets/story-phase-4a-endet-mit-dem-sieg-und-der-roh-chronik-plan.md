---
title: 'Story 1.3 – Phase 4a endet mit dem Sieg und der Roh-Chronik'
type: feature
ticket: '3'
created: '2026-12-06'
status: built
baseline_revision: 'd19067fbdb7dc88ec6cd30210e7f7bab18485c8a'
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

**Problem:** Ein Durchlauf endet heute in Phase 3. Story 1.3 schließt den grauen Durchlauf: Aufbruch 3→4a mit festgeschriebenen Werten, graue Phase 4a mit Antagonist, Flotte, Invasion und deterministischem Auto-Kampf, MVP-Sieg mit Roh-Chronik, Niederlage, Wiederholungstest bis in 4a.

**Approach:** Phase 3 bekommt `departure` und `exit` (Werte festschreiben, Verb-Set-Platzhalter, Chronik-Einträge), Phase 4a wird ein eigenes Modul hinter `PhaseModule` mit eigener KI (Absender `antagonist`) und Auto-Kampf als reiner Funktion. Chronik-Einträge sind Teil des Speziesmodells; `run.depart` schreibt sie bei jedem Aufbruch generisch, ohne die `exit` von p1/p2 zu ändern.

## Boundaries & Constraints

**Always:** Spine AD-3, AD-7–AD-11, AD-13, Glossar. Alle Spielwerte von 4a und die vereinfachte Aufbruch-Bedingung 3→4a liegen in `packages/content`. `exit`/`enter` und Auto-Kampf sind rein. Auto-Kampf wird nur im Tick entschieden, Zufall nur aus `p4a.combat`. Die KI des Antagonisten handelt nur über `dispatch(run, command, 'antagonist')`. Chronik-Einträge sind Textschlüssel mit Parametern und Quelle. Alle bestehenden Tests bleiben grün.

**Entscheidung des Menschen (2026-12-06):** Grau bekommt Phase 3 das Zeitalter „Stadt“ (`p3-start-values.json` `ages` = `tribe, village, city`), damit ein Werte-Gleichstand (4:4) im Spiel erreichbar ist. Bedingung 3→4a: Rivale übernommen und Zeitalter „Stadt“ (letztes Zeitalter der Inhalte), wie im GDD. Das ist die einzige Änderung an Phase 3 außer `departure`/`exit`.

**Never:** Schwarm, Händlervolk, Bezirke, Ressourcen außer Material, Körperbau-Regeln in 4a (Trupp, Veteranen), vollständige Verb-Set-Zuordnung (E4/E5); Startstärke-Formel aus „Die Welt wartet nicht“ (E5); Darstellung der Chronik über eine Textliste hinaus, „Andere Weichen“ (E6); Spielstände, Neustart ab Phasenbeginn (1.4); Änderungen an Bewegung, Kampf und KI von Phase 1–3 und an den `exit` von p1/p2. Nichts stagen oder committen.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|---|---|---|---|
| Aufbruch 3→4a zu früh | Rivale nicht übernommen oder letztes Zeitalter fehlt | unverändert | `p3.departure.takeover` / `p3.departure.age` |
| Werte ungleich | Militär-Summe ≠ Wirtschaft-Summe, `valuesChoice` fehlt | `axes.values = Schwerpunkt`, gesperrt, Phase `p4a` | — |
| Werte-Gleichstand ohne Wahl | Summen gleich, `valuesChoice` fehlt | unverändert | `run.departure.valuesChoice` |
| Wahl ohne Gleichstand | Summen ungleich, `valuesChoice` gesetzt | unverändert | `run.departure.valuesChoice` |
| Schiff bauen | Material reicht, Heimatwelt eigen | Material −Kosten, Schiff nach Bauzeit in der Heimatflotte | `p4a.buildShip.material`; Flotte voll `p4a.buildShip.fleetFull` |
| Flotte verlegen | eigene, stehende Flotte, `ships` ≤ Bestand, Ziel bekannt | (Teil-)Flotte unterwegs, Ankunft nach Reisezeit | `p4a.moveFleet.unknown`, `.notOwn`, `.ships`, `.moving` |
| Invasion | eigene Flotte steht an fremder Welt | Kampf im nächsten Tick, nicht im Befehl | `p4a.invade.notAtEnemy` |
| Auto-Kampf | K_A×r_A vs. K_D×r_D | Sieger verliert `round(Schiffe × K_V/K_S × lossShare)`, Verlierer alle; ohne Verteidiger gewinnt der Angreifer verlustfrei; Gleichstand gewinnt der Verteidiger | — |
| Sieg | Invasion der Heimatwelt des Antagonisten gewonnen | `outcome = 'won'`, keine Ticks mehr wirksam | weitere `p4a.*`: `p4a.ended` |
| Niederlage | Antagonist gewinnt Invasion der Heimatwelt des Spielers | `outcome = 'lost'` | weitere `p4a.*`: `p4a.ended` |
| Pause | Pause oder Menü offen, Invasion befohlen | kein Tick, kein Kampf | — |

</frozen-after-approval>

## Code Map

- `packages/core/src/phases/phase-module.ts` -- Schnittstelle bleibt; `ai?` liefert Befehle, die `tick` mit dem Absender der Phase abgibt.
- `packages/core/src/sim/run.ts` -- `FOLLOWS.p3 = 'p4a'`, `prepareDeparture`-Überladung für `P4aModule`; `tick` nimmt den KI-Absender aus dem gebundenen Modul (`'rival'` in p3, `'antagonist'` in p4a).
- `packages/core/src/sim/active-phase.ts` -- `ActivePhase`/`BoundPhase` um p4a, `bind` mit Absender der KI.
- `packages/core/src/sim/departure.ts` -- Zweig p3→p4a, Prüfung `valuesChoice` nach `run.departure.points`, danach `recordDeparture` (Chronik) für jeden Aufbruch.
- `packages/core/src/sim/commands.ts` -- `PLAYER_AREAS` bleibt; Absender `antagonist` wie `rival` behandelt.
- `packages/core/src/sim/snapshot.ts` -- Union um `p4a`.
- `packages/core/src/schemas/{commands,departure,run-state,run-world,species}.ts` -- `issuerSchema` + `antagonist`; `departureChoices.valuesChoice?`; `DepartureStatus` (ready) + `valuesTie?`; `phaseStateSchema` + p4a; `runWorld.antagonist.verbSet`; `species.verbSet` (nullable) und `species.chronicle`.
- `packages/core/src/run-world/run-world.ts` -- Antagonist-Verb-Set per `random.pick` aus `run.world` **nach** den Rivalen (bestehende Rivalen-Persönlichkeiten bleiben gleich).
- `packages/core/src/phases/p3/{index,departure,exit}.ts` -- neu `departure`/`exit`; Tick, Kampf, KI unverändert. Vorbild `phases/p2/{departure,exit}.ts`.
- `packages/core/src/phases/p3/commands.ts` -- unverändert (`FACTION_OF` nur für p3).
- `packages/core/src/species/species.ts` -- `addBasePoints`, `lockAxis` wiederverwenden; Wert der Werte-Achse setzt `exit` p3.
- `packages/core/test/fixtures.ts` -- `newRun`, `prepareNext`, `toP2`, `toP3`, `conquer`, `play`, `deepFreeze` wiederverwenden; um `p4aContent`, `toP4a`, `winP4a` ergänzen.
- `packages/core/test/transitions.test.ts:172` -- bestehender Wiederholungstest p1→p3 als Vorbild für den Lauf bis 4a.
- `packages/app/src/app/phases/{phase-bundle,phase-loader}.ts` -- `P4aHud`, Bundle p4a, `NEXT_PHASE.p3 = 'p4a'`.
- `packages/app/src/app/session/run-session.ts` -- `preloadNext` um p4a; sonst unverändert.
- `packages/app/src/app/phases/p3/p3-pointer.ts` -- Vorbild für den Zeiger von 4a (Auswahl, Rechtsklick).
- `packages/app/src/app/{game-view,departure-dialog,defeat-view}.ts` -- HUD p4a, Niederlage in p4a, Sieg → Roh-Chronik; Dialog: Achse `values`, Wahl bei `valuesTie`, Pools mit 0 Punkten sind schon ausgeblendet (`departure-dialog.ts:240`).
- `packages/app/src/app/loop/game-loop.ts` -- `speedIn` erlaubt Tempo bereits in p4a.
- `packages/render/src/p3/{iso,p3-render-module}.ts` -- Vorbild für `render/src/p4a`.
- `eslint.config.js` -- Phasenregeln decken `p4a` schon ab (`PHASES`).

## Tasks & Acceptance

**Execution:**
- [x] `packages/core/src/schemas/{species,run-world,departure,commands,run-state,p4a-state}.ts`, `schemas/content/{p3-content,p4a-content,options}.ts`, `transitions/p3-p4a.ts`, `species/{chronicle,verb-set}.ts` -- Verträge (siehe Design Notes) -- AD-8, Contract index
- [x] `packages/core/src/run-world/run-world.ts` -- Verb-Set des Antagonisten per Seed -- AC2
- [x] `packages/core/src/phases/p3/{departure,exit,index}.ts` -- Bedingung, Werte festschreiben nach Schwerpunkt bzw. Wahl, `verbSet` über `assignVerbSet`, Chronik `verbSetFactors` und `worldMovesOn`, Übertrag -- AC1, AC2, AC7
- [x] `packages/core/src/phases/p4a/*`, `packages/core/src/p4a.ts`, `packages/core/package.json` -- Phase 4a grau: Material, `buildShip`, `moveFleet`, `invade`, Auto-Kampf, KI, Sieg/Niederlage, Ansicht; Einstiegspunkt `./p4a` -- AC3–AC5
- [x] `packages/core/src/sim/{run,active-phase,departure,snapshot,commands}.ts`, `src/index.ts` -- p4a verdrahten, `valuesChoice`, `recordDeparture` -- AC1, AC7
- [x] `packages/core/test/{p4a,auto-combat,chronicle,replay}.test.ts`, `departure.test.ts`, `fixtures.ts` -- Matrix oben; Auto-Kampf gegen M9; Lauf p1→Sieg mit allen Chronik-Kategorien und JSON-Rundlauf; Wiederholung bis Auto-Kampf inkl. geändertem Befehl; gleicher Seed → gleiche 4a-Startwelt und gleiches Antagonist-Verb-Set; `exit` p3 ändert seine Eingaben nicht -- AC1–AC7
- [x] `packages/content/{p3/p3-start-values,p4a/p4a-start-values,options}.json`, `package.json`, `test/content.test.ts` -- p3 `ages` um `city`; 4a-Startwerte siehe Design Notes; `options.phases.p4a`
- [x] `packages/render/src/p4a/*`, `packages/render/package.json` -- isometrisch grau: Welten, Besitzer, Flotten mit Schiffszahl, Auswahl, `pullBack`
- [x] `packages/app/src/app/phases/{phase-bundle,phase-loader}.ts`, `phases/p4a/{p4a-phase,p4a-pointer}.ts`, `session/run-session.ts` -- Bundle, Zeiger (Linksklick wählt eigene Flotte, Rechtsklick verlegt alle Schiffe der Flotte), Vorladen -- AC3
- [x] `packages/app/src/app/{game-view,departure-dialog,raw-chronicle-view}.ts`, `texts/de/{departure,p4a,chronicle}.ts` -- HUD (Material, Schiffe, Bau, Invasion), Dialog 3→4a mit Wahl bei Gleichstand, Niederlage → Hauptmenü, Sieg → Roh-Chronik → Hauptmenü -- AC1, AC4, AC8
- [x] `packages/app/src/input/{actions,key-bindings}.ts`, `test/key-bindings.test.ts` -- Aktionen `buildShip` (Standard `KeyN`), `invade` (`KeyI`); Pause/Tempo wie p3 -- AC10

**Acceptance Criteria:** Story-AC1–AC10 gelten unverändert. Zusätzlich:
- Given ein Durchlauf von Phase 1 bis zum Sieg in 4a, when die JSON-Rundlauf-Prüfung nach jedem Schritt läuft, then ist der Zustand JSON-gleich.
- Given ein Protokoll mit Befehlen von Spieler, Rivale und Antagonist, when der Wiederholungstest nur `issuer: 'player'` einspielt, then entstehen die KI-Befehle von selbst wieder und der Endzustand ist gleich.

## Implementation Notes

- `PhaseModule.ai` gets the species as third parameter (read only), so the antagonist compares K with the player's modifiers (AD-10, AD-14); p3's `rivalAi` ignores it. `BoundPhase` carries `aiIssuer` (`rival` in p3, `antagonist` in p4a, `null` in p1/p2); `dispatch` refuses an AI issuer outside its phase with `command.wrongIssuer`.
- `p3/commands.ts`: only the type of `FACTION_OF` became `Partial<Record<Issuer, Faction>>`, because `Issuer` now includes `antagonist`; behaviour unchanged.
- p3 content got `departure.basePoints` (0/0, the GDD names no base points at 3→4a); the condition is "rival taken over and last age of `ageUp.ages`".
- Values focus as `valuesFocus(species)` in `species/species.ts`, used by p3 `departure`, p3 `exit` and the departure dialog (no rule copy in the app).
- Losses of the auto-combat use K without random factor (M9 literally), capped at the winner's ships. A world is taken only by a won invasion; the combat result is kept in `P4aState.combats`.
- `fleetFull` counts all ships of a party plus the queue against `fleet.maxShips`. `p4a.moveFleet.sameWorld` added for a move to the world the fleet stands at.
- App: a right click on a foreign world sends the selected fleet and invades on arrival (UI state in `P4aPointer`, sent as `p4a.invade` between ticks via `PhaseView.afterTick`). Without it a human always loses the arrival race against the AI, which invades in the first tick after arrival.
- `PhaseView.press` carries the phase actions `buildShip`/`invade`; `DefeatView` takes its texts as input.

## Plan Change Log

## Review Triage Log

| # | Lens | Finding | Verdict | Evidence | Route |
|---|---|---|---|---|---|
| 1 | quick | Pre-ordered invasion dropped when the arriving fleet merges into a standing own fleet (`p4a-pointer.ts` `afterTick`) | medium | `arriveFleets` removes the arriving id after merging; `afterTick` finds no fleet, deletes the order, sends no `p4a.invade`; defeats the purpose of Implementation Note on the arrival race. | patch |
| 2 | quick | Values focus decided before 3→4a base points are credited (`p3/exit.ts`, `p3/departure.ts`) | low | Real only if `p3.departure.basePoints.values > 0`; content is 0/0 (GDD names none), so unreachable today; a fix spans exit, `depart`, and the dialog. | reject |
| 3 | quick | New terms missing from the spine glossary | low | Spine rule "Neue Begriffe ergänzt das Epic … im Glossar"; terms `antagonist` issuer, `won`, `valuesChoice/Tie/Focus`, invasion/auto-combat terms absent. Trivial doc addition. | patch |
| 4 | quick | AC9 (≤ 10 min run noted in the epic) not met | false | Not a code defect: the plan marks it a hitl developer step (Manual checks); it stays open for the human. | reject |

## Design Notes

**Verträge:**
```ts
// species: + verbSet: verbSet.nullable(), chronicle: ChronicleEntry[]
// ChronicleEntry = { phase: PhaseId, category, key: textKey, params: Record<string, string|number>,
//   source: { kind: modifierSourceKind | 'departure' | 'phase', id: kebabId } }
// category: 'body'|'axis'|'inclinations'|'values'|'ascensionPath'|'verbSetFactors'|'worldMovesOn'
// DepartureChoices + valuesChoice?: 'military'|'economy'; DepartureStatus(ready) + valuesTie?: boolean
// P3P4aCarryover = { material: number }   // grau 0; GDD-Rechnung (50 % der Vorräte) bringt E4
// assignVerbSet({ communication, valuesFocus, bioforms }): { verbSet: 'base', factors } // Platzhalter, E4 vervollständigt
```

**Chronik:** `recordDeparture(species, from)` in `species/chronicle.ts` hängt beim Aufbruch je Phase einen Eintrag `body` (Bauteile als `partId:level`, Komplexität), `axis` (Achse und Wert), `inclinations`, `values` und `ascensionPath` (Grund- und Neigungspunkte, Stand nach dem Aufbruch) an; Quelle `{ kind: 'departure', id: 'p1-p2' }`. `exit` p3 ergänzt `verbSetFactors` (Kommunikation, Werte-Schwerpunkt, Bioformen = false) und `worldMovesOn` (Spielzeit in Phase 3 in s, Quelle `worldMovesOn`; Wirkung ab E5). Die Roh-Chronik listet die Einträge als Text über `texts/de/chronicle.ts`.

**Werte-Schwerpunkt:** Summe Grund- + Neigungspunkte je Wert; größer gewinnt, Gleichstand braucht `valuesChoice`. Der p3-`departure` meldet `valuesTie`, damit der Dialog fragt.

**Phase 4a grau:** Welten aus den Inhalten (Heimatwelt, Heimatwelt des Antagonisten; Positionen in Welt-Einheiten), Reisezeit = Abstand / `fleet.speed`. Je Partei Material mit `materialPerSecond`, Schiff `cost`, `buildSeconds`, eine Bauschlange je Partei. Flotten `{ id, faction, worldId, ships, travel: { to, arrivesAtTick } | null, invading }`; Ankunft verschmilzt mit stehender eigener Flotte. `invade` markiert, der Tick rechnet `autoCombat` gegen alle fremden Schiffe an der Welt. `K = Schiffe × effectiveValue(combatPower, mods, 'p4a.combatPower') × supplyFactor`; Spieler-Modifikatoren aus `species.modifiers`, Antagonist ohne (grau). Nachschub 1,0, wenn die Reisezeit von der eigenen Heimatwelt ≤ `supplyRangeSeconds`, sonst 0,7.

**KI des Antagonisten** (`ai`, rein, zustandsbasiert): baut, solange Material reicht; schickt alle Schiffe über `defenders` hinaus per `moveFleet`, sobald sie ≥ `attackMinShips` sind und ihr K ≥ `attackRatio` × K der Heimatflotte des Spielers; an der Spielerwelt angekommen `invade`.

**Graue Startwerte 4a (vorläufig bis E5, im Spiel getestet bis ≤ 10 min):** Material 100 Start, 2/s; Schiff 50 Material, 10 s, Kampfkraft 10; Flotte max. 10; Reisezeit ins Nachbarsystem 30 s (`supplyRangeSeconds` 40); Antagonist startet mit 3 Schiffen, `defenders` 3, `attackMinShips` 4, `attackRatio` 1,3; `randomFactor` 0,9–1,1; `lossShare` 0,5; `supplyFactorFar` 0,7.

**Absender:** `issuerSchema` = `player | rival | antagonist`; `antagonist` darf wie `rival` nur Befehle seiner Phase senden. `p4a`-Handler bilden den Absender auf die Partei ab (`player`/`antagonist`).

## Verification

**Commands:**
- `pnpm typecheck && pnpm format:check && pnpm lint` -- ohne Fehler
- `pnpm test` -- alle Vitest-Projekte grün, inkl. `p4a`, `auto-combat`, `chronicle`, `replay`
- `pnpm build` -- eigener Lazy-Chunk für p4a
- `pnpm e2e` -- Rauchtest grün

**Manual checks:**
- `pnpm start`: p3 erobern und aufsteigen, Dialog 3→4a (bei Gleichstand Wahl, sonst ohne), 3 s Rückzug, 4a: Schiffe bauen, verlegen, Invasion, Sieg → Roh-Chronik mit drei Achsen und Punkten je Phase; zweiter Lauf: untätig bleiben → Niederlage → Hauptmenü; Pause, Esc, Tempo 1/2/3.
- Entwicklerschritt (hitl): Über den Pages-Link einen Durchlauf von der Zelle bis zum Sieg spielen, Dauer laut Messprotokoll ≤ 10 min, in die Messwerte-Tabelle des Epics eintragen (AC9).

