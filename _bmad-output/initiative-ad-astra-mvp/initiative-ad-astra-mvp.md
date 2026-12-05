---
type: initiative
title: "Ad Astra MVP – vertikaler Schnitt Phase 1–4a"
parent: none
sources:
  - _bmad-output/gdd-ad-astra/gdd-ad-astra.md
  - _bmad-output/gdd-ad-astra/epics.md
  - _bmad-output/gdd-ad-astra/decision-log.md
  - _bmad-output/game-brief-ad-astra/.decision-log.md
  - _bmad-output/prototypes/p1-schwimmgefuehl.md
companions:
  - _bmad-output/initiative-ad-astra-mvp/arch-spine-ad-astra/arch-spine-ad-astra.md
after: []
risk: high
status: in-progress
---

# Ad Astra MVP – vertikaler Schnitt Phase 1–4a

## Description

Der erste bleibende vertikale Schnitt durch Ad Astra: ein spielbarer Durchlauf im Browser von der Zelle (Phase 1) bis zur Kontrolle über das Nachbarsystem (Phase 4a). Phase 1/2 laufen in 2D, Phase 3/4a isometrisch. Nur Phase 1 und ihr Editor sind ausgearbeitet, alles andere besteht aus Vorlagen oder Platzhaltern (B-D39). Der Schnitt prüft die MVP-Hypothese: Zwei Durchläufe mit unterschiedlichen Entscheidungen spielen sich in Phase 4a mechanisch verschieden, und der Spieler führt den Unterschied auf seine frühen Entscheidungen zurück. Gebaut wird „Durchstich zuerst“ (GDD-D21) in der Epic-Reihenfolge aus epics.md.

## Outcome

Der Entwickler und 2–3 externe Tester spielen je zwei Durchläufe, und mindestens zwei Drittel der Tester nennen einen Verb-Unterschied in 4a und führen ihn auf eine Entscheidung aus Phase 1–3 zurück. Damit ist entschieden, ob der nächste Schnitt folgt, das Achsenmodell überarbeitet wird oder die Reißleine gezogen wird.

## Requirements

- R1 (epics.md E1): Alle vier Phasen sind grau verkettet auf dem Regelkern spielbar. Ein Durchlauf von der Zelle bis zur Nachbar-Kontrolle dauert ≤ 10 min, „Speichern & Beenden“ setzt genau dort fort, eine Niederlage in Phase 3/4a startet ab dem Phasenbeginn-Stand neu, und die Roh-Chronik listet alle drei festgeschriebenen Achsen.
- R2 (epics.md E2): Phase 1 ist ausgearbeitet: PT1-Schwimmgefühl, Kreaturen-Editor mit 8 Bauteilen, Aufbruch 1→2. Sie dauert 10–15 min mit 3–4 Generationen, jede Änderung an einem Bewegungsbauteil ändert mindestens einen Bewegungsparameter um ≥ 10 %, und ein Agent baut per MCP einen Organismus im Editor.
- R3 (epics.md E3): Phase 2 führt vom Individuum zur Gruppe. Sie dauert 10–15 min, und akustische und telepathische Gruppen unterscheiden sich in mindestens einer Steuerungsaktion (Ruf gegenüber geteilter Sicht).
- R4 (epics.md E4): Phase 3 ist RTS-light mit Übernahme über die Werte. Sie dauert 10–15 min; ein Militär-Durchlauf übernimmt Rivalen per Eroberung, ein Wirtschaft-Durchlauf per Anschluss oder Freikauf; gegliedert und Wirbeltier unterscheiden sich in der Produktionsregel; der Aufbruch 3→4a ordnet das Verb-Set mit Begründung zu.
- R5 (epics.md E5): Phase 4a trägt die Kernhypothese mit Basis, Schwarm und Händlervolk. Sie dauert 10–15 min, die drei Verb-Sets teilen höchstens die Verben Erkunden und Flotte verlegen, und die Kontrolle über die Heimatwelt des Antagonisten beendet den Durchlauf mit dem MVP-Sieg.
- R6 (epics.md E6): Die vollständige Chronik und Modifikator-Tooltips mit Quelle sind spielbar, das UI trägt Palette und Textstil je Phase (B-D45), jede Phase hat einen kurzen Einstieg (nur das Neue), die Performance ist gegen die Ziele gemessen, die Testfassung ist ein Link, 2–3 externe Tester haben gespielt, und die Entscheidung (weiter / Achsenmodell überarbeiten / Reißleine) steht im Decision Log.

