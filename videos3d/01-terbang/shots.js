/* "What if semua orang boleh terbang?" — comedy short, 9:16, 12 shots cut to the voiceover (29.7 s). */
const K = KAZ, T = K.THREE, D = K.D, PI = Math.PI;
const { ramp, pop, lerp, clamp, smooth, rng, box, cyl, ball } = K;
K.config({ leftLabel: 'ORANG TERBANG', rightLabel: 'STATUS LANGIT', prefix: '', capIn: .06, capOut: .12 });

// vertical / TikTok safe zones: captions above the bottom UI, HUD below the top tabs
(() => {
  const cap = document.getElementById('cap'); cap.style.bottom = 'calc(var(--u)*300px)'; cap.style.fontSize = 'calc(var(--u)*38px)';
  cap.style.left = cap.style.right = '5%';
  ['hl', 'hr'].forEach(id => document.getElementById(id).style.top = 'calc(var(--u)*150px)');
  document.getElementById('hl').style.left = document.getElementById('hr').style.right = 'calc(var(--u)*40px)';
})();

// cut points (s), in the voiceover pauses
const B = [0, 2.30, 3.75, 5.55, 9.40, 10.95, 12.57, 14.62, 18.10, 19.88, 22.84, 25.05, 27.80, 29.70];
let n = 0;
const S = f => { const i = n++, st = B[i]; K.shot(Object.assign({ dur: (Math.round(B[i + 1] * 30) - Math.round(B[i] * 30)) / 30 }, f(st))); };
const CORAL = '#ff7a66', GOLD = '#e8c56a';

// ---------- characters ----------
const SKINS = [0xc98d64, 0xb07a52, 0xe0ac84, 0x9a6440];
function plaidMat() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#7a1f2b'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = 'rgba(30,90,60,.75)'; for (let i = 0; i < 128; i += 32) { g.fillRect(i, 0, 14, 128); g.fillRect(0, i, 128, 14); }
  g.fillStyle = 'rgba(240,220,170,.55)'; for (let i = 20; i < 128; i += 32) { g.fillRect(i, 0, 3, 128); g.fillRect(0, i, 128, 3); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 2);
  return new T.MeshStandardMaterial({ map: t, roughness: .9, side: T.DoubleSide, flatShading: true });
}
function pakcik() {
  const p = K.person({ shirt: 0x2f8f7f, pants: 0xc98d64, skin: 0xc98d64, hair: 0xd8d8d8 });
  p.parts.head.add(cyl(.215, .225, .15, 0x15151a, 0, .47, -.01, 14));            // kopiah
  p.parts.head.add(box(.12, .03, .03, 0xd8d8d8, 0, .17, .235));                  // misai putih
  p.add(box(.5, .3, .34, 0xf6f6f6, 0, .74, 0));                                   // seluar dalam putih
  [[-.12, .05], [.1, -.06], [0, .1]].forEach(([x, y]) => p.add(box(.07, .07, .01, 0xff6a8a, x, .74 + y, .175)));  // corak hati
  const sr = new T.Group(); sr.position.y = .88; p.add(sr);
  const m = plaidMat();
  sr.add(K.mesh(new T.CylinderGeometry(.3, .37, .8, 12, 1, true), m, 0, -.4, 0));
  sr.add(K.mesh(new T.TorusGeometry(.3, .045, 6, 14), m, 0, -.02, 0)).rotation.x = PI / 2;
  p.sarong = sr; return p;
}
function makcik() {
  const p = K.person({ shirt: 0xe07aa8, pants: 0xe07aa8, skin: 0xd9a27a, hair: 0x6a4fb0 });
  const h = p.parts.head;
  const td = K.mesh(new T.SphereGeometry(.27, 16, 12), K.mat(0x6a4fb0, { flatShading: false }), 0, .26, -.02); td.scale.set(1.02, 1.12, 1.02); h.add(td);
  const face = K.mesh(new T.CircleGeometry(.17, 18), K.mat(0xd9a27a, { flatShading: false }), 0, .22, .262); h.add(face);
  h.add(K.mesh(new T.ConeGeometry(.42, .45, 12), K.mat(0x6a4fb0), 0, -.12, 0));
  p.parts.eyes.forEach(e => e.position.z = .272); p.parts.mouth.position.z = .272;
  p.add(K.mesh(new T.CylinderGeometry(.27, .36, .82, 12), K.mat(0xc2578a), 0, .41, 0));  // kain
  const bag = new T.Group(); bag.position.set(0, -.78, .05);
  bag.add(box(.36, .32, .18, 0xf0a020, 0, -.2, 0)); bag.add(box(.37, .05, .19, 0xd04a20, 0, -.1, 0));
  const hd = K.mesh(new T.TorusGeometry(.12, .015, 6, 14, PI), K.mat(0xd04a20), 0, -.04, 0); bag.add(hd);
  [[-.08, 0x5aa83a], [.05, 0x6fc048], [.12, 0x5aa83a]].forEach(([x, c]) => { bag.add(cyl(.025, .025, .45, c, x, .05, 0, 6)); bag.add(cyl(.028, .028, .14, 0xf2f0e6, x, -.12, 0, 6)); });
  p.parts.armR.add(bag); return p;
}
function boss() {
  const p = K.person({ shirt: 0xf4f4f0, pants: 0x262a38, skin: 0xd9a27a, hair: 0x1a1a1a });
  p.add(box(.12, .5, .02, 0xc0303a, 0, 1.15, .16));                              // tali leher
  p.add(box(.18, .64, .32, 0x262a38, -.19, 1.12, .005)); p.add(box(.18, .64, .32, 0x262a38, .19, 1.12, .005));  // kot
  p.parts.head.add(box(.16, .035, .03, 0x1a1a1a, 0, .17, .235));                 // misai
  return p;
}
const SHIRTS = [0xc25b4a, 0x4a6fc2, 0xd9a441, 0x7a5fb0, 0x4f9a6a, 0xd97a9a, 0x3fa7b8, 0xf08a3a];
function randomPerson(r) {
  if (r() < .18) return makcik();
  return K.person({ shirt: SHIRTS[Math.floor(r() * SHIRTS.length)], pants: [0x3d4a66, 0x6b5a48, 0x2f2f33][Math.floor(r() * 3)],
    skin: SKINS[Math.floor(r() * 4)], hair: [0x2a1d14, 0x151515, 0x4a3324][Math.floor(r() * 3)], longHair: r() > .6 });
}

