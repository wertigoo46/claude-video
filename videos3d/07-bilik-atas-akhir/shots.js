/* "Bilik Atas — Episod Akhir" — 9:16, 28 shots cut to the voiceover (126.2 s). */
const K = KAZ, T = K.THREE, PI = Math.PI;
const { ramp, pop, lerp, clamp, smooth, rng, box, cyl, ball } = K;
K.config({ hud: false, capIn: .06, capOut: .12 });

(() => {
  const cap = document.getElementById('cap'); cap.style.bottom = 'calc(var(--u)*300px)'; cap.style.fontSize = 'calc(var(--u)*34px)';
  cap.style.left = cap.style.right = '5%';
})();

const B = [0, 3.8, 7.6, 11.5, 15.9, 18.1, 23.9, 27.8, 32.9, 37.9, 43.5, 46.8, 52.9, 54.9, 57.0, 62.3, 65.1, 68.8, 73.1, 76.5, 82.6, 88.6, 91.9, 97.6, 104.5, 112.0, 117.3, 122.2, 128.0];
let n = 0;
const S = f => { const i = n++, st = B[i], d = f(st), su = d.setup;   // d.filter: CSS filter on the 3D canvas for this shot
  d.setup = (...x) => { const L = su(...x), u = L.update; L.update = (t, k) => { document.getElementById('c').style.filter = d.filter || ''; u && u(t, k); }; return L; };
  K.shot(Object.assign({ dur: (Math.round(B[i + 1] * 30) - Math.round(B[i] * 30)) / 30 }, d)); };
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


// ================= Bilik Atas builders =================
const NIGHTBG = 0x0b0f1f;
const adik = () => trim(lad(0x3a5f9a, 0x2a3350, .82), { collar: 0xdfe8f4, placket: 0x2f4f86, buttons: 0xf2f2f2, cuff: 0xdfe8f4, hem: 0xdfe8f4 });   // pyjamas
function browsOn(p) {      // give pakcik/makcik brows so P.brows works
  const ink = new T.MeshBasicMaterial({ color: 0x1a1512 }), h = p.parts.head;
  p.parts.browL = new T.Mesh(new T.BoxGeometry(.09, .022, .02), ink); p.parts.browL.position.set(-.085, .315, .228); h.add(p.parts.browL);
  p.parts.browR = new T.Mesh(new T.BoxGeometry(.09, .022, .02), ink); p.parts.browR.position.set(.085, .315, .228); h.add(p.parts.browR); return p;
}
function abahN() {
  const p = browsOn(pakcik());
  // hide the boxer shorts + hearts that sit inside the sarong
  p.children.filter(o => o.isMesh && o.geometry.type === 'BoxGeometry' && ((o.geometry.parameters.width === .5 && Math.abs(o.position.y - .74) < .01) || o.geometry.parameters.width === .07)).forEach(o => o.visible = false);
  // seated sarong: a plaid drape over the hips and the thighs (the standing tube would show the legs poking through)
  const m = p.sarong.children[0].material, lap = new T.Group(); lap.visible = false; p.add(lap);
  lap.add(K.mesh(new T.BoxGeometry(.66, .36, .4), m, 0, .78, -.02));
  lap.add(K.mesh(new T.BoxGeometry(.64, .34, 1.0), m, 0, .85, .42));
  const fold = K.mesh(new T.BoxGeometry(.62, .45, .06), m, 0, .72, .93); lap.add(fold);
  p.lap = lap; return p;
}
function darkInterior({ wall = 0x3a3550, floor = 0x2a2230, dim = .35 } = {}) {
  const scene = K.indoor({ wall, floor, window: false });
  scene.background = new T.Color(NIGHTBG); scene.fog = new T.Fog(NIGHTBG, 6, 18);
  scene.children.filter(o => o.isLight).forEach(l => l.intensity *= dim);
  scene.add(new T.HemisphereLight(0x4a5a9a, 0x0a0a14, .35));
  return scene;
}
function moonWindow(scene, x, y, z, w = 1.3, h = 1.1) {
  scene.add(box(w, h, .06, 0x1a2a50, x, y, z, { emissive: 0x2a4a8a, emissiveIntensity: .8 }));
  scene.add(box(w + .14, .08, .1, 0xd8d0c0, x, y - h / 2, z + .03)); scene.add(box(.05, h, .08, 0xd8d0c0, x, y, z + .03)); scene.add(box(w, .05, .08, 0xd8d0c0, x, y, z + .03));
  const s = new T.SpotLight(0x7f9aff, 18, 12, .6, .6, 1.2); s.position.set(x, y + .3, z + .3); s.target.position.set(x - 1, 0, z + 3.5); s.castShadow = true; scene.add(s, s.target);
}
/** phone torch: spotlight + phone mesh held in the right hand */
function torch(scene, on = 1) {
  const sp = new T.SpotLight(0xf2f6ff, 34 * on, 9, .42, .55, 1.2); sp.castShadow = true; scene.add(sp, sp.target);
  const ph = box(.07, .13, .012, 0x1a1a1e, 0, 0, 0); ph.add(K.mesh(new T.SphereGeometry(.016, 8, 6), K.glow(0xffffff, 5 * on), 0, .05, .01)); scene.add(ph);
  const v = new T.Vector3();
  const f = (p, at, a = 1) => { p.updateMatrixWorld(true); v.set(0, -.62, .08); p.parts.armR.localToWorld(v); ph.position.copy(v); ph.lookAt(...at); sp.position.copy(v); sp.target.position.set(...at); sp.intensity = 34 * on * a; };
  f.ph = ph; return f;
}
// ---- the house: stairs up to the locked door ----
const STX = -1.4, DOOR = { x: -1.4, y: 2.8, z: -3.86 };
function stairwell() {
  const scene = darkInterior({ wall: 0x484262, floor: 0x3a2a24 });
  for (let i = 0; i < 14; i++) { const z = 1.05 - i * .3, h = (i + 1) * .2;
    scene.add(box(1.1, h, .3, 0x5a3c28, STX, h / 2, z)); scene.add(box(1.14, .035, .33, 0x8a6446, STX, h + .017, z + .01)); }
  scene.add(box(2.4, 2.8, 1.0, 0x5a3c28, STX + .5, 1.4, -3.5)); scene.add(box(2.42, .04, 1.02, 0x8a6446, STX + .5, 2.82, -3.5));
  for (let i = 0; i < 14; i += 2) scene.add(box(.05, .9, .05, 0xd8cdb8, STX + .55, (i + 1) * .2 + .45, 1.05 - i * .3));
  const rail = box(.07, .07, 4.75, 0x6a4a32, STX + .55, 2.45, -.9); rail.rotation.x = .588; scene.add(rail);
  // door at the top of the stairs
  scene.add(box(1.24, 2.2, .06, 0x2a1d16, DOOR.x, DOOR.y + 1.06, DOOR.z - .02));
  scene.add(box(1.0, 2.0, .02, 0x050608, DOOR.x, DOOR.y + 1.0, DOOR.z - .005));
  const door = new T.Group(); door.position.set(DOOR.x - .5, DOOR.y, DOOR.z + .04); scene.add(door);
  door.add(box(1.0, 2.0, .07, 0x6a3f26, .5, 1.0, 0)); door.add(box(.8, .7, .02, 0x5a3420, .5, 1.45, .04)); door.add(box(.8, .7, .02, 0x5a3420, .5, .6, .04));
  door.add(K.mesh(new T.SphereGeometry(.045, 10, 8), K.mat(0xd8b04a, { metalness: .8, roughness: .3 }), .88, 1.0, .07));
  const lock = new T.Group(); lock.position.set(.88, 1.22, .07); door.add(lock);
  lock.add(box(.05, .2, .02, 0x8a8a90, 0, 0, 0)); lock.add(box(.13, .14, .06, 0xc8a040, 0, -.15, .04, { metalness: .7, roughness: .35 }));
  const sh = K.mesh(new T.TorusGeometry(.045, .013, 6, 12, PI), K.mat(0xb8b8c0, { metalness: .9, roughness: .3 }), 0, -.08, .04); lock.add(sh);
  const strip = box(.98, .03, .05, 0xffc070, DOOR.x, DOOR.y + .015, DOOR.z + .1, { emissive: 0xffa040, emissiveIntensity: 2.5 }); scene.add(strip);
  const sl = new T.PointLight(0xffa850, 3, 3); sl.position.set(DOOR.x, DOOR.y + .15, DOOR.z + .5); scene.add(sl);
  // hallway right: side table + lamp + key, clock, photos, window
  const tb = K.table({ w: .9, d: .45, h: .8, color: 0x4a3020 }); tb.position.set(1.3, 0, -3.4); scene.add(tb);
  scene.add(cyl(.05, .08, .3, 0x2a2a2e, 1.6, .95, -3.45, 8)); scene.add(K.mesh(new T.ConeGeometry(.17, .2, 10, 1, true), K.mat(0xd8c49a, { side: T.DoubleSide, emissive: 0x6a4a20, emissiveIntensity: .6 }), 1.6, 1.18, -3.45));
  const lampL = new T.PointLight(0xffc880, 3, 4); lampL.position.set(1.6, 1.1, -3.2); scene.add(lampL);
  const key = keyMesh(); key.scale.setScalar(1.4); key.rotation.x = -PI / 2; key.rotation.z = .6; key.position.set(1.1, .815, -3.3); scene.add(key);
  for (const [x, y, c] of [[.6, 2.0, 0x9a7a5a], [1.4, 2.15, 0x6a8aa0], [2.1, 1.95, 0xa07a6a]]) { scene.add(box(.5, .4, .04, 0x2a1d14, x, y, -3.88)); scene.add(box(.4, .3, .045, c, x, y, -3.87)); }
  const clk = new T.Group(); clk.add(K.mesh(new T.CylinderGeometry(.22, .22, .05, 20), K.mat(0xf4f4f0))); clk.children[0].rotation.x = PI / 2;
  clk.add(box(.02, .13, .02, 0x111111, 0, .06, .04)); clk.add(box(.015, .17, .02, 0x111111, 0, .08, .045)); clk.position.set(2.9, 2.7, -3.87); scene.add(clk);
  moonWindow(scene, 3.4, 1.8, -3.86);
  scene.add(box(1.4, .02, 2.2, 0x6a2a2a, 1.4, .01, -1.0));    // rug
  return Object.assign(scene, { door, lock, strip, sl, key, lampL });
}
function stepY(z) { return clamp((1.2 - z) / .3, 0, 14) * .2; }
// ---- the secret room ----
function photoTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 320; const g = c.getContext('2d');
  g.fillStyle = '#b9c7cf'; g.fillRect(0, 0, 256, 320);
  g.fillStyle = '#f2efe6'; g.beginPath(); g.ellipse(128, 330, 110, 90, 0, 0, 2 * PI); g.fill();
  g.fillStyle = '#c98d64'; g.fillRect(112, 200, 32, 50); g.beginPath(); g.ellipse(128, 150, 68, 78, 0, 0, 2 * PI); g.fill();
  g.fillStyle = '#1d1612'; g.beginPath(); g.ellipse(128, 118, 72, 52, 0, PI, 2 * PI); g.fill(); g.fillRect(56, 108, 144, 16);
  g.beginPath(); g.arc(104, 152, 7, 0, 2 * PI); g.arc(152, 152, 7, 0, 2 * PI); g.fill();
  g.fillRect(90, 132, 26, 5); g.fillRect(140, 132, 26, 5);
  g.lineWidth = 4; g.strokeStyle = '#1d1612'; g.beginPath(); g.arc(128, 178, 16, .2 * PI, .8 * PI); g.stroke();
  g.fillStyle = 'rgba(160,120,60,.28)'; g.fillRect(0, 0, 256, 320);   // old photo tint
  const vg = g.createRadialGradient(128, 160, 90, 128, 160, 200); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(40,25,10,.55)'); g.fillStyle = vg; g.fillRect(0, 0, 256, 320);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
