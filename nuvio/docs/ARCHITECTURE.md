# NUVIO architecture

> Train Smarter. Live Stronger.

This document is the technical plan for NUVIO. It records what we decided and why, so that
later phases (and future developers) build on the same foundations.

---

## 1. Requirements analysis

NUVIO is four products that share one user profile:

| Domain | What it does | Main data | Needs AI? |
|---|---|---|---|
| **Training** | Plans, exercise library, live workout session, rest timer, history | plans, exercises, sessions, sets | No. Premium plans and progression are rule-based |
| **Nutrition** | Food diary by meal, search, manual entry, daily targets | foods, diary entries | No. Premium meal planner is rule-based; the AI scanner is paused |
| **Progress** | Weight, measurements, photos, charts, reports | weight logs, measurements, photos | No (pure analytics) |
| **Account** | Onboarding, profile, goals, subscription | profile, goals, subscription | No |

What this means for the build:

1. **Most of the app is ordinary CRUD with strict privacy.** Every row belongs to one user, so
   Postgres Row Level Security (RLS) does most of the security work.
2. **NUVIO launches with no paid AI services** (decided in Phase 6; the AI Food Scanner is
   paused, see `docs/AI_SCANNER_RESTORE.md`). If AI returns later, it is the riskiest and most
   expensive part: it must run on a server
   (an API key in the app can be extracted by anyone), be metered per user (free vs premium),
   and return structured data that the user can correct before saving.
3. **Daily totals must never drift.** Totals are computed from diary entries by a database view.
   They are never stored as a running counter that can get out of sync.
4. **History must not change when the library changes.** A diary entry copies the food's
   macros at the moment it is logged, and a logged set copies the reps and weight. If a
   food's values are corrected later, past days stay as they were.
5. **Payments go through the stores.** Apple and Google require in-app purchase for digital
   subscriptions. The app never handles card data; the server learns about purchases from
   store notifications and is the only thing that can mark a user premium.

### Visual reference: what we take from it

- Matte black (`#0A0A0B`) background, charcoal cards with a 1px hairline border, champagne gold
  as the **only** accent colour. Gold marks the primary action and the active state on each
  screen, and nothing else.
- Large numeric readouts (620 / 850 kcal) in a ring, with a small label underneath.
- Rounded cards (20 px), pill-shaped segmented controls, a solid gold primary button with dark text.
- A five-item bottom bar with gold for the active tab.
- Our own identity: a geometric **N** monogram and a wide, letter-spaced wordmark. Nothing is
  copied from another app.

---

## 2. System architecture

```
┌──────────────────────────────┐
│  NUVIO app (Expo / RN / TS)  │  iOS · Android · (web for development)
│  Expo Router screens         │
│  Design system components    │
│  Data hooks (TanStack Query) │──── supabase-js (anon key + user JWT) ────┐
└──────────────┬───────────────┘                                            │
               │ invoke('analyze-food')                                     │
               ▼                                                            ▼
┌──────────────────────────────┐        ┌───────────────────────────────────────┐
│ Supabase Edge Functions      │        │ Supabase Postgres                      │
│ (Deno, server-side secrets)  │───────▶│  tables + RLS + views + triggers       │
│  analyze-food                │        │ Supabase Auth (email, Apple, Google)  │
│  store-webhook (IAP)         │        │ Supabase Storage (private buckets)    │
│                              │        └───────────────────────────────────────┘
└──────────────┬───────────────┘
               │ ANTHROPIC_API_KEY (server secret only)
               ▼
        Claude API (vision + structured JSON output)
```

### Key decisions

