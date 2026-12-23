// ================= Instagram story teaser (15 s, 9:16): Episod 2 re-cut as a cinematic trailer =================
// Each beat plays one Episod 2 shot from a chosen moment (Ep2 time), so the lip-sync, poses and voice all line up;
// on top: letterbox, a teal/amber grade, a vignette, white flash cuts, punch-in and camera shake, trailer subtitles, a title card.
const FPS = 30;
// [Ep2 shot, Ep2 start time, frames, options]; cuts land on the score's beats (4.0, 7.5, 8.0) and the title on its last chord
const TZ = [
  [6, 21.98, 53, { shake: .6, sub: [[0, '“Hahaha! Driver?”']] }],
  [22, 65.32, 67, { flash: 1, push: .06, sub: [[0, '“Kau ingat kau sorang je ada bukti?”']] }],
  [24, 72.45, 105, { flash: 1, push: .05, sub: [[0, 'Suara aku…'], [74.7, 'Suara aku… ugut nak bunuh dia.']] }],
  [25, 76.30, 15, { flash: 1, shake: 1.6, punch: .1 }],
  [28, 86.65, 67, { flash: 1, push: .05, sub: [[0, '“Tolong parkingkan…”'], [88.4, '“Tolong parkingkan… driver.”']] }],
  [32, 99.20, 27, { dip: 1, push: .07 }],
  [35, 105.70, 72, { push: .04, sub: [[0, 'Sejak bila…'], [106.6, 'Sejak bila… dia kerja untuk Firdaus?']] }],
];
const TITLE_F = 44, END_SUB = 14.45;   // the title card; the last line keeps playing over it
const TSTART = []; { let f = 0; for (const z of TZ) { TSTART.push(f / FPS); f += z[2]; } TSTART.push(f / FPS); }

// ---------- overlay (DOM, captured with the canvas) ----------
const OV = (() => {
  const st = document.getElementById('stage'), W = st.clientWidth, H = st.clientHeight, u = Math.min(W, H) / 720;
  const div = (css) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;pointer-events:none;' + css; st.appendChild(d); return d; };
  const grade = div('inset:0;mix-blend-mode:soft-light;background:linear-gradient(to bottom,rgba(20,90,120,.55),rgba(40,70,90,.25) 45%,rgba(255,150,60,.35))');
  const vig = div('inset:0;background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 42%,rgba(0,0,0,.62) 100%)');
  const BAR = Math.round(150 * u / 1.5);
  const top = div(`left:0;right:0;top:0;height:${BAR}px;background:#000`), bot = div(`left:0;right:0;bottom:0;height:${BAR}px;background:#000`);
  const flash = div('inset:0;background:#fff;opacity:0'), black = div('inset:0;background:#000;opacity:0');
  const card = div('inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;font-family:Inter,"Helvetica Neue",Arial,sans-serif;text-align:center');
  card.innerHTML = `<div style="display:flex;align-items:center;gap:${18 * u}px;color:#ebeef5;font-weight:800;font-size:${15 * u}px;letter-spacing:.6em;margin-bottom:${14 * u}px">
      <span style="display:block;width:${48 * u}px;height:${2 * u}px;background:#ffc83c"></span>EPISOD 2<span style="display:block;width:${48 * u}px;height:${2 * u}px;background:#ffc83c"></span></div>
    <div style="color:#f2f4fa;font-weight:900;font-size:${40 * u}px;letter-spacing:.14em;line-height:1">KONONNYA</div>
    <div style="color:#ffc83c;font-weight:900;font-size:${56 * u}px;letter-spacing:.02em;line-height:1.1;text-shadow:0 0 ${26 * u}px rgba(255,170,40,.55)">“DRIVER GRAB”</div>
    <div id="tzwhen" style="margin-top:${22 * u}px;padding:${8 * u}px ${18 * u}px;border:${1.5 * u}px solid rgba(255,200,60,.85);border-radius:${6 * u}px;color:#fff;font-weight:800;font-size:${17 * u}px;letter-spacing:.16em;background:rgba(255,200,60,.08)">HARI NI · KHAMIS 24 DIS · <span style="color:#ffc83c">12 TENGAH HARI</span></div>`;
  const sub = div(`left:7%;right:7%;bottom:${Math.round(H * .225)}px;text-align:center;color:#fff;font-style:italic;font-family:"Bitstream Charter",Charter,Caladea,Georgia,serif;font-size:${33 * u}px;line-height:1.3;text-shadow:0 2px ${10 * u}px rgba(0,0,0,.85),0 0 ${3 * u}px rgba(0,0,0,.9)`);
  return { grade, vig, top, bot, flash, black, card, sub, u };
})();
const clearEp2Overlays = () => { const c = document.getElementById('cap'); c.innerHTML = ''; const t = document.getElementById('title'); t.innerHTML = ''; t.style.opacity = 0; document.getElementById('vig').style.opacity = .6; };
const GRADE = 'contrast(1.14) saturate(.92) brightness(1.03)';
const wob = (t, s) => Math.sin(t * 13.1 + s) * .6 + Math.sin(t * 23.7 + s * 2.3) * .3 + Math.sin(t * 41.3 + s * 4.1) * .1;

