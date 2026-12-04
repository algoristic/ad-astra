---
title: "Ad Astra – Development Epics (MVP: vertikaler Schnitt Phase 1–4a)"
gdd: gdd-ad-astra.md
status: final
created: 2026-12-04
updated: 2026-12-04
---

# Ad Astra: Development Epics (MVP)

**Schnitt:** Phase 1–4a mit den Abkürzungen aus B-D39:
- Phase 1/2 in 2D, Phase 3/4a isometrisch.
- Nur der Phase-1-Editor und seine Bauteile sind ausgearbeitet, alles andere sind Vorlagen oder Platzhalter.

Kein Audio (B-D44).

**Struktur:** Durchstich zuerst (GDD-D21).

**Leitplanken für alle Epics:**
- Nichts auf Vorrat (B-D3).
- Regelkern solide mit Tests, Darstellung austauschbar (B-D42). Prüfbar heißt das:
  - Der Regelkern läuft und wird getestet ganz ohne Darstellung.
  - Die Darstellung liest nur den Zustand und schickt nur Befehle; sie enthält keine Spielregeln.
- Abkürzungen ohne technische Schulden, die sich nicht beseitigen lassen (B-D39).
- Jedes Epic endet spielbar, als Link im Browser.
- Bei Zielkonflikten im Backlog gewinnt die höhere Säule (B-D27).
- Wegwerf-Prototypen (PT) entstehen im Repository `ad-astra-prototypes`, nicht im Haupt-Repo. Nach der Auswertung werden sie dort archiviert. Ihr Code fließt nicht ins Hauptspiel und dient Agents nicht als Vorlage (B-D40, GDD-D32).
- KI-Verhalten hängt an Simulationszuständen, nie an festen Minuten (B-D24, B-D28).

Verweise auf Mechaniken (M1–M9) und Abschnitte beziehen sich auf `gdd-ad-astra.md`. Alle Zahlen sind *Startwerte* laut GDD.

## Reihenfolge

```
PT3 Verb-Set-Kontrast (parallel zu E1)
E1 → E2 → E3 → [Auswertung PT3: Entscheidungspunkt] → [PT2 Punkte-Hybrid] → E4 → E5 → E6
```

**Entscheidungspunkt vor E4** (GDD-D29):
- Tragen die Verb-Sets als Graybox nicht, wird das Achsenmodell überarbeitet, bevor Phase 3 und 4a entstehen.
- Hilft auch das nicht, zieht der Entwickler die Reißleine (B-D38).

---

## E1: Regelkern und Durchstich

**Ziel:** Alle vier Phasen sind verkettet und auf einem soliden Regelkern spielbar. Säule 2 (Nichts geht verloren) und das Festschreiben der Achsen (Säule 3) sind ab hier erlebbar.

**Enthält:**
- **Speziesmodell:**
  - Körper (Bauteile mit Typ und Stufe)
  - drei Achsen mit Festschreib-Status
  - Punktesysteme Werte und Aufstiegspfade, mit Grund- und Neigungspunkten (M5)
  - Modifikatoren mit benannter Quelle
