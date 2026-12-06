---
title: "Ad Astra – Architecture Spine (MVP Phase 1–4a)"
template: arch-spine
label: "Architecture Spine"
version: 1.0.0
status: final
created: 2026-12-04
updated: 2026-12-05
sources:
  - _bmad-output/initiative-ad-astra-mvp/initiative-ad-astra-mvp.md (Initiative)
  - _bmad-output/gdd-ad-astra/gdd-ad-astra.md (final, 2026-12-04)
  - _bmad-output/gdd-ad-astra/epics.md (final, 2026-12-04)
  - _bmad-output/gdd-ad-astra/decision-log.md (GDD-D1–D33)
  - _bmad-output/game-brief-ad-astra/addendum.md (Technische Rahmenbedingungen)
  - _bmad-output/game-brief-ad-astra/.decision-log.md (B-D1–B-D52)
  - _bmad-output/prototypes/p1-schwimmgefuehl.md (PT1)
---

# Ad Astra – Architecture Spine (MVP Phase 1–4a)

## Table of Contents

- [Context and inherited invariants](#context-and-inherited-invariants) – Invarianten INV-1–8, Ziele OKR-1–6
- [Design paradigm and boundaries](#design-paradigm-and-boundaries) – Pakete, Abhängigkeiten, Achsen, Messpunkte
- [Invariants and decisions](#invariants-and-decisions) – AD-1 bis AD-14
- [Consistency conventions](#consistency-conventions) – Regeln, ihre Absicherung durch Lint und Tests, Glossar Deutsch → Code
- [Stack](#stack) – geprüfte Versionen
- [Structural seed and operations](#structural-seed-and-operations) – Repo, Deployment, CI, Leistungsprüfung, Entitäten
- [Contract index](#contract-index) – epic-übergreifende Verträge
- [Capability map](#capability-map) – Epic → Paket → AD
- [Explicitly deferred decisions](#explicitly-deferred-decisions) – was wartet und worauf
- [Open questions](#open-questions)

## Context and inherited invariants

Grundlage ist die Initiative [initiative-ad-astra-mvp.md](../initiative-ad-astra-mvp.md) mit dem freigegebenen GDD ([gdd-ad-astra.md](../../gdd-ad-astra/gdd-ad-astra.md)) und den MVP-Epics E1–E6 ([epics.md](../../gdd-ad-astra/epics.md)). Es gibt keine übergeordnete Enterprise-Architektur und keinen Bestandscode im Haupt-Repo (Greenfield). PT1-Code in `ad-astra-prototypes` ist ausdrücklich keine Code-Vorlage (B-D40, GDD-D32); das PT1-Bewegungsmodell wird aber als Vorgabe für Phase 1 übernommen (AD-11).

**Übernommene Invarianten** (binär, nicht verhandelbar):

| ID | Kurzname | Quelle |
|---|---|---|
| INV-1 | **Regelkern ohne Darstellung** – läuft und wird getestet ganz ohne Darstellung | B-D42, GDD-D31 |
| INV-2 | **Darstellung ohne Regeln** – liest nur Zustand, schickt nur Befehle | GDD-D31 |
| INV-3 | **Reproduzierbarer Kampf** – gleicher Seed + gleiche Eingaben = gleiches Ergebnis | GDD *Performance Requirements*, E1 Story 7 |
| INV-4 | **Druck aus der Simulation** – Druck- und Erzählmomente entstehen aus Simulationszustand und Seed, nie aus einem Skript; kein Moment läuft in jedem Durchlauf gleich ab | B-D23, B-D24, B-D28 |
| INV-5 | **Kein Server-Backend** – Spielstände bleiben auf dem Gerät, kein Konto | GDD *Platform-Specific Details* |
| INV-6 | **Nichts auf Vorrat** – kein System für „vielleicht irgendwann“ | B-D3 |
| INV-7 | **Jedes Epic endet als Link im Browser** | epics.md *Leitplanken* |
| INV-8 | **Nur rückbaubare Abkürzungen** – keine Abkürzung mit technischen Schulden, die sich nicht beseitigen lassen | B-D39, epics.md *Leitplanken* |

**Numerische Ziele** (MVP, *Startwerte* laut GDD; Passable = Zielwert, keine separate Good-Schwelle definiert):

| ID | Kurzname | Ziel |
|---|---|---|
| OKR-1 | **Bildrate Phase 1/2** | 60 FPS gehalten über 10 min Spielzeit, 50 Organismen, 1080p, Referenzgerät |
| OKR-2 | **Bildrate Phase 3/4a** | ≥ 30 FPS gehalten, 150 Einheiten bzw. 20 Flotten |
| OKR-3 | **Ladezeit Start** | ≤ 10 s bis Hauptmenü, kalter Cache, 50 Mbit/s |
| OKR-4 | **Phasenwechsel** | ≤ 5 s vom Aufbruch bis steuerbar, inkl. ca. 3 s Aufbruch-Inszenierung und Schreiben des Phasenbeginn-Stands |
| OKR-5 | **Fortsetzen** | ≤ 2 s |
| OKR-6 | **Stabilität** | 4 MVP-Durchläufe hintereinander ohne Absturz; beide Speicherstände in jeder Phase korrekt |

Browser-Ziel: aktuelle Desktop-Versionen von Chrome, Firefox, Edge; Safari best effort.

## Design paradigm and boundaries

**Paradigma:** Deterministische Simulation mit Befehlen hinein und Momentaufnahme heraus (AD-3, AD-7). Der Regelkern ist ein reines TypeScript-Paket (AD-1); Darstellung (PixiJS, AD-2) und Oberfläche (Angular, AD-5) sind austauschbare Hüllen darum. Die einzige Spielschleife gehört der App (AD-13).

| Paket | Verantwortung | Besitzt |
|---|---|---|
| `core` | Regelkern: Speziesmodell, Weltmodell, Phasenmodule 1/2/3/4a mit `exit`/`enter`, Übertrag-Verträge, Takt, Zufallsströme, Befehle, Sicht je Partei, Momentaufnahme, Modifikatoren, Chronik-Einträge, Schemas für Inhalte und Spielstände | den gesamten Spielzustand |
| `content` | Inhaltsdaten als JSON: Startwerte, Bauteile, Organismen, Kreaturen, Vorlagen, Achsen- und Pfad-Optionen (AD-11) | Inhalte |
| `render` | PixiJS-Darstellung je Phase hinter einer gemeinsamen Render-Modul-Schnittstelle (AD-13), liest nur die Momentaufnahme; Kamera, Umrechnung Bildschirm → Welt | nichts vom Spielzustand |
| `app` | Angular-App: Spielschleife (AD-13), Tastenbelegung → Aktionen → Befehle, Oberfläche, Texte, Speichern in IndexedDB, Messprotokoll | Spielstände im Browser, Tastenbelegung, Messprotokoll, Texte |
| `mcp-editor` | lokaler MCP-Server (Node) für den Editor, schreibt geprüfte Inhaltsdateien (AD-4) | nichts zur Laufzeit des Spiels |

```mermaid
flowchart LR
  app["app (Angular)"] --> render["render (PixiJS)"]
  app --> core["core (Regelkern)"]
  app --> content["content (JSON)"]
  render --> core
  mcp["mcp-editor (Node)"] --> core
  mcp -. schreibt .-> content
  core -. Schemas prüfen .-> content
```

*Pfeile zeigen Import-Abhängigkeiten. `core` importiert keines der anderen Pakete; die Inhalte einer Phase bekommt er beim Eintritt in die Phase übergeben (AD-8, AD-11).*

**Kern-Eigentum:** Spezies- und Weltmodell gehören `core` (AD-8, AD-9). Spielstände sind serialisierter `core`-Zustand, den `app` nur ablegt und zurückgibt (AD-6). Es gibt kein Konto, keine Mandanten und kein Audit (INV-5).

**Achsen und Punktesysteme des Speziesmodells** (GDD *Phasenübergänge*, M5, M9):

| Achse | Ausprägungen | festgeschrieben beim Aufbruch |
|---|---|---|
| Körperbau | gegliedert, Wirbeltier | 1 → 2 |
| Kommunikation | akustisch, telepathisch | 2 → 3 |
| Werte | Militär, Wirtschaft | 3 → 4a (Schwerpunkt der Werte-Punkte; bei Gleichstand wählt der Spieler) |

Punktesysteme sind **Werte** (Militär, Wirtschaft) und **Aufstiegspfad** (Biologie, Erfindergeist), je mit Grund- und Neigungspunkten. Die Werte-Achse ist also kein eigener Speicher, sondern das beim Aufbruch 3→4a festgeschriebene Ergebnis des Werte-Punktesystems. Aus Werten, Aufstiegspfad und Kommunikation folgt das Verb-Set (M9).

**Messpunkte für die Ziele:**
- `app` zeigt ein Overlay mit FPS und Rechenzeit je Tick (OKR-1, OKR-2). Im Entwicklungsmodus ist es an, im Produktions-Build per URL-Schalter zuschaltbar, damit auf dem Referenzgerät gegen den echten Build gemessen wird.
- `app` misst Ladezeit bis Hauptmenü, Dauer des Phasenwechsels und des Fortsetzens (OKR-3 bis OKR-5) und führt ein Messprotokoll mit dem Seed des Durchlaufs und der echten Spielzeit je Phase für den Testleitfaden (E6). Das Messprotokoll liegt außerhalb des Simulationszustands, damit AD-3 hält. Es wird in IndexedDB neben den Spielständen gespeichert, übersteht „Speichern & Beenden“ und Phasen-Neustarts und wird nicht mit einem unpassenden Spielstand verworfen. Die Testfassung bietet es als JSON-Download an.
- Jedes Phasen-Epic liefert ein Lastszenario (Seed + Befehle) für sein Ziel (siehe *Leistungsprüfung je Epic*).

## Invariants and decisions

### AD-1 — Regelkern als reines TypeScript-Modul [ADOPTED]
- **Binds:** all
- **Prevents:** Spielregeln, die in Darstellung, UI oder Browser-APIs wandern und beim Tausch auf 3D neu gebaut werden müssen.
- **Rule:** Der Regelkern ist ein eigenes Modul ohne Abhängigkeit auf DOM, Canvas, WebGL, Zeichenbibliothek oder Browser-Speicher. Er läuft unverändert in Node (Tests, MCP) und im Browser. Abhängigkeiten zeigen nur in eine Richtung: Darstellung → Regelkern, nie zurück.
- **Why:** Macht INV-1 und INV-2 durch Import-Grenzen prüfbar statt durch Disziplin (B-D42).

### AD-2 — Darstellung mit reiner Zeichenbibliothek statt Spiele-Framework
- **Binds:** E1–E6
- **Prevents:** Ein Framework mit eigenem Szenen- und Update-Modell, das Spiellogik in Szenen zieht.
- **Rule:** Der MVP zeichnet 2D (Phase 1/2) und Isometrie (Phase 3/4a) mit einer reinen 2D-WebGL/WebGPU-Zeichenbibliothek (PixiJS, Version siehe *Stack*). Befehle tragen Weltkoordinaten, nie Bildschirmkoordinaten (Konvention *Befehle*), damit ein späterer Wechsel auf 3D die Darstellung ersetzt, ohne Befehle zu ändern. Braucht eine 3D-Phase mehr Welt als heute (z. B. Höhe), ist das eine Erweiterung des Regelkerns, die beim 3D-Wechsel entschieden wird.
- **Why:** Geringster Aufwand für flache Vektorgrafik mit Kontur; den Tausch sieht B-D42 bereits vor.

### AD-3 — Deterministische Simulation mit festem Takt und Befehlen
- **Binds:** all
- **Prevents:** Nicht reproduzierbare Kämpfe, nicht testbare KI, KI mit Sonderrechten, Speicherstände, die vom Bildschirmtakt abhängen.
- **Rule:**
  - Der Regelkern rechnet in festen Ticks, 60 je Sekunde Spielzeit in allen Phasen, unabhängig von der Bildrate. Tempo 2×/3× (Phase 3/4a) heißt mehrere Ticks je Frame. Pause gibt es in jeder Phase und heißt keine Ticks; ein offenes Menü oder ein offener Editor pausiert ebenfalls.
  - Jeder Zufall kommt aus einem seedbaren Generator im Spielzustand, nie aus `Math.random`. Uhrzeit, Bildrate und Browser-APIs fließen nie in die Simulation ein.
  - Jede Eingabe von Spieler, KI-Gegner und MCP-Agent ist ein Befehl. Der Regelkern nimmt Befehle synchron zwischen zwei Ticks an (`dispatch(state, command)`), antwortet sofort mit Annahme oder Ablehnung und vermerkt angenommene Befehle mit ihrer Tick-Nummer im Befehlsprotokoll für die Wiederholung. Das gilt auch in der Pause und im MCP-Server, der ohne Takt läuft.
  - Gehaltene Eingaben (Schub, Drehen) sind zustandssetzende Befehle (z. B. `p1.setThrust`), nie ein Befehl je Frame.
  - KI-Gegner handeln ausschließlich über dieselben Befehle wie der Spieler, ohne Sonderrechte. Kommunikationsregeln (Befehlsreichweite, Befehlsverzögerung) prüft der Befehls-Handler; verzögerte Befehle liegen im Spielzustand. Einzige direkte Wirkung am Befehlsweg vorbei sind Modifikatoren aus „Die Welt wartet nicht“ (AD-10).
- **Garantie:** Reproduzierbar im selben Browser auf demselben Gerät. Gleichheit zwischen Browsern ist ausdrücklich kein Ziel (keine eigene Mathe-Bibliothek nötig).
- **Why:** Erfüllt INV-3 und INV-4 und liefert Wiederholung aufgezeichneter Eingaben, Tests und Speichern als Nebenprodukt; GDD *KI*: „Alle KI-Gegner spielen nach denselben Regeln wie der Spieler“.

### AD-4 — Editor per MCP über den Regelkern, Inhalte als geprüfte Daten [ADOPTED]
- **Binds:** E2, E3 (später Vorlagenkatalog Phase 3+)
- **Prevents:** Eine Laufzeitbrücke in den Browser, Organismen, die gegen die Spielregeln verstoßen, und Agents mit Schreibrechten außerhalb der Inhalte.
- **Rule:**
  - Ein lokaler MCP-Server (Node) nutzt den Regelkern ohne Darstellung, baut Organismen und Bauteil-Entwürfe über dieselben Editor-Befehle wie der Spieler und schreibt sie als Inhaltsdateien ins Repo. Das Spiel kennt den MCP-Server nicht.
  - Geprüft wird in zwei Stufen: Strukturregeln der Bauteile (gültige Typen, Stufen, Plätze) gelten für jede Inhaltsdatei, beim Schreiben und beim Laden. Fortschrittsregeln des Spielers (Erbmaterial-Kapazität, Änderungen je Generation, Freischaltungen) gelten nur für Befehle des Spielers.
  - Verhaltenswerte kuratierter Organismen und Kreaturen (z. B. Tempo und Aktivierungsradius von Räubern) sind eigene Inhaltsfelder, keine Bauteile.
  - Die MCP-Werkzeuge schreiben nur unter `packages/content/` und nur schema-gültige Dateien; keine Shell, keine freien Pfade.
- **Why:** Addendum *Technische Rahmenbedingungen*: Der Editor, mit dem die meisten Assets entstehen, wird per MCP steuerbar.

### AD-5 — Oberfläche in Angular, zoneless, außerhalb der Spielschleife [ADOPTED]
- **Binds:** all
- **Prevents:** Oberflächen-Updates in jedem Frame (Bildrate, OKR-1/OKR-2) und Spielregeln in Komponenten (INV-2).
- **Rule:** Die Oberfläche ist eine zoneless Angular-App. Die Spielschleife (AD-13) läuft außerhalb der Angular-Änderungserkennung: Eine Komponente stellt nur die Zeichenfläche bereit, erzeugt die PixiJS-Anwendung nach dem ersten Rendern und räumt sie beim Zerstören ab. Angular liest Spielzustand nur über Signals, die aus einer gedrosselten Momentaufnahme gespeist werden und sich nur bei Wertänderung ändern. Aktionen der Oberfläche werden zu denselben Befehlen wie Tastatur und Maus (AD-3).
- **Why:** Entscheidung des Entwicklers: Er kennt Angular; Formular-, Dialog- und Textarbeit ist der größte Oberflächenanteil des MVP. Die Größe des Frameworks gefährdet OKR-3 nicht.

### AD-6 — Spielstände versioniert, Unpassendes wird verworfen [ADOPTED]
- **Binds:** all
- **Prevents:** Abstürze oder falsche Zustände durch alte Spielstände nach einem Update; Migrationscode auf Vorrat (INV-6).
- **Rule:** Jeder Spielstand (Fortsetzen-Stand und Phasenbeginn-Stand) trägt eine Formatversion. Beim Laden wird gegen das Schema geprüft; passt Version oder Schema nicht, verwirft das Spiel den Stand mit einem Hinweis und bietet einen neuen Durchlauf an. Im MVP gibt es keine Migration. Tastenbelegung und Messprotokoll liegen getrennt von den Spielständen und werden nicht mit ihnen verworfen. Die IndexedDB-Datenbank heißt `ad-astra`, weil sich alle GitHub-Pages-Seiten eines Kontos einen Origin teilen.
- **Why:** Entscheidung des Entwicklers: im MVP so einfach wie möglich, Migration und eigene Testfassung kommen nach dem MVP (siehe *Explicitly deferred decisions*).

### AD-7 — Simulation im Hauptthread, Lesen nur über eine Momentaufnahme
- **Binds:** all
- **Prevents:** Darstellung oder Oberfläche, die interne Objekte des Regelkerns lesen, ändern oder über einen Tick hinaus festhalten, und einen späteren Umzug in einen Worker verbauen.
- **Rule:** Im MVP ruft die App den Takt des Regelkerns im Hauptthread auf. Darstellung und Oberfläche lesen Zustand ausschließlich über eine schreibgeschützte Momentaufnahme-Schnittstelle des Regelkerns und ändern ihn nur über Befehle (AD-3). Die Momentaufnahme ist eine schreibgeschützte Sicht, gültig bis zum nächsten Tick; niemand hält Referenzen darüber hinaus. Für die Interpolation (AD-13) enthält sie die Positionen des vorigen und des aktuellen Ticks. Wird später Rechenarbeit ausgelagert (z. B. Wegfindung), fließt ihr Ergebnis als Befehl zu einem festgelegten Tick ein, damit AD-3 hält.
- **Why:** Direkte Reaktion für das Schwimmgefühl; die MVP-Lasten (50 Organismen, 150 Einheiten auf 64 × 64 Kacheln, 20 Flotten) sollen in das Frame-Budget passen. Das prüft jedes Phasen-Epic selbst (*Leistungsprüfung je Epic*); Auslöser für den Worker siehe *Explicitly deferred decisions*.

### AD-8 — Phasen als eigene Module, verkettet über `exit` und `enter`
- **Binds:** E1–E6
- **Prevents:** Phasen, die gegenseitig in ihre Welten greifen; Übertrag, der an mehreren Stellen unterschiedlich berechnet wird; Typen einer Phase, die einem anderen Epic gehören.
- **Rule:**
  - Jede Phase (1, 2, 3, 4a) ist ein eigenes Modul im Regelkern mit eigener Karte, eigenen Regeln und eigener Prüfung „Aufbruch möglich?“. Über Phasen hinweg leben nur das Speziesmodell (Körper, Achsen mit Festschreib-Status, Punktesysteme, Modifikatoren mit Quelle, Chronik-Einträge) und das Weltmodell (AD-9).
  - Jeder Übergang besteht aus zwei reinen Funktionen:
    - `exit` der Phase n: `(Spezies, Weltmodell, Endzustand n, Aufbruch-Entscheidungen) → (Spezies, Weltmodell, Übertrag n→n+1)`. Schreibt die Achse fest, schreibt Grund- und Neigungspunkte des Übergangs gut, führt Prüfungen des Übergangs aus (z. B. Bioformen bei 2→3) und berechnet den Übertrag laut GDD. Gehört dem Epic der Phase n.
    - `enter` der Phase n+1: `(Spezies, Weltmodell, Übertrag, Inhalte n+1) → Startzustand n+1`. Gehört dem Epic der Phase n+1.
  - Der Übertrag ist ein eigener Vertrag in GDD-Begriffen (z. B. Anzahl Bonus-Bauteilstufen, Anzahl Sammler, Vorräte in 4a-Ressourcen) und enthält keine Typen der Folgephase.
  - Aufbruch-Entscheidungen des Spielers (Verteilung der Grundpunkte bei 1→2 und 2→3, Wahl bei Werte-Gleichstand 3→4a) kommen im Befehl `run.depart`; der Aufbruch-Dialog sammelt sie vorher.
  - Was eine spätere Phase oder die Chronik braucht, schreibt die laufende Phase sofort ins Spezies- oder Weltmodell (z. B. gefressene Beute als Neigung). Eine Phase liest nie den Zustand einer anderen Phase.
- **Why:** Die Übergänge sind die eine Stelle, an der E2–E5 sonst auseinanderlaufen. Mit `exit`/`enter` besitzt jedes Epic nur Typen seiner eigenen Phase; `exit` ist direkt gegen die GDD-Tabellen testbar. E1 liefert graue Platzhalter-Module hinter derselben Schnittstelle.

### AD-9 — Ein Weltmodell je Durchlauf, Zufall in getrennten Strömen
- **Binds:** all
- **Prevents:** Eine Welt, die mit jeder Phase neu gewürfelt wird; Codeänderungen in einer Phase, die über den gemeinsamen Zufall die Karten aller späteren Phasen verschieben.
- **Rule:**
  - `app` erzeugt beim Start eines neuen Durchlaufs einen frischen Seed (fest nur in Tests und Lastszenarien) und schreibt ihn ins Messprotokoll.
  - Aus dem Seed entsteht ein Weltmodell, das über alle Phasen lebt: was es auf dem Planeten und im Nachbarsystem gibt (im MVP: Rivalen-Persönlichkeiten, Verb-Set des Antagonisten, ob der Staunen-Moment erscheint) und was sich durch „Die Welt wartet nicht“ angesammelt hat (z. B. Verweildauer in Phase 3 für die Startstärke des Antagonisten).
  - Jede Phasenkarte wird deterministisch aus Seed, Weltmodell und Phase erzeugt.
  - Jede Phase und jedes Teilsystem (Kartenerzeugung, KI, Kampf) zieht Zufall aus einem eigenen, aus dem Seed abgeleiteten Strom, nie aus einem gemeinsamen. Eine Hilfsfunktion in `core` leitet Ströme über Schlüssel `<phaseId>.<teilsystem>` ab. Im Zustand liegen Ströme als Zahlenfelder (`getState()` von pure-rand), nie als Generator-Objekte.
- **Why:** „Gleicher Seed = gleiche Startwelt“ (GDD *Map and Terrain*) wird hier auf alle Phasen ausgedehnt. Spätere Begegnungen mit Weiterentwickelten (nach dem MVP) können auf dieselben Weltmodell-Einträge zugreifen, ohne dass der MVP sie vorab simuliert (INV-6).

### AD-10 — Jede Wirkung ist ein Modifikator mit Quelle, nach einer Rechenregel
- **Binds:** all
- **Prevents:** Wirkungen, die direkt in Werte eingerechnet werden und in Tooltips und Chronik nicht mehr erklärbar sind (GDD *Nachvollziehbarkeit*, E6); Phasen, die dieselben Prozentangaben unterschiedlich verrechnen.
- **Rule:**
  - Jede Wirkung aus Bauteilen, Körperbau, Kommunikation, Werten, Aufstiegspfaden, Verb-Set und „Die Welt wartet nicht“ wird als Modifikator abgebildet: Ziel, Art (`add` oder `pct`), Wert und benannte Quelle.
  - Ziele sind stabile Schlüssel `<phaseId|species>.<wert>` in Glossar-Englisch (z. B. `p3.buildCost`).
  - Effektiver Wert = (Basiswert + Summe aller `add`) × (1 + Summe aller `pct`). `pct` ist ein Delta (`0.15` = +15 %, `-0.05` = −5 %). Effektive Werte werden immer berechnet, nie gespeichert oder überschrieben.
  - Je Quelle und Ziel gibt es einen Modifikator; Stufen und Punkte derselben Quelle addieren sich darin (+15 % je Stufe bei 3 Stufen = +45 %). Obergrenzen wie „höchstens −30 %“ rechnet die Regel ein, die den Modifikator erzeugt.
  - Modifikatoren aus „Die Welt wartet nicht“ tragen ein Kennzeichen, das sie aus Tooltips heraushält und erst in der Chronik zeigt (B-D23). Wirkungen aus „Die Welt wartet nicht“, die Verhalten statt Zahlen ändern (z. B. Rivalen wachsen und steigen auf), schreiben einen Chronik-Eintrag mit Quelle `worldMovesOn`.
  - Regeln, die Verben ändern statt Zahlen (z. B. Trupp à 3, Veteranenstufen), lesen die festgeschriebene Achse aus dem Speziesmodell und erscheinen ebenfalls mit Quelle in der Chronik.

### AD-11 — Startwerte und Inhalte als Daten, nicht im Code
- **Binds:** all
- **Prevents:** Startwerte, die über den Code verstreut sind und für jedes Tuning eine Code-Änderung brauchen; Agents, die GDD-Zahlen unterschiedlich abschreiben; ein Schwimmgefühl, das nur nach denselben sechs Zahlen klingt wie PT1.
- **Rule:**
  - Alle als *Startwert* markierten Zahlen des GDD sowie Bauteile, kuratierte Organismen und Kreaturen, Einheiten- und Gebäudevorlagen, Stammes- und Antagonist-Vorlagen, Achsen- und Pfad-Optionen liegen als JSON-Dateien im Inhaltspaket, geprüft gegen Schemas.
  - Der Regelkern bekommt die Inhalte einer Phase beim Eintritt in die Phase (`enter`, AD-8) und enthält selbst keine Startwerte.
  - Die Dateien nutzen die Einheiten des GDD (Sekunden, E, E/s, Kacheln, Prozent als Dezimalzahl); der Regelkern rechnet einmal beim Laden in Ticks um.
  - Für die Bewegung in Phase 1 ist das PT1-Bewegungsmodell die Vorgabe: die Formeln und alle Konstanten, auch die nur im PT1-Code stehenden (Drehmoment, Drehdämpfung, Seitwärts- und Rückwärtswiderstand, Schubabfall nahe Höchsttempo, Maus-Schubskalierung, exponentielle Dämpfung). E2 schreibt das Modell als Formeln in seine Spezifikation und legt die Konstanten als Startwerte in `content` ab. Der PT1-Code wird dafür gelesen, nicht kopiert (B-D40).

### AD-12 — Form ohne Regelwirkung, getrennt gespeichert
- **Binds:** E1, E2, E3
- **Prevents:** Regeln, die Größe, Form, Farbe oder Position eines Bauteils auswerten (verletzt GDD-D6), und eine Darstellung, die Regelwerte aus der Form ableitet.
- **Rule:** Im Speziesmodell hat jedes Bauteil einen regelrelevanten Teil (Typ, Stufe) und einen getrennten Erscheinungsteil (Form, Größe, Farbe, Position, Kopien). Der Regelkern liest den Erscheinungsteil nie, er speichert und überträgt ihn nur. Die Darstellung zeichnet Körper prozedural aus dem Erscheinungsteil; ein späterer 3D-Wechsel liest dieselben Daten.

### AD-13 — Eine Spielschleife in der App, Render-Module ohne eigenen Takt
- **Binds:** E1–E6
- **Prevents:** Render-Module mit eigenem Ticker; Ruckeln auf 120/144-Hz-Bildschirmen trotz festem Takt; ein eingefrorener Hauptthread beim Nachholen von Ticks; Tastenbelegung an mehreren Stellen; Kamera oder Auswahl im Spielstand.
- **Rule:**
  - `app` besitzt die einzige Schleife (`requestAnimationFrame`). Sie sammelt Spielzeit und rechnet die fälligen Ticks, höchstens N je Frame (E1 legt N fest). Was darüber liegt, wird verworfen: Die Spielzeit läuft dann langsamer und wird nie nachgeholt. Die Obergrenze verändert nur das Verhältnis von Spielzeit zu echter Zeit, nie das Ergebnis der Simulation; N wird so gewählt, dass sie erst weit unterhalb von OKR-1/OKR-2 greift. Bei verstecktem Tab laufen keine Ticks.
  - Danach ruft sie das Render-Modul der aktiven Phase mit der Momentaufnahme und `alpha` auf; `alpha` interpoliert zwischen vorigem und aktuellem Tick (AD-7).
  - Jedes Render-Modul hat dieselbe Schnittstelle: einhängen, zeichnen, Kamera-Rückzug für die Aufbruch-Inszenierung, abbauen. Die Inszenierung selbst steuert `app` über die Module der alten und der neuen Phase.
  - Eingaben: `app` übersetzt Tasten und Maus über eine frei änderbare Belegungstabelle in Aktionen und Aktionen in Befehle. `render` liefert dazu nur die Umrechnung Bildschirm → Welt (Punkt, getroffenes Objekt).
  - Kamera, Auswahl und Hover sind Oberflächenzustand in `app` oder `render`, nie im Regelkern und nie im Spielstand.
- **Why:** Die Taktung wird einmal für alle Phasen richtig gebaut; PT1 lief mit variabler Schrittweite flüssig, der feste Takt bleibt durch Interpolation genauso glatt. GDD *Steuerung*: frei belegbare Tasten.

### AD-14 — Sicht und Wahrnehmung berechnet der Regelkern
- **Binds:** E2–E5
- **Prevents:** Nebel des Krieges, den die Darstellung selbst ausrechnet (verletzt INV-2), und KI-Gegner, die mehr sehen, als die Regeln erlauben.
- **Rule:** Was eine Partei sieht (Sichtweite, Auge, Wald, geteilte Sicht über Kommunikation, Nebel des Krieges, Räuber-Signale), berechnet der Regelkern je Partei. Die Momentaufnahme für Darstellung und Oberfläche enthält nur, was der Spieler sieht oder erforscht hat. KI-Gegner entscheiden mit derselben Sichtberechnung.
- **Why:** Sicht ist eine Regel: Die Achse Kommunikation ändert sie, und E2 bis E5 berühren sie alle.

## Consistency conventions

| Concern | Convention |
|---|---|
| Sprache | Code, Bezeichner, Kommentare und Commit-Messages auf Englisch. GDD-Begriffe nur über das Glossar unten. Texte im Spiel auf Deutsch. |
| Dateinamen | `kebab-case.ts`, eine Phase je Ordner (`p1`, `p2`, `p3`, `p4a`). |
| Phasen-IDs | `p1`, `p2`, `p3`, `p4a` (später `p4b`), überall gleich: Code, Inhalte, Spielstände, Befehle, Modifikator-Ziele. |
| Befehle | Serialisierbare Objekte mit `type` im Format `<bereich>.<verb>`, z. B. `p1.setThrust`, `p3.trainUnit`, `editor.addPart`, `run.depart`. Sie tragen Weltkoordinaten bzw. -richtungen und Objekt-IDs, nie Bildschirmkoordinaten. Ungültige Befehle werden sofort abgelehnt (`{ ok: false, reason: <Textschlüssel> }`) und ändern den Zustand nicht (AD-3). |
| Zustand | Nur JSON-serialisierbare Daten, keine Klassen mit Methoden im Zustand. Änderungen nur im Takt oder in Befehls-Handlern des Regelkerns. TypeScript-Typen werden aus den zod-Schemas abgeleitet (`z.infer`), damit es eine Quelle gibt. |
| IDs | Inhalts-IDs als stabile `kebab-case`-Strings (z. B. `flagellum`, `mouth-filter`). Laufzeit-IDs als fortlaufende Zahlen aus einem Zähler im Zustand, nie zufällig erzeugt. |
| Zahlen und Einheiten | Inhaltsdaten in GDD-Einheiten (s, E, E/s, Kacheln, Prozent als Dezimalzahl `0.15`; in Modifikatoren ist das ein Delta, AD-10). Der Regelkern rechnet in Ticks (60/s). Keine Startwerte im Code (AD-11). |
| Zeit | Alle Zeitangaben des GDD (Bauzeiten, „je 90 s“, „+10 % je 3 min“, Verweildauer) sind Spielzeit, gezählt in Ticks; Pause, offenes Menü und offener Editor halten sie an, Tempo 2×/3× beschleunigt sie. Echte Zeit misst nur das Messprotokoll der App. |
| Zufall | Nur aus dem eigenen Strom des Teilsystems (AD-9). `Math.random`, `Date.now` und `performance.now` sind im Regelkern verboten; die Lint-Regel des Regelkerns prüft das. |
| Texte | Der Regelkern erzeugt keine Anzeigetexte, sondern Textschlüssel mit Parametern. Die deutschen Texte liegen in Textdateien je Bereich in `app`, getrennt nach Phase (Ton je Phase, E6). Kein Übersetzungssystem im MVP. |
| Modifikatoren | Immer mit Quelle und nach der Rechenregel aus AD-10. Tooltips zeigen alle Modifikatoren außer denen aus „Die Welt wartet nicht“. |
| Fehler und Logging | Kein `console` im Regelkern. Programmierfehler werfen Exceptions; erwartbare Ablehnungen sind Rückgabewerte. |
| Tests | Jede Regel mit Vitest im Regelkern ohne Darstellung. Jedes `exit` gegen seine Zeile der GDD-Übertrag-Tabelle und seine Übergangszeilen der M5-Tabelle (Punkte beim Übergang, Bioformen-Prüfung 2→3). Ein Wiederholungstest: aufgezeichnete Befehle mit Seed ergeben denselben Endzustand. |
| Spielstände | Formatversion + Schema-Prüfung, Unpassendes verwerfen (AD-6). Ablage in IndexedDB-Datenbank `ad-astra` über `idb`; Tastenbelegung und Messprotokoll in eigenen Speichern daneben. |
| Durchsetzung | Jede Konvention wird, wo möglich, durch eine Lint-Regel abgesichert, sonst durch einen Konventionstest in Vitest. Nur was beides nicht kann, bleibt Sache des Reviews. Wer eine neue Konvention einführt, liefert die Regel oder den Test mit. |

**Durchsetzung der Konventionen** (Lint, Typprüfung und Konventionstests laufen in der CI, siehe *Structural seed and operations*):

| Konvention | Abgesichert durch |
|---|---|
| Paketgrenzen (AD-1) | Lint: Import-Grenzen zwischen Paketen; `core` ohne DOM-, Browser-Speicher-, PixiJS- und Angular-Importe. Andere Pakete importieren `core` nur über seine öffentlichen Einstiegspunkte, nie tief in `core/src`. |
| Phasen getrennt (AD-8) | Lint: Ein Phasenmodul importiert kein anderes Phasenmodul; Verbindung nur über die Übertrag-Verträge in `transitions/`. |
| Zufall und Zeit (AD-3, AD-9) | Lint im Regelkern: `Math.random`, `Date`, `performance`, `setTimeout`, `setInterval` und `requestAnimationFrame` verboten. |
| Fehler und Logging | Lint im Regelkern: `console` verboten. |
| Eine Spielschleife (AD-13) | Lint in `render`: kein `requestAnimationFrame`, kein PixiJS-`Ticker`. |
| Keine Startwerte im Code (AD-11) | Lint in `core/src/phases`: keine Zahlenliterale außer `0`, `1`, `-1`; Werte kommen aus den Inhalten. |
| Momentaufnahme nur lesen (AD-7) | Typprüfung: Die Momentaufnahme ist tief schreibgeschützt typisiert. |
| Modifikator mit Quelle (AD-10), Formatversion (AD-6) | Typprüfung und Schema: Pflichtfelder in den zod-Schemas. |
| Dateinamen | Lint: `kebab-case` für alle Dateien. |
| Inhalts-IDs | Schema: `kebab-case`-Muster in den Inhalts-Schemas, geprüft mit allen Inhaltsdateien. |
| Befehle | Konventionstest: Jeder registrierte Befehlstyp folgt `<bereich>.<verb>` mit gültiger Phasen-ID oder `run`/`editor`. |
| Zustand nur JSON | Konventionstest: Spielzustand → JSON → zurück ergibt denselben Zustand. |
| Typen aus Schemas | Lint in `core/src/schemas`: Vertragstypen nur als `z.infer`, keine handgeschriebenen Doppel. |
| Formatierung, strikte Typen | Formatter-Prüfung in der CI; TypeScript im Modus `strict` für alle Pakete. |

Nicht automatisch prüfbar und daher Review: englische Bezeichner nach dem Glossar, Textschlüssel statt Anzeigetexten im Regelkern, Kamera und Auswahl außerhalb des Spielstands.

**Glossar (verbindlich):**

| GDD | Code |
|---|---|
| Durchlauf | `run` |
| Spezies / Körper (eines Lebewesens) | `species` / `body` |
| Bauteil, Typ, Stufe | `part`, `partType`, `level` |
| Erscheinung eines Bauteils | `appearance` |
| Körperbauplan / Körperbau: gegliedert, Wirbeltier | `bodyPlan`: `segmented`, `vertebrate` |
| Kommunikation: akustisch, telepathisch | `communication`: `acoustic`, `telepathic` |
| Werte: Militär, Wirtschaft | `values`: `military`, `economy` |
| Aufstiegspfad: Biologie, Erfindergeist | `ascensionPath`: `biology`, `ingenuity` |
| Bioformen | `bioforms` |
| Grundpunkte / Neigungspunkte | `basePoints` / `inclinationPoints` |
| Achse festschreiben | `lockAxis` |
| Aufbruch / Übergang / Übertrag | `departure` / `transition` / `carryover` |
| Aufbruch-Entscheidungen | `departureChoices` |
| Erbmaterial (EM) / Komplexität | `geneticMaterial` / `complexity` |
| Generation, Nachkomme | `generation`, `offspring` |
| Energie, Lebenspunkte | `energy`, `hitPoints` |
| Nahrung, Material, Biomasse, Seltene Stoffe | `food`, `material`, `biomass`, `rareMaterials` |
| Räuber, Strömung | `predator`, `current` |
| Gruppe, Nest, Nistplatz | `group`, `nest`, `nestSite` |
| Sammler, Späher, Krieger, Fernkämpfer, Karawane, Belagerung | `gatherer`, `scout`, `warrior`, `archer`, `caravan`, `siege` |
| Trupp à 3 (Phase 3), Schiffsverband à 3 (4a, GDD „Schwarm à 3“) | `squad` (nie `swarm`) |
| Veteranenstufe | `veteranRank` |
| Einheit, Gebäude, Siedlung, Zeitalter (Stamm, Dorf, Stadt), Zeitalter-Aufstieg | `unit`, `building`, `settlement`, `age` (`tribe`, `village`, `city`), `ageUp` |
| Heimatsiedlung, Heimatwelt | `homeSettlement`, `homeWorld` |
| Rivale (rivalisierender Stamm), Antagonist | `rival` (nie `tribe`; `tribe` ist nur das Zeitalter), `antagonist` |
| Partei (Spieler oder KI-Gegner) | `faction` |
| Übernahme: erobern, Anschluss, freikaufen / Abhängigkeit | `takeover`: `conquer`, `annex`, `buyout` / `dependency` |
| Verb-Set: Basis, Schwarm, Händlervolk | `verbSet`: `base`, `swarm`, `traders` |
| Welt (Himmelskörper in 4a, GDD auch „Körper“), Flotte, Kampfkraft, Nachschubfaktor | `world` (nie `body`), `fleet`, `combatPower`, `supplyFactor` |
| Karte einer Phase | `map` |
| Sicht, Nebel des Krieges | `vision`, `fogOfWar` |
| Brutschiff, Späher-Spore, Handelsposten, Söldner, Blockade | `broodShip`, `scoutSpore`, `tradePost`, `mercenary`, `blockade` |
| Modifikator, Quelle | `modifier`, `source` |
| Die Welt wartet nicht | `worldMovesOn` |
| Staunen-Moment | `wonderMoment` |
| Chronik | `chronicle` |
| Fortsetzen-Stand / Phasenbeginn-Stand | `resumeSave` / `phaseStartSave` |
| Weltmodell des Durchlaufs | `runWorld` (nie `world`) |
| Urheber eines Befehls: Spieler, Rivale, Antagonist | `issuer`: `player`, `rival`, `antagonist` |
| Anführer der Gruppe (Spielfigur in Phase 2) | `leader` |
| Tier / Wildtiere (Phase 2) | `animal` / `wildlife` |
| Ausgang einer Phase: läuft, gewonnen (MVP-Sieg in 4a), verloren | `outcome`: `running`, `won`, `lost` |
| Haltedauer einer Siedlung bis zur Übernahme | `holdTicks` |
| Angreifer des Rivalen | `attackerIds` |
| Aufbruch-Inszenierung (Kamera-Rückzug) | `staging` |
| Werte-Schwerpunkt / Gleichstand / Wahl bei Gleichstand (Aufbruch 3→4a) | `valuesFocus` / `valuesTie` / `valuesChoice` |
| Schiff, Schiff bauen, Bauschlange | `ship`, `buildShip`, `queue` |
| Invasion, Auto-Kampf, Kampfstärke K | `invade` / `invading`, `autoCombat`, `strength` |
| Zufallsfaktor, Verlustanteil des Siegers (Auto-Kampf) | `randomFactor`, `lossShare` |
| Chronik-Eintrag, Kategorie | `chronicleEntry`, `category` |

Neue Begriffe ergänzt das Epic, das sie einführt, hier im Glossar.

## Stack

Versionen geprüft am 2026-12-04 und nachgeprüft am 2026-12-05 gegen registry.npmjs.org, nodejs.org, pixijs.com, modelcontextprotocol.io. Gepinnt wird auf Minor-Version (`~`), weil PixiJS auch in Minor-Versionen Verhaltensänderungen ausliefert.

| Name | Version | Rolle | Hinweis |
|---|---|---|---|
| Node.js | 26 LTS (26.14.x) | Tooling, Tests, MCP-Server | Active LTS bis 2027-10, Wartung bis 2029-04 |
| pnpm | 12.26.x | Paketverwaltung, Workspaces | neue Major seit 2026-08 |
| TypeScript | 6.0.x | Sprache aller Pakete, repo-weit eine Version | Angular 22 verlangt `>=6.0 <6.1`; TS 7 erst, wenn Angular es unterstützt (siehe *Explicitly deferred decisions*) |
| Angular (+ CLI, `@angular/build`) | 22.3.x | Oberfläche: Editor, Menüs, Dialoge, HUD, Chronik (AD-5); Build und Dev-Server der App | zoneless; zone.js ist optional. Build über esbuild/Vite, intern gekapselt. Support voraussichtlich bis ca. 2027-12 (18 Monate ab 22.0.0 am 2026-06-03) |
| Vitest | 5.1.x | Tests aller Pakete | in Angular über `@angular/build:unit-test`, sonst direkt |
| PixiJS | 8.23.x | 2D/isometrische Darstellung (AD-2) | WebGL-Renderer in Produktion; WebGPU laut Doku experimentell |
| pure-rand | 8.4.x | seedbarer Zufall im Regelkern (AD-3, AD-9) | gepflegt; seedrandom ist seit 2019 verwaist |
| zod | 4.6.x | Schemas für Inhalte und Spielstände (AD-6, AD-11) | von MCP SDK v2 vorausgesetzt |
| @modelcontextprotocol/server | 2.4.x | MCP-Server für den Editor (AD-4) | v2 statt `@modelcontextprotocol/sdk` (v1, Wartungslinie); stdio-Transport enthalten. Das SDK spricht Protokoll-Revision 2025-11-25, die Spec 2026-07-28 noch nicht. `@modelcontextprotocol/node` (2.1.x, HTTP) nur, falls E2 HTTP wählt |
| idb | 8.0.x | IndexedDB für Spielstände (AD-6) | |
| Playwright | 1.65.x | Rauchtest der App im Browser | |

## Structural seed and operations

**Repo:** ein GitHub-Repo `ad-astra`, pnpm-Workspace mit den Paketen aus *Design paradigm and boundaries*. Die Paketgrenzen werden über die `dependencies` der Pakete und eine Lint-Regel für Importe erzwungen (AD-1).

```text
ad-astra/
  packages/
    core/          Regelkern (AD-1), je Phase ein eigener Einstiegspunkt
      src/species/     Speziesmodell, Modifikatoren, Chronik-Einträge, Verb-Set-Zuordnung
      src/run-world/   Weltmodell des Durchlaufs, Zufallsströme
      src/sim/         Takt, Befehle, Sicht, Momentaufnahme
      src/phases/      p1/ p2/ p3/ p4a/  je Modul mit Regeln, Aufbruch-Prüfung, enter, exit
      src/transitions/ Übertrag-Verträge p1-p2.ts, p2-p3.ts, p3-p4a.ts
      src/schemas/     Schemas für Inhalte und Spielstände (zod)
    content/       JSON-Inhalte und Startwerte (AD-11)
    render/        PixiJS-Darstellung, render-module.ts + je Phase ein Ordner (AD-13)
    app/           Angular-App, Spielschleife, Eingabe, Texte (de), Speichern, Messprotokoll
    mcp-editor/    MCP-Server für den Editor (AD-4)
  .github/workflows/  CI und Deployment
```

**Umgebungen:** lokal (`ng serve`) und live (GitHub Pages, Branch `main`). Keine Staging-Umgebung und im MVP keine eigene Testfassung: Jeder Stand von `main` ist der aktuelle Link (INV-7), auch für die Testpersonen in E6. Spielstände, deren Formatversion oder Schema nicht passt, werden verworfen (AD-6).

**Deployment:** Eine GitHub Action baut die App bei jedem Push auf `main` und veröffentlicht sie auf GitHub Pages mit `--base-href=/<repo>/` und einer `404.html`-Kopie.

**Prüfungen vor der Veröffentlichung (CI):**
1. Typprüfung aller Pakete (`strict`), Formatter-Prüfung und Lint mit allen Regeln aus *Durchsetzung der Konventionen*.
2. Vitest: Regeln, jedes `exit` gegen die GDD-Tabellen, Wiederholungstest (AD-3), Schema-Prüfung aller Inhaltsdateien (AD-4, AD-11), Konventionstests.
3. Build der App.
4. Rauchtest mit Playwright: App startet, ein Durchlauf beginnt in Phase 1.

Ein roter Schritt verhindert das Deployment.

**Leistungsprüfung je Epic** (außerhalb der CI): E1 legt das Referenzgerät fest. Jedes Phasen-Epic liefert ein Lastszenario (Seed + Befehle) für die Last seines Ziels (E2: 50 Organismen, E4: 150 Einheiten auch bei Tempo 3×, E5: 20 Flotten) und misst vor dem Abschluss OKR-1 bzw. OKR-2 auf dem Referenzgerät mit dem Produktions-Build. Ein Verfehlen löst die Entscheidung über den Web Worker aus (siehe *Explicitly deferred decisions*). OKR-3 bis OKR-5 misst jedes Epic mit, sobald es den betroffenen Ablauf ändert.

**Betrieb:** Es gibt keine kostenpflichtigen Dienste und kein Backend; Kosten und Ausgabengrenzen entfallen. Spielstände liegen nur im Browser des Spielers; Backups gibt es nicht. Code, Inhalte und Assets werden je Phase nachgeladen (OKR-3). Sobald „Aufbruch möglich“ erstmals gilt, lädt `app` die nächste Phase vor (OKR-4). Fortsetzen lädt nur die aktive Phase (OKR-5).

**Kern-Entitäten:**

```mermaid
erDiagram
  RUN ||--|| RUN_WORLD : hat
  RUN ||--|| SPECIES : hat
  RUN ||--|| PHASE_STATE : "aktuelle Phase"
  RUN ||--o{ SAVE : "Fortsetzen- und Phasenbeginn-Stand"
  SPECIES ||--|| BODY : hat
  BODY ||--o{ PART : besteht_aus
  PART ||--|| APPEARANCE : "Form ohne Regelwirkung"
  SPECIES ||--|{ AXIS : "Körperbau, Kommunikation, Werte"
  SPECIES ||--|{ POINT_POOL : "Werte, Aufstiegspfade"
  SPECIES ||--o{ MODIFIER : trägt
  SPECIES ||--o{ CHRONICLE_ENTRY : sammelt
  RUN_WORLD ||--o{ MODIFIER : "Die Welt wartet nicht"
  PHASE_STATE ||--|| CARRYOVER : "entsteht aus (enter)"
  PHASE_STATE }o--|| CONTENT : "liest Startwerte"
```

## Contract index

Alle epic-übergreifenden Verträge im Regelkern sind zod-Schemas in `core`, aus denen die TypeScript-Typen abgeleitet werden. E1 legt sie an; spätere Epics erweitern sie, ändern aber keine bestehenden Felder ohne Eintrag hier. Pfade sind geplant (Greenfield).

| Contract | Status | Owning epic | Canonical path |
|---|---|---|---|
| Speziesmodell inkl. Achsen, Punktesysteme | geplant | E1 | `packages/core/src/species/` |
| Modifikator mit Quelle und Rechenregel (AD-10) | geplant | E1 | `packages/core/src/species/modifier.ts` |
| Chronik-Eintrag mit allen Kategorien laut GDD *Chronik* | geplant | E1 (alle Kategorien), E6 (nur Darstellung) | `packages/core/src/species/chronicle.ts` |
| Verb-Set-Zuordnung (reine Funktion, auch für „Andere Weichen“ aufrufbar) | geplant | E1 (Platzhalter), E4 (vollständig) | `packages/core/src/species/verb-set.ts` |
| Achsen- und Pfad-Optionen mit Freischaltungen (Inhalte) | geplant | E1 | `packages/core/src/schemas/content/options.ts` |
| Weltmodell und Zufallsströme (AD-9) | geplant | E1 | `packages/core/src/run-world/` |
| Phasenmodul-Schnittstelle mit `enter`/`exit` (AD-8) | geplant | E1 | `packages/core/src/phases/phase-module.ts` |
| Übertrag je Übergang (AD-8) | geplant | E1 (Gerüst), Epic der abgebenden Phase (E2, E3, E4) | `packages/core/src/transitions/` |
| Befehle und `dispatch` (AD-3) | geplant | E1, je Phase erweitert | `packages/core/src/sim/commands.ts` + `phases/*/commands.ts` |
| Momentaufnahme inkl. Sicht (AD-7, AD-14) | geplant | E1, je Phase erweitert | `packages/core/src/sim/snapshot.ts` + `phases/*/snapshot.ts` |
| Spielstand-Format (AD-6) | geplant | E1 | `packages/core/src/schemas/save.ts` |
| Inhalts- und Startwert-Schemas (AD-11) | geplant | E1, je Epic erweitert | `packages/core/src/schemas/content/` |
| Render-Modul-Schnittstelle (AD-13) | geplant | E1 | `packages/render/src/render-module.ts` |
| Eingabe-Aktionen und Belegung (AD-13) | geplant | E1, je Phase erweitert | `packages/app/src/input/` |
| Messprotokoll | geplant | E1 (Gerüst), E6 (vollständig) | `packages/app/src/measurement/` |
| MCP-Werkzeuge des Editors (AD-4) | geplant | E2 | `packages/mcp-editor/` |

## Capability map

| Epic | Ort | Gilt besonders |
|---|---|---|
| E1 Regelkern und Durchstich | Gerüst aller Pakete; `core` (species, run-world, sim, Platzhalter-Phasen mit `enter`/`exit`, transitions, schemas); `render` (Render-Modul-Schnittstelle, graue Phasen); `app` (Schleife, Eingabe und Belegung, Speichern, Aufbruch-Inszenierung und -Dialog mit Punkteverteilung, Roh-Chronik, Messprotokoll-Gerüst); Referenzgerät; CI und Pages | AD-1–AD-3, AD-5–AD-13, alle Konventionen |
| E2 Phase 1 und Kreaturen-Editor | `core/phases/p1` inkl. `exit`, `transitions/p1-p2`; `render/p1`; Editor in `app`; `mcp-editor`; Phase-1-Inhalte und PT1-Bewegungsmodell in `content`; Lastszenario 50 Organismen | AD-2, AD-3, AD-4, AD-10–AD-14 |
| E3 Phase 2 | `core/phases/p2` inkl. `enter` und `exit`, `transitions/p2-p3`; `render/p2`; Phase-2-Bauteile und 5 Kreaturen (per Editor) in `content` | AD-4, AD-8, AD-9 (Staunen-Moment), AD-10, AD-12, AD-14 |
| E4 Phase 3 | `core/phases/p3` inkl. `enter` und `exit` (Verb-Set-Zuordnung), `transitions/p3-p4a`; `render/p3` (isometrisch); Vorlagen in `content`; Lastszenario 150 Einheiten | AD-3 (KI über Befehle, zustandsbasiert), AD-7, AD-8, AD-10, AD-14 |
| E5 Phase 4a und Verb-Sets | `core/phases/p4a` inkl. `enter`; `render/p4a`; Antagonist-Vorlagen in `content`; Lastszenario 20 Flotten | AD-3 (Auto-Kampf, KI über Befehle), AD-9 (Antagonist), AD-10, AD-14 |
| E6 Chronik, Testfassung, Messung | Darstellung der Chronik und Tooltips in `app`; Messprotokoll vollständig mit Download; Texte je Phase | AD-10, Messpunkte unter *Design paradigm and boundaries* |

## Explicitly deferred decisions

| Entscheidung | Wer | Auslöser zum Wiedervorlegen |
|---|---|---|
| TypeScript 7 statt 6.0 | nach dem MVP oder E-übergreifend | Angular unterstützt TS 7 im Compiler |
| Simulation in einem Web Worker (ganz oder teilweise) | Epic, dessen Leistungsprüfung verfehlt | erstes gemessenes Verfehlen von OKR-1/OKR-2 mit der Simulation als Ursache; spätestens bei der Leistungsprüfung am Ende von E4 |
| Eigene Testfassung: fester Pages-Pfad aus einem Git-Tag, Hash von Schema und Inhalten im Spielstand, Build-ID im Messprotokoll | nach dem MVP (Entscheidung des Entwicklers) | Ausbaustufe nach dem MVP. Bis dahin ist `main` auch der Testlink: Testpersonen können bei Updates Spielstände verlieren, und Tuning der Inhalte ohne Formatänderung wirkt auf laufende Stände. |
| Migration alter Spielstände | nach dem MVP | Spieler sollen Stände über Updates behalten |
| 3D-Darstellung (z. B. Three.js) | nach dem MVP | erster Schnitt mit 3D-Zielstil; kann eine Erweiterung des Regelkerns brauchen (z. B. Höhe, AD-2) |
| Speziesmodell und Punktesysteme überprüfen | vor E4 | Auswertung von PT3 und PT2 (GDD-D29) |
| Konkrete Felder der Verträge (Speziesmodell, Übertrag, Befehle, Momentaufnahme, Spielstand) | E1 (Build bzw. `arch-epic`) | Beginn von E1 |
| Obergrenze N Ticks je Frame (AD-13) | E1 | Einrichten der Spielschleife |
| Referenzgerät für die Messung | E1 | Beginn von E1 (GDD: „wird im Build festgelegt“) |
| Lint- und Formatter-Werkzeug mit Versionen; Umsetzung der Regeln aus *Durchsetzung der Konventionen* | E1 | Einrichten des Repos |
| Wegfindung in Phase 3 | E4 | Beginn von E4 |
| Transport und Werkzeugliste des MCP-Servers | E2 | Story „Agent baut Organismus“ |
| Visuelle Vorschau für Agents (z. B. Darstellung headless als Bild) | E2 | Story „Agent baut Organismus“ |
| Nativer Build | nach dem MVP | Prototyp oder Messung weist den Bedarf nach (B-D5) |
| Englische Spieltexte | nach dem MVP | Veröffentlichung über die Testgruppe hinaus |
| Audio | nach dem MVP | erster Schnitt mit Audio (GDD) |

## Open questions

- **Einbindung der Pakete in Angular:** Bindet die Angular-CLI `core` und `render` als Workspace-Pakete direkt aus dem Quellcode ein, auch mit eigenen Einstiegspunkten je Phase, oder müssen sie vorher gebaut werden? Offizielle Anleitung fehlt. Klärt eine kurze Probe zu Beginn von E1.
- **Takt und Schwimmgefühl:** Mit dem PT1-Bewegungsmodell als Vorgabe (AD-11) und Interpolation (AD-13) sollte der feste 60-Hz-Takt PT1 nachbilden, weil PT1 mit exakten Exponentialfunktionen rechnet. E2 bestätigt das im direkten Vergleich mit PT1. Fühlt es sich anders an, entscheidet der Entwickler über eine Änderung an AD-3.
- **Uhr-Formeln und INV-4 (an das GDD):** Das GDD nennt „Räuberdichte +10 % je 3 min nach Erreichen der Schwelle“ (Phase 2) und „Startstärke des Antagonisten +10 % je 3 min Verweildauer über 10 min“ (Phase 3). Sind das zulässige Spielzeit-Formeln, weil ein Zustand sie auslöst, oder widersprechen sie B-D23 („Druck nur aus der Simulation, nie aus einem Skript“)? Antwort durch den Game Designer im GDD, vor E3 bzw. E5. Das Spine legt die Formeln nicht selbst fest.
