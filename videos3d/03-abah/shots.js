/* "Ini Abah saya" — emotional short, 9:16, 20 shots cut to the voiceover (63.6 s). */
const K = KAZ, T = K.THREE, PI = Math.PI;
const { ramp, pop, lerp, clamp, smooth, rng, box, cyl, ball } = K;
K.config({ hud: false, capIn: .06, capOut: .12 });

(() => {
  const cap = document.getElementById('cap'); cap.style.bottom = 'calc(var(--u)*300px)'; cap.style.fontSize = 'calc(var(--u)*34px)';
  cap.style.left = cap.style.right = '5%';
})();

const B = [0, 2.80, 4.90, 10.30, 13.90, 15.20, 17.30, 19.00, 22.00, 26.40, 31.60, 33.90, 37.30, 39.40, 42.95, 46.50, 48.30, 49.90, 55.20, 59.80, 63.60];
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
  const band = K.mesh(new T.TorusGeometry(.3, .045, 6, 14), m, 0, -.02, 0); band.rotation.x = PI / 2; sr.add(band);
  p.sarong = sr; return p;
}
function makcik() {
  const p = K.person({ shirt: 0xe07aa8, pants: 0xe07aa8, skin: 0xd9a27a, hair: 0x6a4fb0 });
  const h = p.parts.head;
  // tudung: a shell around the head with an oval opening at the front, so the real (skin) head shows through as the face
  const tm = K.mat(0x6a4fb0, { flatShading: false, side: T.DoubleSide });
  const shell = K.mesh(new T.SphereGeometry(.262, 24, 16, PI / 2 + .78, 2 * PI - 1.56, 0, PI * .82), tm, 0, .25, -.005); shell.scale.set(1.04, 1.13, 1.04); h.add(shell);
  const crown = K.mesh(new T.SphereGeometry(.262, 24, 8, 0, 2 * PI, 0, .62), tm, 0, .25, -.005); crown.scale.set(1.04, 1.13, 1.04); h.add(crown);
  h.add(K.mesh(new T.ConeGeometry(.42, .45, 12), K.mat(0x6a4fb0), 0, -.12, 0));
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


// ================= story builders =================
function lad(shirt = 0xf08a3a, pants = 0x3d4a66, s = 1) {
  const g = K.person({ shirt, pants, skin: 0xc98d64, hair: 0x1d1612 }), p = g.parts, ink = new T.MeshBasicMaterial({ color: 0x1a1512 });
  p.browL = new T.Mesh(new T.BoxGeometry(.09, .02, .02), ink); p.browL.position.set(-.085, .315, .228); p.head.add(p.browL);
  p.browR = new T.Mesh(new T.BoxGeometry(.09, .02, .02), ink); p.browR.position.set(.085, .315, .228); p.head.add(p.browR);
  g.scale.setScalar(s); return g;
}
const kid = () => lad(0xf08a3a, 0x3d4a66, .7);
function abah() { const p = pakcik(); return p; }
function mak() { const p = makcik(); const a = p.parts.armR; a.remove(a.children[a.children.length - 1]); return p; }
function abang() { const g = K.person({ shirt: 0x4a6fc2, pants: 0x2f2f33, skin: 0xc98d64, hair: 0x151515 }); g.scale.setScalar(.85); return g; }
function sitAt(p, x, z, ry, s = 1) { p.position.set(x, 0, z); p.rotation.y = ry; p.baseY = -.35 * s; p.position.y = p.baseY; return p; }
function mouthOf(p, T0, on = true) { const env = K.ENV, o = on && env ? env[clamp(Math.round(T0 * 30), 0, env.length - 1)] || 0 : 0; p.parts.mouth.scale.set(1 - o * .2, 1 + o * 6, 1); }
function laugh(p, t, ph = 0, a = 1) { p.parts.head.rotation.x = (-.25 + Math.abs(Math.sin(t * 9 + ph)) * .18) * a; p.parts.mouth.scale.set(1.3, 1 + 7 * a * (.6 + .4 * Math.abs(Math.sin(t * 18 + ph))), 1); }
function biscuitTin() {
  const g = new T.Group(), m = K.mat(0x2f5fb0, { flatShading: false, metalness: .4, roughness: .45 });
  g.add(K.mesh(new T.CylinderGeometry(.16, .16, .14, 24), m, 0, .07, 0));
  g.add(K.mesh(new T.CylinderGeometry(.165, .165, .03, 24), K.mat(0x24489a, { flatShading: false, metalness: .4, roughness: .4 }), 0, .15, 0));
  g.add(K.mesh(new T.CylinderGeometry(.161, .161, .04, 24), K.mat(0xe8c56a, { flatShading: false, metalness: .5 }), 0, .07, 0));
  return g;
}
function keyMesh() {
  const g = new T.Group(), m = K.mat(0xf2c84a, { flatShading: false, metalness: .8, roughness: .25, emissive: 0x6a4a00, emissiveIntensity: .4 });
  g.add(K.mesh(new T.TorusGeometry(.05, .016, 8, 16), m, 0, .07, 0)); g.add(K.mesh(new T.BoxGeometry(.02, .11, .012), m, 0, -.02, 0));
  g.add(K.mesh(new T.BoxGeometry(.035, .015, .012), m, .02, -.06, 0)); g.add(K.mesh(new T.BoxGeometry(.03, .015, .012), m, .018, -.03, 0)); return g;
}
function sparkles(scene, n = 10, seed = 3, c = 0xffe9a0) {
  const r = rng(seed), m = new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false }), list = [];
  for (let i = 0; i < n; i++) { const s = new T.Mesh(new T.OctahedronGeometry(.04, 0), m); s.o = [r() * 6, r(), r(), r()]; scene.add(s); list.push(s); }
  return (t, ctr, rad = .5, a = 1) => list.forEach(s => { const [ph, u, v, w] = s.o, k = (t * .6 + u) % 1;
    s.position.set(ctr[0] + Math.cos(ph + t) * rad * (.4 + v), ctr[1] - .2 + k * rad * 1.6, ctr[2] + Math.sin(ph + t) * rad * (.4 + w)); s.scale.setScalar(a * Math.sin(k * PI) * 1.6 + .001); s.rotation.y = t * 3 + ph; });
}
function tears(scene, head, n = 4) {
  const m = K.mat(0x8fd0ff, { flatShading: false, emissive: 0x3a7ab0, emissiveIntensity: .6 }), list = [];
  for (let i = 0; i < n; i++) { const d = K.mesh(new T.SphereGeometry(.022, 8, 6), m); d.castShadow = false; scene.add(d); list.push(d); }
  const v = new T.Vector3();
  return (t, a = 1) => { head.updateMatrixWorld(true); list.forEach((d, i) => { const ph = (t * .8 + i / n) % 1, side = i % 2 ? 1 : -1;
    v.set(side * .085, .24 - ph * .22, .235 + ph * .02); head.localToWorld(v); d.position.copy(v); d.scale.setScalar(a > .05 && ph < .92 ? 1 : .001); }); };
}

