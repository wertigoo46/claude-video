# NUVIO

**Train Smarter. Live Stronger.** An AI-powered fitness and nutrition app for iOS and Android.

Built with Expo (React Native + TypeScript), Expo Router and Supabase (Postgres, Auth, Storage,
Edge Functions), with AI features served through the Claude API from the server.

| Doc | What's in it |
|---|---|
| [docs/SETUP.md](docs/SETUP.md) | Step-by-step setup for beginners: run the app, create Supabase, add keys |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Requirements analysis, system design, folder structure, schema, dependencies, risks |
| [docs/ROADMAP.md](docs/ROADMAP.md) | The nine build phases and what's done |

## Quick start

```bash
npm install
```

```bash
npx expo start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS), or press `w` for a web preview.

## Quality checks

```bash
npm run check
```

```bash
npm run test:db
```

`check` runs the TypeScript compiler, ESLint and the Jest unit tests. `test:db` applies every
migration to a temporary local PostgreSQL server and runs the Row Level Security test suite.

## Project layout

```
src/app/          routes (screens) only
src/components/   design system: ui/, charts/, icons/, navigation/
src/features/     feature logic and hooks
src/lib/          Supabase client, env, helpers
src/theme/        design tokens
supabase/         migrations, tests, edge functions
```
