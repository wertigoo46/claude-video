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
const B0 = [0, 2.30, 3.75, 5.55, 9.40, 10.95, 12.57, 14.62, 18.10, 19.88, 22.84, 25.05, 27.80, 29.70];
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


// ---------- TikTok cover (one still) ----------
const css = document.createElement('style'); css.textContent = `
#thumbT{position:absolute;left:0;right:0;top:calc(var(--u)*165px);text-align:center;font-family:Inter,"Helvetica Neue",Arial,sans-serif;font-weight:900;
 line-height:1.0;letter-spacing:-.01em;text-transform:uppercase;paint-order:stroke fill;-webkit-text-stroke:calc(var(--u)*10px) #111;filter:drop-shadow(0 calc(var(--u)*6px) calc(var(--u)*10px) rgba(0,0,0,.5))}
#thumbT .a{display:block;color:#fff;font-size:calc(var(--u)*62px)}
#thumbT .b{display:block;color:#ffd320;font-size:calc(var(--u)*92px);margin-top:calc(var(--u)*6px)}
#thumbT .c{display:inline-block;margin-top:calc(var(--u)*22px);background:#e02424;color:#fff;-webkit-text-stroke:0;font-size:calc(var(--u)*40px);padding:.18em .5em;border-radius:.3em;transform:rotate(-3deg)}`;
document.head.appendChild(css);
const tt = document.createElement('div'); tt.id = 'thumbT';
tt.innerHTML = '<span class="a">What if semua orang</span><span class="b">boleh terbang?</span><span class="c">KAIN PELIKAT TERBANG 😂</span>';
document.getElementById('stage').appendChild(tt);

K.shot({ dur: 1, hud: false, setup() {
  const scene = town({ seed: 7 }), cam = K.camera(55);
  const tr = traffic(scene, { seed: 21, n: 24, y0: 4.6, rows: 3, z0: -4, speed: .35, spacing: 2.0, rowGap: 1.3 });
  const g = guy(); g.position.set(-.3, 0, 5.6); g.rotation.y = 0; scene.add(g);
  const pk = pakcik(), w = flyer(pk); w.rotation.y = -PI / 2; w.piv.rotation.x = PI / 2 - .25; scene.add(w);
  const sar = pk.sarong; pk.remove(sar); scene.add(sar);
  const cen = K.sign('SENSOR', 1.2, .4, { bg: '#111111', color: '#ffffff' }); scene.add(cen);
  const h = hornLabel(scene, 'PON! PON!', [-1.6, 2.9, 2.5], '#ffd320', 1.0);
  return { scene, camera: cam, update(t) {
    cam.position.set(0, 1.2, 9.6); cam.lookAt(0, 4.6, 0);
    tr(1.2); scene.birds(1);
    P.reset(g); P.brows(g, -.9); g.parts.mouth.scale.set(1.1, 9, 1); g.parts.head.rotation.x = -.35; g.parts.head.rotation.y = .15;
    g.parts.armR.rotation.x = -2.7; g.parts.armR.rotation.z = .35; g.parts.armL.rotation.z = -.5;
    w.position.set(.5, 3.75, 2.4); flyPose(pk, .5, 1, true); pk.parts.legL.rotation.x = .4; pk.parts.legR.rotation.x = -.3; pk.parts.head.rotation.y = -.5;
    pk.updateMatrixWorld(true);
    const c = new T.Vector3(0, .72, 0); pk.localToWorld(c); cen.position.copy(c).add(new T.Vector3(0, 0, .5)); cen.lookAt(cam.position);
    sar.position.set(-1.5, 4.0, 3.0); sar.rotation.set(1.2, .5, 2.2);
    h.pop(1);
  } };
} });