/** kampung house kitchen at night: dinner table, warm pendant lamp */
const TBL = [0, 0, -1.2];
function home({ dim = 0 } = {}) {
  const scene = K.indoor({ wall: 0xc9a77c, floor: 0x7a5434, window: false });
  scene.background = new T.Color(0x2a1d14); scene.fog = new T.Fog(0x2a1d14, 7, 16);
  scene.children.filter(o => o.isLight).forEach(l => l.intensity *= .45 * (1 - dim * .5));
  const pl = new T.PointLight(0xffb866, 14 * (1 - dim * .4), 7, 1.6); pl.position.set(TBL[0], 2.3, TBL[2]); pl.castShadow = true; pl.shadow.mapSize.set(1024, 1024); scene.add(pl);
  scene.add(K.mesh(new T.ConeGeometry(.3, .22, 12, 1, true), K.mat(0x2f5f4a, { side: T.DoubleSide }), TBL[0], 2.5, TBL[2]));
  scene.add(K.mesh(new T.SphereGeometry(.08, 10, 8), K.glow(0xffd9a0, 3), TBL[0], 2.4, TBL[2])); scene.add(cyl(.01, .01, 1.5, 0x222222, TBL[0], 3.3, TBL[2], 4));
  const tb = K.table({ w: 1.9, d: 1.1, h: .75, color: 0x6a4024 }); tb.position.set(...TBL); scene.add(tb);
  scene.add(box(1.7, .01, .9, 0xe8e0c8, TBL[0], .755, TBL[2]));   // alas meja
  [[-.6, -.2], [.6, -.2], [-.6, .25], [.6, .25], [0, -.3], [0, .3]].forEach(([x, z], i) => { scene.add(K.plate(TBL[0] + x * .9, .76, TBL[2] + z)); if (i < 4) scene.add(ball(.07, 0xf4f1e8, TBL[0] + x * .9, .82, TBL[2] + z, 1)); });
  scene.add(cyl(.17, .14, .2, 0xb9b9c0, TBL[0], .86, TBL[2], 14)); scene.add(K.mug(TBL[0] + .35, .76, TBL[2] - .05)); scene.add(K.mug(TBL[0] - .35, .76, TBL[2] + .1));
  scene.chairs = [[-1.25, 0, PI / 2], [1.25, 0, -PI / 2], [0, -.75, 0], [0, .75, PI]].map(([x, z, ry]) => { const c = K.chair(0x5a3a22); c.position.set(TBL[0] + x, 0, TBL[2] + z); c.rotation.y = ry; scene.add(c); return c; });
  // walls: dark window with curtains, cabinet, clock, family photo, calendar
  scene.add(box(1.6, 1.1, .06, 0x18243a, 2.2, 1.9, -3.86)); scene.add(box(.45, 1.4, .08, 0xb04a3a, 1.35, 1.9, -3.82)); scene.add(box(.45, 1.4, .08, 0xb04a3a, 3.05, 1.9, -3.82));
  scene.add(box(1.4, 1.6, .5, 0x7a4a2a, -2.4, .8, -3.6)); scene.add(box(1.3, .05, .45, 0x5a3420, -2.4, 1.2, -3.55));
  for (let i = 0; i < 4; i++) scene.add(cyl(.06, .06, .18, [0xd04a20, 0x4f9a3a, 0xe8c56a, 0x3f6fb8][i], -2.85 + i * .3, 1.7, -3.55, 8));
  scene.add(box(.7, .5, .05, 0xf2e6c8, -.4, 2.4, -3.87)); scene.add(box(.6, .4, .06, 0x8a6a4a, -.4, 2.4, -3.86));
  scene.add(box(.5, .7, .03, 0xf8f4ea, 1.0, 2.0, -3.88)); scene.add(box(.5, .12, .035, 0xc0303a, 1.0, 2.3, -3.87));
  const clk = new T.Group(); clk.add(K.mesh(new T.CylinderGeometry(.25, .25, .05, 20), K.mat(0xf4f4f0))); clk.children[0].rotation.x = PI / 2;
  clk.add(box(.02, .15, .02, 0x111111, 0, .06, .04)); const mh = box(.015, .2, .02, 0x111111, .07, -.03, .04); mh.rotation.z = 2.2; clk.add(mh); clk.position.set(-1.6, 2.8, -3.87); scene.add(clk);
  scene.add(box(2.2, .9, .03, 0x8a5a3a, -5.88, 1.1, -1.2));   // wainscot
  return scene;
}
/** seat the family; returns {abah, mak, abang, adik} */
function family(scene) {
  const f = { abah: sitAt(abah(), TBL[0] - 1.15, TBL[2], PI / 2), mak: sitAt(mak(), TBL[0] + 1.15, TBL[2], -PI / 2),
    abang: sitAt(abang(), TBL[0], TBL[2] - .7, 0, .85), adik: sitAt(kid(), TBL[0], TBL[2] + .7, PI, .7) };
  Object.values(f).forEach(p => scene.add(p)); return f;
}
function poseFamily(f, t) { Object.values(f).forEach((p, i) => { K.idle(p, t + i * 1.3); p.position.y = p.baseY; K.sit(p); p.parts.armL.rotation.x = p.parts.armR.rotation.x = -.9; }); }

