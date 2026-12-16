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
  until then they show honest empty states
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
- Personalised workout plans are Premium (Phase 7)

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

## ✅ Phase 6: Free and Premium restructure

NUVIO launches with no paid AI services. Free stays genuinely useful for everyday tracking;
Premium (RM14.90 / month) adds personalised planning and deeper analytics, all built from the
user's own data and the built-in exercise and food libraries.

### ✅ 6.1: AI Food Scanner paused

- The scanner (built and tested as Phase 6a in commits `5dc56a7` and `aa61de5`) is removed from
  the app: no scan screens, no "AI Food Scanner" cards on Home or Nutrition, no "Scan a photo"
  button on Add food, and no mention on the Welcome screen or in the Premium description
- The `analyze-food` Edge Function (the only code that called the Claude API), its Deno tests and
  the photo packages (`expo-image-picker`, `expo-image-manipulator`) are removed. No code in NUVIO
  calls a paid API
- Kept: the food database and nutrition tracker, and the scanner's database tables and functions
  (unused, cost nothing; their tests still run). How to restore it later as a Premium feature:
  `docs/AI_SCANNER_RESTORE.md`
- Upcoming-feature cards now describe the real Premium plan (personalised workout plans, meal
  planner from the food database) without AI claims
- Verified: `npm run check` (96 unit tests), `npm run test:db` (all suites), iOS / Android / web
  bundles, and a browser check that no scanner entry point is left
- **Needs from you:** only if you set the scanner up earlier, delete the `analyze-food` function
  and the `ANTHROPIC_API_KEY` secret (SETUP.md, step 7)

### ✅ 6.2: Subscription foundation

- **The server decides who is Premium** (`is_premium`): renewing or in the store grace period
  until the period ends; a cancelled subscription stays Premium until the paid period ends;
  expired, billing problems and past end dates are Free. The app reads the user's own status
  with `my_plan()` and never decides on its own. `is_premium(uid)` is no longer callable by
  users, so nobody can check whether someone else is Premium
- **One Premium gate on the server:** `require_premium()` raises `premium_required`
  (SQLSTATE NV403), which the app shows as "This needs NUVIO Premium". Phase 7 features use it
- **Meal plans are protected:** creating or changing a meal plan needs Premium (database trigger,
  so hiding a button is never the only protection). Reading and deleting saved plans always work
- **Data is kept when Premium ends:** nothing is deleted or hidden; saved plans become read-only
  and open again on resubscribe
- **Profile → Plan card:** Free, Premium (with end date, "granted by NUVIO" for promotional
  grants, renews / won't renew for store subscriptions) or Premium ended
- **Premium page:** the user's plan, what Premium adds (each marked "Coming soon" until it is
  built in Phase 7), what Free always includes, the planned RM14.90 / month price, and a clear
  note that subscriptions open at the store launch and nothing can be charged now. **There is no
  purchase button and no fake payment**
- `PremiumGate` / `LockedFeature` components for Phase 7 screens (shown in the gallery)
- **Owner tools** (SQL Editor only, not reachable from the app): `nuvio_admin.grant_premium`
  and `nuvio_admin.end_premium` for promotional test access. They never overwrite or end a store
  subscription
- Verified: `npm run check` (106 unit tests, incl. plan wording, "the app never grants Premium on
  its own", no AI claims, and the Premium error), `npm run test:db` (new `subscription.test.sql`,
  40 tests: Free by default, the gate, meal plan protection, cancelled / grace / billing / expiry
  rules, owner tools, isolation between users, data kept after Premium ends and editable again
  after resubscribing), iOS / Android / web bundles, and a browser run of the Profile card and
  Premium page as Free, promotional Premium and ended Premium
- **Needs from you:** run `20261218000000_subscriptions.sql` (SETUP.md, step 4). To try Premium,
  see SETUP.md, step 8

### ✅ 6.3: Complete the Free plan

- **Favourite foods:** a star on every food screen; a **Favourites** list in Add food (next to
  Recent and My foods) for one-tap logging. Built-in foods and the user's own foods can be
  starred, never another user's; deleting an own food removes it from favourites. Unlimited and
  free (`favourite_foods` table with RLS)
- **Progress tab** (replaces the placeholder), the last 30 days from the user's own data:
  - **Body weight:** latest weigh-in, change, 30-day chart, log or update today's weight, and
    **All weigh-ins** (every entry with the change since the one before)
  - **Training:** finished workouts, workouts a week, active days, time, working sets and volume,
    linking to the existing workout history
  - **Nutrition:** average calories, protein, carbs and fat over the logged days against the
    targets, days within 10% of the calorie target, a 14-day calorie chart with the target line,
    and **Nutrition history** (daily totals of every logged day, 60 at a time)
  - Honest empty states when there is no data yet; long-range trends are labelled as Premium
    (Phase 7)
