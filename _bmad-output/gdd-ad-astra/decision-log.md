# Decision Log – GDD Ad Astra

Verweise: `Bnn-Dnn` = Decision Log des Game Brief (`_bmad-output/game-brief-ad-astra/.decision-log.md`), `#nn`/`Gnn` = Brainstorming-Ideen. Entscheidungen des Briefs (B-D1–B-D52) gelten und werden hier nicht neu verhandelt.

## 2026-12-03

- **GDD-D1 (Rahmen):** Intent Create. Hauptgrundlage: Game Brief (final, B-D52). Weitere Quellen: Addendum (Begriffszuordnung, Core Loops je Phase), Decision Log des Briefs, Brainstormings 2026-11-30 und 2026-12-01, Prototyp P1. Auftrag des Nutzers: die „Offenen Fragen für den GDD“ gezielt abarbeiten, Epics auf den MVP zuschneiden (vertikaler Schnitt Phase 1–4a).
- **GDD-D2 (Prototyp P1 übernommen):** Das Schwimmgefühl trägt („ja“). Basiswerte für Phase 1: thrust 420, drag 1.6, turnInertia 0.65, maxSpeed 220, current 45, predatorSpeed 140. Steuerung über Maus und Tastatur funktioniert. Folgerungen des Nutzers: Strömungsgeschwindigkeit ist ein Gestaltungshebel für Phase-1-Umgebungen. Alle Bewegungsfaktoren sind Kandidaten für die ersten Upgrades. Offen: Räuber hält die Verfolgung nach Verlassen des Aktivierungsradius zu lange aufrecht. Ist das gewollt?
- **GDD-D3 (Workspace):** `_bmad-output/gdd-ad-astra/` mit `gdd-ad-astra.md`, `decision-log.md`, später `epics.md`. Sprache des Dokuments: Deutsch.
- **GDD-D4 (Spieltyp):** Strategie-Hybrid. Das Gerüst kommt aus dem Strategie-Leitfaden (Ressourcen, Einheiten, Technologie und Fortschritt, Karte, KI-Gegner, Siegbedingungen). Ergänzt wird es um eine Systemlandkarte mit Grenzen der Emergenz (aus dem Simulations-Leitfaden, trägt Säule 1) und eine Bewegungs-Feel-Tabelle für Phase 1/2 (Basis P1). Komplexität: mittel, mit Simulationsanteilen hoch. Kein Narrative-Flag.
- **GDD-D5 (Arbeitsmodus):** Facilitativ. Zuerst die offenen Fragen und die Kernabschnitte, dann der Entwurf.
- **GDD-D6 (Offene Frage Baukasten, #45):** Der Bauteil-Typ koppelt an die Fähigkeit, die Form bleibt frei. Der Typ (z. B. Flosse, Geißel, Mund, Panzer) bestimmt Fähigkeit und Werte. Größe, Form, Farbe und Position sind rein optisch. Werte steigen über Upgrades des Typs, nicht über größeres Zeichnen. Die Steuerung wächst spürbar mit dem Körper (#100). Die Bewegungsparameter aus P1 sind die ersten Upgrade-Stellschrauben.
- **GDD-D7 (Offene Frage Punkte, D32):** Hybrid als GDD-Hypothese. Je Aufstieg gibt es feste Grundpunkte zum freien Verteilen, dazu Neigungspunkte, die das Verhalten der Phase fest einer Kategorie zuordnet („Verhalten schlägt vor, Spieler entscheidet“, G1). Das gilt für Werte und Aufstiegspfade. Ein Prototyp innerhalb des MVP prüft die Hypothese.
- **GDD-D8 (Offene Frage Niederlage, #87/#88):** Gestaffelt. Phase 1/2: Tod heißt Weiterspielen als Nachkomme, ohne Editor-Fortschritt der Generation (#89). Phase 3/4a: Wird die Spezies ausgelöscht, startet die Phase neu ab dem automatischen Speicherstand zu Phasenbeginn. Hard Mode (Aussterben endgültig) kommt nach dem MVP.
- **GDD-D9 (Offene Frage Übergang 1→2):** Auslöser ist „Körper erreicht Größe/Komplexität“, unabhängig vom Ort. Im MVP führt der Aufbruch immer an Land. Aquatische Lebensweise ist Post-MVP (Out of Scope), die Regel lässt sie zu.

## 2026-12-04

- **GDD-D10 (Offene Frage Dauer):** Ein ganzer Durchlauf der Vollversion dauert 12–15 h. Der Coach hatte 6–8 h empfohlen, der Nutzer entscheidet sich für mehr Raum für Strategie-Tiefe. Folgerungen: Die Wiederspielbarkeit muss über Sitzungen funktionieren, nicht über kurze Durchläufe. „Speichern & Beenden“ ist jederzeit möglich (ein Fortsetzen-Stand) und getrennt vom Niederlage-Speicherstand (GDD-D8). Den Vorschlag zur Aufteilung je Phase siehe GDD-D14. Der MVP-Durchlauf bleibt bei ca. 4 × 10–15 min (Brief).
- **GDD-D11 (Lücke Gegner Phase 3):** Rivalisierende Stämme. Auf dem Planeten leben NPC-Völker der eigenen Entwicklungsstufe, dazu wilde Fauna. „Kontrolle über den Planeten“ heißt, diese Völker zu übernehmen, und zwar über die Werte: Militär erobert, Wirtschaft kauft und bindet (G9, G10). Weiterentwickelte Nachbarn bleiben optional per Seed (B-D24).
- **GDD-D12 (Lücke MVP-Ende):** Der MVP-Sieg ist die Kontrolle über den lokalen Nachbarn in 4a, also der echte Auslöser für 4a→4b. Danach folgt eine Chronik: Achsen, Weichen, Neigungspunkte und welche davon das Verb-Set in 4a bestimmt haben. Die Chronik ist zugleich das Messinstrument für die MVP-Hypothese.
- **GDD-D13 (Lücke Werte in Phase 3):** Die Werte sind kumulativ und nicht umverteilbar. Einen Kurswechsel gibt es nur über neue Punkte. Festschreiben heißt: Die Verteilung beim Aufbruch 3→4a bestimmt endgültig das Werte-Profil und das Verb-Set.
- **GDD-D14 (Dauer je Phase, Vorschlag):** P1 ~1 h, P2 ~2 h, P3 ~4 h, P4a ~2 h, P4b ~4–5 h. Eine Sitzung dauert 45–90 min. Vom Coach angesetzt, Korrektur durch den Nutzer möglich.
- **GDD-D15 (MVP-Matrix, Verb-Sets):** Die Werte bestimmen das Verb-Set in 4a: Militär → Schwarm-Verben, Wirtschaft → Händler-Verben. Bioformen (Aufstiegspfad Biologie) und Telepathie verstärken nur. Je zwei Ausprägungen im MVP: Körperbau gegliedert (insektoid) / Wirbeltier (reptiloid), Kommunikation akustisch / telepathisch, Werte Militär / Wirtschaft, Aufstiegspfad Biologie → Bioformen. Abweichung vom Brief: Dort entsteht der Schwarm aus Biologie + Telepathie. Die Reichweite der Entscheidung (nur MVP oder generell) ist in Klärung (GDD-D19). Passt zu G-Hinweis 12-01: Übernahme-Mechanik und Siegbedingung hängen an den Werten.
- **GDD-D16 (Lücke Phase 2 im MVP):** 2D-Draufsicht wie in P1, Kamera weiter herausgezoomt, die Gruppe folgt dem Spieler. Land statt Wasser: eigene Bewegungswerte, keine Strömung. Die Zielansicht (3D, Schulterkamera) gilt nach dem MVP.
- **GDD-D17 (Räuber aus P1):** Die Verfolgung ist begrenzt. Sie endet, wenn der Abstand 2 s lang größer als 1,5 × Aktivierungsradius ist oder nach 8 s ohne Sicht. Der Radius ist im Spiel unsichtbar. Die Wahrnehmung des Räubers wird über Signale lesbar (Schatten, Geräusch, Strudel). Die Werte sind Startwerte, das Tuning erfolgt im Build.
- **GDD-D18 (Diplomatie & Glaube, Balancing, Titel):** Leitplanken setzen, dann vertagen. Glaubensvolk: Skizze aus dem Addendum übernommen, Diplomatie offen. Balancing-Prinzip: Frühe radikale Ausprägungen geben einen frühen Boost, späte sind schwerer zu erreichen und haben klare Vorteile, der Verzicht auf frühe macht die frühen Phasen schwerer. Titel: „Ad Astra“ bleibt Arbeitstitel. Alle drei Punkte werden nach dem MVP geklärt.
- **GDD-D19 (Rücknahme von GDD-D15, Reichweite der Verb-Sets):** Der Nutzer stellt die Rücknahme frei („falls es einfacher ist“), der Coach empfiehlt sie und nimmt GDD-D15 zurück. Es gilt das Brief-Modell mit einem Basis-Set. **Schwarm** = Bioformen + Telepathie (Vorrang, egal welche Werte). **Händlervolk** = Werte-Schwerpunkt Wirtschaft. **Basis-Verb-Set** (Standardpfad, G6) = alle übrigen Kombinationen, mit Militär-Boni bei Schwerpunkt Militär. Bei Werte-Gleichstand wählt der Spieler beim Aufbruch. Kreuzungen gibt es im MVP nicht, der Vorrang regelt sie. Die je zwei Ausprägungen aus GDD-D15 bleiben bestehen. Begründung: Brief und Addendum bleiben unverändert, das Basis-Set ist ohnehin die gemeinsame Grundlage, und es entstehen keine unpassenden Kombinationen.
- **GDD-D20 (Startwerte):** Wo die Quellen keine Zahlen liefern, schlägt der Coach Startwerte vor und kennzeichnet sie im GDD als „Startwert“. Der Nutzer prüft sie, das Tuning erfolgt in Prototypen und im Build.
- **GDD-D21 (Epic-Struktur):** Durchstich zuerst. E1 Regelkern und Durchstich (alle 4 Phasen als graue Minimal-Loops, verkettet) → E2 Phase 1 und Editor → E3 Phase 2 → E4 Phase 3 → E5 Phase 4a und Verb-Sets → E6 Chronik, Testfassung, Messung. Details stehen in `epics.md`.
- **GDD-D22 (Aufstiegspfade im MVP):** Biologie (radikale Ausprägung Bioformen ab 6 Punkten) und Erfindergeist als Gegengewicht (−5 % Kosten je Punkt, höchstens −30 %, keine radikale Ausprägung). Begründung: Erst zwei Kategorien machen die Punktvergabe zu einer echten Entscheidung. Die Ergänzung ist minimal gegenüber dem Brief („ein Aufstiegspfad mit einer radikalen Ausprägung“ bleibt erfüllt). Der NOTE FOR DESIGNER in M5 ist damit erledigt.
- **GDD-D23 (Prototypen):** Beide Wegwerf-Prototypen außerhalb des Haupt-Repos, wie P1. P3 „Verb-Set-Kontrast“ (Schwarm gegen Händlervolk als 4a-Graybox) so früh wie möglich, parallel zu E1, spätestens vor E5. P2 „Punkte-Hybrid“ vor E4.

### Finalize: Abgleich und Disziplin-Prüfung (2026-12-04)

Fünf Prüfungen sind gelaufen: Brief, Addendum, Decision Log des Briefs, Brainstormings, Validator mit Checkliste. Der Abgleich mit P1 erfolgte direkt und ohne Befund.

- **GDD-D24 (Körperbau mit Regelwirkung, Säule 1):** Gegliedert steht für „Masse“: Ab Phase 3 entstehen Einheiten als Trupp à 3, gesteuert als eine Einheit, in 4a als Schwarm à 3 Schiffe. Wirbeltier steht für „Klasse“: Einheiten und Schiffe steigen nach 3 gewonnenen Kämpfen eine Veteranenstufe auf, höchstens 2. Begründung: Der Körperbau wirkte sonst ab Phase 3 nur über Zahlen. Das wäre genau die Spore-Kritik (B-D17).
- **GDD-D25 (Wiedererkennen, Säule 2):** Nur über Chronik und Tooltips. Phase 3 und 4a bleiben geometrische Platzhalter. Die Metrik zu Säule 2 misst das Wiedererkennen über die Chronik.
- **GDD-D26 (Gefühl im MVP):** (a) Aufbruch-Inszenierung: Bei jedem Phasenübergang zieht die Kamera ca. 3 s sichtbar zurück (#1, #91, #98). (b) Staunen-Moment per Seed: In einem Teil der Seeds sind am Rand der Phase-2-Karte Boote einer fremden Zivilisation zu sehen (#35), unerreichbar und nie erklärt (#33, #38).
- **GDD-D27 (Autofixes aus bestehenden Entscheidungen):**
  - **Druck aus der Simulation statt aus festen Zeitskripten** (B-D24, B-D28): Angriffs-, Expansions- und Aufstiegszeitpunkte der KI hängen an Simulationszuständen. Die Startposition liegt per Seed in einer ruhigen Zone.
  - **Modifikatoren aus „Die Welt wartet nicht“** erscheinen nicht in Tooltips, erst in der Chronik (B-D23).
  - **Gegendruck beim Verweilen in Phase 1**, Bonus-Übertrag gedeckelt (B-D22, B-D23).
  - **„Festschreiben als Gewinn kommunizieren“** (#18, ohne das in B-D32 gestrichene Wort „unsichtbar“).
  - **„Pfad statt Baum“ als UI** bei Aufbruch und Punktevergabe (#19).
  - **Machtfantasien je Verb-Set** (#22, #23, G4).
  - **Neue Abschnitte:** Das Gefühl, das bleibt; Ton und Erzählung; Vorbilder und Markt; Risiken.
  - **Metriken** für Spaß und Stolz. Das Abbruchkriterium steht im Wortlaut des Briefs.
  - **Vollversions-Skizzen:** Achsen, Aufstiegspfade, vier Verb-Sets, Loop 4b.
  - **Grenze Blockade / Wirtschaftskrieg**; Mischformen gegen Kreuzungen abgegrenzt.
  - **Redaktion:**
    - Zitate korrigiert (#89/#90, B-D8, B-D44, Lagergrenze).
    - Prototypen heißen jetzt PT1–PT3, das alte P1 = PT1.
    - „Einheit“ nur noch für Truppen; Längeneinheit E bleibt.
    - EM-Rest und EM-Spender vereinheitlicht.
    - Siegziel durchgängig „Kontrolle“ (B-D14).
    - Technikvorgaben als „Vorgaben für die Architektur“ markiert.
- **GDD-D28 (Startwerte korrigiert, GDD-D20):** Die Rechenprüfung des Validators ist eingearbeitet.
  - **EM** wirkt als Kapazität: Die Körperkosten müssen in den EM-Bestand passen, Bauen verbraucht nichts. Start-EM 10. EM-Reste erscheinen 1 je 30 s. Kumulierte Kosten 3/9/18. Komplexität = Summe der Stufen je Typ. Mehrere Bauteile eines Typs sind nur optisch.
  - **Bioformen-Schwelle** 5. Die Punkte des Übergangs 2→3 zählen vor der Prüfung.
  - **Nest:** 1 + Sterne Nachkommen, der Spieler zählt zur Gruppe.
  - **Militär-Neigung** gleich gewichtet wie Wirtschaft. Handelsroute bei Wirtschaft ≥ 2 in M7 und M8.
  - **Phase 3:** eine Siedlung je Rivale, Bedingung ≥ 2 von 3 Rivalen. Gebäudekosten und Tempo-Einheit (1,0 = 1 Kachel/s) ergänzt, Pacing-Zeitleiste ergänzt.
  - **Phase 4a:** Abhängigkeit für das Händlervolk definiert, Handelsposten liefern dem Ziel Material (G18, emergent). Gegen einen Schwarm-Antagonisten wirkt Handel nicht, das Händlervolk braucht Söldner (G13). Schwarm frisst linear (25 %/min, Heimatwelt 20 %/min). Akustische Kommunikation hat Befehlsverzögerung. Höchstens 3 Ressourcen je Verb-Set.
  - **Übertrag 3→4a:** Umrechnung festgelegt.
  - **MVP-eigene Werte** für „Die Welt wartet nicht“.
- **GDD-D29 (Prototyp-Reihenfolge präzisiert, ändert GDD-D23):** PT3 „Verb-Set-Kontrast“ läuft parallel zu E1. Die Auswertung und der Entscheidungspunkt kommen **vor E4**, nicht erst vor E5. Begründung: Das Abbruchkriterium (B-D38) soll greifen, bevor Phase 3 und 4a gebaut werden. „Achsenmodell überarbeiten“ ist die Vorstufe der Reißleine. PT2 „Punkte-Hybrid“ kommt weiterhin vor E4.
- **GDD-D30 (Abschluss):** Alle Befunde aus Abgleich und Disziplin-Prüfung sind eingearbeitet (GDD-D24 bis D29).
  - **Offene Punkte:** keine NOTE FOR DESIGNER. 2 Annahmen, nicht blockierend: Safari, Referenzgerät. Die Punkte nach dem MVP sind im GDD unter *Assumptions and Dependencies* gelistet (GDD-D18).
  - **Polish:** Es gibt keine eigenen `doc_standards`, deshalb nur eine Konsistenzprüfung der Begriffe. Kein Narrative-Flag. Keine externen Übergaben konfiguriert.
  - **Status:** `gdd-ad-astra.md` und `epics.md` sind fertig zur Freigabe durch den Nutzer. Die Startwerte (GDD-D20, GDD-D28) sind ausdrücklich zur Durchsicht markiert.
  - **Nächster Schritt:** Game-Architektur (Winston, `bmad-agent-architect`), danach Ticket-Baum aus GDD und `epics.md` (Sofia, `bmad-agent-po`). PT3 „Verb-Set-Kontrast“ kann sofort parallel starten.
- **GDD-D31 (Leitplanke Darstellung prüfbar):** Die Leitplanke „Darstellung austauschbar“ (B-D42) in `epics.md` bekommt zwei prüfbare Kriterien: Der Regelkern läuft und wird getestet ganz ohne Darstellung. Die Darstellung liest nur den Zustand und schickt nur Befehle, sie enthält keine Spielregeln.
  - **Warum:** Der Sprung vom MVP (2D/isometrisch, Platzhalter) zum Zielstil (Low-Poly-3D, Cel-Shading) soll ohne Neuentwicklung der Regeln gelingen. Ohne Kriterium ist „austauschbar“ in Tickets und Reviews nicht prüfbar.
  - **Abgrenzung:** Die technische Umsetzung der Trennung entscheidet die Architektur (Winston).
- **GDD-D32 (Prototypen-Repository, präzisiert B-D40 und GDD-D23):** Wegwerf-Prototypen entstehen im eigenen Repository `ad-astra-prototypes` neben `ad-astra`, ein Ordner je Prototyp. Nach der Auswertung werden sie dort archiviert statt gelöscht.
  - **Warum:** Der Nutzer will die Prototypen als Archiv behalten, ohne dass sie den Code des Hauptspiels beeinflussen.
  - **Was bleibt:** Ihr Code fließt nicht ins Hauptspiel, wird nicht weiterentwickelt und dient Agents nicht als Vorlage (B-D40). Quelle für GDD und Epics ist nur der Erkenntnisbericht in `_bmad-output/prototypes/`.
- **GDD-D33 (Freigabe):** Der Nutzer hat den GDD gelesen und freigegeben. `gdd-ad-astra.md` und `epics.md` stehen auf `status: final`. Die Startwerte bleiben als Tuning-Vorschläge markiert (GDD-D20, GDD-D28).
