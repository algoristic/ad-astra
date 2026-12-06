# KI-Gegner handeln über Befehle mit Absender, die Wiederholung spielt nur Spielerbefehle ein

Spine AD-3 verlangt, dass KI-Gegner ausschließlich über dieselben Befehle handeln wie der Spieler. Im ersten Bau von Story 1.2 rief die Rivalen-KI `orderMove` aber direkt im Tick auf, am Befehlsweg vorbei, und nichts landete im Befehlsprotokoll. Die Review hat das als Planfehler gewertet, und der Code wurde verworfen ([Plan 1.2](../../_bmad-output/initiative-ad-astra-mvp/tickets/epic-regelkern-und-durchstich/tickets/story-der-aufbruch-tragt-die-spezies-von-phase-1-bis-in-phase-3-plan.md), Review Triage Log #2, Plan Change Log, Change 1).

Entschieden wurde Folgendes:

- Jeder Befehl läuft über `dispatch(run, command, issuer)` mit `Issuer = 'player' | 'rival' | 'antagonist'` (`packages/core/src/schemas/commands.ts`). Der Protokolleintrag ist `{ tick, issuer, command }`, und der Befehl selbst trägt keine Fraktion.
- Die KI ist eine reine Funktion `ai?` am `PhaseModule`. Sie liest den Zustand, ändert ihn nie, und `tick` gibt ihre Befehle vor dem Phasen-Tick mit dem Absender der Phase ab.
- Ein KI-Absender darf nur Befehle seiner Phase senden (`command.wrongIssuer`), und Einheitenbefehle wirken nur auf die eigene Fraktion (`p3.moveUnits.notOwn`).
- Die Wiederholung spielt nur Einträge mit `issuer: 'player'` ein. KI-Befehle entstehen dabei im Tick von selbst neu.

Die Begründung steht in Plan 1.2, _Design Notes_ „Rivalen-KI über Befehle (AD-3)“ und Change 1: Die Kommunikationsregeln aus E4, die der Befehls-Handler prüft, sollen auch die KI treffen. Vermieden werden sollten diese Zustände:

- KI-Logik, die Spielzustand direkt ändert oder sich eigene Merker setzt;
- KI-Befehle ohne Protokolleintrag;
- eine Wiederholung, die KI-Befehle doppelt einspielt;
- ein Fraktionsfeld im Befehl, mit dem der Spieler Rivalen-Einheiten steuern könnte.

Eingeführt in Commit 030f2aa (Story 1.2). In Commit 6003fb3 (Story 1.3) kam der Absender `antagonist` für Phase 4a hinzu.
