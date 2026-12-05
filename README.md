# ad-astra

## Entwicklung

Voraussetzungen: Node.js laut `.nvmrc` (26.14.0, z. B. `nvm use`) und pnpm 12 (`corepack enable` oder eigene Installation).

```sh
pnpm install
pnpm start          # Dev-Server der App (ng serve), http://localhost:4200/
```

Skripte im Wurzelverzeichnis:

| Skript              | Wirkung                                                                |
| ------------------- | ---------------------------------------------------------------------- |
| `pnpm typecheck`    | Typprüfung aller Pakete (`strict`), inklusive Typtests                 |
| `pnpm format:check` | Formatierung prüfen (Prettier); `pnpm format` formatiert               |
| `pnpm lint`         | ESLint mit den Regeln aus _Durchsetzung der Konventionen_              |
| `pnpm test`         | Vitest-Projekte `core`, `content`, `app`, `conventions`                |
| `pnpm build`        | Produktions-Build der App mit `--base-href=/ad-astra/`                 |
| `pnpm e2e`          | Playwright-Rauchtest gegen den Produktions-Build (vorher `pnpm build`) |

Pakete: `packages/core` (Regelkern), `packages/content` (Startwerte als JSON), `packages/render` (PixiJS), `packages/app` (Angular). Die CI (`.github/workflows/ci.yml`) prüft, baut, testet und veröffentlicht `main` auf GitHub Pages. Das FPS-Overlay ist im Entwicklungsmodus an und im Produktions-Build mit `?overlay=1` zuschaltbar.