function school() {
  const scene = K.outdoor({ skyTop: '#5f9fe0', skyBottom: '#f1e6cc', range: 16 });
  scene.add(box(30, .04, 14, 0xb9a27c, 0, .02, -2));
  const bld = new T.Group(); bld.add(box(18, 5.5, 4, 0xf2ead2, 0, 2.75, 0)); bld.add(box(18.4, .4, 4.4, 0x2f6fb8, 0, 5.6, 0));
  for (let f = 0; f < 2; f++) for (let i = 0; i < 8; i++) bld.add(box(1.2, 1, .1, 0x9ecbe6, -7.7 + i * 2.2, 1.6 + f * 2.4, 2.02));
  bld.add(box(18, .25, .6, 0xd8cfb8, 0, 2.85, 2.2));
  const s = K.sign('SEKOLAH KEBANGSAAN', 6, .8, { bg: '#2f6fb8', color: '#ffffff', font: '800 48px Inter, Arial, sans-serif' }); s.position.set(0, 4.95, 2.05); bld.add(s);
  bld.position.set(0, 0, -7); scene.add(bld);
  scene.add(cyl(.06, .06, 6, 0xdddddd, 5.5, 3, -4, 6)); const flag = box(1.4, .8, .02, 0xd0302a, 6.2, 5.5, -4); scene.add(flag); scene.add(box(1.4, .27, .03, 0xf8f8f8, 6.2, 5.37, -4));
  [-7, 7].forEach(x => scene.add(K.tree(x, -3, 1.3, x + 50)));
  clouds(scene, 4, 8, { y: 14, spread: 50, z: -30 });
  return scene;
}
function tray() {
  const g = new T.Group(); g.add(box(.55, .03, .38, 0xc0c4cc, 0, 0, 0));
  const cols = [0x4fbf5a, 0xff7aa8, 0xffd24a, 0x8a4a2a, 0xffffff];
  for (let i = 0; i < 12; i++) g.add(box(.08, .05, .08, cols[i % 5], -.22 + (i % 4) * .145, .04, -.12 + Math.floor(i / 4) * .12));
  return g;
}
function bedroom({ night = true } = {}) {
  const scene = K.indoor({ wall: night ? 0x4a5a8a : 0xe6d6b8, floor: 0x5a4030, window: true, mood: night ? 'night' : undefined });
  const b = K.bed(0xc0503a); b.position.set(-1, 0, -2.6); scene.add(b);
  scene.add(box(1.0, .9, .5, 0x6a4a2a, 1.4, .45, -3.6)); scene.add(K.mesh(new T.CylinderGeometry(.08, .12, .3, 10), K.glow(0xffd9a0, .7), 1.4, 1.05, -3.6));
  const ll = new T.PointLight(0xffc880, night ? 14 : 0, 6); ll.position.set(.9, 1.4, -2.6); scene.add(ll);
  scene.add(box(.8, .6, .03, 0xf8f4ea, -2.6, 2.0, -3.87)); scene.add(box(.5, .3, .035, 0xf08a3a, -2.6, 2.0, -3.86));   // poster
  return scene;
}
function nightRoom() {
  const scene = K.indoor({ mood: 'night', window: true });
  scene.children.filter(o => o.isLight).forEach(l => l.intensity *= .6);
  const d = K.table({ w: 1.6, d: .8, h: .75, color: 0x3a2a22 }); d.position.set(0, 0, -1.6); scene.add(d);
  const lap = new T.Group(); lap.add(box(.5, .02, .35, 0x2a2a30, 0, 0, 0)); const scr = box(.5, .33, .015, 0x8fd0ff, 0, .17, -.17, { emissive: 0x8fd0ff, emissiveIntensity: 1.4 }); scr.rotation.x = -.2; lap.add(scr);
  lap.position.set(0, .77, -1.55); scene.add(lap);
  const gl = new T.PointLight(0x8fc8ff, 9, 5); gl.position.set(0, 1.1, -1.2); scene.add(gl); scene.add(new T.HemisphereLight(0x6a7ab0, 0x221a2a, .6));
  scene.add(K.mug(.55, .75, -1.5)); scene.add(box(.08, .015, .16, 0x111111, -.5, .76, -1.4));
  const r = rng(8), boxes = [];
  for (let i = 0; i < 14; i++) { const bx = box(.45 + r() * .2, .35 + r() * .15, .4, [0xc89a5a, 0xb8884a, 0xd4a868][i % 3], 0, 0, 0); scene.add(bx); bx.o = [-2.6 + (i % 4) * .55 + (r() - .5) * .08, Math.floor(i / 4), -3.3 + (r() - .5) * .2, r()];
    bx.add(box(.06, .01, .42, 0xd8c8a0, 0, .2, 0)); boxes.push(bx); }
  boxes.place = (fall = 0, t = 0) => boxes.forEach((b, i) => { const [x, row, z, rr] = b.o, f = clamp(fall * 1.6 - rr * .6 - row * .15);
    b.position.set(x + f * (1 + rr) * (row + 1) * .5, Math.max(.2, .21 + row * .42 - f * f * row * .5), z + f * (1.4 + rr)); b.rotation.set(f * (rr - .5) * 2, f * rr, f * (1.5 + rr) * (rr > .5 ? 1 : -1)); });
  const clk = new T.Group(); clk.add(K.mesh(new T.CylinderGeometry(.3, .3, .05, 20), K.mat(0xf4f4f0))); clk.children[0].rotation.x = PI / 2;
  clk.add(box(.025, .16, .02, 0x111111, .05, 0, .04)); clk.children[1].rotation.z = -PI / 2; clk.add(box(.02, .24, .02, 0xc0303a, 0, .11, .04)); clk.position.set(1.8, 2.6, -3.87); scene.add(clk);
  scene.boxes = boxes; return scene;
}
function oldHouse(scene, x = 0, z = -6) {
  const h = new T.Group();
  for (const [sx, sz] of [[-2.6, -1.8], [2.6, -1.8], [-2.6, 1.8], [2.6, 1.8], [0, 1.8], [0, -1.8]]) h.add(box(.2, 1, .2, 0x5a3a22, sx, .5, sz));
  h.add(box(6, 2.8, 4, 0x9a6a42, 0, 2.4, 0));
  for (let i = 0; i < 9; i++) h.add(box(.03, 2.8, .02, 0x7a5434, -2.8 + i * .7, 2.4, 2.01));
  const rf = K.mesh(new T.ConeGeometry(4.6, 2.2, 4), K.mat(0x8a4a2a), 0, 4.9, 0); rf.rotation.y = PI / 4; rf.scale.set(1, 1, .86); h.add(rf);
  h.add(box(1, 1.8, .1, 0x5a3420, 0, 1.95, 2.05)); h.add(box(1.1, .8, .1, 0xffd9a0, -1.8, 2.6, 2.05, { emissive: 0xffb866, emissiveIntensity: .5 })); h.add(box(1.1, .8, .1, 0xffd9a0, 1.8, 2.6, 2.05, { emissive: 0xffb866, emissiveIntensity: .5 }));
  for (let i = 0; i < 4; i++) h.add(box(1.2, .1, .35, 0x6a4a2a, 0, .25 + i * .25, 2.3 + (3 - i) * .3));
  h.position.set(x, 0, z); scene.add(h); return h;
}
function kampung({ mood = 'dusk' } = {}) {
  const scene = K.outdoor({ mood, range: 18 });
  if (mood === 'dusk') { scene.background = K.skyGradient('#3a3f78', '#ffb066'); scene.fog.color.set(0xe8a070); }
  oldHouse(scene, 0, -6);
  scene.add(box(3.2, .03, 30, 0xa08a6a, 0, .015, 8));
  [[-6, -4], [6.5, -5], [-8, -10], [9, -12], [-4, -14], [5, 2]].forEach(([x, z], i) => scene.add(K.tree(x, z, 1.2 + (i % 3) * .2, i + 70)));
  for (let i = 0; i < 4; i++) { const pm = new T.Group(); pm.add(cyl(.12, .16, 5, 0x8a6a42, 0, 2.5, 0, 6)); for (let j = 0; j < 6; j++) { const l = box(1.8, .05, .35, 0x4f8a35, .8, 5, 0); const lg = new T.Group(); lg.add(l); lg.rotation.y = j * PI / 3; lg.rotation.z = -.35; lg.position.y = 0; pm.add(lg); } pm.position.set([-11, 11, -14, 13][i], 0, [-8, -9, -18, -20][i]); scene.add(pm); }
  scene.add(K.fence(-6, -2.5, 4, 0xe8dcc0)); scene.add(K.fence(2, -2.5, 4, 0xe8dcc0));
  [[-25, -60, 2.4], [20, -70, 3]].forEach(([x, z, s]) => { const m = K.mountain(x, z, s, 0x6a6a8a); m.children[1].visible = false; scene.add(m); });
  clouds(scene, 6, 8, { y: 16, spread: 70, z: -40 });
  scene.birds = birds(scene, 4, 5, [-8, 11, -16]);
  return scene;
}
function niceCar() { const c = K.car(0xf2f2f6); c.add(box(1.5, .5, 1.85, 0x20242c, 0, 1.15, -.2)); return c; }