TZ.forEach(([j, src, frames, o], i) => {
  const E = EP[j], st0 = TSTART[i], dur = frames / FPS;
  K.shot({ caption: '', hud: false, dur, setup() {
    const L = E.setup(K), cam = L.camera, base = { p: cam.position.clone(), q: cam.quaternion.clone(), fov: cam.fov };
    return { scene: L.scene, camera: cam, update(t, k) {
      cam.position.copy(base.p); cam.quaternion.copy(base.q); cam.fov = base.fov;   // undo last frame's shake/zoom before the shot moves the camera
      const T0 = src + t; L.update(T0 - B[j], (T0 - B[j]) / E.dur);
      base.p.copy(cam.position); base.q.copy(cam.quaternion); base.fov = cam.fov;
      // push-in over the beat, a quick punch at the cut, a hand-held shake on the hits
      const z = (1 - (o.push || .03) * (t / dur)) * (1 + (o.punch || (o.flash ? .045 : 0)) * Math.exp(-t * 9));
      cam.fov = base.fov * z; cam.updateProjectionMatrix();
      const sh = (o.shake || .15) * (.004 + .01 * Math.exp(-t * 5) * (o.shake ? 1 : 0)), gt = st0 + t;
      cam.rotateY(wob(gt, 1) * sh); cam.rotateX(wob(gt, 7) * sh * .8); cam.rotateZ(wob(gt, 3) * sh * .5);
      clearEp2Overlays(); document.getElementById('c').style.filter = GRADE;
      OV.flash.style.opacity = o.flash ? Math.max(0, 1 - t * FPS / 3.5) * .9 : 0;
      OV.black.style.opacity = o.dip ? 1 - smooth(t / .3) : 0;
      OV.card.style.opacity = 0;
      let s = ''; for (const [a, txt] of (o.sub || [])) if (a === 0 || T0 >= a) s = txt;
      OV.sub.innerHTML = s; OV.sub.style.opacity = s ? 1 : 0; OV.sub.style.transform = '';
    } };
  } });
});

// title card: black, the series title lands with the last word still in the air
K.shot({ caption: '', hud: false, dur: TITLE_F / FPS, setup() {
  const scene = new T.Scene(); scene.background = new T.Color(0); const cam = K.camera(40);
  return { scene, camera: cam, update(t) { const gt = TSTART[TZ.length] + t;
    clearEp2Overlays(); document.getElementById('c').style.filter = '';
    OV.flash.style.opacity = Math.max(0, 1 - t * FPS / 4) * .85; OV.black.style.opacity = 0;
    const a = smooth(t / .25); OV.card.style.opacity = a;   // held to the last frame so the time can be read
    OV.card.style.transform = `scale(${1.1 - .1 * ease(Math.min(1, t / .9))})`;
    const wh = document.getElementById('tzwhen'); wh.style.opacity = smooth((t - .3) / .25); wh.style.transform = `translateY(${(1 - ease(Math.min(1, (t - .3) / .4))) * 12}px)`;
    const s = gt < END_SUB ? 'Sejak bila… dia kerja untuk Firdaus?' : '';
    OV.sub.innerHTML = s; OV.sub.style.opacity = s ? 1 - smooth((gt - (END_SUB - .25)) / .25) : 0;
  } };
} });