/** narrator: a plain blocky person, same style as everyone else, plus brows for expressions */
function guy() {
  const g = K.person({ shirt: 0x4f9a6a, pants: 0x3d4a66, skin: 0xc98d64, hair: 0x1d1612 }), p = g.parts, ink = new T.MeshBasicMaterial({ color: 0x1a1512 });
  p.browL = new T.Mesh(new T.BoxGeometry(.09, .02, .02), ink); p.browL.position.set(-.085, .315, .228); p.head.add(p.browL);
  p.browR = new T.Mesh(new T.BoxGeometry(.09, .02, .02), ink); p.browR.position.set(.085, .315, .228); p.head.add(p.browR);
  return g;
}
const P = {
  reset(g) { const p = g.parts; ['legL', 'legR', 'armL', 'armR', 'head'].forEach(n => p[n].rotation.set(0, 0, 0)); p.torso.rotation.set(0, 0, 0); g.position.y = g.baseY; P.brows(g, 0); },
  idle(g, t, look = .2) { const p = g.parts; g.position.y = g.baseY + Math.sin(t * 2.2) * .008; p.head.rotation.y += Math.sin(t * .8) * look; p.armL.rotation.z = -.06 + Math.sin(t * 2.2) * .02; p.armR.rotation.z = .06 - Math.sin(t * 2.2) * .02;
    const b = (t + .4) % 3.3 < .13 ? .1 : 1; p.eyes.forEach(e => e.scale.y = b); },
  talk(g, T0) { const env = K.ENV, o = env ? env[clamp(Math.round(T0 * 30), 0, env.length - 1)] || 0 : 0; g.parts.mouth.scale.set(1 - o * .2, 1 + o * 6, 1); },
  brows(g, a) { const p = g.parts; p.browL.rotation.z = -a * .35; p.browR.rotation.z = a * .35; },
};
/** wrapper for flying: piv rotates about the body centre; +z of the wrapper = direction the head points */
function flyer(ch) { const w = new T.Group(), piv = new T.Group(); ch.position.y = -1; piv.add(ch); w.add(piv); w.piv = piv; w.ch = ch; return w; }
/** superman pose. ch = K.person or K.dizzo; amt 0..1 */
function flyPose(ch, t, amt = 1, oneArm = false) {
  const p = ch.parts;
  p.armR.rotation.x = lerp(0, -2.95, amt);
  p.armL.rotation.x = lerp(0, oneArm ? -.2 : -2.95, amt);
  p.legL.rotation.x = Math.sin(t * 5) * .12 * amt; p.legR.rotation.x = -Math.sin(t * 5) * .12 * amt;
}

