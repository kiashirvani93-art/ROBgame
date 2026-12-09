# ROBgame

ROBgame is a static gaming-platform preview with a dark neon purple/blue visual identity.

## No backend by design

This version is a static website. It does not use a database, server-side API, authentication provider, or custom backend. Game information is stored in source files and included in the generated website.

Because there is no backend:
- Visitors can browse the sample game catalog without creating an account.
- Login and registration are not available.
- Community uploads, online multiplayer, messaging, and shared profiles are not available.
- The sample catalog is illustrative; it does not represent real users, play counts, ratings, or published community games.

## Current features

- Responsive homepage and navigation
- Game discovery with search, category filters, and sorting
- Static game detail pages generated at build time
- Early preview / coming-soon states
- Static export to the `out/` directory

## Run locally

Requirements: Node.js 20.9+.

```bash
cd apps/web
npm install
npm run dev
```

Open http://localhost:3000.

## Build the static website

```bash
cd apps/web
npm run lint
npm run typecheck
npm run build
```

The complete static website is generated in `apps/web/out`. Upload the contents of that folder to any static hosting provider. No environment variables or database setup are required.

## Roadmap

Future features must continue to respect the no-backend requirement unless the project owner explicitly changes that decision. Browser-only features may use local storage, but they will remain local to each visitor's device and will not sync between people.
