// Tests for the analyze-food Edge Function. Run with: npm run test:functions
// The Claude API and Supabase are replaced by local fake servers, so no keys are needed and
// nothing is sent anywhere. This proves our request shapes and error handling, not the
// quality of Claude's estimates.
import { assert, assertEquals } from 'jsr:@std/assert@1';
import {
  type Analyze,
  type Backend,
  type Claim,
  handle,
  makeAnalyzer,
  MODEL,
  RESULT_SCHEMA,
  type ScanPatch,
  supabaseBackend,
  toBase64,
  usageFrom,
  validateResult,
} from './index.ts';

const AINA = '11111111-1111-4111-8111-111111111111';
const BEN = '22222222-2222-4222-8222-222222222222';
const GOOD = {
  is_food: true,
  items: [
    { name: 'Nasi lemak', grams: 352.4, calories: 650.4, protein_g: 18.04, carbs_g: 80, fat_g: 28 },
    { name: 'Teh tarik', grams: 250, calories: 180, protein_g: 4, carbs_g: 30, fat_g: 5 },
  ],
  confidence: 'medium',
  note: 'Oil in the sambal is hard to judge.',
};

// ---------------------------------------------------------------------------
// validateResult
// ---------------------------------------------------------------------------

Deno.test('validateResult keeps a good result and rounds it', () => {
  const r = validateResult(GOOD)!;
  assertEquals(r.items.length, 2);
  assertEquals(r.items[0], { name: 'Nasi lemak', grams: 352, calories: 650, protein_g: 18, carbs_g: 80, fat_g: 28 });
  assertEquals(r.confidence, 'medium');
});

Deno.test('validateResult rejects broken or implausible output', () => {
  assertEquals(validateResult(null), null);
  assertEquals(validateResult({ ...GOOD, confidence: 'sure' }), null);
  assertEquals(validateResult({ ...GOOD, items: [{ ...GOOD.items[0], calories: -5 }] }), null);
  assertEquals(validateResult({ ...GOOD, items: [{ ...GOOD.items[0], grams: 0 }] }), null);
  assertEquals(validateResult({ ...GOOD, items: [{ ...GOOD.items[0], calories: 99999 }] }), null);
  assertEquals(validateResult({ ...GOOD, items: [{ ...GOOD.items[0], name: '  ' }] }), null);
  assertEquals(validateResult({ ...GOOD, items: [{ ...GOOD.items[0], fat_g: 'lots' }] }), null);
  assertEquals(validateResult({ ...GOOD, items: Array(13).fill(GOOD.items[0]) }), null);
});

Deno.test('validateResult treats "no food" consistently', () => {
  const r = validateResult({ is_food: false, items: [GOOD.items[0]], confidence: 'high', note: 'A cat.' })!;
  assertEquals(r.is_food, false);
  assertEquals(r.items, []);
  const empty = validateResult({ is_food: true, items: [], confidence: 'low', note: '' })!;
  assertEquals(empty.is_food, false);
});

Deno.test('toBase64 matches btoa for large input', () => {
  const bytes = new Uint8Array(100_000).map((_, i) => (i * 7) % 256);
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  assertEquals(toBase64(bytes), btoa(s));
});

// ---------------------------------------------------------------------------
// handle() with a fake backend
// ---------------------------------------------------------------------------

type Log = string[];
function fakeBackend(opts: { claim?: Partial<Claim>; image?: Uint8Array | null; failInsert?: boolean } = {}) {
  const log: Log = [];
  const patches: ScanPatch[] = [];
  const backend: Backend = {
    userFromToken: (t) => Promise.resolve(t === 'aina-token' ? AINA : t === 'ben-token' ? BEN : null),
    claimQuota: (u) => {
      log.push(`claim ${u}`);
      return Promise.resolve({ allowed: true, usage_id: 7, used: 3, quota: 10, resets_at: '2027-01-01T00:00:00Z', ...opts.claim });
    },
    releaseQuota: (id) => {
      log.push(`release ${id}`);
      return Promise.resolve();
    },
    downloadImage: (token, path) => {
      log.push(`download ${token} ${path}`);
      return Promise.resolve(opts.image === undefined ? new Uint8Array([255, 216, 255, 1, 2, 3]) : opts.image);
    },
    createScan: (u, p) => {
      log.push(`create ${u} ${p}`);
      return opts.failInsert ? Promise.reject(new Error('db down')) : Promise.resolve('scan-1');
    },
    finishScan: (id, patch) => {
      patches.push(patch);
      log.push(`finish ${id} ${patch.status}${patch.error_code ? ' ' + patch.error_code : ''}`);
      return Promise.resolve();
    },
  };
  return { backend, log, patches };
}

