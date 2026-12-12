// NUVIO Edge Function: analyze-food
//
// Takes the path of a meal photo the signed-in user uploaded to the private `food-scans`
// bucket, asks Claude to estimate the foods, portions and macros, stores the result in
// `food_scans` and returns it. The Anthropic API key lives only here, as the
// ANTHROPIC_API_KEY Edge Function secret. Nothing is invented: without a key the function
// answers `ai_not_configured`, and every result is shown in the app as an editable estimate.
//
// Request:  POST { "imagePath": "<user id>/<name>.jpg" } with the user's access token.
// Response: 200 { scan_id, result, quota } or { error: <code>, ... } with a 4xx/5xx status.
//
// Self-contained on purpose, so it can be pasted into the Supabase dashboard editor.
// Tests: supabase/functions/analyze-food/index.test.ts (npm run test:functions).

import Anthropic from 'npm:@anthropic-ai/sdk@1.20.0';
import { createClient } from 'npm:@supabase/supabase-js@2.120.0';

export const MODEL = 'claude-opus-5-5';
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_ITEMS = 12;

// ---------------------------------------------------------------------------
// Result shape (what Claude must return, and what the app receives)
// ---------------------------------------------------------------------------

export type Confidence = 'low' | 'medium' | 'high';
export type ScanItem = {
  name: string;
  grams: number;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
};
export type ScanResult = {
  is_food: boolean;
  items: ScanItem[];
  confidence: Confidence;
  note: string;
};

export const RESULT_SCHEMA = {
  type: 'object',
  properties: {
    is_food: { type: 'boolean', description: 'False when the photo shows no food or drink.' },
    items: {
      type: 'array',
      description: 'Each food or drink in the photo, with values for the portion shown.',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Short English name; add the local name if it has one.' },
          grams: { type: 'number', description: 'Estimated weight of the portion in grams (drinks: ml).' },
          calories: { type: 'number', description: 'kcal for that portion.' },
          protein_g: { type: 'number' },
          carbs_g: { type: 'number' },
          fat_g: { type: 'number' },
        },
        required: ['name', 'grams', 'calories', 'protein_g', 'carbs_g', 'fat_g'],
        additionalProperties: false,
      },
    },
    confidence: { type: 'string', enum: ['low', 'medium', 'high'] },
    note: { type: 'string', description: 'One short sentence for the user about the main uncertainty.' },
  },
  required: ['is_food', 'items', 'confidence', 'note'],
  additionalProperties: false,
} as const;

export const SYSTEM_PROMPT = `You estimate the nutrition of meals from photos for NUVIO, a fitness and nutrition app used mostly in Malaysia.

For the photo:
- List each food or drink that is served separately. A dish normally served as one plate or bowl (for example nasi lemak, laksa, mee goreng, a burger) is one item.
- Estimate the weight of each portion in grams (drinks in ml) from visual cues: plate and bowl size, cutlery, hands, packaging.
- Give calories, protein, carbohydrate and fat for that portion. Count cooking oil, gravy, santan, sambal, sugar and condensed milk that are visible or usual for the dish.
- Use typical Malaysian hawker or home portions and recipes when the dish is local.
- Keep calories consistent with the macros (about 4 kcal per g of protein or carbohydrate, 9 per g of fat).
- If the photo shows no food or drink, set is_food to false and return no items.
- confidence: high when the food and portion are clear, low when the portion or the dish is hard to see.
- note: one short, plain sentence telling the user what is most uncertain (for example hidden oil, portion size, or an item you could not identify). No medical advice.
These are estimates; never claim precision you don't have.`;

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Checks Claude's output and normalises it. Returns null when it can't be trusted. */
export function validateResult(raw: unknown): ScanResult | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.is_food !== 'boolean' || !Array.isArray(r.items)) return null;
  if (r.confidence !== 'low' && r.confidence !== 'medium' && r.confidence !== 'high') return null;
  if (typeof r.note !== 'string') return null;
  if (r.items.length > MAX_ITEMS) return null;

  const items: ScanItem[] = [];
  for (const it of r.items) {
    if (!it || typeof it !== 'object') return null;
    const i = it as Record<string, unknown>;
    const name = typeof i.name === 'string' ? i.name.trim().slice(0, 80) : '';
    const nums = [i.grams, i.calories, i.protein_g, i.carbs_g, i.fat_g];
    if (!name || nums.some((n) => typeof n !== 'number' || !Number.isFinite(n) || n < 0)) return null;
    const [grams, calories, protein, carbs, fat] = nums as number[];
    if (grams < 1 || grams > 3000 || calories > 5000 || protein > 1000 || carbs > 1000 || fat > 1000) return null;
    items.push({
      name,
      grams: Math.round(grams),
      calories: Math.round(calories),
      protein_g: round1(protein),
      carbs_g: round1(carbs),
      fat_g: round1(fat),
    });
  }
  const isFood = r.is_food && items.length > 0;
  return {
    is_food: isFood,
    items: isFood ? items : [],
    confidence: r.confidence,
    note: r.note.trim().slice(0, 300),
  };
}