const PH = [0, 1.75, -3.86];
function bicycle(col = 0xc0303a) {
  const g = new T.Group(), m = K.mat(0x1a1a1e), fm = K.mat(col);
  for (const x of [-.42, .42]) { const w = K.mesh(new T.TorusGeometry(.22, .03, 6, 18), m, x, .25, 0); g.add(w); g.add(K.mesh(new T.CylinderGeometry(.015, .015, .44, 4), K.mat(0xaaaaaa), x, .25, 0)); }
  const bar = (x1, y1, x2, y2) => { const l = Math.hypot(x2 - x1, y2 - y1), b = K.mesh(new T.CylinderGeometry(.022, .022, l, 6), fm, (x1 + x2) / 2, (y1 + y2) / 2, 0); b.rotation.z = Math.atan2(x1 - x2, y2 - y1); g.add(b); };
  bar(-.42, .25, -.05, .3); bar(-.05, .3, .3, .55); bar(-.42, .25, -.12, .55); bar(-.12, .55, .3, .55); bar(.3, .55, .42, .25); bar(-.05, .3, -.12, .55);
  g.add(box(.18, .05, .08, 0x1a1a1e, -.14, .6, 0)); g.add(box(.04, .04, .36, 0x1a1a1e, .32, .7, 0)); bar(.3, .55, .32, .7);
  return g;
}
function cake() {
  const g = new T.Group(); g.add(cyl(.26, .26, .03, 0xe8e0d0, 0, .015, 0, 18));
  g.add(cyl(.2, .2, .18, 0xd8c8a8, 0, .12, 0, 18)); g.add(cyl(.205, .205, .035, 0xb89a8a, 0, .2, 0, 18));
  for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI; g.add(cyl(.008, .008, .09, [0x6a8ab0, 0xb07a8a, 0x8ab07a][i % 3], Math.cos(a) * .12, .26, Math.sin(a) * .12, 4)); }
  g.add(box(.24, .005, .2, 0x9a9a9a, .05, .225, 0, { transparent: true, opacity: .25 }));   // dust
  return g;
}
function adamRoom() {
  const scene = darkInterior({ wall: 0x4a4a5a, floor: 0x3a3028, dim: .25 });
  // photo + nameplate
  scene.add(box(.66, .8, .05, 0x5a3a22, PH[0], PH[1], PH[2]));
  scene.add(K.mesh(new T.PlaneGeometry(.52, .65), new T.MeshStandardMaterial({ map: photoTex(), roughness: .8 }), PH[0], PH[1], PH[2] + .03));
  const nc = document.createElement('canvas'); nc.width = 512; nc.height = 256; const ng = nc.getContext('2d');
  ng.fillStyle = '#e8dcc0'; ng.fillRect(0, 0, 512, 256); ng.strokeStyle = '#5a3a22'; ng.lineWidth = 10; ng.strokeRect(5, 5, 502, 246);
  ng.fillStyle = '#2a1d14'; ng.textAlign = 'center'; ng.textBaseline = 'middle'; ng.font = '900 104px Inter, Arial, sans-serif'; ng.fillText('ADAM', 256, 90);
  ng.font = '800 54px Inter, Arial, sans-serif'; ng.fillText('LAHIR 12 MAC', 256, 190);
  const ntx = new T.CanvasTexture(nc); ntx.colorSpace = T.SRGBColorSpace;
  const np = new T.Mesh(new T.PlaneGeometry(.5, .25), new T.MeshBasicMaterial({ map: ntx })); np.position.set(PH[0], PH[1] - .6, PH[2] + .03); scene.add(np);
  // uniform on a stand, school bag
  scene.add(cyl(.025, .025, 1.7, 0x3a2a1e, -2.0, .85, -3.3, 6)); scene.add(cyl(.2, .22, .04, 0x3a2a1e, -2.0, .02, -3.3, 10)); scene.add(box(.6, .03, .03, 0x3a2a1e, -2.0, 1.62, -3.3));
  scene.add(box(.5, .55, .06, 0xf4f2ea, -2.0, 1.3, -3.25)); scene.add(box(.16, .4, .05, 0xf4f2ea, -2.3, 1.38, -3.25)); scene.add(box(.16, .4, .05, 0xf4f2ea, -1.7, 1.38, -3.25));
  scene.add(box(.08, .2, .02, 0x2a5a3a, -2.0, 1.4, -3.21)); scene.add(box(.45, .4, .06, 0x2a4a3a, -2.0, .8, -3.25));
  scene.add(box(.4, .45, .2, 0x2f5fb0, -1.4, .23, -3.6)); scene.add(box(.3, .12, .02, 0x24488a, -1.4, .3, -3.49));
  // small bicycle, bed, toys
  const bk = bicycle(); bk.position.set(2.0, 0, -3.1); bk.rotation.y = -.35; scene.add(bk);
  const bd = K.bed(0x5a8ab0); bd.scale.set(.8, .8, .75); bd.position.set(-2.6, 0, -1.6); bd.rotation.y = PI / 2; scene.add(bd);
  scene.add(ball(.14, 0xd04a20, -1.3, .14, -1.0)); scene.add(box(.3, .14, .16, 0xe8c56a, .9, .07, -2.4)); scene.add(box(.14, .08, .14, 0x222222, .9, .18, -2.4));
  // table with the old birthday cake
  const tb = K.table({ w: .9, d: .6, h: .7, color: 0x5a3a24 }); tb.position.set(1.8, 0, -1.3); scene.add(tb);
  const ck = cake(); ck.position.set(1.8, .7, -1.3); scene.add(ck);
  scene.add(box(.3, .2, .01, 0xf2e6c8, 2.05, .71, -1.15)); // card
  // bunting on the wall
  for (let i = 0; i < 9; i++) { const f = K.mesh(new T.ConeGeometry(.09, .18, 3), K.mat([0xc0303a, 0xe8c56a, 0x3f6fb8][i % 3]), -2.2 + i * .55, 2.75 - Math.sin(i / 8 * PI) * .25, -3.85); f.rotation.z = PI; scene.add(f); }
  // ceiling bulb
  scene.add(cyl(.008, .008, 1.2, 0x111111, 0, 3.6, -1.6, 4)); const bulb = K.mesh(new T.SphereGeometry(.09, 12, 10), K.glow(0xfff0c0, 0), 0, 2.95, -1.6); scene.add(bulb);
  const bl = new T.PointLight(0xffe8b8, 0, 9, 1.4); bl.position.set(0, 2.85, -1.6); bl.castShadow = true; scene.add(bl);
  const hemi = new T.HemisphereLight(0xfff0d8, 0x5a4a3a, 0); scene.add(hemi);
  moonWindow(scene, 3.6, 1.9, -3.86, 1.0, .9);
  // doorway behind (camera side) with hallway glow
  scene.add(box(.15, 2.2, .2, 0x2a1d16, -.6, 1.1, 1.9)); scene.add(box(.15, 2.2, .2, 0x2a1d16, .6, 1.1, 1.9)); scene.add(box(1.35, .15, .2, 0x2a1d16, 0, 2.25, 1.9));
  scene.add(box(4, 3, .1, 0x3a3550, -2.65, 1.5, 1.95)); scene.add(box(4, 3, .1, 0x3a3550, 2.65, 1.5, 1.95));
  const hl = new T.PointLight(0xffb870, 0, 6); hl.position.set(0, 2, 3.2); scene.add(hl);
  const dust = sparkles(scene, 26, 12, 0xc8c8c8);
  const lightsOn = a => { bl.intensity = 22 * a; bulb.material.emissiveIntensity = 4 * a; hemi.intensity = .9 * a; };
  return Object.assign(scene, { lightsOn, hl, dust });
}
function exterior() {
  const scene = K.outdoor({ mood: 'night' });
  const h = new T.Group(); scene.add(h);
  h.add(box(7, 3, 5, 0xb8b0a0, 0, 1.5, 0)); h.add(box(4.6, 2.6, 4.2, 0xa8a090, -.8, 4.3, -.3));
  const r1 = K.mesh(new T.ConeGeometry(3.7, 1.5, 4), K.mat(0x5a2e22), -.8, 6.35, -.3); r1.rotation.y = PI / 4; r1.scale.set(1.25, 1, 1.15); h.add(r1);
  h.add(box(7.4, .2, 5.4, 0x5a2e22, 0, 3.1, 0));
  h.add(box(1, 2, .1, 0x3a2418, 0, 1, 2.52));
  for (const x of [-2.3, 2.3]) h.add(box(1.2, 1, .1, 0x1a2238, x, 1.7, 2.52, { emissive: 0x101830, emissiveIntensity: .5 }));
  const up = box(1.3, 1.1, .1, 0xffd9a0, -.8, 4.4, 1.82, { emissive: 0xffa848, emissiveIntensity: 1.6 }); h.add(up);
  h.add(box(.06, 1.1, .12, 0x2a1d16, -.8, 4.4, 1.84)); h.add(box(1.3, .06, .12, 0x2a1d16, -.8, 4.4, 1.84));
  const wl = new T.PointLight(0xffa040, 14, 8); wl.position.set(-.8, 4.4, 2.8); scene.add(wl);
  for (let i = 0; i < 12; i++) scene.add(box(.08, .9, .08, 0xd8d0c0, -5.5 + i, .45, 4.2)); scene.add(box(12, .07, .06, 0xd8d0c0, 0, .8, 4.2));
  scene.add(K.tree(-6, -1, 1.3, 3)); scene.add(K.tree(5.8, -.5, 1.1, 5)); scene.add(K.tree(8, -6, 1.5, 7));
  scene.add(K.mesh(new T.SphereGeometry(1.2, 20, 14), K.glow(0xf4f0d8, 1.6), -9, 15, -30));
  const r = rng(4), sp = []; for (let i = 0; i < 300; i++) sp.push((r() - .5) * 120, 12 + r() * 40, -40 - r() * 20);
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); scene.add(new T.Points(sg, new T.PointsMaterial({ color: 0xdfe6ff, size: .25 })));
  scene.add(K.road({ width: 6, length: 120, z: 7.5, x: -60, along: 'x' }));
  return scene;
}
function kidBedroom() {
  const scene = darkInterior({ wall: 0x34405e, floor: 0x2a2a3a });
  const b = K.bed(0x3f6fb8); b.position.set(-.6, 0, -2.6); scene.add(b);
  scene.add(box(.6, .6, .45, 0x4a3020, .65, .3, -3.5));
  const clock = K.sign('3:00', .5, .2, { bg: '#0a0a0a', color: '#ff3b30', font: '800 90px "DejaVu Sans Mono", monospace' }); clock.position.set(.65, .68, -3.4); clock.rotation.x = -.15; scene.add(clock);
  scene.add(box(.4, .16, .2, 0x0a0a0a, .65, .67, -3.45));
  const cl = new T.PointLight(0xff4a3a, 1.2, 1.6); cl.position.set(.65, .8, -3.1); scene.add(cl);
  moonWindow(scene, 2.2, 1.9, -3.86, 1.2, 1.0);
  scene.add(box(.7, .5, .03, 0xf2e6c8, -2.2, 2.0, -3.88)); scene.add(box(.6, .4, .035, 0x3f6fb8, -2.2, 2.0, -3.87));
  return scene;
}
function lieIn(p, x, z) { p.rotation.set(-PI / 2, 0, 0); p.position.set(x, .62, z); p.baseY = .62; return p; }


// ================= Episod 2 builders =================
function babiesTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d');
  g.fillStyle = '#d8c9a8'; g.fillRect(0, 0, 512, 384);
  g.fillStyle = '#8a5a32'; g.fillRect(40, 300, 432, 22); g.fillRect(40, 120, 432, 14);          // cradle rails
  for (let x = 48; x < 470; x += 34) g.fillRect(x, 120, 10, 200);
  g.fillStyle = '#efe6d2'; g.fillRect(52, 230, 408, 72);                                           // mattress
  const baby = cx => {
    g.fillStyle = '#8fb4d8'; g.beginPath(); g.ellipse(cx, 262, 70, 44, 0, 0, 2 * PI); g.fill();     // same blue clothes
    g.fillStyle = '#d9a07a'; g.beginPath(); g.arc(cx, 200, 48, 0, 2 * PI); g.fill();                 // same face
    g.fillStyle = '#3a2a20'; g.beginPath(); g.arc(cx, 164, 18, PI, 2 * PI); g.fill();
    g.strokeStyle = '#2a1d14'; g.lineWidth = 4; g.beginPath(); g.arc(cx - 16, 200, 7, 0, PI); g.stroke(); g.beginPath(); g.arc(cx + 16, 200, 7, 0, PI); g.stroke();
    g.beginPath(); g.arc(cx, 220, 7, .1 * PI, .9 * PI); g.stroke();
  };
  baby(170); baby(342);
  g.fillStyle = 'rgba(150,105,50,.3)'; g.fillRect(0, 0, 512, 384);
  const vg = g.createRadialGradient(256, 192, 120, 256, 192, 300); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(50,30,10,.6)'); g.fillStyle = vg; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = '#f4efe2'; g.lineWidth = 18; g.strokeRect(9, 9, 494, 366);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
