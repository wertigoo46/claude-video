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

## ✅ Phase 3: Home dashboard

- Greeting and date, then three live cards, all from the user's own data:
  - **Today:** calorie ring (kcal left, or over in amber), eaten vs target, protein / carbs / fat
    bars, from the `daily_nutrition` view
  - **Body weight:** latest weigh-in, change vs about 30 days earlier (green when it moves toward
    the goal), 14-point trend chart, and **Log today's weight**. Logging recalculates calculated
    targets from the new weight
  - **This week:** completed workouts and minutes, Monday–Sunday bar chart, today's status
    (in progress / done)
- Loading skeletons, empty states that say what will appear, per-card error with retry,
  pull to refresh
- The food diary (Phase 5) and workout tracking (Phase 4) fill the Today and This week cards;
  until then they show honest empty states. AI scan is a labelled Phase 6 placeholder
- Verified: `npm run check` (58 unit tests, incl. week boundaries across time zones and weight
  trends), `npm run test:db`, iOS / Android / web bundles, and browser checks of a user with data
  and a brand-new user against a mocked Supabase API

## ✅ Phase 4: Workout planner and tracking

- **Exercise library:** 43 built-in exercises (chest, back, shoulders, arms, legs, core) with
  step-by-step instructions and tips, search, muscle filters, and private custom exercises
- **Templates:** Push, Pull, Legs, Upper body, Lower body, Full body (gym) and Full body (home, no
  equipment). Read-only; **Copy to my plans** makes an editable copy
- **Plans:** create, edit (name, type, notes, exercises with sets / rep range / rest, reorder,
  remove), duplicate and delete. Saved in one transaction by `save_workout_plan`
- **Live workout** from a plan, a template or empty: elapsed clock, per-set rows with last
  workout's numbers ("Previous"), weight / reps pre-filled from history or the plan, tick to save
  each set straight away (untick to undo), add sets, add or remove exercises mid-workout, rest
  timer with −15 s / +15 s / skip and a vibration when it ends, finish (server clock) or discard.
  Only one workout can run at a time; the Workout tab offers **Resume**
- **History:** finished workouts with duration, sets and volume; a summary per workout with the
  best set; delete. **Per-exercise progress:** best set, estimated 1-rep max (Epley, shown as an
  estimate) and a chart over workouts
- **Exercise pictures:** every built-in exercise shows an anime-style NUVIO character in the start
  and end position (side by side, or one large with Both / Start / End), with the main muscle
  glowing gold. Made by the owner with an AI image tool and cut by `design/exercise-art/crop.py`;
  bundled in the app (about 1.3 MB). Custom exercises show none
- Home's "This week" card now fills from real workouts
- Security: sets can only use exercises the user can see (built-in or their own), plans and
  workouts are private (RLS), and the functions run as the signed-in user
- Verified: `npm run check` (79 unit tests, including a check that each of the 43 built-in
  exercises has a start and end picture on disk), `npm run test:db` (new `workout.test.sql`: library,
  templates, plans, sessions and cross-user isolation), iOS / Android / web bundles, and a
  browser run of the whole flow (copy template → edit → start → log / undo sets → add / remove
  exercises → finish → summary → history → delete; second user sees none of it) against a
  mocked Supabase API
- **Needs from you:** run `20261214000000_workouts.sql` in the Supabase SQL Editor (SETUP.md, step 4)
- AI workout generation is Phase 6

## ✅ Phase 5: Nutrition tracker

- **Food library:** 99 built-in foods with typical per-serving values: about 55 Malaysian dishes
  and drinks (nasi lemak, roti canai, mee goreng mamak, nasi ayam, teh tarik, kopi O, kuih, ...)
  plus everyday staples (rice, eggs, chicken breast, oats, fruit, milk, ...). Read-only
- **Search** (`search_foods`): words in any order, any case, small typos ("nasi lemk"), English
  names, brands; your own foods first. Debounced in the app
- **Food diary** by day and meal (Breakfast, Lunch, Dinner, Snacks): previous / next day, back to
  today, daily summary (calorie ring against the target, protein / carbs / fat bars), kcal per meal
- **Log a food:** amount in servings or grams (grams only when the serving has a weight), quick
  amounts 0.5 / 1 / 1.5 / 2, live totals, meal picker (defaults to the meal for the time of day)
