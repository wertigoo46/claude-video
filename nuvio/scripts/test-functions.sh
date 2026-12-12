#!/usr/bin/env bash
# Runs the Edge Function tests with Deno. Uses `deno` from PATH, or downloads it with npx.
# No API keys needed: Claude and Supabase are replaced by local fake servers.
# Usage: npm run test:functions
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DENO=(deno)
command -v deno >/dev/null 2>&1 || DENO=(npx --yes deno@2)
cd "$ROOT/supabase/functions"
NUVIO_FUNCTION_TEST=1 "${DENO[@]}" test --allow-net=127.0.0.1,0.0.0.0 --allow-env --quiet .
