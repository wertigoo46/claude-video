#!/usr/bin/env node
/* Interpenetration QC for a 3D Kaz project: steps through every shot, poses the scene exactly as the
   renderer does, and asks the page's window.KAZ_QC(shot) probe (see qcprobe.js) how deep any arm,
   hand or forearm sinks into a torso, head, leg, the other arm, another person or a solid prop.

   node studio3d/qc.js <project-dir> [--between] [--step 2] [--shots 3,4] [--tol 0.006] [--size 270x480]
   Prints one line per shot (worst depth, when and what) and exits 1 when anything is over --tol. */
const http = require('http'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
const project = path.resolve(args.find(a => !a.startsWith('--') && !(args[args.indexOf(a) - 1] || '').startsWith('--')) || '.');
const studio = __dirname, [W, H] = String(flag('size', '270x480')).split('x').map(Number), FPS = 30;
const step = +flag('step', 2), tol = +flag('tol', .006), only = flag('shots', null) ? String(flag('shots')).split(',').map(Number) : null;
const threePath = path.join(studio, 'node_modules/three/build/three.min.js');
const files = { '/three.min.js': threePath, '/kit.js': path.join(studio, 'kit.js'), '/dizzo.js': path.join(studio, 'dizzo.js'), '/shots.js': path.join(project, 'shots.js') };
const readJSON = n => { const f = path.join(project, n); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
const voiceJS = `KAZ.ENV = ${JSON.stringify(readJSON('envelope.json'))};\nKAZ.WORDS = ${JSON.stringify(readJSON('transcript.json'))};\n`;
const srv = http.createServer((q, r) => {
  const u = q.url.split('?')[0];
  if (u === '/voice.js') { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end(voiceJS); }
  const f = files[u] || (u === '/' ? path.join(studio, 'page.html') : null);
  if (!f) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(f).pipe(r);
});
(async () => {
  const { chromium } = require('playwright');
  await new Promise(r => srv.listen(0, r));
  const browser = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  const errors = []; page.on('pageerror', e => { errors.push(e.message); console.error('[shots.js error]', e.message); });
  await page.goto(`http://localhost:${srv.address().port}/?w=${W}&h=${H}&fps=${FPS}`);
  await page.waitForFunction('window.KAZ_READY===true', null, { timeout: 30000 });
  if (!(await page.evaluate('typeof window.KAZ_QC'))) { console.error('shots.js has no KAZ_QC probe (include qcprobe.js)'); process.exit(2); }
  const { durs } = await page.evaluate('window.KAZ_INFO()');
  let bad = 0;
  for (let s = 0; s < durs.length; s++) {
    if (only && !only.includes(s)) continue;
    const n = Math.round(durs[s] * FPS), worst = {}; let top = null;
    for (let f = 0; f < n; f += step) {
      await page.evaluate(([s, f]) => window.KAZ_DRAW(s, f), [s, f]);
      const hits = await page.evaluate(s => window.KAZ_QC(s), s);
      for (const h of hits) { const key = h.who + ' ' + h.what; if (!worst[key] || h.d > worst[key].d) worst[key] = { ...h, f }; if (!top || h.d > top.d) top = { ...h, f }; }
    }
    if (n > 1 && (n - 1) % step) { await page.evaluate(([s, f]) => window.KAZ_DRAW(s, f), [s, n - 1]); for (const h of await page.evaluate(s => window.KAZ_QC(s), s)) { const key = h.who + ' ' + h.what; if (!worst[key] || h.d > worst[key].d) worst[key] = { ...h, f: n - 1 }; } }
    await page.evaluate(s => window.KAZ_FREE(s), s);
    const SELF = /upper→torso|forearm\/hand→torso|arm[LR]→head|→legs|arm↔arm|→prop/; const between = flag('between', false);
    const over = Object.entries(worst).filter(([k, h]) => h.d > tol && !(between && SELF.test(k))).sort((a, b) => b[1].d - a[1].d);
    if (over.length) bad++;
    console.log(`shot ${String(s).padStart(2)}: ${over.length ? 'FAIL' : 'ok  '}` + over.slice(0, 6).map(([k, h]) => `  ${k} ${(h.d * 100).toFixed(1)}cm @${(h.f / FPS).toFixed(2)}s`).join(''));
  }
  if (errors.length) console.log(`${errors.length} page errors`);
  console.log(bad ? `${bad} shot(s) with interpenetration over ${(tol * 100).toFixed(1)} cm` : 'all clean');
  await browser.close(); srv.close(); process.exit(bad || errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
