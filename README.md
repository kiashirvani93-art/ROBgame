# ROBgame

ROBgame is an early public gaming-platform MVP with a dark neon purple/blue visual identity.

## Current implementation

The Next.js application lives in `apps/web`. The current preview includes:
- Responsive homepage and navigation
- Game discovery with search, category filters, and sorting
- Sample game detail pages
- Clear preview / coming-soon states

The sample catalog is illustrative only. It does not represent real users, play counts, ratings, or published community games.

## Run locally

Requirements: Node.js 20.9+.

```bash
cd apps/web
npm install
npm run dev
```

Open http://localhost:3000.

## Environment

Copy `.env.example` to `.env.local` when Supabase integration is added. Do not commit real credentials.

## Roadmap

1. Connect Supabase Auth and secure profiles.
2. Add protected play flows.
3. Build ROBgame Studio and user-created game publishing in later phases.