// ---------- world ----------
function clouds(scene, seed = 3, n = 10, { y = 14, spread = 60, z = -30 } = {}) {
  const r = rng(seed), g = new T.Group(), m = K.mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: .25 });
  for (let i = 0; i < n; i++) {
    const c = new T.Group();
    for (let j = 0; j < 4; j++) { const b = K.mesh(new T.IcosahedronGeometry(1.2 + r() * 1.2, 1), m, j * 1.5 - 2.2, r() * .8, (r() - .5) * 1.2); b.castShadow = false; c.add(b); }
    c.position.set((r() - .5) * spread, y + r() * 10, z - r() * 30); c.scale.set(1.4, .8, 1); g.add(c);
  }
  scene.add(g); return g;
}
function birds(scene, seed = 9, n = 5, at = [0, 12, -15]) {
  const r = rng(seed), list = [];
  for (let i = 0; i < n; i++) {
    const b = new T.Group(); const wl = box(.5, .04, .16, 0x22232a, -.25, 0, 0), wr = box(.5, .04, .16, 0x22232a, .25, 0, 0); b.add(wl, wr);
    b.wl = wl; b.wr = wr; b.o = [at[0] + (r() - .5) * 8, at[1] + r() * 4, at[2] + (r() - .5) * 6, r() * 6]; scene.add(b); list.push(b);
  }
  return t => list.forEach(b => { const [x, y, z, ph] = b.o; b.position.set(x + t * 1.5, y + Math.sin(t + ph) * .4, z); const a = Math.sin(t * 9 + ph) * .5; b.wl.rotation.z = a; b.wr.rotation.z = -a; });
}
function lamp(x, z) {
  const g = new T.Group(); g.add(cyl(.07, .09, 4.2, 0x50545c, 0, 2.1, 0, 6)); g.add(box(1, .08, .08, 0x50545c, .45, 4.15, 0));
  g.add(K.mesh(new T.BoxGeometry(.4, .12, .25), K.glow(0xfff1c4, .8), .9, 4.08, 0)); g.position.set(x, 0, z); return g;
}
function shop(x, z, rot = 0) {
  const g = new T.Group();
  g.add(box(7, 3.6, 5, 0xf0e2c2, 0, 1.8, 0)); g.add(box(7.4, .25, 5.4, 0x8a4a2a, 0, 3.7, 0));
  const aw = box(7.2, .12, 1.6, 0x2f8f5f, 0, 2.7, 3.2); aw.rotation.x = -.25; g.add(aw);
  for (let i = 0; i < 6; i++) g.add(box(1.2, .1, 1.6, i % 2 ? 0xf5f1e6 : 0x2f8f5f, -3 + i * 1.2, 2.78, 3.25)).rotation.x = -.25;
  g.add(box(5, 1.9, .1, 0x2a3440, 0, 1.15, 2.52)); g.add(box(1.4, .9, .9, 0xc0303a, 2.6, .45, 3.1));
  const s = K.sign('KEDAI RUNCIT', 5.4, .9, { bg: '#ffd320', color: '#1c1c22' }); s.position.set(0, 3.25, 2.56); g.add(s);
  g.position.set(x, 0, z); g.rotation.y = rot; return g;
}
const WALLS = [0xe9dcc0, 0xf2c9a0, 0xc9e0d0, 0xf0e6a8, 0xd8c8e8, 0xf4d0c8];
const ROOFS = [0xb4532f, 0x3f6f8f, 0x8a3a2a, 0x5a6f3a];
/** Taman street along x: road at z=0, houses behind (z=-11), trees, lamps, fences, cars, hills, clouds. */
function town({ mood, seed = 1, shopX = 26, dusk = false } = {}) {
  const scene = K.outdoor(Object.assign({ range: 26, fogNear: 30, fogFar: 120 }, mood ? { mood } : { skyTop: '#5f9fe0', skyBottom: '#f1e6cc' }));
  const r = rng(seed);
  scene.add(K.road({ along: 'x', z: 0, x: 0, length: 220, width: 7 }));
  for (let i = -6; i <= 6; i++) {
    const x = i * 9;
    if (Math.abs(x - shopX) < 6) continue;
    scene.add(K.house(x, -11, { wall: WALLS[(i + 12) % WALLS.length], roof: ROOFS[(i + 12) % ROOFS.length], door: 0x6a3a22 }));
    scene.add(K.fence(x - 3.5, -7.6, 3, 0xf5f1e6)); scene.add(K.fence(x + .5, -7.6, 3, 0xf5f1e6));
    scene.add(K.tree(x + 4.5, -7, 1 + r() * .4, i + seed * 13, [0x3f8a35, 0x4f9a3a, 0x5fae44]));
    if (i % 2 === 0) scene.add(lamp(x + 2, -4.6));
    if (r() < .35) { const c = K.car([0xc0303a, 0x2f6fb8, 0xf2f2f2, 0x3a3a42][Math.floor(r() * 4)]); c.position.set(x - 1, 0, -9.2); c.rotation.y = PI / 2; scene.add(c); }
  }
  // near side: trees + palms + a few houses (seen in vertical frames)
  for (let i = -5; i <= 5; i++) {
    const x = i * 11 + 4;
    scene.add(K.tree(x, 8 + r() * 3, 1.1 + r() * .4, 40 + i, [0x3f8a35, 0x5fae44, 0x6fc048]));
    if (i % 2) scene.add(K.house(x + 4, 24, { wall: WALLS[(i + 20) % WALLS.length], roof: ROOFS[(i + 20) % ROOFS.length], rot: PI }));
  }
  scene.add(shop(shopX, -11));
  [[-40, -70, 2.2, 0x6f8f6a], [-5, -85, 2.8, 0x5f7f62], [35, -75, 2.4, 0x6f8f6a], [70, -90, 3, 0x5f7f62]].forEach(([x, z, s, c]) => {
    const m = K.mountain(x, z, s, c); m.children[1].visible = false; scene.add(m);
  });
  clouds(scene, seed + 2, 12, { y: 16, spread: 120, z: -30 });
  scene.birds = birds(scene, seed + 5, 6, [-10, 13, -18]);
  return scene;
}
const SKYMOOD = { skyTop: '#4f93e0', skyBottom: '#d9ecf8' };

