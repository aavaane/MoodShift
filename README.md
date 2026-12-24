# MoodShift

MoodShift is a mobile-first social connection, emotional wellness, and personal productivity app.

## Live app

The current Floot-hosted web app is published at:

- https://moodshift1617.floot.app

This repository is a source snapshot of the Floot project. It is not yet a standalone npm application.

## Features in the source

- Home and daily mood check-in
- Connect: community rooms, common-problem rooms, argument solver and social features
- Discover: jokes, quotes, facts and topic-based discovery
- My Mind: mood history, diary and reflection tools
- My Growth: goals, habits and planning
- Mood relief, games and wellness tools
- Authentication, session management and realtime messaging endpoints
- Shared responsive UI components and light/dark theme support

## Repository contents

The repository includes the 259 non-internal source files from the Floot project, plus this README. Floot's private `static/__dev/` project notes, prompts, history and database metadata are intentionally excluded. Credentials and environment secrets are not included.

## Original runtime

The source was authored for Floot's runtime and managed services. The original project uses:

- Floot-managed PostgreSQL (`FLOOT_DATABASE_URL`)
- Floot authentication (`JWT_SECRET`)
- Floot brokered OAuth (`FLOOT_OAUTH_CLIENT_ID`, `FLOOT_OAUTH_CLIENT_SECRET`)
- Floot-specific frontend, backend, storage and realtime integrations

The project dependencies recorded in Floot include:

- `bcryptjs` 3.0.3
- `jose` 6.3.1
- `kysely-postgres-js` 3.0.0
- `kysely` 0.28.17
- `nanoid` 6.0.2
- `postgres` 3.4.11
- `react-router` 8.5.3
- `recharts` 3.10.1
- `superjson` 2.2.2
- `zod` 4.6.7

## Validation status

The source was checked in the original Floot project on 24 December 2026:

- Project typecheck: clean
- Automated specs: 4 passed, 0 failed
- Home page preview: rendered on desktop and iPhone-sized viewports

These checks validate the project in Floot's runtime. They do not constitute a standalone build or prove that the app can be deployed directly from this GitHub repository.

## Running outside Floot

A standalone deployment is **not ready yet**. Before using this repository with Vercel, Netlify, or another host, the Floot runtime integrations must be replaced or adapted, including authentication, database access, API routing, storage and realtime services. A conventional package/build configuration and any required public assets must also be supplied and validated. Do not copy secrets into this repository; configure them as deployment environment variables.

For now, use the live Floot app above for the working hosted version, and this repository as the version-controlled source snapshot.


## Independent migration branch

The `migration/next-supabase` branch contains the first standalone Next.js + Supabase migration slice. See [MIGRATION_STATUS.md](./MIGRATION_STATUS.md) for what is included and what still needs to be ported. The `main` branch remains the original Floot source snapshot; the live app is unchanged.