- The Premium page's "Free, always" list now includes favourites and the progress overview
- Verified: `npm run check` (115 unit tests, incl. 30-day windows across month boundaries,
  training and nutrition averages, calorie bars and weigh-in changes), `npm run test:db` (new
  `favourites.test.sql`: own and built-in foods only, no duplicates, isolation, cascade on
  delete, Free accounts), iOS / Android / web bundles, and a browser run of the Progress tab,
  both history screens and starring / un-starring a food, plus a second user who sees none of it
- **Needs from you:** run `20261219000000_favourite_foods.sql` (SETUP.md, step 4)

## ✅ Phase 7: Premium features (no AI, no paid APIs)

### ✅ 7.1 Meal planner

- **Plans from the built-in food library** (33 everyday foods in 32 meal templates: Malaysian
  plates, home cooking, simple staples). Rule-based in the app (`features/mealplan/generate.ts`):
  each meal's portions are tuned in realistic steps (e.g. half servings, at most 4 eggs, at most
  1.5 plates) so the day lands close to the user's own calorie, protein, carb and fat targets.
  Tested: every day within ±8% of the calorie target and protein no more than 15% under
- **Options:** 1, 3 or 7 days; 3 meals or 3 meals + snack; Everything, No beef, No seafood or
  Vegetarian. "Generate another" gives a different plan; **Swap** replaces one meal with the
  next-best option for that day (it cycles through every option)
