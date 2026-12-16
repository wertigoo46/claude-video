# NUVIO setup guide (for beginners)

This guide takes you from nothing to NUVIO running on your own phone. Do the steps in order.
Steps 1–2 are enough to see the app. Steps 3–6 connect the real backend (needed from Phase 2).
Steps 7–8 are only needed in later phases.

---

## 1. Install the tools on your computer

1. **Node.js 22 LTS** from https://nodejs.org (choose the "LTS" installer). Check that it worked:
   open a terminal (macOS: Terminal app; Windows: PowerShell) and run:
   ```bash
   node -v
   ```
   It should print `v22.x.x` or newer.
2. **Git** from https://git-scm.com (macOS may ask you to install the developer tools; say yes).
3. **A code editor.** Visual Studio Code (https://code.visualstudio.com) is a good free choice.
4. On your phone, install **Expo Go** from the App Store or Google Play.

## 2. Run the app

1. Get the code onto your computer (replace the URL with your repository's URL):
   ```bash
   git clone https://github.com/wertigoo46/claude-video.git
   ```
2. Go into the repository and switch to the NUVIO development branch (skip the second command
   once this work has been merged into `main`):
   ```bash
   cd claude-video
   ```
   ```bash
   git checkout claude/sleepy-lovelace-osfw45
   ```
   Then go into the app folder:
   ```bash
   cd nuvio
   ```
3. Install the app's packages (takes a few minutes the first time):
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npx expo start
   ```
5. A QR code appears in the terminal. On **iPhone**, scan it with the Camera app. On **Android**,
   scan it from inside Expo Go. Your phone and computer must be on the same Wi-Fi network.
   (If that doesn't work, stop the server with Ctrl+C and run `npx expo start --tunnel`.)
6. To preview in a browser instead, press `w` in the terminal.

You should see the NUVIO Home screen with five tabs at the bottom. Open **Profile → Design system**
to see every component. Under **Profile → Backend connection** it will say **Not configured**
until you finish steps 3–5.

## 3. Create your Supabase project (free)

Supabase is NUVIO's backend: the database, logins and photo storage.

1. Go to https://supabase.com and sign up (GitHub sign-in is easiest).
2. Click **New project**.
   - **Name:** `nuvio`
   - **Database password:** click *Generate*, then save it in a password manager. You rarely
     need it, but it cannot be shown again.
   - **Region:** **Southeast Asia (Singapore)** is closest to Malaysia.
3. Wait about 2 minutes while the project is created.

## 4. Create the database tables

1. In your Supabase project, open **SQL Editor** (left sidebar) → **New query**.
2. Open `nuvio/supabase/migrations/20261211000000_init_schema.sql` in your code editor,
   select all of it, copy, and paste it into the SQL editor.
3. Click **Run**. It should say "Success. No rows returned".
4. Check: open **Table Editor**. You should see tables such as `profiles`, `food_diary_entries`
   and `workout_sessions`, each marked **RLS enabled**.
5. Do the same, in order, for every other file in `supabase/migrations/` (the file names start
   with a date, so sorting by name gives the right order). Run each file **once**:
   - `20261211000000_init_schema.sql` (tables, security rules)
   - `20261212000000_onboarding_functions.sql` (Phase 2: saving onboarding and goals)
   - `20261213000000_api_grants.sql` (lets signed-in users reach their own data; without it the
     app says "Couldn't load your profile")
   - `20261214000000_workouts.sql` (Phase 4: exercise library, plan templates and workout functions)
   - `20261215000000_nutrition.sql` (Phase 5: food library, food search and diary functions)
   - `20261216000000_food_scanner.sql` and `20261217000000_scan_costs.sql` (tables for the
     paused AI scanner; they cost nothing, and running them keeps your database the same as the
     one the tests check)
   - `20261218000000_subscriptions.sql` (Phase 6: Free / Premium status and the Premium checks)
   - `20261219000000_favourite_foods.sql` (Phase 6: favourite foods)
   - `20261220000000_meal_planner.sql` (Phase 7: saving Premium meal plans)
   - `20261221000000_training_programs.sql` (Phase 7: Premium training programmes)
   - `20261222000000_analytics.sql` (Phase 7: Premium trends and reports)

   Each should say "Success. No rows returned". If it says something "already exists", that file
   was run before: skip it.

(Later, when there are several migration files, we'll switch to the Supabase CLI, which applies
them in order automatically. You'll get instructions when that happens.)

## 5. Connect the app to Supabase

1. In Supabase, open **Project Settings → API** (in newer dashboards: **Project Settings → Data API**
   for the URL and **API Keys** for the key).
2. In the `nuvio` folder, make a copy of `.env.example` named `.env`:
   ```bash
   cp .env.example .env
   ```
3. Open `.env` and fill in:
   - `EXPO_PUBLIC_SUPABASE_URL`: the **Project URL**, like `https://abcdefgh.supabase.co`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`: the **anon / public** key (or the **publishable** key)
4. Stop the dev server (Ctrl+C) and start it again with `npx expo start --clear`.
5. Check: **Profile → Backend connection** should now show **Connected**.

> **Never** put the `service_role` / secret key or any AI key in `.env`. Everything in `.env`
> that starts with `EXPO_PUBLIC_` is built into the app, and anyone can extract it. The anon key
> is designed to be public: Row Level Security protects the data.
> `.env` is listed in `.gitignore`, so it won't be committed.

## 6. Turn on email sign-in (needed for Phase 2)

1. Supabase → **Authentication → Sign In / Providers** → make sure **Email** is enabled.
2. On the same page, turn **off** **Confirm email** for development, then **Save**. New accounts
   then sign in straight away. Supabase's built-in email service only delivers to members of
   your Supabase team and only a few emails an hour, so with it on, test sign-ups get stuck.
   Before launch you'll connect a real email service (SMTP) and turn it back on.
3. Password reset sends a **code**, which you type into the app. Supabase's default email has
   only a link, and Supabase only lets you edit email templates once you use your own email
   service (**custom SMTP**). So **"Forgot password" doesn't work until that's set up**; everything
   else does. We'll set up SMTP before launch (it's needed anyway, because the built-in service is
   limited to a few emails an hour, sent only to your team). Then, in
   **Authentication → Emails → Reset Password**, click **Source** and replace the body with:
   ```html
   <h2>Reset your NUVIO password</h2>
   <p>Your code is: <strong>{{ .Token }}</strong></p>
   <p>Enter it in the app. If you didn't ask for this, ignore this email.</p>
   ```
   and click **Save changes**.

## 7. AI features: none at launch

NUVIO launches with **no paid AI services**: nothing in the app or in Supabase calls an AI API,
so there is no AI bill. The AI Food Scanner built in Phase 6a is paused (see
`docs/AI_SCANNER_RESTORE.md`).

If you set up the scanner earlier (Anthropic key and `analyze-food` function), delete both:
Supabase → **Edge Functions** → `analyze-food` → **Delete function**, and **Edge Functions →
Secrets** → delete `ANTHROPIC_API_KEY`. If you never did, there is nothing to do.

## 8. Testing Premium before the store launch

There are no in-app purchases yet (they come with the App Store / Google Play release, Phase 8),
so the app has no buy button and can't charge anyone. To try Premium on your own test account,
give it **promotional** Premium yourself in the Supabase **SQL Editor** (run the
`20261218000000_subscriptions.sql` migration first):

```sql
select * from nuvio_admin.grant_premium('you@example.com', 30);   -- 30 days of Premium
select * from nuvio_admin.end_premium('you@example.com');         -- end it now (data is kept)
```

Use the email you sign in to NUVIO with. In the app, pull down on the Premium page or reopen
the app to see the change. These commands only work in the SQL Editor: the app can't call them,
and users can't make themselves Premium. They never touch a real store subscription.

## 9. Building for the stores (Phase 8–9)

- **Apple:** Apple Developer Program, USD 99/year (https://developer.apple.com/programs).
- **Google:** Google Play Console, USD 25 one-off (https://play.google.com/console).
- **Expo EAS** (https://expo.dev) builds iOS and Android apps in the cloud, so you don't need a Mac.
- **RevenueCat** (https://www.revenuecat.com) for subscriptions. Free until you earn a set amount of revenue.

You'll get step-by-step instructions when we reach those phases.

---

## Everyday commands

Run these inside the `nuvio` folder.

| Command | What it does |
|---|---|
| `npx expo start` | Start the app for your phone or browser |
| `npm run check` | Type-check, lint and unit tests. Run before every commit |
| `npm run test:db` | Test the database schema and security rules (needs PostgreSQL installed locally) |
| `npx expo install <package>` | Add a package at a version compatible with this Expo SDK |

## Troubleshooting

- **"Not configured" after editing .env:** restart with `npx expo start --clear`. Env values are
  read when the app is bundled.
- **"Can't connect":** check the URL has no typo and starts with `https://`, and that the key is
  the anon / publishable key from the same project.
- **Phone can't load the app:** use `npx expo start --tunnel`.
