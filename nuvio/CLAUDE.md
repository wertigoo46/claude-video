# NUVIO app (this folder)

NUVIO is an Expo / React Native fitness and nutrition app. It is unrelated to the Dizzo video
tooling in the parent folder: ignore the parent CLAUDE.md when working in `nuvio/`.
Expo-specific rules are in `AGENTS.md`. Read `docs/ARCHITECTURE.md` and `docs/ROADMAP.md` first.

Rules:
- Routes only in `src/app`. Logic in `src/features` and `src/lib`. All styling from `src/theme`.
- Use the design-system components (`src/components/ui`, `charts`, `icons`). Don't hand-style text.
- No dead buttons. No fake data in feature screens. Sample data lives only in `src/dev/` for the gallery.
- Secrets never go in the app: only `EXPO_PUBLIC_SUPABASE_URL` / `_ANON_KEY`. Any future server
  secret lives in Edge Function secrets. Each Edge Function is one self-contained `index.ts` (pasteable into the
  Supabase dashboard editor), with its tests next to it.
- Every schema change is a new file in `supabase/migrations/` with RLS, plus tests in
  `supabase/tests/` (`rls.test.sql`, or a new `*.test.sql`; each file runs in a fresh database).
- Before saying anything works: `npm run check` and `npm run test:db`, plus a visual check of
  changed screens (web export + Playwright). Edge Functions (none today) get Deno tests next to them.
- No paid AI or other paid third-party APIs. The AI Food Scanner is paused and must not be shown or
  advertised (`docs/AI_SCANNER_RESTORE.md`). Premium features are rule-based, from the user's real
  data and the built-in libraries.
- In sandboxes without access to api.expo.dev, prefix Expo CLI commands with `EXPO_OFFLINE=1`.
- Update `docs/ROADMAP.md` when a phase lands.