// a stream of fliers crossing the sky; returns update(t)
function traffic(scene, { seed = 7, n = 14, y0 = 6, rows = 3, z0 = -4, speed = 2.2, both = true, spacing = 4.2, rowGap = 1.6 } = {}) {
  const r = rng(seed), list = [];
  for (let i = 0; i < n; i++) {
    const ch = randomPerson(r), w = flyer(ch); w.piv.rotation.x = PI / 2 - .2;
    const row = i % rows, dir = both && row % 2 ? -1 : 1;
    w.rotation.y = dir * PI / 2; w.o = { row, dir, x0: (Math.floor(i / rows) - n / rows / 2) * spacing + (r() - .5) * 1.5, ph: r() * 6, sp: speed * (.8 + r() * .4) };
    scene.add(w); list.push(w);
  }
  return t => list.forEach(w => {
    const o = w.o; w.position.set(o.x0 + o.dir * o.sp * t, y0 + o.row * rowGap + Math.sin(t * 2 + o.ph) * .12, z0 - o.row * 1.4);
    flyPose(w.ch, t + o.ph, 1);
  });
}
function hornLabel(scene, txt, pos, color = '#ffd320', size = 3) { const l = K.label(txt, size, color); l.position.set(...pos); scene.add(l); return l; }
function wind(scene, n = 14, seed = 4, box3 = [10, 8, 4]) {
  const r = rng(seed), m = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55 }), list = [];
  for (let i = 0; i < n; i++) { const s = new T.Mesh(new T.BoxGeometry(1.4 + r() * 1.5, .035, .035), m); s.o = [r(), (r() - .5) * box3[1], (r() - .5) * box3[2], 6 + r() * 6]; scene.add(s); list.push(s); }
  return (t, c) => list.forEach(s => { const [p, y, z, v] = s.o; s.position.set(c[0] + box3[0] / 2 - (((p * box3[0] + t * v) % box3[0]) + box3[0]) % box3[0], c[1] + y, c[2] + z); });
}

// ---------- shots ----------

// 1. Hook: Dizzo on the street looks up, people fly overhead
S(st => ({ hud: false, caption: 'What if semua orang<br>boleh terbang?', setup() {
  const scene = town({ seed: 1 }), cam = K.camera(50), g = guy(); g.position.set(0, 0, 2.5); g.rotation.y = .25; scene.add(g);
  const tr = traffic(scene, { seed: 11, n: 9, y0: 8.5, rows: 3, z0: -3, speed: 3, spacing: 6 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1.2, .35, 7.4], [.7, .4, 6.4], [0, 4.0, 0]);
    P.reset(g); P.idle(g, t, 0); g.parts.head.rotation.x = -.55 * ramp(t, .2, .5); P.talk(g, st + t);
    g.parts.armR.rotation.x = -2.6 * ramp(t, 1.0, .4); g.parts.armR.rotation.z = .3 * ramp(t, 1.0, .4);
    tr(t); scene.birds(t);
  } };
} }));

// 2. "Bunyi best, kan?" Dizzo floats up, grinning
S(st => ({ hud: false, caption: 'Bunyi best, kan?', setup() {
  const scene = town({ seed: 2 }), cam = K.camera(42), g = guy(); g.rotation.y = .15; scene.add(g);
  return { scene, camera: cam, update(t, k) {
    const lift = .9 * smooth(t / 1.4);
    K.dolly(cam, k, [.9, 2.2, 5.2], [.6, 2.6, 4.4], [0, 1.6 + lift, 0]);
    P.reset(g); P.idle(g, t, .1); g.position.y = lift; P.brows(g, -.6 * ramp(t, .2, .3)); P.talk(g, st + t);
    const up = ramp(t, .3, .35); g.parts.armL.rotation.z = -2.5 * up; g.parts.armR.rotation.z = 2.5 * up; g.parts.legL.rotation.x = -.5 * lift;
    scene.birds(t);
  } };
} }));

// 3. Day one: whole street lifts off
S(st => ({ value: (t, k) => ['1', '27', '4,310', '2 JUTA', '8 BILION'][Math.min(4, Math.floor(k * 5.5))], status: 'LAPANG', sub: 'HARI PERTAMA',
  caption: 'Hari pertama,<br>semua orang excited.', setup() {
  const scene = town({ seed: 3 }), cam = K.camera(52), r = rng(31), ppl = [];
  for (let i = 0; i < 9; i++) {
    const ch = randomPerson(r), w = flyer(ch); w.position.set(-8 + (i % 5) * 4 + (r() - .5), 1, -3.5 + Math.floor(i / 5) * 3); w.o = [.2 + r() * .8, 1 + r() * 1.5, r() * 6]; scene.add(w); ppl.push(w);
  }
  const tr = traffic(scene, { seed: 12, n: 6, y0: 12, rows: 2, z0: -8, speed: 3 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [0, 1.6, 15], [0, 3.2, 14], [0, 4.6, -2]);
    ppl.forEach(w => { const [t0, v, ph] = w.o, a = ramp(t, t0, .5), up = Math.max(0, t - t0);
      w.position.y = 1 + up * up * v * 1.6; w.piv.rotation.x = lerp(0, -.25, a); K.idle(w.ch, t + ph); w.ch.parts.armL.rotation.z = -2.6 * a; w.ch.parts.armR.rotation.z = 2.6 * a;
      w.ch.position.y = -1 + Math.sin(t * 8 + ph) * .05 * a; });
    tr(t); scene.birds(t);
  } };
} }));

