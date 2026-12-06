---
epic: epic-regelkern-und-durchstich
date: 2026-12-06
verdict: accepted-with-open-items
criteria: declared
headless: false
---

# Retrospektive: Regelkern und Durchstich (E1)

## Epic summary

**Epic:** [Regelkern und Durchstich](epic-regelkern-und-durchstich.md) (E1, erstes Epic der Initiative `initiative-ad-astra-mvp`). Kriterien: deklariert (Requirements R1–R15 und *Done when* im Epic). Keine Vorgaben des Nutzers zur Gewichtung.

| Ref | Story | status / state | Plan-Bereich (aus `baseline_revision`) | Commits |
|---|---|---|---|---|
| 1.1 | [Ein Durchlauf startet als graue Zelle in Phase 1](tickets/story-ein-durchlauf-startet-als-graue-zelle-in-phase-1.md) | done / done | `396c1df..7a0d5c4` | 7404ae3 feat, 6b8079f fix, 78fd57b docs, 7a0d5c4 (Plan 1.2) |
| 1.2 | [Der Aufbruch trägt die Spezies von Phase 1 bis in Phase 3](tickets/story-der-aufbruch-tragt-die-spezies-von-phase-1-bis-in-phase-3.md) | done / done | `7a0d5c4..d19067f` | 030f2aa feat, d19067f docs |
| 1.3 | [Phase 4a endet mit dem Sieg und der Roh-Chronik](tickets/story-phase-4a-endet-mit-dem-sieg-und-der-roh-chronik.md) | done / done | `d19067f..9aa9237` | 6003fb3 feat, 9aa9237 docs |
| 1.4 | [Speichern & Beenden und Neustart ab Phasenbeginn](tickets/story-speichern-beenden-und-neustart-ab-phasenbeginn.md) | done / done | `9aa9237..HEAD` (inferiert, HEAD = 45e0423) | 172e094 feat, 91d84b8 docs, 45e0423 docs |

- `pending_tickets`: leer. Keine Story steht noch auf `built`.
- Epic-Frontmatter steht noch auf `status: in-progress`; das Schließen ist Sache von Sofia (`bmad-agent-po`).
- Nach dem Ende des Epic-Bereichs kamen zwei Folge-Commits, die der Nutzer parallel zu dieser Retro gemacht hat: `1f1a4aa` (Gesamtlauf-Test unter dem CI-Timeout, mit Fix-Plan [plan-fix-ci-transitions-test-timeout.md](../../plan-fix-ci-transitions-test-timeout.md)) und `5dc03f5` (Pages-Artefakt im Build-Job hochladen). Sie zählen nicht zum Epic-Bereich, werden aber als Nachweis für F1 und F3 herangezogen.
- Historie linear, alle vier Baselines liegen auf `HEAD`, keine Merges. Gesamtbereich `396c1df..HEAD`: 11 Commits, 231 Dateien, +19 565 Zeilen (davon 5 168 `pnpm-lock.yaml`). Je Bereich: 1.1 +10 340 / 128 Dateien, 1.2 +4 728 / 99, 1.3 +3 173 / 76, 1.4 +1 324 / 24 (`git_evidence.py`).

**Evidenzinventar**

| Evidenz | Stand |
|---|---|
| Epic-Datei, `tickets.toml`, `.memlog.md` | gelesen |
| Story-Dateien (4) und Pläne (4) inkl. Frozen-Block, Implementation Notes, Plan Change Log, Review Triage Log | gelesen |
| Initiative-Datei | nicht geöffnet: alle `covers`-IDs sind im Epic ausformuliert |
| Companion [Architektur-Spine](../../arch-spine-ad-astra/arch-spine-ad-astra.md) | nur die zitierten Abschnitte, über die Teilanalysen |
| Run-Ordner (`<type>-*/`) im Epic-Ordner | keine vorhanden |
| Vorherige Retrospektive | keine: E1 ist das erste Epic in der `epics`-Reihenfolge |
| Session-Logs | vorhanden (Claude-Code-Transkripte im Nutzerprofil), ausgewertet für die Prozess-Lehren |
| CI-Läufe und Pages-Deployments (GitHub) | gelesen: 3 CI-Läufe, 2 Deployments |
| Lokale Läufe am 2026-12-06 | `typecheck`/`format:check`/`lint` grün; Vitest 223/223 grün; `build` grün; Playwright 18/18 grün |

## Findings

Disposition je Befund: **fix now** / **defer** / **accept**, dazu die vorbeugende Lehre. Quellen: Code bei `HEAD` 45e0423, Commits, Pläne, GitHub-Läufe, Session-Logs. Befunde aus Teilanalysen sind gegen den Primärcode nachgeprüft; was nur plausibel ist, steht als *plausibel* da.

### A. Betrieb, CI und Auslieferung