// ================= story builders =================
const ORANGE = 0xf0782a;
/** Abah the street sweeper: orange uniform with reflective stripes, orange cap, grey hair, moustache */
function sweeper() {
  const p = K.person({ shirt: ORANGE, pants: 0xe0682a, skin: 0xa86e48, hair: 0x9a9a9a }), h = p.parts.head;
  [1.0, 1.22].forEach(y => p.add(box(.535, .05, .31, 0xe8eef0, 0, y, 0, { emissive: 0x9aa4a8, emissiveIntensity: .3 })));
  [p.parts.legL, p.parts.legR].forEach(l => l.add(box(.21, .05, .21, 0xe8eef0, 0, -.55, 0)));
  const cap = new T.Group(); cap.position.set(0, .4, 0); h.add(cap);
  const dome = K.mesh(new T.SphereGeometry(.255, 16, 8, 0, 2 * PI, 0, PI / 2), K.mat(0xe0682a, { flatShading: false }), 0, 0, -.01); dome.scale.y = .7; cap.add(dome);
  const brim = box(.36, .025, .2, 0xc8581f, 0, .0, .26); brim.rotation.x = .1; cap.add(brim);
  h.add(box(.13, .03, .03, 0x6a6a6a, 0, .17, .235));
  const ink = new T.MeshBasicMaterial({ color: 0x1a1512 });
  p.parts.browL = new T.Mesh(new T.BoxGeometry(.09, .02, .02), ink); p.parts.browL.position.set(-.085, .315, .228); h.add(p.parts.browL);
  p.parts.browR = new T.Mesh(new T.BoxGeometry(.09, .02, .02), ink); p.parts.browR.position.set(.085, .315, .228); h.add(p.parts.browR);
  return p;
}
function broom() {   // penyapu lidi: long pole + bound fan of sticks
  const g = new T.Group(); g.add(cyl(.024, .024, 1.05, 0x8a5a32, 0, .08, 0, 8));
  g.add(cyl(.05, .05, .09, 0xc0302a, 0, -.42, 0, 10)); g.add(cyl(.048, .06, .05, 0x2a2a2a, 0, -.5, 0, 10));
  const lm = K.mat(0xd9b25a), dm = K.mat(0xb88a3a);
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * 2 * PI, r = (i % 3 === 0 ? .85 : 1) * .42, len = .44 + (i % 4) * .025;
    const st = K.mesh(new T.BoxGeometry(.014, len, .014), i % 2 ? lm : dm);
    const piv = new T.Group(); piv.position.set(0, -.5, 0); piv.rotation.set(Math.sin(a) * r * .55, 0, Math.cos(a) * r); st.position.y = -len / 2; piv.add(st); g.add(piv);
  }
  const core = K.mesh(new T.CylinderGeometry(.05, .18, .36, 10, 1, true), K.mat(0xc9a04a, { side: T.DoubleSide }), 0, -.68, 0); g.add(core);
  return g;
}
/** broom held in both hands, angled to the floor; sweep 0..1 swings it */
function holdBroom(p, br, t, sweep = 1) {
  const s = Math.sin(t * 3.2) * sweep;
  p.parts.armR.rotation.x = -.55 + s * .15; p.parts.armL.rotation.x = -.8 + s * .15; p.parts.armR.rotation.z = -.15; p.parts.armL.rotation.z = .15;
  p.updateMatrixWorld(true); const v = new T.Vector3(0, -.62, 0); p.parts.armR.localToWorld(v);
  br.position.copy(v); br.rotation.set(-.15, p.rotation.y, .5 + s * .35);
}
function drops(scene, head, pts, color = 0x9fd8ff) {
  const m = K.mat(color, { flatShading: false, emissive: 0x3a7ab0, emissiveIntensity: .5 }), list = pts.map(() => { const d = K.mesh(new T.SphereGeometry(.02, 8, 6), m); d.castShadow = false; scene.add(d); return d; });
  const v = new T.Vector3();
  return (t, a = 1) => { head.updateMatrixWorld(true); list.forEach((d, i) => { const [x, y, z] = pts[i], ph = (t * .7 + i / pts.length) % 1; v.set(x, y - ph * .2, z + .01); head.localToWorld(v); d.position.copy(v); d.scale.setScalar(a > .05 && ph < .9 ? 1 : .001); }); };
}
function leaves(scene, n = 14, seed = 2, area = [0, 0, 0, 3]) {
  const r = rng(seed), list = [];
  for (let i = 0; i < n; i++) { const l = box(.1, .01, .06, [0xb8862a, 0x8a5a2a, 0xc8a040][i % 3], 0, 0, 0); l.o = [area[0] + (r() - .5) * area[3], area[2] + (r() - .5) * area[3] * .5, r() * 6]; scene.add(l); list.push(l); }
  return (t, push = 0) => list.forEach(l => { const [x, z, ph] = l.o; l.position.set(x + push * (1 + Math.sin(ph)) , .01 + Math.abs(Math.sin(t * 4 + ph)) * .04 * push, z); l.rotation.y = ph + t * push; });
}
function student(s = .75) { return lad(0xf6f6f2, 0x2a4a3a, s); }
function schoolKids(scene, n, seed, s = .72) {
  const r = rng(seed), list = [];
  for (let i = 0; i < n; i++) { const c = K.person({ shirt: 0xf6f6f2, pants: [0x2a4a3a, 0x1f3f7a][i % 2], skin: SKINS[i % 4], hair: 0x151515, longHair: i % 3 === 1 }); c.scale.setScalar(s); scene.add(c); list.push(c); }
  return list;
}
function gate(scene, z = 3) {
  const g = new T.Group(), c = 0x2a3a4a;
  for (let x = -9; x <= 9; x += .25) { if (Math.abs(x) < 1.6) continue; g.add(box(.04, 1.9, .04, c, x, .95, 0)); }
  g.add(box(18, .07, .06, c, 0, 1.75, 0)); g.add(box(18, .07, .06, c, 0, .3, 0));
  [-1.7, 1.7].forEach(x => g.add(box(.35, 2.3, .35, 0xd8cfb8, x, 1.15, 0)));
  const s = K.sign('SK TAMAN MELATI', 3.2, .45, { bg: '#2f6fb8', color: '#ffffff', font: '800 56px Inter, Arial, sans-serif' }); s.position.set(0, 2.5, 0); s.rotation.y = PI; g.add(s);
  g.add(box(3.6, .08, .08, c, 0, 2.25, 0)); g.position.z = z; scene.add(g);
  scene.add(K.road({ along: 'x', z: z + 4, length: 120, width: 6 })); return g;
}
function gownify(p) {   // black graduation robe + mortarboard on a lad()
  p.add(box(.62, 1.05, .38, 0x15151a, 0, .82, 0)); p.add(box(.2, .04, .02, 0xd8b04a, -.12, 1.32, .195)); p.add(box(.2, .04, .02, 0xd8b04a, .12, 1.32, .195));
  const mb = new T.Group(); mb.position.set(0, .46, 0); p.parts.head.add(mb);
  mb.add(cyl(.22, .22, .1, 0x15151a, 0, 0, 0, 14)); const top = box(.55, .03, .55, 0x15151a, 0, .06, 0); top.rotation.y = PI / 4; mb.add(top);
  mb.add(cyl(.006, .006, .25, 0xd8b04a, .2, -.05, .2, 4)); return p;
}
function graduate(shirt) { return gownify(lad(0x15151a, 0x15151a, 1)); }

/** convocation hall: stage at z<-1.5, rows of seats facing the stage (-z), aisle at x=0 */
const ROWX = [-3, -2, -1, 1, 2, 3];
function hall() {
  const scene = K.indoor({ wall: 0x5a2a3a, floor: 0x5a3a2a, window: false });
  scene.background = new T.Color(0x1a0f14); scene.fog = new T.Fog(0x1a0f14, 12, 30);
  scene.children.filter(o => o.isLight).forEach(l => l.intensity *= .55);
  scene.add(box(30, 6, .2, 0x5a2a3a, 0, 3, -5.2)); scene.add(box(.2, 6, 30, 0x5a2a3a, 6.5, 3, 0));
  scene.add(box(9, .8, 3.4, 0x6a1f2a, 0, .4, -3.4)); scene.add(box(9, .05, 3.4, 0xd8b04a, 0, .81, -1.72));
  for (let i = 0; i < 3; i++) scene.add(box(1.6, .2, .4, 0x5a1a24, 0, .1 + i * .2, -1.5 + (2 - i) * .4 - .8));
  const bn = K.sign('MAJLIS KONVOKESYEN', 6.4, 1.0, { bg: '#4a0f1a', color: '#e8c56a', font: '800 52px Inter, Arial, sans-serif' }); bn.position.set(0, 3.4, -5.05); scene.add(bn);
  [-3.6, 3.6].forEach(x => { scene.add(box(.9, 4.5, .1, 0x8a1f2a, x, 3.0, -5.0)); });
  const pod = new T.Group(); pod.add(box(.7, 1.1, .5, 0x3a1a1a, 0, .55, 0)); pod.add(box(.8, .06, .6, 0xd8b04a, 0, 1.12, 0)); pod.add(cyl(.01, .01, .4, 0x222222, 0, 1.3, .15, 4)); pod.add(ball(.04, 0x222222, 0, 1.5, .18));
  pod.position.set(2.2, .8, -3.6); scene.add(pod); scene.podium = pod;
  for (let i = 0; i < 4; i++) { const f = cyl(.35, .3, .6, 0xd8cfc0, -4 + i * 2.6 + (i > 1 ? .5 : 0), 1.1, -4.6, 10); scene.add(f); scene.add(ball(.4, [0xe86a8a, 0xf2f2f2, 0xe8c56a, 0xe86a8a][i], f.position.x, 1.55, -4.6, 1)); }
  const sp = new T.SpotLight(0xffe2b0, 60, 18, .5, .5, 1.2); sp.position.set(0, 7, 2); sp.target.position.set(0, .8, -3); sp.castShadow = true; scene.add(sp, sp.target); scene.spot = sp;
  const fill = new T.PointLight(0xffd8a8, 8, 16); fill.position.set(0, 4, 5); scene.add(fill);
  for (let x = -5; x <= 5; x += 2.5) scene.add(K.mesh(new T.SphereGeometry(.18, 10, 8), K.glow(0xfff0d0, 2), x, 5.6, 2));
  scene.chairsAt = (rows) => rows.forEach(z => ROWX.forEach(x => { const c = K.chair(0x3a2a3a); c.position.set(x, 0, z); c.rotation.y = PI; scene.add(c); }));
  return scene;
}
const GROWS = [.4, 1.5, 2.6], AROWS = [4.2, 5.3, 6.4], BACK = 8.2;
function seated(scene, { grads = true, audience = true, skip = [] } = {}) {
  const r = rng(21), list = [];
  scene.chairsAt([...(grads ? GROWS : []), ...(audience ? AROWS : [])]);
  if (grads) GROWS.forEach((z, ri) => ROWX.forEach((x, ci) => { if (skip.includes(ri + ':' + ci)) return; const p = graduate(); sitAt(p, x, z, PI); scene.add(p); p.o = r() * 6; list.push(p); }));
  if (audience) AROWS.forEach(z => ROWX.forEach(x => { const p = randomPerson(r); sitAt(p, x, z, PI); scene.add(p); p.o = r() * 6; list.push(p); }));
  return list;
}
function poseSeated(list, t, clap = 0) { list.forEach(p => { K.idle(p, t + p.o); p.position.y = p.baseY; K.sit(p); p.parts.head.rotation.y *= .3;
  if (clap > 0) { const c = Math.abs(Math.sin(t * 11 + p.o)) * clap; p.parts.armL.rotation.x = p.parts.armR.rotation.x = -1.2; p.parts.armL.rotation.z = -.4 + c * .3; p.parts.armR.rotation.z = .4 - c * .3; } }); }