| Decision | Choice | Why |
|---|---|---|
| App framework | **Expo SDK 58 + React Native 0.88 + TypeScript (strict)** | One codebase for iOS and Android. EAS builds in the cloud, so no Mac is required to ship to iOS. |
| Navigation | **Expo Router** (file-based, `src/app/`) | Deep links and typed routes for free. Tabs live in the `(tabs)` group. |
| Backend | **Supabase** (Postgres, Auth, Storage, Edge Functions) | Real SQL with relationships and RLS, plus auth and storage in one service. Usable on the free tier until launch. |
| Server state | **TanStack Query** (added in Phase 2) | Caching, loading and error states, retries and offline-friendly refetching. Avoids hand-written `useEffect` fetching. |
| Local UI state | **Zustand** (added in Phase 4, for the live workout session) | Small. The active workout must survive screen changes. |
| AI | **None at launch.** If restored: Claude API called **only from Edge Functions** | Multimodal, so one model reads food photos and writes plans. Structured outputs (`output_config.format`) return JSON that matches our schema, which the server validates before use. |
| Charts | **react-native-svg** with our own small chart components | We need rings, bars and a line chart. Writing them on top of SVG keeps the bundle small, matches the design exactly and works on web for previews. If we later need complex interactive charts, we add `victory-native`. |
| Icons | Our own SVG icon set (`src/components/icons`) | Part of NUVIO's identity. No icon font to load. |
| Fonts | **Inter** (UI and numbers), **Michroma** (wordmark and display only) | Inter has tabular figures, so numbers don't jitter as they change. Michroma gives the wide, technical wordmark. |
| Payments | **RevenueCat** on top of StoreKit / Play Billing (Phase 8) | Handles receipt validation, renewals, grace periods and region pricing. Its webhook updates our `subscriptions` table. |
| Secrets | `EXPO_PUBLIC_*` holds **only** the Supabase URL and the public anon key. Everything else is an Edge Function secret. | Anything bundled into the app is public. The anon key is safe because RLS protects the data. |

### Why AI would go through Edge Functions (scanner paused; kept as the design to restore)

The app calls `supabase.functions.invoke('analyze-food', { body: { imagePath } })`. The function:

1. Verifies the user's JWT, so it knows who is asking.
2. Checks the quota: free users get N scans a month, premium users get a fair-use cap, counted
   from `ai_usage`.
3. Downloads the photo from the private `food-scans` bucket (it never accepts arbitrary URLs).
4. Calls Claude with a strict JSON schema: food items, estimated grams, kcal, protein, carbs,
   fat, a confidence score and a note.
5. Validates the result, stores it in `food_scans`, records usage and returns it.

The app shows the result as an **estimate** that the user can edit, and only "Save to Diary"
writes a diary entry. If `ANTHROPIC_API_KEY` is not configured, the function returns a clear
`ai_not_configured` error and the UI says so. There is no fake result.

---

## 3. Folder structure

```
nuvio/
├── app.json                  Expo config (name, icons, bundle ids, plugins)
├── .env.example              Public env vars the app needs (copy to .env)
├── docs/                     Architecture, roadmap, setup guide for beginners
├── supabase/
│   ├── migrations/           SQL migrations (schema, RLS, storage, seed library)
│   ├── functions/            Edge Functions (Deno): analyze-food (Phase 6); planners, store webhook later
│   └── tests/                SQL tests that prove RLS isolation
├── scripts/                  Developer scripts: local DB tests, Edge Function tests (Deno)
└── src/
    ├── app/                  ROUTES ONLY (Expo Router)
    │   ├── _layout.tsx       Root: fonts, providers, auth guards (Stack.Protected)
    │   ├── (auth)/           Welcome · sign up · sign in · forgot password (signed out only)
    │   ├── onboarding.tsx    Six-step setup (signed in, not yet onboarded)
    │   ├── settings/         Personal details · goal and activity · daily targets
    │   ├── log-weight.tsx    Log or update today's weight
    │   ├── premium.tsx       Free vs Premium, the user's plan (no purchases until Phase 8)
    │   ├── history/          All weigh-ins · nutrition history (from the Progress tab)
    │   ├── meal-plans/       Premium meal planner: saved plans · new plan · plan view (log to diary)
    │   ├── programs/         Premium training programmes: list · builder · programme view
    │   ├── analytics/        Premium trends (3 months · 1 year · all time) · reports list · one report
    │   ├── training/         Plans (view, edit) · exercise library + detail · custom exercise ·
    │   │                     live workout (session/[id]) · history (list, summary)
    │   ├── food/             Add food (search, recent, my foods) · log/[id] · entry/[id] ·
    │   │                     quick add · create / edit food
    │   ├── (tabs)/           Home · Workout · Nutrition · Progress · Profile
    │   └── design-system.tsx Component gallery (development only)
    ├── components/
    │   ├── ui/               Design-system primitives (Text, Button, Card, ...)
    │   ├── charts/           ProgressRing, BarChart, LineChart
    │   ├── icons/            SVG icon set + NUVIO logo
    │   └── navigation/       Custom bottom tab bar
    ├── features/             Feature modules (Phase 2+): hooks, API calls, feature components
    │   ├── auth/  profile/  dashboard/  workout/  nutrition/  progress/  subscription/  mealplan/  program/  analytics/
    │   │   (workout/demo: start / end pictures of the 43 built-in exercises, bundled from
    │   │    assets/exercises; source sheets and crop script in design/exercise-art)
    ├── lib/                  Supabase client, env, formatting, pure helpers
    ├── theme/                Design tokens: colours, typography, spacing, radii, motion
    └── types/                Database types (hand-written for now, same shape as `supabase gen types`)
```