## Constraints

- C1 (Spine INV-1, INV-2; B-D42, GDD-D31): Der Regelkern läuft und wird getestet ganz ohne Darstellung; die Darstellung liest nur Zustand und schickt nur Befehle.
- C2 (Spine INV-3): Gleicher Seed und gleiche Eingaben ergeben dasselbe Kampfergebnis.
- C3 (Spine INV-4; B-D23, B-D24, B-D28): Druck- und Erzählmomente und KI-Verhalten hängen an Simulationszuständen und Seed, nie an einem Skript oder an festen Minuten.
- C4 (Spine INV-5): Kein Server-Backend, kein Konto; Spielstände bleiben im Browser.
- C5 (Spine INV-6, INV-8; B-D3, B-D39): Nichts auf Vorrat; nur Abkürzungen, deren technische Schulden sich beseitigen lassen.
- C6 (Spine INV-7): Jedes Epic endet spielbar als Link im Browser.
- C7 (GDD Game Pillars; B-D27): Bei Zielkonflikten im Backlog gewinnt die höhere Säule.
- C8 (B-D40, GDD-D32): Prototyp-Code (PT1–PT3) bleibt in `ad-astra-prototypes`, fließt nicht ins Hauptspiel und ist keine Vorlage; Quelle sind nur die Berichte in `_bmad-output/prototypes/`.
- C9 (GDD-D29; epics.md Reihenfolge): E4 beginnt erst nach dem PT3-Entscheidungspunkt und der PT2-Auswertung. Tragen die Verb-Sets als Graybox nicht, wird das Achsenmodell vor E4 überarbeitet oder die Reißleine gezogen (B-D38).
- C10 (Spine AD-11; GDD-D20, GDD-D28): Alle Zahlen des GDD sind Startwerte und liegen als Daten im Inhaltspaket, nie im Code.
- C11 (B-D44; GDD Out of Scope): Kein Audio im MVP.
- C12 (Spine Consistency conventions, Durchsetzung): Jede Konvention wird durch eine Lint-Regel abgesichert, sonst durch einen Konventionstest; Review nur, wo beides nicht geht.

## Done when

- Ein vollständiger MVP-Durchlauf von Phase 1 bis zum MVP-Sieg mit Chronik ist über den Link aus `main` spielbar, und 4 Durchläufe hintereinander laufen ohne Absturz; Fortsetzen- und Phasenbeginn-Stand werden in jeder Phase korrekt wiederhergestellt (Spine OKR-6). Owner: E6 führt den Stabilitätslauf durch; jedes Phasen-Epic prüft beide Stände für seine Phase.
- Auf dem Referenzgerät gemessen mit dem Produktions-Build: Phase 1/2 halten 60 FPS (50 Organismen, 1080p, 10 min), Phase 3/4a ≥ 30 FPS (150 Einheiten bzw. 20 Flotten) (Spine OKR-1, OKR-2). Owner: E1 legt Referenzgerät und FPS-Overlay fest; E2, E3, E4 und E5 messen ihr Lastszenario vor Abschluss (Spine Leistungsprüfung je Epic; E3 per Decision); E6 misst den Gesamtstand.
- Ladezeit bis Hauptmenü ≤ 10 s bei kaltem Cache und 50 Mbit/s, Phasenwechsel ≤ 5 s inklusive Inszenierung, Fortsetzen ≤ 2 s (Spine OKR-3 bis OKR-5). Owner: E1 baut die Messpunkte und das Messprotokoll-Gerüst; jedes Epic misst mit, sobald es den Ablauf ändert; E6 misst den Gesamtstand.
- Der Wiederholungstest belegt: aufgezeichnete Befehle mit Seed ergeben denselben Endzustand und dieselben Kampfergebnisse (Spine INV-3). Owner: E1 baut den Test; E4 und E5 halten ihn mit KI und Auto-Kampf grün.
- 2–3 externe Tester haben je 2 Durchläufe gespielt; die Auswertung gegen die Gameplay Metrics (Verb-Unterschied, Rückführung, Chronik, Neugier ≥ 2/3, Stolz und Spaß Median ≥ 4, jede Phase 10–15 min und keine über 25 min) liegt vor (GDD Success Metrics).
- Die Entscheidung nach dem Abbruchkriterium (weiter / Achsenmodell überarbeiten / Reißleine) ist im Decision Log festgehalten (B-D38, epics.md E6).

## Boundaries