const USAGE = { model: MODEL, input_tokens: 2000, output_tokens: 1000, cost_usd: 0.028 };
const okAnalyze: Analyze = () => Promise.resolve({ ok: true, result: validateResult(GOOD)!, model: MODEL, usage: USAGE });
const req = (body: unknown, token: string | null = 'aina-token', method = 'POST') =>
  new Request('http://fn/analyze-food', {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: method === 'POST' ? JSON.stringify(body) : undefined,
  });
const PATH = `${AINA}/meal-1.jpg`;

Deno.test('rejects missing or invalid sign-in', async () => {
  const { backend, log } = fakeBackend();
  assertEquals((await handle(req({ imagePath: PATH }, null), { backend, analyze: okAnalyze })).status, 401);
  assertEquals((await handle(req({ imagePath: PATH }, 'forged'), { backend, analyze: okAnalyze })).status, 401);
  assertEquals(log, []);
});

Deno.test('answers CORS preflight and refuses other methods', async () => {
  const { backend } = fakeBackend();
  const pre = await handle(new Request('http://fn', { method: 'OPTIONS' }), { backend, analyze: okAnalyze });
  assertEquals(pre.status, 200);
  assert(pre.headers.get('Access-Control-Allow-Headers')?.includes('authorization'));
  await pre.body?.cancel();
  const get = await handle(req(null, 'aina-token', 'GET'), { backend, analyze: okAnalyze });
  assertEquals(get.status, 405);
  await get.body?.cancel();
});

Deno.test("refuses paths outside the user's own folder", async () => {
  const { backend, log } = fakeBackend();
  for (const imagePath of [`${BEN}/meal.jpg`, `${AINA}/../x.jpg`, `${AINA}/meal.gif`, 'meal.jpg', 42, undefined]) {
    const res = await handle(req({ imagePath }), { backend, analyze: okAnalyze });
    assertEquals(res.status, 400, String(imagePath));
    await res.body?.cancel();
  }
  const bad = await handle(new Request('http://fn', { method: 'POST', headers: { Authorization: 'Bearer aina-token' }, body: '{' }),
    { backend, analyze: okAnalyze });
  assertEquals(bad.status, 400);
  await bad.body?.cancel();
  assertEquals(log, []);
});

Deno.test('says ai_not_configured without a key, and uses no quota', async () => {
  const { backend, log } = fakeBackend();
  const res = await handle(req({ imagePath: PATH }), { backend, analyze: null });
  assertEquals(res.status, 503);
  assertEquals((await res.json()).error, 'ai_not_configured');
  assertEquals(log, []);
});

Deno.test('stops when the monthly quota is used up', async () => {
  const { backend, log } = fakeBackend({ claim: { allowed: false, reason: 'quota_exceeded', used: 10, usage_id: undefined } });
  let called = false;
  const res = await handle(req({ imagePath: PATH }), { backend, analyze: () => { called = true; return okAnalyze({ base64: '', mediaType: '' }); } });
  assertEquals(res.status, 429);
  const body = await res.json();
  assertEquals(body.error, 'quota_exceeded');
  assertEquals(body.quota, { used: 10, quota: 10, resets_at: '2027-01-01T00:00:00Z' });
  assertEquals(called, false);
  assertEquals(log, [`claim ${AINA}`]);
});

Deno.test('passes on the too_many_attempts reason', async () => {
  const { backend } = fakeBackend({ claim: { allowed: false, reason: 'too_many_attempts' } });
  const res = await handle(req({ imagePath: PATH }), { backend, analyze: okAnalyze });
  assertEquals(res.status, 429);
  assertEquals((await res.json()).error, 'too_many_attempts');
});

