# Prototyp P1: Schwimmgefühl (03.12.2026)

**Frage:** Fühlt sich die Steuerung „träge und schwimmend“ an, und macht das Spaß?
**Antwort:** ja

## Werte, die sich richtig anfühlen

```json
{
  "thrust": 420,
  "drag": 1.6,
  "turnInertia": 0.65,
  "maxSpeed": 220,
  "current": 45,
  "predatorSpeed": 140
}
```

## Was funktioniert hat

- Steuerung über Maus *und* Tastatur
- Strömung
- Aktivierung des Räubers
- Verfolgung

## Was überrascht hat

- wie schnell dieser einfach Prototyp an den Start gebracht war

## Was nicht funktioniert hat

- ich weiß nicht, ob es beabsichtigt war, aber man kann ja den Aktivierungsradius des Räubers sehen; wenn dieser einen verfolgt behält er die Verfolgung auch noch eine ganze Zeit bei, auch wenn man den Radius bereits verlassen hat

## Folgen für den GDD oder neue Fragen

- Strömungsgeschwindigkeit ist ein interessanter Faktor bei der Gesaltung der Umwelt in Phase 1; unterschiedliche Strömungen spielten sich sehr unterschiedlich und es ist bei starker Strömung deutlich schwerer dem Räuber zu entkommen
- Schub, Drehträgheit, Höchstgeschwindigkeit, ... kurz: alle Faktoren, die die eigene Bewegung beeinflussen, sind gute Stellschrauben für die ersten Upgrades im Technologiebaum