- **F1 – CI auf `main` war rot, Pages stand noch auf Story 1.1. Inzwischen behoben.** CI-Lauf 47611352460 (Push von 45e0423, 2026-12-06) scheitert in `pnpm test`: `packages/core/test/transitions.test.ts:231` „stays JSON-equal after every step“ braucht auf dem Runner 5 674 ms bei 5 000 ms Standard-Timeout (lokal 2 587 ms). Die einzigen Pages-Deployments sind 7404ae3 und 78fd57b (beide 1.1). Die Stories 1.2–1.4 wurden nie einzeln gepusht und gingen in einem Push hinaus. Der Deploy-Job wurde übersprungen, das Gate selbst wirkt also. → **fix now, erledigt:**
  - `1f1a4aa` lässt `commandLog` je Schritt aus und setzt `30_000` ms. Der Lauf auf `1f1a4aa` war in check, build und e2e grün, scheiterte aber in deploy („Deployment failed, try again later“).
  - `5dc03f5` lädt das Pages-Artefakt im Build-Job hoch. CI-Lauf 47613244425 ist komplett grün, und Pages wurde am 2026-12-06 um 05:31:43Z deployt.
  - `deploy` hängt weiter an `e2e` (`.github/workflows/ci.yml:81`), das Gate hält also.

  Lehre: Story erst „done“, wenn ihr Push grün ist und deployt hat.
- **F2 – Gleicher Fehler in zwei Stories unterschiedlich gelöst (Naht 1.2/1.3).** Story 1.3 hat beim Gesamtlauf-Test `replay.test.ts:37-52` `commandLog` je Schritt ausgelassen und `30_000` ms gesetzt. Den Zwilling aus 1.2 in `transitions.test.ts:221-244` hat sie nicht angepasst. Die JSON-Rundlauf-Prüfung steht sechsmal kopiert (`commands.test:77`, `p2:96`, `p3:170`, `p4a:298`, `replay:48`, `transitions:241`). Ursache von F1. → Der Zwilling ist mit `1f1a4aa` angeglichen. Der gemeinsame Helfer fehlt weiter (**defer**, A5). Lehre: gemeinsamer Test-Helfer für Gesamtläufe.
- **F3 – Die Messwerte von 1.2–1.4 in der Epic-Tabelle stammen nicht „über den Pages-Link“. Nachgemessen auf Pages.** Laut Messwerte-Tabelle wurde „im Produktions-Build über den Pages-Link“ gemessen. Pages hatte den Code von Phase 2 an aber nie (F1). Das vom Nutzer eingefügte Messprotokoll (Session-Logs der Stories 1.2 und 1.3, 2026-12-06 04:18 und 05:16) enthält Läufe ab 2026-12-05T04:09Z, also vor dem ersten Pages-Deployment (04:29Z). Es liegt im IndexedDB eines anderen Origins, sehr wahrscheinlich `localhost` und eventuell im Dev-Modus. Betroffen sind die Zeilen Phasenwechsel, Durchlauf ≤ 10 min und Fortsetzen; die Ladezeit (1.1) wurde auf Pages gemessen. Der Nutzer hat bestätigt, dass diese Messungen lokal liefen. → **fix now, nachgemessen:** Nach dem Deploy von `5dc03f5` hat der Nutzer eine Messreihe auf Pages geliefert (Messprotokoll, in dieser Retro-Sitzung eingefügt):
  - **Durchlauf:** Seed 2446917440, Start 05:32:17Z, Ende mit dem Sieg (vom Nutzer bestätigt). 4:48 min: p1 58,4 s, p2 14,4 s, p3 38,9 s, p4a 167,5 s und drei Phasenwechsel mit zusammen 9,1 s.
  - **Phasenwechsel:** 3 045 / 3 040 / 3 045 ms.
  - **Fortsetzen:** 222 ms.
  - **Ladezeit:** 513 ms (05:32:06Z). Die 579 ms um 05:22:22Z stammen noch vom Stand 1.1.

  Laut Nutzer lief die Reihe auf demselben Gerät wie die lokalen Reihen, ohne Drosselung. Der Cache-Zustand ist nicht protokolliert. Die Messwerte-Tabelle im Epic nennt noch die lokalen Werte und die falsche Bedingung „über den Pages-Link“; das korrigiert A2. Lehre: Das Messprotokoll sollte Origin und Build-Kennung führen.
