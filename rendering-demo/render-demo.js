#!/usr/bin/env node
/* Rendering optimization demo. READ-ONLY on the production project: it serves the project's shots.js to headless Chromium exactly
   like studio3d/render.js does, renders ONE shot, and writes its MP4 + timing JSON into rendering-demo/out/.
     A (original):  KAZ_SS=2, the project's shots.js byte for byte.
     B (optimized): KAZ_SS=1.5, plus two render-only changes applied to an IN-MEMORY copy of shots.js / at runtime:
       1. lens post chain sized to the output (bokeh at 1/2 output, bloom/streak at 1/2 output) instead of to the supersampled buffer;
          blur radii and the CoC thresholds are rescaled so the blur reads the same in output pixels;
       2. shadow casters culled per frame: meshes outside a widened view frustum (+1.5 m) or tiny (bounding radius < 3 cm) skip the
          shadow-map pass. Shadow maps, lights, materials, models and animation are untouched.
   Captions and the title overlay are hidden in both (visual test only). Same frames, same JPEG q96 -> x264 CRF 15 encode for both.
   usage: node render-demo.js --project <dir> --shot 2 --variant A|B --out <file.mp4>                                                  */
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { chromium } = require('/home/user/claude-video/studio3d/node_modules/playwright');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const project = path.resolve(arg('project')), SHOT = +arg('shot', 2), V = arg('variant', 'A'), OUT = path.resolve(arg('out'));
const W = 1080, H = 1920, FPS = 30, SS = V === 'A' ? 2 : 1.5, studio = '/home/user/claude-video/studio3d';

function shotsFor(v) {
  let s = fs.readFileSync(path.join(project, 'shots.js'), 'utf8');
  if (v === 'A') return s;
  const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(`patch target found ${n}x: ${a.slice(0, 60)}`); s = s.replace(a, () => b); };
  // 1. post chain at output-relative size (PS = .5 of output for bokeh, .5 of output for bloom, as the original gets at SS 2)
  rep('const hw = Math.ceil(W / 2), hh = Math.ceil(H / 2), qw = Math.ceil(W / 4), qh = Math.ceil(H / 4);',
      'const _q = new URLSearchParams(location.search), OW = +_q.get("w") || W, OH = +_q.get("h") || H; const hw = Math.ceil(OW * .5), hh = Math.ceil(OH * .5), qw = Math.ceil(OW / 2), qh = Math.ceil(OH / 2);');
  rep('const ap = (o.fstop ?? 1) * 22 * outPx * ss / 2, mr = (o.maxBlur ?? 15) * outPx * ss / 2;',
      'const KS = rt.half.width / (W / ss), ap = (o.fstop ?? 1) * 22 * outPx * KS, mr = (o.maxBlur ?? 15) * outPx * KS;');
  rep('mHalf.uniforms.px.value.set(1 / W, 1 / H);', 'mHalf.uniforms.px.value.set((W / rt.half.width) / 2 / W, (H / rt.half.height) / 2 / H);');
  // CoC is in half-res texels; at half = 1/2 output a texel is 2 output px, so the pixel-unit constants halve
  rep('float w0 = 1. / max(r0 * r0, 1.);', 'float w0 = 1. / max(r0 * r0, .25);');
  rep('float cover = smoothstep(rr - 1., rr + .5, rs);', 'float cover = smoothstep(rr - .5, rr + .25, rs);');
  rep('float w = cover / max(rs * rs, 1.) *', 'float w = cover / max(rs * rs, .25) *');
  rep('float r = abs(c0.a) * .4; if (r < 1.) {', 'float r = abs(c0.a) * .4; if (r < .5) {');
  rep('float w = smoothstep(.5, 2., abs(s.a) * .4);', 'float w = smoothstep(.25, 1., abs(s.a) * .4);');
  rep('float m = smoothstep(.35, 1.6, abs(coc));', 'float m = smoothstep(.175, .8, abs(coc));');
  return s;
}
// 2. shadow caster culling (B only), installed around the lens pass so it runs once per frame before the scene render
const CULL = `(() => { const T = KAZ.THREE, fr = new T.Frustum(), m = new T.Matrix4(), sp = new T.Sphere(), wide = new T.PerspectiveCamera();
  window.CULLSTAT = { frames: 0, cast0: 0, cast: 0 };
  const oc = CINE.render.bind(CINE); CINE.render = (r, L, o, t) => { const cam = L.camera; cam.updateMatrixWorld();
    wide.copy(cam); wide.fov = Math.min(150, cam.fov * 1.8); wide.aspect = cam.aspect * 1.4; wide.far = cam.far; wide.updateProjectionMatrix(); wide.updateMatrixWorld();
    m.multiplyMatrices(wide.projectionMatrix, wide.matrixWorldInverse); fr.setFromProjectionMatrix(m); L.scene.updateMatrixWorld();
    let c0 = 0, c1 = 0; L.scene.traverse(x => { if (!x.isMesh) return; if (x.userData._cs0 === undefined) x.userData._cs0 = x.castShadow; if (!x.userData._cs0) return; c0++;
      if (!x.geometry.boundingSphere) x.geometry.computeBoundingSphere(); sp.copy(x.geometry.boundingSphere).applyMatrix4(x.matrixWorld);
      const keep = sp.radius >= .03 && (sp.radius += 1.5, fr.intersectsSphere(sp)); x.castShadow = keep; if (keep) c1++; });
    CULLSTAT.frames++; CULLSTAT.cast0 += c0; CULLSTAT.cast += c1; oc(r, L, o, t); }; })();`;

