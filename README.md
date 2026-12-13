# Mon Panier

A bilingual grocery and meal-planning app, built with Vue 3 and Vite. Designed for everyday shopping on mobile and desktop, with offline support in the production PWA.

## Features

- Shopping list with supermarket departments, quantities, units, search, completion and undo.
- Three language pairs: French/German (default), German/French and English/German.
- 90 built-in recipes, including 15 desserts; recipe search, favorites and portion scaling.
- Weekly meal plan with consolidated ingredients and optional pantry deduction.
- Custom recipes with editable titles, quantities and preparation instructions.
- Manual unit prices and a shopping budget; totals exclude items without prices.
- Light and dark themes, local persistence, JSON backup/import.

## Getting started

Requires Node.js 20.19+ or 22.12+ (see `package.json` for supported versions).

```sh
npm install
npm test
npm run dev
```

Open the URL printed by Vite. The development server also listens on the local network; use it only on a trusted network. For a production build:

```sh
npm run build
npm run preview
```

The production build includes a generated service worker. For installation and offline use on phones, deploy on HTTPS. No backend, account or paid API is required for the current version.

## Architecture

See [architecture](docs/ARCHITECTURE.md) and [testing](docs/TESTING.md). The UI uses two main sections: Shopping and Recipes. Planning, inventory and budget are secondary views.

## Status and roadmap

Version 0.7 is a local-first prototype. Prices and stock are entered manually; recipe quantities are estimates, not professionally tested recipes. Transferring a weekly plan reserves its pantry quantities by deducting them from available stock. Removing a transferred meal does not reverse those changes. The app does not currently have cross-device sync, native widgets, verified nutritional data or live supermarket prices. These are future extensions, not implemented features.

## Development approach

This is an AI-assisted portfolio project. Code, translation content, generated recipes and design decisions should be reviewed and validated by the developer before publication. Automated domain tests are not a substitute for UI, accessibility and device testing.

## Privacy

Shopping, recipes, prices and preferences remain in local browser storage on the current origin; backups are user-generated JSON files. Do not commit personal backups, credentials or `.env` files. There is no analytics or account system in the current version.