// ---------------------------------------------------------------------------
// Claude call
// ---------------------------------------------------------------------------

/** Tokens a call used and what it cost, so the owner can see real AI spend. */
export type ScanUsage = { model: string; input_tokens: number; output_tokens: number; cost_usd: number | null };

export type AnalyzeOutcome =
  | { ok: true; result: ScanResult; model: string; usage: ScanUsage }
  | { ok: false; code: 'ai_declined' | 'ai_failed' | 'ai_busy' | 'ai_not_configured'; usage?: ScanUsage };

/**
 * US dollars per million tokens (Anthropic list prices). Used only for the cost estimate stored
 * with each scan; Anthropic's own invoice is the real figure. Update when prices change.
 */
export const PRICES: Record<string, { input: number; output: number; cacheRead: number; cacheWrite: number }> = {
  'claude-opus-5-5': { input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5 },
  'claude-opus-5': { input: 5, output: 25, cacheRead: 0.5, cacheWrite: 6.25 },
  'claude-opus-4-8': { input: 5, output: 25, cacheRead: 0.5, cacheWrite: 6.25 },
};

type TokenCounts = {
  input_tokens: number;
  output_tokens: number;
  cache_read_input_tokens?: number | null;
  cache_creation_input_tokens?: number | null;
};

function costOf(model: string, t: TokenCounts): number | null {
  const p = PRICES[model];
  if (!p) return null;
  return (
    (t.input_tokens * p.input + t.output_tokens * p.output +
      (t.cache_read_input_tokens ?? 0) * p.cacheRead + (t.cache_creation_input_tokens ?? 0) * p.cacheWrite) / 1e6
  );
}

/**
 * Sums a response's usage. When a fallback model served part of the request, each attempt is
 * priced at its own model's rates.
 */
export function usageFrom(response: {
  model: string;
  usage: TokenCounts & { iterations?: ({ model?: string | null } & TokenCounts)[] | null };
}): ScanUsage {
  const u = response.usage;
  const parts = u.iterations?.length ? u.iterations.map((it) => ({ model: it.model ?? MODEL, t: it })) : [{ model: response.model, t: u }];
  let input = 0;
  let output = 0;
  let cost: number | null = 0;
  for (const { model, t } of parts) {
    input += t.input_tokens + (t.cache_read_input_tokens ?? 0) + (t.cache_creation_input_tokens ?? 0);
    output += t.output_tokens;
    const c = costOf(model, t);
    cost = c === null || cost === null ? null : cost + c;
  }
  return { model: response.model, input_tokens: input, output_tokens: output, cost_usd: cost === null ? null : Math.round(cost * 1e6) / 1e6 };
}
export type Analyze = (image: { base64: string; mediaType: string }) => Promise<AnalyzeOutcome>;