// 4. Pakcik takes off to the kedai in his kain pelikat
S(st => ({ value: '8 BILION', status: 'LAPANG', sub: 'PAKCIK SEBELAH', caption: 'Pakcik sebelah rumah terus terbang<br>pergi kedai… pakai kain pelikat.', setup() {
  const scene = town({ seed: 4, shopX: 26 }), cam = K.camera(48), pk = pakcik(), w = flyer(pk); scene.add(w);
  const tag = hornLabel(scene, 'KAIN PELIKAT ↓', [0, 0, 0], '#ffffff', 1.3);
  const sign = K.label('KEDAI →', 1.2, '#ffd320'); scene.add(sign);
  return { scene, camera: cam, update(t, k) {
    const a = ramp(t, .5, .7), fx = t < .5 ? 0 : (t - .5) * (t - .5) * 1.4 + (t - .5) * 2.5;
    w.position.set(-6 + fx, 1 + a * 3.2 + Math.sin(t * 3) * .1, -5.5); w.rotation.y = PI / 2 * a; w.piv.rotation.x = (PI / 2 - .25) * a;
    K.idle(pk, t); flyPose(pk, t, a, true); pk.parts.head.rotation.y = .6 * a; pk.sarong.rotation.x = .25 * a * Math.sin(t * 9);
    cam.position.set(w.position.x - 2.5, 2.2 + a * 2, 4.5); cam.lookAt(w.position.x + 1, w.position.y + .2, -5.5);
    tag.position.set(w.position.x - .3, w.position.y + 1.4, -5.3); tag.pop(pop(t, 2.25) * .8);
    sign.position.set(w.position.x + 3.2, w.position.y + 2.6, -5.5); sign.pop(pop(t, .8) * .9);
    scene.birds(t);
  } };
} }));

// 5. Wind! Sarong flies off. Dizzo covers his eyes.
S(st => ({ value: '8 BILION', status: 'ANGIN KUAT', statusColor: CORAL, sub: 'SENSOR', caption: 'Angin kuat.<br>Tak payah aku cerita.', setup() {
  const scene = K.outdoor(Object.assign({ range: 20 }, SKYMOOD)), cam = K.camera(52);
  clouds(scene, 5, 14, { y: 2, spread: 50, z: -12 }); const bd = birds(scene, 3, 4, [-6, 10, -12]);
  const pk = pakcik(), w = flyer(pk); w.rotation.y = PI / 2; w.piv.rotation.x = PI / 2 - .2; scene.add(w);
  const sar = pk.sarong; pk.remove(sar); scene.add(sar);
  const cen = K.sign('SENSOR', 1.2, .4, { bg: '#111111', color: '#ffffff' }); cen.renderOrder = 5; scene.add(cen);
  const wd = wind(scene, 18, 4, [10, 4, 2]);
  const g = guy(); g.position.set(.25, 0, 5.2); g.baseY = .8; g.rotation.y = -.1; scene.add(g);
  return { scene, camera: cam, update(t, k) {
    cam.position.set(0, 2.6, 8.6); cam.lookAt(0, 4.4, 0);
    w.position.set(-.6 + t * .3, 6.2 + Math.sin(t * 4) * .15, 0); flyPose(pk, t, 1, true); pk.parts.legL.rotation.x = Math.sin(t * 14) * .35; pk.parts.legR.rotation.x = -Math.sin(t * 14) * .35;
    pk.updateMatrixWorld(true);
    const off = ramp(t, .05, .25), hip = new T.Vector3(0, .88, 0); pk.localToWorld(hip);
    const ft = Math.max(0, t - .1);
    sar.position.set(hip.x - ft * 7, hip.y + ft * 1.2 - ft * ft * .5, hip.z + ft * 2.2); sar.rotation.set(PI / 2 * (1 - off) + ft * 7, ft * 5, PI / 2 * (1 - off) + ft * 3);
    const c = new T.Vector3(0, .72, 0); pk.localToWorld(c); cen.position.copy(c).add(new T.Vector3(0, 0, .5)); cen.lookAt(cam.position); cen.scale.setScalar(pop(t, .3, .2));
    wd(t, [0, 6.2, 0]); bd(t);
    P.reset(g); P.idle(g, t, 0); P.talk(g, st + t); P.brows(g, .9);
    const cov = ramp(t, .55, .3); const p = g.parts;
    p.armL.rotation.x = p.armR.rotation.x = -2.55 * cov; p.armL.rotation.z = .4 * cov; p.armR.rotation.z = -.4 * cov;
    p.head.rotation.x = .2 * cov; p.head.rotation.y = -.6 * (1 - cov) * ramp(t, 0, .2);
  } };
} }));