Rules:
- `src/app` holds screens only. Logic lives in `features/*` and `lib/*`, so it can be tested.
- Feature modules never import from each other's internals. Shared pieces move to `components/` or `lib/`.
- Every colour, size and font comes from `theme/`. No magic numbers in screens.

---

## 4. Database schema

The full SQL is in `supabase/migrations/`. Summary:

```
auth.users (Supabase)
   │ 1:1
   ▼
profiles ──1:N── fitness_goals (one active)          subscriptions (1 per user, server-written)
   │                                                 ai_usage (server-written, for quotas)
   ├──1:N── workout_plans ──1:N── workout_plan_exercises ──N:1── exercises (system + user)
   ├──1:N── workout_sessions ──1:N── workout_sets ──N:1── exercises
   ├──1:N── food_diary_entries ──N:1── foods (system + user)      ──▶ view daily_nutrition
   │                         └─N:1── food_scans (AI results, photo path)
   ├──1:N── meal_plans ──1:N── meal_plan_items
   ├──1:N── favourite_foods ──N:1── foods (built-in or own)
   ├──1:N── weight_logs          (unique per user per day)
   ├──1:N── body_measurements    (unique per user per day)
   └──1:N── progress_photos      (files in private bucket progress-photos/<uid>/...)
```

| Table | Purpose | Notable rules |
|---|---|---|
| `profiles` | Name, birth date, sex for BMR, height, units, timezone, onboarding state | Created automatically by a trigger on sign-up |
| `fitness_goals` | Goal (lose / maintain / gain), target weight, activity, experience, kcal and macro targets | At most one active goal per user (partial unique index). `targets_source` = calculated or custom |
| `exercises` | Exercise library | `owner_id IS NULL` = built-in library, readable by everyone signed in. Users can add their own |
| `workout_plans` / `workout_plan_exercises` | Templates (Push / Pull / Legs / Full body) and user or generated (Premium) plans | Built-in templates have `user_id IS NULL` |
| `training_programs` | Premium weekly programmes | Built in the app from the exercise library (rule-based). Saved only through `save_training_program()`; each day is a `workout_plans` row with `program_id` and `program_day`. Insert needs Premium (policy) |
| `workout_sessions` / `workout_sets` | A performed workout and each set | Sets copy reps and weight. Volume and PRs are computed from these |
| `foods` | Food database | Built-in + user foods. Trigram index for fast fuzzy search |
| `food_diary_entries` | What the user ate, per meal and day | Macros are snapshotted. Totals come from the `daily_nutrition` view |
| `food_scans` | Every AI analysis (unused while the scanner is paused) | Users can read their own. Only the server writes them |
| `meal_plans` / `meal_plan_items` | Saved Premium meal plans | Built in the app from the food library (rule-based). Saved only through `save_meal_plan()`, which checks Premium and computes every value from `foods`. Ingredients stored as JSON |
| `weight_logs`, `body_measurements`, `progress_photos` | Progress tracking | One row per user per day for weight and measurements |
| (functions) `analytics_series()`, `analytics_lifts()` | Premium trends and reports | Read-only sums over the user's own sessions, sets, diary and weigh-ins, in the profile's time zone. SECURITY INVOKER (RLS applies) and they call `require_premium()` first. Nothing is stored |
| `subscriptions` | Plan and status mirrored from the stores | Users can **read** only. Written by the store webhook with the service role |
| `ai_usage` | One row per AI call | Used for quotas. Users can read their own usage |
| `reports.*` views | AI cost per month and per user, from the tokens stored on `food_scans` | Not exposed through the API; SQL Editor only |

