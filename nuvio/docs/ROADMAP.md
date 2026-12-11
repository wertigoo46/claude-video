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

## ✅ Phase 2: Onboarding, authentication and user profile

- Supabase Auth: email + password sign-up, sign-in, sign-out, password reset with an emailed code
  (Apple and Google sign-in in Phase 9: Apple requires "Sign in with Apple" if other social logins exist)
- Route guards with `Stack.Protected`: signed out → Welcome / sign-in; signed in but not set up →
  onboarding; set up → the app. Signed-out users can't reach app screens by URL
- Six-step onboarding: name, birth date (13+), gender (optional), metric or imperial height and
  weight, activity, experience, goal, optional target weight, then a review of the calculated
  targets with an optional calorie / protein override. Saved in one transaction by the
  `complete_onboarding` database function
- Target calculator: Mifflin-St Jeor BMR × activity factor, goal adjustment, safety floors, protein
  by body weight, fat floor, carbs from the remainder. Shown as estimates
- Profile tab: account card, daily targets, personal details, goal and activity, sign out.
  Editing details recalculates calculated targets; changing goal recalculates and logs a
  weigh-in; custom targets can be set or reset to calculated
- TanStack Query for server data, zod and form validators with friendly error messages
- Verified: `npm run check` (tsc, eslint, 47 unit tests), `npm run test:db` (43 RLS + 19 onboarding
  tests, run like a new Supabase project: no automatic table privileges), iOS / Android / web bundles, and a browser-driven run of the whole flow (sign-up →
  onboarding → profile edits → sign-out → sign-in) against a mocked Supabase API
- **Needs from you:** run the new migration and turn off Confirm email (SETUP.md, steps 4–6)
- **Open item:** password reset by code needs custom SMTP before the Reset Password email template
  can be edited (Supabase restriction). Planned with the launch setup in Phase 9

## 🔜 Phase 3: Home dashboard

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
