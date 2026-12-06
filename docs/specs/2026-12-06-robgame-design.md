# ROBgame — Initial Platform Design

**Date:** 2026-12-06  
**Repository:** `kiashirvani93-art/ROBgame`  
**Status:** Approved design for the first implementation phase  
**Scope:** Public website shell and foundational user accounts (MVP)

## 1. Product vision

ROBgame is a public, English-language platform for discovering and eventually creating block-based 3D games. Its visual identity is a dark gaming interface with black backgrounds, neon purple and blue accents, glowing highlights, and blocky 3D-inspired artwork.

The long-term product includes game discovery and play, customizable 3D avatars, a browser-based game editor, publishing and multiplayer, social features, virtual currency, a marketplace, and administration tools. These systems are intentionally not all part of the first implementation.

## 2. First release goals

The MVP will establish a working public website and a secure foundation for accounts.

### Included

- Responsive English-language homepage for desktop, tablet, and mobile.
- Dark visual theme with neon purple and blue accents.
- Main navigation with ROBgame branding, discovery, create entry point, and account actions.
- Hero area combining blocky 3D-inspired visuals, a short value proposition, and calls to action.
- Game discovery sections for popular, new, and recommended games.
- Search interface, category filters, and sorting controls.
- Game cards and a game detail page layout with artwork, description, creator attribution, play action, likes/ratings, and comments presentation.
- Email/password registration and login using Supabase Auth.
- Google sign-in using Supabase Auth, once OAuth credentials and redirect URLs are configured.
- Basic user profile records associated with authenticated accounts.
- Clear authentication-required behavior when a visitor attempts to play a game.
- Accessible loading, empty, validation, and error states.

### Not included in the MVP

- A production 3D game engine or full game editor.
- Multiplayer networking or real-time chat.
- Full avatar customization or a 3D avatar editor.
- ROB Coins, purchases, payments, or a marketplace.
- User-generated game publishing and automated moderation workflows.
- Full friends, groups, and messaging systems.
- A complete operational admin dashboard.

These are future phases and must receive their own designs and implementation plans.

## 3. User experience and page structure

### Homepage

1. **Header:** ROBgame logo, Discover, Create, search access, and Sign in / Sign up.
2. **Hero:** blocky 3D-inspired scene, concise headline, supporting text, Start Playing, and Create a Game.
3. **Popular games:** visually rich game cards.
4. **New games:** recently added entries.
5. **Categories:** examples include Adventure, Racing, Horror, and Simulator.
6. **Recommended games:** a section reserved for recommendation logic; initial entries may use curated catalog data.
7. **Footer:** basic navigation and policy/help links.

The homepage is public and viewable without an account. Starting a game requires an authenticated account.

### Discovery and game pages

Search, categories, and sorting should work against the available catalog data. During the MVP, the catalog may be seeded with clearly identified sample entries; sample entries must not be presented as real community activity or genuine usage statistics.

A game detail page shows its title, artwork, description, creator, and available interaction controls. If a game is not yet playable, its action must communicate that honestly rather than pretending a game session has started.

### Authentication and profile

Users can create an account or sign in with email/password or Google. Authentication state controls access to protected actions. A basic profile is created or retrieved for each authenticated user. Profile fields exposed to the client must not include privileged role controls.

Google OAuth requires configuration in the Supabase project and Google Cloud OAuth settings, including allowed callback and redirect URLs. The application must provide a useful configuration/error message if this provider is not configured.

## 4. Visual and interaction design

- Primary background: near-black / deep navy.
- Accent palette: neon purple and electric blue.
- Cards and panels: dark elevated surfaces with restrained borders and glow.
- Typography: modern, highly readable sans-serif; English interface.
- Buttons: clear primary and secondary hierarchy with visible hover, focus, disabled, and loading states.
- Game artwork: consistent blocky / voxel-inspired visual direction.
- Motion: subtle transitions only; respect reduced-motion preferences.
- Layout: responsive grids that adapt from desktop to tablet and mobile.

The visual direction is inspired by block-based gaming platforms but must use original ROBgame branding and original or properly licensed assets.

## 5. Technical architecture

### Application

- **Next.js:** application framework, routing, server rendering where useful, and API/server-side boundaries.
- **TypeScript:** typed application code.
- **Three.js:** reserved for later 3D scenes and editor work; the MVP may use optimized rendered artwork rather than shipping a game engine.
- **Supabase:** authentication and PostgreSQL data storage.
- **Vercel:** deployment and hosting.

### Suggested application boundaries

- `app/`: routes and page composition.
- `components/layout/`: header, footer, navigation, responsive shells.
- `components/games/`: game cards, catalog sections, filters, and game detail presentation.
- `components/auth/`: sign-up, sign-in, and provider actions.
- `lib/supabase/`: browser/server Supabase clients and auth helpers.
- `lib/data/`: catalog and profile data access.
- `types/`: shared domain types.
- `supabase/`: database migrations and policy definitions.
- `docs/specs/`: product and technical design documents.