- **Save as many plans as you like** with a name. Saving goes through `save_meal_plan()`: the app
  sends only food ids and servings, and the database checks Premium, reads each food (only
  built-in or the user's own) and computes every value itself, all in one step
- **Plan view:** day by day, totals against the targets, each meal with its foods and amounts.
  **Log a meal or a whole day to today's diary** in one tap (entries can be edited there).
  Delete a plan (food already logged stays in the diary)
- **Nutrition tab → Plan ahead → Meal plans** (marked Premium)
- **Free accounts** see what the planner does and the way to Premium; no plan can be made
- **When Premium ends:** saved plans stay listed, readable and loggable, and can be deleted; new
  plans and changes need Premium again (checked on the server)
- Values are labelled as typical estimates, not medical advice
- Verified: `npm run check` (127 unit tests, incl. 12 planner tests: templates use real library
  foods, targets met, diets respected, realistic portions, same seed gives the same plan, swap),
  `npm run test:db` (new `mealplanner.test.sql`, 19 tests: Free can't save, values computed on
  the server, bad input rejected without half-saved plans, isolation between users, plans kept
  after Premium ends), iOS / Android / web bundles, and a browser run (29 checks: Free locked,
  create / swap / 3-day plan / save, log a meal and a day, Premium ended, a second user sees
  nothing, delete)
- **Needs from you:** run `20261220000000_meal_planner.sql` (SETUP.md, step 4)

### ✅ 7.2 Personalised programmes and progression suggestions

- **Programme builder** (`features/program/generate.ts`, rule-based, no AI): from the user's
  goal and experience (their saved goal) plus training days a week (2 to 6), time per workout
  (30, 45, 60 or 75 min) and equipment (full gym, dumbbells, bodyweight). Splits: 2 days full
  body A/B; 3 days full body A/B/C for beginners, push / pull / legs otherwise; 4 days upper /
  lower; 5 days upper / lower + push / pull / legs; 6 days push / pull / legs twice (bodyweight
  uses full body and upper / lower days). Each day fills movement slots (squat, hinge, press,
  row, ...) with library exercises the equipment allows until the time is used up; "B" days
  use different exercises. Sets, reps and rest follow the goal and experience (e.g. heavy
  barbell lifts 5–8 reps for experienced lifters building muscle, accessories 10–15).
  **Swap** any exercise for another of the same movement; a suggested week (e.g. Mon · Wed · Fri)
- **Save:** `save_training_program()` checks Premium (and the table's insert policy checks it
  again) and writes the programme and every day at once. **Each day becomes an ordinary
  workout plan**, so it starts, edits and tracks like any plan
- **Programme view:** goal, schedule and equipment, the next day to train (moves on after each
  finished workout of the programme), the week, the days, delete (workouts already done stay in
  the history)
- **Progression suggestions** (`features/program/progression.ts`) on every plan and in the live
  workout, from the user's own logged sets ("double progression"): every planned set reached the
  top of the rep range → add weight (step by equipment and muscle, in kg or lb); two workouts in
  a row under the range at the same weight → about 10% lighter; otherwise keep the weight and
  aim for one more rep; bodyweight at the top of the range → make it harder; nothing logged →
  says so. In the live workout the suggested weight and reps are pre-filled. Worked out on the
  phone from data the user already owns; nothing new is stored
- **Workout tab → Programmes** (marked Premium for Free accounts). Programme days are listed
  with their programme, not again under My plans
- **Free accounts** see what programmes and suggestions do and the way to Premium
- **When Premium ends:** programmes stay, and their days can still be trained, edited and
  deleted; building a new programme and suggestions need Premium again
- Programmes and suggestions are labelled as general guidance, not medical advice
- Verified: `npm run check` (145 unit tests, incl. 18 for programmes: every combination of goal,
  experience, equipment, days and time builds full days within the time, equipment respected,
  splits, sets / reps rules, swap, and every progression rule incl. pounds), `npm run test:db`
  (new `programs.test.sql`, 27 tests: Free can't save even around the function, one plan per
  day, validation without half-saved programmes, isolation between users, trainable and
  editable after Premium ends, delete keeps history), iOS / Android / web bundles, and a
  browser run (34 checks: Free locked and no suggestions, Premium suggestions from real sets
  and pre-filled weights, build / swap / rebuild / save, train day 1 → next is day 2, Premium
  ended, a second user sees nothing, delete)
- **Needs from you:** run `20261221000000_training_programs.sql` (SETUP.md, step 4)

### ✅ 7.3 Advanced analytics and reports

- **Worked out on the server** from the user's own rows: `analytics_series()` adds up workouts,
  active days, working sets, volume, minutes, food days, average kcal and protein, days near the
  calorie target, days that hit protein and weigh-ins per week, month, quarter or year (in the
  profile's time zone); `analytics_lifts()` gives each exercise's sets, volume and estimated
  1-rep max (Epley) at the start, the end and its best, plus the best before the period. Both
  check Premium themselves (NV403) and only read the signed-in user's data. Nothing new is stored
- **Trends** (Progress tab → Long-range trends → Trends): 3 months (13 weeks), 1 year (12 months)
  or all time. Training: workouts and rate per week, consistency (weeks with a workout), current
  streak, time, sets, volume, a bar chart per week / month / quarter / year, and the change vs the
  13 weeks or 12 months before. Strength: estimated 1RM trend of the most-trained exercises.
  Muscle balance: working sets per main muscle. Nutrition: average kcal against the target,
  protein, days that hit protein and days within 10% of the target, a chart. Body weight: trend
  line, change, rate per week, distance to the target weight
- **Reports** (Progress tab → Reports): the last 12 weeks or months, each with a one-line summary;
  a report shows the period against the one before, personal records (a higher estimated 1RM than
  anything logged before), top exercises, eating against the targets and body weight
- **Too little data is shown as such** ("Nothing logged", "weigh in during two different weeks
  ...", "do an exercise twice ..."): nothing is estimated without the user's data. Estimated
  1RMs and food values are labelled as estimates
- **Free accounts** keep the 30-day overview and every history list; Trends and Reports show
  what they do and the way to Premium, and the app makes no analytics request
- **When Premium ends:** Trends and Reports lock (the server refuses too); nothing is deleted and
  everything opens again on resubscribe
- Verified: `npm run check` (163 unit tests, incl. 17 for analytics: ranges, buckets, labels,
  report windows, summaries weighted by logged days, consistency and streak, weight trend,
  comparisons, strength trends, muscle balance, personal records), `npm run test:db` (new
  `analytics.test.sql`, 29 tests: totals and averages checked by hand, warm-ups left out, the
  user's time zone, week / month / quarter / year / all time, bad input, Free and signed-out
  refused, isolation, locked after Premium ends and open again on resubscribe), iOS / Android /
  web bundles, and a browser run (31 checks: Free locked with no requests, 3 months / 1 year /
  all time figures, strength trend, weekly and monthly reports with a PR, empty and bad links,
  Premium ended, resubscribed, a second user sees nothing)
- **Needs from you:** run `20261222000000_analytics.sql` (SETUP.md, step 4)

## ⏳ Phase 8: Real payments

RevenueCat with App Store and Google Play products (RM14.90 / month proposed), paywall,
restore purchases, and a store webhook (Edge Function) that updates `subscriptions`.
**Needs from you:** Apple Developer and Google Play Console accounts, a RevenueCat account, and
a development build (purchases can't be tested in Expo Go).

## ⏳ Phase 9: Testing, optimisation, production

Component and end-to-end tests, accessibility pass, performance on low-end Android,
error reporting, privacy policy and account deletion, app icons and splash, EAS build profiles,
store listings, TestFlight / internal testing.
