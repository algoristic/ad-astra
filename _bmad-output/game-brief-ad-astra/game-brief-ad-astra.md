---
title: 'Game Brief: Ad Astra'
status: draft
created: '2026-12-02'
updated: '2026-12-03'
---

# Game Brief: Ad Astra

## Executive Summary

Ad Astra ist ein Evolutionsspiel für den Browser. Der Spieler erschafft eine Spezies und führt sie von der ersten Zelle bis zur Kontrolle über die Galaxis. Mit jeder Phase wächst der Maßstab, ohne je einen Schritt zurückzugehen: vom Mikroorganismus über Kreatur, Gruppe und Zivilisation bis zum Sternenreich. Was der Spieler baut und entscheidet, trägt in die nächste Phase.

Das Spiel will einlösen, was Spore versprochen und nicht gehalten hat: Pfade, die sich **mechanisch** unterscheiden statt nur optisch. Ein Schwarm, ein Händlervolk und ein Glaubensvolk tun in der Galaxis verschiedene Dinge. Die Vielfalt ist nicht handgebaut. Sie entsteht aus dem Zusammenspiel weniger Regeln, sodass selbst der Erfinder immer wieder Neues entdeckt. Das Hauptgefühl ist **Neugier auf den nächsten Durchlauf**.

Ad Astra ist ein Leidenschaftsprojekt: nicht kommerziell, voraussichtlich Open Source, gebaut von einem Entwickler mit Unterstützung von Agents. Achtzehn Jahre nach Spore gibt es noch immer kein Spiel, das alle Stufen abdeckt. Alle ernsthaften Versuche stecken in den ersten Stufen fest. Ad Astra setzt deshalb nicht auf Tiefe Stufe für Stufe, sondern auf vertikale Schnitte durch alle Phasen. Der erste Schnitt prüft, ob die Verkettung trägt.

## Vision

**Kernkonzept:** Ich erschaffe eine Spezies und führe sie von der ersten Zelle bis zur Kontrolle über die Galaxis.

**Pitch:** „Spore, so wie es sein sollte“. Ad Astra ist ein Evolutionsspiel, dessen Maßstab spürbar immer größer wird, ohne je einen Schritt zurück. Jeder Pfad spielt sich darin wirklich anders.

**Das Gefühl, das bleibt:**

- **Neugier auf mehr** (Hauptgefühl). Der Spieler soll sich fragen: „Was wäre passiert, wenn ich anders entschieden hätte?“ Deshalb soll sich jeder Durchlauf mechanisch anders anfühlen und nicht nur anders aussehen. Ad Astra ist ein Baukasten aus Pfaden, Überkreuzungen und Begegnungen mit sehr unterschiedlichen fremden Spezies. Er erzeugt so viele Situationen, dass selbst sein Erfinder immer wieder Neues entdeckt.
- **Stolz auf die eigene Schöpfung.** Aus den vielen Möglichkeiten, eine Situation zu meistern, findet jeder Spieler mit der Zeit einen eigenen Weg. Am Ende steht der Blick darauf, was aus der eigenen Spezies geworden ist. Das Wachstum fühlt sich verdient an, weil jeder Schritt eine eigene Entscheidung war.

## Zielgruppe

**Primär:** Spieler, die gern mit Baukästen experimentieren, und zwar auf zwei Ebenen: dem Körper, später auch Einheiten und Gebäuden, und der Gesellschaft mit Körperbau, Kommunikation und Werten. Sie wollen ihre Fantasie ausleben und dabei sehen, dass die eigene Schöpfung Folgen hat. Viele von ihnen kennen Spore: Vom Anfang waren sie begeistert, vom Ende enttäuscht. Sie spielen mehrere Durchläufe, weil sie wissen wollen, was andere Entscheidungen verändern.

**Nicht die Zielgruppe:** Wer eine realistische Simulation sucht, etwa im Stil von Thrive, oder die Tiefe echter Strategiespiele wie Age of Empires oder Stellaris.

**Signale:** Spore hat 18 Jahre nach Release noch rund 1.000 gleichzeitige Spieler auf Steam. Dazu kommen zahlreiche Hobby-Projekte, die sich als Nachfolger verstehen, und eine Gemeinschaft von Freiwilligen, die seit Jahren an Thrive mitarbeitet.

