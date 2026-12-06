---
type: epic
title: "Phase 4a und Verb-Sets"
parent: initiative-ad-astra-mvp
covers: [R5]
sources: []
companions: []
after: []
refined: false
risk: high
---

# Phase 4a und Verb-Sets

## Description

Die Kernhypothese (Säule 1): Auf einer isometrischen Sonnensystem-Karte mit Nachbarsystem spielen sich Basis, Schwarm und Händlervolk mechanisch verschieden und tragen ihre Machtfantasie („Ich bin der Hunger“, „Alle sind abhängig von mir“). Der Antagonist spielt eines der drei Verb-Sets nach denselben Regeln über Befehle; der Auto-Kampf kommt aus E1.

## Outcome

Der Spieler erobert, verschlingt oder bindet die Heimatwelt des Antagonisten auf eine Weise, die nur sein Verb-Set erlaubt, und gewinnt damit den MVP-Durchlauf.

## Done when

- Phase 4a dauert 10–15 min.
- Die drei Verb-Sets teilen höchstens die Verben Erkunden und Flotte verlegen; Beanspruchen, Bebauen und Gegner bezwingen unterscheiden sich.
- Kontrolle über die Heimatwelt des Antagonisten beendet den Durchlauf mit dem MVP-Sieg; Verlust der eigenen Heimatwelt ist die Niederlage.
- Der Antagonist spielt sein Verb-Set per Seed ausschließlich über Befehle, und seine Startstärke folgt der Verweildauer in Phase 3.
- Das Lastszenario mit 20 Flotten hält ≥ 30 FPS (OKR-2); der Wiederholungstest bleibt mit Auto-Kampf und Antagonist-KI grün.
- Fortsetzen- und Phasenbeginn-Stand stellen Phase 4a korrekt wieder her; alles spielbar über den Link.

## Boundaries

- Out: Phase 4b, Überlichtantrieb, Gouverneure, Maschinenvolk, Glaubensvolk, Kreuzungen, Raumkampf-Szene (#83), manuelle Invasion aus der Satellitenperspektive (#96) (epics.md E5).
- Gehört den Geschwistern: Verb-Set-Zuordnung (E4); Chronik nach dem Sieg (E6).

## References

- parent — _bmad-output/initiative-ad-astra-mvp/initiative-ad-astra-mvp.md, Requirements R5
- source — _bmad-output/gdd-ad-astra/epics.md, E5: Phase 4a und Verb-Sets
- architecture — _bmad-output/initiative-ad-astra-mvp/arch-spine-ad-astra/arch-spine-ad-astra.md, Capability map (E5), AD-3, AD-9, AD-10, AD-14

## Notes

- Waits on the initiative's open question on the clock formulas: Ist „Startstärke des Antagonisten +10 % je 3 min Verweildauer über 10 min“ zulässig?
- Bestehendes Verhalten aus E1, das bleiben soll (Retro E1 F20, A7): die vorgemerkte Invasion bei Ankunft in `P4aPointer`, der Ablehnungsgrund `p4a.moveFleet.sameWorld` und der Kampfverlauf `combats` im Zustand von p4a.
- Open question: Die vorgemerkte Invasion liegt nur im UI-Zustand und geht beim Speichern und Fortsetzen verloren. Danach kommt die Flotte an und bleibt stehen. Ohne Vormerkung verliert ein Mensch das Ankunftsrennen gegen die KI immer. Führt E5 die Absicht als Kernzustand, oder dokumentiert und testet es die Folge? Entscheidung beim Verfeinern von E5 (Retro E1 F7, A7).