export function makeAnalyzer(apiKey: string, opts: { baseURL?: string; maxRetries?: number } = {}): Analyze {
  const client = new Anthropic({ apiKey, baseURL: opts.baseURL, maxRetries: opts.maxRetries ?? 1, timeout: 90_000 });
  return async ({ base64, mediaType }) => {
    try {
      const response = await client.beta.messages.create({
        model: MODEL,
        max_tokens: 16000,
        // If a safety check declines the request, the API retries it on its recommended model.
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        output_config: {
          effort: 'medium',
          format: { type: 'json_schema', schema: RESULT_SCHEMA as unknown as Record<string, unknown> },
        },
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: { type: 'base64', media_type: mediaType as 'image/jpeg', data: base64 },
              },
              { type: 'text', text: 'Estimate the foods, portions and nutrition in this photo.' },
            ],
          },
        ],
      });
      const usage = usageFrom(response);
      if (response.stop_reason === 'refusal') return { ok: false, code: 'ai_declined', usage };
      if (response.stop_reason !== 'end_turn') return { ok: false, code: 'ai_failed', usage };
      const text = response.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('');
      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch {
        return { ok: false, code: 'ai_failed', usage };
      }
      const result = validateResult(parsed);
      return result ? { ok: true, result, model: response.model, usage } : { ok: false, code: 'ai_failed', usage };
    } catch (error) {
      if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
        console.error('analyze-food: the Anthropic API key was rejected');
        return { ok: false, code: 'ai_not_configured' };
      }
      if (error instanceof Anthropic.RateLimitError || error instanceof Anthropic.InternalServerError
          || error instanceof Anthropic.APIConnectionError) {
        console.error('analyze-food: Claude API busy or unreachable', String(error));
        return { ok: false, code: 'ai_busy' };
      }
      console.error('analyze-food: Claude API error', String(error));
      return { ok: false, code: 'ai_failed' };
    }
  };
}

// ---------------------------------------------------------------------------
// Database and storage
// ---------------------------------------------------------------------------

export type Quota = { used: number; quota: number; resets_at: string };
export type Claim = Quota & { allowed: boolean; usage_id?: number; reason?: string };

export type ScanPatch = {
  status: 'completed' | 'failed';
  model?: string;
  result?: ScanResult;
  error_code?: string;
  input_tokens?: number;
  output_tokens?: number;
  cost_usd?: number | null;
};
const usagePatch = (u?: ScanUsage): Partial<ScanPatch> =>
  u ? { model: u.model, input_tokens: u.input_tokens, output_tokens: u.output_tokens, cost_usd: u.cost_usd } : {};

export interface Backend {
  /** The user id for a valid access token, or null. */
  userFromToken(token: string): Promise<string | null>;
  claimQuota(userId: string): Promise<Claim>;
  releaseQuota(usageId: number): Promise<void>;
  /** Downloads with the user's own token, so storage rules apply. */
  downloadImage(token: string, path: string): Promise<Uint8Array | null>;
  createScan(userId: string, path: string): Promise<string>;
  finishScan(scanId: string, patch: ScanPatch): Promise<void>;
}

/** Reads a key from the legacy variable, or from the newer JSON list of keys. */
function readKey(legacy: string, list: string): string | undefined {
  const direct = Deno.env.get(legacy);
  if (direct) return direct;
  const raw = Deno.env.get(list);
  if (!raw) return undefined;
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed === 'string') return parsed;
    if (parsed && typeof parsed === 'object') {
      const keys = parsed as Record<string, unknown>;
      if (typeof keys.default === 'string') return keys.default;
      return Object.values(keys).find((v): v is string => typeof v === 'string');
    }
  } catch {
    return raw;
  }
  return undefined;
}

export function supabaseBackend(url: string, publicKey: string, secretKey: string): Backend {
  const noSession = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false };
  const admin = createClient(url, secretKey, { auth: noSession });
  return {
    async userFromToken(token) {
      const { data, error } = await admin.auth.getUser(token);
      return error || !data.user ? null : data.user.id;
    },
    async claimQuota(userId) {
      const { data, error } = await admin.rpc('claim_ai_quota', { p_user: userId, p_feature: 'food_scan' });
      if (error) throw new Error(`claim_ai_quota: ${error.message}`);
      return data as Claim;
    },
    async releaseQuota(usageId) {
      const { error } = await admin.rpc('release_ai_quota', { p_usage_id: usageId });
      if (error) console.error('analyze-food: release_ai_quota failed', error.message);
    },
    async downloadImage(token, path) {
      const asUser = createClient(url, publicKey, {
        auth: noSession,
        global: { headers: { Authorization: `Bearer ${token}` } },
      });
      const { data, error } = await asUser.storage.from('food-scans').download(path);
      if (error || !data) return null;
      return new Uint8Array(await data.arrayBuffer());
    },
    async createScan(userId, path) {
      const { data, error } = await admin
        .from('food_scans')
        .insert({ user_id: userId, image_path: path, status: 'pending', model: MODEL })
        .select('id')
        .single();
      if (error || !data) throw new Error(`food_scans insert: ${error?.message}`);
      return (data as { id: string }).id;
    },
    async finishScan(scanId, patch) {
      const { error } = await admin.from('food_scans').update(patch).eq('id', scanId);
      if (error) throw new Error(`food_scans update: ${error.message}`);
    },
  };
}

