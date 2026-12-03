# Addendum: Game Brief Ad Astra

Vertiefungen, die in nachgelagerte Dokumente (GDD, Architektur) gehören oder im Brief keinen Platz haben.

## Technische Rahmenbedingungen (für die Architektur)

- Ziel ist ein Browser-Client. Assets werden bei Bedarf in den Client geladen, Spielstände werden clientseitig gespeichert. Ein Server-Backend ist bisher nicht vorgesehen.
- Ein nativer Build bleibt eine Option, falls die Performance es erfordert.
- Aus dem Brainstorming: Entwickelt wird „ohne Game Engine“. Was das bei 3D ab Phase 2 konkret heißt, ist offen.
- Wegwerf-Prototypen entstehen außerhalb des Haupt-Repositorys.

## Marktrecherche (Stand Dez. 2026, Kurzfassung)

- **Thrive:** Open Source, Godot, Freiwilligenteam. Von 2009 bis v1.0 im Dez. 2025 vergingen 16 Jahre, und v1.0 schließt erst Stufe 1 von 9 ab (Mikrobe). Ca. 1,3k Steam-Reviews.
- **The Universim:** Gottsimulation von der Steinzeit bis zur Raumfahrt. Von 2014 bis 2024 rund 10 Jahre. Ca. 8,5k Reviews, Kritik am Spätspiel.
- **Elysian Eclipse:** als Spore-Nachfolger positioniert, mit 7 Stufen. Seit ca. 2022 gibt es nur die Zellstufe.
- **Species: ALRE:** 3 Jahre waren angekündigt, inzwischen sind es über 8 Jahre Early Access.
- **Ecosystem:** Evolution mit nur einer Stufe. Von 2021 bis 2024.
- **Cell to Singularity:** Idle-Game, größter Titel der Nische mit 1–2 Mio. Besitzern.
- **Spore:** Rund 62k positive Reviews und ca. 1.000 gleichzeitige Spieler, 18 Jahre nach Release. EA plant kein Sequel.
- **Spore-Kritik:** Die späten Stufen gelten als „extended tutorials“, Space als „shallow and repetitive“. Soren Johnson spricht von „five games at once“.
- **Fazit:** Bis 2026 ist kein Spiel erschienen, das alle Stufen abdeckt. Projekte, die überleben, liefern eine Stufe vollständig aus und erweitern dann.
- **Plattform:** praktisch immer PC/Steam.
- **Gesamtspielzeit (SteamSpy-Schätzung):** Spore ca. 16 h im Durchschnitt (Median 5,5 h), Universim ca. 28 h.

## Core Loops je Phase und Mechaniken (Nutzer, 2026-12-03)

Im Original übernommen. Das ist Quellmaterial für den GDD.

# Core Loop

## Spielphasen

### Phase 1

```mermaid
flowchart LR
    id0[Phase 1] -.-> id1[schlüpft/wird geboren] --> id2[Umgebung erkunden] --> id3[Ressourcen sammeln] --> id4[vor Räubern fliehen] --> id5[Nachwuchs erzeugen] --> id6[Nachwuchs gestalten]
    id6 --> id1
    id6 -.-> id7[Phase 2]
```

Sobald durch "Nachwuchs gestalten" (alias der Kreaturen Editor) eine bestimmte Größe/Komplexität erreicht ist hat der Spieler die Möglichkeit in die nächste Phase aufzubrechen. Sobald er das tut legt er damit den Typus (insektoid, reptiloid, fischartig etc.) seiner Spezies fest.

Merke: der Übergang sollte, der Einfachheit halber, in frühen Iterationen an den Landgang gekoppelt sein - muss er perspektivisch aber nicht. Eine aquatische Lebensweise wäre über diese Loop und Fortschritt ebenso möglich.

### Phase 2

```mermaid
flowchart LR
    id0[Phase 2] -.-> id1[schlüpft/wird geboren] -- Gruppe vergrößern --> id2[Umgebung erkunden] --> id3[Ressourcen sammeln] --> id4[vor Räubern fliehen] --> id5[Nest bauen] --> id6[Nachwuchs erzeugen] --> id7[Nachwuchs gestalten]
    id7 --> id1
    id7 -.-> id8[Phase 3]
```

Sobald durch "Gruppe vergrößern" eine bestimmte Gruppengröße erreicht ist (Lebewesen, die dem Spieler folgen) und durch "Nachwuchs gestalten" bestimmte Bedingungen erfüllt sind (Vorhandensein bestimmter Organe, wie bspw. Mund für Kommunikation oder eine Drüse im Hirn für telepathische Übertragung etc.) hat der Spieler die Möglichkeit in die nächste Phase aufzubrechen. Sobald er das tut legt er damit die Kooperationsform (akustisch, olfaktorisch, telepathisch) seiner Spezies fest.

Merke: bei allen Punkte von "Umgebung erkunden" bis "Nest bauen" spielt Selektionsdruck eine Rolle. Die direkteste Auswirkung ist "Vor Räubern fliehen" aber im Nestbau steckt für mich bspw. die Suche nach einem geeigneten Nistplatz, der von Naturkatastrophen, Nahrungsangebot und anderen Faktoren bestimmt wird.

### Phase 3

```mermaid
flowchart LR
    id1[Phase 3] -.-> id2[Umgebung erkunden] --> id3[Ressourcen sammeln] --> id4[Ressourcen ausgeben]
    id4 -.-> id5[Neue Einheiten, Gebäude etc. gestalten]
    id4 --> id6
    id5 -.-> id6
    id6[Gegner überwinden] --> id7[Aufstieg]
    id7 --> id2
    id7 -.-> id8[Phase 4a]
```

