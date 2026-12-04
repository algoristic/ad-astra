---
title: "Ad Astra – Game Design Document"
game_type: "strategy"
game_type_note: "Strategie-Hybrid: Evolution (Phase 1–2) → RTS-light (Phase 3) → 4X-light (Phase 4a/4b), plus Systemabschnitt (simulation) und Bewegungs-Feel-Tabelle"
platforms: ["Browser (Desktop, Maus + Tastatur)"]
status: final
created: 2026-12-03
updated: 2026-12-04
sources:
  - _bmad-output/game-brief-ad-astra/game-brief-ad-astra.md (final, 2026-12-03)
  - _bmad-output/game-brief-ad-astra/addendum.md
  - _bmad-output/game-brief-ad-astra/.decision-log.md (D1–D52)
  - _bmad-output/game-brainstorm-ad-astra-2026-11-30/
  - _bmad-output/game-brainstorm-ad-astra-2026-12-01/
  - _bmad-output/prototypes/p1-schwimmgefuehl.md (= PT1)
---

# Ad Astra – Game Design Document

**Game Type:** Strategie-Hybrid: Evolution (Phase 1–2) → RTS-light (Phase 3) → 4X-light (Phase 4a/4b)
**Target Platform(s):** Browser (Desktop, Maus + Tastatur). Nativer Build nur, wenn ein Prototyp den Bedarf nachweist (B-D5).

> **Lesehilfe.**
> - **Begriffe (verbindlich):** Körperbau (alt: Typus), Kommunikation (alt: Kooperationsform), Werte (alt: Ausrichtung). Phase statt Stufe. „Einheit“ bezeichnet nur Truppen.
> - **Verweise:** `#nn`/`Gnn` = Brainstorming-Ideen, `B-Dnn` = Decision Log des Briefs, `GDD-Dnn` = `decision-log.md` dieses GDD. Phasen heißen Phase 1, 2, 3, 4a, 4b. Wegwerf-Prototypen heißen PT1–PT3.
> - **Zahlen:** Zahlen mit dem Vermerk *Startwert* sind Vorschläge für das Tuning (GDD-D20, GDD-D28). Zahlen ohne Vermerk stammen aus Prototypen oder Entscheidungen.
> - **Maße:**
>   - E = Längeneinheit, 1 E = 1 Pixel bei 100 % Zoom in Phase 1.
>   - Tempo in Phase 3: 1,0 = 1 Kachel/s.
>   - Ressourcenmengen haben keine Einheit.
> - **Geltungsbereich:** Der GDD beschreibt die Vollversion und markiert den MVP-Schnitt (Phase 1–4a) ausdrücklich mit **MVP**.

---

## Executive Summary

### Core Concept

**Ich erschaffe eine Spezies und führe sie von der ersten Zelle bis zur Kontrolle über die Galaxis.**

*Pitch:* „Spore, so wie es sein sollte“: ein Evolutionsspiel, dessen Maßstab spürbar wächst und in dem sich jeder Pfad wirklich anders spielt.

Ad Astra ist ein Evolutions- und Aufbauspiel für den Browser über vier Phasen. Der Maßstab wächst mit jeder Phase und springt nie zurück:

| Phase | Maßstab |
|---|---|
| 1 | Zelle |
| 2 | Kreatur und Gruppe |
| 3 | Zivilisation auf dem ganzen Planeten |
| 4a | Sonnensystem |
| 4b | Galaxis |

Mit dem Maßstab wechselt das Genre:
- Phase 1–2: Evolution mit direkter Steuerung
- Phase 3: RTS-light
- Phase 4a/4b: 4X-light

Was der Spieler baut und entscheidet, trägt in die nächste Phase. An jedem Phasenübergang wird eine Achse der Spezies festgeschrieben: Körperbau, Kommunikation, Werte. Ein Durchlauf mit anderen Entscheidungen spielt sich mechanisch anders, nicht nur optisch.

Der Arbeitstitel geht auf „per aspera ad astra“ zurück, durch Mühsal zu den Sternen. Er ist bewusst vorläufig (GDD-D18).

### Das Gefühl, das bleibt

1. **Neugier auf den nächsten Durchlauf** (Hauptgefühl, B-D17).
   - Die Frage dahinter: „Was wäre passiert, wenn ich anders entschieden hätte?“
   - Jeder Durchlauf fühlt sich mechanisch anders an.
   - Pfade, Kreuzungen und Begegnungen mit sehr unterschiedlichen fremden Spezies erzeugen so viele Situationen, dass selbst beim Entwickeln Überraschungen entstehen.
2. **Stolz auf die eigene Schöpfung.**
   - Jeder Spieler findet mit der Zeit seinen eigenen Weg unter vielen Möglichkeiten.
   - Am Ende steht der Blick darauf, was aus der eigenen Spezies geworden ist.
   - Das Wachstum fühlt sich verdient an, weil jeder Schritt eine eigene Entscheidung war.

Beide Gefühle sind messbar (siehe *Success Metrics*).

### Target Audience

**Primär:** Spieler, die gern mit Baukästen experimentieren, auf zwei Ebenen:
1. **Gegenständlich:** Sie bauen Körper, später Einheiten, Gebäude und Fahrzeuge.
2. **Gesellschaftlich:** Sie formen die Spezies über Körperbau, Kommunikation und Werte.

Sie wollen ihre Fantasie ausleben und die Folgen ihrer Schöpfung sehen. Viele kennen Spore: vom Anfang begeistert, vom Ende enttäuscht. Sie spielen mehrere Durchläufe.

**Nicht Zielgruppe:**
- Spieler, die eine realistische Simulation suchen (Thrive)
- Spieler, die die Tiefe echter Strategiespiele suchen (Age of Empires, Stellaris)

**Signale für Nachfrage:**
- Spore hat 18 Jahre nach Release rund 1.000 gleichzeitige Spieler auf Steam.
- Es gibt zahlreiche Hobbyprojekte als Spore-Nachfolger.
- Freiwillige arbeiten seit Jahren an Thrive.