Deno.test('gives the use back when the photo is missing', async () => {
  const { backend, log } = fakeBackend({ image: null });
  const res = await handle(req({ imagePath: PATH }), { backend, analyze: okAnalyze });
  assertEquals(res.status, 404);
  await res.body?.cancel();
  assertEquals(log, [`claim ${AINA}`, `download aina-token ${PATH}`, 'release 7']);
});

Deno.test('refuses photos that are too large', async () => {
  const { backend, log } = fakeBackend({ image: new Uint8Array(5 * 1024 * 1024) });
  const res = await handle(req({ imagePath: PATH }), { backend, analyze: okAnalyze });
  assertEquals(res.status, 413);
  await res.body?.cancel();
  assert(log.includes('release 7'));
});

Deno.test('a successful scan is stored and returned', async () => {
  const { backend, log } = fakeBackend();
  let seen: { base64: string; mediaType: string } | null = null;
  const res = await handle(req({ imagePath: PATH }), {
    backend,
    analyze: (img) => { seen = img; return okAnalyze(img); },
  });
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.scan_id, 'scan-1');
  assertEquals(body.result.items[0].name, 'Nasi lemak');
  assertEquals(body.quota.used, 3);
  assertEquals(seen!, { base64: toBase64(new Uint8Array([255, 216, 255, 1, 2, 3])), mediaType: 'image/jpeg' });
  assertEquals(log, [`claim ${AINA}`, `download aina-token ${PATH}`, `create ${AINA} ${PATH}`, 'finish scan-1 completed']);
});

Deno.test('tokens and cost are stored with each scan, failed ones included', async () => {
  const ok = fakeBackend();
  await (await handle(req({ imagePath: PATH }), { backend: ok.backend, analyze: okAnalyze })).body?.cancel();
  assertEquals(ok.patches[0]!.input_tokens, 2000);
  assertEquals(ok.patches[0]!.output_tokens, 1000);
  assertEquals(ok.patches[0]!.cost_usd, 0.028);
  assertEquals(ok.patches[0]!.model, MODEL);

  const bad = fakeBackend();
  const failed: Analyze = () => Promise.resolve({ ok: false, code: 'ai_declined', usage: { ...USAGE, output_tokens: 0, cost_usd: 0.008 } });
  await (await handle(req({ imagePath: PATH }), { backend: bad.backend, analyze: failed })).body?.cancel();
  assertEquals(bad.patches[0]!.status, 'failed');
  assertEquals(bad.patches[0]!.cost_usd, 0.008);

  const none = fakeBackend();
  await (await handle(req({ imagePath: PATH }), { backend: none.backend, analyze: () => Promise.resolve({ ok: false, code: 'ai_busy' }) })).body?.cancel();
  assertEquals(none.patches[0]!.cost_usd, undefined, 'no usage is invented when the call never ran');
});

Deno.test('usageFrom prices tokens per model', () => {
  assertEquals(usageFrom({ model: MODEL, usage: { input_tokens: 2000, output_tokens: 1000 } }),
    { model: MODEL, input_tokens: 2000, output_tokens: 1000, cost_usd: 0.028 });
  // cache reads and writes are priced separately but count as input
  assertEquals(usageFrom({ model: MODEL, usage: { input_tokens: 1000, output_tokens: 0, cache_read_input_tokens: 1000, cache_creation_input_tokens: 1000 } }),
    { model: MODEL, input_tokens: 3000, output_tokens: 0, cost_usd: 0.0092 });
  // a declined attempt on Opus 5.5, then the fallback model finished
  assertEquals(usageFrom({
    model: 'claude-opus-4-8',
    usage: {
      input_tokens: 4000, output_tokens: 600,
      iterations: [
        { model: MODEL, input_tokens: 2000, output_tokens: 100 },
        { model: 'claude-opus-4-8', input_tokens: 2000, output_tokens: 500 },
      ],
    },
  }), { model: 'claude-opus-4-8', input_tokens: 4000, output_tokens: 600, cost_usd: 0.0325 });
  assertEquals(usageFrom({ model: 'claude-unknown', usage: { input_tokens: 10, output_tokens: 10 } }).cost_usd, null);
});

