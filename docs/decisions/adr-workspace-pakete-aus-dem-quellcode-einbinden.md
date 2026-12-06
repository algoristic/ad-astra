# Workspace-Pakete werden ohne Vorab-Build direkt aus dem Quellcode eingebunden

Der Architektur-Spine hatte offen gelassen, ob die Angular-CLI `core` und `render` direkt aus dem Quellcode einbinden kann, auch mit einem Einstiegspunkt je Phase. Andernfalls müssten die Pakete vorher gebaut werden. Story 1.1 hat das am 2026-12-05 mit einer Probe geklärt: Angular CLI 22.3.0, TypeScript 6.0.3, pnpm 12.27.0, Node 26.14.0 ([Plan 1.1](../../_bmad-output/initiative-ad-astra-mvp/tickets/epic-regelkern-und-durchstich/tickets/story-ein-durchlauf-startet-als-graue-zelle-in-phase-1-plan.md), _Design Notes_ „Angular-Probe“).

Entschieden wurde Folgendes:

- Die `exports` der Pakete zeigen auf die `.ts`-Quellen, zum Beispiel `".": "./src/index.ts"` und `"./p1": "./src/p1.ts"` bis `"./p4a"`. Ein Vorab-Build entfällt.
- Daraus folgen drei Bedingungen:
  - Relative Importe stehen ohne `.ts`-Endung, weil der Angular-Compiler `allowImportingTsExtensions` ablehnt (TS5096).
  - `ng serve` braucht `prebundle.exclude` für `@ad-astra/core`, `@ad-astra/render` und `@ad-astra/content` (`packages/app/angular.json`), sonst scheitert die Vite-Vorab-Bündelung an den Importen ohne Endung.
  - `packages/app` hängt direkt von `pixi.js`, `pure-rand` und `zod` ab, weil pnpm isoliert und `ng serve` die nackten Importe aus `core` und `render` sonst nicht auflöst (_Implementation Notes_).

Die Begründung kommt aus dem Ergebnis der Probe: Ohne Build-Schritt legt `ng build` jeden Phasen-Import als eigenen Lazy-Chunk ab, und Code, den die Phasen aus `core` teilen, landet in einem gemeinsamen Chunk.

Eingeführt in Commit 7404ae3 (Story 1.1).