// 2c. (variant C) light-aware culling: a mesh keeps casting if, for ANY shadow-casting light, the segment its shadow travels along
//     (from the mesh, away from the light, up to 40 m or the light's range) passes within 1.5 m of the widened view frustum.
//     No size rule. Catches long low-sun shadows from objects outside the frame, which variant B dropped.
const CULL_C = `(() => { const T = KAZ.THREE, fr = new T.Frustum(), m = new T.Matrix4(), sp = new T.Sphere(), wide = new T.PerspectiveCamera(), d = new T.Vector3(), lp = new T.Vector3(), lt = new T.Vector3(), c = new T.Vector3();
  window.CULLSTAT = { frames: 0, cast0: 0, cast: 0 };
  const oc = CINE.render.bind(CINE); CINE.render = (r, L, o, t) => { const cam = L.camera; cam.updateMatrixWorld();
    wide.copy(cam); wide.fov = Math.min(150, cam.fov * 1.8); wide.aspect = cam.aspect * 1.4; wide.far = cam.far; wide.updateProjectionMatrix(); wide.updateMatrixWorld();
    m.multiplyMatrices(wide.projectionMatrix, wide.matrixWorldInverse); fr.setFromProjectionMatrix(m); L.scene.updateMatrixWorld();
    const lights = []; L.scene.traverse(x => { if (x.isLight && x.castShadow && x.visible) { x.getWorldPosition(lp); const e = { pos: lp.clone(), dir: null, range: Math.min(40, x.distance || 40) };
      if (x.isDirectionalLight) { x.target.updateMatrixWorld(); x.target.getWorldPosition(lt); e.dir = lt.clone().sub(lp).normalize(); } lights.push(e); } });
    let c0 = 0, c1 = 0; L.scene.traverse(x => { if (!x.isMesh) return; if (x.userData._cs0 === undefined) x.userData._cs0 = x.castShadow; if (!x.userData._cs0) return; c0++;
      if (!x.geometry.boundingSphere) x.geometry.computeBoundingSphere(); sp.copy(x.geometry.boundingSphere).applyMatrix4(x.matrixWorld); c.copy(sp.center); const R = sp.radius + 1.5;
      let keep = false;
      for (const e of lights) { if (e.dir) d.copy(e.dir); else d.copy(c).sub(e.pos).normalize(); const len = e.dir ? 40 : Math.max(0, e.range - c.distanceTo(e.pos)) + R;
        for (let s = 0; s <= len && !keep; s += 1) { sp.center.copy(c).addScaledVector(d, s); sp.radius = R; keep = fr.intersectsSphere(sp); } if (keep) break; }
      x.castShadow = keep; if (keep) c1++; });
    CULLSTAT.frames++; CULLSTAT.cast0 += c0; CULLSTAT.cast += c1; oc(r, L, o, t); }; })();`;