function kedai() {
  const scene = K.outdoor({ mood: 'night', range: 10 }); scene.children.filter(o => o.isLight).forEach(l => l.intensity *= .7);
  scene.add(box(14, .04, 8, 0x4a4a52, 0, .02, -1));
  const roof = box(8, .08, 5, 0xc0303a, 0, 3.0, -2.2); roof.rotation.x = .08; scene.add(roof);
  [[-3.9, -4.5], [3.9, -4.5], [-3.9, .2], [3.9, .2]].forEach(([x, z]) => scene.add(cyl(.06, .06, 3, 0x9aa0a8, x, 1.5, z, 6)));
  scene.add(box(8, 2.8, .1, 0x8a7a6a, 0, 1.4, -4.6));
  const s = K.sign('KEDAI MAKAN', 3.6, .6, { bg: '#ffd320', color: '#7a1f1f' }); s.position.set(0, 2.6, .25); scene.add(s);
  const ctr = box(2.6, .95, .7, 0xd8d8dc, -1.6, .47, -3.6); scene.add(ctr); scene.add(box(2.6, .05, .75, 0x9aa0a8, -1.6, .96, -3.6));
  const stove = new T.Group(); stove.add(box(.7, .85, .6, 0x5a5a62, 0, .42, 0)); stove.add(K.mesh(new T.SphereGeometry(.32, 16, 8, 0, 2 * PI, PI / 2, PI / 2), K.mat(0x2a2a2e, { flatShading: false, side: T.DoubleSide }), 0, 1.15, 0));
  const flame = K.mesh(new T.ConeGeometry(.22, .3, 10), new T.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: .9, blending: T.AdditiveBlending }), 0, .95, 0); stove.add(flame);
  stove.position.set(1.4, 0, -3.6); scene.add(stove); scene.flame = flame;
  const fire = new T.PointLight(0xff8a3a, 10, 5); fire.position.set(1.4, 1.3, -3.1); scene.add(fire); scene.fire = fire;
  const bulbs = new T.PointLight(0xffd9a0, 10, 9); bulbs.position.set(0, 2.6, -1); scene.add(bulbs);
  for (let i = 0; i < 14; i++) scene.add(K.mesh(new T.SphereGeometry(.06, 8, 6), K.glow(0xfff0b0, 3), -3.8 + i * .58, 2.75 - Math.sin(i / 13 * PI) * .25, .2));
  const r = rng(6);
  [[-2.2, 2.2], [1.8, 2.6]].forEach(([x, z]) => { const tb = K.table({ w: 1, d: 1, h: .72, color: 0xc0303a }); tb.position.set(x, 0, z); scene.add(tb);
    [[-.7, 0, PI / 2], [.7, 0, -PI / 2]].forEach(([dx, dz, ry]) => { const p = randomPerson(r); sitAt(p, x + dx, z + dz, ry); scene.add(p); scene.add(cyl(.18, .18, .45, 0x2f6fb8, x + dx, .22, z + dz, 10)); });
    scene.add(K.plate(x, .72, z)); scene.add(K.mug(x + .25, .72, z + .2)); });
  const steam = []; const sm = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .25, depthWrite: false });
  for (let i = 0; i < 8; i++) { const b = new T.Mesh(new T.SphereGeometry(.12, 8, 6), sm); b.o = r(); scene.add(b); steam.push(b); }
  scene.tick = t => { flame.scale.set(1 + Math.sin(t * 23) * .15, 1 + Math.sin(t * 17) * .25, 1); fire.intensity = 10 + Math.sin(t * 13) * 2.5;
    steam.forEach((b, i) => { const k = (t * .5 + b.o) % 1; b.position.set(1.4 + Math.sin(t + i) * .15, 1.3 + k * 1.3, -3.6); b.scale.setScalar(.6 + k * 1.6); b.material.opacity = .25 * (1 - k); }); };
  return scene;
}
function studyRoom() {
  const scene = bedroom(), d = K.table({ w: 1.3, d: .7, h: .75, color: 0x8a5a3a }); d.position.set(1.2, 0, -2.2); scene.add(d);
  scene.add(K.mesh(new T.CylinderGeometry(.04, .1, .12, 8), K.mat(0x2a2a2e), .7, .81, -2.4)); const la = box(.06, .4, .06, 0x2a2a2e, .7, 1.0, -2.4); scene.add(la);
  scene.add(K.mesh(new T.ConeGeometry(.14, .16, 10, 1, true), K.mat(0x2f8f5f, { side: T.DoubleSide }), .8, 1.2, -2.3));
  const dl = new T.PointLight(0xfff0c8, 7, 4); dl.position.set(.9, 1.15, -2.2); scene.add(dl);
  for (let i = 0; i < 4; i++) scene.add(box(.25, .05, .33, [0xc0303a, 0x2f6fb8, 0xe8c56a, 0x4f9a3a][i], 1.55, .78 + i * .05, -2.35));
  scene.add(box(.42, .01, .3, 0xf8f8f2, 1.2, .76, -2.05));
  const ch = K.chair(0x5a3a22); ch.position.set(1.2, 0, -1.55); ch.rotation.y = PI; scene.add(ch);
  return scene;
}
function note50() { return K.sign('RM50', .32, .15, { bg: '#2f9c9c', color: '#ffffff', font: '900 80px Inter, Arial, sans-serif' }); }