**Offen:** Wie lange dauern eine Sitzung und ein ganzer Durchlauf? Weil der Wiederspielwert ein Kernziel ist, muss sich ein Durchlauf in einer überschaubaren Zeit abschließen lassen. Das klärt der GDD.

## Kern-Fundamente

**Genre:** Evolutions- und Aufbauspiel über fünf Phasen. Das Genre wechselt mit dem Maßstab:

| Phase | Genre | Ansicht |
|---|---|---|
| 1 | Mikroorganismus | 2D |
| 2 | Kreatur und Gruppe | 3D, Schulterkamera |
| 3 | Zivilisation auf dem ganzen Planeten | RTS-light: fühlt sich wie Age of Empires an, kommt mit deutlich weniger aus |
| 4a | Sonnensystem | 4X-light |
| 4b | Galaxis | 4X-light |

Phase 4a und 4b sind mechanisch identisch. 4b ergänzt FTL-Antrieb und Gouverneure.

### Core Loop

In jeder Phase gilt derselbe Kreislauf, nur in einem anderen Maßstab:

> **Erkunden → Sammeln → Gestalten → Bestehen → Wachsen**

Wer den aktuellen Maßstab kontrolliert, kann in den nächsten aufbrechen: Planet, Nachbarsystem, Galaxis. Den Zeitpunkt bestimmt der Spieler. Wer bleibt, spielt weiter und verbessert seine Startbedingungen. Die Welt wartet aber nicht: Andere Spezies entwickeln sich ebenfalls weiter. Mit jedem Aufbruch wird eine Achse der Spezies endgültig festgeschrieben.

### Säulen

In Rangfolge. Kollidieren zwei Säulen, gewinnt die höhere.

1. **Anders heißt mechanisch anders.** Zwei Pfade unterscheiden sich darin, was der Spieler *tut*, nicht darin, wie es aussieht. Die Vielfalt entsteht systemisch aus dem Zusammenspiel weniger Regeln und nicht aus handgebauten Kombinationen. Das gilt auch für Mechaniken und Siegbedingungen.
2. **Nichts geht verloren.** Jede Phase baut auf der vorigen auf. Was der Spieler erschaffen, gesammelt und entschieden hat, trägt in die nächste Phase.
3. **Erspielte Weichen.** Was der Spieler tut und entscheidet, verengt seinen Weg. Innerhalb eines Durchlaufs wird es enger, dadurch unterscheiden sich die Durchläufe voneinander.
4. **Was du baust, zählt.** Ein Baukasten für Körper, Einheiten, Gebäude und Fahrzeuge. Er ist ein Spielzeug mit Konsequenzen: Was gebaut wird, bestimmt, was die Spezies kann. Ein Katalog kuratierter Vorlagen hilft allen, die nicht alles selbst gestalten wollen.

### Struktur einer Spezies

- **Drei Achsen**, jeweils beim Übergang festgeschrieben:
  - **Körperbau** (Übergang von Phase 1 zu 2)
  - **Kommunikation**: akustisch, olfaktorisch, telepathisch … (Übergang von Phase 2 zu 3)
  - **Werte**, also die Ausrichtung: Militär, Wirtschaft, Religion, Diplomatie … (Übergang von Phase 3 zu 4)
- **Aufstiegspfade**: Fortschritt über alle Phasen, zum Beispiel Biologie, Erfindergeist, Wissenschaft oder Psionik, mit Abhängigkeiten untereinander. Bestimmte Schwerpunkte schalten radikale Ausprägungen frei, etwa Bioformen oder ein Maschinenvolk.
- **Ergebnis**: Was eine Spezies *ist*, ergibt sich erst aus dem Zusammenwirken. Biologie plus Telepathie ergibt zum Beispiel „den Schwarm“. Es gibt keine festen Schubladen.

Wie sich das spielt, zeigt eine Skizze aus Phase 4:

| Spezies | Vorgehen |
|---|---|
| Schwarm | hat keine festen Strukturen, zieht von System zu System und nimmt alle Biomasse auf |
| Maschinenvolk | errichtet Stützpunkte und unterwirft die Bewohner |
| Händlervolk | sichert sich Ressourcen und drängt andere in die Abhängigkeit, notfalls mit Blockaden |
| Glaubensvolk | schickt Abgesandte statt Truppen und übernimmt das Gedankengut eines Planeten. Das dauert länger, die Kontrolle ist dafür dauerhafter. |

### Leitprinzipien

