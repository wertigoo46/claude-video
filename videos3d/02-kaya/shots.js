/* "Budak yang nak jadi kaya" — emotional short, 9:16, 18 shots cut to the voiceover (66.5 s). */
const K = KAZ, T = K.THREE, PI = Math.PI;
const { ramp, pop, lerp, clamp, smooth, rng, box, cyl, ball } = K;
K.config({ leftLabel: 'DUIT ADIK', rightLabel: 'STATUS', prefix: '', capIn: .06, capOut: .12 });

(() => {
  const cap = document.getElementById('cap'); cap.style.bottom = 'calc(var(--u)*300px)'; cap.style.fontSize = 'calc(var(--u)*34px)';
  cap.style.left = cap.style.right = '5%';
  ['hl', 'hr'].forEach(id => document.getElementById(id).style.top = 'calc(var(--u)*150px)');
  document.getElementById('hl').style.left = document.getElementById('hr').style.right = 'calc(var(--u)*40px)';
})();

const B = [0, 3.10, 7.45, 8.70, 13.30, 18.60, 22.90, 27.40, 31.40, 34.40, 38.40, 41.70, 44.20, 47.60, 51.00, 54.00, 58.50, 62.10, 66.47];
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

// ================= shots =================
const ADIK = 'DUIT ADIK';
// 1. dinner table
S(st => ({ value: 'RM 0', status: '12 TAHUN', sub: 'MALAM', caption: 'Masa umur aku dua belas tahun,<br>aku cakap kat meja makan,', setup() {
  const scene = home(), cam = K.camera(50), f = family(scene);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.4, 2.7, 3.4], [.2, 2.2, 2.6], [0, .85, TBL[2]]);
    poseFamily(f, t); mouthOf(f.adik, st + t); f.adik.parts.head.rotation.y = .3; f.adik.parts.head.rotation.x = -.15;
    f.abah.parts.armR.rotation.x = -1.2 + Math.sin(t * 3) * .15; f.mak.parts.armR.rotation.x = -1.1 + Math.sin(t * 3.3 + 1) * .15;
  } };
} }));
// 2. kid stands: "satu hari nanti, adik nak jadi kaya"
S(st => ({ value: 'RM 0', status: 'BERANGAN', sub: 'MIMPI BESAR', caption: '"Mak, Abah… satu hari nanti,<br>Adik nak jadi kaya."', setup() {
  const scene = home(), cam = K.camera(46), f = family(scene); const a = f.adik; a.position.set(TBL[0] + .1, 0, TBL[2] + 1.05); a.baseY = 0; a.rotation.y = -.15;
  const coins = []; for (let i = 0; i < 7; i++) { const c = K.coin(.09); scene.add(c); coins.push(c); }
  const sp = sparkles(scene, 14, 5), lbl = K.label('KAYA!', .55, '#ffd320'); scene.add(lbl);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.5, 1.05, 3.4], [.3, 1.05, 2.8], [0, .95, TBL[2] + .9]);
    poseFamily(f, t); P.reset(a); P.idle(a, t, .05); P.talk(a, st + t); P.brows(a, -.4);
    const up = ramp(t, 3.0, .4); a.parts.armR.rotation.z = 2.4 * up; a.parts.armL.rotation.z = -2.4 * up; a.parts.head.rotation.x = -.15 * up;
    const glow = ramp(t, 3.2, .5);
    coins.forEach((c, i) => { const ang = t * 1.4 + i * PI * 2 / 7; c.position.set(a.position.x + Math.cos(ang) * .55, 1.0 + Math.sin(t * 2 + i) * .12 + .15 * i / 7, a.position.z + Math.sin(ang) * .4); c.rotation.set(PI / 2, 0, t * 4 + i); c.scale.setScalar(glow + .001); });
    sp(t, [a.position.x, 1.1, a.position.z], .7, glow);
    lbl.position.set(a.position.x, 1.75, a.position.z); lbl.pop(pop(t, 3.45));
  } };
} }));
// 3. everyone laughs
S(st => ({ value: 'RM 0', status: 'DIGELAK', statusColor: CORAL, sub: 'SATU RUMAH', caption: 'Semua orang gelak.', setup() {
  const scene = home(), cam = K.camera(52), f = family(scene); const hh = K.label('HAHAHA!', .5, '#ffffff'); scene.add(hh);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [0, 1.1, 1.2], [0, 1.05, 1.5], [0, 1.0, TBL[2] - .3]); f.adik.visible = false; scene.chairs[3].visible = false;
    poseFamily(f, t); [f.abah, f.mak, f.abang].forEach((p, i) => { laugh(p, t, i * 1.7, ramp(t, .1, .2)); p.parts.armL.rotation.x = -1.5; });
    hh.position.set(0, 1.6, TBL[2] - .6); hh.pop(pop(t, .25) * (1 + .05 * Math.sin(t * 20)));
  } };
} }));
// 4. Abang
S(st => ({ value: 'RM 0', status: 'DIGELAK', statusColor: CORAL, sub: 'KATA ABANG', caption: 'Abang cakap, "Kaya? Duit belanja<br>sekolah pun kau pinjam aku."', setup() {
  const scene = home(), cam = K.camera(42), f = family(scene); const c = K.coin(.06); scene.add(c);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.35, 1.25, .9], [.25, 1.2, .5], [0, 1.08, TBL[2] - .7]); f.adik.visible = false; scene.chairs[3].visible = false;
    poseFamily(f, t); const ab = f.abang; mouthOf(ab, st + t); ab.parts.head.rotation.x = -.08; ab.parts.head.rotation.y = Math.sin(t * 1.5) * .15;
    ab.parts.armR.rotation.x = -1.55 * ramp(t, .3, .3); ab.parts.armR.rotation.z = .2;
    ab.parts.armL.rotation.x = -1.2; ab.updateMatrixWorld(true);
    const v = new T.Vector3(0, -.65, .05); ab.parts.armL.localToWorld(v); c.position.copy(v).add(new T.Vector3(0, .07 + Math.abs(Math.sin(t * 5)) * .25, 0)); c.rotation.x = t * 9;
    if (t > 3.3) laugh(ab, t, 0, ramp(t, 3.3, .2));
  } };
} }));
// 5. Mak
S(st => ({ value: 'RM 0', status: 'DIGELAK', statusColor: CORAL, sub: 'KATA MAK', caption: 'Mak cakap, "Jangan berangan.<br>Orang macam kita,<br>cukup makan dah syukur."', setup() {
  const scene = home(), cam = K.camera(42), f = family(scene);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-.9, 1.4, .9], [-.6, 1.35, .5], [TBL[0] + 1.15, 1.1, TBL[2]]); f.adik.visible = false; scene.chairs[3].visible = false;
    poseFamily(f, t); const m = f.mak; mouthOf(m, st + t); m.parts.head.rotation.y = Math.sin(t * 2.6) * .28 * ramp(t, .3, .3) - .2;
    m.parts.armR.rotation.x = -1.7; m.parts.armR.rotation.z = Math.sin(t * 7) * .25;
  } };
} }));
// 6. Abah silent
S(st => ({ value: 'RM 0', status: 'TAK DIPERCAYAI', statusColor: CORAL, sub: 'ABAH DIAM', caption: 'Abah diam saja…<br>dan diam itu paling sakit.', setup() {
  const scene = home({ dim: 1 }), cam = K.camera(40), f = family(scene);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.9, 1.35, .9], [.55, 1.3, .45], [TBL[0] - 1.15, 1.1, TBL[2]]); f.adik.visible = false; scene.chairs[3].visible = false;
    poseFamily(f, t); const a = f.abah; a.parts.head.rotation.x = .28; a.parts.head.rotation.y = -.35; a.parts.eyes.forEach(e => e.scale.y = .5); a.parts.armL.rotation.x = a.parts.armR.rotation.x = -.7;
  } };
} }));
// 7. school: selling kuih
S(st => ({ value: 'RM 0', status: 'BERNIAGA', sub: 'JUAL KUIH', caption: 'Esoknya, aku bawa kuih Mak<br>pergi sekolah.<br>Jual dengan kawan-kawan.', setup() {
  const scene = school(), cam = K.camera(48), a = kid(); a.position.set(0, 0, 0); scene.add(a);
  const tr = tray(); scene.add(tr);
  const r = rng(12), kids = [];
  for (let i = 0; i < 6; i++) { const c = K.person({ shirt: 0xf4f4f0, pants: [0x2f5fb0, 0x1f3f7a][i % 2], skin: SKINS[i % 4], hair: 0x151515, longHair: i % 3 === 0 }); c.scale.setScalar(.68);
    const ang = -1.2 + i * .48; c.position.set(Math.sin(ang) * 1.1, 0, Math.cos(ang) * -1.1 + .1); c.lookAt(0, 0, 0); c.o = r() * 6; scene.add(c); kids.push(c); }
  const lb = K.label('RM 0.50', .5, '#ffd320'); scene.add(lb);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1.2, 1.6, 4.2], [.8, 1.4, 3.4], [0, .75, -.2]);
    P.reset(a); P.idle(a, t, .2); P.brows(a, -.3); a.parts.mouth.scale.y = 3; a.parts.armL.rotation.x = a.parts.armR.rotation.x = -1.2;
    tr.position.set(0, .73, .32);
    kids.forEach((c, i) => { K.idle(c, t + c.o); c.parts.armR.rotation.x = -1.2 * clamp(Math.sin(t * 2 + c.o) * 2); c.parts.mouth.scale.y = 1 + Math.abs(Math.sin(t * 6 + i)) * 4; });
    lb.position.set(-.3, 1.55, 0); lb.pop(pop(t, 1.2) * (1 - ramp(t, 3.6, .3)) + .001);
  } };
} }));
// 8. coins into the biscuit tin
S(st => ({ value: (t) => t < 1 ? 'RM 0' : 'RM 2', status: 'UNTUNG', sub: 'TIN BISKUT', caption: 'Untung, dua ringgit. Aku simpan<br>dalam tin biskut bawah katil.', setup() {
  const scene = bedroom(), cam = K.camera(46), a = kid(); a.position.set(-.6, 0, -1.25); scene.add(a);
  const fl = new T.PointLight(0xffc880, 6, 4); fl.position.set(.3, 1.1, -.2); scene.add(fl);
  const TN = [-.6, 0, -.8], tin = biscuitTin(); tin.position.set(...TN); scene.add(tin);
  const coins = [0, 1, 2, 3].map(() => { const c = K.coin(.06); scene.add(c); return c; });
  const lb = K.label('+RM 2', .45, '#ffd320'); scene.add(lb);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.1, 1.0, 2.2], [0, .95, 1.85], [-.55, .3, -1.1]);
    P.reset(a); P.idle(a, t, 0); a.rotation.y = 0; a.position.y = -.27;
    a.parts.legL.rotation.x = a.parts.legR.rotation.x = 1.35; a.parts.armL.rotation.x = a.parts.armR.rotation.x = -.9;
    a.parts.head.rotation.x = .3; P.brows(a, -.4); a.parts.mouth.scale.set(1.6, 2, 1);
    coins.forEach((c, i) => { const t0 = .6 + i * .35, f = clamp((t - t0) / .4); c.position.set(TN[0], .75 - f * .58, TN[2] + .05); c.rotation.set(PI / 2 + f * 8, 0, 0); c.visible = t > t0 - .1 && f < 1; });
    lb.position.set(TN[0] + .45, .5, TN[2] + .1); lb.pop(pop(t, 1.1) * (1 - ramp(t, 3.4, .3)) + .001);
  } };
} }));
// 9. age 18: car wash
S(st => ({ value: 'RM 850', status: 'UMUR 18', sub: 'CUCI KERETA', caption: 'Umur lapan belas,<br>aku cuci kereta hujung minggu.', setup() {
  const scene = town({ seed: 5 }), cam = K.camera(46), a = lad(0xf08a3a, 0x3d4a66, .95); scene.add(a);
  const car = K.car(0xc0303a); car.position.set(0, 0, 2.6); car.rotation.y = PI / 2; scene.add(car);
  const sg = K.sign('CUCI KERETA RM10', 2.6, .5, { bg: '#ffd320', color: '#1c1c22', font: '800 54px Inter, Arial, sans-serif' }); sg.position.set(-2.4, 1.3, 1.4); scene.add(sg); scene.add(box(.06, 1.1, .06, 0x6a4a2a, -2.4, .55, 1.38));
  scene.add(cyl(.25, .22, .35, 0x3f6fb8, 1.6, .18, 3.6, 12));
  const sponge = box(.14, .08, .1, 0xffd24a); scene.add(sponge);
  const r = rng(3), bub = []; const bm = K.mat(0xffffff, { flatShading: false, transparent: true, opacity: .85, emissive: 0xffffff, emissiveIntensity: .3 });
  for (let i = 0; i < 26; i++) { const b = K.mesh(new T.SphereGeometry(.05 + r() * .07, 10, 8), bm); b.castShadow = false; b.o = [(r() - .5) * 3.2, .5 + r() * .8, (r() - .5) * .3, r() * 6]; scene.add(b); bub.push(b); }
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-1.8, 2.2, 9.6], [-1.2, 2.0, 8.6], [0, 1.0, 3]);
    a.position.set(.2 + Math.sin(t * .8) * .5, 0, 3.75); a.rotation.y = PI; P.reset(a); P.idle(a, t, 0); a.position.y = 0;
    a.parts.armR.rotation.x = -1.4; a.parts.armR.rotation.z = Math.sin(t * 6) * .4; P.brows(a, .3);
    a.updateMatrixWorld(true); const v = new T.Vector3(0, -.62, 0); a.parts.armR.localToWorld(v); sponge.position.copy(v);
    bub.forEach(b => { const [x, y, z, ph] = b.o; b.position.set(x, y + Math.sin(t + ph) * .05, 3.48 + z * .2); b.scale.setScalar(.8 + .2 * Math.sin(t * 3 + ph)); });
    scene.birds(t);
  } };
} }));
// 10. age 20: online until 3 am
S(st => ({ value: 'RM 9,400', status: 'UMUR 20', sub: '3:00 PAGI', caption: 'Umur dua puluh, aku jual barang<br>online sampai pukul tiga pagi.', setup() {
  const scene = nightRoom(), cam = K.camera(48), a = lad(0xf08a3a, 0x3d4a66, 1); a.position.set(0, 0, -.9); a.rotation.y = PI; scene.add(a);
  const ch = K.chair(0x22222a); ch.position.set(0, 0, -.8); scene.add(ch);
  const pings = ['ORDER BARU!', 'ORDER BARU!', 'DAH BAYAR ✓'].map(s => { const l = K.label(s, .32, '#7dffb0'); scene.add(l); return l; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [3.0, 1.7, .6], [2.6, 1.6, .2], [-.3, 1.0, -1.4]);
    scene.boxes.place(0); P.reset(a); a.baseY = -.33; a.position.y = -.33; K.sit(a); a.parts.armL.rotation.x = a.parts.armR.rotation.x = -1.25 + Math.sin(t * 22) * .04;
    a.parts.head.rotation.x = .12; a.parts.eyes.forEach(e => e.scale.y = .45 + ((t % 2.3) < .1 ? -.4 : 0)); P.brows(a, .3);
    pings.forEach((l, i) => { l.position.set(-.25 + i * .2, 1.25 + i * .13, -1.8); l.pop(pop(t, .5 + i * 1.0) * (1 - ramp(t, 1.4 + i * 1.0, .3)) + .001); });
  } };
} }));
// 11. business collapses
S(st => ({ value: (t, k) => 'RM ' + Math.max(0, Math.round(9400 * (1 - smooth(clamp((t - .3) / 2.4))))).toLocaleString('en'), status: 'BANKRAP', statusColor: CORAL, sub: 'JATUH 2 KALI',
  caption: 'Dua kali bisnes aku jatuh.<br>Duit habis.', setup() {
  const scene = nightRoom(), cam = K.camera(50), a = lad(0xf08a3a, 0x3d4a66, 1); scene.add(a);
  scene.children.filter(o => o.isLight && o.color && o.color.getHex() === 0x8fc8ff).forEach(l => l.color.set(0xff5a4a));
  const lb = K.label('RUGI', .7, '#ff5a4a'); scene.add(lb);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.9, 2.0, 2.6], [.7, 1.8, 2.1], [-.8, .7, -2.2]);
    scene.boxes.place(ramp(t, .2, 1.4));
    a.position.set(-.3, 0, -.9); a.rotation.y = .3; P.reset(a); a.baseY = -.62; a.position.y = -.62;
    a.parts.legL.rotation.x = a.parts.legR.rotation.x = -1.5; a.parts.armL.rotation.x = a.parts.armR.rotation.x = -2.6; a.parts.armL.rotation.z = .35; a.parts.armR.rotation.z = -.35; a.parts.head.rotation.x = .45;
    lb.position.set(-1.4, 1.8, -2.4); lb.pop(pop(t, .9) + .001);
  } };
} }));
// 12. people: "kan aku dah cakap"
S(st => ({ value: 'RM 0', status: 'DIEJEK', statusColor: CORAL, sub: 'ORANG KATA', caption: 'Orang kata,<br>"Kan aku dah cakap."', setup() {
  const scene = town({ seed: 8 }); scene.background = K.skyGradient('#5a6270', '#9aa0a8'); scene.fog.color.set(0x8a9098);
  scene.children.filter(o => o.isLight).forEach(l => l.intensity *= .55);
  const cam = K.camera(48), a = lad(0xf08a3a, 0x3d4a66, 1); a.position.set(0, 0, 2.2); a.rotation.y = PI; scene.add(a);
  const r = rng(4), ppl = [];
  for (let i = 0; i < 7; i++) { const p = i === 3 ? abang() : i === 1 ? mak() : randomPerson(r); const ang = -.9 + i * .3; p.position.set(Math.sin(ang) * 2.6, 0, 2.2 - Math.cos(ang) * 2.6); p.lookAt(0, 0, 2.2); p.o = r() * 6; scene.add(p); ppl.push(p); }
  const rain = []; const rm = new T.MeshBasicMaterial({ color: 0xcfd8e8, transparent: true, opacity: .5 });
  for (let i = 0; i < 90; i++) { const d = new T.Mesh(new T.BoxGeometry(.012, .35, .012), rm); d.o = [(r() - .5) * 8, r() * 6, -1 + r() * 6, 8 + r() * 4]; scene.add(d); rain.push(d); }
  const lb = K.label('"KAN AKU DAH CAKAP"', .45, '#ffffff'); scene.add(lb);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.6, 1.9, 5.6], [.4, 1.8, 4.9], [0, 1.2, 0]);
    P.reset(a); P.idle(a, t, 0); a.parts.head.rotation.x = .35; a.parts.armL.rotation.z = -.02; a.parts.armR.rotation.z = .02;
    ppl.forEach((p, i) => { K.idle(p, t + p.o); p.parts.head.rotation.y = Math.sin(t * 2.5 + p.o) * .25; if (i % 2 === 0) p.parts.armR.rotation.x = -1.5; p.parts.mouth.scale.y = 1 + Math.abs(Math.sin(t * 7 + i)) * 4; });
    rain.forEach(d => { const [x, y, z, v] = d.o; d.position.set(x, ((y - t * v) % 6 + 6) % 6, z); });
    lb.position.set(0, 2.6, -.3); lb.pop(pop(t, 1.35) + .001);
  } };
} }));
// 13. gets back up at dawn
S(st => ({ value: 'RM 0', status: 'BANGKIT', statusColor: GOLD, sub: 'CUBA LAGI', caption: 'Aku diam…<br>dan aku bangun balik.', setup() {
  const scene = K.indoor({ wall: 0xd8c8a8, floor: 0x7a5a3a, window: true }); const cam = K.camera(46), a = lad(0xf08a3a, 0x3d4a66, 1); a.position.set(-.4, 0, -1.6); scene.add(a);
  const sun = scene.children.find(o => o.isDirectionalLight); sun.position.set(4, 4, -6); sun.color.set(0xffb070);
  const hemi = scene.children.find(o => o.isHemisphereLight);
  const beam = new T.Mesh(new T.BoxGeometry(2, 3.5, .02), new T.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
  beam.position.set(2, 1.6, -2.6); beam.rotation.set(0, -.6, .35); scene.add(beam);
  const r = rng(2); for (let i = 0; i < 5; i++) { const b = box(.45, .35, .4, 0xc89a5a, -2.8 + i * .5, .17, -3.4); b.rotation.y = r() - .5; scene.add(b); }
  return { scene, camera: cam, update(t, k) {
    const rise = ramp(t, 1.4, 1.2), light = ramp(t, .3, 2.5);
    sun.intensity = lerp(.4, 2.8, light); hemi.intensity = lerp(.4, 1.2, light); beam.material.opacity = .22 * light;
    K.dolly(cam, k, [1.6, .9, 2.6], [1.3, 1.2, 1.9], [-.4, lerp(.5, 1.3, rise), -1.6]);
    P.reset(a); a.rotation.y = .35; a.baseY = lerp(-.62, 0, rise); a.position.y = a.baseY;
    a.parts.legL.rotation.x = a.parts.legR.rotation.x = lerp(-1.5, 0, rise); a.parts.armL.rotation.x = a.parts.armR.rotation.x = lerp(-1.0, 0, rise);
    a.parts.head.rotation.x = lerp(.45, -.1, ramp(t, .8, 1)); P.brows(a, lerp(-.2, .5, rise));
  } };
} }));
// 14. ten years later: car pulls up at the old house
S(st => ({ hud: false, caption: 'Sepuluh tahun kemudian, aku<br>parking depan rumah lama kami.', setup() {
  const scene = kampung(), cam = K.camera(48), car = niceCar(); scene.add(car);
  const m = mak(); m.position.set(-.8, 1.25, -3.6); m.baseY = 1.25; scene.add(m);
  const lt = K.label('10 TAHUN KEMUDIAN', .9, '#ffe2a8'); scene.add(lt);
  return { scene, camera: cam, update(t, k) {
    const e = smooth(clamp(t / 2.4)); car.position.set(0, 0, lerp(18, 1.2, e)); car.rotation.y = PI;
    K.dolly(cam, k, [3.6, 1.4, 9.5], [2.8, 1.6, 8.2], [0, 1.6, -2]);
    K.idle(m, t); m.position.y = 1.25; m.parts.head.rotation.y = .3 * ramp(t, 2, .5);
    lt.position.set(0, 6.6, -4); lt.pop(pop(t, .2) * (1 - ramp(t, 2.6, .5)) + .001);
    scene.birds(t);
  } };
} }));
// 15. key to Mak
S(st => ({ hud: false, caption: 'Aku hulur kunci rumah baru<br>kat Mak.', setup() {
  const scene = kampung(), cam = K.camera(44), car = niceCar(); car.position.set(2.2, 0, 1.2); car.rotation.y = PI; scene.add(car);
  const a = lad(0xf8f8f8, 0x2a2d3a, 1); a.position.set(.75, 0, 1.6); a.rotation.y = -PI / 2 - .2; scene.add(a);
  const m = mak(); m.position.set(-.55, 0, 1.4); m.rotation.y = PI / 2 + .2; scene.add(m);
  const key = keyMesh(); scene.add(key); const sp = sparkles(scene, 10, 9);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.4, 1.6, 6.4], [.2, 1.5, 5.5], [.1, 1.2, 1.5]);
    P.reset(a); P.idle(a, t, 0); P.brows(a, -.2); a.parts.mouth.scale.set(1.5, 1.5, 1);
    const reach = ramp(t, .4, .6); a.parts.armR.rotation.x = -1.4 * reach;
    a.updateMatrixWorld(true); const v = new T.Vector3(0, -.66, .02); a.parts.armR.localToWorld(v); key.position.copy(v); key.rotation.set(0, t * .6, 0);
    sp(t, [v.x, v.y, v.z], .25, ramp(t, .8, .4));
    K.idle(m, t); const sh = ramp(t, 1.2, .3); m.parts.armL.rotation.x = m.parts.armR.rotation.x = -2.5 * sh; m.parts.armL.rotation.z = .45 * sh; m.parts.armR.rotation.z = -.45 * sh; m.parts.head.rotation.x = .1 * sh;
  } };
} }));
// 16. Abah holds the old tin and cries
S(st => ({ hud: false, caption: 'Abah ambil tin biskut lama tu<br>dari tangan aku… dan dia menangis.', setup() {
  const scene = kampung(), cam = K.camera(40), ab = abah(); ab.position.set(0, 0, 1.2); scene.add(ab);
  const tin = biscuitTin(); scene.add(tin); const cry = tears(scene, ab.parts.head);
  const pl = new T.PointLight(0xffc080, 3, 4); pl.position.set(.6, 2, 2.6); scene.add(pl);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.55, 3.9], [.15, 1.5, 3.2], [0, 1.35, 1.2]);
    K.idle(ab, t); ab.parts.head.rotation.y = 0; const hold = ramp(t, .2, .6);
    ab.parts.armL.rotation.x = ab.parts.armR.rotation.x = -1.0 * hold; ab.parts.armL.rotation.z = .35 * hold; ab.parts.armR.rotation.z = -.35 * hold;
    tin.position.set(0, lerp(.55, 1.02, hold), 1.2 + .45 * hold); tin.rotation.x = .35;
    const sob = ramp(t, 2.6, .5); ab.parts.head.rotation.x = .3 + Math.sin(t * 9) * .03 * sob; ab.parts.eyes.forEach(e => e.scale.y = lerp(1, .3, sob)); ab.parts.mouth.scale.set(1.2, 1 + sob * 2.5, 1);
    cry(t, sob);
  } };
} }));
// 17–18. finale on the hill at sunset
function hill(o, withFamily) { return () => {
  const scene = kampung(), cam = K.camera(50);
  scene.add(K.mesh(new T.SphereGeometry(4, 20, 12, 0, PI * 2, 0, PI / 2), K.mat(0x6a9a4a), 0, -2.6, 5)).scale.set(2, 1, 1.2);
  const sunM = K.mesh(new T.SphereGeometry(5, 24, 16), new T.MeshBasicMaterial({ color: 0xffd9a0, fog: false }), 0, 10, -90); scene.add(sunM);
  const a = lad(0xf8f8f8, 0x2a2d3a, 1); a.position.set(0, 1.35, 5); a.rotation.y = PI; scene.add(a);
  const fam = [abah(), mak(), abang()]; fam.forEach((p, i) => { p.position.set([-.9, .9, 1.7][i], 1.32, 5.2); p.rotation.y = PI; scene.add(p); });
  return { scene, camera: cam, update(t0, k) {
    const t = t0 + o, j = ramp(t, 3.8, 1.2);
    const e = smooth(t / 8.4); cam.position.set(lerp(.8, 0, e), lerp(2.9, 3.6, e), lerp(12.5, 17, e)); cam.lookAt(0, lerp(2.6, 3.4, e), 3);
    P.reset(a); a.baseY = 1.35; P.idle(a, t, 0); a.position.y = 1.35;
    fam.forEach((p, i) => { K.idle(p, t + i); p.position.y = 1.32; const show = withFamily ? smooth(clamp((t - 3.6 - i * .25) / .8)) : 0; p.visible = show > .02; p.position.z = lerp(7.5, 5.2, show); });
    if (withFamily) { fam[0].parts.armL.rotation.z = 1.1 * j; fam[0].parts.armL.rotation.x = -.3 * j; }
    scene.birds(t);
  } };
}; }
S(st => ({ hud: false, caption: 'Kalau orang tak percaya<br>dengan mimpi kau, tak apa.', setup: hill(0, false) }));
S(st => ({ hud: false, caption: 'Kau cuma perlu percaya… cukup kuat<br>untuk semua orang.', capOut: .05, setup: hill(B[17] - B[16], true) }));