Bei jedem "Aufstieg" verteilt der Spieler seine *Werte* (*Wert* wie in Ethik und Moral). Mit jeder neuen Stufe (bzw. jedem neuen Zeitalter, um bei den AoE Analogien zu bleiben) erhält der Spieler eine Anzahl an Punkten, die er verteilen kann. Mehr Punkte im selben *Wert* (Militär, Religion, Wirtschaft, Diplomatie, ...) bringen stärkere Upgrades im Tech-Tree, eine breitere Verteilung mehr Vielfalt aber dafür nur die deutlich schwächeren Basis-Upgrades.

Mit einer gewissen Punktzahl bzw. der Kontrolle über den Planeten schaltet der Spieler den "Aufstieg" in Phase 4 frei. Sobald er diesen durchführt legt er damit seine *Werte* endgültig fest.

Merke: Beim Punkt "Neue Einheiten, Gebäude etc. gestalten" sehe ich einen Pain-Point für potentielle Spieler: vielleicht will nicht jeder alle Gebäude, Fahrzeuge etc. selbst gestalten. Das sollten wir durch einen großen Katalog an kuratierten Vorlagen vereinfachen. Hier möchte ich einen Hebel schaffen, indem wir für den Editor, mit dem ja auch die meisten Assets für das Spiel gestaltet werden, direkt eine Steuerung via MCP bauen, damit Agents hier Entwürfe gestalten und unterstützen können.

### Phase 4

#### 4a

```mermaid
flowchart LR

    id0[Phase 4a] -.-> id1[Umgebung erkunden] --> id2[Umgebung beanspruchen und kolonisieren] --> id3[Ressourcen sammeln] --> id4[Ressourcen ausgeben] --> id5[Interaktion mit dem Gegner]

    id5 --> id1

    id5 -.-> id6[Phase 4b]
```

Mit Kontrolle über seinen lokalen Nachbarn schaltet der Spieler eine Form des FTL-Antriebs frei, damit beginnt Phase 4b.

#### 4b

```mermaid
flowchart LR
    id0[Phase 4a] -.-> id1[Umgebung erkunden] --> id2[Umgebung beanspruchen und kolonisieren] --> id3[Ressourcen sammeln] --> id4[Ressourcen ausgeben] --> id5[Interaktion mit dem Gegner] --> id6[Mikro- und Makromanagement]
    id6 --> id1
    id6 -.-> id7[Sieg]
```

Die Phasen 4a und 4b sind strukturell und von den Spielmechaniken her komplett identisch, mit einem Unterschied: in Phase 4a steuert der Spieler in seinem Sonnensystem und den Systemen der solaren Nachbarschaft alles selbst. Er schickt Erkundungstrupps zu Systemen und Planeten, verlegt Flotten (Schlachten passieren automatisch und die Sieger werden auf Basis von Truppenstärke und -eigenschaften und Nachschub etc. "berechnet) und steuert die Bebauung seiner Planeten mit Bezirken usw. komplett selbst.

Mit dem Beginn von Phase 4b bekommt der Spieler die Möglichkeit für Planeten, Sektoren usw. Gouverneure und Verwalter zu bestellen, die diese nach einer von ihm festgelegten Strategie verwalten. (Er kann aber auch Mikromanagement betreiben, die Wahl liegt beim Spieler.)

Durch den FTL-Antrieb kann der Spieler nun in die gesamte Galaxis vordringen und den Sieg erlangen.

## Der fehlende Baustein

Für mich war relativ früh gedanklich klar, dass Kooperationsform, Typus und Ausrichtung einer Spezies den Technologiebaum bestimmen. Wie allerdings die radikalen Ausprägungen einer Spezies, wie die Transformation in ein Maschinenvolk oder der Aufbau einer Spezies, deren ganze Technologie auf Bioformen ("der Schwarm") besteht, entstehen sollen, war mir bisher nicht klar.

Die Lösung habe ich in einem Konzept gefunden, das an die Aufstiegspfade von Stellaris angelehnt ist, deshalb nenne ich das Konzept erstmal so. Über alle Phasen verteilt erhält der Spieler Punkte, die er auf diesen Pfaden verteilen kann, die im übrigen auch Verzweigungen und Abhängigkeiten zueinander haben können. Dort gibt es Basis-Kategorien wie bspw. Biologie, Erfindergeist, Wissenschaft oder Psionik und solche, die in späteren Zeitaltern darauf aufbauen, wie Genetik (baut auf Biologie und Technologie auf). Bestimmte Punktverteilungen schalten mächtige Upgrades im Technologiebaum frei - wie bspw. ein starker Fokus auf Biologie die Möglichkeit, dass alles als Bioformen gebaut wird. Gekoppelt mit anderen Entscheidungen, wie bspw. der Kommunikation via Telepathie wird daraus "der Schwarm" aus meinen Beispielen.

Merke: diese mächtigen Upgrades erscheinen abhängig von der aktuellen Phase. Ein starkes Leveling in Biologie schafft bereits in Phase 2 oder beim Übergang nach Phase 3 die Bioformen frei, der Aufstieg zum Maschinenvolk erfolgt dafür vermutlich viel später, bspw. erst in Phase 4 oder beim Übergang zwischen Phase 3 und 4a. Hierbei gilt natürlich das Balancing: frühe Upgrades bringen möglicherweise einen entsprechend frühen Boost, spätere Upgrades sind zwar schwerer zu erhalten und der Verzicht auf frühe Upgrades macht die frühen Phasen schwerer, dafür haben dann die späteren Upgrades klare Vorteile gegenüber den frühen.