- **Die Tiefe wächst mit dem Maßstab.** Jede Phase bringt etwas mehr Mechanik, aber nie zu viel auf einmal. Die Tiefe entsteht aus der Verkettung von Entscheidungen, nicht aus der Komplexität einzelner Systeme.
- **Kein Moment läuft in jedem Durchlauf gleich ab.** Druck und Erzählung entstehen aus der Simulation, nicht aus einem Skript.
- **Spielspaß vor Realismus.** Ad Astra ist weder eine realistische Simulation noch ein hochkomplexes Strategiespiel.

## Referenzen & Abgrenzung

### Vorbilder

**Spore (2008)** ist das Hauptvorbild.

- *Übernommen:*
  - der Weg von der Zelle ins All
  - das Editor-Prinzip „Nachwuchs gestalten“ (#48)
  - die Begeisterung der ersten Phasen
- *Bewusst nicht übernommen:*
  - der Rückschritt im Maßstab
  - Pfade, die sich nur in Optik und Animation unterscheiden: Glaube bekehrt, Wirtschaft kauft auf, gespielt wird beides gleich
  - eine flache Zivilisations- und Raumphase
  - Phasenübergänge, an denen das Spiel stagniert
  - der verspielte Look

**Age of Empires und Empire Earth** sind der Maßstab für das *Gefühl* von Phase 3, also Basis, Armeen und Stadtmauern.

- *Übernommen:* der Zoom aus Empire Earth (#93)
- *Nicht übernommen:* Mechanik-Tiefe und Mikromanagement. Ad Astra muss da nicht mithalten.

**Stellaris** ist das Vorbild für Phase 4b.

- *Übernommen:* die Idee der Aufstiegspfade, Gouverneure und Sektoren
- *Nicht übernommen:* die Komplexität einer Grand Strategy

**Elite Dangerous** ist das Vorbild für die Galaxiekarte (#97, #106).

**Borderlands** ist das Vorbild für Cel-Shading.

- *Übernommen:* die Konturen und der gezeichnete Look
- *Nicht übernommen:* die hohe Sättigung. Ad Astra nutzt eine mittlere Palette.

**Tyraniden, Zerg und die Bugs aus Starship Troopers** dienen als Recherche für den Schwarm, ohne deren Identität zu übernehmen. Ad Astra sucht dafür eine eigene Lösung.

### Wettbewerb

Stand Dezember 2026 gibt es **kein veröffentlichtes Spiel, das alle Stufen von der Zelle bis zur Galaxis abdeckt**. EA plant keinen Nachfolger. Spore hat 18 Jahre nach Release noch rund 1.000 gleichzeitige Spieler auf Steam.

**Thrive** (Open Source, Freiwilligenteam) kommt Ad Astra am nächsten.

- Thrive setzt auf wissenschaftlichen Realismus und plant neun Stufen.
- Nach 16 Jahren ist die erste Stufe fertig.
- Ad Astra setzt dagegen auf Spielspaß vor Realismus, weniger Phasen und Vielfalt aus dem System.

Weitere Konkurrenten:

| Titel | Charakter | Verhältnis zu Ad Astra |
|---|---|---|
| Elysian Eclipse | Spore-Nachfolger mit sieben Stufen | steckt seit Jahren in der Zellstufe fest |
| The Universim | Gottsimulation, Steinzeit bis Raumfahrt | ohne Evolution |
| Ecosystem, Species: ALRE | Simulationen | ohne Spielerkreatur bzw. ohne Zivilisation |
| Cell to Singularity | Idle-Spiel | zeigt, dass das Thema breit zieht, nur nicht als tiefes Spiel |

### Was Ad Astra unterscheidet

1. **Mechanisch verschiedene Pfade.** Ein Schwarm, ein Händlervolk und ein Glaubensvolk *tun* in der Galaxis verschiedene Dinge. Kein Konkurrent und auch Spore nicht hat diesen Punkt eingelöst.
2. **Verkettung über alle Phasen.** Was der Spieler in Phase 1 baut und entscheidet, trägt bis in die Galaxis. Die Konkurrenz baut Stufe für Stufe in die Tiefe, Ad Astra entwickelt von Anfang an in vertikalen Schnitten durch alle Phasen.
3. **Im Browser spielbar und Open Source.** Ad Astra braucht keine Installation, jeder Prototyp ist ein Link.

Ehrlich gesagt hat Ad Astra **keinen technischen Burggraben**. Der Vorsprung liegt im klaren Designfokus und in der Ausführung. Die Entwicklung mit Agents ist eine Wette auf schnellere Produktion, aber für Spieler kein Unterscheidungsmerkmal.

## Umfang & MVP

### Rahmen

| | |
|---|---|
| **Projekt** | Leidenschaftsprojekt, nicht kommerziell, voraussichtlich Open Source |
| **Team** | Eine Person: erfahrener Softwareentwickler aus der Webentwicklung, ohne Erfahrung mit Spielen, 3D oder Engines. Er trifft die Entscheidungen und gibt die kreative Richtung vor, Agents übernehmen das Heavy Lifting bei der Umsetzung. |
| **Zeit** | nebenberuflich, ohne festen Zeitplan |
| **Plattform** | Zuerst der Browser: Assets werden bei Bedarf geladen, Spielstände liegen im Client. Ein nativer Build kommt nur, wenn ein Prototyp den Bedarf nachweist. |

### Vorgehen

- **Wegwerf-Prototypen** beantworten einzelne Fragen zum Spielgefühl. Ein Beispiel: Fühlt sich Phase 1 träge und schwimmend an? Die Prototypen entstehen außerhalb des Haupt-Repositorys und werden danach verworfen.
- **Der MVP** ist der erste bleibende vertikale Schnitt. Darauf bauen weitere Schnitte in kleinen Inkrementen auf.
- **Leitplanke:** Nichts wird auf Vorrat gebaut, es gibt keine Engine-Features für ein „vielleicht irgendwann“. Technische Abkürzungen sind erlaubt, solange sie keine Schulden erzeugen, die sich später nicht mehr beseitigen lassen. Zeigt sich, dass nur der Kern tragfähig ist, wird der Rest neu gebaut.
- **Technisches Prinzip:** Der Regelkern ist solide, die Darstellung austauschbar. Zum Regelkern gehören die Simulation, die Achsen, die Aufstiegspfade und die Verb-Sets. Er bekommt Tests und saubere Schnittstellen. Die Darstellung bleibt bewusst dünn und darf beim Wechsel von 2D über isometrisch zu 3D ersetzt werden.

### MVP: ein vertikaler Schnitt

**Hypothese:** Zwei Durchläufe mit unterschiedlichen Entscheidungen fühlen sich in der letzten Phase *mechanisch* verschieden an. Der Spieler kann den Unterschied auf seine frühen Entscheidungen zurückführen.

**Schnitt:**

- **Phasen:** Phase 1, 2, 3 und 4a. Jede Phase ist nur so lang, dass ihr Loop einmal greift, etwa 10 bis 15 Minuten.
- **Vielfalt im Minimum:**
  - je Achse zwei Ausprägungen
  - ein Aufstiegspfad mit einer radikalen Ausprägung
  - in Phase 4a zwei vorgegebene Verb-Sets, zum Beispiel Schwarm und Händlervolk

**Abkürzungen:**

- Das Spiel ist durchgehend in 2D, Phase 3 und 4 dürfen auch isometrisch in Pseudo-3D sein.
- Nur der Kreaturen-Editor aus Phase 1 wird echt ausgearbeitet. Alle späteren Baukästen sind Platzhalter.

**Nicht im MVP:**

- 3D
- der wachsende Maßstab als *visuelles* Erlebnis
- Phase 4b
- Diplomatie und Glaube
- die Kombinationsmatrix
- Polish und Balancing

**Erfolg:** Schwarm und Händlervolk spielen sich in Phase 4a erkennbar verschieden. Das Spielen macht Spaß und weckt Lust auf mehr. Geprüft wird das vom Entwickler selbst und von zwei bis drei anderen Spielern, denn der MVP ist ein Link.

**Abbruch:** Gelingt es schon bei zwei vorgegebenen Pfaden nicht, genug Abwechslung herzustellen, ist ein vollständiges dynamisches System für eine Person vermutlich zu groß. Dann wird das Achsenmodell überarbeitet, bevor irgendetwas anderes gebaut wird. Macht das Prinzip beim Spielen keinen Spaß, zieht der Entwickler selbst die Reißleine.

## Inhalt & Richtung

- **Welt:** Sie ist prozedural erzeugt und kuratiert gemischt (#15). Die Nachbarschaft ist zufällig (#38). Ab Phase 4 gibt es garantiert einen Gegenspieler (#85), seine Ausprägung ist in jedem Durchlauf anders.
- **Erzählung:** Die Erzählung entsteht beim Spielen, es gibt keine geskripteten Momente, die sich wiederholen. Weiterentwickelte Spezies tauchen als mystische Randerscheinung auf, nach dem Prinzip „Staunen statt Exposition“ (#33).
- **Ton:** Leicht, aber nicht verspielt. Ad Astra muss nicht realistisch sein wie Thrive. Mit jeder Phase wird das Spiel ernster.
- **Grafik:**
  - Low-Poly aus dem Baukasten und Cel-Shading mit einer mittleren Farbpalette.
  - Der Grundstil bleibt immer gleich, passt sich aber subtil der Distanz an (#101–#105).
  - Phase 1 fühlt sich träge und schwimmend an (#99).
  - Der MVP kommt mit 2D bzw. isometrischem Pseudo-3D aus.
- **Audio:** Wie der Grafikstil soll auch der Klang dem Maßstab folgen. Darüber hinaus ist Audio ein blinder Fleck: Offen ist, wie Audio erstellt oder ausgewählt wird und was technisch möglich ist. Der MVP braucht kein Audio.
- **Umfang an Inhalten:** Vier spielbare Phasen, denn Phase 4a und 4b teilen sich die Mechanik. Der Wiederspielwert entsteht aus den Achsen, den Aufstiegspfaden und den Begegnungen. Ein Katalog kuratierter Vorlagen ergänzt den Baukasten. Weil der Editor per MCP steuerbar ist, können Agents Vorlagen und Assets mitgestalten.
- **Titel:** „Ad Astra“ ist ein Arbeitstitel, inspiriert von „per aspera ad astra“ (durch Mühsal zu den Sternen). Der endgültige Name wird festgelegt, wenn mehr Konzept steht.

## Risiken & offene Fragen

### Risiken

| Risiko | Gegenmaßnahme |
|---|---|
| **Systemische Vielfalt trägt nicht.** Die Kreuzungen erzeugen Rauschen statt neuer Situationen. Das ist das zentrale Risiko für Säule 1. | Abbruchkriterium im MVP. Danach ein Prototyp für Kreuzungen, etwa einen „religiösen Schwarm“, ohne ihn eigens zu bauen. |
| **Umfang.** Mehrere Genres in einem Spiel, gebaut von einer Person, nebenberuflich. | Vertikale Schnitte. Phase 4a und 4b teilen sich die Mechanik. Genres nur als „light“-Varianten. Nichts auf Vorrat bauen. |
| **Engpass ist der Entwickler, nicht der Code.** Agents beschleunigen die Umsetzung. Entscheiden, Spielen und Verwerfen skalieren aber nicht mit. | Wegwerf-Prototypen für einzelne Fragen. Test durch andere Spieler, denn ein Prototyp ist ein Link. |
| **Technik.** 3D im Browser ohne Engine. Simulationslast bei einem planetenweiten RTS und in der Galaxis. | Zuerst 2D. Regelkern und Darstellung getrennt. Ein nativer Build kommt nur bei nachgewiesenem Bedarf. |
| **Der Baukasten** ist der größte technische Hebel und zugleich das größte Risiko. | Im MVP gibt es nur den Kreaturen-Editor aus Phase 1, alles andere sind Platzhalter. |
| **Audio** ist ein blinder Fleck. | Im MVP nicht nötig. Vor dem ersten Schnitt, der Audio braucht, wird es recherchiert. |

### Offene Fragen für den GDD

- **Punkte:** Werden die Punkte für Werte und Aufstiegspfade erspielt oder gewählt? Das ist eine Prototyp-Frage zu Säule 3.
- **Dauer:** Wie lang sind eine Sitzung und ein ganzer Durchlauf?
- **Diplomatie und Glaube:** Welche Verben haben sie? Wie verhalten sich die Kreuzungen der Achsen?
- **Baukasten:** Sind Bauteile und Fähigkeiten getrennt oder gekoppelt (#45)?
- **Balancing:** Wie verhalten sich frühe zu späten radikalen Ausprägungen?
- **Niederlage:** Wie geht es danach weiter (#87)? Gibt es einen Hard Mode (#88)?
- **Übergang Phase 1 zu 2:** Ist er an den Landgang gekoppelt? Langfristig soll auch eine aquatische Lebensweise möglich sein.
- **Titel:** Wie heißt das Spiel endgültig?