// ================= shots =================
// 1. walking to school, head down
S(st => ({ caption: 'Masa sekolah, aku malu<br>dengan kerja Abah.', setup() {
  const scene = school(), cam = K.camera(46), a = student(); scene.add(a);
  const ks = schoolKids(scene, 5, 3); ks.forEach((c, i) => c.o = i);
  return { scene, camera: cam, update(t, k) {
    const x = -1.5 + t * .9; a.position.set(x, 0, 1.2); a.rotation.y = PI / 2; K.walk(a, t * 6, .4); a.parts.head.rotation.x = .35; a.parts.head.rotation.y = 0;
    ks.forEach((c, i) => { c.position.set(-4 + i * 2.1, 0, -2.2 - (i % 2)); c.rotation.y = Math.sin(i) ; K.idle(c, t + i); });
    K.dolly(cam, k, [x + 1.8, 1.3, 5.4], [x + 1.5, 1.25, 4.8], [x, .9, 1.2]);
    cam.position.x = x + 1.6; cam.lookAt(x, .85, 1.2);
  } };
} }));
// 2. Abah sweeps the street at dawn
S(st => ({ caption: 'Abah tukang sapu jalan.', setup() {
  const scene = town({ mood: 'dusk', seed: 3 }); scene.background = K.skyGradient('#6a7ab8', '#ffc48a');
  const cam = K.camera(46), ab = sweeper(), br = broom(); scene.add(ab, br); const lv = leaves(scene, 18, 4, [0, 0, 1.2, 3]);
  return { scene, camera: cam, update(t, k) {
    ab.position.set(-.2 + t * .15, 0, 1.4); ab.rotation.y = PI / 2 - .3; K.idle(ab, t); ab.parts.head.rotation.y = 0; ab.parts.head.rotation.x = .25; holdBroom(ab, br, t);
    lv(t, t * .25);
    K.dolly(cam, k, [2.2, 1.2, 6.8], [1.7, 1.3, 6.0], [0, 1.0, 1.4]);
    scene.birds(t);
  } };
} }));
// 3. close: orange uniform, long broom, sweat
S(st => ({ caption: 'Setiap pagi… baju oren, penyapu<br>panjang, peluh penuh muka.', setup() {
  const scene = town({ mood: 'dusk', seed: 4 }); scene.background = K.skyGradient('#7a8ac0', '#ffcf98');
  const cam = K.camera(42), ab = sweeper(), br = broom(); ab.position.set(0, 0, 1.4); ab.rotation.y = .5; scene.add(ab, br);
  const sw = drops(scene, ab.parts.head, [[-.21, .4, .11], [.2, .42, .12], [.23, .34, .06]]); const lv = leaves(scene, 14, 6, [0, 0, 1.6, 2]);
  return { scene, camera: cam, update(t, k) {
    K.idle(ab, t); ab.parts.head.rotation.y = .1; ab.parts.head.rotation.x = .1; holdBroom(ab, br, t, .8); P.brows(ab, .3); ab.parts.mouth.scale.set(1, 2.2 + Math.sin(t * 3) * .6, 1);
    const e = smooth(k), ly = lerp(.4, 1.72, e);
    cam.position.set(lerp(1.3, .75, e), lerp(.7, 1.78, e), lerp(3.6, 3.0, e)); cam.lookAt(0, ly, 1.4);
    sw(t, ramp(t, 2.5, .5)); lv(t, t * .2);
  } };
} }));
// school gate scene shared by 4–9
function gateScene() {
  const scene = school(); gate(scene, 3);
  const ab = sweeper(), br = broom(); ab.position.set(.6, 0, 5.2); scene.add(ab, br);
  const a = student(); a.position.set(-.7, 0, 1.4); scene.add(a);
  const ks = schoolKids(scene, 3, 8); ks.forEach((c, i) => { c.position.set(.0 + i * .65, 0, 1.6 + (i % 2) * .3); });
  const lv = leaves(scene, 14, 9, [.6, 0, 5.4, 2.5]);
  return { scene, ab, br, a, ks, lv };
}
// 4. friends notice Abah outside the gate
S(st => ({ caption: 'Satu hari, kawan-kawan nampak Abah<br>depan pagar sekolah.', setup() {
  const G = gateScene(), cam = K.camera(48);
  return { scene: G.scene, camera: cam, update(t, k) {
    G.ab.rotation.y = PI / 2; K.idle(G.ab, t); G.ab.parts.head.rotation.y = 0; holdBroom(G.ab, G.br, t); G.lv(t, t * .2);
    P.reset(G.a); G.a.rotation.y = 0; P.idle(G.a, t, 0);
    G.ks.forEach((c, i) => { c.rotation.y = 0; K.idle(c, t + i); c.parts.head.rotation.y = 0; if (i === 1) c.parts.armR.rotation.x = -1.4 * ramp(t, 1.8, .3); });
    K.dolly(cam, k, [-.6, 2.3, -2.4], [-.4, 2.1, -1.8], [.5, .8, 4.6]);
  } };
} }));
// 5. they laugh
S(st => ({ caption: 'Diorang gelak.', setup() {
  const G = gateScene(), cam = K.camera(46), hh = K.label('HAHAHA!', .45, '#ffffff'); G.scene.add(hh);
  return { scene: G.scene, camera: cam, update(t, k) {
    G.ks.forEach((c, i) => { c.rotation.y = PI - .3 + i * .3; K.idle(c, t + i); laugh(c, t, i * 1.4); c.parts.armL.rotation.x = -1.3; });
    P.reset(G.a); G.a.rotation.y = PI; K.idle(G.ab, t); holdBroom(G.ab, G.br, t);
    K.dolly(cam, k, [.5, 1.5, -1.7], [.55, 1.45, -1.2], [.65, 1.0, 1.7]);
    hh.position.set(.65, 1.55, 1.7); hh.pop(pop(t, .2) * (1 + .05 * Math.sin(t * 22)));
  } };
} }));
// 6. "Eh, tu bapak kau ke?"
S(st => ({ caption: '"Eh, tu bapak kau ke?"', setup() {
  const G = gateScene(), cam = K.camera(42);
  return { scene: G.scene, camera: cam, update(t, k) {
    const f = G.ks[1]; G.ks.forEach((c, i) => { c.rotation.y = -PI / 2 - .3; K.idle(c, t + i); c.parts.head.rotation.y = 0; if (i !== 1) laugh(c, t, i, .6); });
    mouthOf(f, st + t); f.parts.armR.rotation.x = -1.3; f.parts.armR.rotation.z = Math.sin(t * 3) * .1; P.brows && 0;
    P.reset(G.a); G.a.rotation.y = PI / 2 + .3;
    K.dolly(cam, k, [-1.4, 1.3, 2.4], [-1.2, 1.25, 2.3], [.65, 1.0, 1.9]);
  } };
} }));
// 7. Adik looks away
S(st => ({ caption: 'Aku pandang tempat lain.', setup() {
  const G = gateScene(), cam = K.camera(40);
  return { scene: G.scene, camera: cam, update(t, k) {
    P.reset(G.a); G.a.rotation.y = .2; P.idle(G.a, 0, 0); P.brows(G.a, -.6);
    const turn = ramp(t, .2, .6); G.a.parts.head.rotation.y = lerp(.5, -1.0, turn); G.a.parts.head.rotation.x = .25 * turn;
    G.ks.forEach((c, i) => { K.idle(c, t + i); });
    K.dolly(cam, k, [-.5, 1.15, 3.2], [-.55, 1.12, 2.9], [-.7, 1.1, 1.4]);
  } };
} }));
// 8. "Bukan… aku tak kenal." — Abah small in the background
S(st => ({ caption: 'Aku cakap, "Bukan…<br>aku tak kenal."', setup() {
  const G = gateScene(), cam = K.camera(40);
  return { scene: G.scene, camera: cam, update(t, k) {
    P.reset(G.a); G.a.rotation.y = PI + .25; P.idle(G.a, t, 0); P.talk(G.a, st + t); P.brows(G.a, -.4); G.a.parts.head.rotation.x = .2; G.a.parts.head.rotation.y = 0;
    K.idle(G.ab, t); G.ab.rotation.y = PI - .2; G.ab.parts.head.rotation.y = 0; holdBroom(G.ab, G.br, t, ramp(1, 0, 1) * (1 - ramp(t, 1.8, .4)));
    G.ks.forEach((c, i) => { K.idle(c, t + i); });
    K.dolly(cam, k, [-.95, 1.2, -.9], [-.9, 1.15, -.6], [-.4, .95, 2.6]);
  } };
} }));
// 9. Abah heard; smiles; keeps sweeping
S(st => ({ caption: 'Abah dengar. Tapi Abah senyum saja…<br>dan terus menyapu.', setup() {
  const G = gateScene(), cam = K.camera(40);
  return { scene: G.scene, camera: cam, update(t, k) {
    const ab = G.ab; ab.rotation.y = PI; K.idle(ab, t); ab.parts.head.rotation.y = 0;
    const stop = 1 - ramp(t, 2.6, .5); ab.parts.head.rotation.x = lerp(.35, .05, stop * ramp(t, .1, .4));
    holdBroom(ab, G.br, t, 1 - stop); P.brows(ab, -.5 * stop);
    const smile = ramp(t, 1.6, .5) * stop; ab.parts.mouth.scale.set(1 + smile * 1.2, 1, 1); ab.parts.eyes.forEach(e => e.scale.y = 1 - smile * .5);
    if (t > 3.3) ab.rotation.y = PI - .9 * ramp(t, 3.3, .4);
    K.dolly(cam, k, [.3, 1.4, 1.7], [.4, 1.4, 2.1], [.6, 1.0, 5.2]);
    G.lv(t, Math.max(0, t - 2.8) * .3);
  } };
} }));
// 10. night: Abah puts RM50 on the desk
S(st => ({ caption: 'Malam tu, Abah tak cakap apa-apa. Dia cuma<br>letak duit lima puluh ringgit atas meja aku.', setup() {
  const scene = studyRoom(), cam = K.camera(48), a = student(); const fl = new T.PointLight(0xffe0b0, 6, 6); fl.position.set(2.2, 2, -.4); scene.add(fl); sitAt(a, 1.2, -1.5, PI, .75); scene.add(a);
  const ab = sweeper(); scene.add(ab); const nt = note50(); scene.add(nt);
  return { scene, camera: cam, update(t, k) {
    P.reset(a); a.baseY = -.26; a.position.y = -.26; K.sit(a); a.parts.armL.rotation.x = a.parts.armR.rotation.x = -1.2; a.parts.head.rotation.x = .3;
    const walk = clamp(t / 2.2); ab.position.set(lerp(-1.6, .55, smooth(walk)), 0, lerp(-.6, -1.75, smooth(walk))); ab.rotation.y = lerp(PI / 2 + .6, PI / 2, walk);
    if (walk < 1) K.walk(ab, t * 6, .35); else { K.idle(ab, t); ab.parts.legL.rotation.x = ab.parts.legR.rotation.x = 0; }
    const put = ramp(t, 2.5, .8); ab.parts.armR.rotation.x = -1.2 * put * (1 - ramp(t, 4.2, .5)); ab.parts.head.rotation.x = .35 * put;
    nt.position.set(lerp(.9, 1.15, put), lerp(1.1, .765, put), -2.0); nt.rotation.set(-PI / 2, 0, .15); nt.visible = t > 2.4;
    K.dolly(cam, k, [2.9, 1.8, .4], [2.5, 1.7, 0], [.8, 1.0, -1.8]);
  } };
} }));
// 11. "Untuk yuran sekolah, Adik."
S(st => ({ caption: '"Untuk yuran sekolah, Adik."', setup() {
  const scene = studyRoom(), cam = K.camera(42), ab = sweeper(); ab.position.set(.35, 0, -1.9); ab.rotation.y = .9; scene.add(ab); const fl = new T.PointLight(0xffe0b0, 6, 6); fl.position.set(1.8, 2, -.4); scene.add(fl);
  const nt = note50(); nt.position.set(1.15, .765, -2.0); nt.rotation.set(-PI / 2, 0, .15); scene.add(nt);
  return { scene, camera: cam, update(t, k) {
    K.idle(ab, t); ab.parts.head.rotation.y = -.2; ab.parts.head.rotation.x = .1; mouthOf(ab, st + t); P.brows(ab, -.4);
    const sm = ramp(t, 1.4, .5); ab.parts.mouth.scale.x = 1 + sm * .8; ab.parts.eyes.forEach(e => e.scale.y = 1 - sm * .4);
    K.dolly(cam, k, [1.9, 1.75, -.3], [1.7, 1.75, -.6], [.35, 1.6, -1.9]);
  } };
} }));
// 12. night job at the kedai makan
S(st => ({ caption: 'Aku tak tahu… Abah ambil kerja malam<br>kat kedai makan.', setup() {
  const scene = kedai(), cam = K.camera(48), ab = sweeper(); ab.position.set(1.4, 0, -4.15); ab.rotation.y = 0; scene.add(ab);
  const ap = box(.5, .7, .02, 0xf2f2f2, 0, 1.0, .17); ab.add(ap);
  return { scene, camera: cam, update(t, k) {
    scene.tick(t); K.idle(ab, t); ab.parts.head.rotation.y = 0; ab.parts.head.rotation.x = .3;
    ab.parts.armR.rotation.x = -1.3 + Math.sin(t * 6) * .25; ab.parts.armL.rotation.x = -1.1;
    K.dolly(cam, k, [-.6, 2.0, 2.4], [-.1, 1.85, 1.4], [1.2, 1.3, -3.9]);
  } };
} }));
// 13. his hand gets burnt
S(st => ({ caption: 'Sampai tangan dia melecur.', setup() {
  const scene = kedai(), cam = K.camera(40), ab = sweeper(); ab.position.set(1.4, 0, -4.15); ab.rotation.y = -.35; scene.add(ab);
  const burn = []; for (let i = 0; i < 3; i++) { const b = K.mesh(new T.SphereGeometry(.03, 8, 6), K.mat(0xd0302a, { flatShading: false, emissive: 0x6a0a0a, emissiveIntensity: .5 })); ab.parts.armR.add(b); b.position.set((i - 1) * .03, -.6 + i * .02, .07); burn.push(b); }
  const ow = K.label('ADUH!', .35, '#ff7a66'); scene.add(ow);
  return { scene, camera: cam, update(t, k) {
    scene.tick(t); scene.fire.intensity += ramp(t, .3, .1) * (1 - ramp(t, .6, .3)) * 12; scene.flame.scale.y *= 1 + ramp(t, .3, .1) * (1 - ramp(t, .6, .3)) * 1.5;
    K.idle(ab, t); const jerk = ramp(t, .35, .12); ab.parts.armR.rotation.x = lerp(-1.3, -1.9, jerk); ab.parts.armR.rotation.z = -.4 * jerk;
    ab.parts.head.rotation.y = .4 * jerk; ab.parts.head.rotation.x = .2; P.brows(ab, .9 * jerk); ab.parts.eyes.forEach(e => e.scale.y = 1 - .7 * jerk); ab.parts.mouth.scale.set(1.3, 1 + jerk * 3, 1);
    ow.position.set(1.0, 2.25, -4.0); ow.pop(pop(t, .45) + .001);
    K.dolly(cam, k, [.3, 1.75, -1.4], [.5, 1.72, -1.9], [1.3, 1.5, -4.1]);
  } };
} }));
// 14. convocation hall: Abah at the very back
S(st => ({ caption: 'Hari aku konvokesyen, aku nampak<br>Abah duduk paling belakang.', setup() {
  const scene = hall(), cam = K.camera(50), ppl = seated(scene);
  const ab = sweeper(); sitAt(ab, 2.4, BACK, PI); scene.add(ab); const c = K.chair(0x3a2a3a); c.position.set(2.4, 0, BACK); c.rotation.y = PI; scene.add(c);
  return { scene, camera: cam, update(t, k) {
    poseSeated(ppl, t); K.idle(ab, t); ab.position.y = ab.baseY; K.sit(ab); ab.parts.head.rotation.y = 0;
    const e = smooth(k);
    cam.position.set(lerp(-1.5, .6, e), lerp(3.6, 3.0, e), lerp(-1.2, 3.4, e)); cam.lookAt(lerp(0, 2.3, e), lerp(.8, .9, e), lerp(4, BACK, e));
  } };
} }));
// 15. still in his orange uniform, straight from work
S(st => ({ caption: 'Masih pakai baju oren.<br>Dia datang terus dari kerja.', setup() {
  const scene = hall(), cam = K.camera(42), ppl = seated(scene, { grads: false });
  const ab = sweeper(); sitAt(ab, 2.4, BACK, PI); scene.add(ab); const c = K.chair(0x3a2a3a); c.position.set(2.4, 0, BACK); c.rotation.y = PI; scene.add(c);
  const br = broom(); br.position.set(2.95, .92, BACK - .55); br.rotation.z = -.15; scene.add(br);
  return { scene, camera: cam, update(t, k) {
    poseSeated(ppl, t); K.idle(ab, t); ab.position.y = ab.baseY; K.sit(ab); ab.parts.head.rotation.y = 0; ab.parts.head.rotation.x = -.05;
    ab.parts.armL.rotation.x = ab.parts.armR.rotation.x = -1.05; const sm = ramp(t, 1, .6); ab.parts.mouth.scale.x = 1 + sm; P.brows(ab, -.3);
    K.dolly(cam, k, [2.3, 2.45, 5.1], [2.35, 2.3, 5.45], [2.5, 1.0, BACK]);
  } };
} }));
// 16. name called
S(st => ({ caption: 'Nama aku dipanggil.', setup() {
  const scene = hall(), cam = K.camera(46), ppl = seated(scene, { skip: ['0:2'] });
  const a = graduate(); sitAt(a, -1, GROWS[0], PI); scene.add(a);
  const mc = lad(0x2a2d3a, 0x2a2d3a, 1); mc.position.set(2.2, .8, -4.1); scene.add(mc);
  const nm = K.label('"SILA NAIK KE PENTAS"', .32, '#e8c56a'); scene.add(nm); const fl = new T.PointLight(0xfff0d0, 8, 7); fl.position.set(-.8, 2.6, -1.6); scene.add(fl);
  return { scene, camera: cam, update(t, k) {
    poseSeated(ppl, t); P.reset(mc); mc.position.y = .8; P.idle(mc, t, 0); mouthOf(mc, st + t); mc.parts.armR.rotation.x = -.8;
    const up = ramp(t, .9, .6); P.reset(a); a.baseY = lerp(-.35, 0, up); a.position.y = a.baseY; a.rotation.y = PI; a.parts.legL.rotation.x = a.parts.legR.rotation.x = lerp(-1.45, 0, up); a.parts.armL.rotation.x = a.parts.armR.rotation.x = lerp(-.5, 0, up);
    nm.position.set(-1, 2.35, GROWS[0]); nm.pop(pop(t, .2) + .001);
    K.dolly(cam, k, [-.3, 2.0, -2.6], [-.45, 1.95, -2.2], [-1, 1.55, GROWS[0]]);
  } };
} }));
// 17. he doesn't go up yet
S(st => ({ caption: 'Aku tak naik pentas dulu.', setup() {
  const scene = hall(), cam = K.camera(40), ppl = seated(scene, { skip: ['0:2'] });
  const a = graduate(); a.position.set(-.35, 0, GROWS[0] - .2); scene.add(a);
  return { scene, camera: cam, update(t, k) {
    poseSeated(ppl, t); P.reset(a); a.position.y = 0; const turn = ramp(t, .4, .7); a.rotation.y = lerp(PI, 0, turn); P.idle(a, t, 0); P.brows(a, .5);
    K.dolly(cam, k, [-.2, 1.7, 3.0], [-.25, 1.7, 2.6], [-.35, 1.5, GROWS[0] - .2]);
  } };
} }));
// 18. walks to the back, takes Abah's hand, brings him up
S(st => ({ caption: 'Aku jalan ke belakang… pegang tangan Abah…<br>dan bawa dia naik sekali.', setup() {
  const scene = hall(), cam = K.camera(48), ppl = seated(scene, { skip: ['0:2'] });
  const a = graduate(); scene.add(a); const ab = sweeper(); scene.add(ab);
  const c = K.chair(0x3a2a3a); c.position.set(2.4, 0, BACK); c.rotation.y = PI; scene.add(c);
  const fl = new T.PointLight(0xfff0d0, 10, 7); scene.add(fl);
  return { scene, camera: cam, update(t, k) {
    poseSeated(ppl, t);
    // path: aisle down to BACK (0–1.8 s), across to Abah (1.8–2.4), hand (2.4–2.9), both walk to stage (2.9–5.3)
    const d1 = smooth(clamp(t / 1.8)), d2 = smooth(clamp((t - 1.8) / .6)), d3 = smooth(clamp((t - 2.9) / 2.4)), up = ramp(t, 2.3, .5);
    let ax = 0, az = lerp(GROWS[0] - .2, BACK + .7, d1); ax = lerp(0, 1.9, d2); az = lerp(az, BACK + .7, d2);
    let bx = 2.4, bz = BACK;
    if (t > 2.9) { ax = lerp(1.9, .35, clamp(d3 * 3)); bx = lerp(2.4, -.35, clamp(d3 * 3)); az = lerp(BACK + .7, -.9, d3); bz = lerp(BACK + .7, -.9, d3); }
    a.position.set(ax, 0, az); a.rotation.y = t < 1.8 ? 0 : t < 2.9 ? PI / 2 + .4 : PI;
    P.reset(a); a.position.y = 0; if (t < 2.4 || t > 2.9) K.walk(a, t * 7, .4);
    ab.position.set(bx, 0, t > 2.9 ? bz : BACK); ab.rotation.y = t > 2.9 ? PI : PI - .9 * up;
    K.idle(ab, t); ab.baseY = lerp(-.35, 0, up); ab.position.y = ab.baseY; if (up < 1) { K.sit(ab); ab.parts.legL.rotation.x = ab.parts.legR.rotation.x = lerp(-1.45, 0, up); } else if (t > 2.9) K.walk(ab, t * 7, .4);
    a.parts.armR.rotation.x = -.5 * ramp(t, 2.3, .3); ab.parts.armL.rotation.x = -.5 * ramp(t, 2.3, .3);
    const mx = (ax + bx) / 2, mz = Math.min(az, bz);
    cam.position.set(mx * .4, 3.5, mz - 3.8); cam.lookAt(mx, 1.0, mz); fl.position.set(mx, 2.6, mz - 1.2);
  } };
} }));
// 19. on stage: "Ini Abah saya."
S(st => ({ caption: 'Depan semua orang, aku cakap,<br>"Ini Abah saya."', setup() {
  const scene = hall(), cam = K.camera(44), ppl = seated(scene, { skip: ['0:2'] });
  const a = graduate(); a.position.set(-.45, .8, -2.6); scene.add(a); const ab = sweeper(); ab.position.set(.45, .8, -2.6); scene.add(ab);
  const mic = new T.Group(); mic.add(cyl(.015, .015, 1.3, 0x222222, 0, .65, 0, 6)); mic.add(ball(.045, 0x222222, 0, 1.38, .05)); mic.position.set(-.45, .8, -2.1); scene.add(mic);
  const cry = tears(scene, ab.parts.head, 4); const sp = sparkles(scene, 14, 4);
  return { scene, camera: cam, update(t, k) {
    poseSeated(ppl, t, ramp(t, 3.4, .4));
    P.reset(a); a.baseY = .8; a.position.y = .8; a.rotation.y = .1; P.idle(a, t, 0); P.talk(a, st + t); a.parts.armR.rotation.x = -.6; a.parts.armR.rotation.z = -.5;
    K.idle(ab, t); ab.position.y = .8; ab.rotation.y = -.15; ab.parts.head.rotation.y = -.3 + ramp(t, 3, .6) * .3; ab.parts.head.rotation.x = .15; ab.parts.armL.rotation.x = -.5; ab.parts.armL.rotation.z = .45;
    const sob = ramp(t, 2.6, .5); ab.parts.eyes.forEach(e => e.scale.y = 1 - .6 * sob); ab.parts.mouth.scale.set(1.3, 1 + sob * 2, 1); cry(t, sob);
    sp(t, [0, 2.0, -2.6], 1.2, ramp(t, 3.4, .6));
    K.dolly(cam, k, [.1, 2.0, 1.2], [.05, 1.95, .5], [0, 1.95, -2.6]);
  } };
} }));
// 20. final line: wide, audience standing and applauding
S(st => ({ caption: 'Jangan pernah malu dengan orang yang tak<br>pernah malu bersusah untuk kau.', capOut: .05, setup() {
  const scene = hall(), cam = K.camera(50), ppl = seated(scene, { skip: ['0:2'] });
  const a = graduate(); a.position.set(-.45, .8, -2.6); scene.add(a); const ab = sweeper(); ab.position.set(.45, .8, -2.6); scene.add(ab);
  const sp = sparkles(scene, 30, 8);
  return { scene, camera: cam, update(t, k) {
    poseSeated(ppl, t, 1); ppl.forEach(p => { const st2 = ramp(t, .2 + p.o * .1, .5); p.baseY = lerp(-.35, 0, st2); p.position.y = p.baseY; p.parts.legL.rotation.x = p.parts.legR.rotation.x = lerp(-1.45, 0, st2); });
    P.reset(a); a.baseY = .8; a.position.y = .8; P.idle(a, t, 0); a.parts.armR.rotation.z = -.9; a.parts.armR.rotation.x = -.2;
    K.idle(ab, t); ab.position.y = .8; ab.parts.armL.rotation.z = .9; ab.parts.head.rotation.x = .1; ab.parts.mouth.scale.set(1.8, 1, 1);
    sp(t, [0, 2.2, -2.6], 2.2, 1);
    const e = smooth(k); cam.position.set(0, lerp(2.4, 3.2, e), lerp(9.5, 11.5, e)); cam.lookAt(0, 1.4, -1.5);
  } };
} }));