const BABTEX = babiesTex();
function photoCard(w = .3) { const m = new T.Mesh(new T.PlaneGeometry(w, w * .75), new T.MeshStandardMaterial({ map: BABTEX, roughness: .7, side: T.DoubleSide })); m.castShadow = true; return m; }
function phoneTex(stage = 1) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, 512); bg.addColorStop(0, '#1c2a4a'); bg.addColorStop(1, '#0a0f1e'); g.fillStyle = bg; g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 64px Inter, Arial'; g.fillText('3:12', 128, 120); g.font = '500 18px Inter, Arial'; g.fillText('Isnin, 12 Disember', 128, 150);
  if (stage) {
    g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.roundRect(16, 210, 224, 120, 18); g.fill();
    g.fillStyle = '#2fb84a'; g.beginPath(); g.roundRect(30, 224, 30, 30, 8); g.fill();
    g.fillStyle = '#111'; g.textAlign = 'left'; g.font = '800 17px Inter, Arial'; g.fillText('+60 1X-XXX XXXX', 70, 245);
    g.font = '500 15px Inter, Arial'; g.fillStyle = '#555'; g.fillText('Nombor tidak dikenali', 70, 266);
    g.fillStyle = '#111'; g.font = '700 20px Inter, Arial'; g.fillText('1 mesej baru', 30, 305);
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
function phoneMesh() {
  const g = new T.Group(); g.add(box(.09, .18, .012, 0x111114, 0, 0, 0));
  const scr = new T.Mesh(new T.PlaneGeometry(.082, .164), new T.MeshBasicMaterial({ map: phoneTex(1) })); scr.position.z = .0065; g.add(scr); g.scr = scr; return g;
}
/** Episode 2 room: Adam's room, lights on, drawer cabinet beside the small bed */
function room2({ lights = .8, open = true } = {}) {
  const scene = adamRoom(); scene.lightsOn(lights);
  if (open) scene.children.filter(o => o.isMesh && o.position.z > 1.85 && o.position.z < 2.0).forEach(o => scene.remove(o));
  scene.children.filter(o => o.isMesh && o.geometry.type === 'IcosahedronGeometry' && Math.abs(o.position.x + 1.3) < .01).forEach(o => o.position.set(-.4, .14, -2.9));   // move ball
  const cab = new T.Group(); cab.position.set(-1.45, 0, -1.3); scene.add(cab);
  cab.add(box(.55, .55, .45, 0x6a4428, 0, .275, 0)); const dr = new T.Group(); cab.add(dr);
  dr.add(box(.48, .18, .04, 0x7a5232, 0, .42, .23)); dr.add(K.mesh(new T.SphereGeometry(.025, 8, 6), K.mat(0xd8b04a), 0, .42, .26)); dr.add(box(.44, .14, .4, 0x5a3820, 0, .42, .03));
  scene.add(K.mug(-1.3, .55, -1.35));
  return Object.assign(scene, { drawer: dr });
}
const AB = [-2.3, -.95], AD = [-2.95, -.95];   // seat spots on the bed (Abah, Adik)
function seatOn(p, [x, z], ry = 0) { p.position.set(x, 0, z); p.rotation.y = ry; p.baseY = -.02; return p; }
function sitPose(p, t) { K.idle(p, t); p.position.y = p.baseY; K.sit(p); if (p.lap) { p.sarong.visible = false; p.lap.visible = true; } }
function skinOf(p) { const sk = p.parts.head.children[0]; sk.material = sk.material.clone(); return sk.material; }
function nursery() {
  const scene = darkInterior({ wall: 0x9a9488, floor: 0x7a7468, dim: .4 });
  scene.add(new T.HemisphereLight(0xfff4e0, 0x8a8070, .45));
  const cot = (x, baby) => { const g = new T.Group(); g.position.set(x, 0, -2.2);
    for (const [sx, sz] of [[-.3, -.2], [.3, -.2], [-.3, .2], [.3, .2]]) g.add(cyl(.02, .02, .7, 0xd8d8d8, sx, .35, sz, 6));
    g.add(box(.66, .3, .46, 0x8fb8d8, 0, .85, 0, { transparent: true, opacity: .35 })); g.add(box(.62, .04, .42, 0xf4f4f0, 0, .72, 0));
    let b = null; if (baby) { b = new T.Group(); b.add(K.mesh(new T.SphereGeometry(.09, 12, 10), K.mat(0xd9a07a, { flatShading: false }), 0, .82, -.1)); b.add(box(.18, .1, .24, 0x8fb4d8, 0, .79, .08)); g.add(b); }
    g.add(box(.22, .1, .03, 0xf2c8d8, 0, .98, .25)); scene.add(g); g.baby = b; return g; };
  const c1 = cot(-.45, true), c2 = cot(.45, true);
  scene.add(box(1.6, .9, .06, 0x9fc0d8, 0, 2.0, -3.86, { emissive: 0x4a6a8a, emissiveIntensity: .4 }));
  const sg = K.sign('BILIK BAYI', .9, .2, { bg: '#ffffff', color: '#2f6fb8' }); sg.position.set(-1.6, 2.6, -3.85); scene.add(sg);
  const fl = new T.PointLight(0xfff0d8, 5, 6); fl.position.set(0, 2.8, -1); scene.add(fl);
  return Object.assign(scene, { c1, c2, fl });
}


// ================= Episod 3 builders =================
/** Abah with three neat lower-body modes: 'stand' (sarong tube + legs), 'sit' (on a bed edge: sarong drapes to the floor),
 *  'sila' (cross-legged on the floor). Legs are hidden when sitting, so nothing pokes through the cloth. */
function fixKopiah(p) { p.parts.head.children.filter(o => o.geometry && o.geometry.type === 'CylinderGeometry' && o.geometry.parameters.radiusTop === .215).forEach(o => { o.position.y = .49; o.scale.y = 1.25; }); return p; }
/** clothing trims: collar, button placket, cuffs (attached to the right parts so they move with the body) */
function trim(p, { collar = 0xffffff, mandarin = false, placket = null, buttons = null, cuff = null, hem = null } = {}) {
  if (mandarin) p.add(K.mesh(new T.CylinderGeometry(.118, .128, .07, 18, 1, true), K.mat(collar, { side: T.DoubleSide }), 0, 1.455, 0));
  else for (const s of [-1, 1]) { const c = box(.15, .045, .022, collar, s * .066, 1.405, .159); c.rotation.z = s * -.45; p.add(c); }
  if (placket) p.add(box(.05, .52, .01, placket, 0, 1.15, .152));
  if (buttons) for (let i = 0; i < 4; i++) p.add(K.mesh(new T.SphereGeometry(.013, 8, 6), K.mat(buttons, { flatShading: false }), 0, 1.35 - i * .12, .16));
  if (cuff) for (const a of [p.parts.armL, p.parts.armR]) a.add(cyl(.082, .08, .05, cuff, 0, -.555, 0, 12));
  if (hem) for (const l of [p.parts.legL, p.parts.legR]) l.add(cyl(.096, .096, .05, hem, 0, -.72, 0, 12));
  for (const a of [p.parts.armL, p.parts.armR]) { const h = a.children[1]; h.geometry = new T.SphereGeometry(.082, 18, 12); h.material = K.mat(h.material.color.getHex(), { flatShading: false }); h.scale.set(1, 1.08, .92); }
  return p;
}
/** neat standing kain pelikat: tapered tube, rolled waistband with a tuck knot, front fold, dark hem */
function sarongStand(p) {
  const sr = p.sarong, m = sr.children[0].material; sr.clear();
  sr.add(K.mesh(new T.CylinderGeometry(.318, .366, .78, 22, 1, true), m, 0, -.4, 0));
  const band = K.mesh(new T.TorusGeometry(.32, .042, 8, 26), m, 0, -.03, 0); band.rotation.x = PI / 2; sr.add(band);
  const knot = K.mesh(new T.BoxGeometry(.13, .1, .05), m, .07, -.06, .338); knot.rotation.z = .25; sr.add(knot);
  const fold = K.mesh(new T.BoxGeometry(.075, .7, .022), m, .13, -.43, .316); fold.rotation.x = -.065; sr.add(fold);
  const hem = K.mesh(new T.TorusGeometry(.364, .013, 6, 30), K.mat(0x4a121c), 0, -.785, 0); hem.rotation.x = PI / 2; sr.add(hem);
}
function abahN() {
  const p = fixKopiah(browsOn(pakcik())), H = .82;
  p.children.filter(o => o.isMesh && o.geometry.type === 'BoxGeometry' && ((o.geometry.parameters.width === .5 && Math.abs(o.position.y - .74) < .01) || o.geometry.parameters.width === .07)).forEach(o => o.visible = false);
  trim(p, { collar: 0x24786a, mandarin: true, buttons: 0xe8c56a, cuff: 0x24786a });
  const m = p.sarong.children[0].material; sarongStand(p);
  const SK = K.mat(0xc98d64, { flatShading: false });
  // seated on a bed edge: rounded hips, two thighs joined by cloth, kain falling from the knees to just above the floor
  const sit = new T.Group(); p.add(sit);
  const roll = (r, l, y, z) => { const c = K.mesh(new T.CylinderGeometry(r, r, l, 22), m, 0, y, z); c.rotation.z = PI / 2; sit.add(c); return c; };
  roll(.15, .56, H + .02, -.06);                                         // seat, rounded at the back
  sit.add(K.mesh(new T.BoxGeometry(.56, .27, .52), m, 0, H + .035, .2)); // lap
  roll(.135, .55, H + .035, .46);                                        // knees, rounded at the front
  const fall = K.mesh(new T.CylinderGeometry(.28, .3, .56, 20, 1, true), m, 0, .56, .49); fall.scale.z = .55; sit.add(fall);
  const fh = K.mesh(new T.TorusGeometry(.29, .012, 6, 28), K.mat(0x4a121c), 0, .285, .49); fh.rotation.x = PI / 2; fh.scale.y = .55; sit.add(fh);
  for (const x of [-.11, .11]) { const f = K.mesh(new T.CapsuleGeometry(.045, .12, 4, 10), SK, x, .285, .6); f.rotation.x = PI / 2; sit.add(f); }
  // cross-legged on the floor: soft rounded lap with knees, waist wrap, feet tucked on top
  const sila = new T.Group(); p.add(sila);
  const lap = K.mesh(new T.SphereGeometry(.5, 24, 14), m, 0, .6, .14); lap.scale.set(1, .3, .8); sila.add(lap);
  for (const s of [-1, 1]) { const sh = K.mesh(new T.CylinderGeometry(.12, .12, .78, 20), m, 0, .62 + (s > 0 ? .03 : 0), .26); sh.rotation.set(0, s * .38, PI / 2); sila.add(sh); }   // crossed shins
  sila.add(K.mesh(new T.CylinderGeometry(.31, .4, .3, 20), m, 0, .8, 0));
  const wb = K.mesh(new T.TorusGeometry(.315, .04, 8, 26), m, 0, .93, 0); wb.rotation.x = PI / 2; sila.add(wb);
  for (const s of [-1, 1]) { const f = K.mesh(new T.CapsuleGeometry(.045, .12, 4, 10), SK, s * .14, .675, .5); f.rotation.set(PI / 2, 0, s * 1.1); sila.add(f); }
  p.mode = mode => { p.sarong.visible = p.parts.legL.visible = p.parts.legR.visible = mode === 'stand'; sit.visible = mode === 'sit'; sila.visible = mode === 'sila';
    p.baseY = mode === 'sit' ? -.24 : mode === 'sila' ? -.55 : 0; };
  p.mode('stand'); return p;
}
function abahSit(p, t) { p.mode('sit'); K.idle(p, t); p.position.y = p.baseY; p.parts.armL.rotation.x = p.parts.armR.rotation.x = -1.0; p.parts.armL.rotation.z = .1; p.parts.armR.rotation.z = -.1; }
function abahSila(p, t, raise = 1) { p.mode('sila'); P.reset(p); p.position.y = p.baseY + Math.sin(t * 1.6) * .004;
  const r = smooth(raise); p.parts.armL.rotation.x = p.parts.armR.rotation.x = lerp(-.55, -1.25, r); p.parts.armL.rotation.z = lerp(.15, .32, r); p.parts.armR.rotation.z = -lerp(.15, .32, r); }
const adam = () => trim(lad(0x8a2a3a, 0x5a5040, .82), { collar: 0x6a1a28, placket: 0x7a2232, buttons: 0xf2e6d0, cuff: 0x6a1a28 });
/** prayer mat with a mihrab arch */
function sejadah() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 448; const g = c.getContext('2d');
  g.fillStyle = '#7a1f2b'; g.fillRect(0, 0, 256, 448); g.strokeStyle = '#d8b04a'; g.lineWidth = 10; g.strokeRect(12, 12, 232, 424);
  g.lineWidth = 4; g.strokeRect(26, 26, 204, 396);
  g.fillStyle = '#5a1420'; g.beginPath(); g.moveTo(52, 400); g.lineTo(52, 150); g.quadraticCurveTo(128, 40, 204, 150); g.lineTo(204, 400); g.closePath(); g.fill();
  g.strokeStyle = '#d8b04a'; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#d8b04a'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(68 + i * 24, 360, 5, 0, 2 * PI); g.fill(); }
  g.beginPath(); g.arc(128, 120, 10, 0, 2 * PI); g.fill();
  for (let i = 0; i < 9; i++) { g.fillRect(28 + i * 25, 432, 3, 16); g.fillRect(28 + i * 25, 0, 3, 16); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(new T.PlaneGeometry(.72, 1.26), new T.MeshStandardMaterial({ map: t, roughness: .95 })); m.rotation.x = -PI / 2; m.receiveShadow = true; return m;
}
function rehal() {   // wooden Quran stand with an open Quran
  const g = new T.Group(), w = 0x7a4a26;
  const a = box(.3, .02, .26, w, 0, .12, -.06); a.rotation.x = -.7; g.add(a); const b = box(.3, .02, .26, w, 0, .12, .06); b.rotation.x = .7; g.add(b);
  const q1 = box(.13, .015, .2, 0xf4efe2, -.068, .19, .0); q1.rotation.set(-.55, 0, .25); g.add(q1); const q2 = box(.13, .015, .2, 0xf4efe2, .068, .19, .0); q2.rotation.set(-.55, 0, -.25); g.add(q2);
  const cv = box(.29, .01, .21, 0x1f5a3a, 0, .175, .02); cv.rotation.x = -.55; g.add(cv);
  return g;
}
function bookshelf() {
  const g = new T.Group(), w = 0x6a4428; g.add(box(.72, 1.2, .3, w, 0, .6, 0));
  const r = rng(21), cols = [0xc0303a, 0x2f6fb8, 0xe8c56a, 0x4f9a3a, 0x8a5ab0, 0xf08a3a, 0x2a9a9a];
  for (let s = 0; s < 3; s++) { g.add(box(.66, .02, .27, 0x4a2e1a, 0, .14 + s * .38, .02)); let x = -.3;
    while (x < .28) { const bw = .04 + r() * .03, bh = .2 + r() * .1; g.add(box(bw, bh, .2, cols[Math.floor(r() * cols.length)], x + bw / 2, .15 + s * .38 + bh / 2, .03)); x += bw + .006; } }
  const bear = new T.Group(); bear.add(ball(.09, 0xb07a4a, 0, .09, 0, 1)); bear.add(ball(.07, 0xb07a4a, 0, .22, .01, 1)); bear.add(ball(.03, 0xb07a4a, -.05, .28, 0, 1)); bear.add(ball(.03, 0xb07a4a, .05, .28, 0, 1));
  bear.position.set(-.18, 1.2, .02); g.add(bear); g.add(K.mesh(new T.SphereGeometry(.1, 14, 10), K.mat(0x3f8fd0), .18, 1.33, 0)); g.add(cyl(.02, .06, .04, 0x4a2e1a, .18, 1.22, 0, 8));   // globe
  return g;
}
function calendarTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 320; const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  t.draw = (year, flip = 0) => { g.fillStyle = '#f4f0e6'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#c0303a'; g.fillRect(0, 0, 256, 70);
    g.fillStyle = '#fff'; g.font = '900 52px Inter, Arial'; g.textAlign = 'center'; g.fillText(String(year), 128, 54);
    g.fillStyle = '#333'; g.font = '700 22px Inter, Arial'; for (let i = 0; i < 30; i++) g.fillText(String(i + 1), 34 + (i % 7) * 32, 110 + Math.floor(i / 7) * 42);
    if (flip) { g.fillStyle = `rgba(0,0,0,${.25 * flip})`; g.fillRect(0, 0, 256, 320); } t.needsUpdate = true; };
  t.draw(2011); return t;
}
/** Adam's room, furnished for episode 3: shelf, rug, curtains, clock, plant, sejadah + rehal, door leaf, calendar */
function room3({ lights = .55, mat = true, open = false } = {}) {
  const scene = adamRoom(); scene.lightsOn(lights);
  if (open) scene.children.filter(o => o.isMesh && o.position.z > 1.85 && o.position.z < 2.0).forEach(o => scene.remove(o));
  scene.children.filter(o => o.isMesh && o.geometry.type === 'IcosahedronGeometry' && Math.abs(o.position.x + 1.3) < .01).forEach(o => o.position.set(2.7, .14, -2.0));
  const sh = bookshelf(); sh.position.set(1.0, 0, -3.62); scene.add(sh);
  const rug = K.mesh(new T.CylinderGeometry(1.15, 1.15, .008, 32), K.mat(0xd8c49a), 0, .004, -1.7); rug.scale.z = .8; rug.receiveShadow = true; scene.add(rug);
  const rug2 = K.mesh(new T.CylinderGeometry(.98, .98, .006, 32), K.mat(0x4f7396), 0, .007, -1.7); rug2.scale.z = .8; rug2.receiveShadow = true; scene.add(rug2);
  for (const x of [2.95, 4.25]) scene.add(box(.35, 1.5, .05, 0x8a3a3a, x, 1.85, -3.8));
  scene.add(box(1.8, .1, .08, 0x4a2e1a, 3.6, 2.62, -3.8));
  const clk = new T.Group(); clk.add(K.mesh(new T.CylinderGeometry(.2, .2, .04, 24), K.mat(0xf4f4f0))); clk.children[0].rotation.x = PI / 2;
  clk.add(box(.018, .12, .02, 0x111111, 0, .05, .03)); const mh = box(.012, .16, .02, 0x111111, .05, -.02, .035); mh.rotation.z = 2.4; clk.add(mh); clk.position.set(-1.0, 2.15, -3.85); scene.add(clk);
  const pot = new T.Group(); pot.add(cyl(.16, .12, .3, 0xb0603a, 0, .15, 0, 12)); for (let i = 0; i < 6; i++) { const lf = K.mesh(new T.SphereGeometry(.13, 8, 6), K.mat(0x4f9a3a), Math.cos(i) * .1, .45 + (i % 3) * .1, Math.sin(i) * .1); lf.scale.y = 1.4; pot.add(lf); }
  pot.position.set(2.85, 0, -3.3); scene.add(pot);
  const cal = calendarTex(); const cm = new T.Mesh(new T.PlaneGeometry(.34, .42), new T.MeshStandardMaterial({ map: cal, roughness: .9 })); cm.position.set(1.0, 1.85, -3.84); scene.add(cm);
  scene.add(box(.08, .02, .02, 0x333333, 1.0, 2.07, -3.84));
  // door leaf in the front doorway, opened into the room
  const door = new T.Group(); door.position.set(-.55, 0, 1.86); door.rotation.y = 1.95; scene.add(door);
  door.add(box(1.05, 2.05, .06, 0x6a3f26, .52, 1.03, 0)); door.add(K.mesh(new T.SphereGeometry(.04, 10, 8), K.mat(0xd8b04a), .95, 1.0, .05));
  const sj = sejadah(); sj.position.set(0, .014, -1.9); scene.add(sj); sj.visible = mat;
  const rh = rehal(); rh.position.set(0, .014, -2.7); scene.add(rh); rh.visible = mat;
  const lampT = new T.Group(); lampT.add(cyl(.12, .14, .04, 0x3a2a1e, 0, .02, 0, 10)); lampT.add(cyl(.02, .02, .35, 0x3a2a1e, 0, .2, 0, 6));
  lampT.add(K.mesh(new T.ConeGeometry(.16, .2, 12, 1, true), K.mat(0xf2e2c0, { side: T.DoubleSide, emissive: 0xffc070, emissiveIntensity: .8 }), 0, .42, 0)); lampT.position.set(-.85, 0, -3.3); scene.add(lampT);
  const ll = new T.PointLight(0xffc070, 4, 4); ll.position.set(-.85, .5, -3.1); scene.add(ll);
  door.visible = !open;
  return Object.assign(scene, { cal, sj, rh, door, clk, cm });
}
const MAT = [0, -1.75];   // where Abah sits on the sejadah, facing the back wall (-z)
/** chat screen with the stranger's message, typed out to n characters */
function chatTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; g.scale(2, 2);
  const L1 = 'Assalamualaikum pakcik.', L2 = 'Saya rasa… saya', L3 = 'anak pakcik.';
  let last = -1;
  t.draw = n => { if (n === last) return; last = n;
    g.fillStyle = '#e8e2d8'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#2f6f5a'; g.fillRect(0, 0, 256, 74);
    g.fillStyle = '#d8d8d8'; g.beginPath(); g.arc(34, 44, 18, 0, 2 * PI); g.fill(); g.fillStyle = '#8a8a8a'; g.beginPath(); g.arc(34, 39, 7, 0, 2 * PI); g.fill(); g.fillRect(24, 48, 20, 10);
    g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = '800 17px Inter, Arial'; g.fillText('+60 1X-XXX XXXX', 62, 40); g.font = '500 13px Inter, Arial'; g.fillText('dalam talian', 62, 60);
    const s1 = L1.slice(0, n), s2 = L2.slice(0, Math.max(0, n - L1.length)), s3 = L3.slice(0, Math.max(0, n - L1.length - L2.length));
    if (n > 0) { g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(12, 120, 232, s2 ? 132 : 56, 12); g.fill();
      g.fillStyle = '#111'; g.font = '600 17px Inter, Arial'; g.fillText(s1, 24, 154); if (s2) g.fillText(s2, 26, 192); if (s3) g.fillText(s3, 26, 228);
      g.fillStyle = '#888'; g.font = '500 12px Inter, Arial'; g.fillText('3:12 pg', 186, s2 ? 246 : 170); }
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(10, 460, 236, 40, 20); g.fill(); g.fillStyle = '#aaa'; g.font = '500 15px Inter, Arial'; g.fillText('Taip mesej', 26, 486);
    t.needsUpdate = true; };
  t.draw(0); return t;
}
/** hand-held phone in Abah's right hand (world position from the arm) */
function phoneIn(p, fn, look) { p.updateMatrixWorld(true); const v = new T.Vector3(0, -.66, .06); p.parts.armR.localToWorld(v); fn.position.copy(v); fn.lookAt(...look); }
/** wide canvas sign (K.sign clips long text) */
function wideSign(text, w, h, bg = '#1f5a3a', color = '#ffffff') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = '#f2e6c8'; g.lineWidth = 10; g.strokeRect(8, 8, c.width - 16, c.height - 16);
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${Math.round(c.height * .52)}px Inter, Arial, sans-serif`; g.fillText(text, 512, c.height * .54);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t }));
}
/** Abah dressed to go out: trousers, shoes, kopiah, misai */
function abahDay() {
  const p = browsOn(K.person({ shirt: 0x2f8f7f, pants: 0x34343c, skin: 0xc98d64, hair: 0xd8d8d8 }));
  p.parts.head.add(cyl(.215, .225, .15, 0x15151a, 0, .47, -.01, 14)); p.parts.head.add(box(.12, .03, .03, 0xd8d8d8, 0, .17, .235));
  trim(p, { collar: 0x24786a, mandarin: true, buttons: 0xe8c56a, cuff: 0x24786a }); return fixKopiah(p);
}
const adikDay = () => trim(lad(0x4a8ad0, 0x2a3350, .82), { collar: 0xffffff, cuff: 0x3a74b8 });
/** the orphanage on a bright morning: building, fence + open gate at z 3, playground, kids, road with Abah's car */
function orphanage() {
  const scene = K.outdoor({ skyTop: '#5f9de0', skyBottom: '#eef2ea', fog: 0xe2eaee, fogNear: 25, fogFar: 90, sunPos: [6, 12, 9], range: 14 });
  const bld = new T.Group(); bld.position.set(0, 0, -6); scene.add(bld);
  bld.add(box(13, 6, 5, 0xf2e6c8, 0, 3, 0)); bld.add(box(13.6, .3, 5.6, 0x8a4a2a, 0, 6.15, 0)); bld.add(box(13.1, .25, 5.1, 0xd8c8a8, 0, .12, 0));
  const rf = K.mesh(new T.CylinderGeometry(0, 4.4, 2.2, 4, 1).rotateY(PI / 4), K.mat(0xa0522d), 0, 7.4, 0); rf.scale.set(2.2, 1, .9); bld.add(rf);
  for (let fl = 0; fl < 2; fl++) for (let i = 0; i < 6; i++) { const x = -5.2 + i * 2.08; if (fl === 0 && (i === 2 || i === 3)) continue;
    bld.add(box(1.1, 1.0, .08, 0x9fc8e0, x, 1.9 + fl * 2.6, 2.52, { emissive: 0x3a5a7a, emissiveIntensity: .25 })); bld.add(box(1.25, .1, .14, 0xffffff, x, 1.35 + fl * 2.6, 2.56));
    bld.add(box(.05, 1.0, .1, 0xffffff, x, 1.9 + fl * 2.6, 2.56)); }
  bld.add(box(1.8, 2.3, .1, 0x6a4a2a, 0, 1.15, 2.53)); bld.add(box(3.2, .15, 1.6, 0xd8cdb8, 0, 2.6, 3.3)); bld.add(cyl(.08, .08, 2.6, 0xffffff, -1.4, 1.3, 3.95, 8)); bld.add(cyl(.08, .08, 2.6, 0xffffff, 1.4, 1.3, 3.95, 8));
  const sg = wideSign('RUMAH ANAK YATIM', 4.6, .75); sg.position.set(0, 3.25, 2.56); bld.add(sg);
  // fence + gate pillars at z = 3
  const FC = 0x2f5a4a;
  for (let x = -9; x <= 9.01; x += .5) { if (Math.abs(x) < 1.5) continue; scene.add(box(.06, 1.2, .06, FC, x, .6, 3)); }
  for (const s of [-1, 1]) for (const y of [1.1, .3]) scene.add(box(7.5, .07, .07, FC, s * 5.25, y, 3));
  for (const x of [-1.5, 1.5]) { scene.add(box(.4, 1.8, .4, 0xe8dcc0, x, .9, 3)); scene.add(box(.5, .12, .5, 0xb0603a, x, 1.86, 3)); }
  const gate = new T.Group(); gate.position.set(1.28, 0, 2.9); gate.rotation.y = -1.95; scene.add(gate);   // swung open into the yard
  for (let i = 0; i < 8; i++) gate.add(box(.04, 1.1, .04, FC, -.1 - i * .15, .65, 0)); gate.add(box(1.2, .06, .05, FC, -.6, 1.15, 0)); gate.add(box(1.2, .06, .05, FC, -.6, .15, 0));
  // courtyard
  scene.add(box(2.4, .02, 6.4, 0xd8cdb8, 0, .01, -.2));
  const sw = new T.Group(); sw.position.set(-4.8, 0, -.6); scene.add(sw);
  for (const sx of [-1.1, 1.1]) for (const sz of [-1, 1]) { const l = cyl(.05, .05, 2.3, 0xd04a3a, sx, 1.06, sz * .45, 6); l.rotation.x = sz * .4; sw.add(l); }
  const top = cyl(.05, .05, 2.3, 0xd04a3a, 0, 2.12, 0, 6); top.rotation.z = PI / 2; sw.add(top);
  sw.seats = [-.5, .5].map(x => { const s = new T.Group(); s.position.set(x, 2.1, 0); s.add(cyl(.01, .01, 1.6, 0x555555, -.22, -.8, 0, 4)); s.add(cyl(.01, .01, 1.6, 0x555555, .22, -.8, 0, 4)); s.add(box(.5, .04, .22, 0x2f6fb8, 0, -1.6, 0)); sw.add(s); return s; });
  const sl = new T.Group(); sl.position.set(4.8, 0, -1.2); scene.add(sl);
  sl.add(box(.9, 1.6, .9, 0xe8c56a, -.9, .8, 0)); const rp = box(2.2, .05, .7, 0x3fa7b8, .35, .96, 0); rp.rotation.z = -.62; sl.add(rp);
  for (let i = 0; i < 4; i++) sl.add(box(.05, .05, .6, 0xd04a3a, -1.5, .3 + i * .4, 0)); sl.add(box(.05, 1.6, .05, 0xd04a3a, -1.5, .8, -.3)); sl.add(box(.05, 1.6, .05, 0xd04a3a, -1.5, .8, .3));
  for (const [x, z, s, sd] of [[-7.6, -1.6, 1.4, 2], [7.7, -2.0, 1.5, 5], [-11, -4, 1.6, 4], [11, -3.5, 1.6, 6], [-13, 14, 1.5, 8], [9, 14.5, 1.4, 9], [-9.5, 1.6, 1.1, 11]]) scene.add(K.tree(x, z, s, sd));
  const FL = [0xe85a7a, 0xf2c84a, 0xf08a3a, 0xc85ad0];
  for (let i = 0; i < 8; i++) { const x = i % 2 ? 1.6 : -1.6, z = -2.2 + Math.floor(i / 2) * 1.0;
    scene.add(cyl(.18, .14, .25, 0xb0603a, x, .125, z, 10)); scene.add(K.mesh(new T.SphereGeometry(.2, 10, 8), K.mat(0x4f9a3a), x, .36, z)); scene.add(K.mesh(new T.SphereGeometry(.1, 8, 6), K.mat(FL[i % 4]), x, .52, z)); }
  const bench = new T.Group(); bench.position.set(-2.6, 0, 1.7); scene.add(bench); bench.add(box(1.4, .06, .4, 0x8a5a32, 0, .45, 0)); bench.add(box(1.4, .4, .05, 0x8a5a32, 0, .7, -.18));
  for (const sx of [-.6, .6]) bench.add(box(.06, .45, .36, 0x333333, sx, .22, 0));
  // pavement + road + parked car (flat, so nobody's feet sink into a kerb)
  scene.add(box(80, .02, 3.4, 0xc8c0b0, 0, .01, 4.8)); scene.add(box(80, .06, .15, 0xe8e2d6, 0, .03, 6.5));
  scene.add(box(80, .02, 5, 0x3d4046, 0, .012, 9.0)); for (let i = 0; i < 20; i++) scene.add(box(1.6, .02, .16, 0xf2ead6, -38 + i * 4, .025, 9.0));
  const car = K.car(0x8a8f98); car.position.set(-4.2, 0, 7.9); car.rotation.y = PI / 2; scene.add(car);
  // kids playing inside the yard (kept clear of the gate)
  const kids = [];
  sw.seats.forEach((s, i) => { const c = lad([0xf08a3a, 0x4a6fc2][i], 0x3d4a66, .62); P.reset(c); K.sit(c); c.parts.armL.rotation.x = c.parts.armR.rotation.x = -2.75;
    c.parts.armL.rotation.z = -.05; c.parts.armR.rotation.z = .05; c.position.set(0, -2.04, -.04); s.add(c); c.kind = 'swing'; c.seat = s; c.i = i; kids.push(c); });
  [[4.2, 1.0, 'run'], [2.6, -2.3, 'run'], [-2.9, -2.4, 'stand'], [-6.6, 1.4, 'run']].forEach(([x, z, k], i) => {
    const c = lad([0x4f9a6a, 0xd97a9a, 0xd9a441, 0x7a5fb0][i], 0x3d4a66, .62); c.position.set(x, 0, z); c.kind = k; c.o = [x, z]; c.i = i; scene.add(c); kids.push(c); });
  const bf = birds(scene, 3, 4, [0, 11, -16]); clouds(scene, 5, 7, { y: 16, spread: 60, z: -40 });
  scene.tick = t => { bf(t); kids.forEach(c => { const i = c.i;
    if (c.kind === 'swing') { c.seat.rotation.x = Math.sin(t * 2.1 + i * 1.7) * .45; laugh(c, t, i, .4); c.parts.head.rotation.x *= .5; }
    else if (c.kind === 'run') { const [x, z] = c.o, ang = t * .9 + i * 2; c.position.set(x + Math.cos(ang) * .8, 0, z + Math.sin(ang) * .5); c.rotation.y = Math.atan2(-Math.sin(ang) * .8, Math.cos(ang) * .5); P.reset(c); K.walk(c, t * 11 + i, .7); laugh(c, t, i, .5); }
    else { P.reset(c); K.idle(c, t + i); c.rotation.y = .5; c.parts.armR.rotation.x = -.4 - Math.abs(Math.sin(t * 3)) * .3; } }); };
  return Object.assign(scene, { gate, car });
}
/** baby bracelet: beads + a tag with ADAM */
function bracelet() {
  const g = new T.Group(), cols = [0xf2f2f2, 0x8fb4d8, 0xf2c8d8];
  for (let i = 0; i < 22; i++) { const a = i / 22 * 2 * PI; if (Math.abs(a - PI / 2) < .5) continue; g.add(K.mesh(new T.SphereGeometry(.028, 10, 8), K.mat(cols[i % 3], { flatShading: false }), Math.cos(a) * .16, Math.sin(a) * .16, 0)); }
  const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#f4ead0'; x.fillRect(0, 0, 256, 96);
  x.strokeStyle = '#b8a070'; x.lineWidth = 6; x.strokeRect(3, 3, 250, 90); x.fillStyle = '#2a1d14'; x.font = '900 64px Inter, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ADAM', 128, 52);
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
  const tag = new T.Mesh(new T.BoxGeometry(.24, .09, .02), [K.mat(0xe8dcc0), K.mat(0xe8dcc0), K.mat(0xe8dcc0), K.mat(0xe8dcc0), new T.MeshStandardMaterial({ map: tx, roughness: .6 }), K.mat(0xe8dcc0)]);
  tag.position.set(0, .16, .0); g.add(tag); return g;
}
/** Adik's bedroom, more lived-in: desk + chair, wardrobe, rug, shelf of toys */
function kidRoom3() {
  const scene = kidBedroom();
  const dk = K.table({ w: 1.0, d: .5, h: .75, color: 0x6a4428 }); dk.position.set(2.0, 0, -3.5); scene.add(dk);
  const ch = K.chair(0x3f6fb8); ch.position.set(2.0, 0, -2.85); ch.rotation.y = PI; scene.add(ch);
  scene.add(box(.3, .06, .22, 0xc0303a, 1.75, .78, -3.5)); scene.add(box(.28, .05, .2, 0xe8c56a, 1.76, .835, -3.5)); scene.add(K.mug(2.35, .75, -3.45));
  const wd = new T.Group(); wd.position.set(-3.1, 0, -3.55); scene.add(wd); wd.add(box(.9, 1.8, .55, 0x5a3c28, 0, .9, 0)); wd.add(box(.02, 1.7, .02, 0x2a1d14, 0, .9, .28));
  wd.add(K.mesh(new T.SphereGeometry(.03, 8, 6), K.mat(0xd8b04a), -.06, .95, .29)); wd.add(K.mesh(new T.SphereGeometry(.03, 8, 6), K.mat(0xd8b04a), .06, .95, .29));
  const rug = K.mesh(new T.CylinderGeometry(.9, .9, .008, 28), K.mat(0x8a5a8a), .9, .004, -1.0); rug.scale.z = .7; rug.receiveShadow = true; scene.add(rug);
  scene.add(ball(.13, 0xd04a20, 1.4, .13, -.7)); scene.add(box(.36, .1, .25, 0x2f2f33, -1.9, .05, -1.8)); scene.add(box(.3, .02, .2, 0x4a4a4e, -1.9, .11, -1.8));
  scene.add(box(1.0, .03, .22, 0x6a4428, 2.0, 1.55, -3.85)); scene.add(box(.18, .2, .14, 0x4f9a3a, 1.7, 1.67, -3.82)); scene.add(K.mesh(new T.SphereGeometry(.09, 10, 8), K.mat(0xf2c84a), 2.05, 1.66, -3.82));
  return scene;
}
/** a child's open hand holding the bracelet (close-up prop) */
function handProp() {
  const g = new T.Group(), sk = K.mat(0xc98d64, { flatShading: false });
  const palm = K.mesh(new T.SphereGeometry(.05, 18, 12), sk, 0, 0, 0); palm.scale.set(1, .32, 1.1); g.add(palm);
  for (let i = 0; i < 4; i++) { const L = .05 - Math.abs(i - 1.5) * .007, f = new T.Group(); f.position.set(-.033 + i * .022, .004, -.05); f.rotation.x = -.35; g.add(f);
    const c = K.mesh(new T.CapsuleGeometry(.0095, L, 4, 10), sk, 0, 0, -L / 2); c.rotation.x = PI / 2; f.add(c); }
  const tb = new T.Group(); tb.position.set(.045, .004, .0); tb.rotation.set(0, -.9, 0); g.add(tb);
  const tc = K.mesh(new T.CapsuleGeometry(.011, .035, 4, 10), sk, 0, 0, -.025); tc.rotation.x = PI / 2; tb.add(tc);
  const wr = K.mesh(new T.CylinderGeometry(.03, .034, .07, 14), sk, 0, -.004, .07); wr.rotation.x = PI / 2; g.add(wr);
  const br = bracelet(); br.scale.setScalar(.24); br.rotation.x = -PI / 2; br.position.set(0, .02, -.01); g.add(br); g.br = br;
  return g;
}
/** tears with a size option (smaller for close-ups) */
function tears(scene, head, n = 4, sz = .022) {
  const m = K.mat(0x8fd0ff, { flatShading: false, emissive: 0x3a7ab0, emissiveIntensity: .6, transparent: true, opacity: .85 }), list = [];
  for (let i = 0; i < n; i++) { const d = K.mesh(new T.SphereGeometry(sz, 10, 8), m); d.castShadow = false; d.scale.y = 1.3; scene.add(d); list.push(d); }
  const v = new T.Vector3();
  return (t, a = 1) => { head.updateMatrixWorld(true); list.forEach((d, i) => { const ph = (t * .7 + i / n) % 1, side = i % 2 ? 1 : -1;
    v.set(side * .085, .22 - ph * .2, .236 + ph * .02); head.localToWorld(v); d.position.copy(v); d.scale.setScalar(a > .05 && ph < .92 ? 1 : .001); }); };
}
/** the baby bracelet as it hangs from a hand: origin = the top of the ring (inside the fist), tag at the bottom */
function braceletHang() {
  const g = new T.Group(), r = .16, cols = [0xf6f6f2, 0x9cc0e0, 0xf4cfdc];
  g.add(K.mesh(new T.TorusGeometry(r, .007, 6, 40), K.mat(0xf2f2f2), 0, -r, 0));
  for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI; if (Math.abs(a - 1.5 * PI) < .42) continue;
    g.add(K.mesh(new T.SphereGeometry(.026, 12, 9), K.mat(cols[i % 3], { flatShading: false, roughness: .4 }), Math.cos(a) * r, -r + Math.sin(a) * r, 0)); }
  const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#f6eed8'; x.fillRect(0, 0, 256, 96);
  x.strokeStyle = '#c0a678'; x.lineWidth = 6; x.strokeRect(3, 3, 250, 90); x.fillStyle = '#2a1d14'; x.font = '900 64px Inter, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ADAM', 128, 52);
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const pm = K.mat(0xeee4cc, { flatShading: false });
  const tag = new T.Mesh(new T.BoxGeometry(.25, .095, .024), [pm, pm, pm, pm, new T.MeshStandardMaterial({ map: tx, roughness: .55 }), pm]); tag.position.set(0, -2 * r - .01, 0); g.add(tag);
  return g;
}
/** hang the bracelet from Adam's right fist, turned to face the camera, swaying a little */
function holdBr(p, br, cam, t, s = .5) {
  p.updateMatrixWorld(true); const v = new T.Vector3(0, -.62, 0); p.parts.armR.localToWorld(v);
  br.position.copy(v); br.scale.setScalar(s * p.scale.x);
  br.rotation.set(0, Math.atan2(cam.position.x - v.x, cam.position.z - v.z), Math.sin(t * 1.9) * .06);
}
const AB3 = [-2.3, -1.15];
function abahDoa(scene) { const ab = abahN(); ab.position.set(MAT[0], 0, MAT[1]); ab.rotation.y = PI; scene.add(ab); return ab; }
function sob(p, t, a = 1) { p.parts.head.rotation.x += Math.max(0, Math.sin(t * 4.2)) * .05 * a; }


// ================= Episod Akhir builders =================
function exteriorM(mood = 'night') {
  const scene = K.outdoor({ mood });
  const h = new T.Group(); scene.add(h);
  h.add(box(7, 3, 5, 0xb8b0a0, 0, 1.5, 0)); h.add(box(4.6, 2.6, 4.2, 0xa8a090, -.8, 4.3, -.3));
  const r1 = K.mesh(new T.ConeGeometry(3.7, 1.5, 4), K.mat(0x5a2e22), -.8, 6.35, -.3); r1.rotation.y = PI / 4; r1.scale.set(1.25, 1, 1.15); h.add(r1);
  h.add(box(7.4, .2, 5.4, 0x5a2e22, 0, 3.1, 0));
  h.add(box(1, 2, .1, 0x3a2418, 0, 1, 2.52));
  for (const x of [-2.3, 2.3]) h.add(box(1.2, 1, .1, 0x1a2238, x, 1.7, 2.52, { emissive: 0x101830, emissiveIntensity: .5 }));
  const up = box(1.3, 1.1, .1, 0xffd9a0, -.8, 4.4, 1.82, { emissive: 0xffa848, emissiveIntensity: 1.6 }); h.add(up);
  h.add(box(.06, 1.1, .12, 0x2a1d16, -.8, 4.4, 1.84)); h.add(box(1.3, .06, .12, 0x2a1d16, -.8, 4.4, 1.84));
  const wl = new T.PointLight(0xffa040, 14, 8); wl.position.set(-.8, 4.4, 2.8); scene.add(wl);
  for (let i = 0; i < 12; i++) scene.add(box(.08, .9, .08, 0xd8d0c0, -5.5 + i, .45, 4.2)); scene.add(box(12, .07, .06, 0xd8d0c0, 0, .8, 4.2));
  scene.add(K.tree(-6, -1, 1.3, 3)); scene.add(K.tree(5.8, -.5, 1.1, 5)); scene.add(K.tree(8, -6, 1.5, 7));
  if (mood === 'night') scene.add(K.mesh(new T.SphereGeometry(1.2, 20, 14), K.glow(0xf4f0d8, 1.6), -9, 15, -30));
  else scene.add(K.mesh(new T.SphereGeometry(2.2, 20, 14), K.glow(0xffb060, 2.4), 12, 6, -40));
  const r = rng(4), sp = []; for (let i = 0; i < 300; i++) sp.push((r() - .5) * 120, 12 + r() * 40, -40 - r() * 20);
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); if (mood === 'night') scene.add(new T.Points(sg, new T.PointsMaterial({ color: 0xdfe6ff, size: .25 })));
  scene.add(K.road({ width: 6, length: 120, z: 7.5, x: -60, along: 'x' }));
  return scene;
}
/** newspaper clipping with Abah's yearly ad */
const CLIPS = {};
function clipTex(year) {
  if (CLIPS[year]) return CLIPS[year];
  const c = document.createElement('canvas'); c.width = 512; c.height = 720; const g = c.getContext('2d'), age = clamp((2026 - year) / 15);
  const paper = `rgb(${236 - age * 12 | 0},${230 - age * 26 | 0},${214 - age * 52 | 0})`;
  g.fillStyle = paper; g.fillRect(0, 0, 512, 720);
  g.fillStyle = '#2a2a2a'; g.font = '700 24px "Noto Serif", Georgia, serif'; g.textAlign = 'left'; g.fillText('HARIAN', 24, 40); g.textAlign = 'right'; g.fillText('12 MAC ' + year, 488, 40);
  g.fillRect(24, 54, 464, 4);
  g.fillStyle = 'rgba(50,50,50,.32)'; for (let y = 74; y < 700; y += 15) { g.fillRect(24, y, 88 - (y % 45 === 14 ? 30 : 0), 6); g.fillRect(400, y, 88 - (y % 60 === 14 ? 26 : 0), 6); }
  g.fillStyle = `rgb(${250 - age * 10 | 0},${247 - age * 22 | 0},${238 - age * 45 | 0})`; g.fillRect(128, 72, 256, 626);
  g.strokeStyle = '#151515'; g.lineWidth = 6; g.strokeRect(128, 72, 256, 626);
  g.fillStyle = '#b8302a'; g.fillRect(140, 84, 232, 64); g.fillStyle = '#fff'; g.font = '900 48px Inter, Arial'; g.textAlign = 'center'; g.fillText('DICARI', 256, 133);
  g.fillStyle = '#cfc6b4'; g.fillRect(190, 164, 132, 132); g.fillStyle = '#d9a07a'; g.beginPath(); g.arc(256, 236, 42, 0, 2 * PI); g.fill();
  g.fillStyle = '#3a2a20'; g.beginPath(); g.arc(256, 210, 24, PI, 2 * PI); g.fill(); g.fillStyle = '#8fb4d8'; g.beginPath(); g.ellipse(256, 300, 52, 26, 0, PI, 2 * PI); g.fill();
  g.strokeStyle = '#2a1d14'; g.lineWidth = 3; g.beginPath(); g.arc(242, 236, 5, 0, PI); g.stroke(); g.beginPath(); g.arc(270, 236, 5, 0, PI); g.stroke(); g.beginPath(); g.arc(256, 252, 6, .1 * PI, .9 * PI); g.stroke();
  g.fillStyle = '#111'; g.font = '900 56px Inter, Arial'; g.fillText('ADAM', 256, 360);
  g.font = '600 23px Inter, Arial'; ['Anak lelaki, bayi', 'hilang di hospital', '12 Mac 2011.'].forEach((l, i) => g.fillText(l, 256, 404 + i * 32));
  ['Sesiapa yang tahu,', 'sila hubungi:'].forEach((l, i) => g.fillText(l, 256, 524 + i * 32));
  g.font = '900 31px Inter, Arial'; g.fillText('01X-XXX XXXX', 256, 640);
  if (age > 0) { g.fillStyle = `rgba(150,110,50,${.18 * age})`; g.beginPath(); g.ellipse(420, 600, 80, 60, .4, 0, 2 * PI); g.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; CLIPS[year] = t; return t;
}
function clipMesh(year, w = .16) { const m = new T.Mesh(new T.PlaneGeometry(w, w * 1.406), new T.MeshStandardMaterial({ map: clipTex(year), roughness: .95, side: T.DoubleSide })); m.castShadow = true; m.receiveShadow = true; return m; }
function envelope() {
  const g = new T.Group(); g.add(box(.3, .22, .014, 0xb89a6a, 0, 0, 0)); const fl = box(.3, .08, .016, 0xa88a5a, 0, .07, .002); g.add(fl);
  g.add(box(.12, .012, .016, 0x8a6a3a, -.05, -.06, .002)); return g;
}
/** school bag on a lad's back */
function bagOn(p, col = 0x2f5f9a) {
  p.add(box(.38, .44, .16, col, 0, 1.1, -.24)); p.add(box(.3, .16, .06, new T.Color(col).multiplyScalar(.8).getHex(), 0, .98, -.34));
  for (const x of [-.13, .13]) { p.add(box(.05, .5, .02, 0x22344f, x, 1.17, .16)); p.add(box(.05, .02, .34, 0x22344f, x, 1.435, -.01)); }
  return p;
}
/** a key hanging from a fist: origin = top of the key ring */
function keyHang() {
  const g = new T.Group(), m = K.mat(0xf2c84a, { flatShading: false, metalness: .8, roughness: .25, emissive: 0x6a4a00, emissiveIntensity: .4 });
  g.add(K.mesh(new T.TorusGeometry(.028, .005, 6, 20), m, 0, -.028, 0));
  g.add(K.mesh(new T.TorusGeometry(.024, .008, 8, 16), m, 0, -.078, 0)); g.add(K.mesh(new T.BoxGeometry(.012, .085, .007), m, 0, -.143, 0));
  g.add(K.mesh(new T.BoxGeometry(.024, .01, .007), m, .012, -.175, 0)); g.add(K.mesh(new T.BoxGeometry(.018, .01, .007), m, .009, -.155, 0));
  const tag = box(.05, .03, .006, 0xc0303a, -.03, -.05, 0); tag.rotation.z = .5; g.add(tag); return g;
}
function hangFrom(p, arm, obj, cam, t, s = 1) {
  p.updateMatrixWorld(true); const v = new T.Vector3(0, -.62, 0); arm.localToWorld(v);
  obj.position.copy(v); obj.scale.setScalar(s * p.scale.x); obj.rotation.set(0, Math.atan2(cam.position.x - v.x, cam.position.z - v.z), Math.sin(t * 1.9) * .05);
}
/** hug: Abah's arms around Adam's upper back, Adam's arms around Abah's sides. a = 0..1 */
function hugPose(ab, ad, a) {
  ab.parts.armL.rotation.x = ab.parts.armR.rotation.x = -1.25 * a; ab.parts.armL.rotation.z = .31 * a; ab.parts.armR.rotation.z = -.31 * a;
  ad.parts.armL.rotation.x = ad.parts.armR.rotation.x = -.62 * a; ad.parts.armL.rotation.z = -.36 * a; ad.parts.armR.rotation.z = .36 * a;
  ad.parts.head.rotation.x = .12 * a; ab.parts.head.rotation.x = .25 * a;
}
/** the writing arm (flashback): teal sleeve + hand + pen */
function writingArm() {
  const g = new T.Group(); const sl = cyl(.075, .07, .6, 0x2f8f7f, 0, 0, .3, 12); sl.rotation.x = PI / 2; g.add(sl);
  g.add(cyl(.082, .08, .05, 0x24786a, 0, 0, .02, 12)).children; g.children[g.children.length - 1].rotation.x = PI / 2;
  const h = K.mesh(new T.SphereGeometry(.08, 18, 12), K.mat(0xc98d64, { flatShading: false }), 0, 0, -.06); h.scale.set(1, .85, 1.1); g.add(h);
  const pen = cyl(.008, .008, .16, 0x1a2a6a, .03, -.03, -.12, 8); pen.rotation.set(.9, 0, -.3); g.add(pen); g.pen = pen; return g;
}
function formTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 360; const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const txt = ['Mencari anak lelaki bernama', 'Adam. Hilang di hospital,', '12 Mac. Sesiapa yang tahu,', 'hubungi 01X-XXX XXXX.'];
  let last = -1;
  t.draw = n => { if (n === last) return; last = n; g.fillStyle = '#f6f2e6'; g.fillRect(0, 0, 512, 360); g.fillStyle = '#2a2a2a'; g.font = '800 26px Inter, Arial'; g.textAlign = 'left'; g.fillText('BORANG IKLAN', 24, 40);
    g.fillStyle = '#9aa6b8'; for (let i = 0; i < 6; i++) g.fillRect(24, 90 + i * 48, 464, 2);
    g.fillStyle = '#1a2a6a'; g.font = 'italic 600 27px "Noto Serif", Georgia, serif'; let left = n;
    txt.forEach((l, i) => { if (left <= 0) return; g.fillText(l.slice(0, left), 28, 84 + i * 48); left -= l.length; });
    t.needsUpdate = true; };
  t.draw(0); return t;
}
/** newspaper page (young Adam reads it) */
function newsPage() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 360; const g = c.getContext('2d');
  g.fillStyle = '#ece6d6'; g.fillRect(0, 0, 512, 360); g.fillStyle = '#222'; g.font = '900 34px "Noto Serif", Georgia, serif'; g.textAlign = 'center'; g.fillText('HARIAN', 256, 40); g.fillRect(16, 52, 480, 3);
  g.fillStyle = 'rgba(40,40,40,.35)'; for (let y = 70; y < 345; y += 12) { g.fillRect(16, y, 140, 5); g.fillRect(176, y, 140, 5); }
  g.fillStyle = '#fbf8ef'; g.fillRect(340, 66, 156, 280); g.strokeStyle = '#111'; g.lineWidth = 4; g.strokeRect(340, 66, 156, 280); g.fillStyle = '#b8302a'; g.fillRect(348, 74, 140, 34);
  g.fillStyle = '#fff'; g.font = '900 26px Inter'; g.fillText('DICARI', 418, 100); g.fillStyle = '#d9a07a'; g.beginPath(); g.arc(418, 150, 26, 0, 2 * PI); g.fill(); g.fillStyle = '#111'; g.font = '900 30px Inter'; g.fillText('ADAM', 418, 214);
  g.fillStyle = 'rgba(40,40,40,.5)'; for (let y = 232; y < 330; y += 14) g.fillRect(356, y, 124, 5);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.Mesh(new T.PlaneGeometry(.5, .35), new T.MeshStandardMaterial({ map: t, roughness: .95, side: T.DoubleSide }));
}
/** orphanage dorm (flashback): bunk beds, window, lockers */
function dorm() {
  const scene = K.indoor({ wall: 0xe6dcc4, floor: 0x9a7a5a });
  for (const x of [-2.6, 2.6]) { const bk = new T.Group(); bk.position.set(x, 0, -2.6); scene.add(bk);
    for (const [sx, sz] of [[-.75, -.45], [.75, -.45], [-.75, .45], [.75, .45]]) bk.add(box(.07, 2.0, .07, 0x6a7a8a, sx, 1.0, sz));
    for (const y of [.45, 1.45]) { bk.add(box(1.6, .1, 1.0, 0x6a7a8a, 0, y, 0)); bk.add(box(1.5, .14, .92, 0xe8e2d4, 0, y + .12, 0)); bk.add(box(.4, .1, .6, 0xffffff, -.5, y + .24, 0)); } }
  for (let i = 0; i < 3; i++) scene.add(box(.5, 1.6, .45, 0x6a8ab0, -1.0 + i * .52, .8, -3.65));
  const sun = new T.SpotLight(0xfff0c8, 30, 12, .5, .6, 1); sun.position.set(2.6, 3.2, -2.5); sun.target.position.set(0, 0, 0); sun.castShadow = true; scene.add(sun, sun.target);
  return scene;
}

/** quiet desk at night (flashback + clipping grid): wooden table, desk lamp, mug, books */
function deskScene({ clear = false } = {}) {
  const scene = darkInterior({ wall: 0x5a4a3a, floor: 0x3a2a20, dim: .6 }); scene.background = new T.Color(0x1e1610); scene.fog = new T.Fog(0x1e1610, 6, 16);
  const tb = K.table({ w: 1.8, d: 1.1, h: .75, color: 0x6a4024 }); scene.add(tb);
  const lp = new T.Group(); lp.add(cyl(.11, .13, .04, 0x2a2a2e, 0, .02, 0, 12)); const st = cyl(.015, .015, .45, 0x2a2a2e, 0, .24, 0, 6); lp.add(st);
  const sh = K.mesh(new T.ConeGeometry(.15, .18, 14, 1, true), K.mat(0x2f5f4a, { side: T.DoubleSide }), .08, .47, .06); sh.rotation.set(.5, 0, -.4); lp.add(sh);
  lp.add(K.mesh(new T.SphereGeometry(.04, 10, 8), K.glow(0xffe0a0, 3), .09, .43, .08)); lp.position.set(clear ? .8 : .68, .75, clear ? -.47 : -.38); scene.add(lp);
  const pl = new T.PointLight(0xffc880, 9, 4, 1.4); pl.position.set(.6, 1.15, -.2); pl.castShadow = true; scene.add(pl);
  if (!clear) scene.add(K.mug(-.68, .75, -.32)); if (!clear) for (let i = 0; i < 3; i++) scene.add(box(.34 - i * .03, .05, .24, [0x7a2a2a, 0x2f4f7a, 0xc8a050][i], -.62, .775 + i * .05, .3));
  scene.add(box(1.4, 1.0, .06, 0x18243a, 0, 1.9, -3.86)); scene.add(box(.4, 1.2, .08, 0x7a3a2a, -.9, 1.9, -3.82)); scene.add(box(.4, 1.2, .08, 0x7a3a2a, .9, 1.9, -3.82));
  scene.add(box(1.2, 1.6, .45, 0x5a3420, -2.4, .8, -3.5)); scene.add(new T.HemisphereLight(0xffe0c0, 0x2a1a10, .5));
  return scene;
}
/** the cork board of clippings on Adam's wall */
function corkBoard(scene) {
  const g = new T.Group(); g.position.set(-1.15, 1.7, -3.85); scene.add(g);
  g.add(box(.86, 1.32, .03, 0x5a3a22, 0, 0, 0)); g.add(box(.8, 1.26, .035, 0xb88a58, 0, 0, .002));
  for (let i = 0; i < 15; i++) { const c = clipMesh(2012 + i, .19), cx = i % 3, ry = Math.floor(i / 3); c.position.set(-.25 + cx * .25, .5 - ry * .245, .024 + i * .0015); c.rotation.z = ((i * 7) % 5 - 2) * .025; g.add(c);
    g.add(K.mesh(new T.SphereGeometry(.012, 8, 6), K.mat(0xd8302a, { flatShading: false }), c.position.x, c.position.y + .115, .05)); }
  return g;
}
/** year counter in the title slot */
function setTitle(html, o) { const el = document.getElementById('title'); el.innerHTML = html; el.style.opacity = o; }
/** Adam sleeping on the small bed, head on the pillow (wrapper: head toward -x) */
function sleeper(scene) {
  const w = new T.Group(), p = adam(); w.add(p); w.position.set(-1.77, .58, -1.6); w.rotation.y = PI / 2; scene.add(w);
  p.rotation.x = -PI / 2 + .14; for (const l of [p.parts.legL, p.parts.legR]) l.children[1].visible = false;
  const bl = K.mesh(new T.CylinderGeometry(.45, .45, 1.3, 24), K.mat(0x3a5f9a, { flatShading: false }), -2.38, .6, -1.6); bl.rotation.z = PI / 2; bl.scale.set(.5, 1, 1);
  scene.add(bl); return { w, p, bl };
}

// ================= shots =================
// 0. title at the orphanage gate
S(st => ({ caption: '', title: '<div><div style="font-size:1.55em;letter-spacing:.1em">BILIK ATAS</div><div style="font-size:.55em;color:#ffd320;margin-top:.6em;letter-spacing:.35em">EPISOD AKHIR</div></div>', setup() {
  const scene = orphanage(), cam = K.camera(44), ad = adam(), ab = abahDay(), a = adikDay(); scene.add(ad, ab, a);
  ad.position.set(0, 0, 3.75); ab.position.set(-.3, 0, 4.85); ab.rotation.y = PI - .27; a.position.set(.8, 0, 5.2); a.rotation.y = PI + .5;
  return { scene, camera: cam, update(t, k) {
    scene.tick(st + t); [ad, ab, a].forEach((p, i) => { P.reset(p); P.idle(p, t + i, 0); p.parts.head.rotation.y = 0; });
    K.dolly(cam, k, [3.5, 5.5, 14], [2.6, 4.0, 11.5], [0, 1.4, 4.2]);
  } };
} }));
// 1. how did he know Abah's number?
S(st => ({ caption: 'Macam mana dia tahu<br>nombor telefon Abah?', setup() {
  const scene = orphanage(), cam = K.camera(36), a = adikDay(), ad = adam(); scene.add(a, ad); a.position.set(.8, 0, 5.2); a.rotation.y = PI + .2; ad.position.set(0, 0, 3.75);
  return { scene, camera: cam, update(t, k) {
    scene.tick(st + t); P.reset(a); P.idle(a, t, 0); a.parts.head.rotation.y = 0; a.parts.head.rotation.z = .12 * smooth(ramp(t, .6, .6)); P.brows(a, .35);
    P.reset(ad); P.idle(ad, t, 0);
    K.dolly(cam, k, [.36, 1.42, 3.05], [.43, 1.42, 3.35], [.8, 1.43, 5.2]);
  } };
} }));
// 2. Adam takes a worn envelope out of his bag
S(st => ({ caption: 'Adam keluarkan satu sampul lusuh<br>dari beg dia.', setup() {
  const scene = orphanage(), cam = K.camera(40), ad = bagOn(adam()), en = envelope(); scene.add(ad, en); ad.position.set(0, 0, 3.75);
  return { scene, camera: cam, update(t, k) {
    scene.tick(st + t); P.reset(ad); P.idle(ad, t, 0); ad.parts.head.rotation.y = 0; P.brows(ad, -.3);
    const reach = smooth(ramp(t, .3, .6)), out = smooth(ramp(t, 1.1, .9));
    ad.parts.armR.rotation.x = lerp(.7 * reach, -1.0, out); ad.parts.armR.rotation.z = lerp(.3 * reach, .05, out); ad.parts.head.rotation.x = .28 * out;
    ad.updateMatrixWorld(true); const v = new T.Vector3(0, -.62, .07); ad.parts.armR.localToWorld(v); en.position.copy(v); en.position.y += .09; en.rotation.set(-.5 * out, 0, .15);
    en.visible = out > .05;
    K.dolly(cam, k, [1.2, 1.3, 6.1], [1.0, 1.22, 5.6], [.1, .95, 3.8]);
  } };
} }));
// 3. inside: fifteen newspaper clippings
S(st => ({ caption: 'Dalamnya… lima belas keping<br>keratan surat khabar.', setup() {
  const scene = orphanage(), cam = K.camera(36), en = envelope(); en.rotation.x = -PI / 2; en.position.set(-2.1, .49, 1.74); en.rotation.z = .2; scene.add(en);
  const cl = []; for (let i = 0; i < 15; i++) { const c = clipMesh(2012 + i, .14); c.rotation.x = -PI / 2; scene.add(c); cl.push(c); }
  return { scene, camera: cam, update(t, k) {
    scene.tick(st + t);
    cl.forEach((c, i) => { const u = smooth(ramp(t, .4 + i * .15, .45)); c.visible = u > .01; c.position.set(lerp(-2.1, -3.15 + (i % 5) * .19, u), .489 + i * .0012 + Math.sin(u * PI) * .03, lerp(1.74, 1.66 + Math.floor(i / 5) * .055 - (i % 2) * .02, u)); c.rotation.z = lerp(.2, (i % 3 - 1) * .18, u); });
    K.dolly(cam, k, [-2.5, 1.35, 2.65], [-2.6, 1.15, 2.35], [-2.65, .48, 1.72]);
  } };
} }));
// 4. all the same ad
S(st => ({ caption: 'Semuanya iklan yang sama.', setup() {
  const scene = orphanage(), cam = K.camera(36);
  for (let i = 0; i < 15; i++) { const c = clipMesh(2012 + i, .14); c.rotation.set(-PI / 2, 0, (i % 3 - 1) * .18); c.position.set(-3.15 + (i % 5) * .19, .489 + i * .0012, 1.66 + Math.floor(i / 5) * .055 - (i % 2) * .02); scene.add(c); }
  return { scene, camera: cam, update(t, k) {
    scene.tick(st + t);
    K.dolly(cam, k, [-3.2, 1.0, 2.15], [-2.5, 1.0, 2.15], [-2.8, .48, 1.72]);
  } };
} }));
// 5. "Looking for a boy named Adam…"
S(st => ({ caption: '"Mencari anak lelaki bernama Adam.<br>Hilang di hospital, 12 Mac.', setup() {
  const scene = orphanage(), cam = K.camera(30), c = clipMesh(2026, .3); c.position.set(0, 1.2, 3.0); scene.add(c);
  const l = new T.PointLight(0xfff4e0, 2, 2); l.position.set(0, 1.4, 3.6); scene.add(l);
  return { scene, camera: cam, update(t, k) {
    scene.tick(st + t); c.rotation.set(-.05, .04 * Math.sin(t * .6), .02);
    K.dolly(cam, k, [0, 1.17, 3.98], [0, 1.15, 3.9], [0, 1.12, 3.0]);
  } };
} }));
// 6. "…call this number."
S(st => ({ caption: 'Sesiapa yang tahu,<br>hubungi nombor ini."', setup() {
  const scene = orphanage(), cam = K.camera(30), c = clipMesh(2026, .3); c.position.set(0, 1.2, 3.0); c.rotation.set(-.05, 0, .02); scene.add(c);
  const ring = new T.Mesh(new T.TorusGeometry(.06, .0035, 6, 48), new T.MeshBasicMaterial({ color: 0xd8302a })); ring.position.set(0, -.164, .004); c.add(ring);
  const l = new T.PointLight(0xfff4e0, 2, 2); l.position.set(0, 1.2, 3.6); scene.add(l);
  return { scene, camera: cam, update(t, k) {
    scene.tick(st + t); const d = smooth(ramp(t, 1.2, .5)); ring.scale.set(1.55 * Math.max(.001, d), .5 * Math.max(.001, d), 1);
    K.dolly(cam, k, [0, 1.13, 3.62], [0, 1.05, 3.4], [0, 1.05, 3.0]);
  } };
} }));
// 7. every year on our birthday, Abah placed the ad (flashback)
S(st => ({ caption: 'Setiap tahun, pada hari lahir kami…<br>Abah letak iklan tu.', filter: 'sepia(.7) contrast(1.05) brightness(.97)', setup() {
  const scene = deskScene(), cam = K.camera(38), arm = writingArm(), ft = formTex(), F = [-.05, .752, .05];
  const form = new T.Mesh(new T.PlaneGeometry(.42, .3), new T.MeshStandardMaterial({ map: ft, roughness: .9 })); form.rotation.x = -PI / 2; form.rotation.z = .06; form.position.set(...F); form.receiveShadow = true; scene.add(form, arm);
  const dc = K.sign('12 MAC', .2, .07, { bg: '#c0303a', color: '#ffffff', font: '900 84px Inter, Arial, sans-serif' }); dc.position.set(.35, .86, -.25); dc.rotation.set(-.35, -.3, 0); scene.add(dc);
  const dcb = box(.2, .16, .01, 0xf4f0e6, .35, .81, -.265); dcb.rotation.set(-.35, -.3, 0); scene.add(dcb);
  return { scene, camera: cam, update(t, k) {
    const u = clamp((t - .4) / 4.3), n = Math.floor(u * 101); ft.draw(n);
    const L = [27, 25, 26, 23]; let left = n, line = 0; while (line < 3 && left > L[line]) { left -= L[line]; line++; } const fr = clamp(left / L[line]);
    arm.position.set(F[0] - .17 + fr * .32 + .03, .835, F[2] - .08 + line * .04 + .1); arm.rotation.set(.12, .55, 0); arm.pen.rotation.z = -.3 + Math.sin(t * 22) * .05;
    K.dolly(cam, k, [-.72, 1.62, 1.15], [-.6, 1.5, .95], [F[0] + .03, .75, F[2] - .02]);
  } };
} }));
// 8. fifteen years, never missed once
S(st => ({ caption: 'Lima belas tahun.<br>Tak pernah sekali dia terlepas.', setup() {
  const scene = deskScene({ clear: true }), cam = K.camera(40), cl = [];
  for (let i = 0; i < 15; i++) { const c = clipMesh(2012 + i, .2); c.rotation.set(-PI / 2, 0, PI / 2 + ((i * 7) % 5 - 2) * .03); c.position.set(-.5 + (i % 5) * .25, .752 + i * .0008, -.3 + Math.floor(i / 5) * .3); scene.add(c); cl.push(c); }
  return { scene, camera: cam, update(t, k) {
    const f = clamp((t - .2) / 3.8) * 15, nn = Math.ceil(f);
    cl.forEach((c, i) => { c.visible = i < nn; const s = i === nn - 1 ? 1 + .3 * (1 - (f % 1 || 1)) : 1; c.scale.setScalar(s); });
    setTitle(`<div style="font-size:1.4em;color:#ffd320;letter-spacing:.08em">${2011 + Math.max(1, nn)}</div>`, nn > 0 ? 1 : 0);
    cam.up.set(-1, 0, 0); K.dolly(cam, k, [.12, 2.55, .02], [.15, 2.8, .05], [0, .75, 0]);
  } };
} }));
// 9. Adam: "I found the first ad when I was ten."
S(st => ({ caption: 'Adam cakap, "Saya jumpa iklan pertama<br>masa umur sepuluh tahun.', setup() {
  const scene = orphanage(), cam = K.camera(36), ad = adam(), ab = abahDay(); scene.add(ad, ab); ad.position.set(0, 0, 3.75); ab.position.set(-.45, 0, 4.6); ab.rotation.y = PI - .49;
  return { scene, camera: cam, update(t, k) {
    scene.tick(st + t); const T0 = st + t;
    P.reset(ad); P.idle(ad, t, 0); ad.rotation.y = -.35; ad.parts.head.rotation.x = -.08; P.brows(ad, -.35); if (T0 > 40.3 && T0 < 43.0) P.talk(ad, T0);
    P.reset(ab); P.idle(ab, t, 0); ab.parts.head.rotation.x = .18; P.brows(ab, -.3);
    K.dolly(cam, k, [.95, 1.34, 5.65], [.8, 1.36, 5.3], [-.05, 1.3, 3.9]);
  } };
} }));
// 10. every year I waited for the ad (flashback: young Adam in the dorm)
S(st => ({ caption: 'Setiap tahun saya tunggu<br>iklan tu keluar.', filter: 'sepia(.7) contrast(1.05) brightness(.98)', setup() {
  const scene = dorm(), cam = K.camera(40), y = trim(lad(0x5a8ac0, 0x3a3a48, .55), { collar: 0xffffff, cuff: 0x4a78a8 }), pg = newsPage(); scene.add(y, pg);
  y.position.set(-2.3, 0, -2.3); y.baseY = .23; pg.scale.setScalar(.75);
  return { scene, camera: cam, update(t, k) {
    P.reset(y); K.sit(y); y.position.y = y.baseY; y.parts.armL.rotation.x = y.parts.armR.rotation.x = -1.05; y.parts.armL.rotation.z = .12; y.parts.armR.rotation.z = -.12;
    y.parts.head.rotation.x = .3; const b = (t + .4) % 3.1 < .13 ? .1 : 1; y.parts.eyes.forEach(e => e.scale.y = b);
    y.updateMatrixWorld(true); const a = new T.Vector3(0, -.62, 0), c = new T.Vector3(0, -.62, 0); y.parts.armL.localToWorld(a); y.parts.armR.localToWorld(c);
    pg.position.set((a.x + c.x) / 2, (a.y + c.y) / 2 + .1, (a.z + c.z) / 2 + .03); pg.rotation.set(-.55, 0, Math.sin(t * .9) * .02);
    K.dolly(cam, k, [-1.75, 1.08, -.2], [-1.85, 1.05, -.45], [-2.3, .9, -2.3]);
  } };
} }));
// 11. "but I was afraid you'd stopped looking for me"
S(st => ({ caption: 'Tapi saya takut… takut pakcik<br>dah tak nak cari saya lagi."', setup() {
  const scene = orphanage(), cam = K.camera(32), ad = adam(), tr = tears(scene, ad.parts.head, 4, .011); scene.add(ad); ad.position.set(0, 0, 3.75); ad.rotation.y = -.35;
  return { scene, camera: cam, update(t, k) {
    scene.tick(st + t); const T0 = st + t;
    P.reset(ad); P.idle(ad, t, 0); ad.parts.head.rotation.x = .12; P.brows(ad, -.65); ad.parts.eyes.forEach(e => e.scale.y = .6); sob(ad, t, .7);
    if (T0 > 47.1 && T0 < 52.2) P.talk(ad, T0); tr(t, smooth(ramp(t, .8, 1)));
    K.dolly(cam, k, [-.45, 1.45, 5.15], [-.4, 1.44, 4.95], [0, 1.4, 3.75]);
  } };
} }));
// 12. Abah doesn't answer
S(st => ({ caption: 'Abah tak jawab.', setup() {
  const scene = orphanage(), cam = K.camera(40), ab = abahDay(), ad = adam(), tr = tears(scene, ab.parts.head, 4, .013); scene.add(ab, ad); ab.position.set(0, 0, 4.6); ab.rotation.y = PI; ad.position.set(0, 0, 3.75);
  return { scene, camera: cam, update(t, k) {
    scene.tick(st + t); P.reset(ab); P.idle(ab, t, 0); ab.parts.head.rotation.x = .1; P.brows(ab, -.6); ab.parts.eyes.forEach(e => e.scale.y = .55);
    ab.parts.mouth.scale.set(1, 1 + Math.abs(Math.sin(t * 9)) * .6, 1); tr(t, 1);
    P.reset(ad); P.idle(ad, t, 0);
    K.dolly(cam, k, [.62, 1.66, 3.15], [.55, 1.68, 3.3], [0, 1.68, 4.6]);
  } };
} }));
// 13. Abah hugs Adam
S(st => ({ caption: 'Abah terus peluk Adam.', setup() {
  const scene = orphanage(), cam = K.camera(40), ab = abahDay(), ad = adam(); scene.add(ab, ad); ab.rotation.y = PI; ad.position.set(0, 0, 3.75);
  return { scene, camera: cam, update(t, k) {
    scene.tick(st + t); const w = smooth(ramp(t, .1, .7)), a = smooth(ramp(t, .5, .9));
    P.reset(ab); P.reset(ad); ab.position.set(0, 0, lerp(4.6, 4.13, w)); if (w > 0 && w < 1) K.walk(ab, t * 9, .25 * Math.sin(w * PI));
    hugPose(ab, ad, a); ad.parts.head.rotation.y = .5 * a; P.brows(ad, -.5); P.brows(ab, -.5); ab.parts.eyes.forEach(e => e.scale.y = lerp(1, .25, a)); ad.parts.eyes.forEach(e => e.scale.y = lerp(.7, .2, a));
    K.dolly(cam, k, [3.3, 1.55, 3.55], [3.0, 1.5, 3.65], [0, 1.3, 3.95]);
  } };
} }));
// 14. strong, long, like he never wants to let go
S(st => ({ caption: 'Kuat. Lama.<br>Macam tak nak lepas dah.', filter: 'sepia(.18) saturate(1.15) brightness(1.04)', setup() {
  const scene = orphanage(), cam = K.camera(40), ab = abahDay(), ad = adam(), a = adikDay(), sp = sparkles(scene, 14, 7, 0xfff0b0); scene.add(ab, ad, a);
  ab.position.set(0, 0, 4.13); ab.rotation.y = PI; ad.position.set(0, 0, 3.75); a.position.set(-1.0, 0, 4.9); a.rotation.y = 2.43;
  return { scene, camera: cam, update(t, k) {
    scene.tick(st + t); P.reset(ab); P.reset(ad); hugPose(ab, ad, 1); ad.parts.head.rotation.y = .5; ab.position.y = ad.position.y = Math.sin(t * 2) * .004;
    P.brows(ad, -.5); P.brows(ab, -.5); ab.parts.eyes.forEach(e => e.scale.y = .2); ad.parts.eyes.forEach(e => e.scale.y = .2);
    P.reset(a); P.idle(a, t, 0); a.parts.head.rotation.y = 0; P.brows(a, -.3); a.parts.mouth.scale.set(1.4, 1.8, 1);
    sp(t, [0, 1.4, 3.95], .7, .8);
    K.dolly(cam, k, [2.3, 1.6, 6.4], [3.4, 3.2, 8.6], [-.2, 1.2, 4.1]);
  } };
} }));
// 15. that afternoon Abah brings Adam home
S(st => ({ caption: 'Petang tu, Abah bawa Adam balik.', setup() {
  const scene = exteriorM('dusk'), cam = K.camera(42), car = K.car(0x8a8f98); car.rotation.y = PI / 2; scene.add(car);
  for (const z of [-.5, .5]) car.add(K.mesh(new T.SphereGeometry(.09, 10, 8), K.glow(0xfff2c0, 3), z, .65, 1.91));
  return { scene, camera: cam, update(t, k) {
    const u = 1 - Math.pow(1 - clamp(t / 2.5), 2.2); car.position.set(lerp(-16, -1.8, u), 0, 6.3);
    K.dolly(cam, k, [5.5, 1.7, 13], [4.8, 2.0, 12], [-1.2, 1.6, 4]);
  } };
} }));
// 16. Abah climbs the stairs and unlocks the upstairs room
S(st => ({ caption: 'Abah naik tangga,<br>buka kunci bilik atas…', setup() {
  const scene = stairwell(), cam = K.camera(46), ab = abahDay(), ad = adam(), ky = keyHang(); scene.add(ab, ad, ky); scene.key.visible = false;
  scene.children.filter(o => o.isLight).forEach(l => l.intensity *= 2.2); scene.add(new T.HemisphereLight(0xfff0d8, 0x5a4a3a, .9)); scene.background = new T.Color(0x3a3040);
  const bk = scene.children.find(o => o.isMesh && o.geometry.parameters && o.geometry.parameters.width === 1.0 && o.geometry.parameters.height === 2.0 && o.geometry.parameters.depth === .02);
  bk.material = K.mat(0xffc070, { emissive: 0xffa848, emissiveIntensity: 1.2 });
  const spill = new T.SpotLight(0xffb060, 0, 6, .55, .7, 1.4); spill.position.set(DOOR.x, DOOR.y + 1.3, DOOR.z - .2); spill.target.position.set(DOOR.x, DOOR.y, DOOR.z + 2.5); scene.add(spill, spill.target);
  const LY = 2.84, adZ = -1.15, adY = stepY(adZ + .1);
  return { scene, camera: cam, update(t, k) {
    const back = smooth(ramp(t, 1.45, .5)), op = smooth(ramp(t, 1.9, 1.2));
    ab.position.set(lerp(-.78, -.55, back), LY, lerp(-3.42, -3.1, back)); ab.baseY = LY; ab.rotation.y = lerp(-2.53, -2.2, back);
    P.reset(ab); ab.position.y = LY; ab.parts.armR.rotation.x = lerp(-1.4, -.2, back); ab.parts.head.rotation.x = -.1;
    hangFrom(ab, ab.parts.armR, ky, cam, t, 1.2); ky.visible = back < .5;
    scene.lock.visible = t < 1.15; scene.door.rotation.y = -1.6 * op; spill.intensity = 14 * op; scene.strip.visible = op < .05;
    P.reset(ad); ad.position.set(STX - .2, adY, adZ); ad.baseY = adY; ad.position.y = adY; ad.rotation.y = PI; P.idle(ad, t, 0); ad.position.y = adY; ad.parts.head.rotation.x = -.35;
    K.dolly(cam, k, [-.35, 2.2, .5], [-.4, 2.5, .1], [-1.05, 3.75, -3.5]);
  } };
} }));
// 17. and this time he doesn't close the door again
S(st => ({ caption: 'dan kali ni, Abah tak<br>tutup pintu tu lagi.', setup() {
  const scene = room3({ lights: .85, mat: true }), cam = K.camera(42), ab = abahDay(), ad = adam(); scene.add(ab, ad); scene.hl.intensity = 9;
  scene.background = new T.Color(0x2a2018); scene.add(box(4, 3, .1, 0x8a7458, 0, 1.5, 3.7)); scene.add(box(3, .02, 1.8, 0x5a4030, 0, .01, 2.85));
  return { scene, camera: cam, update(t, k) {
    const u = smooth(ramp(t, .2, 2.6)); P.reset(ad); ad.position.set(lerp(.05, -.15, u), 0, lerp(2.5, .5, u)); ad.rotation.y = PI; if (u > 0 && u < 1) K.walk(ad, t * 8, .35); else P.idle(ad, t, 0);
    ad.parts.head.rotation.y = Math.sin(t * .9) * .5 * u; ad.parts.head.rotation.x = -.15;
    P.reset(ab); ab.position.set(.15, 0, lerp(3.2, 2.45, smooth(ramp(t, .8, 1.6)))); ab.rotation.y = PI; P.idle(ab, t, 0); ab.parts.armL.rotation.x = -.5 * smooth(ramp(t, 2.4, .6)); ab.parts.armL.rotation.z = .5 * smooth(ramp(t, 2.4, .6));
    ab.parts.mouth.scale.set(1.3, 1.6, 1);
    K.dolly(cam, k, [1.15, 1.5, -2.3], [1.0, 1.45, -2.0], [-.05, 1.15, 1.4]);
  } };
} }));
// 18. Abah places the key in Adam's hand
S(st => ({ caption: 'Abah letak kunci tu<br>dalam tangan Adam.', setup() {
  const scene = room3({ lights: .85, mat: true }), cam = K.camera(44), ab = abahDay(), ad = adam(), ky = keyHang(); scene.add(ab, ad, ky); scene.hl.intensity = 6;
  ad.position.set(0, 0, -.6); ab.rotation.y = PI; ab.position.set(0, 0, .3);
  // line Abah's lowered left fist up just above Adam's open right hand
  P.reset(ad); P.reset(ab); ad.parts.armR.rotation.x = -1.0; ab.parts.armL.rotation.x = -.9; ad.updateMatrixWorld(true); ab.updateMatrixWorld(true);
  const ha = new T.Vector3(0, -.62, 0), hb = new T.Vector3(0, -.62, 0); ad.parts.armR.localToWorld(ha); ab.parts.armL.localToWorld(hb);
  ab.position.x += ha.x - hb.x; ab.position.z += ha.z - hb.z + .01;
  return { scene, camera: cam, update(t, k) {
    const give = smooth(ramp(t, .4, .9)), lift = smooth(ramp(t, 1.7, .8)), away = smooth(ramp(t, 1.5, .8));
    P.reset(ad); P.reset(ab); P.idle(ab, t, 0); P.idle(ad, t, 0); ab.parts.head.rotation.y = ad.parts.head.rotation.y = 0;
    ab.parts.armL.rotation.x = lerp(-1.15, -.9, give) * (1 - away) + -.1 * away; ab.parts.head.rotation.x = .3;
    ad.parts.armR.rotation.x = lerp(-1.0, -1.35, lift); ad.parts.armR.rotation.z = .08; ad.parts.head.rotation.x = .38 - .1 * lift; P.brows(ad, -.25);
    if (t < 1.4) hangFrom(ab, ab.parts.armL, ky, cam, t, 1.1); else hangFrom(ad, ad.parts.armR, ky, cam, t, 1.1 / .82);
    ab.parts.mouth.scale.set(1.3, 1.5, 1);
    K.dolly(cam, k, [2.8, 1.5, -.12], [2.6, 1.46, -.15], [0, 1.18, -.15]);
  } };
} }));
// 19. "This is your room. Always was, always will be."
S(st => ({ caption: '"Ini bilik kamu.<br>Dari dulu… sampai bila-bila."', setup() {
  const scene = room3({ lights: .85, mat: true }), cam = K.camera(40), ab = abahDay(), ad = adam(), ky = keyHang(), sp = sparkles(scene, 10, 4, 0xfff0b0); scene.add(ab, ad, ky); scene.hl.intensity = 6;
  ad.position.set(0, 0, -.6); ab.position.set(0, 0, .3); ab.rotation.y = PI;
  return { scene, camera: cam, update(t, k) {
    const T0 = st + t;
    P.reset(ab); P.idle(ab, t, 0); ab.parts.head.rotation.y = 0; ab.parts.head.rotation.x = .12; if (T0 > 77 && T0 < 82) P.talk(ab, T0); else ab.parts.mouth.scale.set(1.3, 1.5, 1);
    ab.parts.armL.rotation.x = -.45 * smooth(ramp(t, .8, .7)); ab.parts.armL.rotation.z = -.4 * smooth(ramp(t, .8, .7));
    P.reset(ad); P.idle(ad, t, 0); ad.rotation.y = lerp(.0, .45, smooth(ramp(t, 2.6, 1.5))); ad.parts.head.rotation.y = Math.sin(t * .7) * .45; ad.parts.armR.rotation.x = -.95;
    ad.parts.mouth.scale.set(1.35, 1.8, 1); P.brows(ad, -.15);
    hangFrom(ad, ad.parts.armR, ky, cam, t, 1.1 / .82); sp(t, [0, 1.5, -1.2], 1.0, .5);
    K.dolly(cam, k, [2.0, 1.5, -1.7], [1.85, 1.48, -1.55], [0, 1.28, -.15]);
  } };
} }));
// 20. that night at 3 am, Abah's footsteps again
S(st => ({ caption: 'Malam tu, pukul tiga pagi… aku dengar lagi<br>bunyi tapak kaki Abah naik tangga.', setup() {
  const scene = stairwell(), cam = K.camera(50), ab = abahN(); scene.add(ab); scene.lock.visible = false; scene.key.visible = false; scene.door.rotation.y = -1.6;
  const bk = scene.children.find(o => o.isMesh && o.geometry.parameters && o.geometry.parameters.width === 1.0 && o.geometry.parameters.height === 2.0 && o.geometry.parameters.depth === .02);
  bk.material = K.mat(0xffb060, { emissive: 0xff9a40, emissiveIntensity: 1.0 });
  const ck = K.label('3:00 PAGI', .8, '#ffd320'); ck.position.set(.6, 2.9, -2.2); scene.add(ck);
  return { scene, camera: cam, update(t, k) {
    const z = lerp(1.5, -3.1, clamp(t / 5.6)), y = stepY(z + .1);
    ab.mode('stand'); ab.position.set(STX, y, z); ab.baseY = y; ab.rotation.y = PI; P.reset(ab); K.walk(ab, t * 4.5, .28 * (t < 5.6 ? 1 : 0)); ab.parts.head.rotation.x = -.1;
    ck.pop(pop(t, .3));
    cam.position.set(.5, .7, 3.8); cam.lookAt(STX + .2, y + 1.0, z);
  } };
} }));
// 21. but this time Abah isn't crying
S(st => ({ caption: 'Tapi kali ni, Abah tak menangis.', setup() {
  const scene = room3({ lights: .32 }), cam = K.camera(62), ab = abahDoa(scene), sl = sleeper(scene); scene.hl.intensity = 4;
  return { scene, camera: cam, update(t, k) {
    abahSila(ab, t, 0); ab.parts.head.rotation.x = .2; P.brows(ab, -.05); ab.parts.mouth.scale.set(1.25, 1.4, 1);
    P.reset(sl.p); sl.p.position.y = 0; sl.p.parts.eyes.forEach(e => e.scale.y = .1); sl.p.parts.head.rotation.y = -.25; sl.bl.scale.y = 1 + Math.sin(t * 1.6) * .015;
    scene.dust(t, [-.8, 1.3, -1.8], 1.2, .4);
    K.dolly(cam, k, [1.6, 2.5, 1.5], [1.45, 2.4, 1.3], [-1.5, .5, -1.7]);
  } };
} }));
// 22. on the sejadah, giving thanks
S(st => ({ caption: 'Abah duduk atas sejadah…<br>dan ucap terima kasih.', setup() {
  const scene = room3({ lights: .35 }), cam = K.camera(46), ab = abahDoa(scene), sp = sparkles(scene, 12, 9, 0xfff0b0);
  return { scene, camera: cam, update(t, k) {
    abahSila(ab, t, ramp(t, .3, 1.4)); P.brows(ab, -.1); ab.parts.head.rotation.x = -.05; ab.parts.eyes.forEach(e => e.scale.y = .12);
    ab.parts.mouth.scale.set(1.3, 1.5 + Math.abs(Math.sin(t * 5)) * .4 * ramp(t, 2.5, .3) * (t < 4.6 ? 1 : 0), 1);
    sp(t, [0, 1.5, -1.75], .8, .7);
    K.dolly(cam, k, [.32, 1.3, -3.4], [.22, 1.27, -3.15], [0, 1.08, -1.75]);
  } };
} }));
// 23. Abah didn't only pray; he kept trying (the cork board)
S(st => ({ caption: 'Rupanya Abah tak cuma berdoa.<br>Abah juga berusaha, tanpa berhenti.', setup() {
  const scene = room3({ lights: .7 }), cam = K.camera(40); scene.clk.visible = false; corkBoard(scene);
  const sp = new T.SpotLight(0xfff0d0, 10, 6, .5, .6, 1.2); sp.position.set(-.2, 2.9, -2.0); sp.target.position.set(-1.15, 1.7, -3.85); scene.add(sp, sp.target);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-.35, 1.65, -1.0], [-1.0, 1.7, -2.05], [-1.15, 1.7, -3.85]);
  } };
} }));
// 24. prayer without effort is only hope; effort without prayer is only tiring
S(st => ({ caption: 'Doa tanpa usaha cuma harapan.<br>Usaha tanpa doa cuma penat.', setup() {
  const scene = room3({ lights: .9 }), cam = K.camera(42);
  for (let i = 0; i < 15; i++) { const c = clipMesh(2012 + i, .2); c.rotation.set(-PI / 2, 0, ((i * 5) % 7 - 3) * .06); c.position.set(.68 + ((i * 3) % 5 - 2) * .008, .016 + i * .0016, -1.8 + ((i * 2) % 3 - 1) * .01); scene.add(c); }
  const pen = cyl(.008, .008, .15, 0x1a2a6a, .9, .02, -1.55, 8); pen.rotation.set(PI / 2, 0, .5); scene.add(pen);
  const sun = new T.SpotLight(0xfff0c8, 18, 8, .6, .7, 1.2); sun.position.set(2.4, 3.0, -2.6); sun.target.position.set(.3, 0, -1.8); sun.castShadow = true; scene.add(sun, sun.target);
  return { scene, camera: cam, update(t, k) {
    const a = t * .03; cam.position.set(.34 + Math.sin(a) * .2, 2.85, -1.85 + .12 + Math.cos(a) * .05); cam.up.set(0, 0, -1); cam.lookAt(.34, 0, -1.85);
    cam.fov = lerp(48, 42, smooth(k)); cam.updateProjectionMatrix();
  } };
} }));
// 25. Abah did both, for fifteen years
S(st => ({ caption: 'Abah buat dua-dua…<br>selama lima belas tahun.', setup() {
  const scene = exteriorM('dusk'), cam = K.camera(42), ab = abahDay(), ad = adam(), a = adikDay(); scene.add(ab, ad, a);
  ab.position.set(0, 0, 3.4); ad.position.set(.62, 0, 3.12); a.position.set(-.62, 0, 3.12); [ab, ad, a].forEach(p => p.rotation.y = PI);
  return { scene, camera: cam, update(t, k) {
    [ab, ad, a].forEach((p, i) => { P.reset(p); P.idle(p, t + i, 0); p.parts.head.rotation.y = 0; p.parts.head.rotation.x = -.15; });
    ab.parts.armL.rotation.z = -.78; ab.parts.armR.rotation.z = .78; ad.parts.head.rotation.z = .1; a.parts.head.rotation.z = -.1;
    K.dolly(cam, k, [.6, 1.4, 11.2], [.35, 1.55, 10.0], [-.3, 2.15, 2]);
  } };
} }));
// 26. if your father is still here, go hug him tonight
S(st => ({ caption: 'Kalau ayah kau masih ada…<br>pergilah peluk dia malam ni.', setup() {
  const scene = room3({ lights: .6, mat: false }), cam = K.camera(46), ab = abahDay(), ad = adam(), a = adik(), sp = sparkles(scene, 12, 2, 0xfff0b0); scene.add(ab, ad, a);
  ab.position.set(0, 0, -2.3); ad.position.set(.6, 0, -2.0); a.position.set(-.6, 0, -2.0);
  return { scene, camera: cam, update(t, k) {
    [ab, ad, a].forEach((p, i) => { P.reset(p); P.idle(p, t + i * 1.3, 0); p.parts.head.rotation.y = 0; });
    ab.parts.armL.rotation.z = -.82; ab.parts.armR.rotation.z = .82; ab.parts.mouth.scale.set(1.4, 1.6, 1); ab.parts.head.rotation.x = .1;
    ad.rotation.z = .06; a.rotation.z = -.06; ad.parts.head.rotation.z = .15; a.parts.head.rotation.z = -.15;
    [ad, a].forEach(p => { p.parts.mouth.scale.set(1.45, 2.0, 1); P.brows(p, -.1); });
    sp(t, [0, 1.6, -2.1], 1.0, .6);
    K.dolly(cam, k, [.1, 1.3, 1.7], [.05, 1.32, 1.35], [0, 1.15, -2.1]);
  } };
} }));
// 27. thank you for following Bilik Atas to the end
S(st => ({ caption: 'Terima kasih sebab ikut kisah<br>Bilik Atas sampai habis.', title: '<div><div style="font-size:1.55em;letter-spacing:.1em">BILIK ATAS</div><div style="font-size:.55em;color:#ffd320;margin-top:.6em;letter-spacing:.35em">TAMAT</div></div>', setup() {
  const scene = exteriorM('night'), cam = K.camera(46);
  return { scene, camera: cam, update(t, k) {
    document.getElementById('title').style.opacity = smooth(ramp(t, 1.6, .9)) * (1 - smooth(ramp(t, 5.4, .4)));
    K.dolly(cam, k, [-.8, 3.4, 8.5], [-1.2, 4.6, 16], [-.8, 4.2, 0]);
  } };
} }));
