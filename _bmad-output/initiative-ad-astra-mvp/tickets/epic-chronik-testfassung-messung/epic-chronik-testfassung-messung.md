---
type: epic
title: "Chronik, Testfassung, Messung"
parent: initiative-ad-astra-mvp
covers: [R6]
sources: []
companions: []
after: []
refined: false
risk: medium
---

# Chronik, Testfassung, Messung

## Description

Die MVP-Hypothese wird mit 2–3 externen Spielern geprüft (B-D43). Dafür zeigt das Spiel nach dem Sieg die vollständige Chronik samt „Andere Weichen“ (#19), jeder Tooltip nennt die Quelle seines Modifikators, das UI trägt den Ton je Phase (B-D45), und jede Phase hat einen kurzen Einstieg. Das Messprotokoll wird vollständig und herunterladbar; die Auswertung endet in einer dokumentierten Entscheidung.

## Outcome

Der Entwickler weiß anhand gemessener Ergebnisse, ob der nächste Schnitt folgt, das Achsenmodell überarbeitet wird oder die Reißleine gezogen wird.

## Done when

- Nach dem Sieg zeigt die Chronik je Phase Körper, festgeschriebene Achse, Neigungen, Punkte, Verb-Set-Begründung, die Modifikatoren aus „Die Welt wartet nicht“ und die Zeile „Andere Weichen“.
- Jeder Tooltip in allen Phasen nennt die Quelle seines Modifikators; „Die Welt wartet nicht“ erscheint nur in der Chronik (B-D23).
- Alle Leistungsziele (OKR-1 bis OKR-5) sind auf dem Referenzgerät mit dem Produktions-Build gemessen, und 4 Durchläufe hintereinander laufen ohne Absturz (OKR-6).
- 2–3 externe Tester haben je 2 Durchläufe gespielt (Ziel Schwarm und Händlervolk); Interviews und Zeitmessung je Phase sind gegen die Gameplay Metrics ausgewertet; das Messprotokoll liegt als JSON vor.
- Die Entscheidung (weiter / Achsenmodell überarbeiten / Reißleine) steht im Decision Log.

## Boundaries

- Out: Telemetrie-Backend, Polish, Balancing, Audio (epics.md E6); eigene Testfassung mit festem Pfad (`main` ist der Testlink, Spine Explicitly deferred decisions).
- Gehört den Geschwistern: Chronik-Einträge aller Kategorien im Regelkern (E1); Verb-Set-Zuordnung, die „Andere Weichen“ aufruft (E4).
- Touch point: GDD- und Brief-Decision-Log — die Entscheidung wird dort eingetragen.

## References

- parent — _bmad-output/initiative-ad-astra-mvp/initiative-ad-astra-mvp.md, Requirements R6, Done when
- source — _bmad-output/gdd-ad-astra/epics.md, E6: Chronik, Testfassung, Messung
- source — _bmad-output/gdd-ad-astra/gdd-ad-astra.md, Success Metrics
- architecture — _bmad-output/initiative-ad-astra-mvp/arch-spine-ad-astra/arch-spine-ad-astra.md, Capability map (E6), AD-10, Design paradigm and boundaries (Messpunkte)

## Notes

- Aus Retro E1 (F18, A7): Das Messprotokoll unterscheidet weder Sieg und Niederlage noch Versuche. Die Spielzeit verlorener Versuche und Neustarts zählt in denselben Phaseneintrag, und ein Phasenwechsel kann nach einem Rücksprung doppelt erscheinen. Für die Gesamtmessung und die Auswertung mit Testern (jede Phase 10–15 min) muss E6 Ausgang und Versuche erfassen. Seit Retro E1 A8 gehören auch Origin und Build-Kennung dazu.