- Out: alles aus GDD *Out of Scope* inklusive „Geparkt“ und „Verworfen“, unter anderem 3D und Schulterkamera, Phase 4b, Glaubensvolk, Maschinenvolk, Kreuzungen, weitere Achsen-Ausprägungen, echte Baukästen, aquatische Lebensweise nach Phase 1, Wirtschaftskrieg über Blockade und einseitige Abhängigkeit hinaus, Hard Mode, Polish, Balancing, Audio, Mobile, nativer Build.
- Out: Telemetrie-Backend und eigene Testfassung mit festem Pfad; `main` ist auch der Testlink (Spine Explicitly deferred decisions).
- Out: Migration alter Spielstände; unpassende Stände werden verworfen (Spine AD-6).
- Touch point: Repository `ad-astra-prototypes` (PT2 Punkte-Hybrid, PT3 Verb-Set-Kontrast) — nur ihre Berichte fließen ein, als Gate vor E4 (C9); owner: außerhalb dieser Initiative, ausgewertet vom Entwickler.
- Touch point: GDD und Decision Logs — die Auswertung schreibt die Entscheidung dort hinein; owner: epic-chronik-testfassung-messung.
- Tracer path: E1 verkettet alle Phasen grau auf dem Regelkern → E2–E5 verdicken je eine Phase hinter derselben `enter`/`exit`-Schnittstelle → E6 zeigt die Chronik und prüft die Hypothese mit Testern.

## References

- source — _bmad-output/gdd-ad-astra/gdd-ad-astra.md, Goals and Context, Game Pillars, Phasenübergänge, Win/Loss Conditions, Technical Specifications, Success Metrics, Out of Scope
- source — _bmad-output/gdd-ad-astra/epics.md, Leitplanken, Reihenfolge, E1–E6, Abdeckung der Mechaniken
- source — _bmad-output/gdd-ad-astra/decision-log.md (GDD-D1–D33)
- source — _bmad-output/game-brief-ad-astra/.decision-log.md (B-D1–B-D52)
- source — _bmad-output/prototypes/p1-schwimmgefuehl.md (PT1)
- architecture — _bmad-output/initiative-ad-astra-mvp/arch-spine-ad-astra/arch-spine-ad-astra.md, Context and inherited invariants (INV-1–8, OKR-1–6), Invariants and decisions (AD-1–AD-14), Consistency conventions, Contract index, Capability map, Explicitly deferred decisions

## Notes

- Assumption: Safari ist best effort und kein MVP-Ziel (GDD Platform-Specific Details).
- Assumption: Das Referenzgerät für OKR-1/OKR-2 ist ein Mittelklasse-Laptop mit integrierter Grafik; E1 legt es fest (GDD Performance Requirements, Spine Explicitly deferred decisions).
- Open question: Sind „Räuberdichte +10 % je 3 min nach Erreichen der Schwelle“ (Phase 2) und „Startstärke des Antagonisten +10 % je 3 min Verweildauer über 10 min“ (Phase 3) zulässige Spielzeit-Formeln oder widersprechen sie B-D23 und C3? Antwortet der Game Designer im GDD: vor E3 (Phase-2-Formel) und vor E4, weil E4 entscheidet, ob es die Verweildauer in Phase 3 für die Startstärke des Antagonisten im Weltmodell erfasst (Spine Open questions).
- Decision: 2026-12-05 — Der Epic-Schnitt übernimmt E1–E6 aus epics.md wörtlich, in der Reihenfolge E1 → E2 → E3 → E4 → E5 → E6; zusätzliche `after`: E5 auf E1 (Auto-Kampf), E6 auf E4 (Verb-Set-Funktion) und E1 (Chronik-Einträge, Messprotokoll).
- Decision: 2026-12-05 — E3 liefert ein Lastszenario für Phase 2 (50 Organismen, 60 FPS), weil OKR-1 auch Phase 2 abdeckt; das ergänzt *Leistungsprüfung je Epic* im Spine.
- Decision: 2026-12-05 — PT2 und PT3 bekommen hier keine Tickets (eigenes Repo, C8). E4 wartet auf ihre Berichte; die Überprüfung von Speziesmodell und Punktesystemen ist ein Spine-Update mit dem Architekten vor E4.
- Decision: 2026-12-05 — Chronik nach Spine *Contract index*: E1 legt alle Kategorien der Chronik-Einträge im Regelkern an und zeigt sie roh, E6 liefert nur die vollständige Darstellung.