Deno.test('a failed AI call marks the scan failed and gives the use back', async () => {
  for (const [code, status] of [['ai_failed', 502], ['ai_declined', 502], ['ai_busy', 502], ['ai_not_configured', 503]] as const) {
    const { backend, log } = fakeBackend();
    const res = await handle(req({ imagePath: PATH }), { backend, analyze: () => Promise.resolve({ ok: false, code }) });
    assertEquals(res.status, status, code);
    const body = await res.json();
    assertEquals(body.error, code);
    assertEquals(body.quota.used, 2);
    assertEquals(log.slice(-2), [`finish scan-1 failed ${code}`, 'release 7']);
  }
});

Deno.test('an unexpected error still gives the use back', async () => {
  const { backend, log } = fakeBackend({ failInsert: true });
  let threw = false;
  try {
    await handle(req({ imagePath: PATH }), { backend, analyze: okAnalyze });
  } catch {
    threw = true;
  }
  assert(threw);
  assertEquals(log.at(-1), 'release 7');
});

// ---------------------------------------------------------------------------
// makeAnalyzer against a fake Claude API
// ---------------------------------------------------------------------------

async function withServer(
  handler: (req: Request, body: string) => Response | Promise<Response>,
  fn: (baseURL: string) => Promise<void>,
) {
  const ac = new AbortController();
  const server = Deno.serve({ port: 0, signal: ac.signal, onListen: () => {} }, async (r) => handler(r, await r.text()));
  try {
    await fn(`http://127.0.0.1:${server.addr.port}`);
  } finally {
    ac.abort();
    await server.finished;
  }
}

const message = (text: string, stop_reason = 'end_turn') => ({
  id: 'msg_test', type: 'message', role: 'assistant', model: MODEL, stop_reason, stop_sequence: null,
  content: text ? [{ type: 'text', text }] : [],
  usage: { input_tokens: 1500, output_tokens: 200 },
});

Deno.test('sends the photo to Claude with the JSON schema, fallbacks and the key', async () => {
  let captured: { headers: Headers; body: Record<string, unknown>; path: string } | null = null;
  await withServer((r, body) => {
    captured = { headers: r.headers, body: JSON.parse(body), path: new URL(r.url).pathname };
    return Response.json(message(JSON.stringify(GOOD)));
  }, async (baseURL) => {
    const out = await makeAnalyzer('sk-test-key', { baseURL, maxRetries: 0 })({ base64: 'AAAA', mediaType: 'image/jpeg' });
    assertEquals(out.ok, true);
    if (out.ok) {
      assertEquals(out.result.items[1]!.name, 'Teh tarik');
      assertEquals(out.usage, { model: MODEL, input_tokens: 1500, output_tokens: 200, cost_usd: 0.01 });
    }
  });
  const c = captured!;
  assertEquals(c.path, '/v1/messages');
  assert(c.headers.get('x-api-key') === 'sk-test-key' || c.headers.get('authorization') === 'Bearer sk-test-key',
    'the API key is sent');
  assert(c.headers.get('anthropic-beta')?.includes('server-side-fallback-2026-07-01'));
  assertEquals(c.body.model, 'claude-opus-5-5');
  assertEquals(c.body.fallbacks, 'default');
  assertEquals(c.body.output_config, { effort: 'medium', format: { type: 'json_schema', schema: RESULT_SCHEMA } });
  assertEquals(c.body.thinking, undefined);
  const content = (c.body.messages as { content: { type: string; source?: unknown }[] }[])[0]!.content;
  assertEquals(content[0], { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: 'AAAA' } });
  assert(typeof c.body.system === 'string' && (c.body.system as string).includes('Malaysia'));
});

