# NUVIO roadmap

Status key: ✅ done and tested · 🔜 next · ⏳ planned

Each phase ends with type-check, lint, unit tests and database tests passing, plus a visual check
of every new screen. Nothing is marked done until it has been run.

## ✅ Phase 1: Project setup, architecture and design system

- Expo SDK 58 + TypeScript (strict) + Expo Router, `src/app` routes, `@/` import alias
- Design tokens: colours, typography (Inter + Michroma), spacing, radii, motion
- Original NUVIO monogram and wordmark, 28-icon SVG set
- Components: Text, Button (4 variants, loading, disabled), Card, SegmentedControl, TextField
  (with validation), Badge, ListRow, Screen/ScreenHeader/SectionTitle, Empty / Error / Skeleton states
- Charts: ProgressRing (animated, gold gradient), MacroBar, LineChart, BarChart
- Five-tab navigation with a custom NUVIO tab bar. Every tab works
- Design-system gallery (Profile → Design system), using clearly labelled sample data
- Supabase client with Keychain/Keystore session storage and a live connection check
- Full database schema with RLS, storage buckets and triggers. 42 SQL tests prove user isolation
- Verified: `npm run check` (tsc, eslint, 25 unit tests), `npm run test:db` (42 tests),
  bundles for iOS, Android and web, and browser-driven checks of navigation and controls

## 🔜 Phase 2: Onboarding, authentication and user profile

- Supabase Auth: email + password sign-up, sign-in, sign-out, password reset
  (Apple and Google sign-in in Phase 9: Apple requires "Sign in with Apple" if other social logins exist)
- Auth-guarded routes: signed-out users see the welcome and sign-in screens
- Onboarding flow: name, birth date, gender (optional), height, current and target weight,
  activity level, experience, primary goal (metric or imperial input)
- Target calculator: Mifflin-St Jeor BMR × activity factor, goal adjustment, protein by body
  weight, fat floor, carbs from the remainder. Unit-tested
- Profile screen: edit profile and goals, override calorie and protein targets
- TanStack Query + zod for data fetching and validation
- **Needs from you:** a Supabase project (see SETUP.md, steps 3–5)

## ⏳ Phase 3: Home dashboard

Calorie ring, macro progress, today's workout, current weight, weekly activity, quick scan,
all from real data, with loading, empty and error states.

## ⏳ Phase 4: Workout planner and tracking

Built-in exercise library and Push / Pull / Legs / Full-body templates (seed migration),
create, edit and delete plans, live session (sets, reps, weight, rest timer), saved per set,
history, per-exercise progress.

## ⏳ Phase 5: Nutrition tracker

Food diary by meal, food search (trigram), manual entry, add / edit / delete, totals from the
`daily_nutrition` view, built-in food library including Malaysian staples.

## ⏳ Phase 6: AI Food Scanner and AI Meal Planner

Camera and photo upload to a private bucket, an `analyze-food` Edge Function using the Claude API
with a strict JSON schema, an editable estimate screen and Save to Diary. Then `generate-meal-plan`
and `generate-workout`, with quotas enforced on the server.
**Needs from you:** an Anthropic API key stored as a Supabase secret (SETUP.md, step 7).

## ⏳ Phase 7: Progress analytics

Weight log and chart, measurements, consistency, calorie and protein history,
weekly and monthly reports, private progress photos with side-by-side compare.

## ⏳ Phase 8: Subscriptions

RevenueCat with App Store and Google Play products (RM14.90 / month proposed), paywall,
restore purchases, a store webhook (Edge Function) that updates `subscriptions`, and feature gating.
**Needs from you:** Apple Developer and Google Play Console accounts, and a RevenueCat account.

## ⏳ Phase 9: Testing, optimisation, production

Component and end-to-end tests, accessibility pass, performance on low-end Android,
error reporting, privacy policy and account deletion, app icons and splash, EAS build profiles,
store listings, TestFlight / internal testing.