Keep UI components separate from data access and authentication logic. Do not place database credentials or privileged operations in browser code.

## 6. Initial data model

The first database migration should define only what the MVP needs.

### profiles

- `id`: UUID, primary key, references the authenticated Supabase user.
- `username`: unique public handle.
- `display_name`: public display name.
- `avatar_url`: optional profile image URL.
- `created_at`: creation timestamp.
- `updated_at`: last update timestamp.

A profile row is created safely for a new authenticated user. Users may update permitted profile fields only; they cannot change their own authorization role through client requests.

### games

A minimal catalog representation may include:

- `id`: UUID.
- `title`: game title.
- `slug`: unique URL-safe identifier.
- `description`: short description.
- `thumbnail_url`: artwork URL.
- `category`: catalog category.
- `creator_id`: nullable profile reference for curated entries.
- `status`: publication state.
- `created_at`: creation timestamp.

If sample catalog content is stored in the database, mark it as sample/curated content and do not invent play counts, ratings, or community comments. More detailed game, rating, comment, publishing, and moderation schemas belong to later designs.

## 7. Data flow

1. A visitor requests the homepage.
2. Next.js renders public layout and obtains catalog data from the approved data layer.
3. Search, filters, and sorting refine the catalog view.
4. When a visitor selects Sign up or Sign in, Supabase Auth handles the authentication flow.
5. After successful authentication, the application obtains the verified user session and reads the matching profile.
6. When an authenticated user requests a protected play action, the server verifies the session before allowing access.
7. Google sign-in follows the configured OAuth redirect flow and returns to an allowed application URL.

The client must never be treated as the authority for identity, ownership, or authorization.

## 8. Security, privacy, and error handling

- Enable Row Level Security (RLS) on user-related tables.
- Users may read public profile fields and update only their own allowed profile fields.
- Never expose the Supabase service-role key or other secrets in client bundles or Git.
- Store local development secrets in ignored environment files and configure production secrets in Vercel.
- Validate and normalize usernames and other user-controlled input on trusted boundaries.
- Protect privileged actions on the server; hiding a button is not authorization.
- Provide clear messages for invalid credentials, duplicate accounts, expired sessions, OAuth configuration failures, and network errors.
- Avoid exposing internal stack traces, database details, or secrets to end users.
- Provide loading, empty, retry, and offline/error states where appropriate.
- Use secure defaults for cookies/session handling through the supported Supabase integration.

Expected environment configuration includes the public Supabase project URL and publishable/anon key. Any service-role secret, if a later server-only operation requires it, must remain server-side and must never be committed.

## 9. Accessibility and performance

- Semantic headings, landmarks, and form labels.
- Keyboard-operable navigation, dialogs, and forms.
- Visible focus indicators and sufficient text contrast.
- Meaningful alternative text for informative artwork.
- Responsive layouts and touch-friendly controls.
- Optimized images and sensible image dimensions.
- Avoid loading Three.js or other heavy 3D dependencies on pages that do not need them.
- Respect reduced-motion settings and avoid unnecessary animation.

## 10. Verification and acceptance criteria

The MVP is ready for review when:

1. The public homepage loads without requiring authentication.
2. The layout works at desktop, tablet, and mobile viewport sizes.
3. The dark purple/blue visual identity is consistent across the homepage and account pages.
4. Search, category filtering, and sorting operate on the available catalog.
5. Sample content is clearly distinguishable from real community content and has no fabricated activity metrics.
6. Email registration, sign-in, sign-out, and session restoration work in a configured Supabase project.
7. Google sign-in works when its provider configuration is present; otherwise the UI reports that configuration is unavailable without breaking email authentication.
8. Protected play actions redirect unauthenticated visitors to sign in and return them to the intended destination after successful authentication.
9. RLS prevents one user from editing another user's profile.
10. No private keys or service-role credentials are present in the repository or client bundle.
11. Forms and navigation are keyboard accessible and expose useful validation and error states.
12. The project has documented local setup and deployment configuration.

## 11. Delivery sequence

1. Establish the Next.js + TypeScript application shell and shared design tokens.
2. Build the responsive homepage, navigation, catalog cards, search, categories, and game detail layout using honest curated/sample content.
3. Configure Supabase and implement email/password authentication and profile creation.
4. Add Google OAuth integration and document provider setup.
5. Add protected play-action behavior and test access control.
6. Run type checks, linting, automated tests, and responsive/manual acceptance checks.
7. Deploy the public MVP to Vercel after required environment configuration is supplied.

## 12. Future phases

- **Phase 2:** richer user profiles and customizable blocky 3D avatars.
- **Phase 3:** ROBgame Studio with visual building tools and a code editor.
- **Phase 4:** saving, testing, reviewing, publishing, and running user-created games.
- **Phase 5:** multiplayer sessions and safe social features.
- **Phase 6:** ROB Coins, avatar marketplace, moderation workflows, and admin analytics.

Each phase requires its own approved design and implementation plan before development begins.