Security model:
- RLS is **enabled on every table**. Each policy compares `user_id` with `auth.uid()`.
- Shared libraries (`exercises`, `foods`, `workout_plans` templates) are readable when
  `owner_id`/`user_id` is null, and writable only by their owner.
- `subscriptions`, `ai_usage` and `food_scans` have no insert or update policy for users, so
  only server code using the service role can change them. A user cannot make themselves premium.
- Premium is decided only by the database (`is_premium`, read by the app through `my_plan()`).
  Premium-only actions call `require_premium()` (error `premium_required`, SQLSTATE NV403), and
  meal plans can only be created or changed by Premium accounts (trigger). Nothing is deleted
  when Premium ends. Owner tools for promotional access live in the `nuvio_admin` schema, which
  the API does not expose.
- Storage buckets are private. A user can only touch files under a folder named after their own user id.
- Validation is done in the database (check constraints on ranges, non-negative macros, enums),
  so bad data is rejected even if the app has a bug.

---

## 5. Dependencies

Installed in Phase 1:

| Package | Purpose |
|---|---|
| `expo`, `react-native`, `react` | Runtime |
| `expo-router`, `react-native-screens`, `react-native-safe-area-context`, `expo-linking`, `expo-constants` | Navigation |
| `expo-font`, `@expo-google-fonts/inter`, `@expo-google-fonts/michroma`, `expo-splash-screen` | Typography, splash |
| `react-native-svg` | Icons, logo, rings and charts |
| `expo-haptics` | Subtle feedback on primary actions |
| `@supabase/supabase-js`, `expo-secure-store`, `@react-native-async-storage/async-storage` | Backend client with secure session storage |
| `react-native-web`, `react-dom`, `@expo/metro-runtime` | Web build for quick previews and screenshots |
| dev: `typescript`, `jest`, `jest-expo`, `@types/jest`, `eslint`, `eslint-config-expo` | Type-checking, tests, lint |

Added in later phases (always via `npx expo install`):
`@tanstack/react-query` (P2), `zod` (P2, form and API validation), `zustand` (P4),
(`expo-image-picker` + `expo-image-manipulator` were added for the scanner in P6 and removed when it was paused),
`react-native-purchases` (P8, RevenueCat), `expo-notifications` (optional, rest timer and reminders).

---

## 6. Potential technical challenges

| Challenge | Mitigation |
|---|---|
| **AI nutrition accuracy.** Portion size from a photo is guesswork, and sauces and oil are invisible. | Always labelled "estimate". Show a confidence level, let the user change grams per item, and recompute macros from per-100 g values so edits stay consistent. |
| **AI cost and abuse** | Server-side quotas from `ai_usage`, image downscaling on the device (~1024 px JPEG) before upload, and a monthly fair-use cap for premium. |
| **Store review rules for subscriptions** | Real IAP only (RevenueCat). Restore Purchases button, clear terms and a link to manage the subscription. No external payment links. |
| **Health-data privacy (PDPA Malaysia, GDPR EU)** | RLS everywhere, private buckets, an account deletion flow that cascades (required by Apple), and a privacy policy (listing any AI processor if AI is restored). |
| **Food database coverage** | Start with a curated built-in library (incl. Malaysian staples such as nasi lemak, roti canai and teh tarik), plus user foods. Later: licensed databases (USDA FoodData Central, Open Food Facts for barcodes). |
| **Units and locales** | Store metric in the database and convert in the UI. Store dates as the user's local calendar date (`logged_on date`) so "today" is right across time zones. |
| **Workout session robustness** (app killed mid-workout) | Each completed set is written to the database immediately, and the in-progress session is restored on launch. |
| **Native modules vs Expo Go** | Use Expo Go for early phases. Camera and IAP require a development build (`eas build --profile development`), which the setup guide explains. |
| **Performance on low-end Android** | Flat cards (no heavy blur), memoised list rows, SVG charts with few nodes, images downscaled. |

---

## 7. Development roadmap

See [`ROADMAP.md`](./ROADMAP.md) for the phase checklist and current status.