- **Phasenrahmen:**
  - Bedingung prüfen, Hinweis, Aufbruch durch den Spieler
  - Achse festschreiben, Übertrag (Tabelle Phasenübergänge)
  - Aufbruch-Inszenierung: Kamera zieht ca. 3 s zurück (GDD-D26)
  - Aufbruch-Dialog: zeigt, was neu möglich wird; nicht genommene Abzweigungen ausgegraut mit Fragezeichen (#18, #19)
- **Seed:** Karte, Rivalen, Antagonist. Ein garantierter Antagonist im Nachbarsystem (#85).
- **Speicherstände:** Fortsetzen-Stand („Speichern & Beenden“) und automatischer Phasenbeginn-Stand (GDD-D8, GDD-D10).
- **Graue Minimal-Loops je Phase**, nur geometrische Formen:
  - **Phase 1:** schwimmen mit PT1-Werten, fressen, Nachwuchs erzeugen. Editor-Stub: Körperbauplan wählen, ein Bauteil hinzufügen.
  - **Phase 2:** Gruppe folgt, Kommunikationsorgan wählen.
  - **Phase 3:** ein Rivale, ein Aufstieg, Werte-Punkte verteilen, Siedlung erobern.
  - **Phase 4a:** eine Welt und der Antagonist, Basis-Verben (Flotte, Invasion), Auto-Kampf (M9).
- **Roh-Chronik:** textliche Auflistung aller Festschreibungen und Punkte.

**Nicht enthalten:** Feel-Tuning über die PT1-Werte hinaus, echte Grafik, Schwarm und Händlervolk, KI über Minimalverhalten hinaus.

**Abhängigkeiten:** keine. PT3 läuft parallel.

**Spielbares Ergebnis:** Ein Durchlauf von der Zelle bis zur Nachbar-Kontrolle in ≤ 10 min. Die Roh-Chronik listet alle drei festgeschriebenen Achsen.

**High-Level-Stories:**
1. Als Spieler starte ich einen Durchlauf mit Seed und sehe meine Zelle in Phase 1.
2. Erfülle ich eine Phasenbedingung, erhalte ich einen Hinweis und entscheide selbst, wann ich aufbreche.
3. Beim Aufbruch zieht die Kamera zurück. Der Dialog zeigt, was meine Spezies jetzt neu kann, nicht, was sie verliert.
4. Die festgeschriebene Achse und das Übertragbare kommen in der nächsten Phase an.
5. Ich beende jederzeit mit „Speichern & Beenden“ und setze genau dort fort.
6. Verliere ich in Phase 3 oder 4a, startet die Phase ab dem Phasenbeginn-Stand neu.
7. Bei gleichem Seed und gleichen Eingaben liefert der Auto-Kampf dasselbe Ergebnis.
8. Am Ende sehe ich eine Roh-Chronik meiner Festschreibungen und Punkte.

---

## E2: Phase 1 und Kreaturen-Editor

**Ziel:** Phase 1 ist das einzige echt ausgearbeitete Stück des MVP. Das Gefühl „träge und schwimmend“ steht, und die Steuerung wächst mit dem Körper (#100).

**Enthält:**
- **Bewegung** mit der Feel-Tabelle Phase 1 (PT1-Werte) und Strömungszonen ruhig, mittel, stark. Der Start liegt in einer ruhigen Zone (M1).
- **Räuber** mit Aktivierungsradius, begrenzter Verfolgung und lesbaren Signalen statt sichtbarem Radius (GDD-D17).
- **Ressourcen:**
  - Energie, EM als Kapazität, EM-Reste
  - Lebenspunkte
  - Nachwuchs erzeugen, Tod führt zum Nachkommen (M3, #89)
- **Kreaturen-Editor** (M2):
  - 8 Bauteile in 7 Typen × 3 Stufen
  - höchstens 3 Änderungen je Generation
  - Typ koppelt Fähigkeit, Form ist frei (GDD-D6)
  - Freischaltung durch Erlebnisse (#53)
  - Körperbauplan
- **Komplexität** und Aufbruch 1→2 (Schwelle 8), Bonus-Übertrag (höchstens 2).
- **Die Welt wartet nicht:** Räubertempo +5 % je Generation nach Erreichen der Schwelle, höchstens +25 %.
- **Neigung Biologie** durch Beute (M5).
- **Gewässerkarte nach Seed** mit 6 kuratierten Organismen, die im Editor gebaut werden (#16).
- **Editor per MCP steuerbar** (B-D29), damit Agents Organismen und Bauteil-Entwürfe erstellen.
- **Grafik:** 2D-Vektorgrafik mit Kontur für Bauteile und Organismen.

**Nicht enthalten:** Phase-2-Bauteile (siehe E3), weitere Biome (Kälte, Gift), Anzeige für den Selektionsdruck (#54, geparkt).

**Abhängigkeiten:** E1.

**Spielbares Ergebnis:**
- Phase 1 dauert 10–15 min und umfasst 3–4 Generationen.
- Jede Generation, die ein Bewegungsbauteil ändert, ändert mindestens einen Bewegungsparameter um ≥ 10 %.

**High-Level-Stories:**
1. Als Zelle schwimme ich mit Maus oder Tastatur träge durch Strömungen. Gegen starke Strömung entkomme ich dem Räuber nicht.
2. Ein Räuber nimmt mich wahr, erkennbar an seinen Signalen, verfolgt mich und gibt nach den Abbruchregeln auf.
3. Ich fresse Nahrung und Beute, sammle Energie und EM und erzeuge ab Energie 80 Nachwuchs.
4. Im Editor baue ich um, solange die Körperkosten in mein EM passen, höchstens 3 Änderungen. Danach spiele ich den Nachkommen mit veränderter Steuerung.
5. Ich forme Bauteile frei. Größe, Form und Kopien ändern keine Werte.
6. Ein Erlebnis, etwa ein überlebter Räuberkontakt, schaltet ein neues Bauteil frei.
7. Ab Komplexität 8 kann ich an Land aufbrechen. Dabei wird mein Körperbauplan festgeschrieben.
8. Als Entwickler lasse ich einen Agent per MCP einen Organismus im Editor bauen.

---

## E3: Phase 2

**Ziel:** Vom Individuum zur Gruppe. Kommunikation ist die Weiche der Phase.

**Enthält:**
- **Landbewegung** mit der Feel-Tabelle Phase 2. Bein-, Gelenk- und Kommunikationsbauteile kommen als Werte-Einträge mit Platzhaltergrafik in den Editor (M1, M2).
- **2D-Draufsicht**, weiter herausgezoomt (GDD-D16).
- **Gruppe:** folgt, frisst, flieht und kämpft im Folgeradius. Höchstens 10, gegliedert +2.
- **Kommunikationsorgane** akustisch und telepathisch mit ihren Phase-2-Wirkungen: Ruf bzw. geteilte Wahrnehmung (M4).
- **Nest bauen:** Nistplatz-Qualität 1–3, Nachkommen 1 + Sterne (M3).
- **Körperbau-Wirkung** in Phase 2.
- **Neigung Werte:** Militär durch gewonnene Kämpfe, Wirtschaft durch Fütterungen und geteilte Vorräte. Dazu der fütterbare Räuber (G2).
- **Die Welt wartet nicht:** Räuberdichte +10 % je 3 min nach Erreichen der Schwelle.
- **Staunen-Moment:** In ca. 50 % der Seeds ziehen Boote am Küstenrand vorbei. Unerreichbar, nie erklärt (#33, #35, GDD-D26).
- **Aufbruch 2→3:** Gruppengröße 6 (Spieler zählt mit) und ein Kommunikationsorgan. Kommunikation wird festgeschrieben, die Gruppe wird zu Sammlern.
- **Uferregion nach Seed** mit 5 kuratierten Kreaturen.

**Nicht enthalten:** 3D und Schulterkamera, aquatische Lebensweise, weitere Begegnungen mit Weiterentwickelten.

**Abhängigkeiten:** E2 (Editor, Bauteil-System).

**Spielbares Ergebnis:**
- Phase 2 dauert 10–15 min.
- Akustische und telepathische Gruppen unterscheiden sich in mindestens einer Steuerungsaktion: Ruf gegenüber geteilter Sicht.

**High-Level-Stories:**
1. An Land bewege ich mich mit eigenen Landwerten. Beine und Gelenke verbessern das.
2. Meine Nachkommen bleiben als Gruppe bei mir und handeln selbstständig im Folgeradius.
3. Mit dem Stimmorgan rufe ich die Gruppe zusammen und beschleunige ihre Flucht. Mit der Hirndrüse teilt die Gruppe ihre Wahrnehmung.
4. Ich suche einen Nistplatz, und seine Qualität bestimmt, wie viele Nachkommen schlüpfen.
5. Ich füttere einen übermächtigen Räuber, statt zu kämpfen. Das erzeugt Wirtschaft-Neigung.
6. In manchen Durchläufen sehe ich Boote am Horizont, die niemand erklärt.
7. Ab Gruppengröße 6 und mit einem Kommunikationsorgan breche ich zur Zivilisation auf.

---

## E4: Phase 3

**Ziel:** RTS-light. Die Werte entscheiden, wie der Planet übernommen wird. Der Körperbau entscheidet, wie Einheiten entstehen.

**Voraussetzung** (GDD-D29):
- Der Entscheidungspunkt nach PT3 ist passiert.
- PT2 „Punkte-Hybrid“ ist ausgewertet. Seine Erkenntnisse fließen in M5 ein.

**Enthält:**
- **Isometrische Region** 64 × 64 Kacheln mit Gelände und Nebel des Krieges, 3 Stämme mit je einer Siedlung, 6 Fauna-Herden.
- **Ressourcen** Nahrung und Material bzw. Biomasse.
- **Einheiten und Gebäude** aus Vorlagen mit Kosten und Bauzeiten. Der Baukasten ist Platzhalter.
- **Körperbau-Regel:** gegliedert erzeugt Trupps à 3, Wirbeltier bringt Veteranenstufen (GDD-D24).
- **Rivalen-KI** mit Seed-Persönlichkeit und zustandsbasiertem Verhalten. Die Welt wartet nicht: Rivalen bilden aus und steigen bei Einheitenzahl auf.
- **Zeitalter** Stamm → Dorf → Stadt mit Werte-Schwellen 1–5 (M8).
- **Punktevergabe** Werte und Aufstiegspfade nach dem Hybridmodell, kumulativ, als Pfad statt Baum dargestellt (M5, #19).
- **Übernahme:** erobern, Handelsroute bis zum Anschluss, freikaufen (M7).
- **Kommunikation in Phase 3:** Befehlsreichweite bzw. geteilte Sicht (M4).
- **Bioformen-Ökonomie** (M6) und Erfindergeist-Rabatt (GDD-D22).
- **Aufbruch 3→4a:** ≥ 2 von 3 Rivalen, Stadt, Startplatz. Die Werte werden festgeschrieben, das Verb-Set wird zugeordnet (M9). Bei Gleichstand wählt der Spieler. Der Hinweis nennt die Motivation: Seltene Stoffe gibt es nur im All (G11, G12).

**Nicht enthalten:** ganzer Planet als Karte, echter Einheiten- und Gebäude-Baukasten, Diplomatie und Glaube, Handel als Forschung, eigene Siedlungen gründen.

**Abhängigkeiten:** E3, PT3-Entscheidungspunkt, PT2.

**Spielbares Ergebnis:**
- Phase 3 dauert 10–15 min nach der Pacing-Zeitleiste im GDD.
- Ein Militär-Durchlauf übernimmt Rivalen per Eroberung, ein Wirtschaft-Durchlauf per Anschluss oder Freikauf.
- Gegliedert und Wirbeltier unterscheiden sich in der Produktionsregel.

**High-Level-Stories:**
1. Meine Gruppe aus Phase 2 startet als Sammler einer Siedlung. Sie bringen Nahrung und Material.
2. Ich baue Einheiten und Gebäude aus Vorlagen. Als gegliederte Spezies entstehen Trupps, als Wirbeltier steigen meine Einheiten nach Siegen auf.
3. Beim Aufstieg ins nächste Zeitalter verteile ich Grundpunkte. Meine Neigungspunkte aus dem Verhalten sind bereits zugeordnet.
4. Mit Militär-Punkten erobere ich Siedlungen, mit Wirtschaft-Punkten binde ich sie über Handelsrouten oder kaufe sie frei.
5. Mit Bioformen baue ich aus Biomasse. Meine Gebäude wachsen, meine Einheiten heilen.
6. Ein aggressiver Rivale greift an, sobald er mich entdeckt hat und überlegen ist.
7. Beim Aufbruch ins All werden meine Werte festgeschrieben, und ich sehe, welches Verb-Set meine Spezies erhält und warum.

---

## E5: Phase 4a und Verb-Sets

**Ziel:** Die Kernhypothese. Basis, Schwarm und Händlervolk spielen sich in 4a mechanisch verschieden und tragen ihre Machtfantasie.

**Voraussetzung:** Die Erkenntnisse aus PT3 sind eingearbeitet.

**Enthält:**
- **Isometrische Sonnensystem-Karte** (5 Körper) plus Nachbarsystem (3 Körper), Reisezeiten 30–60 s bzw. 120 s.
- **Ressourcen** je Verb-Set höchstens 3, Übertrag aus Phase 3, Start-Biomasse für den Schwarm.
- **Basis-Verb-Set vollständig:** Sonde, Außenposten, 3 Bezirke, Kriegsschiffe, Invasion.
- **Schwarm:**
  - Späher-Spore, Brutschiff
  - lineares Fressen (25 %/min, Heimatwelt 20 %/min)
  - stark am Ziel, verwundbar unterwegs
  - Biologie-Verstärker
- **Händlervolk:**
  - Handelskundschafter, Handelsposten
  - Abhängigkeit +8/min je Posten, Blockade ×1,5, Anschluss
  - Söldner
  - Handel liefert dem Ziel Material (G18)
  - gegen einen Schwarm-Antagonisten nur Söldner
- **Militär-Boni** für Basis.
- **Körperbau-Regel für Schiffe** (Schwarm à 3 bzw. Veteranen). Kommunikation: Befehlsverzögerung bzw. geteilte Sicht.
- **Antagonist-KI** mit Verb-Set per Seed und zustandsbasiertem Verhalten. Seine Startstärke skaliert mit der Verweildauer in Phase 3.
- **MVP-Sieg:** Kontrolle über die Heimatwelt des Antagonisten. Niederlage: Heimatwelt verloren.

**Nicht enthalten:** Phase 4b, Überlichtantrieb, Gouverneure, Maschinenvolk, Glaubensvolk, Kreuzungen, Raumkampf-Szene (#83), manuelle Invasion aus der Satellitenperspektive (#96).

**Abhängigkeiten:** E4. Der Auto-Kampf kommt aus E1.

**Spielbares Ergebnis:**
- Phase 4a dauert 10–15 min.
- Die drei Verb-Sets teilen höchstens die Verben Erkunden und Flotte verlegen. Beanspruchen, Bebauen und Gegner bezwingen unterscheiden sich.

**High-Level-Stories:**
1. Als Basis-Spezies erkunde ich mit Sonden, gründe Außenposten, bebaue Welten mit Bezirken und nehme Welten per Invasion ein.
2. Als Schwarm baue ich nichts. Brutschiffe fressen Welten leer, sind unterwegs verwundbar und am Ziel übermächtig („Ich bin der Hunger“).
3. Als Händlervolk binde ich Welten über Handelsposten, miete Söldner und schwäche den Gegner mit Blockaden („Alle sind abhängig von mir“).
4. Mein Handel stärkt den Antagonisten, und er kann mich mit Schiffen aus meinen Lieferungen angreifen.
5. Der Antagonist spielt eines der drei Verb-Sets nach denselben Regeln. Er ist stärker, wenn ich in Phase 3 lange verweilt habe.
6. Kontrolliere ich die Heimatwelt des Antagonisten, endet der MVP-Durchlauf mit dem Sieg.

---

## E6: Chronik, Testfassung, Messung

**Ziel:** Die MVP-Hypothese mit 2–3 externen Spielern prüfen (B-D43).

**Enthält:**
- **Chronik vollständig:**
  - je Phase Körper, festgeschriebene Achse, Neigungen, Punkte, Verb-Set-Begründung
  - die Modifikatoren aus „Die Welt wartet nicht“
  - die Zeile „Andere Weichen“ (#19)
- **Modifikator-Tooltips** in allen Phasen, mit Quelle. „Die Welt wartet nicht“ ist ausgenommen (B-D23).
- **Ton im UI:** Palette und Textstil je Phase, leicht und mit jeder Phase ernster (B-D45).
- **Performance-Messung** gegen die Ziele aus *Technical Specifications*.
- **Testfassung als Link** mit kurzem Einstieg je Phase (nur das Neue).
- **Testleitfaden:**
  - 2 Durchläufe je Tester, mit dem Ziel Schwarm und Händlervolk
  - Interviewfragen zu den Gameplay Metrics (Verb-Unterschied, Rückführung, Chronik, Neugier, Stolz, Spaß)
  - Zeitmessung je Phase
- **Auswertung** gegen Erfolgs- und Abbruchkriterium, mit drei möglichen Ergebnissen:
  - weiter mit dem nächsten Schnitt
  - Achsenmodell überarbeiten (die Frage „Ist die Vollversion für eine Person machbar?“ wird beantwortet)
  - Reißleine

  Die Entscheidung wird im Decision Log festgehalten.

**Nicht enthalten:** Telemetrie-Backend, Polish, Balancing, Audio.

**Abhängigkeiten:** E5.

**Spielbares Ergebnis:** Eine Testfassung, Ergebnisse von 2–3 Testern und eine dokumentierte Entscheidung.

**High-Level-Stories:**
1. Nach dem Sieg sehe ich die Chronik meiner Spezies und welche Entscheidungen zu meinem Verb-Set geführt haben.
2. Die Chronik zeigt mir, was eine andere Weiche ergeben hätte, und erst jetzt, wie sehr die Welt nicht gewartet hat.
3. Jeder Tooltip nennt die Quelle eines Modifikators.
4. Als Entwickler lasse ich 2–3 Tester je 2 Durchläufe spielen und werte sie gegen die Metriken aus.

---

## Abdeckung der Mechaniken

| Mechanik / System | Epic |
|---|---|
| M1 Bewegung | E1 (Basis), E2 (Phase 1), E3 (Phase 2) |
| M2 Kreaturen-Editor | E1 (Stub), E2, E3 (Phase-2-Bauteile) |
| M3 Ressourcen und Fortpflanzung | E1, E2, E3 |
| M4 Gruppe und Kommunikation | E3, E4 (Phase 3), E5 (4a) |
| M5 Punktesysteme | E1 (Modell), E2–E4 (Quellen) |
| M6 Bioformen | E4, E5 |
| M7 Übernahme Phase 3 | E1 (minimal), E4 |
| M8 Zeitalter | E1 (minimal), E4 |
| M9 Verb-Sets und Auto-Kampf | E1 (Basis, Auto-Kampf), E5 |
| Körperbau-Regeln (Trupp / Veteran) | E3 (Phase 2), E4, E5 |
| Phasenübergänge, Inszenierung, Seed, Speicherstände | E1 |
| Rivalen- und Antagonist-KI | E1 (minimal), E4, E5 |
| Die Welt wartet nicht | E2, E3, E4, E5 |
| Staunen-Moment | E3 |
| Chronik, Pfad statt Baum | E1 (roh), E4 (Punktevergabe), E6 |
| Editor per MCP | E2 |