// 6. Empty road
S(st => ({ value: '8 BILION', leftLabel: 'KERETA DI JALAN', status: 'KOSONG', sub: '8:00 PAGI', caption: 'Jalan raya kosong,', setup() {
  const scene = town({ seed: 6 }), cam = K.camera(48);
  const tl = K.trafficLight(); tl.position.set(-4, 0, 4.2); tl.rotation.y = PI / 2; scene.add(tl);
  const tw = new T.Mesh(new T.IcosahedronGeometry(.45, 1), new T.MeshStandardMaterial({ color: 0x9a7a4a, wireframe: true })); scene.add(tw);
  const tw2 = new T.Mesh(new T.IcosahedronGeometry(.3, 1), new T.MeshStandardMaterial({ color: 0x8a6a3a, wireframe: true })); scene.add(tw2);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-18, .7, 3.2], [-16.5, .8, 3.0], [10, 1.2, -1]);
    tl.set(.5 + .5 * Math.sin(t * 2));
    tw.position.set(-9 + t * 2.4, .45 + Math.abs(Math.sin(t * 4)) * .35, 1.2); tw.rotation.set(0, 0, -t * 5);
    tw2.position.set(-6 + t * 1.6, .3 + Math.abs(Math.sin(t * 5 + 1)) * .2, -1.4); tw2.rotation.set(0, 0, -t * 6);
    scene.birds(t);
  } };
} }));

// 7. ...but the sky is jammed
S(st => ({ value: (t, k) => String(Math.round(lerp(1200, 98000, smooth(k)))).replace(/\B(?=(\d{3})+(?!\d))/g, ','), leftLabel: 'ORANG DI LANGIT',
  status: 'JEM TERUK', statusColor: CORAL, sub: 'LANE KANAN', caption: 'tapi atas langit<br>jem teruk.', setup() {
  const scene = town({ seed: 7 }), cam = K.camera(52);
  const tr = traffic(scene, { seed: 21, n: 36, y0: 7, rows: 6, z0: -1, speed: .35, spacing: 1.9, rowGap: 1.3 });
  const h = [hornLabel(scene, 'PON! PON!', [-2.5, 13.5, -2]), hornLabel(scene, 'TEPI SIKIT!', [2.4, 11, -1], '#ff7a66'), hornLabel(scene, 'PONNN!', [-1, 9.4, 1])];
  return { scene, camera: cam, update(t, k) {
    const e = smooth(ramp(t, 0, 1.2));
    cam.position.set(0, lerp(1.4, 4, e), 12); cam.lookAt(0, lerp(1.5, 10.5, e), -2);
    tr(t); scene.birds(t);
    h[0].pop(pop(t, .9) * (1 + .08 * Math.sin(t * 20))); h[1].pop(pop(t, 1.25)); h[2].pop(pop(t, 1.6) * (1 + .08 * Math.sin(t * 22)));
  } };
} }));

// 8. Makcik with her beg pasar, slow in the right lane
S(st => ({ value: '5 KM/J', leftLabel: 'LAJU MAKCIK', status: 'JEM TERUK', statusColor: CORAL, sub: 'LANE KANAN',
  caption: 'Ada makcik bawa beg pasar, terbang<br>slow gila kat lane kanan.', setup() {
  const scene = K.outdoor(Object.assign({ range: 24 }, SKYMOOD)), cam = K.camera(48);
  clouds(scene, 8, 16, { y: -6, spread: 60, z: -6 }); clouds(scene, 9, 8, { y: 8, spread: 60, z: -20 });
  const mk = makcik(), w = flyer(mk); w.rotation.y = PI / 2; w.piv.rotation.x = PI / 2 - .35; scene.add(w);
  const r = rng(77), q = [];
  for (let i = 0; i < 6; i++) { const ch = randomPerson(r), f = flyer(ch); f.rotation.y = PI / 2; f.piv.rotation.x = PI / 2 - .2; f.o = [i, r() * 6]; scene.add(f); q.push(f); }
  const lane = new T.Group(), lm = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8 });
  for (let i = 0; i < 30; i++) { lane.add(new T.Mesh(new T.BoxGeometry(1.4, .06, .06), lm)); lane.children[i].position.set(-30 + i * 2.4, 0, 0); }
  lane.position.set(0, 5.5, -1.2); scene.add(lane); const lane2 = lane.clone(); lane2.position.set(0, 5.5, 1.4); scene.add(lane2);
  const ls = K.sign('LANE KANAN', 2.6, .6, { bg: '#2f8f5f', color: '#ffffff' }); ls.position.set(-1.2, 5.0, -2.5); scene.add(ls);
  const slow = K.label('SLOW GILA', 1.1, '#ff7a66'); scene.add(slow);
  const pon = hornLabel(scene, 'PON!', [0, 0, 0], '#ffd320', 1.6);
  return { scene, camera: cam, update(t, k) {
    const mx = -.5 + t * .35;
    w.position.set(mx, 6.4 + Math.sin(t * 2) * .08, 0); flyPose(mk, t * .4, 1, true); mk.parts.armR.rotation.x = -.6 + Math.sin(t * 3) * .1; mk.parts.head.rotation.y = .3;
    q.forEach(f => { const [i, ph] = f.o; f.position.set(mx - 2.6 - i * 2.4, 6.4 + Math.sin(t * 2 + ph) * .1, (i % 2) * .4 - .2); flyPose(f.ch, t + ph, 1, i % 2 === 0);
      f.ch.parts.armL.rotation.x = i % 2 ? -2.95 : -1.5 + Math.sin(t * 8 + ph) * .5; f.ch.parts.head.rotation.y = Math.sin(t * 3 + ph) * .3; });
    cam.position.set(mx + lerp(.4, -.2, smooth(k)), 6.9, lerp(8, 7, smooth(k))); cam.lookAt(mx - 1.1, 6.6, 0);
    slow.position.set(mx - .3, 7.9, .3); slow.pop(pop(t, 2.05) * (1 + .06 * Math.sin(t * 18)));
    pon.position.set(mx - 2.9, 7.5, 0); pon.pop(pop(t, 1.1));
  } };
} }));