**Erfahrung:** Die Spieler kennen Maus-Tastatur-Steuerung und Grundmuster von RTS und 4X. Der Einstieg je Phase erklärt nur das Neue. Kombinationen zu entdecken bleibt dem Spieler überlassen (#78).

### Unique Selling Points (USPs)

1. **Mechanisch verschiedene Pfade** (Säule 1). Zwei Spezies unterscheiden sich darin, was der Spieler tut, nicht darin, wie es aussieht. Spore hat das nicht eingelöst (siehe *Background*).
2. **Verkettung über alle Phasen** (Säule 2). Entscheidungen aus Phase 1 wirken in Phase 4. Entwickelt wird in vertikalen Schnitten durch alle Phasen statt Phase für Phase.
3. **Im Browser spielbar und Open Source.** Keine Installation, jeder Prototyp ist ein Link.

Ad Astra hat keinen technischen Vorsprung, den andere nicht kopieren könnten. Der Unterschied liegt im Designfokus und in der Ausführung. Die Entwicklung mit Agents ist eine Wette auf schnellere Produktion, für Spieler aber kein Unterscheidungsmerkmal.

---

## Goals and Context

### Project Goals

1. **Nicht scheitern** (B-D2). Das Projekt läuft nebenberuflich, ohne Zeitplan. Jeder Schritt endet in etwas Spielbarem.
2. **MVP-Hypothese beweisen.** Zwei Durchläufe mit unterschiedlichen Entscheidungen fühlen sich in Phase 4a mechanisch verschieden an. Der Spieler kann den Unterschied auf seine frühen Entscheidungen zurückführen.
3. **Vertikale Schnitte.** Der MVP ist der erste bleibende Schnitt durch Phase 1–4a. Weitere Schnitte folgen in kleinen Inkrementen. Wegwerf-Prototypen beantworten einzelne Fragen. Ihr Code fließt nicht ins Hauptspiel, sondern wird im Repository `ad-astra-prototypes` archiviert (B-D40, GDD-D32).
4. **Nichts auf Vorrat.** Kein System entsteht für „vielleicht irgendwann“. Abkürzungen sind erlaubt, solange sie keine technischen Schulden erzeugen, die sich nicht beseitigen lassen (B-D3, B-D39).
5. **Regelkern solide, Darstellung austauschbar** (B-D42). Die Darstellung darf von 2D über isometrisch zu 3D ersetzt werden, ohne die Regeln anzufassen.

### Background and Rationale

**Spore (2008)** versprach den Weg von der Zelle ins All und hielt das Versprechen nicht ein:
- Der Maßstab springt zurück: Nach der Zivilisation steuert der Spieler wieder ein einzelnes Raumschiff.
- Die drei Pfade spielen sich gleich: „Militär erobert, Glaube bekehrt, Wirtschaft kauft auf, gespielt wird alles gleich.“
- Die späten Phasen sind flach („extended tutorials“, Weltraumphase „shallow and repetitive“).
- An Übergängen stagniert das Spiel.
- Soren Johnson beschreibt das Problem als „five games at once“.

**Markt (Stand Dez. 2026):** Kein veröffentlichtes Spiel deckt alle Phasen ab. EA plant keinen Nachfolger.

| Titel | Ansatz | Stand |
|---|---|---|
| Thrive | Open Source, wissenschaftlicher Realismus, neun Stufen | Nach 16 Jahren ist die erste Stufe (Mikrobe) fertig |
| Elysian Eclipse | Spore-Nachfolger mit sieben Phasen | Seit ca. 2022 nur die Zellphase |
| The Universim | Gottsimulation Steinzeit bis Raumfahrt, ohne Evolution | Ca. 28 h Spielzeit, Kritik am Spätspiel |
| Species: ALRE, Ecosystem | Evolutionssimulation ohne Spielerkreatur bzw. ohne Zivilisation | Nische (ca. 0,5–1k Reviews) |
| Cell to Singularity | Idle-Spiel | Größter Titel der Nische (1–2 Mio. Besitzer) |
| Spore | Referenz | Ca. 62k positive Reviews. Spielzeit im Schnitt ca. 16 h, Median 5,5 h. |

**Fazit des Markts:** Projekte, die überleben, liefern eine Phase vollständig aus und erweitern dann. Ad Astra geht bewusst anders vor und baut vertikale Schnitte durch alle Phasen. Der Grund: Das Versprechen des Spiels ist die Verkettung, und die lässt sich nur über alle Phasen prüfen. Das Risiko, dass das zu groß wird, fängt das Abbruchkriterium des MVP auf. Fast alle Wettbewerber setzen auf PC und Steam, Ad Astra auf den Browser.

**Vorbilder:**

| Vorbild | Übernommen | Bewusst nicht übernommen |
|---|---|---|
| Spore | Weg von der Zelle ins All, Editor-Prinzip „Nachwuchs gestalten“ (#48), Begeisterung der ersten Phasen | Rückschritt im Maßstab. Gleich gespielte Pfade. Kopplung „Teil X = Wert Y“ (#14). Flache Spätphasen. Stagnierende Übergänge. Verspielter Look (#102). |
| Age of Empires, Empire Earth | Gefühl von Phase 3 (Basis, Armeen, Stadtmauern), Zoom (#93) | Tiefe der Mechanik, Mikromanagement. „Man muss nicht mithalten.“ |
| Stellaris | Vorbild für Phase 4b: Aufstiegspfade, Gouverneure, Sektoren | Komplexität einer Grand Strategy |
| Elite Dangerous | Galaxiekarte (#97, #106) | — |
| Borderlands | Cel-Shading mit Konturen (#103) | Hohe Sättigung |
| Tyraniden, Zerg, Starship-Troopers-Bugs | nur Recherche für den Schwarm | deren Identität. Ad Astra sucht eine eigene Lösung. |

**Folgerungen:**
- Tiefe entsteht aus der Verkettung von Entscheidungen, nicht aus der Komplexität einzelner Systeme (B-D10).
- Phasenübergänge sind Höhepunkte, keine Stillstände.

---

## Core Gameplay

### Game Pillars

Rangfolge: Kollidieren zwei Säulen, gewinnt die höhere. Das gilt auch für die Priorisierung im Backlog (B-D27).

1. **Anders heißt mechanisch anders.** Zwei Pfade unterscheiden sich darin, was der Spieler *tut*. Die Vielfalt entsteht aus dem Zusammenspiel weniger Regeln, nicht aus handgebauten Kombinationen (systemische Vielfalt B, B-D18). Das gilt auch für Mechaniken und Siegbedingungen.
   *Steuert:* Jede Achsen-Ausprägung hat mindestens eine Wirkung auf Verben oder Regeln, nicht nur auf Zahlen. Ein Beispiel ist der Körperbau mit Trupps bzw. Veteranen (GDD-D24). Handgebaut sind nur die Kernstücke, also die Verb-Sets (B-D34).
2. **Nichts geht verloren.** Jede Phase baut auf der vorigen auf. Was der Spieler erschaffen, gesammelt und entschieden hat, nimmt er in die nächste Phase mit.
   *Steuert:* Jeder Phasenübergang definiert, was übertragen wird (siehe Phasenübergänge). Kein Übergang setzt Fortschritt auf null.
3. **Erspielte Weichen.** Was der Spieler tut und entscheidet, verengt seinen Weg. Weil sich der Weg jedes Mal anders verengt, unterscheiden sich die Durchläufe.
   *Steuert:*
   - Verhalten erzeugt Neigungspunkte (GDD-D7).
   - Die Umwelt bestimmt das Angebot im Editor (#53).
   - An jedem Übergang wird eine Achse endgültig festgeschrieben.
   - **Festschreiben wird als Gewinn erlebt, nicht als Verlust** (#18). Das Spiel zeigt beim Aufbruch, was neu möglich wird („Deine Spezies spricht jetzt telepathisch: geteilte Sicht aller Einheiten“). Nicht genommene Abzweigungen bleiben als ausgegraute Fragezeichen sichtbar (#19, Pfad statt Baum).
4. **Was du baust, zählt.** Ein Baukasten für Körper, Einheiten, Gebäude und Fahrzeuge. Er ist ein Spielzeug mit Konsequenzen: Was gebaut wird, bestimmt, was die Spezies kann. Ein Katalog kuratierter Vorlagen hilft allen, die nicht alles selbst gestalten wollen.
   *Steuert:* Der Bauteil-Typ bestimmt die Fähigkeit, die Form bleibt frei (GDD-D6). Freie Form kostet nichts, bringt nichts und verbietet nichts (#14, #49).

**Leitprinzipien**
- **Die Tiefe wächst mit dem Maßstab.** Jede Phase bringt etwas mehr Mechanik, nie zu viel auf einmal (#64).
- **Kein Moment läuft in jedem Durchlauf gleich ab.** Druck und Erzählung entstehen aus der Simulation, nie aus einem Skript. Zeitpunkte von Angriffen, Expansion und Aufstiegen der KI hängen an Simulationszuständen, nie an festen Minuten (B-D24, B-D28).
- **Spielspaß vor Realismus** (B-D8, #49).
- **Beschränkung als Motor:** Aus der Verengung entstehen die Geschichten der Durchläufe (#21).

### Core Gameplay Loop

**Der Kreislauf aller Phasen:** Erkunden → Sammeln → Gestalten → Bestehen → Wachsen.

Es ist derselbe Kreislauf in anderem Maßstab. Die Phasen-Loops stammen aus dem Addendum und sind hier in den neuen Begriffen zugeordnet:

| Schritt | Phase 1 (Zelle) | Phase 2 (Kreatur + Gruppe) | Phase 3 (Zivilisation) | Phase 4a (Sonnensystem) | Säule und Mechanik |
|---|---|---|---|---|---|
| Erkunden | Umgebung erkunden. Zonen schalten Bauteile frei (M2). | Umgebung erkunden, Nistplätze suchen (M3) | Umgebung erkunden, Nebel des Krieges | Umgebung erkunden (Sonden, M9) | 3: Was man findet, bestimmt das Angebot. |
| Sammeln | Ressourcen sammeln (M3) | Ressourcen sammeln (M3) | Ressourcen sammeln | Umgebung beanspruchen und kolonisieren, Ressourcen sammeln | 2: Gesammeltes wird übertragen. |
| Gestalten | Nachwuchs gestalten (M2) | Nest bauen, Nachwuchs gestalten (M2, M3) | Ressourcen ausgeben, (optional) Einheiten und Gebäude gestalten | Ressourcen ausgeben (Bezirke, Flotten) | 4 |
| Bestehen | Vor Räubern fliehen (M1) | Vor Räubern fliehen, Selektionsdruck (M1, M4) | Gegner überwinden (Rivalen-Stämme, M7) | Interaktion mit dem Gegner (Antagonist, M9) | 1: Wie man besteht, hängt an den Achsen. |
| Wachsen | Nachwuchs erzeugen, schlüpft (M3) | Gruppe vergrößern, Nachwuchs erzeugen (M3, M4) | Aufstieg ins nächste Zeitalter (M8) | Kontrolle über den Nachbarn | 2, 3 |

**Selektionsdruck in Phase 2** durchzieht alle Schritte von Erkunden bis Nest bauen:
- Nahrungsdichte bestimmt, wo gesammelt wird.
- Räuber bedrohen beim Erkunden und Sammeln.
- Katastrophen und Nahrung bestimmen die Nistplatz-Qualität.

**Warum der Spieler den Loop zum hundertsten Mal spielt:**
- *Innerhalb eines Durchlaufs:* Jede Wiederholung verändert die Spezies, und mit ihr spielt sich der Loop anders. In Phase 1 ändert der Editor direkt die Steuerung (#100). Ab Phase 3 ändern Werte und Körperbau die verfügbaren Verben.
- *Über Durchläufe:* Andere Weichen führen zu anderen Verb-Sets. Seed-Karten, Rivalen-Persönlichkeiten und Antagonisten mit wechselnden Verb-Sets erzeugen jedes Mal andere Gegenüber. Der Wiederspielwert entsteht aus Achsen, Aufstiegspfaden und Begegnungen.

**Phase 4b (Vollversion):**
- Der Loop von 4a wird um den Schritt „Mikro- und Makromanagement“ ergänzt.
- Der Spieler kann Gouverneure und Verwalter für Planeten und Sektoren bestellen, die nach einer von ihm festgelegten Strategie verwalten. Mikromanagement bleibt wahlfrei.
- Der Überlichtantrieb öffnet die Galaxis.

### Phasenübergänge

**Regeln für alle Übergänge** (B-D22, B-D23):
- Erfüllt der Spieler die Bedingung, kann er aufbrechen. Das Spiel weist darauf hin.
- Den Zeitpunkt bestimmt der Spieler.
- Wer bleibt, verbessert seine Startbedingungen, gedeckelt.
- **Die Welt wartet nicht:** Andere Spezies entwickeln sich weiter. Das Spiel erklärt diese Regel nicht. Ihre Modifikatoren erscheinen erst in der Chronik (B-D23).
- Die Aufbrüche 1→2, 2→3 und 3→4a schreiben je eine Achse endgültig fest. 4a→4b schaltet den Überlichtantrieb frei.
- **Aufbruch-Inszenierung** (GDD-D26): Die Kamera zieht ca. 3 s sichtbar zurück, dann erscheint die neue Ansicht. Der Maßstabssprung wird so spürbar (#1, #91, #98).

| Übergang | Bedingung (*Startwerte*) | Festgeschrieben | Übertragen (Säule 2) |
|---|---|---|---|
| 1 → 2 | Komplexität ≥ 8 (MVP) bzw. ≥ 14 (Voll). Komplexität = Summe der Stufen je Bauteil-Typ. | Körperbau (gegliedert / Wirbeltier) | Körper mit allen Bauteilen. Je 2 Komplexität über der Schwelle wird zu 1 Bonus-Bauteilstufe in Phase 2, höchstens 2. |
| 2 → 3 | Gruppengröße ≥ 6 (MVP) bzw. ≥ 12 (Voll), der Spieler zählt mit, dazu ein Kommunikationsorgan im Körper | Kommunikation (akustisch / telepathisch) | Jedes Gruppenmitglied wird zu 1 Sammler. Neigungspunkte der Phase 2 werden zu Startpunkten für die Werte. |
| 3 → 4a | ≥ 2 von 3 Rivalen übernommen (MVP), Zeitalter „Stadt“, Startplatz gebaut | Werte (Militär / Wirtschaft). Sie bestimmen zusammen mit Aufstiegspfad und Kommunikation das Verb-Set (M9). | 50 % der Vorräte: Nahrung → Energie 1:1, Material → Material, Biomasse → Biomasse |
| 4a → 4b | Kontrolle über den lokalen Nachbarn | — (Überlichtantrieb) | — (MVP endet hier) |

**MVP-Hinweise:**
- 1→2 führt immer an Land (GDD-D9).
- Beim Aufbruch 2→3 wechselt die Darstellung von der 2D-Draufsicht zur Isometrie.
- Nach der Kontrolle über den Nachbarn folgen MVP-Sieg und Chronik (GDD-D12).

**Motivation für 3→4a:** Seltene Stoffe gibt es nur im All (G12). Sind die Rivalen übernommen, gibt es auf dem Planeten nichts mehr zu gewinnen. Der Druck kommt aus dem eigenen Erfolg (G11). Das Spiel zeigt das im Aufbruch-Hinweis.

### Win/Loss Conditions

**Sieg (Vollversion):** Kontrolle über die Galaxis in Phase 4b. Was Kontrolle heißt, hängt am Verb-Set, das aus Werten, Aufstiegspfad und Kommunikation folgt:
- Besitz
- Unverzichtbarkeit (G16)
- Verschlingen

Die Siegbedingungen entstehen aus den Systemregeln (Säule 1). Die Ausarbeitung folgt nach dem MVP.

**Sieg im MVP:** Kontrolle über den lokalen Nachbarn in 4a, also die Heimatwelt des Antagonisten. Je nach Verb-Set ist die Welt:
- per Invasion eingenommen (Basis)
- leergefressen (Schwarm)
- angeschlossen oder per Söldner eingenommen (Händlervolk)

Danach folgt die **Chronik** (GDD-D12). Sie zeigt je Phase:
- Körper
- festgeschriebene Achse
- Neigungen
- Werte-Verteilung
- Aufstiegspfad
- die Faktoren, die das Verb-Set bestimmt haben
- jetzt auch die Modifikatoren aus „Die Welt wartet nicht“

Dazu kommt die Zeile „Andere Weichen“: Welches Verb-Set hätte eine andere Entscheidung ergeben (#19)?

**Niederlage** (GDD-D8, *Startwerte*):
- **Phase 1:** Stirbt die Zelle, spielt man als Nachkomme weiter (#89).
  - Er hat den Körper der aktuellen Generation und startet mit Energie 40.
  - 50 % des seit dem letzten Editor gesammelten EM gehen verloren.
  - Neigungen bleiben.
  - Die Niederlage gehört zum Spielfluss und ist nicht dramatisch (#90).
- **Phase 2:** Der Spieler übernimmt ein Gruppenmitglied. Ohne Gruppe spielt er einen Nachkommen wie in Phase 1.
- **Phase 3/4a:** Verliert der Spieler die Heimatsiedlung (Phase 3) bzw. die Heimatwelt (4a), ist die Phase verloren. Neustart ab dem automatischen Speicherstand zu Phasenbeginn.
- **Hard Mode** (Aussterben endgültig, #88) kommt nach dem MVP.

**Speichern:** „Speichern & Beenden“ ist jederzeit möglich. Es erzeugt einen einzigen Fortsetzen-Stand und ist getrennt vom Phasenbeginn-Stand (GDD-D10). Manuelles Laden beliebiger Stände gibt es nicht.

---

## Game Mechanics

### Primary Mechanics

#### M1 Bewegung (Phase 1 und 2): Säule 4, Schritt Bestehen

Die Steuerung wächst mit dem Körper (#100): Bauteile verändern die Bewegungsparameter direkt. Die Feel-Tabelle steht im Abschnitt *Bewegungsgefühl*. Jede Generation, die ein Bewegungsbauteil auf- oder abbaut, ändert mindestens einen Bewegungsparameter um ≥ 10 %.

#### M2 Kreaturen-Editor „Nachwuchs gestalten“: Säule 4 und 3, Schritt Gestalten

- **Öffnen:** Der Editor öffnet sich nur bei „Nachwuchs erzeugen“. Jede Generation fühlt sich wie ein Level-up an (#52). Es gibt keine zufälligen Mutationen, die Kontrolle bleibt beim Spieler.
- **Erbmaterial (EM) ist die Kapazität des Körpers** (#50, #56). Es ersetzt einen Stoffwechsel und verhindert „alles maximieren“.
  - Die Summe der Bauteilkosten darf den EM-Bestand nicht übersteigen.
  - Bauen verbraucht kein EM.
  - Mehr gesammeltes EM erlaubt einen komplexeren Körper.
- **Kosten** (*Startwerte*):
  - Start-EM: 10.
  - Kumulierte Kosten je Bauteil-Typ:

    | Stufe | Kosten |
    |---|---|
    | 1 | 3 |
    | 2 | 9 |
    | 3 | 18 |

- **Umbau je Generation:** höchstens 3 Änderungen (*Startwert*). Eine Änderung ist ein neuer Typ, eine Stufe hinzu oder weg, oder ein Mundtausch. So bleibt der Umbau „bis zu einem gewissen Grad“ (#52).
- **Bauteil-Typ koppelt Fähigkeit, Form ist frei** (GDD-D6).
  - Größe, Form, Farbe und Position verändern keine Werte.
  - Mehrere Bauteile desselben Typs sind erlaubt, aber rein optisch. Je Typ zählt eine Stufe, kosten tut er einmal.
- **Komplexität** = Summe der Stufen je Typ.
- **Die Umwelt schlägt vor, der Spieler entscheidet** (#53). Basis-Bauteile sind immer verfügbar. Weitere werden durch Erlebnisse freigeschaltet (siehe Bauteil-Tabelle).
- **Körperbauplan:** gegliedert (Segmente) oder Wirbeltier (Achsenskelett). Er ist in Phase 1 umbaubar und wird beim Aufbruch 1→2 festgeschrieben.
- **Phase 2** nutzt denselben Editor mit Bein-, Gelenk- und Kommunikationsbauteilen. Im MVP sind sie Werte-Einträge mit Platzhaltergrafik. Nur die Bauteile der Phase 1 sind ausgearbeitete Grafik (B-D39).

**Bauteil-Tabelle Phase 1:** 8 Bauteile in 7 Typen (*Startwerte*, Wirkung je Stufe).

| Typ | Freischaltung | Wirkung je Stufe | Nachteil |
|---|---|---|---|
| Geißel | Basis | Schub +15 % | — |
| Flosse | Basis | Drehträgheit −0,10 (min. 0,30) | — |
| Mund: Filter | Basis | Nahrungsaufnahme im Vorbeischwimmen, Radius +10 E | Kann keine Beute fressen |
| Mund: Beißer | erste Beute berührt | Beute fressen möglich, Biss 1 Schaden | Kein Filtern |
| Stromlinie | 60 s kumuliert in starker Strömung | Höchstgeschwindigkeit +10 % | — |
| Stachel | erster Räuberkontakt überlebt | Räuber bricht Angriff ab: 30 / 50 / 70 % | Schub −5 % |
| Panzer | erster Räuberkontakt überlebt | +1 Lebenspunkt | Schub −5 % |
| Auge | 60 s kumuliert im Dunkelbereich | Wahrnehmung +25 %: Räubersignale früher, Nahrung weiter sichtbar | Energieverbrauch +5 % |

- Mund: Filter und Mund: Beißer sind ein Typ „Mund“ und schließen sich aus.
- Die Startzelle hat Geißel 1 und Mund: Filter 1. Das ist Komplexität 2 und 6 EM, bei einem Bestand von 10 EM.

**Plausibilität im MVP:**
- Ein Körper mit Komplexität 8 kostet ca. 30 EM, z. B. Geißel 2, Flosse 2, Mund 1, Auge 1, Panzer 1, Stromlinie 1.
- Bei ca. 12 EM je 3-min-Generation ist er nach ca. 2 Generationen bezahlbar.
- Mit 3 Änderungen je Editor ist er nach 2–3 Editor-Sitzungen gebaut.
- Phase 1 dauert damit ca. 3–4 Generationen (10–15 min).

#### M3 Ressourcen und Fortpflanzung (Phase 1 und 2): Säule 2, Schritt Sammeln und Wachsen

**Phase 1** (*Startwerte*):
- **Energie** 0–100.
  - Nahrungspartikel: +5
  - Beute: +20 Energie und +3 EM
  - EM-Rest (treibend): +2 EM. Im Umkreis von 500 E erscheint durchschnittlich 1 EM-Rest je 30 s.
- **Verbrauch:**
  - Grundumsatz 1 Energie je 10 s
  - Schub zusätzlich 0,5 Energie/s
  - Bei Energie 0 verliert die Zelle 1 Lebenspunkt je 10 s.
- **Lebenspunkte:** Start 3. Ein Räuberbiss kostet 1. Bei Energie > 50 regeneriert die Zelle 1 LP je 20 s.
- **Nachwuchs erzeugen:** ab Energie ≥ 80, kostet 60 Energie. Öffnet den Editor. Der Spieler spielt danach den Nachkommen mit Energie 40.
- **Generationsdauer:** Ziel 3 min im MVP, 4–5 min in der Vollversion.

**Phase 2** (*Startwerte*):
- Nahrung kommt von Pflanzen, Aas und Beute.
- EM kommt aus fremden Kreaturen (+5) und EM-Resten (+2). Die Energiewerte entsprechen Phase 1.
- **Nest bauen:** Das Nest kostet 30 Energie und ist Voraussetzung für Nachwuchs.
- **Nistplatz-Qualität** 1–3 Sterne. Sie bewertet:
  - Nahrung im Umkreis von 300 E
  - Räuberdichte
  - Katastrophenrisiko (Flut, Hitze)
- **Nachwuchs erzeugen:** ab Energie ≥ 80, kostet 60 Energie. Ergibt 1 + Sterne Nachkommen, also 2–4.
  - Der Spieler spielt einen davon, die anderen werden Gruppenmitglieder.
  - Die Gruppe wächst je Fortpflanzung um 1–3.
  - Von Gruppengröße 1 (nur der Spieler) auf 6 sind das 2–5 Fortpflanzungen.
- **Gruppengröße:** höchstens 10, gegliedert +2.

#### M4 Gruppe und Kommunikation: Säule 1 und 3, Schritt Wachsen

- **Gruppe:** Lebewesen, die dem Spieler folgen. Sie fressen, fliehen und kämpfen selbstständig im Folgeradius.
- **Kommunikationsorgan:** Das Organ ist ein exklusiver Slot im Editor, die Wahl wird beim Aufbruch 2→3 festgeschrieben.

| Ausprägung | Organ | Phase 2 | Phase 3 | Phase 4a |
|---|---|---|---|---|
| Akustisch | Stimmorgan (Mund-Erweiterung) | Folgeradius 150 E. Ruf (Taste Q): ganze Gruppe 3 s lang +20 % Tempo, sammelt sich. | Einheiten −15 % Kosten. Befehle reichen 12 Kacheln um Siedlung oder Späher, außerhalb nur Verteidigung. | Flotten −10 % Kosten. Befehle an Flotten wirken verzögert: 5 s je 60 s Reisezeit Entfernung zur Heimatwelt. |
| Telepathisch | Hirndrüse | Folgeradius 300 E, ohne Sichtlinie. Geteilte Wahrnehmung: Was ein Mitglied sieht, sieht die Gruppe. | Keine Befehlsreichweite. Geteilte Sicht aller Einheiten. Einheiten +10 % Kosten. | Befehle sofort, geteilte Sicht aller Flotten. Voraussetzung für den Schwarm. |

Alle Werte sind *Startwerte*.

#### M5 Neigungspunkte und Punktesysteme (alle Phasen): Säule 3

Zwei Punktesysteme (B-D33):
- **Werte:** verpflichtend, entscheiden über Verb-Set und Sieg.
- **Aufstiegspfade:** optional, schalten radikale Ausprägungen frei.

Eine Zusammenlegung wurde verworfen, weil das eine System verpflichtend ist und das andere optional.

Beide nutzen das Hybridmodell (GDD-D7):
- **Grundpunkte:** frei verteilbar.
- **Neigungspunkte:** Das Verhalten ordnet sie fest einer Kategorie zu. Das Spiel zeigt sie als „Deine Spezies neigt zu …“.

**Konzentriert verteilen bringt Stärke, breit verteilen bringt Vielfalt.** Die Werte sind kumulativ und nicht umverteilbar (GDD-D13).

| Quelle | Grundpunkte | Neigungspunkte (*Startwerte*) |
|---|---|---|
| Übergang 1→2 | 2 Aufstiegspfad | Biologie +1, wenn in Phase 1 ≥ 3 Beute gefressen |
| Phase 2 (Verhalten) | — | Werte: Militär +1 je 3 gewonnene Kämpfe. Wirtschaft +1 je 3 Fütterungen oder geteilte Vorräte (G1, G2). Höchstens 3. |
| Übergang 2→3 | 2 Aufstiegspfad, 2 Werte (Startpunkte Phase 3) | Biologie +1, wenn ≥ 3 fremde Kreaturen gefressen |
| Je Zeitalter-Aufstieg (Phase 3) | 3 Werte + 1 Aufstiegspfad | Werte: Militär +1 je per Kampf übernommener Siedlung oder je 5 gewonnene Kämpfe. Wirtschaft +1 je Anschluss oder Freikauf oder je 10 Handelsfahrten. Höchstens 2 je Zeitalter. |

**Aufstiegspfade im MVP** (GDD-D22):
- **Biologie** mit der radikalen Ausprägung **Bioformen**.
  - Prüfung beim Aufbruch 2→3, nachdem dessen Punkte gutgeschrieben sind.
  - Schwelle: Biologie ≥ 5 (*Startwert*), von höchstens 6 erreichbaren Punkten.
- **Erfindergeist** ohne radikale Ausprägung: Bau- und Aufstiegskosten in Phase 3/4a −5 % je Punkt, höchstens −30 %.

Erfindergeist ist das Gegengewicht: Wer 2 Punkte in Erfindergeist setzt, verzichtet auf Bioformen.

**Vollversion:**
- Basis-Kategorien: Biologie, Erfindergeist, Wissenschaft, Psionik.
- Spätere Kategorien bauen darauf auf, z. B. Genetik auf Biologie und Wissenschaft.
- Verzweigungen und Abhängigkeiten.
- Radikale Ausprägungen erscheinen phasenabhängig: Bioformen früh (Phase 2 bis Übergang 2→3), das Maschinenvolk spät (Phase 4 bzw. Übergang 3→4a).

#### M6 Bioformen (radikale Ausprägung): Säule 1

- **Phase 3:** Einheiten und Gebäude sind Kreaturen.
  - Statt Material kostet alles Biomasse.
  - Biomasse kommt von 6 Fauna-Herden der Karte (je 300 Biomasse, Sammler ernten 0,5/s) und aus besiegten Einheiten (50 % ihrer Kosten).
  - Gebäude wachsen: Bauzeit +50 %.
  - Einheiten regenerieren 1 LP je 5 s außerhalb des Kampfes.
- **Phase 4a:** Schiffe sind Brutschiffe (#80).
- **Verstärker:** Jeder Biologie-Punkt über 5 bringt +5 % Biomasse-Ertrag.

Alle Werte sind *Startwerte*.

#### M7 Übernahme in Phase 3: Säule 1, Schritt Bestehen

Rivalisierende Stämme werden über die Werte übernommen (GDD-D11). Jeder Rivale hat im MVP genau eine Siedlung.

| Weg | Voraussetzung | Ablauf (*Startwerte*) |
|---|---|---|
| Erobern | immer | Verteidiger der Siedlung besiegen, Siedlung 30 s mit ≥ 1 Einheit halten |
| Handelsroute → Anschluss | Werte Wirtschaft ≥ 2 | Jede Handelsfahrt (Karawane) erhöht die Abhängigkeit um 10, ab Wirtschaft ≥ 3 um 15. Bei 100 schließt sich die Siedlung „freiwillig“ an (G10). Ohne Fahrt sinkt die Abhängigkeit um 1 je 30 s. |
| Freikaufen | Werte Wirtschaft ≥ 4 | Kosten 200 Material − 1,5 × Abhängigkeit (G9). Ab Wirtschaft 5 −25 %. |

Eine Karawane braucht für eine Fahrt (20–30 Kacheln, Tempo 0,9) ca. 60 s hin und zurück. 3 Karawanen erreichen einen Anschluss in ca. 3,5 min.

#### M8 Zeitalter-Aufstieg in Phase 3: Säule 2 und 3, Schritt Wachsen

- **Zeitalter im MVP:** Stamm → Dorf → Stadt (2 Aufstiege). Die Vollversion hat 5 Zeitalter (*Startwert*).
- **Kosten** (*Startwerte*):

  | Aufstieg | Nahrung | Material |
  |---|---|---|
  | Stamm → Dorf | 150 | 100 |
  | Dorf → Stadt | 300 | 250 |

- Jeder Aufstieg vergibt Punkte (M5) und schaltet Gebäude und Einheiten frei.
- **Werte-Schwellen im Tech-Tree** (*Startwerte*): Mehr Punkte im selben Wert bringen stärkere Upgrades. Breite Verteilung bringt nur die Basis-Upgrades.

| Punkte im Wert | Militär | Wirtschaft |
|---|---|---|
| 1 | Krieger +10 % Angriff | Markt baubar, Karawane |
| 2 | Kaserne bildet Fernkämpfer schneller aus (−30 % Bauzeit) | Handelsroute (M7) |
| 3 | Elite-Krieger (+50 % LP) | Handelsfahrt +15 statt +10 Abhängigkeit |
| 4 | Mauerbrecher-Upgrade für Krieger (+50 % gegen Gebäude) | Freikaufen |
| 5 | Belagerungseinheit | Freikaufen −25 % |

#### M9 Verb-Sets in Phase 4a: Säule 1 (MVP-Kernhypothese)

Die Zuordnung wird beim Aufbruch 3→4a festgeschrieben (GDD-D19):
1. Bioformen **und** Telepathie → **Schwarm**. Hat Vorrang.
2. Sonst Werte-Schwerpunkt Wirtschaft → **Händlervolk**.
3. Sonst → **Basis-Verb-Set** (Standardpfad, G6). Bei Schwerpunkt Militär kommen Militär-Boni hinzu.

Bei Werte-Gleichstand wählt der Spieler beim Aufbruch.

| | Basis | Schwarm | Händlervolk |
|---|---|---|---|
| **Spielerfantasie** | Standardpfad: „Wir erschließen und erobern.“ | „Ich bin der Hunger“ (#23). Masse statt Klasse (#22). Stark am Ziel, verwundbar unterwegs (#82). | „Alle sind abhängig von mir“ (G4). „Ich kaufe euch.“ |
| **Ressourcen** (höchstens 3) | Energie, Material, Seltene Stoffe | Biomasse, Energie | Energie, Material, Seltene Stoffe |
| **Erkunden** | Sonde (50 Material) | Späher-Spore (20 Biomasse) | Handelskundschafter (50 Material) |
| **Beanspruchen** | Außenposten (100 Material + 20 Seltene Stoffe) | Kein Bau. Brutschiff landet und frisst die Welt (siehe unten). | Handelsposten (80 Material). Die Welt gehört erst bei Abhängigkeit 100 (G14). |
| **Bebauen** | 3 Bezirke je Welt: Förderung, Werft, Verteidigung | keine Bezirke | 3 Bezirke je Welt: Förderung, Markt, Hafen |
| **Flotte** | Kriegsschiff (50 Material + 10 Seltene Stoffe), Kampfkraft 10 | Brutschiff (60 Biomasse), Kampfkraft 6 unterwegs, 15 bei Invasion | Kriegsschiff, Kampfkraft 7. Söldner mieten: 30 Energie je Schiff und Minute, Kampfkraft 10 (G13). |
| **Gegner bezwingen** | Invasion (Auto-Kampf) | Invasion (Auto-Kampf), danach fressen. Leergefressene Heimatwelt = Kontrolle (#79). | Abhängigkeit bis Anschluss. Handelsblockade: Einkommen des Ziels −50 %, Abhängigkeitsanstieg ×1,5, kostet 20 Energie/min. Söldner-Invasion. |
| **Tempo** | Reisezeit 1,0× | Reisezeit 1,4× | Reisezeit 1,0× |

Alle Werte sind *Startwerte*.

**Regeln der Verb-Sets** (*Startwerte*):
- **Fressen (Schwarm):** Brutschiffe am Boden senken die Biomasse der Welt linear um 25 % des Ausgangswerts je Minute, eine Heimatwelt um 20 %/min. Leer nach 4 bzw. 5 min.
  - Ertrag: Normale Welten haben 100 Biomasse, Heimatwelten 200.
  - Während eines Kampfes auf der Welt ruht das Fressen.
  - Leergefressene Welten sind wertlos.
- **Abhängigkeit (Händlervolk):**
  - Jeder Handelsposten im selben System wie das Ziel bringt +8/min.
  - Ohne Posten sinkt die Abhängigkeit um 2/min.
  - 2 Posten mit Blockade schließen die Heimatwelt des Antagonisten in ca. 4–5 min an.
- **Handel stärkt das Gegenüber (G18):** Jeder Handelsposten liefert dem Ziel +1 Material/s. Der Antagonist kann daraus Schiffe gegen das Händlervolk bauen („die geliehene Flotte“). Das ist emergent, kein Skript.
- **Gegen einen Schwarm-Antagonisten** wirken Handelsposten nicht, weil der Schwarm nicht handelt. Das Händlervolk muss Söldner einsetzen.
- **Verstärker:**
  - Schwarm: Jeder Biologie-Punkt über 5 bringt +5 % Fressrate.
  - Basis mit Militär-Schwerpunkt: Kriegsschiffe +10 % Kampfkraft je 2 Militär-Punkte.

**Körperbau in 4a** (GDD-D24):
- Gegliedert: Schiffe entstehen als Schwarm à 3 (je 50 % Kampfkraft, 120 % Kosten).
- Wirbeltier: Schiffe steigen nach 3 gewonnenen Kämpfen eine Veteranenstufe auf (+25 % Kampfkraft, höchstens 2 Stufen).

**Auto-Kampf** (B-D29):
- Kampfkraft K = Σ(Kampfkraft je Schiff) × Modifikatoren × Nachschubfaktor.
- Nachschubfaktor: 1,0 innerhalb von 60 s Reisezeit eines eigenen Stützpunkts oder Brutplatzes, sonst 0,7.
- Verteidiger mit Verteidigungsbezirk erhalten +20 %.
- Die Seite mit höherem K × Zufallsfaktor (0,9–1,1, aus dem Seed) gewinnt.
- Der Sieger verliert K_Verlierer / K_Sieger × 50 % seiner Schiffe, der Verlierer alle.
- Es gibt keine Raumkampf-Szene, der Fokus liegt auf den Welten (#83).
- Die manuelle Invasion aus der Satellitenperspektive (#96) ist eine bewusste Abkürzung im MVP und die erste Verdickung danach.

**Vollversion:** Vier Verb-Sets als handgebaute Kernstücke (B-D34):
- **Schwarm:** keine festen Strukturen, zieht von System zu System und nimmt alle Biomasse auf.
- **Maschinenvolk:** errichtet Stützpunkte in anderen Systemen und unterwirft die Bewohner.
- **Händlervolk:** sichert Ressourcen, drängt andere Systeme in Abhängigkeit, notfalls mit Handelsblockaden.
- **Glaubensvolk:** schickt Abgesandte statt Truppen, baut zentral gesteuerte Schulen, übernimmt nach und nach das Gedankengut eines Planeten. Langsamer als das Maschinenvolk, dafür dauerhaftere Kontrolle.

Das Basis-Verb-Set bleibt die gemeinsame Grundlage. Kreuzungen (z. B. religiöser Schwarm, Händler-Maschinenvolk) sollen aus dem System entstehen, ohne eigens gebaut zu werden.

### Controls and Input

Plattform: Desktop-Browser, Maus und Tastatur. Beide Schemata sind in Phase 1/2 gleichwertig, das ist durch PT1 bestätigt.

| Aktion | Phase 1/2 Tastatur | Phase 1/2 Maus | Phase 3/4a |
|---|---|---|---|
| Bewegen / Schub | W/↑ Schub, A/D bzw. ←/→ drehen | Linke Taste halten: Schub Richtung Cursor | WASD/Pfeile/Bildschirmrand: Kamera |
| Interagieren (fressen, füttern, Nest) | E | Rechtsklick auf Ziel | — |
| Ruf (akustisch, Phase 2) | Q | — | — |
| Nachwuchs erzeugen | F (ab Energie ≥ 80) | Schaltfläche | — |
| Auswählen | — | — | Linksklick, Rahmen ziehen, Doppelklick = alle gleichen Typs |
| Befehl | — | — | Rechtsklick (Bewegen, Angreifen, Handeln, Kolonisieren je Kontext) |
| Zoom | Mausrad (3 Stufen) | Mausrad | Mausrad (Phase 3 stufenlos bis Einheitenansicht, #93) |
| Pause / Tempo | Esc = Menü | — | Leertaste = Pause. 1/2/3 = Tempo 1×/2×/3× |
| Speichern & Beenden | Menü | Menü | Menü |

Tasten sind frei belegbar. Barrierefreiheit im MVP: frei belegbare Tasten und eine Pause in jeder Phase.

---

## Strategy Specific Design

Das Gerüst stammt aus dem Strategie-Leitfaden, ergänzt um Bewegungsgefühl (Phase 1/2) und Systemlandkarte (GDD-D4).

### Bewegungsgefühl (Phase 1/2)

Ziel: „träge und schwimmend, etwas ungenau“ (#99), bestätigt durch PT1.

| Parameter | Phase 1 (Wasser, PT1-Werte) | Phase 2 (Land, MVP) *Startwert* | Beeinflusst durch |
|---|---|---|---|
| Schub / Beschleunigung | 420 E/s² | 600 E/s² | Geißel +15 %/Stufe (Phase 1), Beine +10 %/Stufe (Phase 2) |
| Widerstand (drag) | 1,6 /s | 4,0 /s (bremst schneller) | — |
| Drehträgheit | 0,65 | 0,40 | Flosse −0,10/Stufe (Phase 1), Gelenke −0,08/Stufe (Phase 2) |
| Höchstgeschwindigkeit | 220 E/s | 160 E/s | Stromlinie +10 %/Stufe (Phase 1), Beine +10 %/Stufe (Phase 2) |
| Strömung | 45 E/s Standard. Klassen: ruhig 0–20, mittel 45, stark 90 | keine | Umgebung |
| Räubertempo | 140 E/s | 180 E/s (Landräuber) | Räubertyp |

**Räuber-Verhalten** (GDD-D17, *Startwerte*):
- Aktivierungsradius 180 E (Phase 1) bzw. 250 E (Phase 2).
- Die Verfolgung endet, wenn der Abstand 2 s lang größer ist als 1,5 × Aktivierungsradius, oder nach 8 s ohne Sicht.
- Der Radius ist im Spiel unsichtbar. Die Wahrnehmung des Räubers wird über Signale lesbar: Schatten, Geräusch-Puls, Strudel.

**Strömung als Gestaltungshebel:** Bei starker Strömung (90 E/s) liegt die effektive Fluchtgeschwindigkeit gegen den Strom bei ca. 130 E/s, unter dem Räubertempo von 140 E/s. Flucht gelingt dort nur quer oder mit dem Strom. Das ist PT1-Befund, als Rechnung festgehalten. Die Karte nutzt das gezielt: ruhige Zonen sind sicher, Strömungskanäle gefährlich. Die Startposition liegt per Seed immer in einer ruhigen Zone, starke Strömung beginnt ≥ 600 E entfernt.

**Körperbau-Wirkung** (GDD-D24, *Startwerte*):

| | Gegliedert („Masse“, insektoid) | Wirbeltier („Klasse“, reptiloid) |
|---|---|---|
| Phase 2 | Lebenspunkte Basis −1, Biss 1, Gruppengröße max. +2 | Lebenspunkte Basis +2, Biss 2 |
| Phase 3: **Regel** | Einheiten entstehen als Trupp à 3, gesteuert als eine Einheit. Je Mitglied 50 % LP und Angriff, Kosten 120 %. | Einheiten steigen nach 3 gewonnenen Kämpfen eine Veteranenstufe auf (+25 % LP und Angriff, höchstens 2 Stufen). |
| Phase 4a: **Regel** | Schiffe als Schwarm à 3 (siehe M9) | Veteranenstufen für Schiffe (siehe M9) |

### Resource Systems

| Phase | Ressourcen | Gewinnung | Ausgabe |
|---|---|---|---|
| 1 | Energie, EM | Nahrung, Beute, EM-Reste | Bewegung, Nachwuchs (Energie). EM ist Kapazität des Körpers. |
| 2 | Energie, EM | Pflanzen, Aas, Beute, fremde Kreaturen, EM-Reste | wie Phase 1, dazu Nest (30 Energie) |
| 3 | Nahrung, Material (Bioformen: Biomasse statt Material) | Sammler an Feldern, Wald, Stein und Herden. 1 Sammler = 0,5/s. | Einheiten, Gebäude, Aufstieg, Freikaufen |
| 4a | je Verb-Set höchstens 3 (siehe M9) | Förderbezirke (Energie oder Material +2/s), Asteroidenförderung (Seltene Stoffe +0,5/s), Fressen (Schwarm) | Sonden, Außenposten, Bezirke, Schiffe, Söldner, Blockaden |

Startwerte 4a nach dem Übertrag: zusätzlich Energie 100, Material 150, beim Schwarm Biomasse 120.

- **Knappheit:** Seltene Stoffe begrenzen Kriegsschiffe und Außenposten. Es gibt sie nur auf Asteroiden und Monden, das zwingt zur Expansion (G12).
- **Lagergrenze:** 1.000 je Ressource. Sie ist eine GDD-Ergänzung gegen Grind beim Verweilen. Das Problem benennt B-D22, die eigentliche Lösung ist „Die Welt wartet nicht“ (B-D23).
- **Übertrag:** siehe Phasenübergänge.

Alle Werte sind *Startwerte*.

### Unit Types and Stats

**Phase 3** (Vorlagen aus dem Katalog, Baukasten im MVP als Platzhalter, *Startwerte*):

| Einheit | Kosten | Bauzeit | LP | Angriff | Tempo | Rolle | Voraussetzung |
|---|---|---|---|---|---|---|---|
| Sammler | 30 Nahrung | 10 s | 20 | 2 | 1,0 | Ressourcen, Bau | Stamm |
| Späher | 40 Nahrung | 10 s | 25 | 3 | 1,6 | Sicht 10 Kacheln, Befehlsreichweite (akustisch) | Stamm |
| Krieger | 40 Nahrung + 20 Material | 15 s | 50 | 8 | 1,0 | Nahkampf | Stamm |
| Fernkämpfer | 40 Nahrung + 30 Material | 20 s | 35 | 6, Reichweite 5 | 1,0 | Fernkampf | Dorf |
| Karawane | 60 Material | 15 s | 40 | 0 | 0,9 | Handelsfahrt (M7) | Wirtschaft ≥ 1 |
| Belagerung | 150 Material | 40 s | 80 | 25 gegen Gebäude | 0,6 | Mauern brechen | Militär ≥ 5 |

**Gebäude** (*Startwerte*, Bauzeit mit 1 Sammler, weitere Sammler beschleunigen linear):

| Gebäude | Kosten | Bauzeit | Wirkung | Voraussetzung |
|---|---|---|---|---|
| Siedlung (Zentrum) | — | — | Bevölkerung 10, bildet Sammler und Späher aus | Start |
| Unterkunft | 50 Material | 20 s | Bevölkerung +5 | Stamm |
| Lager | 40 Material | 15 s | Abgabestelle für Sammler | Stamm |
| Kaserne | 80 Material | 30 s | Krieger, Fernkämpfer, Belagerung | Stamm |
| Markt | 80 Material | 30 s | Karawanen | Wirtschaft ≥ 1 |
| Mauer | 10 Material je Segment | 5 s | Verteidigung | Dorf |
| Startplatz | 200 Material | 60 s | Voraussetzung für 3→4a | Stadt |

**Konter:** Krieger schlagen Fernkämpfer im Nahkampf, Fernkämpfer schlagen Krieger auf Distanz, Belagerung ist gegen Einheiten wehrlos.

Körperbau ändert die Produktionsregel (Trupp bzw. Veteranen, GDD-D24). Kommunikation ändert Kosten und Befehlsreichweite (M4). Bioformen ersetzen Material durch Biomasse (M6).

**Phase 4a:** siehe M9. Die Einheit ist das Schiff. Flotten fassen bis zu 10 Schiffe.

### Technology and Progression

Ein Baum mit eigenen Zweigen (G7):
- **Grundgerüst:** die Zeitalter (M8), für alle Spezies gleich.
- **Zweige** öffnen sich über die Werte-Schwellen (M8) und über radikale Ausprägungen (Bioformen, M6).
- **Aufstiegspfade** laufen über alle Phasen (M5).
- **Darstellung:** Pfad statt Baum (#19). Der Spieler sieht seinen genommenen Weg. Nicht genommene Abzweigungen erscheinen ausgegraut mit Fragezeichen, bei der Punktevergabe und in der Chronik.
- **Balancing-Prinzip** (GDD-D18): Frühe radikale Ausprägungen geben einen frühen Boost. Späte sind schwerer zu erreichen und haben klare Vorteile. Der Verzicht auf frühe macht die frühen Phasen schwerer. Die Ausarbeitung folgt nach dem MVP, weil der MVP nur eine radikale Ausprägung hat.
- Handel als Forschung (G8) kommt nach dem MVP.

### Map and Terrain

| Phase | MVP | Vollversion |
|---|---|---|
| 1 | 2D-Gewässer, ca. 4.000 × 4.000 E. Zonen mit Strömungsklassen ruhig, mittel, stark und ein Dunkelbereich. Prozedural nach Seed, mit kuratierten Organismen (#15). | dazu weitere Biome (Kälte, Gift) |
| 2 | 2D-Draufsicht, Uferregion ca. 6.000 × 6.000 E. Wald, Ebene, Fels, Küste. 3–5 Nistplatz-Kandidaten mit Qualität 1–3. Staunen-Moment per Seed (siehe *Level Design*). | 3D, Schulterkamera (#92) |
| 3 | Isometrische Region, 64 × 64 Kacheln, 3 rivalisierende Stämme mit je einer Siedlung, 6 Fauna-Herden. Gelände: Ebene, Wald (Sicht −50 %), Fels (unpassierbar), Wasser. Nebel des Krieges: unerforscht schwarz, erforscht grau ohne Live-Info. | ganzer Planet als Karte (#94) |
| 4a | Isometrische Sonnensystem-Karte: Heimatwelt, 1 Mond, 1 Felsplanet, 1 Asteroidengürtel, 1 Gasriesen-Mond. Dazu das Nachbarsystem des Antagonisten mit 3 Körpern. Reisezeit zwischen Nachbarkörpern 30–60 s, ins Nachbarsystem 120 s. | dazu weitere Nachbarsysteme (#62) |

Alle Werte sind *Startwerte*.

**Seed:** Der Seed bestimmt Karte, Rivalen, Antagonist und Staunen-Moment. Er stellt sicher, dass im Nachbarsystem ein starker Antagonist existiert (#85). Gleicher Seed bedeutet gleiche Startwelt.

### AI Opponent

Alle KI-Gegner spielen nach denselben Regeln wie der Spieler, ohne Ressourcen-Bonus. Ihr Verhalten hängt an Simulationszuständen, nie an festen Minuten (B-D24, B-D28).

**Rivalisierende Stämme (Phase 3):**
- Sie haben die eigene Entwicklungsstufe.
- Die Persönlichkeit kommt aus dem Seed:
  - **aggressiv:** greift an, sobald der Spieler entdeckt ist und die eigene Armee die nächste Spielerverteidigung um 30 % übertrifft
  - **handelnd:** nimmt Karawanen an und verteidigt sich nur
  - **abgeschottet:** baut Mauern, sobald er den Spieler entdeckt
- **Die Welt wartet nicht** (MVP, *Startwerte*): Jeder Stamm bildet 1 Einheit je 90 s aus. Er steigt zum Dorf auf, sobald er 8 Einheiten hat, und zur Stadt bei 14.

**Antagonist (Phase 4a):**
- Er ist garantiert und erhält per Seed ein Verb-Set (Basis, Schwarm oder Händlervolk). Seine Ausprägung ist also in jedem Durchlauf anders (B-D24).
- Er expandiert, sobald seine Ressourcen den nächsten Außenposten oder das nächste Brutschiff erlauben.
- Er greift an, sobald seine Kampfkraft K die schwächste erreichbare Spielerwelt um 30 % übertrifft.
- **Die Welt wartet nicht** (*Startwerte*): Seine Startstärke steigt um +10 % je 3 min, die der Spieler in Phase 3 über 10 min verbringt. In der Vollversion sind es +10 % je 20 min über 3 h.

**Schwierigkeitsgrade:** Im MVP gibt es nur „Normal“.

### Victory Conditions

Siehe *Win/Loss Conditions*. Der Siegtyp hängt am Verb-Set, das aus Werten, Aufstiegspfad und Kommunikation folgt. Das Siegziel heißt immer „Kontrolle“, nie „Eroberung“ (B-D14):
- **Basis:** Kontrolle durch Besitz.
- **Händlervolk:** Kontrolle durch Anschluss und Unverzichtbarkeit (G16).
- **Schwarm:** Kontrolle durch Verschlingen.

Glaube und Diplomatie folgen nach dem MVP (GDD-D18). Die Leitplanke für das Glaubensvolk steht in M9 unter *Vollversion*.

Es gibt kein Zeitlimit und keine Punktewertung. Die Chronik ersetzt den Punktestand.

### Systemlandkarte und Grenzen der Emergenz

Säule 1 verlangt, dass Vielfalt aus wenigen Regeln entsteht. Die Karte zeigt, welche Quelle auf welche Regel wirkt.

| Quelle | Phase 1 | Phase 2 | Phase 3 | Phase 4a |
|---|---|---|---|---|
| Bauteil-Typen | Bewegungsparameter, Nahrung, Abwehr | dazu Beine, Gelenke, Kommunikationsorgan | — (Platzhalter-Baukasten) | — |
| Körperbau | — (wählbar) | LP, Biss, Gruppengröße | Produktionsregel Trupp oder Veteran | Schiffsschwarm oder Veteran |
| Kommunikation | — | Folgeradius, Ruf oder geteilte Sicht | Befehlsreichweite, Kosten | Befehlsverzögerung oder geteilte Sicht, Schwarm-Voraussetzung |
| Werte | — | Neigung durch Verhalten | Tech-Schwellen, Übernahmewege | Verb-Set, Siegtyp |
| Aufstiegspfad Biologie | Neigung | Neigung, Bioformen-Schwelle | Bioformen-Ökonomie | Brutschiffe, Verstärker |
| Aufstiegspfad Erfindergeist | — | Punkte | Kostenrabatt | Kostenrabatt |
| Die Welt wartet nicht (nicht in Tooltips) | Räubertempo +5 % je Generation nach Erreichen der Schwelle (höchstens +25 %) | Räuberdichte +10 % je 3 min nach Erreichen der Schwelle | Rivalen wachsen und steigen auf | Startstärke des Antagonisten |

**Grenzen der Emergenz im MVP:**
- Phase 3 unterscheidet Spezies bewusst über Übernahmewege und Produktionsregel. Eigene Verb-Sets kommen erst in 4a.
- Kreuzungen (z. B. religiöser Schwarm) entstehen nicht frei. Der Vorrang in M9 löst sie auf.
- Ob Kreuzungen von selbst entstehen, prüft ein eigener Kreuzungs-Prototyp nach dem MVP (siehe *Risks*).
- Der Preis der systemischen Vielfalt: Sie ist schwerer zu balancieren, und manche Kombinationen fühlen sich schwächer an. Das ist bewusst in Kauf genommen (#77).

**Nachvollziehbarkeit:**
- Jede Wirkung erscheint für den Spieler mit ihrer Quelle, in Tooltips und in der Chronik („+25 % Angriff durch Veteranenstufe 1, Körperbau Wirbeltier“).
- Ausnahme: „Die Welt wartet nicht“ erscheint erst in der Chronik.
- Diese Nachvollziehbarkeit ist Teil der MVP-Hypothese.

---

## Progression and Balance

### Player Progression

Der Spieler entwickelt zwei Dinge:
1. **Seine Spezies:** Körper, Achsen, Punkte.
2. **Seine Kontrolle:** Er steuert mehr Dinge auf größerer Fläche.

Die Progression verändert den Loop selbst:

| Phase | Was wächst | Wie es den Loop verändert |
|---|---|---|
| 1 | Bauteile, Komplexität | Steuerung wird präziser und schneller. Neue Nahrungsquelle Beute, neue Abwehr. |
| 2 | Gruppe, Nest, Organe | Vom Individuum zur Gruppe: fliehen, kämpfen und füttern im Verbund |
| 3 | Zeitalter, Werte, Bevölkerung | Neue Einheiten, Gebäude und Übernahmewege je Wert. Trupps oder Veteranen je Körperbau. |
| 4a | Welten, Flotten, Verb-Set | Andere Verben je Verb-Set (M9) |

### Difficulty Curve

- **Phase 1:** Geringe Einsätze, der Tod gehört zum Generationswechsel (#89, #90). Druck kommt aus Strömung und Räubern. Der Start liegt in einer ruhigen Zone.
- **Phase 2:** Mehr und schnellere Räuber, Nistplatzsuche. Verlust einzelner Gruppenmitglieder ist normal.
- **Phase 3:** Der erste echte Verlust ist möglich (Phase verloren). Aggressive Rivalen greifen erst nach Entdeckung und bei Überlegenheit an.
- **Phase 4a:** Der Antagonist ist der Höhepunkt. Seine Stärke folgt dem Verweilen in Phase 3.

**Pacing im MVP** (*Startwerte*, Soll-Zeitleiste je Phase 10–15 min):

| Phase | Meilensteine |
|---|---|
| 1 | Generation 1–2: Basis-Bauteile, erste Freischaltung. Generation 3–4: Komplexität 8, Aufbruch. |
| 2 | Min. 0–4: Nistplatz, erstes Nest. Min. 4–10: 2–4 Fortpflanzungen, Organ wählen. Min. 10–15: Gruppe 6, Aufbruch. |
| 3 | Min. 0–3: Sammler, Lager, Unterkunft. Min. 3–5: Aufstieg Dorf. Min. 5–10: 2 Rivalen übernehmen. Min. 10–14: Aufstieg Stadt, Startplatz, Aufbruch. |
| 4a | Min. 0–4: erkunden, beanspruchen. Min. 4–8: Flotte bzw. Posten aufbauen. Min. 8–14: Heimatwelt des Antagonisten unter Kontrolle. |

**Bewusstes Ungleichgewicht** (#77): Spielweisen sind phasenweise stärker oder schwächer und gleichen sich über den Durchlauf aus. Ein Beispiel ist der Schwarm: In Phase 3 kommt er leicht an Ressourcen, in 4a ist er verwundbar unterwegs. Polish und Balancing sind nicht Teil des MVP.

### Economy and Resources

Siehe *Resource Systems* und M3. Grundregeln:
1. Jede Phase hat für jedes Verb-Set höchstens 3 aktive Ressourcen.
2. Jede Ressource hat mindestens eine Ausgabe, die eine Weiche berührt.
3. Überschuss ist durch Lagergrenzen gedeckelt.

---

## Level Design Framework

### Level Types

Es gibt keine handgebauten Level. Jede Phase hat eine prozedurale Karte nach Seed mit kuratierten Inhalten (#15). Die Welt ist teils zufällig, die Nachbarschaft wechselt, und manche Durchläufe haben keine Begegnung (#38).

| Phase | Kartentyp | Kuratierte Inhalte (MVP) |
|---|---|---|
| 1 | Gewässer mit Strömungszonen | 6 Organismen: 3 Nahrung/Beute, 2 Räuber, 1 EM-Spender |
| 2 | Uferregion | 5 Kreaturen: 2 Beute, 2 Räuber, 1 fütterbarer Räuber (G2) |
| 3 | Kontinentregion | 3 Stammes-Vorlagen mit je einer Persönlichkeit |
| 4a | Sonnensystem plus Nachbarsystem | 3 Antagonist-Vorlagen, je eine pro Verb-Set |

**Staunen statt Exposition** (#33, GDD-D26):
- Weiterentwickelte Spezies sind eine mystische Randerscheinung. Sie werden nie erklärt.
- Im MVP gibt es einen Staunen-Moment: In ca. 50 % der Seeds ziehen am Küstenrand der Phase-2-Karte Boote einer fremden Zivilisation vorbei (#35). Sie sind unerreichbar, haben kein Gameplay und keinen Text. Sie sind ein Blick in die eigene mögliche Zukunft.
- Weitere Begegnungen folgen nach dem MVP: gejagt werden (#36), Stadtmauern (#37), der Blick nach oben (#32).

### Level Progression

- Die Abfolge ist fest: Phase 1 → 2 → 3 → 4a (→ 4b).
- Innerhalb einer Phase ist die Welt offen.
- Freigeschaltet wird über Erlebnisse (Bauteile), Zeitalter (Phase 3) und Verb-Sets (4a).
- Die Dauer im MVP liegt bei ca. 10–15 min je Phase, für einen MVP-Durchlauf also 40–60 min.
- Für die Vollversion siehe GDD-D10/D14: Phase 1 ~1 h, Phase 2 ~2 h, Phase 3 ~4 h, Phase 4a ~2 h, Phase 4b ~4–5 h, insgesamt 12–15 h, Sitzungen 45–90 min.

---

## Art and Audio Direction

### Art Style

**Zielstil:**
- Low-Poly aus dem Baukasten (#101).
- Cel-Shading mit Konturen und gezeichnetem Look (Borderlands-Referenz, #103), damit einfache Geometrie bewusst gestaltet wirkt statt billig.
- „Farben in der Mitte“ (#104): weniger Sättigung als Borderlands, nicht düster. Eine Palette für alle Spezies.
- Weniger verspielt als Spore (#102).
- Der Grundstil bleibt, passt sich aber subtil der Distanz an (#105).
- Die Kamera entfernt sich mit jeder Phase (#98).

**MVP** (B-D39):
- 2D (Phase 1/2) und isometrisches Pseudo-3D (Phase 3/4a).
- Flache Formen mit Kontur nähern den Cel-Look an.
- Nur die Bauteile und Organismen der Phase 1 sind ausgearbeitete Grafik. Alles Spätere sind Platzhalter: geometrische Grundformen mit Spielerfarbe.
- Der wachsende Maßstab als visuelles Erlebnis ist nicht Teil des MVP. Die Aufbruch-Inszenierung ersetzt ihn minimal.

**Lesbarkeit:**
- Räubersignale sind in jeder Strömungszone erkennbar.
- Spieler und Antagonist sind in 4a farblich eindeutig.

### Ton und Erzählung

- **Ton:** Leicht, aber nicht verspielt, und mit jeder Phase ernster (B-D45). Im MVP tragen das UI-Texte und Palette:
  - Phase 1/2: helle Farben, knappe, neugierige Texte.
  - Phase 3/4a: gedämpftere Farben, nüchterne Texte.
- **Erzählung:** Sie entsteht beim Spielen aus Pfad, Verengung und Begegnungen, nie aus einem Skript (#21, B-D28). Die Chronik erzählt die Geschichte der Spezies am Ende nach.
- **Ikonische Momente** entstehen emergent: der gefütterte Räuber (G2), die Boote am Horizont (#35), die geliehene Flotte (G18).

### Audio and Music

- Der Klang folgt dem Maßstab, wie die Grafik (B-D44).
- Der MVP braucht kein Audio (B-D44).
- Audio ist ein blinder Fleck (Erstellung, Auswahl, Technik). Es wird vor dem ersten Schnitt recherchiert, der Audio braucht.

---

## Technical Specifications

### Performance Requirements

| Ziel | MVP | Messung |
|---|---|---|
| Bildrate Phase 1/2 | 60 FPS, gehalten | 10 min Spielzeit mit 50 Organismen, 1080p, Referenzgerät [ASSUMPTION: Mittelklasse-Laptop mit integrierter Grafik, wird im Build festgelegt] |
| Bildrate Phase 3/4a | ≥ 30 FPS, gehalten | Phase 3 mit 150 Einheiten aller Parteien, 4a mit 20 Flotten |
| Ladezeit Start | ≤ 10 s bis zum Hauptmenü | Kalter Cache, 50 Mbit/s |
| Phasenwechsel | ≤ 5 s inklusive Aufbruch-Inszenierung | vom Aufbruch bis steuerbar |
| Fortsetzen | ≤ 2 s | — |
| Reproduzierbarkeit | Gleicher Seed und gleiche Eingaben ergeben gleiche Kampfergebnisse | wiederholter Durchlauf mit aufgezeichneten Eingaben |

Alle Werte sind *Startwerte*.

### Platform-Specific Details

- **Browser:** aktuelle Desktop-Versionen von Chrome, Firefox und Edge. [ASSUMPTION: Safari ist best effort, kein MVP-Ziel.]
- Kein Mobile im MVP.
- **Nativer Build** nur, wenn ein Prototyp den Bedarf nachweist, z. B. durch Simulationslast (B-D5).
- Spielstände bleiben auf dem Gerät des Spielers, Konto und Server sind nicht nötig.

**Vorgaben für die Architektur** (aus Brief und Addendum, Umsetzung entscheidet die Architektur):
- WebGL/WebGPU.
- Assets werden bei Bedarf geladen.
- Kein Server-Backend.
- Regelkern getrennt von der Darstellung (B-D42).
- Editor per MCP steuerbar (B-D29): Agents erstellen Entwürfe und Assets. Im MVP gilt das für den Phase-1-Editor. In der Vollversion entlastet es den Gestaltungsschritt in Phase 3 (Vorlagenkatalog).

### Asset Requirements

**MVP:**
- Phase-1-Bauteile: 8 Bauteile (7 Typen) × 3 Stufen, als 2D-Vektorgrafik mit Kontur.
- 6 Phase-1-Organismen, 5 Phase-2-Kreaturen (aus dem Editor gebaut, #16).
- Boote-Silhouette (Staunen-Moment).
- Phase 2–4a: Platzhalter.
- UI: Editor, HUD je Phase, Aufbruch-Dialog mit Pfad-Darstellung, Chronik.
- Kein Audio.

**Pipeline:** Fast alles entsteht aus denselben Grundbausteinen und mit dem eigenen Editor (#16, B-D29).

---

## Development Epics

### Epic Structure

**Struktur:** Durchstich zuerst (GDD-D21). Die Verkettung (Säule 2) ist ab E1 spielbar. Danach wird Phase für Phase verdickt. Jedes Epic endet spielbar. Details, Abgrenzung und High-Level-Stories stehen in `epics.md`.

| Epic | Ziel | Mechaniken | Spielbares Ergebnis | Umfang |
|---|---|---|---|---|
| E1 Regelkern und Durchstich | Verkettung aller vier Phasen auf solidem Regelkern | Speziesmodell, Phasenübergänge mit Inszenierung, Seed, Speicherstände, M5 (Grundgerüst), M9 Auto-Kampf (Basis) | Grauer Durchlauf von der Zelle bis zur Nachbar-Kontrolle in ca. 10 min. Achsen stehen in der Roh-Chronik. | L |
| E2 Phase 1 und Kreaturen-Editor | Das einzige echt ausgearbeitete Stück des MVP | M1 (Phase 1), M2, M3 (Phase 1), Räuber, Strömungszonen | Phase 1 mit PT1-Feel, 8 Bauteilen, Freischaltung durch Erlebnisse, Aufbruch 1→2 | L |
| E3 Phase 2 | Vom Individuum zur Gruppe | M1 (Phase 2), M2 (Phase-2-Bauteile), M3 (Phase 2), M4, Körperbau (Phase 2), Neigung Werte, Staunen-Moment | Gruppe, Nest, Kommunikationsorgan, Aufbruch 2→3 | M |
| E4 Phase 3 | RTS-light mit Übernahme über die Werte | M4 (Phase 3), M5, M6, M7, M8, Körperbau-Regel, Einheiten und Gebäude (Vorlagen), Rivalen-KI | Region mit 3 Stämmen, 2 Aufstiege, Aufbruch 3→4a mit Verb-Set-Zuordnung | L |
| E5 Phase 4a und Verb-Sets | Die Kernhypothese: drei Verb-Sets | M4 (4a), M6 (Brutschiffe), M9, Körperbau-Regel, Antagonist-KI | Sonnensystem, Basis, Schwarm, Händlervolk, MVP-Sieg | L |
| E6 Chronik, Testfassung, Messung | Hypothese prüfen | Chronik vollständig, Modifikator-Tooltips | Testfassung als Link, Test mit 2–3 Spielern, Auswertung | M |

Umfang ist relativ angegeben (S/M/L), weil die Entwicklung nebenberuflich ohne Sprints läuft.

**Reihenfolge und Prototypen** (GDD-D29):

```
PT3 Verb-Set-Kontrast (Wegwerf, parallel zu E1)
E1 → E2 → E3 → [Auswertung PT3: Entscheidungspunkt] → [PT2 Punkte-Hybrid] → E4 → E5 → E6
```

**Entscheidungspunkt vor E4:** Spielen sich Schwarm und Händlervolk schon als Graybox nicht verschieden, greift das Abbruchkriterium (B-D38) früh. Dann wird das Achsenmodell überarbeitet, bevor Phase 3 und 4a entstehen. Hilft auch die Überarbeitung nicht, zieht der Entwickler die Reißleine.

---

## Success Metrics

### Technical Metrics

- Performance-Ziele aus *Technical Specifications* erfüllt.
- 4 vollständige MVP-Durchläufe hintereinander ohne Absturz.
- Fortsetzen-Stand und Phasenbeginn-Stand werden in jeder Phase korrekt wiederhergestellt.
- Kampfergebnisse sind bei gleichem Seed und gleichen Eingaben reproduzierbar.

### Gameplay Metrics

Die MVP-Prüfung führen der Entwickler und 2–3 externe Spieler durch (B-D43). Jeder Tester spielt 2 Durchläufe mit unterschiedlichen Entscheidungen, mit dem Ziel je einmal Schwarm und Händlervolk. Ziel heißt jeweils: mindestens zwei Drittel der externen Tester, aufgerundet.

| Säule / Gefühl | Messung | Ziel |
|---|---|---|
| 1 Anders heißt mechanisch anders | Tester beschreiben nach beiden Durchläufen ohne Vorgabe, was sie in 4a anders *getan* haben | mindestens zwei Drittel nennen einen Verb-Unterschied, nicht nur Optik |
| 3 Erspielte Weichen | Tester führen den 4a-Unterschied auf eine frühere Entscheidung zurück (Interview, Chronik als Hilfe) | mindestens zwei Drittel nennen eine Entscheidung aus Phase 1–3 |
| 2 Nichts geht verloren | Tester benennen anhand der Chronik, welche Entscheidung aus Phase 1 oder 2 in 4a noch wirkt (GDD-D25) | mindestens zwei Drittel |
| Neugier (Hauptgefühl) | „Willst du noch einen Durchlauf spielen?“ | mindestens zwei Drittel ja |
| Stolz / Säule 4 | „Fühlt sich die Spezies wie deine eigene Schöpfung an?“ (1–5) | Median ≥ 4 |
| Spaß | „Hat das Spielen Spaß gemacht?“ (1–5) | Median ≥ 4 |
| Phasenlänge | gemessene Zeit je Phase | 10–15 min, keine Phase über 25 min |

**Abbruchkriterium** (B-D38, Wortlaut des Briefs):
- Gelingt es schon bei zwei vorgegebenen Verb-Sets nicht, genug Abwechslung herzustellen, ist ein vollständiges dynamisches System für eine Person vermutlich zu groß.
- Messbar heißt das: Weniger als zwei Drittel erleben die Verb-Sets als verschieden.
- Dann wird zuerst das Achsenmodell überarbeitet, bevor etwas Neues entsteht.
- Macht das Prinzip beim Spielen keinen Spaß (Median Spaß ≤ 2), zieht der Entwickler die Reißleine.

---

## Out of Scope

**Nicht im MVP** (Brief, B-D39, GDD-Entscheidungen):
- **Darstellung:** 3D, Schulterkamera (Phase 2), wachsender Maßstab als visuelles Erlebnis.
- **Phase 4b:** Galaxis, Überlichtantrieb, Gouverneure, Mikro- und Makromanagement.
- **Verb-Sets und Werte:** Glaubensvolk, Diplomatie und Glaube als Werte, Maschinenvolk, Kreuzungen und die Kombinationsmatrix.
- **Weitere Ausprägungen:** Körperbau fischartig u. a., Kommunikation olfaktorisch, Aufstiegspfade Wissenschaft, Psionik, Genetik.
- **Baukästen:** echte Baukästen für Einheiten, Gebäude und Fahrzeuge (nur Vorlagen und Platzhalter). Ob dort Bauteile und Fähigkeiten getrennt oder gekoppelt sind, ist offen. Dazu Züchtung (G36).
- **Inhalte:**
  - Aquatische Lebensweise nach Phase 1 (GDD-D9).
  - Begegnungen mit Weiterentwickelten außer dem Staunen-Moment.
  - Manuelle Invasion aus der Satellitenperspektive (#96).
  - Handel als Forschung (G8).
- **Wirtschaftskrieg:** Embargo, Preisdumping und gegenseitige Abhängigkeit. Im MVP sind nur Handelsblockade und einseitige Abhängigkeit enthalten.
- **Modi:** Hard Mode, Schwierigkeitsgrade.
- **Polish und Klang:** Polish, Balancing, Audio.
- **Plattformen:** Mobile, nativer Build.

**Geparkt** (Addendum):
- Phasenübergang als Minispiel (#63).
- Anzeige für den Selektionsdruck (#54, Prüfkandidat).
- Angreifbares Herz je Spezies (#67, G27, G39).
- Bewusstseinsreichweite (#72).
- Überlichtreise des Schwarms (#81).
- Ausbruch aus dem Trichter (#20).
- Mischformen (#30, #31): Spezies, die zwei Reinformen verbinden, etwa eine technologische Spezies im Glaubenskrieg für einen „Maschinengott“. Sie sind nicht dasselbe wie die Kreuzungen der Achsen.
- Ikonische Momente für später: der Blick nach unten (G17), das letzte Herz (G30), der erste Keim (G40).

**Verworfen:** „Wer etwas oft nutzt, wird darin besser“ (R2), „Ungenutzte Merkmale verkümmern“ (R6), Planetenfarbe je nach Herrscher.

---

## Risks and Mitigations

| # | Risiko | Gegenmaßnahme | Wo |
|---|---|---|---|
| 1 | **Systemische Vielfalt trägt nicht.** Kreuzungen erzeugen Rauschen statt neuer Situationen. Das ist das zentrale Risiko für Säule 1. | Abbruchkriterium. Früher Graybox-Test der Verb-Sets. Kreuzungs-Prototyp nach dem MVP. | PT3, E6 |
| 2 | **Umfang:** mehrere Genres, eine Person, nebenberuflich | Vertikale Schnitte. 4a und 4b teilen die Mechanik. Alle Genres „light“, nichts auf Vorrat. | E1, Out of Scope |
| 3 | **Der Engpass ist der Mensch, nicht der Code.** Entscheiden, Spielen und Verwerfen skalieren nicht. | Wegwerf-Prototypen für einzelne Fragen, Tests durch andere Spieler | PT1–PT3, E6 |
| 4 | **Technik:** 3D im Browser ohne Engine-Erfahrung, Simulationslast bei planetenweitem RTS und in der Galaxis. Der Baukasten ist der größte Hebel und das größte technische Risiko. | MVP in 2D/isometrisch, Regelkern getrennt von der Darstellung, nativer Build nur bei Nachweis | E1, Architektur |
| 5 | **Lange Durchläufe gegen Wiederspielwert.** 12–15 h (GDD-D10) stehen in Spannung zur Neugier auf den nächsten Durchlauf. | Sitzungen von 45–90 min mit Fortsetzen-Stand. Nach dem MVP die Durchlaufdauer gegen das Neugier-Signal prüfen. | E6, nach dem MVP |
| 6 | **Audio ist ein blinder Fleck.** | Im MVP nicht nötig. Recherche vor dem ersten Schnitt mit Audio. | nach dem MVP |

---

## Assumptions and Dependencies

**Abhängigkeiten:**
- Ein Entwickler mit viel Erfahrung in Webentwicklung, ohne Erfahrung mit Spielen, 3D oder Engines.
- Nebenberuflich, ohne Zeitplan. Agents übernehmen das Heavy Lifting (B-D2, B-D3).
- Browser-Grafik reicht für 2D und isometrische Darstellung im MVP.
- Wegwerf-Prototypen entstehen im eigenen Repository `ad-astra-prototypes` neben `ad-astra`, ein Ordner je Prototyp (B-D40, GDD-D32):
  - Nach der Auswertung werden sie dort archiviert und nicht weiterentwickelt.
  - Ihr Code fließt nicht ins Hauptspiel und dient Agents nicht als Vorlage.
  - Die Erkenntnisse hält je ein Bericht in `_bmad-output/prototypes/` fest. Nur dieser Bericht ist Quelle für GDD und Epics.
- Tests mit 2–3 externen Spielern.

**Wegwerf-Prototypen** (GDD-D29):
- **PT1 Schwimmgefühl:** erledigt. Code: `ad-astra-prototypes/p1-schwimmgefuehl/`, Bericht: `_bmad-output/prototypes/p1-schwimmgefuehl.md`. Werte stehen in der Feel-Tabelle.
- **PT3 Verb-Set-Kontrast:** parallel zu E1, Auswertung vor E4. Frage: Spielen sich Schwarm und Händlervolk als 4a-Graybox mit festen Spezies-Profilen verschieden? Bewertet wird auch, ob die Machtfantasie trägt („Ich bin der Hunger“ gegenüber „Alle sind abhängig von mir“).
- **PT2 Punkte-Hybrid:** vor E4. Frage: Fühlen sich Neigungspunkte erspielt an, und versteht der Spieler, woher sie kommen? (GDD-D7)

**Annahmen:**
- Alle *Startwerte* (GDD-D20, GDD-D28).
- [ASSUMPTION: Safari ist best effort, kein MVP-Ziel.]
- [ASSUMPTION: Das Referenzgerät für die Performance-Messung ist ein Mittelklasse-Laptop mit integrierter Grafik und wird im Build festgelegt.]

**Offene Punkte nach dem MVP:**
- Glaube und Diplomatie: Verben und Kreuzungen.
- Balancing früher gegenüber später radikaler Ausprägungen.
- Endgültiger Titel („Ad Astra“ ist Arbeitstitel).
- Siegbedingung 4b im Detail.
- Kreuzungs-Prototyp.
- Bauteile und Fähigkeiten in den Baukästen für Einheiten, Gebäude und Fahrzeuge.
- Durchlaufdauer gegen Wiederspielwert.