// ---------------------------------------------------------------------------
// HTTP handler
// ---------------------------------------------------------------------------

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
}

const PATH_RE = /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/[A-Za-z0-9_-]{1,64}\.(jpg|jpeg|png|webp)$/;
const MEDIA: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

export function toBase64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(s);
}

const quotaOf = (c: Quota): Quota => ({ used: c.used, quota: c.quota, resets_at: c.resets_at });

export async function handle(req: Request, deps: { backend: Backend; analyze: Analyze | null }): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json(405, { error: 'method_not_allowed' });

  const token = req.headers.get('Authorization')?.match(/^Bearer\s+(.+)$/i)?.[1];
  const userId = token ? await deps.backend.userFromToken(token) : null;
  if (!token || !userId) return json(401, { error: 'unauthorized' });

  let imagePath: unknown;
  try {
    imagePath = ((await req.json()) as { imagePath?: unknown }).imagePath;
  } catch {
    return json(400, { error: 'bad_request' });
  }
  const match = typeof imagePath === 'string' ? imagePath.match(PATH_RE) : null;
  if (!match || match[1] !== userId) return json(400, { error: 'bad_request' });
  const path = imagePath as string;

  if (!deps.analyze) return json(503, { error: 'ai_not_configured' });

  const claim = await deps.backend.claimQuota(userId);
  if (!claim.allowed) return json(429, { error: claim.reason ?? 'quota_exceeded', quota: quotaOf(claim) });
  const usageId = claim.usage_id!;

  // From here on, any unexpected error gives the use back before it bubbles up.
  let scanId: string | null = null;
  try {
    const bytes = await deps.backend.downloadImage(token, path);
    if (!bytes || bytes.length === 0) {
      await deps.backend.releaseQuota(usageId);
      return json(404, { error: 'image_not_found' });
    }
    if (bytes.length > MAX_IMAGE_BYTES) {
      await deps.backend.releaseQuota(usageId);
      return json(413, { error: 'image_too_large' });
    }

    scanId = await deps.backend.createScan(userId, path);
    const outcome = await deps.analyze({ base64: toBase64(bytes), mediaType: MEDIA[match[2]!]! });

    if (!outcome.ok) {
      await deps.backend.finishScan(scanId, { status: 'failed', error_code: outcome.code, ...usagePatch(outcome.usage) });
      await deps.backend.releaseQuota(usageId);
      const status = outcome.code === 'ai_not_configured' ? 503 : 502;
      return json(status, { error: outcome.code, quota: { ...quotaOf(claim), used: claim.used - 1 } });
    }

    await deps.backend.finishScan(scanId, { status: 'completed', result: outcome.result, ...usagePatch(outcome.usage) });
    return json(200, { scan_id: scanId, result: outcome.result, quota: quotaOf(claim) });
  } catch (error) {
    await deps.backend.releaseQuota(usageId);
    if (scanId) await deps.backend.finishScan(scanId, { status: 'failed', error_code: 'server_error' }).catch(() => {});
    throw error;
  }
}

// ---------------------------------------------------------------------------
// Entry point (not run when the tests import this file)
// ---------------------------------------------------------------------------

if (!Deno.env.get('NUVIO_FUNCTION_TEST')) {
  const url = Deno.env.get('SUPABASE_URL')!;
  const publicKey = readKey('SUPABASE_ANON_KEY', 'SUPABASE_PUBLISHABLE_KEYS')!;
  const secretKey = readKey('SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_SECRET_KEYS')!;
  const apiKey = Deno.env.get('ANTHROPIC_API_KEY');
  const backend = supabaseBackend(url, publicKey, secretKey);
  const analyze = apiKey ? makeAnalyzer(apiKey) : null;
  Deno.serve((req) =>
    handle(req, { backend, analyze }).catch((error) => {
      console.error('analyze-food: unexpected error', String(error));
      return json(500, { error: 'server_error' });
    }),
  );
}