// 9. "Dan kau tahu apa paling teruk?" Dizzo leans in
S(st => ({ hud: false, caption: 'Dan kau tahu<br>apa paling teruk?', setup() {
  const scene = town({ seed: 9 }), cam = K.camera(38), g = guy(); scene.add(g);
  const tr = traffic(scene, { seed: 13, n: 9, y0: 6.5, rows: 3, z0: -5, speed: .5, spacing: 2.2 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.95, 3.6], [.15, 1.9, 2.5], [0, 1.85, 0]);
    P.reset(g); P.idle(g, t, .05); P.talk(g, st + t); P.brows(g, .8); g.parts.head.rotation.x = .1 * ramp(t, .2, .6);
    g.parts.armR.rotation.x = -1.45 * ramp(t, .6, .3); g.parts.armR.rotation.z = -.15 * ramp(t, .6, .3);
    tr(t);
  } };
} }));

// office set
function office() {
  const scene = K.indoor({ wall: 0xd9dfe6, floor: 0x7a6a5a, window: true }), r = rng(5);
  scene.add(box(30, .3, .22, 0x2f6fb8, 0, 1, -3.86));
  const desk = K.table({ w: 2.4, d: 1.1, h: .8, color: 0x5a3a22 }); desk.position.set(0, 0, -1.8); scene.add(desk);
  scene.add(box(.7, .45, .05, 0x1a1a22, -.5, 1.05, -2.1)); scene.add(box(.08, .2, .08, 0x1a1a22, -.5, .85, -2.1));
  scene.add(box(.4, .05, .3, 0xf2f2f2, .6, .83, -1.7)); scene.add(K.mug(.9, .8, -1.5));
  const ch = K.chair(0x1a1a22); ch.position.set(0, 0, -2.6); scene.add(ch);
  for (let i = 0; i < 3; i++) scene.add(box(.8, 1.8, .6, 0x9aa4ae, -4.8 + i * .85, .9, -3.5));
  const plant = new T.Group(); plant.add(cyl(.25, .2, .45, 0xb4532f, 0, .22, 0)); plant.add(K.ball(.45, 0x4f9a3a, 0, .8, 0)); plant.add(K.ball(.35, 0x5fae44, .15, 1.15, .1)); plant.position.set(3.6, 0, -3.2); scene.add(plant);
  const clock = new T.Group(); clock.add(K.mesh(new T.CylinderGeometry(.42, .42, .06, 24), K.mat(0xf4f4f0, { flatShading: false }))); clock.children[0].rotation.x = PI / 2;
  clock.add(K.mesh(new T.TorusGeometry(.42, .04, 6, 24), K.mat(0x1a1a22)));
  const hh = box(.04, .22, .02, 0x1a1a22, 0, .1, .05), mh = box(.03, .34, .02, 0xc0303a, 0, .16, .06);
  const hp = new T.Group(), mp = new T.Group(); hp.add(hh); mp.add(mh); hp.position.z = mp.position.z = .04; clock.add(hp, mp);
  hp.rotation.z = -(9.75 / 12) * 2 * PI; mp.rotation.z = -(45 / 60) * 2 * PI;
  clock.position.set(-1.6, 2.9, -3.85); scene.add(clock); scene.clock = mp;
  const s = K.sign('BOS', 1, .3, { bg: '#1c1c22', color: '#ffd320' }); s.position.set(0, .86, -1.24); s.rotation.x = -.5; scene.add(s);
  const art = K.sign('TEPAT MASA!', 2.2, .7, { bg: '#c0303a', color: '#ffffff' }); art.position.set(1.4, 2.7, -3.85); scene.add(art);
  return scene;
}