const files = { '/three.min.js': studio + '/node_modules/three/build/three.min.js', '/kit.js': studio + '/kit.js', '/dizzo.js': studio + '/dizzo.js' };
const SHOTS = shotsFor(V), ENV = fs.readFileSync(path.join(project, 'envelope.json'), 'utf8'), TR = fs.existsSync(path.join(project, 'transcript.json')) ? fs.readFileSync(path.join(project, 'transcript.json'), 'utf8') : 'null';
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0];
  if (u === '/shots.js') { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end(SHOTS); }
  if (u === '/voice.js') { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end(`KAZ.ENV = ${ENV};\nKAZ.WORDS = ${TR};\n`); }
  const f = files[u] || (u === '/' ? studio + '/page.html' : null); if (!f) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(f).pipe(r); });

(async () => {
  const T00 = Date.now(); await new Promise(r => srv.listen(0, r));
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const errors = []; page.on('pageerror', e => { errors.push(e.message); console.error('[page error]', e.message); });
  await page.goto(`http://localhost:${srv.address().port}/?w=${W}&h=${H}&fps=${FPS}&ss=${SS}`);
  await page.waitForFunction('window.KAZ_READY===true', null, { timeout: 60000 }); await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: '#cap,#title{display:none!important}' });          // visual test: no captions / title overlay
  if (V === 'B') await page.evaluate(CULL); if (V === 'C') await page.evaluate(CULL_C);
  const { durs } = await page.evaluate('window.KAZ_INFO()'); const n = Math.min(+arg('nframes', 1e9), Math.round(durs[SHOT] * FPS));   // --nframes: smoke test only
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  const enc = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '15', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', String(FPS), OUT], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise(r => enc.on('exit', r));
  let t = Date.now(); await page.evaluate(s => window.KAZ_DRAW(s, 0), SHOT); const setup = Date.now() - t;   // frame 0 includes the shot's setup
  const per = []; t = Date.now(); let buf = await page.screenshot({ type: 'jpeg', quality: 96 }); enc.stdin.write(buf); per.push(Date.now() - t);
  for (let f = 1; f < n; f++) { t = Date.now(); await page.evaluate(([s, f]) => window.KAZ_DRAW(s, f), [SHOT, f]); buf = await page.screenshot({ type: 'jpeg', quality: 96 });
    if (!enc.stdin.write(buf)) await new Promise(r => enc.stdin.once('drain', r)); per.push(Date.now() - t); if (f % 20 === 0) console.log(`${V}: frame ${f}/${n}`); }
  enc.stdin.end(); if ((await done) !== 0) throw new Error('ffmpeg failed');
  const cull = V !== 'A' ? await page.evaluate(() => CULLSTAT) : null;
  const total = (Date.now() - T00) / 1000, frames = per.reduce((a, b) => a + b, 0) / 1000;
  const stats = { variant: V, shot: SHOT, frames: n, ss: SS, size: `${W}x${H}`, fps: FPS, setup_s: setup / 1000, frames_s: +frames.toFixed(1), sec_per_frame: +(frames / n).toFixed(2), total_s: +total.toFixed(1),
    shadow_casters_avg: cull ? { before: Math.round(cull.cast0 / cull.frames), after: Math.round(cull.cast / cull.frames) } : null, page_errors: errors.length };
  fs.writeFileSync(OUT.replace(/\.mp4$/, '.json'), JSON.stringify(stats, null, 2)); console.log(JSON.stringify(stats));
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
