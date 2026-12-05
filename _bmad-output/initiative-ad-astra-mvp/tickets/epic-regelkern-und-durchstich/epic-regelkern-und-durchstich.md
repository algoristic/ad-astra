---
type: epic
title: "Regelkern und Durchstich"
parent: initiative-ad-astra-mvp
covers: [R1]
sources: []
companions: []
after: []
refined: false
risk: high
---

# Regelkern und Durchstich

## Description

Der Durchstich zuerst (GDD-D21): Alle vier Phasen sind als graue Minimal-Loops auf einem soliden, getesteten Regelkern verkettet. Ab hier sind „Nichts geht verloren“ (Säule 2) und das Festschreiben der Achsen (Säule 3) erlebbar. E1 legt das Gerüst aller Pakete, alle epic-übergreifenden Verträge und die CI mit Deployment an, auf denen E2–E6 aufbauen.

## Outcome

Der Entwickler spielt im Browser einen grauen Durchlauf von der Zelle bis zur Nachbar-Kontrolle und sieht, dass Achsen und Übertrag über alle Phasen ankommen.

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
- architecture — _bmad-output/initiative-ad-astra-mvp/arch-spine-ad-astra/arch-spine-ad-astra.md, Capability map (E1), AD-1–AD-3, AD-5–AD-13, Consistency conventions, Contract index, Structural seed and operations

## Notes

- Open question: Bindet die Angular-CLI `core` und `render` direkt aus dem Quellcode ein, auch mit Einstiegspunkten je Phase? Eine kurze Probe zu Beginn von E1 klärt das (Spine Open questions).
- Unknown: konkrete Felder der Verträge, Obergrenze N Ticks je Frame, Referenzgerät, Lint- und Formatter-Werkzeug; E1 entscheidet sie (Spine Explicitly deferred decisions).