- **F4 – Der absichtlich rote Lint-Push (1.1 AC8, Plan 1.1, Entwicklerschritt 4) wurde nie gemacht.** Es gab nur drei CI-Läufe; der einzige rote ist F1. → **accept**: Lauf 47611352460 belegt, dass Rot das Deployment verhindert. Die Story-AC wird über Sofia abgeglichen.
- **F5 – Das DB-Upgrade v1→v2 kann an offenen Tabs mit altem Stand hängen.** `packages/app/src/app/storage/db.ts:27-37`: `openDB` hat weder `blocked`- noch `blocking`-Handler. Ein abgelehntes Promise bleibt in `connection` gecacht. 1.4 hat das als Sonderfall abgelehnt (Triage #3). Beim Deploy von `5dc03f5` (2026-12-06) traf genau dieser Wechsel von DB-Version 1 auf 2 die Nutzer; ein Fehler dabei ist nicht belegt. Jeder künftige Versionssprung hat dasselbe Risiko. Ein hängendes `openDB` blockiert `App.exclusive` und damit „Neuer Durchlauf“ und „Fortsetzen“. → **defer** in die Robustheits-Story (A4).

### B. Nahtstellen zwischen den Stories (Review-Linsen)

- **F6 – Normales Spielen kann beide Spielstände löschen (Naht 1.2/1.4).** Ablauf: In p3 „Speichern & Beenden“, fortsetzen, nach p4a aufbrechen (`phaseStartSave` = p4a), über „Zum Hauptmenü“ ohne Speichern raus, „Fortsetzen“ (wieder p3), dort verlieren, „Phase neu starten“. Dann passt `fits()` nicht, und `restartPhase` ruft `discard()` auf, das beide Stände löscht (`app.ts:106-116`, `app.ts:186-188`). Dazu kommt der Hinweis „verworfen“, der wie ein Formatfehler wirkt. Das Ergebnis folgt aus zwei menschlichen Entscheidungen im Plan 1.4: Der Fortsetzen-Stand bleibt nach dem Laden bestehen, und „Zum Hauptmenü“ lässt ihn stehen. Verwandte Pfade:
  - Ein fehlgeschlagenes Schreiben des `phaseStartSave` landet nur in `console.warn` (`game-view.ts:510-513`, Adversarial #11).
  - Ein Fehler bei `saves.clear()` beim neuen Durchlauf wird verschluckt (Adversarial #17).
  - Bei einem Lesefehler liefert `hasResume` `false` (`save-store.ts:31-38`). Das versteckt „Fortsetzen“, und der verbleibende Knopf „Neuer Durchlauf“ löscht den Stand. Das widerspricht AD-6 und der eigenen Lesefehler-Regel aus 1.4 Triage #2.

  → **fix now** als Bug-Story (A3). Lehre: Das I/O-Matrix-Raster eines Plans sollte Folgen über mehrere Sitzungen hinweg abdecken (Speichern → Aufbruch → Hauptmenü → Fortsetzen).
- **F7 – „Invasion bei Ankunft“ geht über Speichern/Fortsetzen verloren (Naht 1.3/1.4).** Die Absicht liegt nur im UI-Zustand von `P4aPointer` (`p4a-pointer.ts`). Plan 1.4 klammert sie bewusst aus dem Stand aus („Oberflächenzustand“). Nach dem Fortsetzen kommt die Flotte an und bleibt stehen. Laut Plan 1.3 (Implementation Notes) verliert ein Mensch ohne diese Vormerkung das Ankunftsrennen gegen die KI immer. → **defer** nach E4/E5: die Absicht als Kernzustand führen oder die Folge dokumentieren und testen. Lehre: Regelrelevante Absichten nicht in UI-Zustand legen.
- **F8 – Scheitert der Sitzungsstart, gibt es keinen Ausweg.** `game-view.ts:487-500`: `afterNextRender(() => void this.startSession())`, ohne `catch` um `import()` und `RunSession.create`. Auslöser können ein Chunk-404 nach einem Redeploy, kein WebGL oder ein Stand sein, der das Schema erfüllt, sich aber nicht wiederherstellen lässt. Ohne `InputController` wirkt auch Esc nicht, die Ansicht bleibt bei „Lädt“. → **defer** in A4.
- **F9 – Weitere Robustheitslücken in der App** (bestätigt, wo nicht anders vermerkt):
  - `run-session.ts:283-290` `destroy()` während der Inszenierung zerstört dasselbe Render-Modul zweimal (`staging.view === this.view` bis zum Ende der Inszenierung, Zeile 269).
  - `preloadNext` versucht ein gescheitertes Laden ohne Backoff alle 100 ms erneut; 1.2 Triage #5 hat das abgelehnt.
  - *Plausibel:* Eine Ausnahme in `frame()` der Schleife lässt das Spiel einfrieren, ohne Anzeige.
  - *Plausibel:* Niederlage und Sieg werden nur über das gedrosselte HUD (≤ 10 Hz) erkannt. In der Lücke lässt sich ein beendeter Zustand speichern (`game-view.ts:528-540`).
  - *Plausibel:* `endRun` und `winRun` laufen nicht über `exclusive`, und „Phase neu starten“ kann „Hauptmenü“ überholen (`app.ts:106-128`).

  → **defer** in A4.
- **F10 – Spielstände tragen keine Inhaltsversion.** `restoreRun` baut die Regeln aus dem aktuellen Content (`core/src/sim/run.ts:85-97`). Ein Beispiel für die Folge: `p3/ai.ts:12` greift nur bei `elapsedTicks === attackAfterTicks` an, ein kleinerer Wert nach einem Deploy heißt also „nie“. Der Spine listet den Content-Hash ausdrücklich als *Explicitly deferred* (Plan 1.4 Never). → **accept** für die graue Phase. Vor dem Epic, das die Startwerte ernsthaft ändert (E2), sollte das als offene Frage am Spine neu bewertet werden.
- **F11 – `SAVE_FORMAT_VERSION` hängt nur am Review.** `core/src/schemas/save.ts`: Der Kommentar verlangt eine Erhöhung bei inkompatiblen Schemaänderungen. Kein Test und keine Lint-Regel erzwingt das. Projektregel: Konventionen zuerst per Lint, dann per Test absichern. → **defer** in A5 (Schema-Snapshot-Test).

### C. Aggregat-Sichten

- **F12 – God-Class `game-view.ts`.** 806 Zeilen. Alle vier Stories (5 Commits) haben die Datei geändert: netto +327 / +14 / +290 / +129 / +46. Inhalt: vier HUD-`@case`-Blöcke je Phase (Z. 126-259), sechs Phasenzweige im TS-Code (Z. 531, 533, 535, 576, 671, 694), 13 phasenspezifische Text-Helfer (Z. 729-786). Insgesamt etwa 14 Verantwortlichkeiten, darunter Sitzung, HUD, Gründe→Text, sieben Overlays mit Pause, Speichern und Messung. Daneben `run-session.ts` (372 Zeilen, 9 Phasenzweige) und `departure-dialog.ts` (344). E2–E5 bauen jede Phase aus und würden genau hier weiter anwachsen. → **defer** als Umbau vor bzw. zu Beginn von E2 (A6). Lehre: Phasenspezifisches gehört ins Phasenpaket (`phases/pX/`); p4a macht das mit `PhaseView.press` schon vor.
- **F13 – Regeln oder Tabellen sind in der App und in `core` doppelt.**
  - Die Phasenfolge steht viermal im Code: `core/src/sim/run.ts:116` `FOLLOWS`, `app/.../phase-loader.ts:8` `NEXT_PHASE`, `core/src/species/chronicle.ts:14` `NEXT`, `app/.../raw-chronicle-view.ts:7` `NEXT`.
  - Welche Achse ein Aufbruch festschreibt, steht zweimal: `chronicle.ts:8` und `departure-dialog.ts:12`.
  - `canBuild` in `p4a-phase.ts:43-44` wiederholt die Prüfung aus `p4a/commands.ts` und aus der KI. p1 bezieht `canSpawnOffspring` dagegen aus dem Snapshot.
  - `invadableFleets` (`p4a-pointer.ts:14`) wiederholt die Vorbedingung von `p4a.invade`.

  → **defer** in A6. Lehre: Bedingungen kommen aus dem Snapshot des Kerns (Vorbild p1). Für jede Tabelle gibt es genau eine Quelle, oder ein Test hält die Kopien gleich.
- **F14 – Weitere Duplikate quer über die Stories.**
  - Render-Kamera: `lerp` steht in allen vier Render-Modulen.
  - `screenToWorld` und `worldToScreen` sind in p3 und p4a identisch, p4a hat dazu `fleetToScreen`. `iso.ts` gibt es zweimal, nur die Konstantennamen unterscheiden sich.
  - `toTicks` steht in `p3/rules.ts:32` und `p4a/rules.ts:29`, nicht in `sim/ticks.ts`.
  - `FACTION_OF` steht doppelt.
  - In den Tests stehen der Abweisungs-Helfer dreimal, der Gesamtlauf-Helfer viermal und `readDb` zweimal in e2e.
  - Die Zeitmessung „Klick → Steuerbarkeit“ ist in `run-session.ts:301-314` zweimal gebaut.

  → **defer** in A6.
- **F15 – Architektur.**
  - Die Phasentrennung im Kern hält: Phasen importieren nur `schemas`, `sim`, `species`, `transitions` und `phase-module`.
  - Zyklen: einer nur über Typimporte (`sim/run.ts → commands.ts → departure.ts → run.ts`) und einer echt (`app/storage/db.ts` ↔ `measurement/measurement-log.ts`, seit 1.1).
  - `e2e/saves.spec.ts` importiert `packages/core/src` und `core/test/fixtures`. Die Grenzregel in `eslint.config.js:107-111` gilt nur für `packages/**`, `e2e/` und `tools/` sind ungeprüft (1.4 Triage #4 hat das abgelehnt).

  → **accept** (e2e) und **defer** (Zyklus `db` ↔ `measurement`). Die Abweichung für `e2e/` gehört in den Spine, damit sie nicht wiederholt gemeldet wird.
- **F16 – Musterabweichungen.**
  - Phasenaktionen laufen auf drei Wegen (p1/p2 direkt in `GameView`, p3 per Dialog, p4a per `PhaseView.press`).
  - Gründe sind als `z.string()` typisiert (`schemas/commands.ts:149`), Chronik-Schlüssel dagegen mit `textKeySchema` geprüft.
  - `p3.lost` und `p4a.ended` haben zwei Segmente statt drei.
  - Gründe werden über den ersten Treffer in sechs Wörterbüchern übersetzt (`game-view.ts:60-82`). Alle 36 Gründe haben einen Text, aber kein Test prüft die Vollständigkeit.
  - Kommentare sind durchgehend Englisch. Nur die Implementation Notes der Pläne wechselten in 1.3/1.4 die Sprache, der Code nicht.

  → **defer** in A5 und A6.

### D. Spec-zu-Umsetzung

- **F17 – Unbelegte oder nur teilweise belegte Anforderungen.**
  - R1: „gleicher Seed, gleiche Startwelt“ hat einen direkten Test nur für p1 und p4a; p2 und p3 sind nur transitiv über den Wiederholungstest belegt.
  - R13: Keinen Test haben die Pause-Verdrahtung der Overlays (`game-view.ts:550-559`, `overlayOpen` → `syncPause`), die Tastenhinweise im HUD aus der Belegung und „umbelegte Taste wirkt nach Neuladen“ (1.1 AC7).
  - R10: In e2e wird Fortsetzen nur in p1 geprüft. Die Niederlage entsteht dort über einen eingespielten verlorenen Stand, nicht im Spiel.
  - R3: Die Dialog-Seite des Aufbruchs 3→4a mit Werte-Gleichstand hat keinen App- oder e2e-Test (`departure-dialog.ts:246-249`, `:332-342`), und ebenso der `phaseStartSave` für p4a. Der Kern verlangt `valuesChoice` exakt bei Gleichstand (`run.departure.valuesChoice`); eine Regression im Dialog hielte den Spieler in p3 fest.
  - R15: `resumeRun` soll den vorhandenen Lauf weiterführen; das prüft kein Test (`measurement-log.ts:106-118`, der e2e-Test prüft nur `resumes.length`). Ohne Test bleiben auch `freshSeed`, `playTimeMs` und `phaseChanges`.

  → **defer** in A5.
- **F18 – Das Messprotokoll unterscheidet weder Ausgang noch Versuche.** Es gibt kein Feld für gewonnen oder verloren; die Epic-Tabelle räumt das selbst ein. Die Spielzeit verlorener Versuche und Neustarts zählt in denselben Phaseneintrag. Ein Phasenwechsel kann nach einem Rücksprung doppelt erscheinen (`measurement-log.ts:106-156`). Der Wert 7:46 min für den Durchlauf wurde im Session-Log von 1.3 mit „Falls der zweite Lauf doch der Sieg war, sag Bescheid“ eingetragen. Der Nutzer hat inzwischen bestätigt, dass es der Sieg war, ebenso für den Pages-Lauf (F3). Für spätere Messungen bleibt die Lücke. → **defer** nach E6 (Spec-Abgleich, A7).
- **F19 – Veraltete oder abweichende Spec-Texte.**
  - 1.1 AC10 verlangt das Referenzgerät „im Epic notiert“. Es steht nach einer Entscheidung des Nutzers nur lokal, weil das Repo öffentlich ist.
  - 1.2 AC7 und 1.3 AC4 sagen noch „Niederlage → Hauptmenü“; das hat 1.4 abgelöst.
  - Die Design Notes von Plan 1.4 nennen `structuredClone`, der Code nutzt `cloneJson` (`core/src/sim/save.ts`).
  - Die Frontmatter des Epic steht noch auf `in-progress`.

  → **accept** (Gerät) und Spec-Abgleich über Sofia (A7).
- **F20 – Verhalten, das keine Spec verlangt.**
  - Vorgemerkte Invasion in `P4aPointer`.
  - Hinweis `save-load-failed` mit Erhalt beider Stände.
  - Fehlerhinweis beim Schreiben von „Speichern & Beenden“.
  - Rebind tauscht die Tasten.
  - Leertaste als zweite Pause-Taste.
  - Gespeicherte Belegungen werden mit neuen Standardtasten zusammengeführt.
  - Neue Gründe: `p4a.moveFleet.sameWorld`, `p3.moveUnits.notOwn`/`outsideMap`, `command.wrongIssuer`.
  - Kampfverlauf `combats` im Zustand von p4a.

  → **accept**, aber in den Specs von E4 und E6 verankern, damit spätere Epics das nicht unwissentlich brechen (A7).

### E. Prozess (Session-Logs)

Jede Story hat ein Transkript. Planungs- und Bau-Sitzungen sind getrennt: für 1.1 vier, für 1.2 zwei, für 1.3 zwei, für 1.4 drei.

- **P1 – Spine-Regeln kamen nicht im Plan-Design an.** In 1.2 handelte die Rivalen-KI am Befehlsweg vorbei. AD-3 stand im Spine, der Plan legte aber keinen Absender fest (Triage #2 `bad_plan`). Der erste Bau (etwa 20 min Arbeit) wurde komplett verworfen (Plan Change Log, Change 1). In 1.1 stammten der falsche Mausvertrag und die unterdämpfte Lenkformel aus den Design Notes und Tasks des Plans selbst (Triage #8, #12, #13 `bad_plan`). Der erste Review-Fix (#1) verschärfte das Problem. → Lehre: Der Plan nennt je referenzierter AD, wie das Design sie erfüllt.
- **P2 – Vor dem Review hat niemand gespielt.** Session-Log von 1.1 (05:42): „Bisher hat niemand das Spiel von Hand gespielt.“ Der Editor-Stub wurde nur durch Lesen des Codes geprüft. Der Nutzer fand danach „die steuerung per maus ist quasi unbenutzbar“. → Lehre: Bei Stories mit Spielgefühl gehört ein kurzer manueller Spieltest vor die Review.
- **P3 – Alle Messkriterien wurden als „hitl, kein Code-Defekt“ abgelehnt** (1.1 #7/#14, 1.2 #1, 1.3 #4, 1.4 #1). Die Werte kamen danach aus eingefügten Protokollen, ohne Prüfung von Origin und Build (→ F3).
- **P4 – Nur die Review-Linse `quick`.** Die Linse war je Story fest eingestellt. Die Nahtstellen-Befunde dieser Retro (F6, F8, F9) hat keine Story-Review gesehen. Der Nutzer musste in 1.4 nachfragen („was waren die findings, die du ignoriert hast?“) und hat eine Ablehnung überstimmt (Triage #2). In 1.2 hat er den Aufschub der Glossarbegriffe korrigiert (Triage #10).
- **P5 – Pläne über dem Umfangsziel:** etwa 5 000 (1.1) und 3 500 Tokens (1.2) gegen das Ziel von 1 600. 1.3 und 1.4 haben ihre offenen Fragen vor der Freigabe geklärt, und es gab keine `bad_plan`-Routen mehr. Das ist eine messbare Verbesserung über das Epic.
- **P6 – Werkzeugreibung:**
  - Der Klassifikator blockierte `git add -N` in jeder Story.
  - Das Alias `test` → `npm test` störte Dateiprüfungen.
  - Der Push von 1.1 scheiterte am fehlenden Token-Scope `workflow`.
  - Ein Modul-Update zwischen 1.1 und 1.2 hat der Nutzer bewusst vollständig abgebrochen und alle Artefakte entfernt.

  → beobachten.
- **Positiv belegt:**
  - Der Determinismus trägt über alle Stories: Der Wiederholungstest läuft bis in den Auto-Kampf, ein geänderter Befehl ergibt einen anderen Endzustand (`replay.test.ts:54-75`), und Speichern/Laden ist exakt bis zwischen zwei Befehle eines Ticks (`save.test.ts:106-132`).
  - Alle Zeilen aus *Durchsetzung der Konventionen* sind per Lint oder Test mit Verstoß-Fixtures abgesichert (`tools/conventions/lint-rules.test.ts`).
  - Die Phasentrennung hält (F15).
  - Alle Chronik-Kategorien sind getestet (`chronicle.test.ts:6-30`).
  - Messziele: Ladezeit 194 ms (Pages) bei Ziel ≤ 10 s. Phasenwechsel 3 036 ms bei Ziel ≤ 5 s und Fortsetzen 67 ms bei Ziel ≤ 2 s, beide nicht auf Pages gemessen (F3).

## Behavior verification

Lokal am 2026-12-06 auf `HEAD` 45e0423 (Node 26.14.0 laut `.nvmrc`):

- `pnpm typecheck`, `pnpm format:check`, `pnpm lint`: grün.
- `pnpm test`: 23 Dateien, 223 Tests grün. Langsamste Tests: `transitions.test.ts` „stays JSON-equal after every step“ 2 587 ms (5 000 ms Limit; auf dem CI-Runner 5 674 ms, siehe F1) und `replay.test.ts` 1 153 ms.
- `pnpm build`: grün. Eigene Lazy-Chunks für p1–p4a und `run-session`, Initial 658,7 kB (140 kB Transfer).
- `pnpm e2e`: 18/18 grün. Abgedeckt: Rauchtest, Overlay, Fortsetzen p1, unpassender Stand, DB v1→v2, Phasenbeginn-Stand nach 1→2, Neustart p3/p4a aus eingespieltem Stand, Abgleich beim Neustart, Lesefehler, Löschen bei neuem Lauf und Sieg.
- GitHub zum Zeitpunkt des Laufs: CI-Lauf auf `main` rot (F1), Pages auf 78fd57b.
- Nachtrag am 2026-12-06 nach den Folge-Commits: CI-Lauf 47613244425 auf `5dc03f5` grün in allen vier Jobs, Pages deployt (05:31:43Z). Die Messreihe des Nutzers auf Pages ist in F3 festgehalten.

**Nicht ausgeführt:** Ein manueller Durchlauf im Browser von der Zelle bis zum Sieg fand in dieser Retro nicht statt. Das Verhalten der Phasen 2–4a im Browser stützt sich auf die Vitest-Gesamtläufe, auf die e2e-Tests mit eingespielten Ständen und auf die Spieltests des Nutzers während der Stories (laut Session-Logs). Die Spieltests liefen nicht auf Pages (F3).

## Previous-retro follow-through

Es gab nichts nachzuverfolgen, weil keine vorherige Retrospektive existiert. E1 ist das erste Epic der Initiative in der `epics`-Reihenfolge von `tickets.py status`.

## Action items

Alle Punkte sind **vorgeschlagen, nicht angewendet**. Code-Korrekturen laufen über den normalen Dev-Loop (Amelia, `bmad-build`). Spec-Abgleiche wendet der Mensch über Sofia (`bmad-agent-po`) an.

| # | Aktion | Befunde | Art | Owner |
|---|---|---|---|---|
| A1 | Den Gesamtlauf-Test in `transitions.test.ts:231` wie `replay.test.ts` umbauen, pushen, CI grün, Pages-Deploy des Stands 1.4. **Erledigt** mit `1f1a4aa` und `5dc03f5` (CI-Lauf 47613244425). Der gemeinsame Helfer für die sechs Kopien der Rundlauf-Prüfung ist nach A5 verschoben. | F1, F2 | Remediation, erledigt | Entwickler |
| A2 | Die Messwerte-Tabelle im Epic auf die Pages-Reihe aus F3 umstellen: 4:48 min Durchlauf mit Sieg, Phasenwechsel 3 045 ms, Fortsetzen 222 ms. Die Spalte „Bedingungen“ korrigieren und die lokalen Werte als lokal kennzeichnen. Die Messung selbst ist **erledigt**, die Tabelle offen. | F3, F18 | Spec-Abgleich | Sofia (mit dem Nutzer) |
| A3 | Bug-Story „Spielstände konsistent halten“. Inhalt: Ein unpassender `phaseStartSave` löscht nicht mehr auch den `resumeSave`. Nach Aufbruch und Neustart sind die beiden Stände konsistent. Schreibfehler des Phasenbeginn-Stands werden angezeigt. Ein Fehler bei `clear()` bricht den neuen Lauf ab. `hasResume` hat drei Zustände. Ein beendeter Zustand wird nicht gespeichert. Mit e2e-Fall für die Abfolge aus F6. | F6, F9 | Remediation, fix now: fließt laut Entscheidung des Nutzers in die erste Story von E2 ein | Sofia (erste E2-Story) → Entwickler |
| A4 | Robustheits-Story App. Inhalt: `catch` um `startSession` mit Rückkehr ins Menü, `blocked`/`blocking`-Handler in `db.ts` und Zurücksetzen der gecachten `connection` bei Ablehnung (vor der nächsten Erhöhung von `DB_VERSION`), Backoff in `preloadNext`, kein doppeltes `destroy` während der Inszenierung, Fehlerbehandlung in der Spielschleife, `endRun`/`winRun` über `exclusive`. | F5, F8, F9 | Remediation, defer | Sofia (Story) → Entwickler |
| A5 | Testlücken nach der Projektregel „erst Lint, dann Test“ schließen:<br>• e2e für die Pause bei offenen Overlays<br>• e2e für den Aufbruch 3→4a mit Werte-Gleichstand inklusive `phaseStartSave` p4a<br>• `resumeRun` führt denselben Lauf weiter<br>• Vollständigkeit der Grund-Texte<br>• Snapshot-Test des Spielstand-Schemas gegen `SAVE_FORMAT_VERSION`<br>• gleiche Startwelt für p2/p3<br>• Tastenbelegung nach Neuladen<br>• Lint-Grenzregel auch für `e2e/` und `tools/`, oder eine dokumentierte Ausnahme | F11, F15, F16, F17 | Remediation, defer | Entwickler (Dev-Loop) |
| A6 | Umbau vor bzw. zu Beginn von E2:<br>• HUD, Aktionen und Text-Helfer je Phase aus `game-view.ts` in die Phasenpakete verlagern (Vorbild `PhaseView.press`)<br>• Phasenfolge und Achsen-Zuordnung mit genau einer Quelle im Kern<br>• Bedingungen wie `canBuild` aus dem Snapshot<br>• `toTicks` und die Kamera-/Iso-Helfer teilen<br>• den Zyklus `db` ↔ `measurement` auflösen | F12, F13, F14, F15, F16 | Remediation, defer | Winston (Schnitt) → Entwickler |
| A7 | Specs abgleichen:<br>• 1.1 AC8 (Rot-Beweis durch Lauf 47611352460 akzeptieren) und AC10 (Gerät nur lokal)<br>• 1.2 AC7 und 1.3 AC4 (Niederlage → Neustart)<br>• Design Notes von Plan 1.4 (`cloneJson`)<br>• das ungeforderte Verhalten aus F20 und die Vormerkung der Invasion (F7) in den Specs von E4/E6 verankern<br>• Ausgang und Versuche im Messprotokoll (F18) in E6 aufnehmen<br>• Content-Hash im Spielstand (F10) als offene Frage am Spine vor E2 neu bewerten | F4, F7, F10, F18, F19, F20 | Spec-Abgleich | Sofia (mit dem Nutzer) |
| A8 | Lehre: Eine Story gilt erst als done, wenn ihr Push auf `main` grün ist und deployt hat. Messschritte nennen die URL bzw. den Build, und das Messprotokoll führt Origin und Build-Kennung. | F1, F3, P3 | Prozess | Amelia (Definition of Done), Entwickler |
| A9 | Lehre für die Pläne: Je referenzierter AD festhalten, wie das Design sie erfüllt, und einen Nahtstellen-Abschnitt anlegen (Folgen über mehrere Sitzungen und Stories hinweg im I/O-Raster). Bei Stories mit App-Verdrahtung neben `quick` auch die Edge-Case-Linse fahren. Bei Stories mit Spielgefühl vor der Review einen kurzen manuellen Spieltest machen. | P1, P2, P4, F6 | Prozess | Amelia (Bauplan/Review) |

## Decision records

| Vorgeschlagene Entscheidung | Plan / Commit | Ergebnis |
|---|---|---|
| KI-Gegner handeln über Befehle mit Absender; die Wiederholung spielt nur Spielerbefehle ein | Plan 1.2 (Design Notes „Rivalen-KI über Befehle“, Change 1) / 030f2aa, 6003fb3 | vom Nutzer freigegeben, geschrieben: [docs/decisions/adr-ki-gegner-handeln-ueber-befehle-mit-absender.md](../../../../docs/decisions/adr-ki-gegner-handeln-ueber-befehle-mit-absender.md) |
| Workspace-Pakete werden ohne Vorab-Build aus dem Quellcode eingebunden | Plan 1.1 (Design Notes „Angular-Probe“) / 7404ae3 | vom Nutzer freigegeben, geschrieben: [docs/decisions/adr-workspace-pakete-aus-dem-quellcode-einbinden.md](../../../../docs/decisions/adr-workspace-pakete-aus-dem-quellcode-einbinden.md) |
| ESLint + typescript-eslint statt Biome/oxlint | Plan 1.1 (Design Notes „Werkzeuge“) / 7404ae3 | vorgeschlagen (optional), nicht freigegeben, nicht geschrieben |
| Höchstens 8 Ticks je Frame, Rückstau wird verworfen | Plan 1.1 (Design Notes „Obergrenze N“) / 7404ae3 | geprüft, besteht den Test nicht (leicht umkehrbar, im Plan begründet), nicht vorgeschlagen |

Beide ADRs wurden mit Prettier formatiert, weil `prettier --check .` in der CI auch `docs/` prüft. Committen ist Sache des Nutzers.

## Acceptance verdict

**accepted-with-open-items**. Die Kriterien sind deklariert (Requirements R1–R15, *Done when*). Das Urteil ist eine Entscheidung des Nutzers vom 2026-12-06 und überstimmt das zuvor bestätigte **rejected**.

**Verlauf:** Das maschinelle Urteil lautete zuerst **rejected**, und der Nutzer hatte es bestätigt. Gründe waren F1 (CI auf `main` rot, Pages auf 1.1) und F3 (Messungen nicht über Pages). Danach hat der Nutzer beides parallel zu dieser Retro erledigt (`1f1a4aa`, `5dc03f5`, Messreihe auf Pages) und das Urteil neu gefasst.

- `pending_tickets` ist leer, alle vier Stories sind `done`.
- *Done when* 1 ist erfüllt: Über den Pages-Link aus `main` (Deploy `5dc03f5`) dauerte ein Durchlauf von der Zelle bis zum Sieg 4:48 min (Seed 2446917440, Sieg vom Nutzer bestätigt, F3). Die Roh-Chronik listet Achsen und Punkte (`chronicle.test.ts:6-42`).
- *Done when* 2 ist erfüllt (`save.test.ts`, `e2e/saves.spec.ts`, `e2e/smoke.spec.ts`). Offen bleibt F6, ein Datenverlust auf einem Weg des normalen Spiels; er geht in die erste E2-Story.
- *Done when* 3 ist erfüllt (`replay.test.ts:54-75`), und die CI ist grün.
- *Done when* 4 ist erfüllt: CI-Lauf 47613244425 ist grün, `deploy` hängt an `e2e`, und Lauf 47611352460 belegt, dass Rot das Deployment verhindert. Der absichtliche Rot-Push fehlt (F4, akzeptiert).
- *Done when* 5 ist erfüllt: Das Referenzgerät ist festgelegt (lokal, F19), Overlay und Messprotokoll laufen. Ladezeit, Phasenwechsel und Fortsetzen sind gemessen: Ladezeit 194 ms auf Pages in 1.1 (513 ms bei der Messreihe vom 2026-12-06), Phasenwechsel und Fortsetzen über Pages (F3). Die Reihe vom 2026-12-06 lief auf demselben Gerät wie die lokalen Reihen, ohne Drosselung.
- Die offenen Punkte sind benannt und zugeordnet:
  - A2: Messwerte-Tabelle im Epic korrigieren.
  - A3 / F6: Spielstände, in der ersten E2-Story.
  - A4: Robustheit.
  - A5: Testlücken.
  - A6: Umbau vor bzw. zu Beginn von E2.
  - A7: Spec-Abgleich.
  - A8, A9: Prozess.

## Open questions

Die Fragen der ersten Fassung hat der Nutzer am 2026-12-06 beantwortet:

- **Wo wurde gemessen?** Phasenwechsel, Durchlauf und Fortsetzen in der Epic-Tabelle liefen lokal. Die Pages-Reihe steht in F3.
- **War der 7:46-min-Lauf der Sieg?** Ja. Der Pages-Lauf mit 4:48 min endete ebenfalls mit dem Sieg.
- **Ist das Modul-Update vollständig?** Der Nutzer hat das Update zwischen 1.1 und 1.2 bewusst vollständig abgebrochen und alle Artefakte entfernt. Damit ist P6 dazu erledigt.
- **Wohin gehört F6?** F6 fließt in die erste E2-Story ein.

- **Unter welchen Bedingungen lief die Pages-Reihe?** Auf demselben Gerät wie die lokalen Reihen, ohne Drosselung (Antwort des Nutzers, 2026-12-06).

Noch offen: keine.
