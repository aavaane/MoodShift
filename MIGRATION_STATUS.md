# Independent deployment migration

This branch starts the Next.js + Supabase migration without changing the existing `main` branch or the live Floot app.

## Included in this first migration slice
- Next.js App Router project configuration and scripts.
- Mobile-first MoodShift landing page using the existing product direction.
- Supabase browser/server client helpers (environment variables required).
- Initial Supabase schema for profiles, private mood check-ins and diary entries, goals, habits, rooms, memberships and messages, with row-level security policies.

## Still to migrate before feature parity
- Rebuild the full Floot UI and all routes/components in Next.js.
- Replace Floot password/OAuth/session endpoints with Supabase Auth flows.
- Replace Floot PostgreSQL/Kysely access with Supabase queries and migrate existing data only after an export and schema mapping.
- Replace Floot realtime channels with Supabase Realtime; add membership/authorization checks for every room event.
- Replace `@floot/ai` with a server-only AI provider integration and rate limits. Never expose provider keys in the browser.
- Migrate file storage, notifications, payments and any other enabled services as required.
- Add tests, accessibility checks, production build, and deployment verification.

## Important safety notes
- No existing user data has been copied or modified.
- No credentials are committed. Set Supabase and AI credentials in the host's secret manager.
- The original Floot app remains the working production version during migration.
- Do not point a production domain at this branch until the migration checklist is complete and verified.