Deno.test('maps Claude outcomes to error codes', async () => {
  const cases: [() => Response, string][] = [
    [() => Response.json(message('', 'refusal')), 'ai_declined'],
    [() => Response.json(message('{"is_food": tru', 'max_tokens')), 'ai_failed'],
    [() => Response.json(message('not json')), 'ai_failed'],
    [() => Response.json(message(JSON.stringify({ ...GOOD, confidence: 'certain' }))), 'ai_failed'],
    [() => Response.json({ type: 'error', error: { type: 'authentication_error', message: 'bad key' } }, { status: 401 }), 'ai_not_configured'],
    [() => Response.json({ type: 'error', error: { type: 'rate_limit_error', message: 'slow down' } }, { status: 429 }), 'ai_busy'],
    [() => Response.json({ type: 'error', error: { type: 'overloaded_error', message: 'busy' } }, { status: 529 }), 'ai_busy'],
    [() => Response.json({ type: 'error', error: { type: 'invalid_request_error', message: 'bad' } }, { status: 400 }), 'ai_failed'],
  ];
  for (const [respond, code] of cases) {
    await withServer(() => respond(), async (baseURL) => {
      const out = await makeAnalyzer('sk-test', { baseURL, maxRetries: 0 })({ base64: 'AAAA', mediaType: 'image/jpeg' });
      assertEquals(out.ok, false, code);
      if (!out.ok) assertEquals(out.code, code);
      if (!out.ok && ['ai_declined', 'ai_failed'].includes(code) && out.usage) assert(out.usage.input_tokens === 1500, 'usage kept on a billed failure');
    });
  }
});

// ---------------------------------------------------------------------------
// supabaseBackend against a fake Supabase API
// ---------------------------------------------------------------------------

Deno.test('talks to Supabase as expected', async () => {
  const seen: string[] = [];
  await withServer((r, body) => {
    const u = new URL(r.url);
    const auth = r.headers.get('Authorization');
    seen.push(`${r.method} ${u.pathname}${u.search} ${auth} ${body}`);
    if (u.pathname === '/auth/v1/user') {
      return auth === 'Bearer aina-token' ? Response.json({ id: AINA, aud: 'authenticated' })
        : Response.json({ msg: 'bad jwt' }, { status: 401 });
    }
    if (u.pathname === '/rest/v1/rpc/claim_ai_quota') {
      return Response.json({ allowed: true, usage_id: 9, used: 1, quota: 10, resets_at: '2027-01-01T00:00:00Z' });
    }
    if (u.pathname === '/rest/v1/rpc/release_ai_quota') return new Response(null, { status: 204 });
    if (u.pathname.startsWith('/storage/v1/object/')) {
      return u.pathname.endsWith(`${AINA}/meal-1.jpg`) && auth === 'Bearer aina-token'
        ? new Response(new Uint8Array([1, 2, 3]), { headers: { 'Content-Type': 'image/jpeg' } })
        : Response.json({ error: 'not_found', message: 'Object not found', statusCode: '404' }, { status: 400 });
    }
    if (u.pathname === '/rest/v1/food_scans' && r.method === 'POST') {
      return Response.json({ id: 'scan-9' }, { status: 201 });
    }
    if (u.pathname === '/rest/v1/food_scans' && r.method === 'PATCH') return new Response(null, { status: 204 });
    return new Response('unexpected', { status: 500 });
  }, async (url) => {
    const b = supabaseBackend(url, 'sb_publishable_test', 'sb_secret_test');
    assertEquals(await b.userFromToken('aina-token'), AINA);
    assertEquals(await b.userFromToken('forged'), null);
    assertEquals((await b.claimQuota(AINA)).usage_id, 9);
    await b.releaseQuota(9);
    assertEquals(await b.downloadImage('aina-token', `${AINA}/meal-1.jpg`), new Uint8Array([1, 2, 3]));
    assertEquals(await b.downloadImage('aina-token', `${AINA}/missing.jpg`), null);
    assertEquals(await b.createScan(AINA, `${AINA}/meal-1.jpg`), 'scan-9');
    await b.finishScan('scan-9', { status: 'completed', model: MODEL, result: validateResult(GOOD)! });
  });
  const find = (s: string) => seen.find((l) => l.includes(s)) ?? '';
  assert(find('rpc/claim_ai_quota').includes('Bearer sb_secret_test'), 'quota is claimed with the secret key');
  assert(find('rpc/claim_ai_quota').includes(`"p_user":"${AINA}"`));
  assert(find('rpc/claim_ai_quota').includes('"p_feature":"food_scan"'));
  assert(find('rpc/release_ai_quota').includes('"p_usage_id":9'));
  assert(find('/storage/v1/object/').includes('Bearer aina-token'), "the photo is fetched with the user's own token");
  assert(find('POST /rest/v1/food_scans').includes('"status":"pending"'));
  assert(find('PATCH /rest/v1/food_scans?id=eq.scan-9').includes('"status":"completed"'));
  assert(!seen.some((l) => l.includes('unexpected')));
});
