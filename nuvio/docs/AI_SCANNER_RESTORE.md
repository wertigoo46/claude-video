# AI Food Scanner: paused (how to bring it back)

The AI Food Scanner was built and tested in Phase 6a, then **switched off before launch** so NUVIO
starts with no paid AI services. It is not shown or advertised anywhere in the app, in Free or in
Premium. This note says what was removed, what was kept, and how to restore it later as a Premium
feature.

## What was removed (December 2026)

| Part | Where it was |
|---|---|
| Scan and review screens | `src/app/food/scan.tsx`, `src/app/food/scan-result/[id].tsx` |
| Scanner feature module and its unit tests | `src/features/scanner/` |
| Base64 helper (only used to upload photos) | `src/lib/base64.ts` |
| Entry points | "AI Food Scanner" card on Home and the Nutrition tab, "Scan a photo with AI" on Add food, the scanner line on the Welcome screen |
| Edge Function that called the Claude API, its Deno tests, `deno.json`, `deno.lock` | `supabase/functions/analyze-food/` |
| Function test runner | `scripts/test-functions.sh` and the `test:functions` npm script |
| Photo packages | `expo-image-picker`, `expo-image-manipulator` and the `expo-image-picker` plugin in `app.json` |

## What was kept

- **The database parts**, because removing them would need a destructive migration and they cost
  nothing while unused: the `food_scans` table, the private `food-scans` storage bucket,
  `ai_usage`, the quota functions (`ai_quota`, `claim_ai_quota`, `release_ai_quota`,
  `ai_monthly_limit`, `ai_period_start`) and the `reports.ai_scan_costs_*` views. Their migrations
  (`20261216000000_food_scanner.sql`, `20261217000000_scan_costs.sql`) and `scanner.test.sql` stay,
  so the database tests keep proving they are safe. Only the server (service role) can write scans
  or claim quota, and nothing does now.
- **The food database and the whole nutrition tracker** (unchanged).
- Diary entries that were saved from scans (if any) keep their values and the "(AI estimate)" name.

## If you had set it up in Supabase

If you followed the old SETUP step 7, you can switch the paid parts off completely:

1. Supabase → **Edge Functions** → `analyze-food` → **Delete function**.
2. Supabase → **Edge Functions → Secrets** → delete `ANTHROPIC_API_KEY`.
3. Optionally revoke the key in the Anthropic Console (**Settings → API Keys**).

Without the function and the key, no request can reach the Claude API, so there is no AI cost.

## How to restore it

All the code is in Git history. The last commit that contains the full scanner is `aa61de5`
("record AI scan tokens and cost; premium cap 100 scans"); the original build is `5dc56a7`.

1. Bring the files back (run inside `nuvio/`):

   ```bash
   git checkout aa61de5 -- src/features/scanner src/app/food/scan.tsx "src/app/food/scan-result" src/lib/base64.ts supabase/functions scripts/test-functions.sh
   ```

2. Reinstall the photo packages and re-add the plugin:
   `npx expo install expo-image-picker expo-image-manipulator`, then copy the `expo-image-picker`
   entry (with its permission texts) from `app.json` in `aa61de5`.
3. Re-add `"test:functions": "bash scripts/test-functions.sh"` to `package.json`.
4. Re-add the entry points (see the diff of `5dc56a7` for Home, Nutrition and Add food). For
   Premium-only access, show them through the subscription gate and change
   `ai_monthly_limit('food_scan', false)` to `0` in a new migration, so free accounts get no scans.
5. Check the model ID and prices in `analyze-food/index.ts` are still current, then run
   `npm run check`, `npm run test:db` and `npm run test:functions`.
6. Follow SETUP step 7 as it was in `aa61de5` (`git show aa61de5:nuvio/docs/SETUP.md`) to add the
   key and deploy the function, and set a monthly spend limit in the Anthropic Console.