- **Edit an entry** (amount rescales the macros, or move it to another meal) and **remove** it
- **Quick add:** a name and calories (macros optional) for things not in the library
- **Your own foods:** create (also straight from "no results" with the search text as the name),
  edit, delete; a warning when calories don't match the macros. **Recent** and **My foods** lists
- **Copy yesterday's meal** when today's meal is empty (`copy_meal`)
- Every food screen says built-in values are typical and totals are estimates
- History stays fixed: entries copy the food's values, so editing or deleting a food never changes
  past days. Home's "Today" card and a new **Log food** button use the diary
- Security: entries may only point to built-in foods or the user's own foods and scans (trigger),
  diaries and custom foods are private (RLS), functions run as the signed-in user
- Verified: `npm run check` (96 unit tests, incl. serving / gram maths and food form checks),
  `npm run test:db` (new `nutrition.test.sql`: library and calorie consistency, search, diary,
  copy meal, history, cross-user isolation), iOS / Android / web bundles, and a browser run of
  every flow above against a mocked Supabase API (second user sees none of it)
- **Needs from you:** run `20261215000000_nutrition.sql` in the Supabase SQL Editor (SETUP.md, step 4)
- AI food photos are Phase 6

## 🔜 Phase 6: AI Food Scanner and AI Meal Planner

### ✅ 6a: AI Food Scanner

- **Scan a meal** from Home, the Nutrition tab or Add food: take a photo or choose one. The photo
  is shrunk on the phone (longest side 1024 px, JPEG) and uploaded to the user's own folder in the
  private `food-scans` bucket. Nothing is sent to the AI until the user taps **Analyze**
- **`analyze-food` Edge Function** (`supabase/functions/analyze-food`): checks the sign-in and
  that the photo is in the user's own folder, claims one use of the monthly quota, asks Claude
  (`claude-opus-5-5`, vision, strict JSON schema) for each food, portion in grams, calories,
  protein, carbs and fat, a confidence level and a short note, validates the answer, stores it in
  `food_scans` and returns it. The Anthropic key is an Edge Function secret only
- **Review screen:** photo, "AI estimate" and confidence badges, the AI's note, an estimated
  total, and every item editable (name, grams; values rescale from the estimate) or removable.
  **Save** writes one diary entry per item, marked "(AI estimate)" and linked to the scan
- **Honest failures:** without a key the app says AI scanning is not switched on and no photo was
  analyzed (no fake result); busy, declined or unreadable results say so and don't use a scan;
  "no food found" is shown as such
- **Quotas** (`claim_ai_quota`, `ai_quota`): free accounts 10 scans a month, premium (Phase 8) a
  100 fair-use cap, reset on the 1st (UTC); 10 failed scans in a day pause scanning. Two requests
  at once can't both take the last scan (per-user lock). The premium cap is set so a heavy user's
  AI cost (roughly RM0.08–0.26 a scan) stays below what a RM14.90 subscription earns after store fees
- **Cost tracking:** every Claude call (failed ones too, since they are billed) stores its input
  and output tokens and an estimated cost in US dollars (list prices, each model priced
  separately when a fallback model answered). `reports.ai_scan_costs_by_month` and
  `reports.ai_scan_costs_by_user` sum them up; they are readable only in the SQL Editor
- Security: only the server can claim quota or write scans; users read and delete their own scans;
  a diary entry can only link the user's own scan; photos stay in private storage, shown through
  one-hour signed links
- Verified: `npm run check` (109 unit tests, incl. Base64, photo sizing, grams rescaling and error
  messages), `npm run test:db` (new `scanner.test.sql`: quotas, monthly reset, premium cap,
  failure cap, scan isolation, cost reports), `npm run test:functions` (20 Deno tests: sign-in,
  folder checks, quota, missing key, Claude request shape, refusals, errors, token and cost
  recording, Supabase calls; Claude and Supabase
  are local fakes), iOS / Android / web bundles, and a browser run of every flow above against a
  mocked API. **Not yet tested against the real Claude API**: that needs your key (SETUP.md, step 7)
- **Needs from you:** run `20261216000000_food_scanner.sql` and `20261217000000_scan_costs.sql`,
  add the `ANTHROPIC_API_KEY` secret and deploy `analyze-food` (SETUP.md, step 7)

### ⏳ 6b: AI Meal Planner and workout generator

`generate-meal-plan` and `generate-workout` Edge Functions with the same quota system (free: 3 a
month each), saved meal plans that log to the diary in one tap, and generated workout plans that
open in the plan editor.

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