// 10. Dizzo late, boss at desk
S(st => ({ value: '9:45 PG', leftLabel: 'MASUK KERJA', status: 'LAMBAT', statusColor: CORAL, sub: 'ALASAN: JEM',
  caption: 'Tak ada lagi alasan,<br>"Bang, saya lambat sebab jem."', setup() {
  const scene = office(), cam = K.camera(50), b = boss(), g = guy();
  b.position.set(0, 0, -2.6); K.sit(b); b.position.y = -.3; scene.add(b);
  g.position.set(1.7, 0, -1.2); g.rotation.y = -PI / 2 + .35; scene.add(g);
  const sweat = [0, 1, 2].map(i => { const d = K.mesh(new T.SphereGeometry(.035, 8, 6), K.mat(0x8fd0ff, { flatShading: false, emissive: 0x3a7ab0, emissiveIntensity: .5 })); scene.add(d); return d; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1.1, 1.9, 4.6], [.9, 1.8, 3.6], [.8, 1.25, -1.7]);
    P.reset(g); P.idle(g, t, 0); P.talk(g, st + t); P.brows(g, -.7);
    const p = g.parts; p.armL.rotation.x = p.armR.rotation.x = -.75; p.armL.rotation.z = .55; p.armR.rotation.z = -.55;
    p.head.rotation.x = .1 + Math.sin(t * 3) * .04;
    K.idle(b, t); b.parts.head.rotation.y = .7; b.parts.armL.rotation.x = b.parts.armR.rotation.x = -1.3; b.position.y = -.3;
    g.updateMatrixWorld(true);
    sweat.forEach((d, i) => { const ph = ((t * .9 + i / 3) % 1); const v = new T.Vector3((i - 1) * .12, .4 - ph * .25, .15); p.head.localToWorld(v); d.position.copy(v); d.scale.setScalar(ph < .9 ? 1 : .001); });
  } };
} }));

// 11. Boss: "Terbang la!"
S(st => ({ value: '9:47 PG', leftLabel: 'MASUK KERJA', status: 'KENA MARAH', statusColor: CORAL, sub: 'BOS CAKAP',
  caption: 'Bos cakap,<br>"Terbang la!"', setup() {
  const scene = office(), cam = K.camera(42), b = boss(); b.position.set(0, 0, -1.05); scene.add(b);
  const shout = K.label('TERBANG LA!', .32, '#ffd320'); scene.add(shout);
  return { scene, camera: cam, update(t, k) {
    const sh = ramp(t, .75, .15) * (1 - ramp(t, 1.9, .3));
    K.dolly(cam, k, [.4, 1.8, 2.6], [.2, 1.85, 1.6], [0, 1.65, -1]);
    cam.position.x += Math.sin(t * 50) * .025 * sh; cam.position.y += Math.cos(t * 43) * .02 * sh;
    K.idle(b, t); b.parts.head.rotation.y = 0; b.parts.head.rotation.x = -.05;
    b.parts.armR.rotation.x = -3.0 * ramp(t, .6, .25); b.parts.armR.rotation.z = -.15;
    b.parts.armL.rotation.x = -.6 * ramp(t, .6, .25);
    const env = K.ENV; const o = env ? env[clamp(Math.round((st + t) * 30), 0, env.length - 1)] || 0 : 0;
    b.parts.mouth.scale.set(1 + o * .5, 1 + o * 7, 1);
    shout.position.set(-.05, 2.28, -.6); shout.pop(pop(t, .85) * (1 + .05 * Math.sin(t * 25)));
  } };
} }));

// 12–13. Subscribe — Dizzo flies in at dusk, hovers, points, then zooms at the camera (one continuous move over two captions)
function finale(o) { return () => {
  const scene = town({ mood: 'dusk', seed: 12 }), cam = K.camera(50), g = guy(), w = flyer(g); scene.add(w);
  const tr = traffic(scene, { seed: 33, n: 6, y0: 12, rows: 2, z0: -10, speed: 1.5 });
  const sub = K.sign('SUBSCRIBE', 2.4, .66, { bg: '#e02424', color: '#ffffff' }); scene.add(sub);
  const pl = new T.PointLight(0xffd9a0, 8, 12); scene.add(pl);
  const st = B[11];
  return { scene, camera: cam, update(t0) {
    const t = t0 + o;
    cam.position.set(0, 3.0, 12); cam.lookAt(0, 3.4, 0);
    const arrive = smooth(clamp(t / 1.3)), zoom = smooth(clamp((t - 3.75) / .85));
    const z = lerp(-30, 5.2, arrive) + zoom * 6.4, y = lerp(9, 2.4, arrive) + Math.sin(t * 2.5) * .12 * (1 - zoom) + zoom * .6;
    w.position.set(lerp(-6, 0, arrive), y, z); w.rotation.y = 0;
    const upright = ramp(t, 1.0, .5) * (1 - ramp(t, 3.6, .25));
    w.piv.rotation.x = lerp(PI / 2 - .5, 0, upright);
    P.reset(g); P.idle(g, t, 0); P.talk(g, st + t);
    flyPose(g, t, 1 - upright);
    if (upright > .5) { g.parts.armR.rotation.x = -1.5 * ramp(t, 2.3, .3); g.parts.legL.rotation.x = -.35; }
    P.brows(g, -.5);
    sub.position.set(0, y + 2.75, z - .3); sub.lookAt(cam.position); sub.scale.setScalar(pop(t, 1.45) * (1 - ramp(t, 3.4, .3)));
    pl.position.set(1.5, y + 1.5, z + 3);
    tr(t); scene.birds(t);
  } };
}; }
S(st => ({ hud: false, caption: 'Kalau kau rasa ini kelakar,<br>subscribe Dizzo sekarang…', setup: finale(0) }));
S(st => ({ hud: false, caption: 'sebelum aku terbang<br>pergi rumah kau.', capOut: .05, setup: finale(B[12] - B[11]) }));
