/* HIGH-POLY style patch: runs before the episode's shots. Raises segment counts, rounds box edges,
   turns off flat shading and sharpens shadows, without touching studio3d/kit.js. */
(() => {
  const T = THREE, V = new T.Vector3(), N = new T.Vector3();
  const up = (n, mul, min, keep = 4) => (n == null ? min : n <= keep ? n : Math.max(Math.round(n * mul), min));
  // rounded box (from three/examples RoundedBoxGeometry, simplified UVs kept from the box)
  const OBox = T.BoxGeometry;
  class RBox extends OBox {
    constructor(w, h, d, r) {
      const s = 7; super(1, 1, 1, s, s, s);
      const g2 = this.toNonIndexed(); this.index = null;
      this.attributes.position = g2.attributes.position; this.attributes.normal = g2.attributes.normal; this.attributes.uv = g2.attributes.uv;
      const half = .5 / s, bx = new T.Vector3(w, h, d).divideScalar(2).subScalar(r);
      const p = this.attributes.position.array, nn = this.attributes.normal.array;
      for (let i = 0; i < p.length; i += 3) {
        V.fromArray(p, i); N.copy(V);
        N.x -= Math.sign(N.x) * half; N.y -= Math.sign(N.y) * half; N.z -= Math.sign(N.z) * half; N.normalize();
        p[i] = bx.x * Math.sign(V.x) + N.x * r; p[i + 1] = bx.y * Math.sign(V.y) + N.y * r; p[i + 2] = bx.z * Math.sign(V.z) + N.z * r;
        nn[i] = N.x; nn[i + 1] = N.y; nn[i + 2] = N.z;
      }
      this.parameters = { width: w, height: h, depth: d };
    }
  }
  T.BoxGeometry = class extends OBox {
    constructor(w = 1, h = 1, d = 1, ws, hs, ds) {
      const m = Math.min(w, h, d);
      if (ws > 1 || hs > 1 || ds > 1 || m < .02 || Math.max(w, h, d) > 60) { super(w, h, d, ws, hs, ds); return; }
      return new RBox(w, h, d, Math.min(m * .2, .07));
    }
  };
  const OC = T.CylinderGeometry;
  T.CylinderGeometry = class extends OC { constructor(a, b, h, rs, hs, o, ts, tl) { super(a, b, h, up(rs, 4, 40), hs, o, ts, tl); } };
  const OCo = T.ConeGeometry;
  T.ConeGeometry = class extends OCo { constructor(r, h, rs, hs, o, ts, tl) { super(r, h, up(rs, 4, 40), hs, o, ts, tl); } };
  const OS = T.SphereGeometry;
  T.SphereGeometry = class extends OS { constructor(r, ws, hs, a, b, c, d) { super(r, up(ws, 4, 64, 2), up(hs, 4, 48, 1), a, b, c, d); } };
  const OT = T.TorusGeometry;
  T.TorusGeometry = class extends OT { constructor(r, t, rs, ts, arc) { super(r, t, up(rs, 3, 24, 2), up(ts, 4, 72, 3), arc); } };
  const OCa = T.CapsuleGeometry;
  T.CapsuleGeometry = class extends OCa { constructor(r, l, cs, rs) { super(r, l, Math.max(cs || 4, 10), Math.max(rs || 8, 40)); } };
  const ORi = T.RingGeometry;
  T.RingGeometry = class extends ORi { constructor(i, o, ts, ps, a, b) { super(i, o, up(ts, 3, 72, 6), ps, a, b); } };
  const OCi = T.CircleGeometry;
  T.CircleGeometry = class extends OCi { constructor(r, s, a, b) { super(r, up(s, 3, 64, 6), a, b); } };
  // icosahedron blobs (tree crowns, rocks, bushes): subdivide and add a gentle organic wobble
  const OI = T.IcosahedronGeometry;
  T.IcosahedronGeometry = class extends OI {
    constructor(r = 1, det = 0) {
      if (det >= 2) { super(r, det); return; }
      super(r, 4);
      const p = this.attributes.position.array, nn = this.attributes.normal.array;
      for (let i = 0; i < p.length; i += 3) {
        V.fromArray(p, i).normalize();
        const k = 1 + .07 * Math.sin(V.x * 5.1 + V.y * 2.3) * Math.cos(V.z * 4.7 - V.y * 1.9) + .03 * Math.sin(V.x * 11 + V.z * 9);
        p[i] = V.x * r * k; p[i + 1] = V.y * r * k; p[i + 2] = V.z * r * k;
        nn[i] = V.x; nn[i + 1] = V.y; nn[i + 2] = V.z;
      }
    }
  };
  T.DodecahedronGeometry = class extends T.IcosahedronGeometry { constructor(r = 1, det = 0) { super(r, det); } };
  // smooth shading on every lit material
  ['MeshStandardMaterial', 'MeshLambertMaterial', 'MeshPhongMaterial', 'MeshPhysicalMaterial'].forEach(n => {
    const O = T[n];
    T[n] = class extends O { constructor(p) { super(p); this.flatShading = false; } };
  });
  // (shadows + posing hook installed at the end)
  // ---------- articulated people: real elbows and knees, neck, nose, ears, shoulder joints ----------
  const KZ = KAZ, basePerson = KZ.person, X = new T.Vector3(1, 0, 0);
  function jointify(g) {
    const p = g.parts, sk = p.head.children[0];
    for (const n of ['armL', 'armR', 'legL', 'legR']) {
      const piv = p[n], c = piv.children[0], arm = n[0] === 'a', len = arm ? .58 : .8, J = arm ? .29 : .4, r = c.geometry.parameters.radiusTop, m = c.material;
      c.geometry = new T.CylinderGeometry(r, r * .96, J + .01, 40); c.position.y = -J / 2;
      const lo = KZ.mesh(new T.CylinderGeometry(r * .96, r * .88, len - J, 40), m, 0, -J - (len - J) / 2, 0);
      const ball = KZ.mesh(new T.SphereGeometry(r * .97, 32, 24), m, 0, -J, 0);
      piv.add(lo, ball); const own = new Set([c, ball]);
      if (arm) { const sh = KZ.mesh(new T.SphereGeometry(r * 1.08, 32, 24), m, 0, -.005, 0); piv.add(sh); own.add(sh); piv.userData.sh = sh; }
      piv.userData.jt = { J, own, arm };
    }
    const neck = KZ.mesh(new T.CylinderGeometry(.085, .095, .16, 40), sk.material, 0, 1.47, 0); g.add(neck);
    const nose = KZ.mesh(new T.SphereGeometry(.03, 32, 24), sk.material, 0, .195, .238); nose.scale.set(.9, 1.15, .85); p.head.add(nose);
    const ears = [-1, 1].map(sx => { const e = KZ.mesh(new T.SphereGeometry(.05, 32, 24), sk.material, sx * .236, .225, -.005); e.scale.set(.45, 1, .75); p.head.add(e); return e; });
    g.userData.hp = { neck, nose, ears };
    return g;
  }
  KZ.person = (...a) => jointify(basePerson(...a));
  const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  // undo last frame's adjustment unless the shot set a new value itself
  const baseOf = (o, key, cur) => { const u = o.userData; return (u[key + 'O'] !== undefined && Math.abs(cur - u[key + 'O']) < 1e-9) ? u[key + 'B'] : cur; };
  function bendLimb(piv, bend, comp) {
    const u = piv.userData, jt = u.jt, J = jt.J;
    const bx = baseOf(piv, 'rx', piv.rotation.x); u.rxB = bx; piv.rotation.x = bx + comp; u.rxO = piv.rotation.x;
    const cs = Math.cos(bend), sn = Math.sin(bend);
    for (const ch of piv.children) {
      if (jt.own.has(ch)) continue;
      const cu = ch.userData;
      if (!cu.hb || !cu.hbO || !ch.position.equals(cu.hbO) || Math.abs(ch.rotation.x - cu.hbRO) > 1e-9) {
        if (ch.position.y > -J * .9) { cu.hb = null; continue; }
        cu.hb = ch.position.clone(); cu.hbR = ch.rotation.x;
      }
      const y = cu.hb.y + J, z = cu.hb.z;
      ch.position.set(cu.hb.x, -J + y * cs - z * sn, y * sn + z * cs); ch.rotation.x = cu.hbR + bend;
      cu.hbO = ch.position.clone(); cu.hbRO = ch.rotation.x;
    }
  }
  function pose(g) {
    const p = g.parts, hp = g.userData.hp, sk = p.head.children[0];
    hp.neck.material = hp.nose.material = sk.material; hp.ears.forEach(e => { e.material = sk.material; e.visible = p.head.children[2].visible; });
    [p.armL, p.armR].forEach(a => { a.userData.sh.visible = p.head.children[2].visible; });
    const y = g.position.y, lying = Math.abs(g.rotation.x) > 1;
    for (const n of ['armL', 'armR', 'legL', 'legR']) {          // explicit bend set by the shot this frame (IK / kneel)
      const u = p[n].userData; if (u.bend === undefined) continue;
      bendLimb(p[n], u.bend, u.comp || 0); u.done = true; delete u.bend; delete u.comp;
    }
    for (const n of ['armL', 'armR']) {
      if (p[n].userData.done) { p[n].userData.done = false; continue; }
      const a = baseOf(p[n], 'rx', p[n].rotation.x), b = lying ? .12 : Math.min(.7, .16 + .45 * Math.max(0, -a) + .1 * Math.max(0, a));
      bendLimb(p[n], -b, b / 2);
    }
    for (const n of ['legL', 'legR']) {
      if (p[n].userData.done) { p[n].userData.done = false; continue; }
      const l = baseOf(p[n], 'rx', p[n].rotation.x);
      if (!lying && l < -1.1 && y < -.2 && y > -.48) bendLimb(p[n], Math.max(0, -l - .08), 0);           // chair: shins hang down
      else if (!lying && l < -1.1 && y <= -.48) bendLimb(p[n], .75, -.375);                              // floor: knees up
      else { const k = lying ? .1 : .05 + .75 * Math.abs(l) * (l > 0 ? 1.3 : .8); bendLimb(p[n], Math.min(k, 1.1), -Math.min(k, 1.1) / 2); }
    }
  }
  // three r160 defines render() per instance, so hook in through Scene.onBeforeRender (runs before shadows are drawn)
  const OScene = T.Scene;
  function hook(renderer, scene) {
    scene.traverse(o => {
      if (o.parts && o.userData.hp) pose(o);
      if (o.isLight && o.castShadow && o.shadow && o.shadow.mapSize.x < 4096 && !o.isPointLight) {
        o.shadow.mapSize.set(4096, 4096); if (o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } }
    });
    scene.updateMatrixWorld();
  }
  T.Scene = class extends OScene { constructor() { super(); this.onBeforeRender = hook; } };
})();

/* "Basikal Merah — Episod Akhir" — 9:16, cut to the voiceover (120.7 s). Mystery / horror, high-poly. Hook formula: cold open, re-hook every few seconds. */
const K = KAZ, T = K.THREE, PI = Math.PI;
const { ramp, pop, lerp, clamp, smooth, rng, box, cyl, ball } = K;
K.config({ hud: false, capIn: .06, capOut: .12 });

(() => {
  const cap = document.getElementById('cap'); cap.style.bottom = 'calc(var(--u)*300px)'; cap.style.fontSize = 'calc(var(--u)*34px)';
  cap.style.left = cap.style.right = '5%';
})();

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
  { const ms = K.mesh(new T.CapsuleGeometry(.013, .1, 6, 16), K.mat(0xd8d8d8, { roughness: .9 }), 0, .153, .226); ms.rotation.z = PI / 2; ms.scale.z = .7; p.parts.head.add(ms); }                  // misai putih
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
  // tudung: one smooth shell with a clean oval face opening, edged by a neat inner band (anak tudung)
  h.children[1].visible = h.children[2].visible = false;               // hide the person's hair caps (they poked through the opening)
  const tm = K.mat(0x6a4fb0, { flatShading: false, side: T.DoubleSide });
  const AX = .56, CY = -.16, AY = .62, R = .262, SC = [1.04, 1.13, 1.04];
  const inO = (x, y, z) => z > 0 && (x / AX) ** 2 + ((y - CY) / AY) ** 2 < 1;
  const sg = new T.SphereGeometry(1, 96, 72, 0, 2 * PI, 0, PI * .86), pa = sg.attributes.position, ix = sg.index.array, ins = [];
  for (let i = 0; i < pa.count; i++) ins.push(inO(pa.getX(i), pa.getY(i), pa.getZ(i)));
  const keep = [];
  for (let i = 0; i < ix.length; i += 3) if (!(ins[ix[i]] && ins[ix[i + 1]] && ins[ix[i + 2]])) keep.push(ix[i], ix[i + 1], ix[i + 2]);
  for (let i = 0; i < pa.count; i++) if (ins[i]) {                     // snap edge vertices onto the oval so the opening edge is smooth
    const x = pa.getX(i), y = pa.getY(i) - CY, a = Math.atan2(y / AY, x / AX), nx = AX * Math.cos(a), ny = CY + AY * Math.sin(a);
    pa.setXYZ(i, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
  }
  sg.setIndex(keep); sg.computeVertexNormals();
  const shell = K.mesh(sg, tm, 0, .25, -.005); shell.scale.set(R * SC[0], R * SC[1], R * SC[2]); shell.castShadow = false; h.add(shell);
  const rim = []; for (let i = 0; i < 128; i++) { const a = i / 128 * 2 * PI, x = AX * Math.cos(a), y = CY + AY * Math.sin(a);
    rim.push(new T.Vector3(x * R * SC[0], y * R * SC[1], Math.sqrt(1 - x * x - y * y) * R * SC[2])); }
  const band = K.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(rim, true), 160, .014, 12, true), K.mat(0x4e3590, { flatShading: false, roughness: .7 }), 0, .25, -.005);
  band.castShadow = false; h.add(band);
  const bell = [[.14, .02], [.21, -.01], [.29, -.035], [.37, -.075], [.425, -.14], [.45, -.21], [.46, -.27], [.452, -.29]].map(([r, y]) => new T.Vector2(r, y));
  const drape = K.mesh(new T.LatheGeometry(bell, 64), tm, 0, 0, 0); drape.scale.set(1.12, 1, .82); drape.castShadow = false; drape.position.y = 1.5; p.add(drape);   // on the body, so a head turn does not swing it into the shoulders   // soft drape over the shoulders
  h.children[0].receiveShadow = false;                                  // no hard shadow wedge across the face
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
  reset(g) { const p = g.parts; ['legL', 'legR', 'armL', 'armR', 'head'].forEach(n => p[n].rotation.set(0, 0, 0)); p.torso.rotation.set(0, 0, 0); g.position.y = g.baseY; P.brows(g, 0); const ao = g.armOut ? g.armOut() : 0; p.armL.rotation.z = -ao; p.armR.rotation.z = ao; },
  idle(g, t, look = .2) { const p = g.parts; g.position.y = g.baseY + Math.sin(t * 2.2) * .008; p.head.rotation.y += Math.sin(t * .8) * look; const ao = g.armOut ? g.armOut() : 0; p.armL.rotation.z = -.06 - ao + Math.sin(t * 2.2) * .02; p.armR.rotation.z = .06 + ao - Math.sin(t * 2.2) * .02;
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


// ================= Episod Akhir builders =================
/** Abah with three neat lower-body modes: 'stand' (sarong tube + legs), 'sit' (on a bed edge: sarong drapes to the floor),
 *  'sila' (cross-legged on the floor). Legs are hidden when sitting, so nothing pokes through the cloth. */
function fixKopiah(p) { p.parts.head.children.filter(o => o.geometry && o.geometry.type === 'CylinderGeometry' && o.geometry.parameters.radiusTop === .215).forEach(o => { o.geometry = new T.CylinderGeometry(.226, .238, .15, 48); o.position.y = .49; o.scale.y = 1.25; }); return p; }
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
function restKnee(p, arm) { const s = arm === 'armL' ? -1 : 1; p.updateMatrixWorld(true); reach(p, arm, p.localToWorld(V3(s * .2, 1.115, .4))); }
function abahSila(p, t, raise = 1) { p.mode('sila'); P.reset(p); p.position.y = p.baseY + Math.sin(t * 1.6) * .004;
  const r = smooth(raise); p.parts.armL.rotation.x = p.parts.armR.rotation.x = lerp(p.restA || -.55, -1.25, r); p.parts.armL.rotation.z = lerp(.15, .32, r); p.parts.armR.rotation.z = -lerp(.15, .32, r); }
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
  p.parts.head.add(cyl(.215, .225, .15, 0x15151a, 0, .47, -.01, 14)); { const ms = K.mesh(new T.CapsuleGeometry(.013, .1, 6, 16), K.mat(0xd8d8d8, { roughness: .9 }), 0, .153, .226); ms.rotation.z = PI / 2; ms.scale.z = .7; p.parts.head.add(ms); }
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

// ================= Basikal Merah builders =================
const MOODS = {
  dawn: { skyTop: '#6f7f96', skyBottom: '#d6dcdf', fog: 0xc4ccd2, fogNear: 5, fogFar: 34, sunPos: [-6, 7, -8], grass: 0x5a8a44 },
  dusk: { skyTop: '#2a2f5a', skyBottom: '#e8875a', fog: 0x9a6a5a, fogNear: 8, fogFar: 46, sunPos: [10, 4, -12], grass: 0x4f7a3a },
  night: { skyTop: '#060a18', skyBottom: '#18223e', fog: 0x0c1222, fogNear: 5, fogFar: 30, sunPos: [-6, 9, -6], grass: 0x2a3a2a },
};
/** the kampung river: near bank (top y 0, edge z -1), water at y -.12 (z -1..-6), far bank; kampung path along z 2.5 */
function riverScene(mood = 'dawn') {
  const M = MOODS[mood], scene = K.outdoor({ skyTop: M.skyTop, skyBottom: M.skyBottom, fog: M.fog, fogNear: M.fogNear, fogFar: M.fogFar, sunPos: M.sunPos, range: 14 });
  scene.children.filter(o => o.isMesh && o.geometry.type === 'PlaneGeometry').forEach(o => o.visible = false);
  if (mood === 'dusk') scene.children.filter(o => o.isLight).forEach(l => { if (l.isDirectionalLight) { l.color.set(0xffb070); l.intensity *= .8; } });
  else if (mood === 'night') { scene.children.filter(o => o.isLight).forEach(l => { if (l.isDirectionalLight) { l.color.set(0x8fa8ff); l.intensity *= .3; l.castShadow = false; } else { l.color.set(0x4a5c90); l.groundColor.set(0x141826); l.intensity *= .85; } }); nightSky(scene); }
  else scene.children.filter(o => o.isLight).forEach(l => l.intensity *= .8);
  scene.add(box(120, 2, 40, M.grass, 0, -1, 19)); scene.add(box(120, .45, .3, 0x5a4532, 0, -.24, -1.05));
  scene.add(box(120, 2, 40, new T.Color(M.grass).multiplyScalar(.9).getHex(), 0, -1, -26)); scene.add(box(120, .45, .3, 0x5a4532, 0, -.24, -5.95));
  scene.add(box(120, .2, 5.4, 0x1f2a26, 0, -1.4, -3.5));
  const water = new T.Mesh(new T.PlaneGeometry(120, 5), new T.MeshStandardMaterial({ color: mood === 'dusk' ? 0x4a4a5a : mood === 'night' ? 0x16222e : 0x3a5862, transparent: true, opacity: .8, roughness: .12, metalness: .35 }));
  water.rotation.x = -PI / 2; water.position.set(0, -.12, -3.5); scene.add(water);
  scene.add(box(120, .02, 1.4, 0xa08a6a, 0, .01, 2.5));                       // kampung path
  const r = rng(mood === 'dusk' ? 31 : 17);
  for (let i = 0; i < 46; i++) { const x = -28 + i * 1.25 + r() * .6; if (Math.abs(x + .6) < 1.6) continue;   // reeds along the water
    const g = new T.Group(); for (let j = 0; j < 5; j++) { const c = cyl(.012, .018, .5 + r() * .5, 0x6a8a3a, (r() - .5) * .25, .35, (r() - .5) * .15, 4); c.rotation.z = (r() - .5) * .3; g.add(c); } g.position.set(x, 0, -.85 - r() * .2); scene.add(g); }
  for (let i = 0; i < 30; i++) { const x = -26 + i * 1.8 + r(); const g = new T.Group(); for (let j = 0; j < 4; j++) { const c = cyl(.012, .018, .6 + r() * .5, 0x5a7a34, (r() - .5) * .3, .4, (r() - .5) * .2, 4); c.rotation.z = (r() - .5) * .3; g.add(c); } g.position.set(x, 0, -6.2 - r() * .3); scene.add(g); }
  for (let i = 0; i < 10; i++) scene.add(K.mesh(new T.DodecahedronGeometry(.12 + r() * .14, 0), K.mat(0x7a7a72), -10 + r() * 20, -.05, -1.15 - r() * .3));
  [[-6, 5.5, 1.4], [-11, 4.6, 1.6], [10.5, 3.6, 1.3], [12, 4.4, 1.5], [-16, 6, 1.7], [17, 6.2, 1.6], [-4, -8.5, 1.5], [5, -9, 1.7], [-12, -9.5, 1.6], [14, -10, 1.5]].forEach(([x, z, s], i) => scene.add(K.tree(x, z, s, i + 80)));
  for (let i = 0; i < 5; i++) { const pm = new T.Group(); pm.add(cyl(.12, .16, 5, 0x8a6a42, 0, 2.5, 0, 6)); for (let j = 0; j < 6; j++) { const lg = new T.Group(); lg.add(box(1.8, .05, .35, 0x4f8a35, .8, 5, 0)); lg.rotation.y = j * PI / 3; lg.rotation.z = -.35; pm.add(lg); } pm.position.set([-8.5, 9.5, -19, 20, 2.5][i], 0, [-11, -12, -14, -15, -16][i]); scene.add(pm); }
  oldHouse(scene, -13, -15); oldHouse(scene, 11, -17);
  const boat = new T.Group(); boat.add(box(2.2, .22, .6, 0x6a4428, 0, 0, 0)); boat.add(box(.08, .2, .6, 0x5a3820, -1.1, .1, 0)); boat.add(box(.5, .05, .55, 0x5a3820, .3, .12, 0)); boat.position.set(6.5, -.08, -3.2); boat.rotation.y = .3; scene.add(boat);
  const pole = cyl(.03, .03, 2, 0x5a3c28, 6.8, .6, -2.4, 5); pole.rotation.z = .4; scene.add(pole);
  const mist = [], mm = new T.MeshBasicMaterial({ color: mood === 'dusk' ? 0xe0b090 : mood === 'night' ? 0x8a9ac0 : 0xeef2f4, transparent: true, opacity: mood === 'dusk' ? .08 : mood === 'night' ? .07 : .2, depthWrite: false, fog: false });
  for (let i = 0; i < 9; i++) { const p = new T.Mesh(new T.PlaneGeometry(9, 2.2), mm); p.rotation.x = -PI / 2; p.position.set(-14 + i * 3.5, .15 + (i % 3) * .2, -2.5 - (i % 4) * 1.2); p.o = r() * 6; scene.add(p); mist.push(p); }
  const rings = []; for (let i = 0; i < 6; i++) { const ring = new T.Mesh(new T.RingGeometry(.2, .23, 32), new T.MeshBasicMaterial({ color: 0xdfe8ec, transparent: true, opacity: .3, depthWrite: false })); ring.rotation.x = -PI / 2; ring.o = [r() * 10 - 5, -2 - r() * 3, r()]; scene.add(ring); rings.push(ring); }
  scene.tick = t => { mist.forEach((p, i) => { p.position.x = -14 + i * 3.5 + Math.sin(t * .15 + p.o) * 1.2; });
    rings.forEach(ring => { const k = (t * .35 + ring.o[2]) % 1; ring.position.set(ring.o[0], -.11, ring.o[1]); ring.scale.setScalar(.3 + k * 2.5); ring.material.opacity = .35 * (1 - k); }); };
  return Object.assign(scene, { water });
}
/** the old red bicycle (scale 1.25): bell, reflector, kickstand, lean; .sticker = the 1998 school sticker under the seat */
function stickerTex() {
  const c = document.createElement('canvas'); c.width = 320; c.height = 200; const g = c.getContext('2d');
  g.fillStyle = '#e9e0c6'; g.beginPath(); g.roundRect(4, 4, 312, 192, 18); g.fill(); g.strokeStyle = '#1f3f7a'; g.lineWidth = 8; g.stroke();
  g.fillStyle = '#1f3f7a'; g.beginPath(); g.arc(62, 100, 42, 0, 2 * PI); g.fill(); g.fillStyle = '#e8c56a'; g.beginPath(); g.moveTo(62, 66); g.lineTo(90, 100); g.lineTo(62, 134); g.lineTo(34, 100); g.closePath(); g.fill();
  g.fillStyle = '#1f3f7a'; g.font = '800 22px Inter, Arial'; g.textAlign = 'left'; g.fillText('SEKOLAH', 116, 58); g.fillText('KEBANGSAAN', 116, 84);
  g.fillStyle = '#b8302a'; g.font = '900 76px Inter, Arial'; g.fillText('1998', 112, 164);
  g.globalCompositeOperation = 'destination-out'; const r = rng(5); for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(r() * 320, r() < .5 ? r() * 18 : 200 - r() * 18, 4 + r() * 10, 0, 2 * PI); g.fill(); }
  g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(120,90,40,.25)'; for (let i = 0; i < 40; i++) g.fillRect(r() * 320, r() * 200, 3 + r() * 20, 2);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
function redBike() {
  const b = bicycle(0xc42a2a); b.scale.setScalar(1.25);
  b.children.filter(o => o.isMesh && o.material && o.material.color && o.material.color.getHex() === 0xc42a2a).forEach(o => { o.material = K.mat(0xc42a2a, { flatShading: false, metalness: .35, roughness: .3 }); });
  b.add(K.mesh(new T.CylinderGeometry(.03, .03, .025, 16), K.mat(0xd8d8de, { metalness: .9, roughness: .2, flatShading: false }), .3, .73, -.12));     // bell
  b.add(box(.03, .05, .06, 0xff3a2a, -.5, .52, 0, { emissive: 0x6a0a00, emissiveIntensity: .6 }));                                              // rear reflector
  const ks = cyl(.01, .01, .3, 0x333333, -.08, .16, .08, 4); ks.rotation.x = -.35; b.add(ks);
  b.add(box(.2, .012, .14, 0xb0b0b8, -.5, .5, 0)); b.add(cyl(.008, .008, .25, 0xb0b0b8, -.42, .38, 0, 4));                                        // rear carrier
  const st = new T.Mesh(new T.PlaneGeometry(.11, .07), new T.MeshStandardMaterial({ map: stickerTex(), transparent: true, roughness: .7, side: T.DoubleSide }));
  st.position.set(-.085, .44, .024); st.rotation.z = -.2; b.add(st); b.sticker = st;
  b.rotation.x = -.1; return b;
}
/** wet patch + drops falling from a tyre */
function dripper(scene, at, n = 5) {
  const m = K.mat(0x9fd0e8, { flatShading: false, transparent: true, opacity: .85, emissive: 0x2a5a7a, emissiveIntensity: .3 }), list = [];
  for (let i = 0; i < n; i++) { const d = K.mesh(new T.SphereGeometry(.007, 8, 6), m); d.scale.y = 1.7; scene.add(d); list.push(d); }
  const pud = K.mesh(new T.CylinderGeometry(.22, .22, .004, 24), K.mat(0x23303a, { flatShading: false, roughness: .05, metalness: .6 }), at[0], .004, at[2]); pud.scale.z = .6; scene.add(pud);
  return t => list.forEach((d, i) => { const k = (t * .9 + i / n) % 1; d.position.set(at[0] + (i - n / 2) * .03, at[1] * (1 - k * k), at[2] + (i % 2 - .5) * .03); });
}
/** narrator: secondary-school boy (white shirt, dark green trousers) */
const aku = () => trim(lad(0xf6f6f2, 0x2a4a3a, .82), { collar: 0xe4e4e0, placket: 0xebebe6, buttons: 0xd0d0cc, cuff: 0xe4e4e0 });
/** the boy from 1998: pale, wet, primary-school uniform; ghostly */
function ghostBoy(op = .85) {
  const p = lad(0xe8e8e0, 0x24345a, .7); p.parts.head.children[0].material = K.mat(0xa89a8c, { flatShading: false });
  p.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = op; o.castShadow = false; } });
  p.setOp = a => p.traverse(o => { if (o.isMesh) o.material.opacity = op * a; }); return p;
}
/** Pak Mat: white kopiah haji, grey beard, brown baju melayu, sarong, tasbih */
function pakMat() {
  const p = browsOn(K.person({ shirt: 0x8a6a4a, pants: 0x3a3a44, skin: 0xa8744e, hair: 0xdedede }));
  p.parts.head.add(cyl(.215, .225, .18, 0xf4f4f0, 0, .5, -.01, 16)); p.parts.head.add(box(.13, .03, .03, 0xdedede, 0, .17, .235));
  const brd = K.mesh(new T.SphereGeometry(.11, 12, 8), K.mat(0xdedede), 0, .06, .17); brd.scale.set(1.2, .9, .6); p.parts.head.add(brd);
  p.add(K.mesh(new T.CylinderGeometry(.3, .36, .8, 18, 1, true), K.mat(0x3a4a6a, { side: T.DoubleSide }), 0, .45, 0));
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; p.parts.armR.add(K.mesh(new T.SphereGeometry(.014, 6, 5), K.mat(0x3a2418), Math.cos(a) * .05, -.68 + Math.sin(a) * .05, .05)); }
  trim(p, { collar: 0x7a5a3a, mandarin: true, buttons: 0xe8c56a, cuff: 0x7a5a3a }); return fixKopiah(p);
}
/** kedai runcit interior: counter, packed shelves, fridge, sweet jars, tube light, fan */
function runcit() {
  const scene = K.indoor({ wall: 0xd8c8a0, floor: 0x8a7a6a, window: false }); scene.background = new T.Color(0x2a241c);
  scene.children.filter(o => o.isLight).forEach(l => l.intensity *= .7);
  const r = rng(9), cols = [0xd0302a, 0x2f6fb8, 0xf2c84a, 0x4f9a3a, 0xf08a3a, 0x8a5ab0, 0xf2f2f2, 0x2a9a9a];
  for (const x of [-2.6, -.6, 1.4]) { const sh = new T.Group(); sh.position.set(x, 0, -3.75); scene.add(sh); sh.add(box(1.8, 2.4, .4, 0x7a5a3a, 0, 1.2, 0));
    for (let s = 0; s < 5; s++) { sh.add(box(1.7, .03, .38, 0x5a3e26, 0, .3 + s * .45, .02)); let xx = -.8;
      while (xx < .78) { const w = .08 + r() * .1, h = .14 + r() * .2, c = cols[Math.floor(r() * cols.length)]; if (r() < .3) sh.add(cyl(w / 2, w / 2, h, c, xx + w / 2, .32 + s * .45 + h / 2, .05, 10)); else sh.add(box(w, h, .2, c, xx + w / 2, .32 + s * .45 + h / 2, .05)); xx += w + .01; } } }
  const ctr = new T.Group(); ctr.position.set(0, 0, -1.9); scene.add(ctr); ctr.add(box(3.0, .95, .7, 0x8a5a32, 0, .47, 0)); ctr.add(box(3.1, .05, .78, 0xd8d0c0, 0, .97, 0)); ctr.add(box(3.0, .7, .02, 0xb0302a, 0, .45, .36));
  for (let i = 0; i < 5; i++) { const j = new T.Group(); j.add(K.mesh(new T.CylinderGeometry(.1, .1, .22, 14), K.mat(0xe8f4f8, { transparent: true, opacity: .45, flatShading: false }), 0, .11, 0)); j.add(cyl(.105, .105, .04, 0xd0302a, 0, .24, 0, 14));
    for (let k = 0; k < 6; k++) j.add(ball(.03, cols[(i + k) % 8], (r() - .5) * .1, .04 + r() * .14, (r() - .5) * .1)); j.position.set(-1.2 + i * .28, .995, .15); ctr.add(j); }
  ctr.add(box(.36, .2, .3, 0x2a2a2e, 1.05, 1.09, 0)); ctr.add(box(.3, .1, .02, 0x7ab0d0, 1.05, 1.15, .15, { emissive: 0x2a5a7a, emissiveIntensity: .5 }));   // till
  const fr = new T.Group(); fr.position.set(2.75, 0, -2.6); fr.rotation.y = -PI / 2; scene.add(fr); fr.add(box(1.0, 2.0, .7, 0xe8e8ec, 0, 1.0, 0)); fr.add(box(.85, 1.7, .02, 0xbfe4f2, 0, 1.05, .36, { emissive: 0x6ab0d0, emissiveIntensity: .5 }));
  for (let s = 0; s < 4; s++) for (let i = 0; i < 5; i++) fr.add(cyl(.05, .05, .24, cols[(s + i) % 8], -.3 + i * .15, .4 + s * .4, .2, 8));
  for (let i = 0; i < 9; i++) { const pk = box(.16, .24, .02, cols[i % 8], -1.5 + i * .36, 2.35, -1.5); pk.rotation.z = (r() - .5) * .3; scene.add(pk); scene.add(cyl(.004, .004, .5, 0x222222, -1.5 + i * .36, 2.7, -1.5, 3)); }
  scene.add(box(3.6, .02, .02, 0x333333, 0, 2.95, -1.5));
  const tube = box(1.2, .05, .08, 0xf4fbff, 0, 3.0, -1.0, { emissive: 0xdff4ff, emissiveIntensity: 2 }); scene.add(tube);
  const tl = new T.PointLight(0xe8f4ff, 12, 8, 1.4); tl.position.set(0, 2.8, -1.0); tl.castShadow = true; scene.add(tl);
  const fan = new T.Group(); fan.position.set(-1.5, 3.2, .2); scene.add(fan); fan.add(cyl(.02, .02, .4, 0x333333, 0, .2, 0, 4)); for (let i = 0; i < 3; i++) { const bl = box(.6, .01, .1, 0x8a8a8a, .3, 0, 0); const bg = new T.Group(); bg.add(bl); bg.rotation.y = i * 2 * PI / 3; fan.add(bg); }
  const cal = K.sign('1998', .4, .14, { bg: '#c0303a', color: '#fff', font: '900 80px Inter, Arial' }); cal.visible = false; scene.add(cal);
  scene.add(box(.5, .7, .02, 0xf4f0e6, -2.9, 2.6, -3.53)); scene.add(box(.5, .12, .025, 0x2f6fb8, -2.9, 2.9, -3.52));
  scene.tick = t => { fan.rotation.y = t * 6; const f = (Math.sin(t * 37) > .97 || (t % 3.1 > 3.0)) ? .55 : 1; tl.intensity = 12 * f; tube.material.emissiveIntensity = 2 * f; };
  return Object.assign(scene, { tl, tube });
}
/** dark store room: shelves, boxes, old fan, swinging bulb */
function stor() {
  const scene = darkInterior({ wall: 0x3a3428, floor: 0x2a241c, dim: .3 });
  const r = rng(3);
  for (const x of [-2.4, 1.8]) { const sh = new T.Group(); sh.position.set(x, 0, -3.6); scene.add(sh); for (const sx of [-.8, .8]) sh.add(box(.06, 2.2, .5, 0x5a4a3a, sx, 1.1, 0));
    for (let s = 0; s < 4; s++) { sh.add(box(1.66, .04, .5, 0x5a4a3a, 0, .2 + s * .6, 0)); let xx = -.75; while (xx < .7) { const w = .25 + r() * .25, h = .2 + r() * .3; sh.add(box(w, h, .4, [0xa08060, 0x8a6a4a, 0xb09070][Math.floor(r() * 3)], xx + w / 2, .22 + s * .6 + h / 2, 0)); xx += w + .03; } } }
  for (const [x, z, s] of [[-1.0, -2.6, .55], [-.5, -2.7, .4], [1.4, -2.2, .5], [-2.6, -1.6, .6]]) scene.add(box(s, s * .8, s * .9, 0x9a7a52, x, s * .4, z));
  const fan = new T.Group(); fan.add(cyl(.18, .22, .05, 0x8a8a90, 0, .025, 0, 12)); fan.add(cyl(.02, .02, 1.0, 0x8a8a90, 0, .5, 0, 6)); fan.add(K.mesh(new T.TorusGeometry(.3, .01, 4, 20), K.mat(0x8a8a90), 0, 1.15, .05)); fan.position.set(2.4, 0, -1.7); scene.add(fan);
  scene.add(K.mesh(new T.CylinderGeometry(.25, .25, .9, 14), K.mat(0x2f5f9a), -2.9, .45, -.6)); scene.add(box(.9, .1, .6, 0x5a3a22, .9, .05, -1.0));
  const cord = new T.Group(); cord.position.set(0, 3.4, -1.2); scene.add(cord); cord.add(cyl(.006, .006, 1.0, 0x111111, 0, -.5, 0, 4));
  const bulb = K.mesh(new T.SphereGeometry(.07, 12, 10), K.glow(0xffd9a0, 3), 0, -1.05, 0); cord.add(bulb);
  const bl = new T.PointLight(0xffc880, 7, 6, 1.4); bl.position.set(0, -1.1, 0); bl.castShadow = true; cord.add(bl);
  for (let i = 0; i < 4; i++) { const cw = new T.Mesh(new T.PlaneGeometry(.6, .6), new T.MeshBasicMaterial({ color: 0xcfcfcf, transparent: true, opacity: .12, side: T.DoubleSide, depthWrite: false })); cw.position.set(-3 + i * 1.8, 3.0, -3.9); scene.add(cw); }
  scene.tick = t => { cord.rotation.z = Math.sin(t * 1.3) * .08; cord.rotation.x = Math.sin(t * .9) * .05; bl.intensity = 7 * (Math.sin(t * 29) > .96 ? .5 : 1); };
  return scene;
}
/** old photo: the boy beside the red bicycle (front) / Abah's handwriting (back) */
function oldPhoto(w = .42) {
  const f = document.createElement('canvas'); f.width = 512; f.height = 640; const g = f.getContext('2d');
  g.fillStyle = '#f2ead6'; g.fillRect(0, 0, 512, 640); g.fillStyle = '#9ab0a0'; g.fillRect(28, 28, 456, 470);
  const sky = g.createLinearGradient(0, 28, 0, 300); sky.addColorStop(0, '#c8d4d0'); sky.addColorStop(1, '#e8e2cc'); g.fillStyle = sky; g.fillRect(28, 28, 456, 280);
  g.fillStyle = '#6a8a5a'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(60 + i * 80, 300, 50 + (i % 2) * 20, PI, 2 * PI); g.fill(); }
  g.fillStyle = '#7a9a62'; g.fillRect(28, 300, 456, 198); g.fillStyle = '#5a7a8a'; g.fillRect(28, 300, 456, 40);
  g.strokeStyle = '#b8302a'; g.lineWidth = 9; g.beginPath(); g.moveTo(250, 430); g.lineTo(320, 380); g.lineTo(390, 430); g.moveTo(300, 380); g.lineTo(380, 380); g.moveTo(320, 380); g.lineTo(300, 350); g.stroke();
  g.strokeStyle = '#1a1a1a'; g.lineWidth = 8; g.beginPath(); g.arc(250, 440, 38, 0, 2 * PI); g.stroke(); g.beginPath(); g.arc(395, 440, 38, 0, 2 * PI); g.stroke(); g.fillStyle = '#1a1a1a'; g.fillRect(286, 342, 34, 10);
  g.fillStyle = '#24345a'; g.fillRect(150, 400, 22, 80); g.fillRect(178, 400, 22, 80); g.fillStyle = '#f0f0ea'; g.fillRect(140, 320, 70, 86); g.fillRect(122, 326, 20, 60); g.fillRect(208, 326, 20, 60);
  g.fillStyle = '#b8805a'; g.beginPath(); g.arc(175, 285, 34, 0, 2 * PI); g.fill(); g.fillStyle = '#1a1410'; g.beginPath(); g.arc(175, 274, 34, PI, 2 * PI); g.fill();
  g.fillStyle = '#1a1410'; g.beginPath(); g.arc(163, 288, 4, 0, 2 * PI); g.fill(); g.beginPath(); g.arc(187, 288, 4, 0, 2 * PI); g.fill(); g.strokeStyle = '#1a1410'; g.lineWidth = 3; g.beginPath(); g.arc(175, 298, 10, .15 * PI, .85 * PI); g.stroke();
  const img = g.getImageData(28, 28, 456, 470), d = img.data; for (let i = 0; i < d.length; i += 4) { const y = .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; d[i] = y * 1.07 + 10; d[i + 1] = y * .95 + 4; d[i + 2] = y * .78; } g.putImageData(img, 28, 28);
  g.fillStyle = '#3a3a3a'; g.font = 'italic 600 30px "Noto Serif", Georgia, serif'; g.textAlign = 'center'; g.fillText('Ogos 1998', 256, 570);
  g.fillStyle = 'rgba(140,100,40,.18)'; g.beginPath(); g.ellipse(420, 560, 70, 50, .4, 0, 2 * PI); g.fill();
  const b = document.createElement('canvas'); b.width = 512; b.height = 640; const h = b.getContext('2d');
  h.fillStyle = '#e8e0ca'; h.fillRect(0, 0, 512, 640); h.fillStyle = 'rgba(140,100,40,.2)'; h.beginPath(); h.ellipse(120, 120, 90, 60, .3, 0, 2 * PI); h.fill();
  h.fillStyle = '#1f2a5a'; h.font = 'italic 700 62px "Noto Serif", Georgia, serif'; h.textAlign = 'center'; h.save(); h.translate(256, 330); h.rotate(-.06); h.fillText('Maafkan aku.', 0, 0); h.restore();
  const tf = new T.CanvasTexture(f), tb = new T.CanvasTexture(b); tf.colorSpace = tb.colorSpace = T.SRGBColorSpace; tf.anisotropy = tb.anisotropy = 8;
  const gp = new T.Group(), hgt = w * 1.25;
  gp.add(new T.Mesh(new T.PlaneGeometry(w, hgt), new T.MeshStandardMaterial({ map: tf, roughness: .6 })));
  const bk = new T.Mesh(new T.PlaneGeometry(w, hgt), new T.MeshStandardMaterial({ map: tb, roughness: .8 })); bk.rotation.y = PI; gp.add(bk); return gp;
}
/** photo album (open) */
function album() {
  const g = new T.Group(); g.add(box(.62, .03, .42, 0x5a2a1e, 0, 0, 0)); for (const x of [-.155, .155]) g.add(box(.29, .012, .39, 0x2a2a2a, x, .022, 0));
  const r = rng(2); for (const x of [-.155, .155]) for (const z of [-.09, .09]) { const p = box(.12, .004, .1, [0xc8b89a, 0xa89a80, 0xd8c8a8][Math.floor(r() * 3)], x + (r() - .5) * .04, .03, z); p.rotation.y = (r() - .5) * .2; g.add(p); }
  return g;
}
/** front porch at night seen from inside the doorway: interior wall with door, porch, yard, gate, road, wet tyre track */
function porchNight() {
  const scene = K.outdoor({ mood: 'night', fog: 0x1a2236, fogNear: 6, fogFar: 30, range: 14 }); scene.children.filter(o => o.isLight).forEach(l => l.intensity *= .8);
  scene.add(box(8, .3, 3, 0x2a2018, 0, .15, -1.5));                               // dark interior floor
  for (const [x, w] of [[-2.25, 3.5], [2.25, 3.5]]) scene.add(box(w, 3, .16, 0x3a3242, x, 1.5, 0)); scene.add(box(1.0, .9, .16, 0x3a3242, 0, 2.55, 0));
  scene.add(box(.08, 2.1, .2, 0x2a1d16, -.52, 1.35, 0)); scene.add(box(.08, 2.1, .2, 0x2a1d16, .52, 1.35, 0)); scene.add(box(1.1, .08, .2, 0x2a1d16, 0, 2.38, 0));
  const door = new T.Group(); door.position.set(-.48, .3, .0); scene.add(door); door.add(box(.96, 2.04, .06, 0x5a3622, .48, 1.02, 0)); door.add(K.mesh(new T.SphereGeometry(.035, 10, 8), K.mat(0xc8a040), .86, 1.0, -.05));
  scene.add(box(5, .3, 2.6, 0x6a4a32, 0, .15, 1.38)); for (let i = 0; i < 9; i++) scene.add(box(5, .01, .02, 0x4a3222, 0, .305, .2 + i * .29));
  scene.add(box(1.6, .15, .35, 0x6a4a32, 0, .075, 2.85));
  for (const x of [-2.3, 2.3]) scene.add(cyl(.07, .07, 2.6, 0x5a3c28, x, 1.6, 2.5, 6));
  for (let i = -7; i <= 7; i++) { if (Math.abs(i) < 1) continue; scene.add(box(.08, .9, .08, 0xb8b0a0, i * .7, .45, 8.5)); } scene.add(box(4.6, .06, .06, 0xb8b0a0, -3.25, .75, 8.5)); scene.add(box(4.6, .06, .06, 0xb8b0a0, 3.25, .75, 8.5));
  const gt = new T.Group(); gt.position.set(.65, 0, 8.5); gt.rotation.y = 2.1; scene.add(gt); for (let i = 0; i < 5; i++) gt.add(box(.05, .85, .05, 0xb8b0a0, -.1 - i * .25, .45, 0)); gt.add(box(1.2, .05, .05, 0xb8b0a0, -.6, .75, 0));
  scene.add(K.road({ width: 5, length: 120, z: 11.5, x: -60, along: 'x' }));
  [[-4.5, 5, 1.3], [4.8, 6, 1.2], [-8, 12, 1.5], [7, 14, 1.6], [0, 18, 1.7]].forEach(([x, z, s], i) => scene.add(K.tree(x, z, s, i + 40)));
  const lp = new T.Group(); lp.position.set(3.2, 0, 10.2); scene.add(lp); lp.add(cyl(.05, .05, 3.2, 0x555555, 0, 1.6, 0, 6)); const lb = K.mesh(new T.SphereGeometry(.12, 10, 8), K.glow(0xffc880, 2), 0, 3.2, 0); lp.add(lb);
  const ll = new T.PointLight(0xffb060, 6, 7); ll.position.set(3.2, 3.0, 10.2); scene.add(ll);
  scene.add(K.mesh(new T.SphereGeometry(1.0, 18, 12), K.glow(0xf4f0d8, 1.4), -6, 12, 30));
  const moon = new T.DirectionalLight(0x9fb4ff, 2.6); moon.position.set(-4, 8, 12); scene.add(moon); scene.add(new T.HemisphereLight(0x5a6a9a, 0x1a1a24, .7));
  // the wet track: one wavy glossy line from the gate to the doorstep, with drips
  const wet = K.mat(0x10161c, { flatShading: false, roughness: .04, metalness: .7 }), pts = [];
  for (let i = 0; i <= 60; i++) { const k = i / 60, z = lerp(8.6, .12, k), x = .35 * Math.sin(k * 5.5) * (1 - k) + .05; pts.push([x, z]); }
  const segs = [];
  for (let i = 0; i < 60; i++) { const [x1, z1] = pts[i], [x2, z2] = pts[i + 1], y = (z1 + z2) / 2 > 2.68 ? ((z1 + z2) / 2 > 3.03 ? .006 : .155) : .306;
    const s = box(.06, .004, Math.hypot(x2 - x1, z2 - z1) + .01, 0x10161c, (x1 + x2) / 2, y, (z1 + z2) / 2); s.material = wet; s.rotation.y = Math.atan2(x2 - x1, z2 - z1); scene.add(s); segs.push(s);
    if (i % 5 === 2) { const dr = K.mesh(new T.CylinderGeometry(.03, .03, .004, 12), wet, (x1 + x2) / 2 + .09, y, (z1 + z2) / 2); scene.add(dr); segs.push(dr); } }
  scene.tick = t => { ll.intensity = 6 * (Math.sin(t * 23) > .93 ? .3 : 1); lb.material.emissiveIntensity = 2 * (Math.sin(t * 23) > .93 ? .3 : 1); };
  return Object.assign(scene, { door, segs, pts });
}
/** upstairs hallway at night: wet track along the floor to Abah's door */
function hallNight() {
  const scene = darkInterior({ wall: 0x3a3a52, floor: 0x3a2a22, dim: .3 });
  scene.add(box(.15, 3, 9, 0x3a3a52, -1.25, 1.5, .5)); scene.add(box(.15, 3, 9, 0x3a3a52, 1.25, 1.5, .5)); scene.add(box(2.6, .1, 9, 0x2a2838, 0, 3.0, .5));
  for (let i = 0; i < 12; i++) scene.add(box(2.4, .01, .02, 0x2a1d16, 0, .005, -3.8 + i * .7));
  const dr = new T.Group(); dr.position.set(-.5, 0, -3.92); scene.add(dr); dr.add(box(1.0, 2.05, .06, 0x5a3622, .5, 1.03, 0)); dr.add(box(.8, .7, .02, 0x4a2c1a, .5, 1.45, .04)); dr.add(box(.8, .7, .02, 0x4a2c1a, .5, .6, .04));
  dr.add(K.mesh(new T.SphereGeometry(.04, 10, 8), K.mat(0xc8a040, { metalness: .8, roughness: .3 }), .88, 1.0, .06));
  scene.add(box(1.2, 2.2, .05, 0x2a1d16, 0, 1.1, -3.97));
  const sign = K.sign('BILIK ABAH', .5, .12, { bg: '#e8dcc0', color: '#2a1d14', font: '800 60px Inter, Arial' }); sign.position.set(0, 2.3, -3.88); scene.add(sign);
  for (const z of [-1.6, 1.4]) { scene.add(box(.06, 2.0, .9, 0x4a3020, 1.17, 1.0, z)); scene.add(box(.06, 2.0, .9, 0x4a3020, -1.17, 1.0, z + .6)); }
  scene.add(box(.04, .5, .7, 0x6a5040, -1.16, 1.7, -.4)); scene.add(box(.045, .4, .6, 0x8a7a6a, -1.15, 1.7, -.4));
  scene.add(box(.05, 1.0, 1.1, 0x1a2a50, 1.17, 1.7, -.2, { emissive: 0x2a4a8a, emissiveIntensity: .8 }));
  scene.add(new T.HemisphereLight(0x5a6a9a, 0x1a1a24, .6)); const nl = new T.PointLight(0x9fb0ff, 5, 7); nl.position.set(0, 2.6, 1.5); scene.add(nl);
  const mn = new T.SpotLight(0x7f9aff, 40, 8, .7, .6, 1.2); mn.position.set(1.1, 2.2, -.2); mn.target.position.set(-.6, 0, -1.2); mn.castShadow = true; scene.add(mn, mn.target);
  const wet = K.mat(0x10161c, { flatShading: false, roughness: .04, metalness: .7 });
  for (let i = 0; i < 40; i++) { const k = i / 40, z1 = lerp(4.5, -3.7, k), z2 = lerp(4.5, -3.7, (i + 1) / 40), x1 = .15 * Math.sin(k * 6), x2 = .15 * Math.sin((i + 1) / 40 * 6);
    const s = box(.06, .004, Math.hypot(x2 - x1, z2 - z1) + .01, 0x10161c, (x1 + x2) / 2, .006, (z1 + z2) / 2); s.material = wet; s.rotation.y = Math.atan2(x2 - x1, z2 - z1); scene.add(s);
    if (i % 4 === 1) scene.add(K.mesh(new T.CylinderGeometry(.03, .03, .004, 12), wet, (x1 + x2) / 2 - .1, .006, (z1 + z2) / 2)); }
  scene.add(K.mesh(new T.CylinderGeometry(.25, .25, .004, 24), wet, .05, .007, -3.6));
  const drip = K.mesh(new T.SphereGeometry(.012, 8, 6), K.mat(0x9fd0e8, { emissive: 0x2a5a7a, emissiveIntensity: .4 })); scene.add(drip);
  scene.tick = t => { const k = (t * .8) % 1; drip.position.set(.4, 2.9 * (1 - k * k), -3.5); };
  return Object.assign(scene, { dr });
}
/** narrator's bedroom at night with a 2:00 clock */
function bedroom2() {
  const scene = darkInterior({ wall: 0x34405e, floor: 0x2a2a3a });
  const b = K.bed(0x3f6fb8); b.position.set(-.6, 0, -2.6); scene.add(b);
  scene.add(box(.6, .6, .45, 0x4a3020, .65, .3, -3.5));
  const clock = K.sign('2:00', .5, .2, { bg: '#0a0a0a', color: '#ff3b30', font: '800 90px "DejaVu Sans Mono", monospace' }); clock.position.set(.65, .68, -3.4); clock.rotation.x = -.15; scene.add(clock);
  scene.add(box(.4, .16, .2, 0x0a0a0a, .65, .67, -3.45));
  const cl = new T.PointLight(0xff4a3a, 1.2, 1.6); cl.position.set(.65, .8, -3.1); scene.add(cl);
  moonWindow(scene, 2.2, 1.9, -3.86, 1.2, 1.0);
  scene.add(box(.9, 1.8, .5, 0x4a3828, -2.6, .9, -3.55)); scene.add(box(.6, .45, .04, 0xf2e6c8, -.6, 2.0, -3.88));
  return scene;
}
/** ride a bike: kid seated, hands on bars, pedalling (bike forward = +x of the bike) */
function ride(p, bk, t, pedal = 1) {
  P.reset(p); p.position.copy(bk.position); p.position.y = .14; p.rotation.y = bk.rotation.y + PI / 2;
  p.parts.legL.rotation.x = -.45 + Math.sin(t * 7) * .25 * pedal; p.parts.legR.rotation.x = -.45 - Math.sin(t * 7) * .25 * pedal;
  p.parts.armL.rotation.x = p.parts.armR.rotation.x = -.9; p.parts.torso.rotation.x = .12;
  const off = new T.Vector3(-.1, 0, 0).applyAxisAngle(new T.Vector3(0, 1, 0), bk.rotation.y); p.position.add(off);
}
/** after ride(): lean forward from the hips (a rad) and put both hands on the grips. Update the bike's parents' matrices first. */
function rideLean(p, bk, a = .38, s = .7, hands = true) {
  const ry = p.rotation.y, h = .82 * s; p.rotation.order = 'YXZ'; p.rotation.x = a; p.parts.torso.rotation.x = 0;
  p.position.x -= Math.sin(ry) * h * Math.sin(a); p.position.z -= Math.cos(ry) * h * Math.sin(a); p.position.y += h * (1 - Math.cos(a));
  p.parts.legL.rotation.x -= a; p.parts.legR.rotation.x -= a;
  if (hands) { bk.updateMatrixWorld(true); reach(p, 'armL', bk.localToWorld(V3(.31, .71, -.14))); reach(p, 'armR', bk.localToWorld(V3(.31, .71, .14))); }
}
// ================= set dressing & life (added for the "lebih hidup" pass) =================
function addLife(scene, f) { const prev = scene.life; scene.life = prev ? t => { prev(t); f(t); } : f; }
const M4 = (x, y, z, ry = 0, s = 1, rx = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(s, s, s));
function inst(geo, mt, ms, shadow = false) { const im = new T.InstancedMesh(geo, mt, ms.length); ms.forEach((m, i) => im.setMatrixAt(i, m)); im.instanceMatrix.needsUpdate = true; im.castShadow = shadow; im.receiveShadow = true; return im; }
function grassField(scene, r, n, pick, col) {
  const ms = []; for (let i = 0; i < n; i++) { const q = pick(); if (!q) continue; for (let j = 0; j < 4; j++) ms.push(M4(q[0] + (r() - .5) * .14, .08, q[1] + (r() - .5) * .14, r() * 6, .6 + r() * .8, (r() - .5) * .45, (r() - .5) * .45)); }
  scene.add(inst(new T.ConeGeometry(.016, .26, 3), K.mat(col, { roughness: .95 }), ms));
}
function flowerField(scene, r, n, pick) {
  const cols = [0xf2e6a0, 0xe86a8a, 0xf4f4f0, 0xb08ae0, 0xf0a040], heads = cols.map(() => []), stems = [];
  for (let i = 0; i < n; i++) { const q = pick(); if (!q) continue; const h = .12 + r() * .12; stems.push(M4(q[0], h / 2, q[1], 0, 1)); heads[i % cols.length].push(M4(q[0], h, q[1], r() * 6, .8 + r() * .5)); }
  scene.add(inst(new T.CylinderGeometry(.004, .004, 1, 5).scale(1, .2, 1), K.mat(0x4a7a34), stems));
  cols.forEach((c, i) => heads[i].length && scene.add(inst(new T.IcosahedronGeometry(.028, 2), K.mat(c, { roughness: .6 }), heads[i])));
}
function bush(x, z, s, r, col = 0x3f7a34) { const g = new T.Group(); for (let i = 0; i < 4; i++) g.add(ball((.35 + r() * .2) * s, i % 2 ? col : new T.Color(col).multiplyScalar(1.15).getHex(), (r() - .5) * .6 * s, (.25 + r() * .15) * s, (r() - .5) * .5 * s)); g.position.set(x, 0, z); return g; }
function banana(x, z, s, r) {
  const g = new T.Group(); g.add(cyl(.08 * s, .12 * s, 1.7 * s, 0x7a8a4a, 0, .85 * s, 0, 10));
  for (let j = 0; j < 7; j++) { const lf = new T.Group(), a = new T.Group(); a.add(box(.6 * s, .012, .3 * s, 0x4f9a3a, .3 * s, 0, 0)); const b2 = new T.Group(); b2.position.x = .6 * s; b2.rotation.z = -.5; b2.add(box(.55 * s, .012, .28 * s, 0x5aa844, .27 * s, 0, 0)); a.add(b2);
    lf.add(a); lf.position.y = 1.65 * s; lf.rotation.y = j * .9 + r() * .4; a.rotation.z = .35 + r() * .35; g.add(lf); }
  g.position.set(x, 0, z); g.leaves = g.children.slice(1); return g;
}
function chicken(col = 0xf2efe6) {
  const g = new T.Group(), m = K.mat(col, { roughness: .8 });
  const body = K.mesh(new T.SphereGeometry(.12, 24, 16), m, 0, .2, 0); body.scale.set(1.4, 1, 1); g.add(body);
  const tail = K.mesh(new T.ConeGeometry(.07, .18, 16), K.mat(col === 0xf2efe6 ? 0x2a2a2a : 0x3a2a1a), -.17, .29, 0); tail.rotation.z = .9; g.add(tail);
  const head = new T.Group(); head.position.set(.15, .3, 0); g.add(head);
  head.add(K.mesh(new T.SphereGeometry(.06, 24, 16), m)); const bk = K.mesh(new T.ConeGeometry(.018, .06, 12), K.mat(0xe8a020), .07, -.005, 0); bk.rotation.z = -PI / 2; head.add(bk);
  head.add(box(.06, .045, .014, 0xd0202a, 0, .065, 0)); head.add(K.mesh(new T.SphereGeometry(.016, 12, 8), K.mat(0xd0202a), .05, -.04, 0));
  for (const s of [-1, 1]) head.add(K.mesh(new T.SphereGeometry(.009, 8, 6), new T.MeshBasicMaterial({ color: 0x111111 }), .035, .015, s * .05));
  for (const s of [-1, 1]) g.add(cyl(.008, .008, .13, 0xe8a020, 0, .065, s * .04, 8));
  g.head = head; return g;
}
function birds(scene, r, n, col = 0x22252c) {
  const list = [], m = K.mat(col);
  for (let i = 0; i < n; i++) { const b = new T.Group(); b.add(K.mesh(new T.SphereGeometry(.05, 12, 8), m)); b.children[0].scale.set(2.2, .8, .8);
    const w = [-1, 1].map(s => { const p = new T.Group(); p.add(box(.12, .01, .32, col, 0, 0, s * .16)); b.add(p); return p; });
    b.w = w; b.o = [r() * 60, 6 + r() * 4, -12 - r() * 12, .9 + r() * .6, r() * 6]; scene.add(b); list.push(b); }
  addLife(scene, t => list.forEach(b => { const [x0, y, z, sp, ph] = b.o; b.position.set(((x0 + t * sp * 2.4) % 64) - 32, y + Math.sin(t * .6 + ph) * .5, z + Math.sin(t * .3 + ph) * 1.5);
    const f = Math.sin(t * 8 + ph) * .6; b.w[0].rotation.x = -f; b.w[1].rotation.x = f; }));
}
function butterflies(scene, r, n, centers) {
  const list = [], cols = [0xf2d24a, 0xf4f4f0, 0xf08a3a, 0x8ab0f0];
  for (let i = 0; i < n; i++) { const b = new T.Group(), mt = K.mat(cols[i % 4], { side: T.DoubleSide, roughness: .6 });
    const w = [-1, 1].map(s => { const p = new T.Group(); const pl = new T.Mesh(new T.CircleGeometry(.04, 24), mt); pl.position.z = s * .04; pl.rotation.x = -PI / 2; p.add(pl); b.add(p); return p; });
    b.add(cyl(.004, .004, .05, 0x1a1a1a, 0, 0, 0, 6)); b.children[b.children.length - 1].rotation.z = PI / 2;
    b.w = w; b.c = centers[i % centers.length]; b.o = r() * 9; scene.add(b); list.push(b); }
  addLife(scene, t => list.forEach(b => { const o = b.o, [cx, cy, cz] = b.c; b.position.set(cx + Math.sin(t * .7 + o) * .9 + Math.sin(t * 1.9 + o) * .2, cy + Math.sin(t * 2.3 + o) * .15, cz + Math.cos(t * .5 + o) * .7);
    b.rotation.y = Math.atan2(-Math.cos(t * .7 + o), -Math.sin(t * .5 + o)); const f = Math.sin(t * 22 + o) * 1.1; b.w[0].rotation.x = f; b.w[1].rotation.x = -f; }));
}
function fireflies(scene, r, n, box3, col = 0xd8ff7a) {
  const list = [], mt = new T.MeshBasicMaterial({ color: col, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false });
  for (let i = 0; i < n; i++) { const f = new T.Mesh(new T.SphereGeometry(.018, 12, 8), mt.clone()); const halo = new T.Mesh(new T.SphereGeometry(.06, 16, 12), mt.clone()); halo.material.opacity = .25; f.add(halo);
    f.o = [box3[0] + r() * (box3[1] - box3[0]), box3[2] + r() * (box3[3] - box3[2]), box3[4] + r() * (box3[5] - box3[4]), r() * 9]; scene.add(f); list.push(f); }
  addLife(scene, t => list.forEach(f => { const [x, y, z, o] = f.o; f.position.set(x + Math.sin(t * .4 + o) * .5, y + Math.sin(t * .7 + o) * .25, z + Math.cos(t * .35 + o) * .5);
    const b = Math.max(0, Math.sin(t * 1.3 + o * 2)) ** 3; f.material.opacity = .15 + .85 * b; f.children[0].material.opacity = .3 * b; }));
}
function motes(scene, r, n, c, sz, col = 0xffe6b0) {
  const list = [], mt = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .28, blending: T.AdditiveBlending, depthWrite: false });
  for (let i = 0; i < n; i++) { const m = new T.Mesh(new T.SphereGeometry(.003 + r() * .003, 8, 6), mt); m.o = [r(), r(), r(), r() * 9]; scene.add(m); list.push(m); }
  addLife(scene, t => list.forEach(m => { const [a, b, d, o] = m.o; m.position.set(c[0] + (a - .5) * sz[0] + Math.sin(t * .23 + o) * .15, c[1] + (((b + t * .02) % 1) - .5) * sz[1], c[2] + (d - .5) * sz[2] + Math.cos(t * .19 + o) * .15); }));
}
function motor(col = 0x9a1a1a) {
  const g = new T.Group();
  for (const x of [-.55, .55]) { const w = K.mesh(new T.TorusGeometry(.24, .055, 16, 48), K.mat(0x151515, { roughness: .7 }), x, .3, 0); g.add(w); g.add(cyl(.05, .05, .1, 0xb0b0b0, x, .3, 0, 16)); g.children[g.children.length - 1].rotation.x = PI / 2; }
  g.add(box(.75, .24, .26, col, 0, .55, 0, { roughness: .35, metalness: .3 })); g.add(box(.5, .08, .24, 0x1a1a1a, -.18, .72, 0)); g.add(box(.32, .05, .3, 0x2a2a2a, -.5, .62, 0));
  const fk = cyl(.025, .025, .62, 0x9a9a9a, .48, .58, 0, 12); fk.rotation.z = -.3; g.add(fk);
  const hb = cyl(.018, .018, .62, 0x222222, .4, .9, 0, 12); hb.rotation.x = PI / 2; g.add(hb);
  g.add(K.mesh(new T.SphereGeometry(.07, 24, 16), K.mat(0xf4f0d8, { roughness: .2 }), .5, .82, 0)); g.add(box(.3, .18, .02, col, .55, .52, 0));
  return g;
}
function slippers(x, z, ry, col = 0x2f5f9a, y = 0) { const g = new T.Group(); for (const s of [-1, 1]) { g.add(box(.1, .02, .26, col, s * .07, .01, 0)); const st = K.mesh(new T.TorusGeometry(.035, .008, 8, 24, PI), K.mat(col), s * .07, .02, .04); st.rotation.x = -PI / 2; g.add(st); } g.position.set(x, y, z); g.rotation.y = ry; return g; }
function pot(x, y, z, s = 1, col = 0xb0603a) { const g = new T.Group(); g.add(cyl(.16 * s, .11 * s, .26 * s, col, 0, .13 * s, 0, 24)); g.add(cyl(.17 * s, .17 * s, .04 * s, col, 0, .27 * s, 0, 24));
  for (let i = 0; i < 6; i++) { const lf = box(.05 * s, .012, .34 * s, 0x3f8a3a, 0, .3 * s, 0); lf.geometry.translate(0, 0, .15 * s); const p = new T.Group(); p.add(lf); p.position.y = .02; p.rotation.set(-.7 - (i % 2) * .3, i * PI / 3, 0); g.add(p); }
  g.position.set(x, y, z); return g; }
function wallClock(x, y, z, ry = 0, s = 1) { const g = new T.Group(); g.add(K.mesh(new T.CylinderGeometry(.2 * s, .2 * s, .04, 48), K.mat(0x2a1d16), 0, 0, 0)); g.add(K.mesh(new T.CylinderGeometry(.175 * s, .175 * s, .045, 48), K.mat(0xf2ead6), 0, 0, 0)); g.children.forEach(c => c.rotation.x = PI / 2);
  const hh = new T.Group(), mh = new T.Group(); hh.add(box(.016, .1 * s, .01, 0x111111, 0, .05 * s, .03)); mh.add(box(.012, .15 * s, .01, 0x111111, 0, .075 * s, .035)); g.add(hh, mh);
  for (let i = 0; i < 12; i++) { const tk = box(.01, .025, .01, 0x333333, Math.sin(i * PI / 6) * .15 * s, Math.cos(i * PI / 6) * .15 * s, .03); tk.rotation.z = -i * PI / 6; g.add(tk); }
  g.position.set(x, y, z); g.rotation.y = ry; g.set = (h, m) => { hh.rotation.z = -h / 12 * 2 * PI; mh.rotation.z = -m / 60 * 2 * PI; }; return g; }
function frame(w, h, col, inner = 0xc8b89a) { const g = new T.Group(); g.add(box(w, h, .03, 0x3a2418)); g.add(box(w - .06, h - .06, .035, inner)); return g; }
const outsideAction = (x, z) => !(x > -12.8 && x < 3.8 && z > -1 && z < 6.4);
function riverLife(scene, mood) {
  const r = rng(mood === 'dusk' ? 77 : 55), dusk = mood !== 'dawn', night = mood === 'night';
  const near = () => { for (let k = 0; k < 20; k++) { const x = -24 + r() * 48, z = -.85 + r() * 13; if (Math.abs(z - 2.6) < 1.05 || (x > -1.9 && x < .7 && z < .4) || (x > .3 && x < 3.4 && z > -.6 && z < .5)) continue; return [x, z]; } return null; };
  const far = () => [-26 + r() * 52, -6.3 - r() * 9];
  grassField(scene, r, 520, near, dusk ? 0x4a6e34 : 0x5a8a3e); grassField(scene, r, 380, far, dusk ? 0x456a32 : 0x52823a);
  flowerField(scene, r, 160, () => { const q = near(); return q && (q[2] = 0, outsideAction(q[0], q[1]) || r() < .35) ? q : null; }); flowerField(scene, r, 120, far);
  for (let i = 0; i < 14; i++) { const x = -22 + i * 3.4 + r(), z = -7 - r() * 2.5; scene.add(bush(x, z, .9 + r() * .5, r)); }
  for (const [x, z] of [[12, 9.5], [-14.5, 5.5], [10.5, 9], [-18, 8]]) scene.add(bush(x, z, 1.1, r, 0x467f38));
  const bn = [[-6.5, -8.6, 1.1], [-4.9, -9.4, .95], [3.6, -8.2, 1.15], [9.5, -9.8, 1.0], [14.5, -8.4, 1.1], [-15.5, -8.8, 1.0], [10.5, 11.5, 1.0], [-15.8, 3.6, 1.05]].map(([x, z, s]) => { const b = banana(x, z, s, r); scene.add(b); return b; });
  for (let i = 0; i < 26; i++) { let x = -16 + r() * 32; if (Math.abs(x) < 2.6) x += x < 0 ? -2.6 : 2.6; const z = -1.7 - r() * 3.6;
    const pad = K.mesh(new T.CircleGeometry(.16 + r() * .1, 32, .3, 2 * PI - .6), K.mat(0x3f7a3a, { roughness: .6, side: T.DoubleSide }), x, -.108, z); pad.rotation.x = -PI / 2; pad.rotation.z = r() * 6; pad.castShadow = false; scene.add(pad);
    if (r() < .3) { const fl = K.mesh(new T.ConeGeometry(.045, .06, 8, 1, true), K.mat(0xf0a0c0, { side: T.DoubleSide }), x, -.07, z); fl.rotation.x = PI; scene.add(fl); } }
  const leaves = []; for (let i = 0; i < 14; i++) { const lf = box(.09, .005, .05, [0x8a6a2a, 0x6a8a2a, 0xa07a3a][i % 3], 0, -.105, 0); lf.o = [r() * 40, -3.3 - r() * 2.4, r() * 6]; lf.castShadow = false; scene.add(lf); leaves.push(lf); }
  const jt = new T.Group(); jt.position.set(4.6, 0, -1.0); scene.add(jt);
  for (let i = 0; i < 11; i++) jt.add(box(.9, .05, .2, 0x7a5a3a, 0, .1, -.12 - i * .24)); for (const x of [-.42, .42]) for (const z of [-.2, -1.3, -2.5]) jt.add(cyl(.05, .05, 1.4, 0x5a3c28, x, -.45, z, 12));
  const sg = K.sign('AWAS! AIR DALAM', .9, .26, { bg: '#e8dcc0', color: '#8a1a14', font: '900 60px Inter, Arial' }); sg.position.set(4.0, .95, -.55); sg.rotation.y = -.35; scene.add(sg); scene.add(cyl(.035, .035, 1.0, 0x5a3c28, 4.0, .45, -.58, 10));
  for (let i = 0; i < 7; i++) { const x = -24 + i * 8; scene.add(cyl(.07, .09, 7, 0x6a5a48, x, 3.5, -11.5, 12)); scene.add(box(1.0, .08, .08, 0x5a4a38, x, 6.6, -11.5));
    if (i < 6) for (const dz of [-.4, .4]) { const wr = cyl(.008, .008, 8.02, 0x1a1a1a, x + 4, 6.55, -11.5, 4); wr.position.z += dz * 0; wr.position.x = x + 4; wr.position.y = 6.5; wr.position.z = -11.5 + dz * .3; wr.rotation.z = PI / 2; wr.castShadow = false; scene.add(wr); } }
  const ck = [[5.6, .6, .5], [6.4, -.2, 2.2], [7.1, 1.4, 4.0], [-8.5, -7.4, 1.0], [-7.6, -7.9, 3.0]].map(([x, z, o], i) => { const c = chicken(i % 2 ? 0x8a4a22 : 0xf2efe6); c.position.set(x, 0, z); c.o = o; scene.add(c); return c; });
  if (night) ck.forEach(c => c.visible = false);
  if (!night) birds(scene, r, dusk ? 5 : 7, dusk ? 0x141418 : 0x2a2d34);
  if (night) fireflies(scene, r, 40, [-9, 9, .2, 1.6, -6.2, 3.5]);
  else if (dusk) fireflies(scene, r, 26, [-9, 9, .2, 1.3, -6.2, -1.2]); else butterflies(scene, r, 6, [[5.2, .45, 3.2], [-14, .5, 4.6], [6.8, .5, -.3], [-6, .5, -7.6], [3, .5, -7.4], [9, .5, 7]]);
  const drag = []; for (let i = 0; i < 3; i++) { const d = new T.Group(); d.add(cyl(.006, .004, .09, 0x2a6aa0, 0, 0, 0, 8)); d.children[0].rotation.z = PI / 2; for (const s of [-1, 1]) for (const dx of [-.01, .015]) d.add(box(.018, .002, .07, 0xd8e8f0, dx, .004, s * .036, { transparent: true, opacity: .5 })); d.o = r() * 9; scene.add(d); drag.push(d); }
  addLife(scene, t => {
    leaves.forEach(l => { const [x0, z, o] = l.o; l.position.set(((x0 + t * .25) % 40) - 20, -.105, z); l.rotation.y = o + t * .1; });
    ck.forEach((c, i) => { const o = c.o, pk = Math.max(0, Math.sin(t * 2.4 + o * 3)) ** 4; c.head.rotation.z = -pk * 1.2; c.head.position.y = .3 - pk * .1; c.rotation.y = o * 2 + Math.sin(t * .3 + o) * 1.2; c.position.x += 0; });
    if (night) drag.forEach(d => d.visible = false); else drag.forEach((d, i) => { const o = d.o; d.position.set((i - 1) * 6 + Math.sin(t * .9 + o) * 1.5, .25 + Math.sin(t * 2.1 + o) * .08, -3.0 - i * .7 + Math.cos(t * .7 + o) * .6); d.rotation.y = Math.sin(t * .9 + o) > 0 ? 0 : PI; });
    bn.forEach((b, i) => b.leaves.forEach((l, j) => { l.rotation.x = Math.sin(t * 1.1 + i + j) * .05; }));
  });
}
function runcitLife(scene) {
  const r = rng(12);
  const sacks = new T.Group(); sacks.position.set(-2.35, 0, -1.05); sacks.rotation.y = .25; scene.add(sacks);
  [[0, .13, 0], [.02, .38, .02], [-.05, .63, -.03]].forEach(([x, y, z], i) => { sacks.add(box(.62, .25, .42, 0xe8e0c8, x, y, z)); sacks.add(box(.4, .12, .005, 0x2f7a3a, x, y, z + .214)); });
  const cat = new T.Group(); cat.position.set(-.04, .76, -.02); sacks.add(cat); const cm = K.mat(0xd8a060, { roughness: .9 });
  const cb = K.mesh(new T.SphereGeometry(.13, 32, 24), cm, 0, .08, 0); cb.scale.set(1.5, .75, 1.05); cat.add(cb);
  const ch = K.mesh(new T.SphereGeometry(.075, 32, 24), cm, .18, .07, .06); cat.add(ch); for (const s of [-1, 1]) { const e = K.mesh(new T.ConeGeometry(.025, .05, 16), cm, .19, .14, .06 + s * .04); cat.add(e); cat.add(box(.025, .004, .004, 0x1a1a1a, .245, .085, .06 + s * .028)); }
  const tl = K.mesh(new T.TorusGeometry(.16, .022, 12, 32, PI * .9), cm, -.02, .04, 0); tl.rotation.x = PI / 2; cat.add(tl);
  const fz = new T.Group(); fz.position.set(-3.1, 0, -2.25); scene.add(fz); fz.add(box(1.1, .8, .62, 0xf2f4f6, 0, .4, 0)); fz.add(box(1.0, .03, .54, 0x9ad0e8, 0, .815, 0, { transparent: true, opacity: .7, roughness: .1 }));
  const ik = K.sign('AIS KRIM', .6, .16, { bg: '#2f6fb8', color: '#fff', font: '900 70px Inter, Arial' }); ik.position.set(0, .5, .315); fz.add(ik);
  const eg = new T.Group(); eg.position.set(.45, .995, -1.95); scene.add(eg); for (let k = 0; k < 3; k++) eg.add(box(.3, .035, .3, 0xb8a890, 0, .02 + k * .04, 0));
  for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) { const e = K.mesh(new T.SphereGeometry(.022, 16, 12), K.mat(0xf0e0c8, { roughness: .5 }), -.12 + a * .06, .14, -.12 + b * .06); e.scale.y = 1.25; e.castShadow = false; eg.add(e); }
  const clk = wallClock(2.3, 2.75, -3.88); scene.add(clk);
  const bd = K.sign('KEDAI RUNCIT', 1.5, .32, { bg: '#f2c84a', color: '#7a1a14', font: '900 76px Inter, Arial' }); bd.position.set(-.6, 2.72, -3.88); scene.add(bd);
  for (let i = 0; i < 3; i++) { const p = frame(.36, .5, 0, [0xd8c0a0, 0xa8c0d0, 0xe0b0b0][i]); p.position.set(-5.88, 1.8 + (i % 2) * .25, -2.4 + i * .7); p.rotation.y = PI / 2; scene.add(p); }
  const rack = new T.Group(); rack.position.set(-4.3, 0, -.9); rack.rotation.y = .5; scene.add(rack); rack.add(box(.5, 1.0, .3, 0x6a6a70, 0, .5, 0)); for (let i = 0; i < 3; i++) { const np = box(.42, .3, .02, 0xe8e4da, 0, .45 + i * .25, .16 - i * .02); np.rotation.x = -.25; rack.add(np); }
  motes(scene, r, 40, [0, 2.1, -1.4], [3, 1.6, 1.6]);
  addLife(scene, t => { clk.set(10 + t / 60, (t * 1.2) % 60 + 17); cb.scale.y = .75 + Math.sin(t * 2.0) * .03; tl.rotation.z = Math.sin(t * .6) * .1; });
}
function storLife(scene) {
  const r = rng(21);
  const wh = new T.Group(); wh.position.set(1.05, .38, -3.05); wh.rotation.set(0, .3, -.12); scene.add(wh);
  wh.add(K.mesh(new T.TorusGeometry(.34, .03, 16, 64), K.mat(0x1a1a1a)));  for (let i = 0; i < 12; i++) { const s = cyl(.003, .003, .66, 0x9a9a9a, 0, 0, 0, 4); s.rotation.z = i * PI / 12; wh.add(s); } wh.add(cyl(.04, .04, .06, 0x7a7a7a, 0, 0, 0, 16)); wh.children[wh.children.length - 1].rotation.x = PI / 2;
  const rd = new T.Group(); rd.position.set(1.4, .4, -2.2); scene.add(rd); rd.add(box(.42, .24, .14, 0x6a3a22, 0, .12, 0)); rd.add(K.mesh(new T.CylinderGeometry(.07, .07, .01, 32), K.mat(0x2a2a2a), -.09, .12, .072)); rd.children[1].rotation.x = PI / 2; rd.add(box(.14, .08, .01, 0xe8d8a8, .1, .15, .072)); rd.add(cyl(.004, .004, .4, 0x9a9a9a, .15, .4, 0, 6));
  const lp = new T.Group(); lp.position.set(-1.0, .44, -2.6); scene.add(lp); lp.add(cyl(.08, .1, .1, 0x8a6a2a, 0, .05, 0, 24)); lp.add(K.mesh(new T.SphereGeometry(.09, 32, 24), K.mat(0xe8f0f0, { transparent: true, opacity: .35, roughness: .1 }), 0, .18, 0)); lp.add(cyl(.04, .05, .04, 0x8a6a2a, 0, .29, 0, 16));
  const mt = cyl(.12, .12, 1.4, 0xb89a62, -3.3, .7, -3.2, 24); mt.rotation.z = .15; scene.add(mt); for (const y of [.35, 1.05]) { const b = K.mesh(new T.TorusGeometry(.125, .012, 8, 32), K.mat(0x7a2a1a), -3.3 + y * .15, y, -3.2); b.rotation.x = PI / 2; b.rotation.y = .15; scene.add(b); }
  const br = new T.Group(); br.position.set(2.95, 0, -3.1); br.rotation.z = .22; scene.add(br); br.add(cyl(.018, .018, 1.3, 0x8a6a3a, 0, .8, 0, 10)); br.add(cyl(.05, .14, .22, 0xc8a050, 0, .11, 0, 24));
  const np = new T.Group(); np.position.set(-1.7, 0, -2.3); scene.add(np); for (let i = 0; i < 6; i++) { const p = box(.42, .035, .3, i % 2 ? 0xd8d0b8 : 0xcac0a4, (r() - .5) * .03, .02 + i * .036, (r() - .5) * .03); p.rotation.y = (r() - .5) * .1; np.add(p); } np.add(box(.03, .24, .32, 0x7a5a3a, 0, .11, 0));
  const cal = K.sign('OGOS 1998', .4, .14, { bg: '#e8dcc0', color: '#8a1a14', font: '900 64px Inter, Arial' }); cal.position.set(-2.1, 2.45, -3.88); scene.add(cal); scene.add(box(.42, .4, .01, 0xf2ead6, -2.1, 2.18, -3.89));
  motes(scene, r, 60, [0, 1.6, -1.4], [2.2, 2.2, 1.8], 0xffd9a0);
}
function bedroomLife(scene) {
  const r = rng(33);
  const dk = new T.Group(); dk.position.set(2.1, 0, -3.45); scene.add(dk); dk.add(box(1.2, .05, .55, 0x6a4a30, 0, .74, 0)); for (const x of [-.55, .55]) for (const z of [-.23, .23]) dk.add(cyl(.025, .025, .72, 0x4a3020, x, .36, z, 12));
  for (let i = 0; i < 5; i++) dk.add(box(.05, .26 - i * .015, .2, [0xb03a2a, 0x2f5f9a, 0xe0b040, 0x3a8a5a, 0x8a5ab0][i], -.5 + i * .055, .77 + (.26 - i * .015) / 2, -.12));
  const lm = new T.Group(); lm.position.set(.38, .765, -.12); dk.add(lm); lm.add(cyl(.07, .08, .02, 0x2a2a2a, 0, .01, 0, 24)); const arm = cyl(.01, .01, .35, 0x2a2a2a, 0, .18, 0, 8); arm.rotation.z = .3; lm.add(arm); lm.add(K.mesh(new T.ConeGeometry(.08, .1, 24, 1, true), K.mat(0x2a6a4a, { side: T.DoubleSide }), -.09, .36, 0));
  dk.add(box(.32, .02, .23, 0xf2ead6, -.05, .77, .08)); const pn = cyl(.006, .006, .14, 0x2f5fb8, .05, .78, .1, 8); pn.rotation.z = PI / 2; dk.add(pn);
  const pf = frame(.16, .2, 0, 0xa89a80); pf.position.set(.1, .87, -.2); pf.rotation.x = -.15; dk.add(pf);
  const chr = new T.Group(); chr.position.set(2.0, 0, -2.75); chr.rotation.y = .3; scene.add(chr); chr.add(box(.45, .05, .42, 0x5a3a24, 0, .45, 0)); chr.add(box(.45, .5, .04, 0x5a3a24, 0, .72, -.2)); for (const x of [-.2, .2]) for (const z of [-.18, .18]) chr.add(cyl(.02, .02, .45, 0x4a3020, x, .225, z, 10));
  const bag = new T.Group(); bag.position.set(0, .62, -.08); bag.rotation.x = -.15; chr.add(bag); bag.add(box(.34, .4, .16, 0x2f6fb8, 0, 0, 0)); bag.add(box(.26, .16, .05, 0x24569a, 0, -.08, .1));
  const rug = K.mesh(new T.CylinderGeometry(.55, .55, .012, 64), K.mat(0x8a3a4a, { roughness: 1 }), .75, .006, -2.05); rug.scale.z = .7; scene.add(rug); const rg2 = K.mesh(new T.CylinderGeometry(.42, .42, .014, 64), K.mat(0xc8a070, { roughness: 1 }), .75, .007, -2.05); rg2.scale.z = .7; scene.add(rg2);
  scene.add(slippers(.6, -1.95, .4, 0x2f8a6a, .014));
  const sh = new T.Group(); sh.position.set(.75, 1.55, -3.8); scene.add(sh); sh.add(box(.8, .04, .22, 0x5a3a24, 0, 0, 0)); for (let i = 0; i < 6; i++) sh.add(box(.05, .22, .16, [0x9a3a2a, 0x2a5a8a, 0xd0a040, 0x4a8a5a][i % 4], -.3 + i * .06, .13, 0));
  const tr = new T.Group(); tr.position.set(.22, .02, 0); sh.add(tr); tr.add(cyl(.05, .04, .04, 0xd8b040, 0, .02, 0, 24)); tr.add(cyl(.012, .012, .08, 0xd8b040, 0, .08, 0, 12)); tr.add(K.mesh(new T.SphereGeometry(.05, 24, 16, 0, 2 * PI, 0, PI / 2), K.mat(0xe8c050, { metalness: .6, roughness: .3, side: T.DoubleSide }), 0, .17, 0)); tr.children[2].rotation.x = PI;
  const cur = []; for (const s of [-1, 1]) { const c = new T.Group(); c.position.set(2.2 + s * .72, 2.45, -3.8); scene.add(c); const cl = box(.28, 1.25, .03, 0x6a7aa8, 0, -.62, 0); c.add(cl); cur.push(c); } scene.add(cyl(.015, .015, 1.9, 0x8a8a8a, 2.2, 2.46, -3.8, 8)); scene.children[scene.children.length - 1].rotation.z = PI / 2;
  addLife(scene, t => cur.forEach((c, i) => { c.rotation.x = .04 + Math.sin(t * .8 + i) * .03; c.rotation.z = Math.sin(t * .5 + i * 2) * .02; }));
}
function porchLife(scene) {
  const r = rng(44);
  scene.add(pot(-1.85, .3, .9, 1.1), pot(1.9, .3, 2.25, 1.2, 0x8a4a2a), pot(-2.05, .3, 2.3, .9));
  scene.add(slippers(-.8, .55, .2, 0x2f5f9a, .305), slippers(.95, .5, -.3, 0xb03a5a, .305), slippers(-1.25, .75, -.5, 0x3a3a3a, .305));
  const rk = new T.Group(); rk.position.set(1.85, .3, .55); scene.add(rk); for (let i = 0; i < 3; i++) rk.add(box(.7, .03, .3, 0x6a4a2a, 0, .05 + i * .22, 0)); for (const x of [-.34, .34]) rk.add(box(.03, .5, .3, 0x6a4a2a, x, .25, 0));
  for (let i = 0; i < 3; i++) { const sh = box(.11, .07, .24, [0x1a1a1a, 0xe8e8e8, 0x8a5a3a][i], -.2 + i * .2, .3, 0); rk.add(sh); }
  const mb = motor(0x8a1a1a); mb.position.set(-2.9, 0, 5.4); mb.rotation.y = .4; scene.add(mb);
  for (let i = 0; i < 9; i++) { const x = (i < 5 ? -5.5 : 1.6) + (i % 5) * .9; scene.add(bush(x, 7.9 + r() * .3, .8, r, 0x2a4a2a)); }
  fireflies(scene, r, 22, [-5, 5, .3, 1.6, 3.2, 8]);
  const moths = []; for (let i = 0; i < 6; i++) { const m = K.mesh(new T.SphereGeometry(.015, 8, 6), new T.MeshBasicMaterial({ color: 0xe8d8b0 })); m.o = r() * 9; scene.add(m); moths.push(m); }
  addLife(scene, t => moths.forEach(m => { const o = m.o; m.position.set(3.2 + Math.sin(t * 3.1 + o) * .3, 3.15 + Math.sin(t * 4.3 + o * 2) * .2, 10.2 + Math.cos(t * 2.7 + o) * .3); }));
}
function hallLife(scene) {
  const r = rng(51);
  [[-1.16, 1.6, -2.7, .5, .4], [-1.16, 1.7, 3.3, .4, .55], [1.16, 1.6, 3.0, .45, .35], [1.16, 1.65, -2.9, .35, .45]].forEach(([x, y, z, w, h], i) => { const f = frame(w, h, 0, [0x8a7a6a, 0x6a7a8a, 0x9a8a70, 0x7a6a7a][i]); f.position.set(x, y, z); f.rotation.y = x < 0 ? PI / 2 : -PI / 2; scene.add(f); });
  const tb = new T.Group(); tb.position.set(-.98, 0, -2.7); scene.add(tb); tb.add(box(.36, .04, .6, 0x4a3020, 0, .78, 0)); for (const z of [-.26, .26]) tb.add(box(.04, .76, .04, 0x3a2418, .14, .38, z));
  tb.add(cyl(.06, .045, .22, 0x8a9ab8, 0, .91, .1, 24)); for (let i = 0; i < 5; i++) { const s = cyl(.004, .004, .34, 0x6a5a3a, (r() - .5) * .05, 1.12, .1 + (r() - .5) * .05, 4); s.rotation.set((r() - .5) * .4, 0, (r() - .5) * .4); tb.add(s); tb.add(ball(.018, 0x9a7a5a, s.position.x + Math.sin(s.rotation.z) * -.17, 1.28, s.position.z + Math.sin(s.rotation.x) * .17)); }
  tb.add(box(.14, .02, .2, 0xe8dcc0, 0, .81, -.15));
  const clk = wallClock(-1.16, 2.25, .9, PI / 2, .8); scene.add(clk); clk.set(2, 0);
  const cl = new T.Group(); cl.position.set(0, 3.0, .3); scene.add(cl); cl.add(cyl(.006, .006, .5, 0x111111, 0, -.25, 0, 4)); cl.add(K.mesh(new T.ConeGeometry(.16, .14, 32, 1, true), K.mat(0xd8d0c0, { side: T.DoubleSide }), 0, -.55, 0)); cl.add(K.mesh(new T.SphereGeometry(.045, 24, 16), K.mat(0xf0ece0), 0, -.6, 0));
  for (const z of [-1.0, 2.0]) scene.add(box(.06, .1, .015, 0xe8e0d0, -1.165, 1.2, z + .55));
  motes(scene, r, 25, [-.2, 1.1, -1.6], [1.4, 1.8, 1.0], 0xb8c8ff);
  addLife(scene, t => { cl.rotation.z = Math.sin(t * .7) * .02; clk.set(2, (t * .5) % 60); });
}
function exteriorLife(scene) {
  const r = rng(62);
  for (const [x, z, s] of [[-4.6, 4.9, 1.0], [-3.2, 4.8, .8], [3.6, 4.9, .9], [5.0, 5.0, 1.1], [-2.6, 3.0, .7], [2.8, 3.0, .75]]) scene.add(bush(x, z, s, r, 0x2a4a2c));
  scene.add(pot(-.85, 0, 2.95, 1.1), pot(.85, 0, 2.95, 1.1, 0x8a4a2a));
  const mb = motor(0x2a4a8a); mb.position.set(-3.6, 0, 6.6); mb.rotation.y = .6; scene.add(mb);
  fireflies(scene, r, 18, [-6, 6, .3, 1.8, 4.6, 10]);
  const moths = []; for (let i = 0; i < 6; i++) { const m = K.mesh(new T.SphereGeometry(.018, 8, 6), new T.MeshBasicMaterial({ color: 0xffe0a0 })); m.o = r() * 9; scene.add(m); moths.push(m); }
  addLife(scene, t => moths.forEach(m => { const o = m.o; m.position.set(-.8 + Math.sin(t * 3.1 + o) * .55, 4.4 + Math.sin(t * 4.3 + o * 2) * .4, 2.1 + Math.abs(Math.cos(t * 2.7 + o)) * .4); }));
}
{ const f0 = riverScene; riverScene = m => { const s = f0(m); riverLife(s, m); return s; }; }
{ const f0 = runcit; runcit = () => { const s = f0(); runcitLife(s); return s; }; }
{ const f0 = stor; stor = () => { const s = f0(); storLife(s); return s; }; }
{ const f0 = bedroom2; bedroom2 = () => { const s = f0(); bedroomLife(s); return s; }; }
{ const f0 = porchNight; porchNight = () => { const s = f0(); porchLife(s); return s; }; }
{ const f0 = hallNight; hallNight = () => { const s = f0(); hallLife(s); return s; }; }
{ const f0 = exteriorM; exteriorM = m => { const s = f0(m); if (m === 'night') exteriorLife(s); return s; }; }
// ================= Episod 2 builders =================
const BK = [-.6, 0, -.55];
const akuPj = () => trim(lad(0x5a6f8a, 0x2a3350, .82), { collar: 0xdfe8f4, placket: 0x4a5f7a, buttons: 0xf2f2f2, cuff: 0xdfe8f4, hem: 0xdfe8f4 });
const akuT = () => trim(lad(0x3a4a5a, 0x2a2a30, .82), { collar: 0x2e3c4a });            // narrator, evening t-shirt
function placeBike(scene, sticker = false) { const b = redBike(); b.position.set(...BK); b.sticker.visible = sticker; scene.add(b); return b; }
const RED = '<div><div style="font-size:1.5em;letter-spacing:.08em;color:#ff4a3a">BASIKAL MERAH</div><div style="font-size:.55em;color:#e8e4da;margin-top:.6em;letter-spacing:.35em">EPISOD 2</div></div>';
const SEPIA = 'sepia(.85) saturate(.75) contrast(1.12) brightness(.82)';
const V3 = (x, y, z) => new T.Vector3(x, y, z);

/** two-bone arm IK: put the hand of p.parts[arm] at world point w (elbow bends naturally). Valid for this frame. */
function reach(p, arm, w, side = 0) {
  const piv = p.parts[arm]; p.updateMatrixWorld(true);
  const v = p.worldToLocal(w.clone()).sub(piv.position), d = clamp(v.length(), .1, .615);
  const cb = clamp((d * d - .0841 - .1089) / .1914, -1, 1), b = -Math.acos(cb);
  const hy = -.29 - .33 * Math.cos(b), hz = -.33 * Math.sin(b);
  v.setLength(d); const th = Math.asin(clamp(-v.x / hy, -1, 1)), a = hy * Math.cos(th);
  const ph = Math.atan2(v.z, v.y) - Math.atan2(hz, a);
  piv.rotation.set(ph, side, th); piv.userData.bend = b; piv.userData.comp = 0;
}
/** where the hand ends up after reach() (or any explicit bend) */
function handAt(p, arm, b) {
  const piv = p.parts[arm]; p.updateMatrixWorld(true);
  return piv.localToWorld(V3(0, -.29 - .33 * Math.cos(b), -.33 * Math.sin(b)));
}
/** kneel on both knees (feet tucked back): k 0 = standing, 1 = fully down */
function kneel(p, k, lean = 0) {
  const kk = smooth(k); p.position.y = p.baseY - .4 * kk;
  for (const n of ['legL', 'legR']) { p.parts[n].rotation.x = -.12 * kk; p.parts[n].userData.bend = 1.5 * kk; p.parts[n].userData.comp = 0; }
  p.parts.torso.rotation.x = lean;
}
/** small wet handprint (canvas decal), glossy */
function printTex(seed) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 320; const g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = 'rgba(28,34,36,.9)'; g.beginPath(); g.ellipse(128, 200, 50, 58, 0, 0, 2 * PI); g.fill();
  [[-56, -8, -.9, 18, 50], [-32, -48, -.2, 15, 66], [-6, -56, -.04, 15, 74], [20, -50, .1, 14, 68], [42, -36, .3, 13, 54]].forEach(([x, y, a, w, h]) => {
    g.save(); g.translate(128 + x, 190 + y); g.rotate(a); g.beginPath(); g.roundRect(-w / 2, -h, w, h + 30, w / 2); g.fill(); g.restore(); });
  for (let i = 0; i < 5; i++) { const x = 80 + r() * 100, l = 30 + r() * 60, w = 4 + r() * 5; g.beginPath(); g.roundRect(x, 230, w, l, w / 2); g.fill(); g.beginPath(); g.arc(x + w / 2, 230 + l, w * .9, 0, 2 * PI); g.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
function handprint(seed, s = .16) {
  const m = new T.MeshStandardMaterial({ map: printTex(seed), transparent: true, roughness: .05, metalness: .55, depthWrite: false });
  const p = new T.Mesh(new T.PlaneGeometry(s, s * 1.25), m); p.castShadow = false; return p;
}
/** upstairs hallway in the morning: dry floor, sun through the side window, Abah's door with small wet handprints */
function hallDay() {
  const scene = K.indoor({ wall: 0xd9ccb0, floor: 0x7a5640, window: false }); scene.background = new T.Color(0x3a3020); scene.fog = new T.Fog(0x3a3020, 7, 16);
  scene.children.filter(o => o.isLight).forEach(l => l.intensity *= .45);
  scene.add(box(.15, 3, 9, 0xd9ccb0, -1.25, 1.5, .5)); scene.add(box(.15, 3, 9, 0xd9ccb0, 1.25, 1.5, .5)); scene.add(box(2.6, .1, 9, 0xe8e0d0, 0, 3.0, .5));
  for (let i = 0; i < 12; i++) scene.add(box(2.4, .01, .02, 0x4a3020, 0, .005, -3.8 + i * .7));
  for (const x of [-1.16, 1.16]) scene.add(box(.02, .12, 8.8, 0x6a4a30, x, .06, .5));                                    // skirting
  const dr = new T.Group(); dr.position.set(-.5, 0, -3.92); scene.add(dr); dr.add(box(1.0, 2.05, .06, 0x9a6a44, .5, 1.03, 0)); dr.add(box(.8, .7, .02, 0x8a5c3a, .5, 1.45, .04)); dr.add(box(.8, .7, .02, 0x8a5c3a, .5, .6, .04));
  dr.add(K.mesh(new T.SphereGeometry(.04, 10, 8), K.mat(0xc8a040, { metalness: .8, roughness: .3 }), .88, 1.0, .06));
  scene.add(box(1.2, 2.2, .05, 0x3a2418, 0, 1.1, -3.97));
  const sign = K.sign('BILIK ABAH', .5, .12, { bg: '#e8dcc0', color: '#2a1d14', font: '800 60px Inter, Arial' }); sign.position.set(0, 2.3, -3.88); scene.add(sign);
  const dl = new T.SpotLight(0xffd8a8, 22, 6, .5, .6, 1.2); dl.position.set(.9, 2.5, -2.2); dl.target.position.set(-.05, 1.15, -3.9); scene.add(dl, dl.target);
  for (const z of [-1.6, 1.4]) { scene.add(box(.06, 2.0, .9, 0x6a4a30, 1.17, 1.0, z)); scene.add(box(.06, 2.0, .9, 0x6a4a30, -1.17, 1.0, z + .6)); }
  // sunny window on the right wall + light shaft + warm sun patch
  scene.add(box(.05, 1.0, 1.1, 0xfff2d0, 1.17, 1.7, -.2, { emissive: 0xffe0a0, emissiveIntensity: 1.4 }));
  for (const dz of [-.28, 0, .28]) scene.add(box(.06, 1.0, .03, 0xe8e0d0, 1.15, 1.7, -.2 + dz)); scene.add(box(.06, .03, 1.1, 0xe8e0d0, 1.15, 1.7, -.2));
  const sun = new T.SpotLight(0xffd090, 60, 9, .55, .5, 1.1); sun.position.set(1.9, 2.4, -.2); sun.target.position.set(-.6, 0, -1.4); sun.castShadow = true; scene.add(sun, sun.target);
  const shaft = new T.Mesh(new T.CylinderGeometry(.35, .75, 2.8, 32, 1, true), new T.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: .07, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
  shaft.position.set(.45, 1.0, -.75); shaft.lookAt(-.6, 0, -1.4); shaft.rotateX(PI / 2); scene.add(shaft);
  scene.add(new T.HemisphereLight(0xfff0d8, 0x5a4030, .5)); const fill = new T.PointLight(0xffe0b8, 4, 8); fill.position.set(0, 2.6, 2.0); scene.add(fill);
  // dressing: frames, side table with vase, clock 7:10, ceiling lamp (off), shoe rack
  [[-1.16, 1.6, -2.7, .5, .4], [-1.16, 1.7, 3.3, .4, .55], [1.16, 1.6, 3.0, .45, .35], [1.16, 1.65, -2.9, .35, .45]].forEach(([x, y, z, w, h], i) => { const f = frame(w, h, 0, [0x8a7a6a, 0x6a7a8a, 0x9a8a70, 0x7a6a7a][i]); f.position.set(x, y, z); f.rotation.y = x < 0 ? PI / 2 : -PI / 2; scene.add(f); });
  const r = rng(51), tb = new T.Group(); tb.position.set(-.98, 0, -2.7); scene.add(tb); tb.add(box(.36, .04, .6, 0x5a3a24, 0, .78, 0)); for (const z of [-.26, .26]) tb.add(box(.04, .76, .04, 0x4a3020, .14, .38, z));
  tb.add(cyl(.06, .045, .22, 0x8a9ab8, 0, .91, .1, 24)); for (let i = 0; i < 5; i++) { const s = cyl(.004, .004, .34, 0x4a7a34, (r() - .5) * .05, 1.12, .1 + (r() - .5) * .05, 4); s.rotation.set((r() - .5) * .4, 0, (r() - .5) * .4); tb.add(s); tb.add(ball(.022, [0xe86a8a, 0xf2e6a0, 0xf4f4f0][i % 3], s.position.x + Math.sin(s.rotation.z) * -.17, 1.28, s.position.z + Math.sin(s.rotation.x) * .17)); }
  const clk = wallClock(-1.16, 2.25, .9, PI / 2, .8); scene.add(clk);
  const cl = new T.Group(); cl.position.set(0, 3.0, .3); scene.add(cl); cl.add(cyl(.006, .006, .5, 0x111111, 0, -.25, 0, 4)); cl.add(K.mesh(new T.ConeGeometry(.16, .14, 32, 1, true), K.mat(0xd8d0c0, { side: T.DoubleSide }), 0, -.55, 0));
  scene.add(slippers(.7, -2.9, .3, 0x2f5f9a), slippers(-.75, 1.9, -.4, 0x8a3a2a));
  const mat = K.mesh(new T.CylinderGeometry(.4, .4, .01, 48), K.mat(0x8a3a3a, { roughness: 1 }), 0, .006, -3.35); mat.scale.z = .55; scene.add(mat);
  motes(scene, r, 70, [.3, 1.1, -.9], [1.6, 2.0, 1.6], 0xffe6b0);
  // the prints (child height, a few overlapping), with a slow drop
  const prints = [[-.24, 1.22, 1, 0], [.12, 1.05, 2, .15], [-.05, 1.42, 3, -.2], [.3, .9, 4, .3], [-.32, .95, 5, -.25]].map(([x, y, sd, a]) => { const h = handprint(sd); h.position.set(x, y, -3.848); h.rotation.z = a; scene.add(h); return h; });
  const drop = K.mesh(new T.SphereGeometry(.009, 12, 10), K.mat(0x1a242c, { roughness: .02, metalness: .7 })); drop.scale.y = 1.6; scene.add(drop);
  addLife(scene, t => { clk.set(7, 10 + (t * .3) % 50); cl.rotation.z = Math.sin(t * .7) * .015; const k = (t * .22) % 1; drop.position.set(-.22, 1.1 - k * .45, -3.846); drop.scale.setScalar(k > .95 ? .001 : 1); });
  return Object.assign(scene, { dr, prints, drop });
}
/** kampung kitchen-dining at breakfast: morning sun through the window, nasi lemak, teh, kettle steaming */
const TB2 = [0, 0, -1.2];
function nasiLemak() {
  const g = new T.Group(); g.add(K.mesh(new T.CylinderGeometry(.15, .12, .02, 40), K.mat(0xf2f2ee, { roughness: .3 }), 0, .01, 0));
  const leaf = K.mesh(new T.CylinderGeometry(.13, .13, .005, 40), K.mat(0x3f7a34), 0, .022, 0); g.add(leaf);
  const rice = K.mesh(new T.SphereGeometry(.06, 24, 16, 0, 2 * PI, 0, PI / 2), K.mat(0xf8f6ee, { roughness: .9 }), -.02, .024, .01); rice.scale.y = .8; g.add(rice);
  g.add(K.mesh(new T.SphereGeometry(.03, 16, 12), K.mat(0xb8281a, { roughness: .4 }), .05, .03, -.04));                   // sambal
  const eg = K.mesh(new T.SphereGeometry(.03, 16, 12, 0, 2 * PI, 0, PI / 2), K.mat(0xf8f8f2), .055, .025, .05); eg.scale.set(1, .6, 1.3); g.add(eg); g.add(ball(.014, 0xf0b020, .055, .036, .05));
  for (let i = 0; i < 3; i++) { const c = K.mesh(new T.CylinderGeometry(.016, .016, .006, 16), K.mat(0x9ac870), -.07 + i * .022, .028, -.06); g.add(c); }
  for (let i = 0; i < 8; i++) g.add(ball(.007, 0xa0602a, .0 + (i % 4) * .016, .03, .075 - Math.floor(i / 4) * .015));
  return g;
}
function tehGlass(x, z) { const g = new T.Group(); g.add(K.mesh(new T.CylinderGeometry(.08, .08, .01, 24), K.mat(0xf2f2ee), 0, .005, 0)); g.add(K.mesh(new T.CylinderGeometry(.038, .032, .12, 24), K.mat(0xb07a4a, { transparent: true, opacity: .85, roughness: .1 }), 0, .07, 0)); g.add(K.mesh(new T.CylinderGeometry(.039, .039, .012, 24), K.mat(0xe8d8c0), 0, .126, 0)); g.position.set(x, 0, z); return g; }
function spoon() { const g = new T.Group(); const h = cyl(.006, .006, .16, 0xc8c8d0, 0, .08, 0, 10); g.add(h); const b = K.mesh(new T.SphereGeometry(.022, 16, 12), K.mat(0xd8d8e0, { metalness: .8, roughness: .2 }), 0, .175, 0); b.scale.set(1, .4, 1.3); g.add(b); return g; }
function dapur() {
  const scene = K.indoor({ wall: 0xe6d8b8, floor: 0x8a6448, window: false }); scene.background = new T.Color(0x3a2e20); scene.fog = new T.Fog(0x3a2e20, 9, 20);
  scene.children.filter(o => o.isLight).forEach(l => l.intensity *= .5);
  scene.add(box(30, 6, .2, 0xe6d8b8, 0, 3, 3.8)); scene.add(box(.2, 6, 30, 0xe6d8b8, 3.9, 3, 0)); scene.add(box(12, .1, 12, 0xf0e8d8, 0, 3.2, 0));
  for (let i = 0; i < 14; i++) scene.add(box(.6, .005, 12, i % 2 ? 0x8a6448 : 0x7e5a40, -3.9 + i * .6, .003, 0));            // planks
  // window with a kampung view, curtains, grille
  const vc = document.createElement('canvas'); vc.width = 512; vc.height = 384; const vg = vc.getContext('2d');
  const sky = vg.createLinearGradient(0, 0, 0, 260); sky.addColorStop(0, '#9cc8ec'); sky.addColorStop(1, '#fff0c8'); vg.fillStyle = sky; vg.fillRect(0, 0, 512, 384);
  vg.fillStyle = '#6aa04a'; vg.fillRect(0, 250, 512, 134); vg.fillStyle = '#4f8a3a'; for (let i = 0; i < 9; i++) { vg.beginPath(); vg.arc(i * 64, 250, 40 + (i % 3) * 14, PI, 2 * PI); vg.fill(); }
  vg.strokeStyle = '#7a5a3a'; vg.lineWidth = 8; vg.beginPath(); vg.moveTo(380, 250); vg.quadraticCurveTo(372, 150, 392, 70); vg.stroke(); vg.fillStyle = '#3f7a34'; for (let i = 0; i < 7; i++) { vg.save(); vg.translate(392, 70); vg.rotate(i * .9); vg.beginPath(); vg.ellipse(40, 0, 44, 9, 0, 0, 2 * PI); vg.fill(); vg.restore(); }
  vg.fillStyle = '#c8b090'; vg.fillRect(60, 190, 120, 70); vg.fillStyle = '#8a3a2a'; vg.beginPath(); vg.moveTo(50, 192); vg.lineTo(120, 150); vg.lineTo(190, 192); vg.fill();
  const vt = new T.CanvasTexture(vc); vt.colorSpace = T.SRGBColorSpace;
  const view = new T.Mesh(new T.PlaneGeometry(1.6, 1.2), new T.MeshBasicMaterial({ map: vt, fog: false })); view.position.set(1.4, 1.9, -3.89); scene.add(view);
  scene.add(box(1.76, .08, .12, 0xf0ead8, 1.4, 1.27, -3.84)); scene.add(box(1.76, .08, .1, 0xf0ead8, 1.4, 2.53, -3.85)); for (const x of [.56, 2.24]) scene.add(box(.08, 1.3, .1, 0xf0ead8, x, 1.9, -3.85));
  for (let i = 1; i < 5; i++) scene.add(box(.015, 1.2, .015, 0x2a2a2a, .6 + i * .32, 1.9, -3.86));
  for (const [x, s] of [[.42, 1], [2.38, -1]]) { const c = box(.36, 1.55, .04, 0xd0503a, x, 1.85, -3.8); scene.add(c); scene.add(box(.36, .1, .045, 0xe8c56a, x, 1.2, -3.79)); }
  const sun = new T.SpotLight(0xffd498, 70, 10, .5, .45, 1.0); sun.position.set(1.6, 2.6, -4.4); sun.target.position.set(.2, .7, -1.2); sun.castShadow = true; scene.add(sun, sun.target);
  const shaft = new T.Mesh(new T.CylinderGeometry(.55, 1.0, 3.2, 32, 1, true), new T.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: .06, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
  shaft.position.set(.9, 1.45, -2.6); shaft.lookAt(.2, .7, -1.2); shaft.rotateX(PI / 2); scene.add(shaft);
  scene.add(new T.HemisphereLight(0xfff0d8, 0x6a4a30, .55)); const fill = new T.PointLight(0xffe0b8, 6, 9); fill.position.set(0, 2.7, 1.2); scene.add(fill);
  // table + breakfast
  const tb = K.table({ w: 1.7, d: 1.05, h: .75, color: 0x6a4024 }); tb.position.set(...TB2); scene.add(tb);
  scene.add(box(1.5, .006, .85, 0xe8e0c8, TB2[0], .753, TB2[2]));
  const nl = nasiLemak(); nl.position.set(0, .756, -1.5); scene.add(nl); const n2 = nasiLemak(); n2.position.set(.05, .756, -.88); n2.rotation.y = PI; scene.add(n2);
  scene.add(tehGlass(.3, -1.55), tehGlass(-.3, -.9));
  const pot = new T.Group(); pot.position.set(-.55, .756, -1.25); scene.add(pot); const pb = K.mesh(new T.SphereGeometry(.1, 32, 24), K.mat(0xe8e4dc, { roughness: .3 }), 0, .09, 0); pb.scale.y = .85; pot.add(pb); pot.add(cyl(.04, .05, .03, 0xe8e4dc, 0, .175, 0, 20));
  const sp = cyl(.015, .025, .12, 0xe8e4dc, .11, .1, 0, 12); sp.rotation.z = -.9; pot.add(sp); const hd = K.mesh(new T.TorusGeometry(.05, .01, 8, 20), K.mat(0xe8e4dc), -.1, .1, 0); pot.add(hd);
  const kuih = new T.Group(); kuih.position.set(.55, .756, -1.15); scene.add(kuih); kuih.add(K.mesh(new T.CylinderGeometry(.13, .12, .015, 32), K.mat(0x2f7a8a), 0, .008, 0));
  for (let i = 0; i < 5; i++) kuih.add(box(.06, .04, .04, [0x4fa04a, 0xf0d060, 0xe86a8a][i % 3], Math.cos(i * 1.25) * .07, .035, Math.sin(i * 1.25) * .07));
  const saji = K.mesh(new T.ConeGeometry(.22, .18, 32, 1, true), K.mat(0xd04a3a, { side: T.DoubleSide }), -.45, .846, -.85); scene.add(saji); scene.add(K.mesh(new T.TorusGeometry(.22, .012, 8, 40), K.mat(0xe8c56a), -.45, .758, -.85)); scene.children[scene.children.length - 1].rotation.x = PI / 2;
  scene.chairs = [[0, -.82, 0], [0, .82, PI], [-1.12, 0, PI / 2], [1.12, 0, -PI / 2]].map(([x, z, ry]) => { const c = K.chair(0x5a3a22); c.position.set(TB2[0] + x, 0, TB2[2] + z); c.rotation.y = ry; scene.add(c); return c; });
  // kitchen counter along the left wall: stove + kettle, rice cooker, rack, hanging pots, fridge
  const ct = new T.Group(); ct.position.set(-3.2, 0, -3.4); scene.add(ct); ct.add(box(3.0, .85, .6, 0x8a6040, 0, .425, 0)); ct.add(box(3.05, .05, .65, 0xd8d0c0, 0, .875, 0));
  ct.add(box(.6, .08, .45, 0x2a2a2e, -.7, .94, 0)); const ket = new T.Group(); ket.position.set(-.7, .98, 0); ct.add(ket);
  const kb = K.mesh(new T.SphereGeometry(.12, 32, 24), K.mat(0xb8b8c0, { metalness: .7, roughness: .25 }), 0, .1, 0); kb.scale.y = .8; ket.add(kb); const ks = cyl(.015, .025, .14, 0xb8b8c0, .12, .13, 0, 12); ks.rotation.z = -.8; ket.add(ks); const kh = K.mesh(new T.TorusGeometry(.08, .012, 8, 24, PI), K.mat(0x2a2a2a), 0, .2, 0); ket.add(kh);
  ct.add(cyl(.13, .13, .22, 0xf2f2ee, .2, 1.01, 0, 32)); ct.add(cyl(.11, .13, .05, 0xd0d0cc, .2, 1.145, 0, 32)); ct.add(box(.05, .05, .02, 0xff6a3a, .2, 1.0, .135, { emissive: 0xff3a1a, emissiveIntensity: 1.2 }));
  const rack = new T.Group(); rack.position.set(.9, .9, 0); ct.add(rack); rack.add(box(.5, .02, .3, 0x9a9aa0, 0, 0, 0)); for (let i = 0; i < 5; i++) { const pl = K.mesh(new T.CylinderGeometry(.11, .11, .012, 32), K.mat([0xf2f2ee, 0x7ab0d0, 0xf2f2ee][i % 3]), -.18 + i * .09, .12, 0); pl.rotation.z = PI / 2 - .15; rack.add(pl); }
  ct.add(box(2.6, .04, .12, 0x5a3a24, 0, 1.75, -.22)); for (let i = 0; i < 5; i++) { const pt = new T.Group(); pt.position.set(-1.0 + i * .5, 1.7, -.18); ct.add(pt); pt.add(cyl(.004, .004, .1, 0x333333, 0, -.05, 0, 4)); pt.add(K.mesh(new T.CylinderGeometry(.1 - (i % 2) * .03, .08, .12, 24, 1, true), K.mat([0x2a2a2e, 0xb8b8c0][i % 2], { side: T.DoubleSide, metalness: .5, roughness: .4 }), 0, -.2, 0)); }
  const fr = new T.Group(); fr.position.set(-5.5, 0, -1.4); fr.rotation.y = PI / 2; scene.add(fr); fr.add(box(.8, 1.8, .7, 0xe8e8ec, 0, .9, 0)); fr.add(box(.02, .4, .02, 0x9a9a9a, .32, 1.2, .36));
  for (let i = 0; i < 4; i++) fr.add(box(.07, .07, .01, [0xd04a3a, 0x3f8a3a, 0xf0c040, 0x3f6fb8][i], -.2 + (i % 2) * .15, 1.4 - Math.floor(i / 2) * .15, .356));
  // walls: clock 7:15, calendar, family frame, ceiling fan
  const clk = wallClock(-1.0, 2.55, -3.88, 0, 1.1); scene.add(clk);
  const cal = K.sign('DISEMBER', .42, .1, { bg: '#c0303a', color: '#fff', font: '900 60px Inter, Arial' }); cal.position.set(-1.9, 2.25, -3.87); scene.add(cal); scene.add(box(.44, .5, .01, 0xf8f4ea, -1.9, 1.98, -3.89));
  const fm = frame(.6, .44, 0, 0xa89a80); fm.position.set(3.83, 1.9, -2.0); fm.rotation.y = -PI / 2; scene.add(fm);
  const fan = new T.Group(); fan.position.set(0, 3.1, -1.2); scene.add(fan); fan.add(cyl(.02, .02, .3, 0x333333, 0, .1, 0, 8)); fan.add(cyl(.09, .09, .08, 0x8a8a8a, 0, -.05, 0, 24));
  for (let i = 0; i < 3; i++) { const bg = new T.Group(); bg.add(box(.65, .01, .12, 0x8a6a4a, .38, -.08, 0)); bg.rotation.y = i * 2 * PI / 3; fan.add(bg); }
  // cat asleep by the counter
  const cat = new T.Group(); cat.position.set(-2.6, 0, -2.6); cat.rotation.y = .8; scene.add(cat); const cm = K.mat(0x3a3a3a, { roughness: .9 });
  const cb = K.mesh(new T.SphereGeometry(.13, 32, 24), cm, 0, .08, 0); cb.scale.set(1.5, .7, 1.05); cat.add(cb); const chd = K.mesh(new T.SphereGeometry(.075, 32, 24), cm, .18, .07, .06); cat.add(chd);
  for (const s of [-1, 1]) cat.add(K.mesh(new T.ConeGeometry(.025, .05, 16), cm, .19, .14, .06 + s * .04)); const ctl = K.mesh(new T.TorusGeometry(.16, .022, 12, 32, PI * .9), cm, -.02, .04, 0); ctl.rotation.x = PI / 2; cat.add(ctl);
  // steam
  const sm = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .2, depthWrite: false }), steam = [];
  for (let i = 0; i < 18; i++) { const s = new T.Mesh(new T.SphereGeometry(.03, 12, 8), sm.clone()); s.o = [i % 3, Math.random()]; scene.add(s); steam.push(s); }
  const src = [[-3.9 + .12 * Math.cos(-.8) + .1, 1.13, -3.4], [.3, .9, -1.55], [-.3, .9, -.9]];
  motes(scene, rng(8), 60, [.7, 1.4, -2.2], [1.4, 1.4, 1.6], 0xffe6b0);
  addLife(scene, t => { fan.rotation.y = t * 4.5; clk.set(7, 15 + (t * .2) % 40); cb.scale.y = .7 + Math.sin(t * 2.0) * .03; ctl.rotation.z = Math.sin(t * .6) * .1;
    steam.forEach((s, i) => { const [k, o] = s.o, ph = (t * .35 + o + i * .17) % 1, [x, y, z] = src[k]; s.position.set(x + Math.sin(t * 2 + i) * .03 * ph, y + ph * (k ? .25 : .45), z + Math.cos(t * 1.7 + i) * .03 * ph); s.scale.setScalar(k ? .4 + ph * .8 : .6 + ph * 2.2); s.material.opacity = (k ? .08 : .22) * Math.sin(ph * PI); }); });
  return scene;
}
/** Abah at breakfast: day clothes + a shirt pocket */
function abahPagi() { const p = abahDay(); p.pocket = box(.13, .14, .012, 0x267868, .13, 1.24, .162); p.add(p.pocket); p.add(box(.13, .02, .014, 0x1f6a5a, .13, 1.305, .163)); return p; }
/** kampung surau, late afternoon: raised timber hall, limas roof with crescent, serambi, steps, slippers, beduk, kolah */
function surau() {
  const scene = K.outdoor({ skyTop: '#5f8cc4', skyBottom: '#f4d3a2', fog: 0xe8c8a0, fogNear: 14, fogFar: 60, grass: 0x6a9a44, sunPos: [-10, 6, 7], range: 16 });
  scene.children.filter(o => o.isDirectionalLight).forEach(l => { l.color.set(0xffcf96); l.intensity *= 1.1; });
  const S0 = new T.Group(); S0.position.set(0, 0, -4); scene.add(S0);
  const FL = .7, WH = '#f2eee2', TR = 0x2f7a4a;
  for (const x of [-3, -1.5, 0, 1.5, 3]) for (const z of [-2.5, -1, .5, 2.5, 4]) S0.add(cyl(.09, .11, FL, 0x9a9a92, x, FL / 2, z, 12));     // stilts
  S0.add(box(6.4, .12, 5.4, 0x8a5a36, 0, FL, 0)); S0.add(box(6.4, .12, 1.6, 0x7a4e2e, 0, FL, 3.3));                                     // hall + serambi floor
  for (let i = 0; i < 6; i++) S0.add(box(6.4, .005, .02, 0x5a3a22, 0, FL + .062, 2.6 + i * .27));
  const wall = (w, h, x, z, ry) => { const m = box(w, h, .1, 0xf2eee2, x, FL + h / 2, z); m.rotation.y = ry; S0.add(m); return m; };
  wall(6.2, 2.4, 0, -2.6, 0); wall(5.2, 2.4, -3.1, 0, PI / 2); wall(5.2, 2.4, 3.1, 0, PI / 2);
  for (const x of [-2.15, 2.15]) wall(1.9, 2.4, x, 2.5, 0); wall(2.4, .6, 0, 2.5, 0).position.y = FL + 2.1;
  const doorIn = box(2.4, 1.8, .05, 0x2a2018, 0, FL + .9, 2.44); S0.add(doorIn);                                                         // dark inside through the open door
  S0.add(box(6.3, .14, .14, TR, 0, FL + 2.45, 2.52)); S0.add(box(6.3, .14, .14, TR, 0, FL + .07, 2.56));
  for (const x of [-2.4, -1.6, 1.6, 2.4]) { S0.add(box(.62, .95, .06, 0x2a4a3a, x, FL + 1.35, 2.56)); for (let k = 0; k < 6; k++) { const l = box(.56, .03, .04, TR, x, FL + .96 + k * .15, 2.6); l.rotation.x = -.5; S0.add(l); } S0.add(box(.72, .06, .1, 0xf2eee2, x, FL + .85, 2.6)); }
  for (const z of [-1.6, 0, 1.4]) for (const s of [-1, 1]) { S0.add(box(.06, .95, .62, 0x2a4a3a, s * 3.16, FL + 1.35, z)); for (let k = 0; k < 6; k++) { const l = box(.04, .03, .56, TR, s * 3.2, FL + .96 + k * .15, z); l.rotation.z = s * .5; S0.add(l); } }
  // roof: limas (two tiers) + crescent finial; serambi lean-to
  const rm = K.mat(0x2a6a4a, { roughness: .6 });
  const r1 = K.mesh(new T.ConeGeometry(4.9, 1.7, 4, 1), rm, 0, FL + 2.4 + .85, 0); r1.rotation.y = PI / 4; r1.scale.set(1.0, 1, .85); S0.add(r1);
  const r2 = K.mesh(new T.ConeGeometry(1.9, 1.2, 4, 1), rm, 0, FL + 3.6 + .6, 0); r2.rotation.y = PI / 4; S0.add(r2); S0.add(box(1.9, .5, 1.9, 0xf2eee2, 0, FL + 3.55, 0));
  S0.add(cyl(.03, .03, .5, 0xd8b84a, 0, FL + 5.0, 0, 8)); const cr = K.mesh(new T.TorusGeometry(.18, .035, 12, 32, PI * 1.35), K.mat(0xe8c84a, { metalness: .6, roughness: .3 }), 0, FL + 5.42, 0); cr.rotation.z = -PI * .4; S0.add(cr);
  const lean = box(6.8, .08, 2.1, 0x2a6a4a, 0, FL + 2.55, 3.45); lean.rotation.x = .2; S0.add(lean); S0.add(box(6.8, .14, .1, 0xf2eee2, 0, FL + 2.3, 4.45));
  for (const x of [-3.2, -1.1, 1.1, 3.2]) S0.add(cyl(.06, .06, 2.3, 0xf2eee2, x, FL + 1.15, 4.35, 12));
  for (const s of [-1, 1]) { S0.add(box(.06, .5, 1.6, 0x6a4428, s * 3.2, FL + .3, 3.5)); S0.add(box(.08, .06, 1.6, 0x5a3820, s * 3.2, FL + .58, 3.5)); }
  // steps on the right of the serambi
  const ST = new T.Group(); ST.position.set(2.2, 0, 4.1 + .1); S0.add(ST);
  for (let i = 0; i < 3; i++) { ST.add(box(1.0, .06, .3, 0x7a4e2e, 0, FL - (i + 1) * .2 + .03, .35 + i * .28)); }
  for (const x of [-.48, .48]) { const sr = box(.06, .06, 1.1, 0x5a3820, x, FL * .55, .65); sr.rotation.x = .6; ST.add(sr); }
  // beduk drum hanging at the left of the serambi
  const bd = new T.Group(); bd.position.set(-2.6, FL + 1.55, 3.9); S0.add(bd); const dr = K.mesh(new T.CylinderGeometry(.32, .32, .7, 32), K.mat(0x8a3a1a), 0, 0, 0); dr.rotation.z = PI / 2; bd.add(dr);
  for (const s of [-1, 1]) { const sk = K.mesh(new T.CylinderGeometry(.3, .3, .02, 32), K.mat(0xe8d8b0), s * .36, 0, 0); sk.rotation.z = PI / 2; bd.add(sk); }
  for (const s of [-1, 1]) bd.add(cyl(.01, .01, .7, 0x2a2018, s * .25, .6, 0, 4));
  const sg = K.sign('SURAU AN-NUR', 1.7, .34, { bg: '#2f7a4a', color: '#f4e8c0', font: '900 70px Inter, Arial' }); sg.position.set(0, FL + 2.85, 4.48); S0.add(sg);
  // ground: sandy path, slippers at the steps, kolah + tap, bikes, motorbike, palms, fence, banana, flowers
  scene.add(box(1.4, .02, 12, 0xd8c49a, 2.2, .01, 5)); scene.add(box(10, .02, 1.2, 0xd8c49a, -1, .01, 1.6));
  scene.add(slippers(1.9, 1.3, .1, 0x2f5f9a), slippers(2.45, 1.25, -.2, 0x1a1a1a), slippers(2.1, 1.6, .5, 0x8a3a2a), slippers(2.7, 1.55, .3, 0x3a7a4a));
  const kl = new T.Group(); kl.position.set(-4.4, 0, 1.2); scene.add(kl); kl.add(box(1.2, .6, .7, 0xc8c8c0, 0, .3, 0)); kl.add(box(1.1, .02, .6, 0x5a8aa0, 0, .58, 0, { roughness: .05, metalness: .3 }));
  kl.add(cyl(.02, .02, .9, 0x9a9aa0, -.4, .9, -.25, 8)); const tp = cyl(.015, .015, .2, 0x9a9aa0, -.32, 1.33, -.25, 8); tp.rotation.z = PI / 2; kl.add(tp);
  const mb = bicycle(0x2f6fb8); mb.scale.setScalar(1.25); mb.position.set(4.1, 0, 1.8); mb.rotation.y = -.5; scene.add(mb); const ob = bicycle(0x2a2a2a); ob.scale.setScalar(1.25); ob.position.set(4.6, 0, 1.1); ob.rotation.y = -.45; scene.add(ob);
  const mt = motor(0x9a1a1a); mt.position.set(-3.0, 0, 2.6); mt.rotation.y = .3; scene.add(mt);
  const r = rng(71);
  for (let i = 0; i < 5; i++) { const pm = new T.Group(); pm.add(cyl(.12, .16, 6, 0x8a6a42, 0, 3, 0, 10)); for (let j = 0; j < 7; j++) { const lg = new T.Group(); lg.add(box(2.0, .04, .35, 0x4f8a35, .9, 6, 0)); lg.rotation.y = j * PI / 3.5; lg.rotation.z = -.35 - r() * .15; pm.add(lg); } pm.position.set([-6.5, 6.0, -9, 9.5, 7][i], 0, [-6, -5, -2, 0, -9][i]); pm.rotation.z = (r() - .5) * .08; scene.add(pm); }
  [[-7.5, 4, 1.4], [8.5, 5.5, 1.5], [-11, -8, 1.8], [11, -9, 1.7], [0, -12, 1.9], [-4, -11, 1.6], [5, -12, 1.6]].forEach(([x, z, s], i) => scene.add(K.tree(x, z, s, i + 120)));
  for (let i = -8; i <= 8; i++) { if (Math.abs(i * .9 - 2.2) < 1.0) continue; scene.add(box(.07, .8, .07, 0xd8d0c0, i * .9, .4, 9)); } scene.add(box(15.4, .05, .05, 0xd8d0c0, -.4, .7, 9));
  scene.add(banana(-5.6, 3.6, 1.0, r), banana(6.4, 3.4, 1.1, r), bush(-2.5, 6.5, 1.0, r), bush(5.2, 6.8, 1.1, r), bush(-6.2, 6.0, .9, r));
  scene.add(pot(1.3, 0, 4.3, 1.1), pot(3.1, 0, 4.4, 1.0, 0x8a4a2a));
  grassField(scene, r, 520, () => { const x = -10 + r() * 20, z = -1 + r() * 10; return (Math.abs(x - 2.2) < .8 || Math.abs(z - 1.6) < .7 || (Math.abs(x) < 3.4 && z < .5)) ? null : [x, z]; }, 0x5a8a3c);
  flowerField(scene, r, 120, () => { const x = -9 + r() * 18, z = 2 + r() * 6; return Math.abs(x - 2.2) < .9 ? null : [x, z]; });
  const ck = [[-1.5, 5.0, .5], [-.6, 5.8, 2.2], [3.6, 6.0, 4.0], [-3.8, 4.6, 1.0]].map(([x, z, o], i) => { const c = chicken(i % 2 ? 0x8a4a22 : 0xf2efe6); c.position.set(x, 0, z); c.o = o; scene.add(c); return c; });
  birds(scene, r, 7, 0x2a2d34); butterflies(scene, r, 5, [[-2, .5, 5], [4.5, .6, 5.5], [-5, .5, 3], [1, .5, 6.5]]);
  const lv = [], lm = K.mat(0x8a7a3a); for (let i = 0; i < 8; i++) { const l = box(.06, .004, .03, 0x9a7a3a, 0, 0, 0); l.o = r() * 9; scene.add(l); lv.push(l); }
  addLife(scene, t => { ck.forEach(c => { const o = c.o, pk = Math.max(0, Math.sin(t * 2.4 + o * 3)) ** 4; c.head.rotation.z = -pk * 1.2; c.head.position.y = .3 - pk * .1; c.rotation.y = o * 2 + Math.sin(t * .3 + o) * 1.2; });
    lv.forEach((l, i) => { const o = l.o, k = (t * .08 + o) % 1; l.position.set(-6 + ((o * 3 + t * .4) % 12), 4 - k * 4 + .01, 3 + Math.sin(t * .7 + o) * 2); l.rotation.set(t * 2 + o, t + o, 0); });
    bd.rotation.z = Math.sin(t * .6) * .01; });
  const deck = new T.Group(); deck.position.set(0, FL + .06, -4 + 4.25); scene.add(deck);     // y = serambi floor top, z = its front edge
  return Object.assign(scene, { deck });
}
/** seat a person on the serambi edge (legs hanging): x along the edge */
function edgeSit(p, x) { p.position.set(x, -.35, -.18); p.baseY = -.35; return p; }
function pakMatSit() { const p = pakMat(); p.children.filter(o => o.isMesh && o.geometry.type === 'CylinderGeometry' && o.geometry.parameters.openEnded && Math.abs(o.position.y - .45) < .01).forEach(o => o.visible = false); return p; }
/** hand torch (lampu suluh): body + glowing lens + spotlight + soft beam cone */
function lampuSuluh(scene, I = 60) {
  const g = new T.Group(); scene.add(g);
  const body = cyl(.028, .028, .2, 0x1a1a1e, 0, 0, -.06, 20); body.rotation.x = PI / 2; g.add(body);
  const head = cyl(.045, .03, .07, 0x9a9aa0, 0, 0, .07, 24); head.rotation.x = PI / 2; head.material = K.mat(0x9a9aa0, { metalness: .8, roughness: .25 }); g.add(head);
  const lens = K.mesh(new T.CircleGeometry(.04, 24), K.glow(0xfff4d8, 6), 0, 0, .106); g.add(lens);
  const sp = new T.SpotLight(0xfff0d0, I, 14, .36, .55, 1.3); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.position.set(0, 0, .1); g.add(sp); scene.add(sp.target);
  const beam = new T.Mesh(new T.ConeGeometry(1.2, 4.5, 32, 1, true), new T.MeshBasicMaterial({ color: 0xfff0d0, transparent: true, opacity: .055, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }));
  beam.geometry.translate(0, -2.25, 0); beam.geometry.rotateX(-PI / 2); beam.position.z = .1; g.add(beam);
  const f = (pos, at, on = 1) => { g.position.copy(pos); g.lookAt(at); sp.target.position.copy(at); sp.intensity = I * on; lens.material.emissiveIntensity = 6 * on; beam.visible = on > .05; beam.material.opacity = .055 * on; };
  f.g = g; f.beam = beam; return f;
}
/** night river additions: moon, stars, low mist already in riverScene */
function nightSky(scene) {
  scene.add(K.mesh(new T.SphereGeometry(1.4, 24, 16), K.glow(0xf4f0d8, 1.6), -8, 13, -40));
  const halo = new T.Mesh(new T.SphereGeometry(4, 24, 16), new T.MeshBasicMaterial({ color: 0x9fb4ff, transparent: true, opacity: .06, depthWrite: false, fog: false })); halo.position.set(-8, 13, -40); scene.add(halo);
  const r = rng(4), sp = []; for (let i = 0; i < 500; i++) sp.push((r() - .5) * 140, 8 + r() * 50, -45 - r() * 25);
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); scene.add(new T.Points(sg, new T.PointsMaterial({ color: 0xdfe6ff, size: .22, fog: false })));
  const moon = new T.DirectionalLight(0x9fb4ff, 1.4); moon.position.set(-6, 9, -10); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); const c = moon.shadow.camera; c.left = c.bottom = -12; c.right = c.top = 12; scene.add(moon, moon.target);
}
/** aku hides here at the river (night): a banana clump + bush between him and Abah */
const AKU = [2.9, 0, 2.0], AKUR = Math.atan2(-.6 - 2.9, .3 - 2.0);
function hideSpot(scene) { const r = rng(91); scene.add(banana(2.0, 2.9, 1.0, r)); scene.add(bush(1.6, 2.35, .8, r, 0x2f4a2c)); }
/** wet ghost: water drops falling from him */
function ghostDrips(scene, gb, n = 6) {
  const m = K.mat(0x9fd0e8, { transparent: true, opacity: .8, emissive: 0x2a5a7a, emissiveIntensity: .5 }), list = [];
  for (let i = 0; i < n; i++) { const d = K.mesh(new T.SphereGeometry(.008, 8, 6), m); d.scale.y = 1.8; d.castShadow = false; scene.add(d); list.push(d); }
  const v = new T.Vector3();
  return (t, a = 1) => list.forEach((d, i) => { const k = (t * 1.1 + i / n) % 1, arm = i % 2 ? gb.parts.armL : gb.parts.armR; gb.updateMatrixWorld(true); v.set((i % 3 - 1) * .03, -.64, .02); arm.localToWorld(v); d.position.set(v.x, v.y * (1 - k * k), v.z); d.material.opacity = .8 * a; d.visible = a > .05; });
}
/** young boys for the 1998 flashback */
const hafiz = () => lad(0xe8e8e0, 0x24345a, .7), abahKecil = () => lad(0x8a6a4a, 0x3a3a44, .72);
// ================= Episod Akhir builders =================
const RED3 = '<div><div style="font-size:1.5em;letter-spacing:.08em;color:#ff4a3a">BASIKAL MERAH</div><div style="font-size:.55em;color:#e8e4da;margin-top:.6em;letter-spacing:.35em">EPISOD 3</div></div>';
const BKB = [AKU[0] - Math.sin(AKUR) * 1.3, 0, AKU[2] - Math.cos(AKUR) * 1.3];     // the bike that appears right behind me (on the path)
/** red bike with pedals + spinnable wheels; noBell removes the bell (only a bare clamp stays) */
function redBike3({ noBell = false } = {}) {
  const b = redBike(); b.sticker.visible = false;
  b.wheels = b.children.filter(o => o.isMesh && o.geometry.type === 'CylinderGeometry' && Math.abs(o.geometry.parameters.height - .44) < .001);
  const bell = b.children.find(o => o.isMesh && o.geometry.type === 'CylinderGeometry' && o.geometry.parameters.radiusTop === .03 && Math.abs(o.geometry.parameters.height - .025) < .001);
  if (noBell && bell) { bell.visible = false; { const cl = K.mesh(new T.TorusGeometry(.024, .006, 12, 24), K.mat(0x8a8a88, { metalness: .7, roughness: .4 }), .32, .7, -.12); cl.rotation.y = PI / 2; b.add(cl); b.add(box(.012, .02, .012, 0x6a5a4a, .32, .73, -.12, { metalness: .5, roughness: .6 })); b.add(cyl(.005, .005, .03, 0x5a4a3a, .32, .745, -.12, 8)); } }
  const cr = new T.Group(); cr.position.set(-.05, .3, 0); b.add(cr); cr.add(K.mesh(new T.CylinderGeometry(.05, .05, .015, 24), K.mat(0x9a9aa0, { metalness: .8, roughness: .3 }), 0, 0, .03)); cr.children[0].rotation.x = PI / 2;
  for (const s of [-1, 1]) { const arm = new T.Group(); arm.rotation.z = s > 0 ? 0 : PI; cr.add(arm); arm.add(box(.016, .13, .012, 0x2a2a2e, 0, -.065, s * .05)); arm.add(box(.07, .018, .05, 0x1a1a1e, 0, -.13, s * .075)); arm.pedal = arm.children[1]; }
  b.crank = cr; b.bell = bell;
  b.spin = a => { b.wheels.forEach(w => w.rotation.x = 0); b.wheels.forEach(w => { w.rotation.set(0, 0, a); }); cr.rotation.z = a * .55; cr.children.slice(1).forEach(arm => arm.pedal.rotation.z = -cr.rotation.z - arm.rotation.z); };
  return b;
}
/** rusty bell texture: rust noise + the engraved name (u .25 = the side facing +z) */
function rustTex(name = 'HAFIZ') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), r = rng(12);
  g.fillStyle = '#8a5a34'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = ['#6a3a1e', '#a8683a', '#5a4a3e', '#b87a44', '#7a7a74', '#4a2a16'][i % 6] + (i % 3 ? '88' : 'cc'); g.beginPath(); g.arc(r() * 1024, r() * 512, 2 + r() * 18, 0, 2 * PI); g.fill(); }
  g.fillStyle = 'rgba(160,160,156,.35)'; for (let i = 0; i < 60; i++) g.fillRect(r() * 1024, r() * 512, 10 + r() * 40, 3);
  if (name) { g.save(); g.translate(256, 300); g.scale(1, 1.25); g.font = '900 118px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '10px';
    g.fillStyle = 'rgba(30,14,6,.95)'; g.fillText(name, 0, 0); g.fillStyle = 'rgba(220,170,110,.55)'; g.fillText(name, -3, -4); g.fillStyle = 'rgba(40,20,8,.95)'; g.fillText(name, 2, 2); g.restore(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** the old bell dug out of the ground: rusty dome + base + lever (scale 1 = 8 cm across) */
function rustyBell(name = 'HAFIZ') {
  const g = new T.Group(), rm = new T.MeshStandardMaterial({ map: rustTex(name), roughness: .85, metalness: .35 });
  const dome = new T.Mesh(new T.SphereGeometry(.04, 64, 32, 0, 2 * PI, 0, PI / 2), rm); dome.scale.y = .62; dome.position.y = .012; dome.castShadow = true; g.add(dome);
  const rim = new T.Mesh(new T.CylinderGeometry(.04, .04, .012, 64, 1, true), rm); rim.position.y = .006; g.add(rim);
  g.add(K.mesh(new T.CylinderGeometry(.0395, .0395, .002, 48), new T.MeshStandardMaterial({ color: 0x3a2414, roughness: 1 }), 0, .0005, 0));
  g.add(K.mesh(new T.SphereGeometry(.007, 16, 12), K.mat(0x6a4a2a, { metalness: .5, roughness: .6 }), 0, .038, 0));
  const lev = new T.Group(); lev.position.set(.03, .004, 0); g.add(lev); lev.add(box(.03, .005, .009, 0x5a3a20, .016, 0, 0, { metalness: .4, roughness: .7 })); lev.add(K.mesh(new T.SphereGeometry(.006, 12, 8), K.mat(0x5a3a20), .032, .002, 0));
  g.add(box(.014, .012, .02, 0x4a2e18, -.034, .004, 0)); g.lever = lev; return g;
}
/** soil crumbs on something just dug out */
function crumbs(parent, n, rad, y, seed = 5) { const r = rng(seed); for (let i = 0; i < n; i++) { const a = r() * 2 * PI, d = r() * rad; parent.add(K.mesh(new T.DodecahedronGeometry(.002 + r() * .004, 0), K.mat(0x3a2616), Math.cos(a) * d, y + r() * .01, Math.sin(a) * d)); } }
/** dug-up ground: dark loose soil patch, mound, hole; .hole position */
function digSpot(x, z, { open = 1 } = {}) {
  const g = new T.Group(); g.position.set(x, 0, z); const soil = K.mat(0x4a3220, { roughness: 1, flatShading: false });
  const patch = K.mesh(new T.CylinderGeometry(.75, .8, .02, 48), soil, 0, .005, 0); patch.scale.z = .75; g.add(patch);
  const mound = K.mesh(new T.SphereGeometry(.38, 32, 16, 0, 2 * PI, 0, PI / 2), K.mat(0x553a24, { roughness: 1, flatShading: false }), .55, 0, .15); mound.scale.set(1, .42, .8); g.add(mound);
  const hole = K.mesh(new T.CylinderGeometry(.24, .2, .022, 40), new T.MeshStandardMaterial({ color: 0x1a110a, roughness: 1 }), -.05, .008, 0); hole.scale.z = .8; hole.visible = open > 0; g.add(hole);
  const r = rng(19); for (let i = 0; i < 40; i++) { const a = r() * 2 * PI, d = .25 + r() * .55; g.add(K.mesh(new T.DodecahedronGeometry(.012 + r() * .02, 0), K.mat(i % 2 ? 0x5a3e26 : 0x3e2a1a), Math.cos(a) * d, .01, Math.sin(a) * d * .75)); }
  g.hole = hole; g.mound = mound; return g;
}
/** cangkul (hoe): handle along +y from the blade end; origin at the blade */
function cangkul() {
  const g = new T.Group(); g.add(cyl(.018, .02, 1.15, 0x8a6a42, 0, .575, 0, 12)); const bl = box(.2, .02, .22, 0x6a6a70, 0, .02, .1, { metalness: .6, roughness: .45 }); bl.rotation.x = .25; g.add(bl);
  g.add(cyl(.03, .03, .06, 0x4a4a50, 0, .04, 0, 12)); return g;
}
/** two-handed hoe swing: p faces +z (local); swing u in 0..1 (0 = raised, 1 = struck). Places the hoe + both hands. */
function hoeSwing(p, hoe, u) {
  p.updateMatrixWorld(true); const s = p.scale.x;
  const ang = lerp(-1.95, -.25, u);                                              // hoe angle from vertical, pivoting near the hands
  const hands = new T.Vector3(0, lerp(1.32, .95, u) * s, lerp(.22, .42, u) * s);
  const dir = new T.Vector3(0, Math.cos(PI - ang), Math.sin(PI - ang) * -1);     // handle direction from hands toward the blade
  const h1 = hands.clone(), h2 = hands.clone().addScaledVector(V3(0, 1, 0).applyAxisAngle(V3(1, 0, 0), ang), -.22 * s);
  const blade = hands.clone().addScaledVector(V3(0, 1, 0).applyAxisAngle(V3(1, 0, 0), ang), -.95 * s);
  p.parts.torso.rotation.x = lerp(.05, .35, u);
  const w1 = p.localToWorld(h1.clone()), w2 = p.localToWorld(h2.clone()), wb = p.localToWorld(blade.clone());
  reach(p, 'armR', w1.clone().add(V3(0, 0, 0))); reach(p, 'armL', w2);
  hoe.position.copy(wb); hoe.lookAt(w1); hoe.rotateX(PI / 2); return wb;
}
/** lit window with Abah's silhouette (head + kopiah + shoulders) standing behind the glass */
function silTex() {
  const c = document.createElement('canvas'); c.width = 400; c.height = 340; const g = c.getContext('2d'), gr = g.createRadialGradient(200, 150, 20, 200, 170, 260);
  gr.addColorStop(0, '#ffd890'); gr.addColorStop(1, '#c87830'); g.fillStyle = gr; g.fillRect(0, 0, 400, 340);
  g.fillStyle = '#120a06'; g.beginPath(); g.ellipse(232, 170, 48, 56, 0, 0, 2 * PI); g.fill(); g.fillRect(186, 92, 92, 40); g.beginPath(); g.ellipse(232, 92, 46, 9, 0, 0, 2 * PI); g.fill();
  g.beginPath(); g.moveTo(120, 340); g.quadraticCurveTo(128, 238, 210, 228); g.lineTo(256, 228); g.quadraticCurveTo(338, 238, 346, 340); g.fill(); g.fillRect(212, 212, 40, 30);
  g.fillStyle = '#2a2a2a'; g.fillRect(196, 0, 8, 340); g.fillRect(0, 168, 400, 8);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
/** kampung back yard: back of the stilt house, old chicken coop, clothes line, tempayan, banana, coconut, fence + road */
const COOP = [2.3, 0, -1.6], DIG = [4.0, 0, -2.7];
function belakangRumah(mood = 'morning') {
  const night = mood === 'night';
  const scene = night ? K.outdoor({ mood: 'night', fog: 0x10162a, fogNear: 6, fogFar: 32, range: 14, grass: 0x2e3a28 })
    : K.outdoor({ skyTop: '#86b6e2', skyBottom: '#f6e2bc', fog: 0xe8dcc0, fogNear: 10, fogFar: 46, grass: 0x6a9a48, sunPos: [9, 6, 4], range: 14 });
  if (night) { nightSky(scene); scene.add(new T.HemisphereLight(0x5a6aa0, 0x10141c, .55)); }
  scene.children.filter(o => o.isMesh && o.geometry.type === 'PlaneGeometry').forEach(o => o.material = K.mat(night ? 0x2a3424 : 0x7a9a4a, { roughness: 1 }));
  // the house (back side faces +z): stilts, timber walls, back door + steps, windows
  const H = new T.Group(); H.position.set(-1.2, 0, -5.2); scene.add(H); const wd = night ? 0x6a4a32 : 0x9a6a42;
  for (let i = 0; i < 6; i++) for (const z of [-2, 1.9]) H.add(cyl(.11, .11, 1.0, 0x8a8a84, -4 + i * 1.6, .5, z, 12));
  H.add(box(8.4, .14, 4.2, 0x5a3a22, 0, 1.05, 0)); H.add(box(8.4, 2.6, 4.0, wd, 0, 2.42, -.1));
  for (let i = 0; i < 28; i++) H.add(box(.025, 2.6, .02, 0x7a5434, -4.15 + i * .31, 2.42, 1.91));
  const rf = K.mesh(new T.ConeGeometry(6.2, 2.3, 4, 1), K.mat(night ? 0x5a3424 : 0x8a4a2a), 0, 4.85, -.1); rf.rotation.y = PI / 4; rf.scale.set(1.0, 1, .52); H.add(rf);
  H.add(box(.95, 1.85, .08, 0x5a3420, 1.6, 2.05, 1.94)); H.add(box(1.1, .08, .1, 0x3a2418, 1.6, 3.0, 1.96));
  for (let i = 0; i < 5; i++) H.add(box(1.1, .06, .32, 0x6a4a2a, 1.6, .2 + i * .2, 2.15 + (4 - i) * .26));
  for (const s of [-1, 1]) { const rl = box(.05, .05, 1.5, 0x5a3820, 1.6 + s * .55, .75, 2.75); rl.rotation.x = .62; H.add(rl); }
  const win = (x, lit) => { if (lit) { const pane = new T.Mesh(new T.PlaneGeometry(1.0, .85), new T.MeshBasicMaterial({ map: silTex() })); pane.position.set(x, 2.55, 1.985); H.add(pane); H.add(box(1.0, .85, .06, 0x2a1a10, x, 2.55, 1.95)); }
    else H.add(box(1.0, .85, .06, night ? 0x0e1426 : 0x2a3a4a, x, 2.55, 1.95));
    H.add(box(1.14, .07, .1, 0xd8d0c0, x, 2.1, 1.98)); H.add(box(.05, .85, .08, 0xd8d0c0, x, 2.55, 1.98)); for (const s of [-1, 1]) { const sh = box(.48, .85, .04, 0x2f6a4a, x + s * .76, 2.55, 2.0); H.add(sh); } };
  win(-2.2, false); win(-.4, false); win(3.1, night);
  H.add(box(.5, .02, .3, 0x8a8a8a, 3.4, 2.3, 2.1)); H.add(cyl(.02, .02, 1.0, 0x8a8a8a, 3.55, 1.8, 2.05, 8));
  // coop: raised box, planks, wire mesh front, slanted rusty zinc roof, ramp
  const C = new T.Group(); C.position.set(...COOP); C.rotation.y = -.25; scene.add(C);
  for (const [x, z] of [[-.75, -.5], [.75, -.5], [-.75, .5], [.75, .5]]) C.add(cyl(.05, .05, .55, 0x5a4a3a, x, .27, z, 8));
  C.add(box(1.6, .06, 1.1, 0x6a5038, 0, .56, 0)); C.add(box(1.6, .9, .05, 0x6a5038, 0, 1.03, -.53)); for (const s of [-1, 1]) C.add(box(.05, .9, 1.1, 0x6a5038, s * .78, 1.03, 0));
  for (let i = 0; i < 6; i++) C.add(box(.012, .9, .015, 0x4a3828, -.7 + i * .28, 1.03, -.505));
  for (let i = 0; i < 9; i++) C.add(cyl(.004, .004, .86, 0x9a9a9a, -.72 + i * .18, 1.03, .53, 4)); for (let j = 0; j < 5; j++) { const w = cyl(.004, .004, 1.5, 0x9a9a9a, 0, .62 + j * .2, .53, 4); w.rotation.z = PI / 2; C.add(w); }
  const zinc = box(1.9, .03, 1.45, 0x8a5a3a, 0, 1.6, .05, { metalness: .5, roughness: .7 }); zinc.rotation.x = -.18; C.add(zinc); for (let i = 0; i < 9; i++) { const rr = box(.02, .035, 1.45, 0x7a4a2a, -.85 + i * .21, 1.62, .05); rr.rotation.x = -.18; C.add(rr); }
  const rp = box(.3, .03, .8, 0x6a5038, .45, .28, .85); rp.rotation.x = .62; C.add(rp);
  const brk = box(.6, .05, .1, 0x5a4030, -.2, .75, .56); brk.rotation.z = .35; C.add(brk);
  // clothes line + washing, tempayan, firewood, pails
  for (const x of [-4.6, -.6]) scene.add(cyl(.04, .04, 2.0, 0x6a5038, x, 1.0, 0.6, 8)); const ln = cyl(.006, .006, 4.0, 0xcccccc, -2.6, 1.95, .6, 4); ln.rotation.z = PI / 2; scene.add(ln);
  const wash = []; [[-4.1, 0xc84a3a, .5, .62], [-3.4, 0x3a6ab8, .45, .8], [-2.7, 0xe8e0c8, .5, .55], [-2.0, 0x4a8a5a, .6, .9], [-1.3, 0xd8a83a, .45, .6]].forEach(([x, c, w, h]) => { const p = new T.Group(); p.position.set(x, 1.94, .6); scene.add(p); p.add(box(w, h, .01, c, 0, -h / 2, 0)); wash.push(p); });
  const tp = new T.Group(); tp.position.set(-3.0, 0, -2.4); scene.add(tp); const tj = K.mesh(new T.SphereGeometry(.38, 32, 24), K.mat(0x5a3a2a, { flatShading: false, roughness: .5 }), 0, .4, 0); tj.scale.y = 1.1; tp.add(tj); tp.add(cyl(.24, .26, .08, 0x4a2e20, 0, .8, 0, 32)); tp.add(K.mesh(new T.CylinderGeometry(.22, .22, .01, 32), K.mat(night ? 0x0a1424 : 0x3a5a6a, { roughness: .05, metalness: .4 }), 0, .82, 0));
  const ld = new T.Group(); ld.position.set(-2.45, .86, -2.3); scene.add(ld); ld.add(cyl(.07, .05, .1, 0x2f6ab8, 0, 0, 0, 20)); const lh = cyl(.012, .012, .2, 0x2f6ab8, .14, .03, 0, 8); lh.rotation.z = PI / 2; ld.add(lh);
  const fw = new T.Group(); fw.position.set(-5.2, 0, -2.2); scene.add(fw); const r = rng(night ? 23 : 21); for (let i = 0; i < 18; i++) { const l = cyl(.05 + r() * .02, .05, .9, 0x7a5a3a, (i % 6) * .12 - .3, .06 + Math.floor(i / 6) * .1, 0, 8); l.rotation.x = PI / 2; fw.add(l); }
  // fence of bamboo + road + plants + trees
  for (let i = -18; i <= 18; i++) scene.add(cyl(.035, .035, 1.0, 0x9a8a4a, i * .5, .5, 6.5, 6)); for (const y of [.35, .8]) { const rl = cyl(.025, .025, 18, 0x8a7a40, 0, y, 6.5, 6); rl.rotation.z = PI / 2; scene.add(rl); }
  scene.add(K.road({ width: 4, length: 120, z: 8.8, x: -60, along: 'x' }));
  scene.add(banana(6.6, -4.4, 1.15, r), banana(-6.4, -.4, 1.05, r), banana(8.8, 3.2, 1.0, r), bush(5.0, 4.8, 1.0, r), bush(-5.6, 4.6, .9, r), bush(1.0, 5.6, .8, r), bush(-2.6, 5.8, .9, r));
  for (let i = 0; i < 4; i++) { const pm = new T.Group(); pm.add(cyl(.12, .16, 6.5, 0x8a6a42, 0, 3.25, 0, 10)); for (let j = 0; j < 7; j++) { const lg = new T.Group(); lg.add(box(2.0, .04, .35, night ? 0x2a4a2a : 0x4f8a35, .9, 6.5, 0)); lg.rotation.y = j * PI / 3.5; lg.rotation.z = -.35 - r() * .15; pm.add(lg); } pm.position.set([7.5, -8.0, 9.5, -3.5][i], 0, [-6, -7, 2, -11][i]); pm.rotation.z = (r() - .5) * .08; scene.add(pm); }
  [[-9, 3, 1.5], [10, -1, 1.4], [-12, -8, 1.7], [12, -10, 1.6], [3, -13, 1.8], [-14, 12, 1.6], [13, 13, 1.7]].forEach(([x, z, s], i) => scene.add(K.tree(x, z, s, i + 140)));
  grassField(scene, r, 600, () => { const x = -9 + r() * 18, z = -4 + r() * 10; return (Math.hypot(x - DIG[0], z - DIG[2]) < 1.0) ? null : [x, z]; }, night ? 0x3a4a30 : 0x5a8a3c);
  if (!night) flowerField(scene, r, 80, () => { const x = -8 + r() * 16, z = 3 + r() * 3.2; return [x, z]; });
  const ck = night ? [] : [[1.2, .6, .5], [2.9, .4, 2.2], [.2, -.8, 4.0], [4.4, 1.3, 1.0], [1.8, -.2, 3.1]].map(([x, z, o], i) => { const c = chicken(i % 2 ? 0x8a4a22 : 0xf2efe6); c.position.set(x, 0, z); c.o = o; scene.add(c); return c; });
  if (night) fireflies(scene, r, 26, [-6, 7, .3, 1.8, -2, 5.5]); else { birds(scene, r, 6, 0x2a2d34); butterflies(scene, r, 4, [[-1, .6, 2], [4.5, .6, 2.5], [-4, .5, 3]]); motes(scene, r, 40, [1, 1.6, 0], [8, 3, 6]); }
  const sun = night ? null : new T.SpotLight(0xffe0a8, 30, 30, .6, .5, 1.0); if (sun) { sun.position.set(9, 7, 5); sun.target.position.set(2, 0, -1); scene.add(sun, sun.target); }
  addLife(scene, t => { ck.forEach(c => { const o = c.o, pk = Math.max(0, Math.sin(t * 2.4 + o * 3)) ** 4; c.head.rotation.z = -pk * 1.2; c.head.position.y = .3 - pk * .1; c.rotation.y = o * 2 + Math.sin(t * .3 + o) * 1.2; });
    wash.forEach((p, i) => { p.rotation.x = .06 + Math.sin(t * 1.3 + i) * .05; }); });
  return Object.assign(scene, { house: H, coop: C, jar: tp, pail: ld });
}
/** living room at night (papan walls): front door with a bolt, window with wooden shutters, sofa, coffee table + pelita, chair */
const DOORX = -2.4, WINX = 1.9;
function ruangTamu({ shut = 0, bolt = 0 } = {}) {
  const scene = K.indoor({ wall: 0x7a5236, floor: 0x5a3a26, window: false }); scene.background = new T.Color(0x0e0a08); scene.fog = new T.Fog(0x0e0a08, 7, 18);
  scene.children.filter(o => o.isLight).forEach(l => l.intensity *= .16);
  scene.add(new T.HemisphereLight(0x5a4a70, 0x120c08, .32));
  scene.add(box(30, 6, .2, 0x7a5236, 0, 3, 4.2)); scene.add(box(.2, 6, 30, 0x7a5236, 3.9, 3, 0)); scene.add(box(12, .1, 12, 0x4a3020, 0, 3.2, 0));
  for (let i = 0; i < 36; i++) scene.add(box(.02, 3.2, .02, 0x5a3a24, -5.9 + i * .28, 1.6, -3.89));            // papan seams
  for (let i = 0; i < 14; i++) scene.add(box(.02, 3.2, .02, 0x5a3a24, 3.79, 1.6, -3.9 + i * .3));
  for (let i = 0; i < 14; i++) scene.add(box(.6, .005, 12, i % 2 ? 0x5a3a26 : 0x52341f, -3.9 + i * .6, .003, 0));
  scene.add(box(9.8, .14, .06, 0x4a2e1a, -1, .07, -3.86));
  // front door (hinged at its left edge) + bolt
  scene.add(box(1.16, 2.18, .12, 0x3a2414, DOORX, 1.09, -3.88)); const outside = box(.98, 2.04, .02, 0x0c1428, DOORX, 1.04, -3.95, { emissive: 0x1a2a50, emissiveIntensity: .7 }); scene.add(outside);
  const dr = new T.Group(); dr.position.set(DOORX - .49, 0, -3.84); scene.add(dr); dr.add(box(.98, 2.04, .06, 0x6a4026, .49, 1.04, 0)); dr.add(box(.8, .75, .02, 0x5a3420, .49, 1.5, .04)); dr.add(box(.8, .75, .02, 0x5a3420, .49, .6, .04));
  dr.add(K.mesh(new T.SphereGeometry(.035, 16, 12), K.mat(0xc8a040, { metalness: .8, roughness: .3 }), .86, 1.02, .06));
  const keep = box(.05, .1, .05, 0x8a8a90, DOORX + .62, 1.28, -3.8, { metalness: .8, roughness: .3 }); scene.add(keep);
  const bolt0 = new T.Group(); bolt0.position.set(DOORX + .4, 1.28, -3.79); scene.add(bolt0); bolt0.add(box(.16, .07, .03, 0x8a8a90, 0, 0, 0, { metalness: .8, roughness: .3 }));
  const rod = box(.2, .022, .022, 0xa8a8b0, 0, 0, .025, { metalness: .9, roughness: .2 }); bolt0.add(rod); const knob = K.mesh(new T.SphereGeometry(.016, 12, 8), K.mat(0xa8a8b0, { metalness: .9, roughness: .2 }), -.06, .02, .03); bolt0.add(knob);
  // window: night view + grille + two wooden shutters (hinged on the outer edges)
  const vw = box(1.2, 1.1, .02, 0x0e1a34, WINX, 1.75, -3.93, { emissive: 0x1e3260, emissiveIntensity: .9 }); scene.add(vw);
  scene.add(box(1.36, .08, .14, 0x3a2414, WINX, 1.18, -3.85)); scene.add(box(1.36, .08, .14, 0x3a2414, WINX, 2.32, -3.85)); for (const s of [-1, 1]) scene.add(box(.08, 1.2, .14, 0x3a2414, WINX + s * .64, 1.75, -3.85));
  for (let i = 1; i < 5; i++) scene.add(cyl(.008, .008, 1.1, 0x1a1a1a, WINX - .6 + i * .24, 1.75, -3.9, 6));
  const shL = new T.Group(), shR = new T.Group(); shL.position.set(WINX - .6, 1.75, -3.84); shR.position.set(WINX + .6, 1.75, -3.84); scene.add(shL, shR);
  for (const [g, s] of [[shL, 1], [shR, -1]]) { g.add(box(.6, 1.1, .04, 0x2f6a4a, s * .3, 0, .02)); for (let k = 0; k < 6; k++) { const l = box(.5, .025, .03, 0x24563a, s * .3, -.42 + k * .17, .05); l.rotation.x = -.4; g.add(l); } g.s = s; }
  const setShut = u => { shL.rotation.y = lerp(-1.75, 0, u); shR.rotation.y = lerp(1.75, 0, u); };
  for (const s of [-1, 1]) { const c = box(.34, 1.6, .03, 0x8a2a2a, WINX + s * 1.0, 1.65, -3.78); scene.add(c); }
  scene.add(cyl(.012, .012, 2.4, 0x8a8a8a, WINX, 2.5, -3.78, 8)); scene.children[scene.children.length - 1].rotation.z = PI / 2;
  const moonSp = new T.SpotLight(0x8fa8ff, 22, 9, .55, .6, 1.2); moonSp.position.set(WINX, 2.1, -4.3); moonSp.target.position.set(WINX - .8, 0, -1.2); moonSp.castShadow = true; scene.add(moonSp, moonSp.target);
  // sofa (rattan-ish), cushions, coffee table + pelita, chair, rug
  const sf = K.sofa(0x8a5a30); sf.position.set(-.3, 0, -3.0); scene.add(sf); for (const x of [-.6, .6]) sf.add(box(1.0, .1, .8, 0x7a2a26, x, .62, .05)); sf.add(box(.4, .34, .12, 0xc89a4a, -.9, .82, -.22)); sf.add(box(.4, .34, .12, 0x4a6a8a, .9, .82, -.22));
  const rug = K.mesh(new T.CylinderGeometry(1.4, 1.4, .012, 64), K.mat(0x7a3a3a, { roughness: 1 }), -.2, .006, -1.75); rug.scale.z = .6; scene.add(rug); const rg2 = K.mesh(new T.CylinderGeometry(1.1, 1.1, .014, 64), K.mat(0xc89a6a, { roughness: 1 }), -.2, .007, -1.75); rg2.scale.z = .6; scene.add(rg2);
  const tb = K.table({ w: 1.1, d: .6, h: .45, color: 0x5a3820 }); tb.position.set(-.3, 0, -1.85); scene.add(tb);
  const pel = new T.Group(); pel.position.set(-.05, .45, -1.8); scene.add(pel); pel.add(cyl(.07, .08, .06, 0x9a8a40, 0, .03, 0, 24)); pel.add(K.mesh(new T.SphereGeometry(.07, 24, 16), K.mat(0x7a6a2a, { metalness: .5, roughness: .4, flatShading: false }), 0, .1, 0));
  pel.add(K.mesh(new T.CylinderGeometry(.035, .05, .16, 24, 1, true), new T.MeshStandardMaterial({ color: 0xf0e8d0, transparent: true, opacity: .3, roughness: .05, side: T.DoubleSide, depthWrite: false }), 0, .24, 0));
  const flame = K.mesh(new T.SphereGeometry(.018, 16, 12), K.glow(0xffb040, 5), 0, .21, 0); flame.scale.y = 1.8; pel.add(flame);
  const lampL = new T.PointLight(0xffa048, 9, 6, 1.5); lampL.position.set(-.05, .75, -1.8); lampL.castShadow = true; lampL.shadow.mapSize.set(1024, 1024); scene.add(lampL);
  tb.add(tehGlass(-.35, .1)); tb.children[tb.children.length - 1].position.y = .45; tb.add(box(.2, .02, .14, 0xe8dcc0, .3, .46, .1));
  const ch = K.chair(0x6a4426); ch.position.set(1.25, 0, -1.55); ch.rotation.y = -PI / 2 - .35; scene.add(ch);
  // wall life: clock, frames, calendar, kopiah on a nail, TV cabinet, shoe rack, plant, ceiling fan
  const clk = wallClock(-.3, 2.55, -3.86, 0, 1); scene.add(clk); clk.set(11, 40);
  [[-1.3, 1.9, .4, .3, 0x8a7a6a], [.8, 1.95, .34, .42, 0x6a7a8a], [-1.75, 2.35, .26, .2, 0x9a8a70]].forEach(([x, y, w, h, c]) => { const f = frame(w, h, 0, c); f.position.set(x, y, -3.86); scene.add(f); });
  const cal = K.sign('1446', .34, .1, { bg: '#e8dcc0', color: '#8a2a2a', font: '900 60px Inter, Arial' }); cal.position.set(3.0, 2.0, -3.86); scene.add(cal); scene.add(box(.34, .4, .01, 0xf2ead6, 3.0, 1.75, -3.875));
  const tv = new T.Group(); tv.position.set(3.4, 0, -1.6); tv.rotation.y = -PI / 2; scene.add(tv); tv.add(box(1.3, .5, .45, 0x4a3020, 0, .25, 0)); tv.add(box(.7, .55, .5, 0x2a2a2e, 0, .78, 0)); tv.add(box(.56, .42, .02, 0x10141a, 0, .8, .26, { roughness: .1, metalness: .5 }));
  tv.add(pot(-.45, .5, 0, .7));
  const rack = new T.Group(); rack.position.set(DOORX + 1.0, 0, -3.6); scene.add(rack); for (let i = 0; i < 2; i++) rack.add(box(.6, .03, .26, 0x5a3a24, 0, .08 + i * .22, 0)); rack.add(slippers(0, 0, 0, 0x2f5f9a, .1)); rack.add(slippers(.0, 0, 0, 0x3a3a3a, .32));
  scene.add(pot(-3.4, 0, -3.4, 1.4)); { const pl = new T.Group(); pl.position.set(-3.4, .36, -3.4); scene.add(pl); for (let i = 0; i < 7; i++) { const l = box(.06, .5, .015, 0x3f7a34, 0, .25, 0); l.rotation.set((i % 2 - .5) * .5, i * .9, (i % 3 - 1) * .35); pl.add(l); } }
  const fan = new T.Group(); fan.position.set(-.3, 3.1, -1.6); scene.add(fan); fan.add(cyl(.012, .012, .35, 0x2a2a2a, 0, -.17, 0, 6)); fan.add(cyl(.09, .09, .08, 0xd8d0c0, 0, -.38, 0, 24)); for (let i = 0; i < 3; i++) { const bl = box(.5, .01, .1, 0x8a6a4a, .3, -.38, 0); const p = new T.Group(); p.rotation.y = i * 2 * PI / 3; p.add(bl); fan.add(p); }
  const kp = cyl(.11, .11, .08, 0x15151a, 3.83, 1.75, -2.6, 24); kp.rotation.z = PI / 2; scene.add(kp);
  const set = (sh, bo) => { setShut(sh); bolt0.children[1].position.x = lerp(-.04, .14, bo); knob.position.x = lerp(-.06, .12, bo); };
  set(shut, bolt); const r = rng(77); motes(scene, r, 30, [-.1, 1.3, -1.8], [2.0, 1.6, 1.4], 0xffc890);
  addLife(scene, t => { const f = .86 + Math.sin(t * 17) * .05 + Math.sin(t * 7.3) * .06 + (Math.sin(t * 41) > .97 ? -.15 : 0); lampL.intensity = 9 * f; flame.scale.set(1, 1.8 * f, 1); flame.position.x = Math.sin(t * 9) * .002;
    clk.set(11, 40 + t / 60); });
  return Object.assign(scene, { dr, set, lampL, moonSp, vw, outside, sofa: sf });
}
/** Abah seated on the sofa / me on the chair */
function tamuPair(scene) {
  const ab = abahDay(); ab.position.set(-.55, 0, -2.75); ab.baseY = -.27; scene.add(ab);
  const me = akuT(); me.position.set(1.25, 0, -1.55); me.rotation.y = -PI / 2 - .35; me.baseY = -.29; scene.add(me); return { ab, me };
}
function sitPose(p, t, look = 0) { P.reset(p); P.idle(p, t, look); p.position.y = p.baseY; K.sit(p); p.parts.armL.rotation.x = p.parts.armR.rotation.x = -.55; p.parts.armL.rotation.z = .12; p.parts.armR.rotation.z = -.12; }
/** a boy's hand palm-up (close-up), without the bracelet */
function openHand() { const h = handProp(); h.br.visible = false; return h; }
/** child's blue slipper (Hafiz) for the final reveal: no — final reveal is a sliver of red frame in the soil */
function buriedFrame() {
  const g = new T.Group(), rm = K.mat(0xa82a24, { metalness: .3, roughness: .55, flatShading: false });
  const tube = K.mesh(new T.CylinderGeometry(.022, .022, .5, 24), rm, 0, 0, 0); tube.rotation.z = 1.25; tube.rotation.y = .3; g.add(tube);
  const rust = K.mesh(new T.CylinderGeometry(.0225, .0225, .12, 24), K.mat(0x6a3a1e, { roughness: 1 }), .12, -.035, 0); rust.rotation.z = 1.25; rust.rotation.y = .3; g.add(rust);
  const sp = cyl(.003, .003, .3, 0x8a8a8a, -.1, .02, .06, 6); sp.rotation.z = .5; sp.rotation.x = .4; g.add(sp);
  return g;
}

// ================= Episod Akhir builders =================
const RED4 = '<div><div style="font-size:1.5em;letter-spacing:.08em;color:#ff4a3a">BASIKAL MERAH</div><div style="font-size:.55em;color:#e8e4da;margin-top:.6em;letter-spacing:.35em">EPISOD AKHIR</div></div>';
/** big hook text near the top of the frame, visible from the first frame */
const hookTitle = (big, small) => `<div style="position:absolute;top:13%;left:0;right:0"><div style="font-size:1.55em;letter-spacing:.06em;color:#ff4a3a">${big}</div>${small ? `<div style="font-size:.5em;color:#f2ece0;margin-top:.5em;letter-spacing:.18em">${small}</div>` : ''}</div>`;
const PIT = [DIG[0], DIG[2]], PRX = .95, PRZ = .72, PDEP = .78;
const soilM = () => K.mat(0x3a2616, { roughness: 1, flatShading: false });
/** a real open pit at PIT: the yard ground gets an elliptical hole, dark soil walls, a wet mud floor, a soil lip and a mound */
function realPit(scene, { mound = true } = {}) {
  const gnd = scene.children.find(o => o.isMesh && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width >= 300);
  const sh = new T.Shape(); sh.moveTo(-200, -200); sh.lineTo(200, -200); sh.lineTo(200, 200); sh.lineTo(-200, 200); sh.lineTo(-200, -200);
  const hp = new T.Path(); hp.absellipse(PIT[0], -PIT[1], PRX, PRZ, 0, 2 * PI, true); sh.holes.push(hp);
  gnd.geometry = new T.ShapeGeometry(sh, 96); gnd.receiveShadow = true;
  const g = new T.Group(); g.position.set(PIT[0], 0, PIT[1]); scene.add(g);
  const wall = new T.Mesh(new T.CylinderGeometry(1, .86, PDEP, 96, 4, true), new T.MeshStandardMaterial({ color: 0x3a2414, roughness: 1, side: T.BackSide }));
  wall.scale.set(PRX, 1, PRZ); wall.position.y = -PDEP / 2; wall.receiveShadow = true; g.add(wall);
  const fl = new T.Mesh(new T.CircleGeometry(1, 64), new T.MeshStandardMaterial({ color: 0x24160c, roughness: .35, metalness: .1 })); fl.rotation.x = -PI / 2; fl.scale.set(PRX * .87, PRZ * .87, 1); fl.position.y = -PDEP + .002; fl.receiveShadow = true; g.add(fl);
  const lip = new T.Mesh(new T.TorusGeometry(1, .045, 12, 96), soilM()); lip.rotation.x = PI / 2; lip.scale.set(PRX + .02, PRZ + .02, .55); lip.position.y = .004; lip.receiveShadow = true; g.add(lip);
  const r = rng(41); for (let i = 0; i < 46; i++) { const a = r() * 2 * PI, d = 1.05 + r() * .35; const c = K.mesh(new T.DodecahedronGeometry(.018 + r() * .03, 1), K.mat(i % 3 ? 0x4a3020 : 0x2e1e12, { flatShading: false }), Math.cos(a) * PRX * d, .012, Math.sin(a) * PRZ * d); c.scale.y = .6; g.add(c); }
  if (mound) { const m = K.mesh(new T.SphereGeometry(1, 48, 24, 0, 2 * PI, 0, PI / 2), K.mat(0x4a301c, { roughness: 1, flatShading: false }), 1.55, 0, -.15); m.scale.set(.62, .34, .5); m.castShadow = m.receiveShadow = true; g.add(m); g.mound = m; }
  return g;
}
/** the house window without Abah's silhouette (he's out in the yard) */
function emptyWindow(scene) {
  const c = document.createElement('canvas'); c.width = 400; c.height = 340; const x = c.getContext('2d'), gr = x.createRadialGradient(200, 150, 20, 200, 170, 260);
  gr.addColorStop(0, '#ffd890'); gr.addColorStop(1, '#c87830'); x.fillStyle = gr; x.fillRect(0, 0, 400, 340); x.fillStyle = '#2a2a2a'; x.fillRect(196, 0, 8, 340); x.fillRect(0, 168, 400, 8);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  scene.house.traverse(o => { if (o.isMesh && o.material.map && o.material.isMeshBasicMaterial) o.material = new T.MeshBasicMaterial({ map: t }); });
}
/** the real red bike after 28 years in the ground: mud, rust, the 1998 school sticker */
function muddyBike({ sticker = true } = {}) {
  const b = redBike3({ noBell: true }); b.sticker.visible = sticker; b.rotation.set(0, 0, 0);
  const red = new T.Color(0xc42a2a), mudC = new T.Color(0x4a2e18);
  b.traverse(o => { if (o.isMesh && o.material && o.material.color && o !== b.sticker) { o.material = o.material.clone(); if (o.material.color.getHex() === 0xc42a2a) { o.material.color.lerpColors(red, mudC, .35); o.material.metalness = .15; o.material.roughness = .75; } } });
  const r = rng(13), mm = [K.mat(0x3a2414, { roughness: 1, flatShading: false }), K.mat(0x5a3a20, { roughness: 1, flatShading: false }), K.mat(0x7a4a24, { roughness: .9, flatShading: false })];
  const pts = [[-.42, .25, .36], [.42, .25, .36], [-.05, .3, .12], [.3, .55, .1], [-.12, .55, .1], [.12, .55, .08]];
  pts.forEach(([x, y, rad], i) => { for (let j = 0; j < (i < 2 ? 14 : 5); j++) { const a = r() * 2 * PI, s = .012 + r() * .022; const m = K.mesh(new T.SphereGeometry(s, 10, 8), mm[j % 3], x + (i < 2 ? Math.cos(a) * .22 : (r() - .5) * .2), y + (i < 2 ? Math.sin(a) * .22 : (r() - .5) * .04), (r() - .5) * .05); m.scale.set(1.3, .7, 1); m.castShadow = false; b.add(m); } });
  return b;
}
/** cross-section hook: the yard is cut away at z = cutZ, showing layered soil and the bike buried in it */
function soilTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#2a1c12'); gr.addColorStop(.08, '#3a2616'); gr.addColorStop(.45, '#4a2e1a'); gr.addColorStop(.8, '#5a3420'); gr.addColorStop(1, '#3e2414'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  const r = rng(61); for (let i = 0; i < 1400; i++) { g.fillStyle = ['rgba(20,12,6,.45)', 'rgba(110,70,40,.35)', 'rgba(70,46,28,.5)', 'rgba(140,120,100,.35)'][i % 4]; g.beginPath(); g.ellipse(r() * 1024, r() * 512, 1 + r() * 5, 1 + r() * 3, r() * 3, 0, 2 * PI); g.fill(); }
  for (let i = 0; i < 26; i++) { g.fillStyle = '#6a6258'; g.beginPath(); g.ellipse(r() * 1024, 60 + r() * 440, 6 + r() * 12, 4 + r() * 8, r() * 3, 0, 2 * PI); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fill(); }
  g.strokeStyle = 'rgba(150,110,70,.55)'; for (let i = 0; i < 18; i++) { g.lineWidth = 1 + r() * 3; let x = r() * 1024, y = 0; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (r() - .5) * 50; y += 10 + r() * 30; g.lineTo(x, y); } g.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; return t;
}
/** old photo, now with young Abah beside Hafiz (both) and a new message on the back (back: 'old' | 'blank' | 'new') */
function photo2({ both = false, back = 'old' } = {}) {
  const f = document.createElement('canvas'); f.width = 512; f.height = 640; const g = f.getContext('2d');
  g.fillStyle = '#f2ead6'; g.fillRect(0, 0, 512, 640); g.fillStyle = '#9ab0a0'; g.fillRect(28, 28, 456, 470);
  const sky = g.createLinearGradient(0, 28, 0, 300); sky.addColorStop(0, '#c8d4d0'); sky.addColorStop(1, '#e8e2cc'); g.fillStyle = sky; g.fillRect(28, 28, 456, 280);
  g.fillStyle = '#6a8a5a'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(60 + i * 80, 300, 50 + (i % 2) * 20, PI, 2 * PI); g.fill(); }
  g.fillStyle = '#7a9a62'; g.fillRect(28, 300, 456, 198); g.fillStyle = '#5a7a8a'; g.fillRect(28, 300, 456, 40);
  g.strokeStyle = '#b8302a'; g.lineWidth = 9; g.beginPath(); g.moveTo(250, 430); g.lineTo(320, 380); g.lineTo(390, 430); g.moveTo(300, 380); g.lineTo(380, 380); g.moveTo(320, 380); g.lineTo(300, 350); g.stroke();
  g.strokeStyle = '#1a1a1a'; g.lineWidth = 8; g.beginPath(); g.arc(250, 440, 38, 0, 2 * PI); g.stroke(); g.beginPath(); g.arc(395, 440, 38, 0, 2 * PI); g.stroke(); g.fillStyle = '#1a1a1a'; g.fillRect(286, 342, 34, 10);
  const boy = (cx, shirt, pants, hairCap = true) => { g.fillStyle = pants; g.fillRect(cx - 25, 400, 22, 80); g.fillRect(cx + 3, 400, 22, 80); g.fillStyle = shirt; g.fillRect(cx - 35, 320, 70, 86); g.fillRect(cx - 53, 326, 20, 60); g.fillRect(cx + 33, 326, 20, 60);
    g.fillStyle = '#b8805a'; g.beginPath(); g.arc(cx, 285, 34, 0, 2 * PI); g.fill(); g.fillStyle = '#1a1410'; g.beginPath(); g.arc(cx, 274, 34, PI, 2 * PI); g.fill();
    g.beginPath(); g.arc(cx - 12, 288, 4, 0, 2 * PI); g.fill(); g.beginPath(); g.arc(cx + 12, 288, 4, 0, 2 * PI); g.fill(); g.strokeStyle = '#1a1410'; g.lineWidth = 3; g.beginPath(); g.arc(cx, 298, 10, .15 * PI, .85 * PI); g.stroke(); };
  if (both) { boy(175, '#f0f0ea', '#24345a'); boy(88, '#8a6a4a', '#3a3a44'); g.fillStyle = '#8a6a4a'; g.save(); g.translate(118, 340); g.rotate(-.5); g.fillRect(0, 0, 40, 16); g.restore(); }   // young Abah, arm over Hafiz's shoulder
  else boy(175, '#f0f0ea', '#24345a');
  const img = g.getImageData(28, 28, 456, 470), d = img.data; for (let i = 0; i < d.length; i += 4) { const y = .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; d[i] = y * 1.07 + 10; d[i + 1] = y * .95 + 4; d[i + 2] = y * .78; } g.putImageData(img, 28, 28);
  g.fillStyle = '#3a3a3a'; g.font = 'italic 600 30px "Noto Serif", Georgia, serif'; g.textAlign = 'center'; g.fillText('Ogos 1998', 256, 570);
  g.fillStyle = 'rgba(140,100,40,.18)'; g.beginPath(); g.ellipse(420, 560, 70, 50, .4, 0, 2 * PI); g.fill();
  const b = document.createElement('canvas'); b.width = 512; b.height = 640; const h = b.getContext('2d');
  h.fillStyle = '#e8e0ca'; h.fillRect(0, 0, 512, 640); h.fillStyle = 'rgba(140,100,40,.2)'; h.beginPath(); h.ellipse(120, 120, 90, 60, .3, 0, 2 * PI); h.fill();
  h.textAlign = 'center'; h.save(); h.translate(256, 330); h.rotate(-.06);
  if (back === 'old') { h.fillStyle = '#1f2a5a'; h.font = 'italic 700 62px "Noto Serif", Georgia, serif'; h.fillText('Maafkan aku.', 0, 0); }
  else if (back === 'blank') { h.fillStyle = 'rgba(31,42,90,.07)'; h.font = 'italic 700 62px "Noto Serif", Georgia, serif'; h.fillText('Maafkan aku.', 0, 0); }
  else { h.fillStyle = '#1f2a5a'; h.font = 'italic 700 58px "Noto Serif", Georgia, serif'; h.fillText('Dah dimaafkan.', 0, 0); }
  h.restore();
  const tf = new T.CanvasTexture(f), tb = new T.CanvasTexture(b); tf.colorSpace = tb.colorSpace = T.SRGBColorSpace; tf.anisotropy = tb.anisotropy = 8; return { tf, tb };
}
/** photo card: front + back planes; .setFront(tex), .fade (second front overlay for the change) */
function photoCard(w = .2) {
  const gp = new T.Group(), hgt = w * 1.25, a = photo2(), b2 = photo2({ both: true, back: 'blank' }), c3 = photo2({ both: true, back: 'new' });
  const front = new T.Mesh(new T.PlaneGeometry(w, hgt), new T.MeshStandardMaterial({ map: a.tf, roughness: .6 })); gp.add(front);
  const over = new T.Mesh(new T.PlaneGeometry(w, hgt), new T.MeshStandardMaterial({ map: b2.tf, roughness: .6, transparent: true, opacity: 0 })); over.position.z = .0008; gp.add(over);
  const back = new T.Mesh(new T.PlaneGeometry(w, hgt), new T.MeshStandardMaterial({ map: b2.tb, roughness: .8 })); back.rotation.y = PI; gp.add(back);
  const back2 = new T.Mesh(new T.PlaneGeometry(w, hgt), new T.MeshStandardMaterial({ map: c3.tb, roughness: .8, transparent: true, opacity: 0 })); back2.rotation.y = PI; back2.position.z = -.0008; gp.add(back2);
  gp.change = u => { over.material.opacity = u; }; gp.write = u => { back2.material.opacity = u; };
  gp.both = () => { front.material.map = b2.tf; front.material.needsUpdate = true; over.material.opacity = 0; };
  return gp;
}
/** dawn version of the kampung road behind the house */
function subuh() {
  const scene = belakangRumah('morning'); scene.background = K.skyGradient('#4a5a8a', '#f4b47a'); scene.fog.color.set(0xd8a888); scene.fog.near = 6; scene.fog.far = 34;
  scene.traverse(o => { if (o.isDirectionalLight) { o.color.set(0xffc890); o.intensity *= .7; } if (o.isSpotLight) { o.color.set(0xffb070); o.intensity *= .6; } if (o.isHemisphereLight) { o.color.set(0x9aa0c8); o.intensity *= .8; } });
  return scene;
}
/** hold a torch in the right hand: returns a function to aim it at a world point */
function holdTorch(scene, p, I = 40) {
  const ls = lampuSuluh(scene, I); ls.beam.material.opacity = .04;
  return (at, on = 1, loc = V3(.2, 1.12, .42)) => { p.updateMatrixWorld(true); const w = p.localToWorld(loc.clone()); reach(p, 'armR', w); ls(w, at, on); };
}
/** carry the hoe in the left hand at the hip, blade low behind */
function carryHoe(p, hoe) { p.updateMatrixWorld(true); const s = p.scale.x, hand = p.localToWorld(V3(-.36, .78, .12)); reach(p, 'armL', hand);
  const d = V3(0, .85, .5).applyAxisAngle(V3(0, 1, 0), p.rotation.y).normalize(); hoe.position.copy(hand).addScaledVector(d, -.62 * s); hoe.quaternion.setFromUnitVectors(V3(0, 1, 0), d); }

// ================= shots =================

// =====================================================================================
// SPECIAL JUMAAT: doa melunaskan hutang (Allahummakfini bihalalika 'an haramik…)
// The Prophet ﷺ and Saidina Ali are never shown: the story is told through the slave, a lit doorway and light.
// =====================================================================================
const GOLDC = 0xf2c66a;
const addC = (par, c) => { par.add(c); return c; };
const fwd = ry => V3(Math.sin(ry), 0, Math.cos(ry)), side = ry => V3(Math.cos(ry), 0, -Math.sin(ry));
const AR1 = 'اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ', AR2 = 'وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ';
const arHTML = (o1, o2) => `<div style="position:absolute;top:24%;left:4%;right:4%;text-transform:none;letter-spacing:0;font-family:Amiri,serif;font-weight:700;direction:rtl;color:#f6dc96;line-height:1.75;text-shadow:0 0 calc(var(--u)*26px) rgba(255,200,90,.55),0 4px 18px rgba(0,0,0,.8)">
  <div style="font-size:1.0em;opacity:${o1}">${AR1}</div><div style="font-size:1.0em;opacity:${o2}">${AR2}</div></div>`;
const hookT = (big, small, top = 15) => `<div style="position:absolute;top:${top}%;left:0;right:0"><div style="font-size:1.25em;letter-spacing:.05em;color:#ffd77a">${big}</div>${small ? `<div style="font-size:.48em;color:#f6f0e2;margin-top:.55em;letter-spacing:.2em">${small}</div>` : ''}</div>`;
const chip = (txt, o, y) => `<div style="position:absolute;top:${y}%;left:0;right:0;opacity:${o};transform:translateY(${(1 - o) * 14}px)"><span style="display:inline-block;font-size:.5em;letter-spacing:.1em;padding:.5em 1.1em;border-radius:.6em;background:rgba(14,20,34,.78);border:2px solid #f2c66a;color:#fff">${txt}</span></div>`;
const setCap = h => { document.getElementById('cap').innerHTML = h; };
const setT = (h, o) => { const el = document.getElementById('title'); el.innerHTML = h; el.style.opacity = o; };
const softTex = (rgba = '255,214,140') => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${rgba},1)`); gr.addColorStop(.35, `rgba(${rgba},.35)`); gr.addColorStop(1, `rgba(${rgba},0)`); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); };
const glowSprite = (s, col = '255,214,140', op = .8) => { const m = new T.Sprite(new T.SpriteMaterial({ map: softTex(col), transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, fog: false })); m.scale.setScalar(s); return m; };
/** floating gold dust (additive points) inside a box */
function goldDust(scene, n, c, sz, col = 0xffd890, size = .035, seed = 3) {
  const r = rng(seed), base = [], pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) base.push([r(), r(), r(), r() * 9]);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
  const pts = new T.Points(g, new T.PointsMaterial({ color: col, size, map: softTex(), transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false }));
  scene.add(pts); addLife(scene, t => { base.forEach(([a, b, d, o], i) => { pos[i * 3] = c[0] + (a - .5) * sz[0] + Math.sin(t * .3 + o) * .2; pos[i * 3 + 1] = c[1] + (((b + t * .03) % 1) - .5) * sz[1]; pos[i * 3 + 2] = c[2] + (d - .5) * sz[2] + Math.cos(t * .25 + o) * .2; }); g.attributes.position.needsUpdate = true; });
  return pts;
}

// ---------- the man (a father in debt): abahN recoloured to a navy baju melayu ----------
function pakDin() {
  const p = abahN(); p.armOut = () => p.sarong.visible ? .2 : 0; p.parts.head.children[2].receiveShadow = false;
  p.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === 0x2f8f7f) { o.material = o.material.clone(); o.material.color.set(0x34507a); } });
  return p;
}
/** sitting sila, hands raised in doa (r 0..1), head bowed a little */
function doaPose(p, t, r = 1, head = .18) { abahSila(p, t, r); p.parts.head.rotation.x = head; p.parts.eyes.forEach(e => e.scale.y = .25 + .1 * Math.sin(t)); }

// ---------- the slave (7th century Madinah): plain robe, sash, wrapped head cloth, short beard ----------
const ROBE = 0xcbb48c;
function hamba() {
  const p = browsOn(K.person({ shirt: ROBE, pants: ROBE, skin: 0x9a6440, hair: 0x15110e }));
  const rm = K.mat(ROBE, { side: T.DoubleSide, roughness: .95 }), robe = new T.Group(); robe.position.y = .9; p.add(robe);
  robe.add(K.mesh(new T.CylinderGeometry(.3, .4, .68, 40, 1, true), rm, 0, -.34, 0));
  addC(robe, K.mesh(new T.TorusGeometry(.395, .012, 8, 48), K.mat(0x9a8462), 0, -.675, 0)).rotation.x = PI / 2;
  const sash = K.mesh(new T.TorusGeometry(.275, .035, 10, 40), K.mat(0x6a4a2a), 0, 1.0, 0); sash.rotation.x = PI / 2; sash.scale.set(1, .62, 1); p.add(sash);
  const h = p.parts.head, cl = K.mat(0xe6dccb, { roughness: .95 });
  h.children[2].scale.set(.9, 1.0, .9); h.children[2].position.y = .25; h.children[1].scale.set(.95, .9, .95); h.children[1].position.set(0, .24, -.02);          // hair cap tucked inside the skull (kept visible: the pose hook reads it)
  const dome = K.mesh(new T.SphereGeometry(.262, 48, 24, 0, 2 * PI, 0, PI * .5), cl, 0, .4, -.012); dome.scale.set(1, .62, 1); h.add(dome);
  [[.40, .262, .052, -.08, 0], [.455, .25, .05, -.02, .05], [.505, .215, .046, -.12, -.04]].forEach(([y, R, tb, dl, rz]) => {
    const w = K.mesh(new T.TorusGeometry(R, tb, 18, 64), cl, 0, y, -.012); w.rotation.set(PI / 2 + dl, 0, rz); h.add(w); });
  const knot = K.mesh(new T.SphereGeometry(.05, 24, 16), cl, 0, .42, -.268); knot.scale.set(1.3, .8, .5); h.add(knot);
  const bm = K.mat(0x0d0a08, { side: T.DoubleSide, roughness: 1, metalness: 0 });
  const beard = K.mesh(new T.SphereGeometry(.256, 64, 32, PI / 2 - 1.35, 2.7, 2.08, PI * .9 - 2.08), bm, 0, .24, .004); beard.scale.set(1, 1.12, 1); beard.receiveShadow = false; h.add(beard);
  p.parts.mouth.position.z = .229; p.parts.mouth.position.y = .14;
  p.robe = robe; p.armOut = () => robe.visible ? .24 : 0; p.setSit = s => { robe.visible = !s; }; return p;
}
function walkP(p, ph, a = .3) { const q = p.parts, s = Math.sin(ph) * a; q.legL.rotation.x = s; q.legR.rotation.x = -s; q.armL.rotation.x = -s * .8; q.armR.rotation.x = s * .8; p.position.y = p.baseY + Math.abs(Math.cos(ph)) * .02; }

// ---------- debt mountain: a cone of bills, notices and files; dissolves top-down into gold light ----------
const HC = [0, 0, -9], HR = 4.2, HH = 7;
function debtHill(mood = 'dusk') {
  const dawn = mood === 'dawn';
  const scene = K.outdoor(dawn ? { skyTop: '#5f7fc0', skyBottom: '#ffd6a0', fog: 0xf2caa0, fogNear: 14, fogFar: 75, grass: 0x6a8a44, sunPos: [4, 5, -22], range: 22 }
    : { skyTop: '#1c2250', skyBottom: '#e8885a', fog: 0x9a6060, fogNear: 12, fogFar: 70, grass: 0x4a5634, sunPos: [-7, 5, -16], range: 22 });
  scene.traverse(o => { if (o.isDirectionalLight) { o.color.set(dawn ? 0xffd8a8 : 0xffb07a); o.intensity = dawn ? 2.2 : 1.6; } if (o.isHemisphereLight) o.intensity = dawn ? 1.0 : .75; });
  const g = new T.Group(); g.position.set(...HC); scene.add(g);
  // stacked frustum slices so the hill can be cut from the top
  const slices = [], NS = 14, pm = K.mat(0xcfc6b2, { roughness: .95 });
  for (let i = 0; i < NS; i++) { const y0 = i * HH / NS, y1 = (i + 1) * HH / NS; const m = K.mesh(new T.CylinderGeometry(HR * (1 - y1 / HH) * .97 + .01, HR * (1 - y0 / HH) * .97, y1 - y0, 56, 1), pm, 0, (y0 + y1) / 2, 0); m.y0 = y0; m.y1 = y1; g.add(m); slices.push(m); }
  // papers on the surface
  const r = rng(17), N = 1500, ys = [], mats = [], cols = [0xf6f4ee, 0xf6dfe0, 0xf4ecc4, 0xdfe8f4, 0xf2f2f2, 0xe8d8c0];
  const geo = new T.BoxGeometry(.42, .012, .3), im = new T.InstancedMesh(geo, K.mat(0xffffff, { roughness: .85 }), N); im.castShadow = true; im.receiveShadow = true;
  const Q = new T.Quaternion(), Q2 = new T.Quaternion(), UP = V3(0, 1, 0), M = new T.Matrix4(), C = new T.Color();
  for (let i = 0; i < N; i++) { const y = HH * (1 - Math.sqrt(r())) * .985, a = r() * 2 * PI, rad = HR * (1 - y / HH) + .03;
    const nrm = V3(Math.cos(a) * HH, HR, Math.sin(a) * HH).normalize(); Q.setFromUnitVectors(UP, nrm); Q2.setFromAxisAngle(nrm, r() * 2 * PI); Q.premultiply(Q2);
    const tilt = new T.Quaternion().setFromEuler(new T.Euler((r() - .5) * .5, 0, (r() - .5) * .5)); Q.multiply(tilt);
    const pos = V3(Math.cos(a) * rad, y, Math.sin(a) * rad), s = .8 + r() * .6; ys.push(y); mats.push([pos, Q.clone(), s, r() * 9]);
    M.compose(pos, Q, V3(s, s, s)); im.setMatrixAt(i, M); im.setColorAt(i, C.set(cols[Math.floor(r() * cols.length)])); }
  g.add(im);
  // cardboard files and red final-notice folders
  const fb = [], fgeo = new T.BoxGeometry(.46, .1, .34), fim = new T.InstancedMesh(fgeo, K.mat(0xffffff, { roughness: .9 }), 70); fim.castShadow = true;
  for (let i = 0; i < 70; i++) { const y = HH * (1 - Math.sqrt(r())) * .9, a = r() * 2 * PI, rad = HR * (1 - y / HH) + .1; const pos = V3(Math.cos(a) * rad, y, Math.sin(a) * rad);
    const q = new T.Quaternion().setFromUnitVectors(UP, V3(Math.cos(a) * HH, HR, Math.sin(a) * HH).normalize()); q.multiply(new T.Quaternion().setFromAxisAngle(UP, r() * 6)); pos.addScaledVector(V3(Math.cos(a), 0, Math.sin(a)), -.06); fb.push([pos, q, 1, r() * 9, y]); M.compose(pos, q, V3(1, 1, 1)); fim.setMatrixAt(i, M); fim.setColorAt(i, C.set(i % 4 ? 0xb08a5a : 0xb0302a)); }
  g.add(fim);
  // labels stuck on the front face
  const labels = [['BIL', '#c0302a', 4.6], ['HUTANG', '#1c1c22', 3.2], ['TUNGGAKAN', '#c0302a', 1.6], ['NOTIS AKHIR', '#c0302a', 5.6], ['KAD KREDIT', '#1f3a6a', 2.4], ['PINJAMAN', '#1c1c22', .8], ['SEWA', '#1f3a6a', 3.9], ['YURAN', '#1c1c22', 1.2]];
  const lab = labels.map(([txt, col, y], i) => { const a = PI / 2 + (i % 2 ? 1 : -1) * (.15 + (i * .37) % .7), rad = HR * (1 - y / HH) + .06;
    const s = K.sign(txt, .95, .3, { bg: '#f4efe2', color: col, font: '900 74px Inter, Arial' }); s.material = new T.MeshStandardMaterial({ map: s.material.map, roughness: .8 });
    s.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad); s.lookAt(s.position.clone().add(V3(Math.cos(a) * HH, HR, Math.sin(a) * HH))); s.rotateZ((i % 3 - 1) * .12); s.y = y; g.add(s); return s; });
  // heaven beam + peak glow
  const bm = new T.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 256; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,230,170,0)'); gr.addColorStop(.6, 'rgba(255,230,170,.6)'); gr.addColorStop(1, 'rgba(255,240,200,1)'); x.fillStyle = gr; x.fillRect(0, 0, 8, 256); return new T.CanvasTexture(c); })(),
    transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
  const beam = new T.Mesh(new T.CylinderGeometry(4.5, .7, 40, 48, 1, true), bm); beam.position.set(HC[0], HH + 20, HC[2]); scene.add(beam);
  const peak = glowSprite(5, '255,226,160', 0); peak.position.set(HC[0], HH, HC[2]); scene.add(peak);
  const pl = new T.PointLight(0xffd890, 0, 14, 1.4); pl.position.set(HC[0], HH + .6, HC[2] + 1.5); scene.add(pl);
  const dust = goldDust(scene, 160, [HC[0], HH * .7, HC[2] + 1], [6, 6, 4], 0xffe0a0, .06, 5); dust.material.opacity = 0;
  // landscape: distant hills, trees, birds
  const r2 = rng(8);
  [[-22, -34, 9], [18, -38, 11], [-6, -46, 13], [30, -26, 7], [-32, -22, 6]].forEach(([x, z, s]) => { const h = K.mesh(new T.SphereGeometry(s, 48, 24), K.mat(dawn ? 0x6a8a6a : 0x3a3a52, { roughness: 1 }), x, -s * .55, z); h.scale.y = .55; scene.add(h); });
  [[-6, -6, 1.3], [6.5, -7, 1.5], [-8.5, -12, 1.6], [8, -13, 1.4], [-11, -3, 1.4], [11, -2, 1.5]].forEach(([x, z, s], i) => scene.add(K.tree(x, z, s, 300 + i)));
  grassField(scene, r2, 600, () => { const x = -10 + r2() * 20, z = -4 + r2() * 12; return Math.hypot(x - HC[0], z - HC[2]) < HR + .3 ? null : [x, z]; }, dawn ? 0x5a8a3c : 0x3e4a2a);
  birds(scene, r2, 6, 0x20222a);
  // scattered papers on the ground at the foot
  for (let i = 0; i < 40; i++) { const a = r2() * 2 * PI, d = HR + .2 + r2() * 2.2, p2 = box(.42, .006, .3, cols[i % cols.length], HC[0] + Math.cos(a) * d, .005, HC[2] + Math.sin(a) * d); p2.rotation.y = r2() * 6; scene.add(p2); }
  const sun = glowSprite(dawn ? 16 : 12, dawn ? '255,220,160' : '255,170,110', .9); sun.position.set(dawn ? 6 : -14, dawn ? 3 : 6, -60); scene.add(sun);
  /** u: 0 = whole hill, 1 = gone (dissolved from the top) */
  const crumble = (u, t) => { const top = HH * (1 - u) + .001;
    slices.forEach(m => { if (m.y0 >= top) m.visible = false; else { m.visible = true; const f = Math.min(1, (top - m.y0) / (m.y1 - m.y0)); m.scale.y = f; m.position.y = m.y0 + (m.y1 - m.y0) * f / 2; } });
    mats.forEach(([pos, q, s, o], i) => { const y = ys[i], d = y - top; let sc = s, p = pos;
      const gone = 1 - smooth((u - .82) / .16); if (d > 0) { const k = clamp(d / 1.2); sc = s * (1 - k) * gone; p = pos.clone().add(V3(Math.sin(o) * k * .8, k * 1.5, Math.cos(o) * k * .8)); }
      M.compose(p, q, V3(sc, sc, sc)); im.setMatrixAt(i, M); });
    im.instanceMatrix.needsUpdate = true;
    fb.forEach(([pos, q, s, o, y], i) => { const d = y - top, sc = (d > 0 ? Math.max(0, 1 - d / 1.0) : 1) * (1 - smooth((u - .82) / .16)); M.compose(pos.clone().add(V3(0, Math.max(0, d) * 1.2, 0)), q, V3(sc, sc, sc)); fim.setMatrixAt(i, M); }); fim.instanceMatrix.needsUpdate = true;
    lab.forEach(s => s.visible = s.y < top - .1);
    peak.position.y = Math.max(.4, top); pl.position.y = top + .6; beam.position.y = top + 20; };
  const glowOn = (b, d = 0) => { bm.opacity = .22 * b; peak.material.opacity = .9 * b; pl.intensity = 30 * b; dust.material.opacity = .9 * Math.max(b * .5, d); };
  return Object.assign(scene, { crumble, glowOn, beam });
}

// ---------- old Madinah alley at dusk: mud-brick houses, date palms, lamps; one door glowing warm ----------
function datePalm(x, z, h = 6, seed = 1) {
  const g = new T.Group(), r = rng(seed), tm = K.mat(0x7a5a3a, { roughness: 1 });
  for (let i = 0; i < 14; i++) { const y = i * h / 14; g.add(K.mesh(new T.CylinderGeometry(.17 - i * .003, .19 - i * .003, h / 14 * .9, 24), tm, Math.sin(i * .5) * .05, y + h / 28, 0)); addC(g, K.mesh(new T.TorusGeometry(.18 - i * .003, .025, 8, 24), tm, Math.sin(i * .5) * .05, y, 0)).rotation.x = PI / 2; }
  const lm = K.mat(0x3f5a2a, { roughness: .8, side: T.DoubleSide });
  for (let j = 0; j < 14; j++) { const fr = new T.Group(); fr.position.set(0, h, 0); fr.rotation.y = j * 2 * PI / 14 + r() * .3; g.add(fr);
    let piv = fr, ang = -.25 - r() * .35; for (let k = 0; k < 4; k++) { const seg = new T.Group(); seg.rotation.z = k ? -.28 : ang; piv.add(seg); const lf = K.mesh(new T.BoxGeometry(.55, .01, .34 - k * .06), lm, .27, 0, 0); seg.add(lf);
      const nx = new T.Group(); nx.position.x = .55; seg.add(nx); piv = nx; } }
  for (let k = 0; k < 5; k++) g.add(K.mesh(new T.SphereGeometry(.07, 16, 12), K.mat(0x9a5a22), Math.cos(k) * .2, h - .25, Math.sin(k) * .2));
  g.position.set(x, 0, z); return g;
}
const ALLEY = { door: [1.7, -8] };
function madinah() {
  const scene = K.outdoor({ skyTop: '#16193c', skyBottom: '#c97a58', fog: 0x6a4a48, fogNear: 9, fogFar: 42, grass: 0xb8935e, sunPos: [-9, 4, -14], range: 16 });
  scene.traverse(o => { if (o.isDirectionalLight) { o.color.set(0xffb488); o.intensity = 1.1; } if (o.isHemisphereLight) { o.color.set(0x6a70a8); o.intensity = .7; } });
  scene.children.filter(o => o.isMesh && o.geometry.type === 'PlaneGeometry').forEach(o => o.material = K.mat(0xb08a58, { roughness: 1, flatShading: false }));
  const r = rng(29), WALLC = [0xc4a274, 0xb89668, 0xceae80, 0xbd9a6c];
  const house = (x, z, w, d, hgt, side) => { const g = new T.Group(); g.position.set(x, 0, z); scene.add(g); const c = WALLC[Math.floor(r() * 4)];
    g.add(box(w, hgt, d, c, 0, hgt / 2, 0, { roughness: 1 })); g.add(box(w + .08, .14, d + .08, c, 0, hgt + .07, 0, { roughness: 1 }));
    const fx = -side * w / 2;                                   // facade toward the alley (x = 0)
    for (let i = 0; i < Math.floor(d / .55); i++) { const b = cyl(.045, .045, .35, 0x5a3e26, fx - side * .12, hgt - .25, -d / 2 + .3 + i * .55, 10); b.rotation.z = PI / 2; g.add(b); }
    return { g, fx, c }; };
  const H = [];
  for (const side of [-1, 1]) { let z = 4; while (z > -20) { const d = 2.6 + r() * 1.4, w = 2.4, hgt = 2.6 + r() * .9; const h = house(side * (1.7 + w / 2), z - d / 2, w, d, hgt, side); h.side = side; h.z = z - d / 2; h.d = d; h.hgt = hgt; H.push(h); z -= d + .02; } }
  H.forEach((h, i) => { const fx = h.fx, s = h.side;
    if (Math.abs(h.z - ALLEY.door[1]) < h.d / 2 && s > 0) return;
    const dz = (r() - .5) * (h.d - 1.2); h.g.add(box(.06, 1.75, .85, 0x4a3220, fx - s * .03, .875, dz, { roughness: .8 }));
    for (let k = 0; k < 4; k++) h.g.add(box(.07, .03, .8, 0x2e1e12, fx - s * .04, .3 + k * .45, dz));
    if (r() > .35) { const wz = dz + (dz > 0 ? -1 : 1) * .9; if (Math.abs(wz) < h.d / 2 - .3) { h.g.add(box(.05, .45, .4, 0x1a120c, fx - s * .02, 1.85, wz)); for (let k = 0; k < 3; k++) h.g.add(box(.06, .45, .025, 0x6a4a2a, fx - s * .04, 1.85, wz - .13 + k * .13)); } }
  });
  // the glowing door (right side): open leaf, warm interior plane, spill light onto the alley
  const [DX, DZ] = ALLEY.door, host = H.find(h => h.side > 0 && Math.abs(h.z - DZ) < h.d / 2);
  const lx = host ? host.fx + host.g.position.x : DX;
  const glowM = new T.MeshBasicMaterial({ color: 0xffc77a }); const inside = new T.Mesh(new T.PlaneGeometry(.95, 1.9), glowM); inside.position.set(lx - .012, .95, DZ); inside.rotation.y = -PI / 2; scene.add(inside);
  const jam = K.mat(0x4a3220); for (const s of [-1, 1]) scene.add(K.mesh(new T.BoxGeometry(.1, 2.05, .1), jam, lx - .05, 1.02, DZ + s * .52)); scene.add(K.mesh(new T.BoxGeometry(.12, .12, 1.15), jam, lx - .05, 2.02, DZ));
  const leaf = new T.Group(); leaf.position.set(lx - .05, 0, DZ - .5); leaf.rotation.y = -1.92; scene.add(leaf); leaf.add(box(.06, 1.85, .92, 0x4a3220, 0, .93, .46));
  const flood = glowSprite(2.6, '255,200,120', .55); flood.position.set(lx - .1, 1.0, DZ); scene.add(flood);
  const spill = new T.SpotLight(0xffb868, 26, 9, .75, .6, 1.4); spill.position.set(lx - .15, 1.6, DZ); spill.target.position.set(lx - 3.5, 0, DZ + .4); spill.castShadow = true; spill.shadow.mapSize.set(2048, 2048); scene.add(spill, spill.target);
  // mastaba bench along the left wall, jars, baskets, a well, wall lamps
  const LB = H.find(h => h.side < 0 && Math.abs(h.z + 4) < h.d / 2), lfx = LB ? LB.fx + LB.g.position.x : -1.7;
  scene.add(box(.5, .45, 2.0, 0xa88a5e, lfx + .25, .225, -4, { roughness: 1 }));
  [[-1.45, -6.4, 1.2], [-1.4, -6.9, .9], [1.45, -2.0, 1.1], [1.35, -11, 1.0]].forEach(([x, z, s]) => { const j = new T.Group(); j.add(K.mesh(new T.SphereGeometry(.22 * s, 32, 20), K.mat(0x9a5a34, { roughness: .7 }), 0, .24 * s, 0)); j.add(cyl(.09 * s, .12 * s, .12 * s, 0x9a5a34, 0, .48 * s, 0, 24)); j.position.set(x, 0, z); scene.add(j); });
  [[1.4, -3.0], [-1.45, -9.5]].forEach(([x, z]) => { const b = new T.Group(); b.add(cyl(.22, .18, .28, 0x9a7a44, 0, .14, 0, 32)); for (let k = 0; k < 5; k++) b.add(K.mesh(new T.SphereGeometry(.06, 12, 10), K.mat(0x6a3a1a), Math.cos(k * 1.3) * .1, .3, Math.sin(k * 1.3) * .1)); b.position.set(x, 0, z); scene.add(b); });
  const well = new T.Group(); well.position.set(-.4, 0, -14); scene.add(well); well.add(K.mesh(new T.CylinderGeometry(.55, .6, .6, 48, 1, true), K.mat(0x9a8a70, { side: T.DoubleSide }), 0, .3, 0)); addC(well, K.mesh(new T.TorusGeometry(.57, .06, 10, 48), K.mat(0x8a7a60), 0, .6, 0)).rotation.x = PI / 2;
  for (const s of [-1, 1]) well.add(cyl(.04, .04, 1.4, 0x5a3e26, s * .55, .9, 0, 10)); const wb = cyl(.03, .03, 1.2, 0x5a3e26, 0, 1.55, 0, 10); wb.rotation.z = PI / 2; well.add(wb);
  const lamps = [[-1.66, 2.1, -1.5], [1.66, 2.1, -5.2], [-1.66, 2.1, -10.5], [1.66, 2.1, -13]].map(([x, y, z]) => { const L = new T.Group(); L.position.set(x, y, z); scene.add(L);
    L.add(K.mesh(new T.SphereGeometry(.06, 20, 14), K.mat(0x8a5a34), 0, 0, 0)); const f = K.mesh(new T.SphereGeometry(.025, 12, 10), K.glow(0xffb050, 3), -Math.sign(x) * .05, .06, 0); f.scale.y = 1.8; L.add(f);
    const pl = new T.PointLight(0xffa850, 2.2, 3.5, 1.6); pl.position.set(-Math.sign(x) * .2, .1, 0); L.add(pl); const sp = glowSprite(.5, '255,180,90', .5); sp.position.set(-Math.sign(x) * .06, .06, 0); L.add(sp); return { f, pl }; });
  // palms over the roofs, stars + crescent
  [[-5.4, -3, 6.2], [5.6, -6.5, 5.8], [-5.0, -12, 6.6], [5.2, -15, 6.0], [-4.6, 3.5, 5.5], [5.0, 1.5, 6.4], [0, -21, 7]].forEach(([x, z, h], i) => scene.add(datePalm(x, z, h, i + 3)));
  const r3 = rng(5), sp = []; for (let i = 0; i < 400; i++) sp.push((r3() - .5) * 120, 14 + r3() * 40, -40 - r3() * 20);
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); scene.add(new T.Points(sg, new T.PointsMaterial({ color: 0xf2eedd, size: .2, fog: false, transparent: true, opacity: .8 })));
  const cres = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff6dc'; x.beginPath(); x.arc(128, 128, 90, 0, 2 * PI); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(162, 108, 82, 0, 2 * PI); x.fill(); return new T.CanvasTexture(c); })();
  const moon = new T.Sprite(new T.SpriteMaterial({ map: cres, fog: false, transparent: true })); moon.scale.setScalar(5); moon.position.set(4, 22, -44); scene.add(moon);
  const mh = glowSprite(14, '255,236,200', .25); mh.position.copy(moon.position); scene.add(mh);
  goldDust(scene, 50, [0, 1.4, -7], [3, 2.5, 8], 0xffd8a0, .025, 9);
  addLife(scene, t => { lamps.forEach(({ f, pl }, i) => { const k = .85 + Math.sin(t * 13 + i) * .07 + Math.sin(t * 5.3 + i * 2) * .08; pl.intensity = 2.2 * k; f.scale.y = 1.8 * k; }); flood.material.opacity = .5 + Math.sin(t * 2.1) * .04; });
  return Object.assign(scene, { lx, lfx, spill });
}

// ---------- glowing scroll in the dark ----------
function scrollTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, '#efdcae'); gr.addColorStop(.5, '#f6e8c4'); gr.addColorStop(1, '#e6cf9a'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 640);
  const r = rng(3); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(150,110,50,${.03 + r() * .06})`; g.beginPath(); g.arc(r() * 1024, r() * 640, 4 + r() * 40, 0, 2 * PI); g.fill(); }
  g.strokeStyle = '#b8903a'; g.lineWidth = 6; g.strokeRect(40, 40, 944, 560); g.lineWidth = 2; g.strokeRect(56, 56, 912, 528);
  g.fillStyle = '#4a2e10'; g.textAlign = 'center'; g.direction = 'rtl'; g.font = '700 66px Amiri'; g.fillText(AR1, 512, 270); g.fillText(AR2, 512, 420);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
function scrollScene() {
  const scene = new T.Scene(); scene.background = new T.Color(0x07070f); scene.fog = new T.Fog(0x07070f, 6, 20);
  scene.add(new T.HemisphereLight(0x6a6aa0, 0x0a0a10, .5));
  const key = new T.SpotLight(0xffe2a8, 60, 12, .45, .7, 1.2); key.position.set(0, 6, 3); key.target.position.set(0, 1.5, 0); scene.add(key, key.target);
  const hold = new T.Group(); hold.position.set(0, 1.6, 0); scene.add(hold); const sc = new T.Group(); hold.add(sc);
  const paper = new T.Mesh(new T.PlaneGeometry(1.6, 1.0, 40, 1), new T.MeshStandardMaterial({ map: scrollTex(), roughness: .8, side: T.DoubleSide, emissive: 0x3a2a10, emissiveIntensity: .4 }));
  { const p = paper.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 2.2) * .04); paper.geometry.computeVertexNormals(); } sc.add(paper);
  const rods = [-1, 1].map(s => { const rd = new T.Group(); rd.position.y = s * .52; hold.add(rd); const c = K.mesh(new T.CylinderGeometry(.045, .045, 1.75, 32), K.mat(0x8a5a2a, { roughness: .5 }), 0, 0, 0); c.rotation.z = PI / 2; rd.add(c);
    for (const e of [-1, 1]) rd.add(K.mesh(new T.SphereGeometry(.06, 24, 16), K.mat(0xd8b04a, { metalness: .7, roughness: .3 }), e * .9, 0, 0)); return rd; });
  const halo = glowSprite(4, '255,214,140', .5); halo.position.set(0, 1.6, -.4); scene.add(halo);
  goldDust(scene, 220, [0, 1.6, 0], [5, 4, 3], 0xffd890, .04, 11);
  // light shafts from above
  const shM = new T.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: .05, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
  for (let i = 0; i < 5; i++) { const s = new T.Mesh(new T.PlaneGeometry(.5 + i * .1, 9), shM); s.position.set(-1 + i * .5, 5, -1); s.rotation.z = (i - 2) * .06; scene.add(s); }
  return Object.assign(scene, { sc, paper, rods, hold });
}

// ---------- night dunes for the doa text ----------
function dunes() {
  const scene = K.outdoor({ mood: 'night', grass: 0x4a3c30, fog: 0x161a32, fogNear: 10, fogFar: 60 });
  scene.children.filter(o => o.isMesh && o.geometry.type === 'PlaneGeometry').forEach(o => o.material = K.mat(0x5a4836, { roughness: 1, flatShading: false }));
  scene.traverse(o => { if (o.isDirectionalLight) { o.color.set(0xa8b8ff); o.intensity = 1.2; o.position.set(-6, 8, -12); } });
  const dm = K.mat(0x6a5440, { roughness: 1, flatShading: false });
  [[-8, -18, 9, .22], [7, -22, 11, .2], [-2, -30, 14, .18], [14, -14, 7, .25], [-15, -10, 8, .22], [3, -12, 6, .16]].forEach(([x, z, s, h]) => { const d = K.mesh(new T.SphereGeometry(s, 64, 32), dm, x, -s * (1 - h) * .98, z); d.scale.set(1.4, 1, 1); scene.add(d); });
  [[-6, -15, 5.5], [-4.8, -16.5, 4.6], [9, -19, 6]].forEach(([x, z, h], i) => { const p = datePalm(x, z, h, 20 + i); p.position.y = 1.2; scene.add(p); });
  const r = rng(13), sp = []; for (let i = 0; i < 900; i++) sp.push((r() - .5) * 160, 6 + r() * 60, -45 - r() * 30);
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); scene.add(new T.Points(sg, new T.PointsMaterial({ color: 0xf6f0dd, size: .24, fog: false })));
  const cres = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff4d4'; x.beginPath(); x.arc(128, 128, 90, 0, 2 * PI); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(160, 106, 82, 0, 2 * PI); x.fill(); return new T.CanvasTexture(c); })();
  const moon = new T.Sprite(new T.SpriteMaterial({ map: cres, fog: false, transparent: true })); moon.scale.setScalar(5); moon.position.set(12, 8, -50); scene.add(moon);
  const mh = glowSprite(18, '255,236,200', .3); mh.position.copy(moon.position); scene.add(mh);
  goldDust(scene, 120, [0, 2, -6], [10, 5, 8], 0xffe2a8, .05, 7);
  return scene;
}

// ---------- the man's room at night (room3 re-dressed): sejadah, low table with bills, Ah Long flyer ----------
function billTex(title, col, seed) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 340; const g = c.getContext('2d'); g.fillStyle = '#f8f6f0'; g.fillRect(0, 0, 256, 340);
  g.fillStyle = col; g.fillRect(0, 0, 256, 54); g.fillStyle = '#fff'; g.font = '900 30px Inter, Arial'; g.textAlign = 'center'; g.fillText(title, 128, 38);
  g.fillStyle = '#9a9a9a'; const r = rng(seed); for (let i = 0; i < 9; i++) g.fillRect(24, 80 + i * 22, 120 + r() * 90, 7);
  g.fillStyle = '#c0302a'; g.font = '900 34px Inter, Arial'; g.fillText('RM ' + (200 + Math.floor(r() * 900)) + '.00', 128, 318);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
function flyerTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 340; const g = c.getContext('2d'); g.fillStyle = '#ffe21a'; g.fillRect(0, 0, 256, 340);
  g.fillStyle = '#d01818'; g.font = '900 38px Inter, Arial'; g.textAlign = 'center'; g.fillText('PINJAMAN', 128, 64); g.fillText('SEGERA!', 128, 108);
  g.fillStyle = '#111'; g.font = '800 22px Inter, Arial'; g.fillText('TANPA DOKUMEN', 128, 150); g.fillText('LULUS 1 JAM', 128, 182); g.fillText('BUNGA RENDAH*', 128, 214);
  g.fillStyle = '#d01818'; g.fillRect(20, 240, 216, 60); g.fillStyle = '#fff'; g.font = '900 30px Inter, Arial'; g.fillText('012-XXX XXXX', 128, 282);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
function listTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 680; const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const items = [['Kereta', '450'], ['Kad kredit', '320'], ['Pinjaman Along', '0'], ['Hutang Abang Mat', '200'], ['Sewa rumah', '600']];
  t.draw = u => { g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, 512, 680); g.strokeStyle = '#b8c8e0'; g.lineWidth = 2; for (let i = 0; i < 15; i++) { g.beginPath(); g.moveTo(0, 120 + i * 40); g.lineTo(512, 120 + i * 40); g.stroke(); }
    g.strokeStyle = '#e09090'; g.beginPath(); g.moveTo(60, 0); g.lineTo(60, 680); g.stroke();
    g.fillStyle = '#1a2a5a'; g.font = '700 italic 44px "Noto Serif", Georgia, serif'; g.fillText('Senarai Hutang', 80, 90);
    g.font = '600 italic 34px "Noto Serif", Georgia, serif'; items.forEach(([a, b], i) => { const y = 190 + i * 80; g.fillStyle = '#1a2a5a'; g.fillText(a, 80, y); g.fillText('RM' + b, 360, y);
      const k = clamp(u * 5 - i); if (k > 0) { g.strokeStyle = '#c0302a'; g.lineWidth = 5; g.beginPath(); g.moveTo(74, y - 12); g.lineTo(74 + 400 * k, y - 14); g.stroke(); if (k >= 1) { g.fillStyle = '#2a8a3a'; g.font = '900 40px Inter, Arial'; g.fillText('✓', 470, y); g.font = '600 italic 34px "Noto Serif", Georgia, serif'; } } });
    t.needsUpdate = true; };
  t.draw(0); return t;
}
const MANP = [0, 0, -1.6];   // the man sits sila here, facing -z
function rumah() {
  const scene = room3({ lights: .5, mat: true }); scene.rh.visible = false;
  scene.traverse(o => { if (o.isGroup && Math.abs(o.position.x + .18) < .01 && Math.abs(o.position.y - 1.2) < .01) o.visible = false; });   // the teddy on the shelf
  const tb = new T.Group(); tb.position.set(0, .16, -2.1); scene.add(tb);                                // low meja jepun over his lap (legs outside his knees)
  tb.add(box(1.24, .04, .5, 0x6a4428, 0, .3, 0)); for (const [x, z] of [[-.57, -.21], [.57, -.21], [-.57, .21], [.57, .21]]) tb.add(box(.04, .44, .04, 0x5a3820, x, .06, z));
  const papers = []; [['BIL TNB', '#1f5aa8', -.24, -.06, .3], ['NOTIS', '#c0302a', .02, -.1, -.2], ['KAD KREDIT', '#2a2a4a', .24, -.02, .15], ['BIL AIR', '#1f8a9a', -.05, .1, -.05]].forEach(([tt, col, x, z, ry], i) => {
    const m = new T.Mesh(new T.PlaneGeometry(.17, .225), new T.MeshStandardMaterial({ map: billTex(tt, col, i + 2), roughness: .8 })); m.rotation.set(-PI / 2, 0, ry + PI); m.position.set(x, .323 + i * .002, z); tb.add(m); papers.push(m); });
  const fly = new T.Mesh(new T.PlaneGeometry(.17, .225), new T.MeshStandardMaterial({ map: flyerTex(), roughness: .8 })); fly.rotation.set(-PI / 2, 0, PI - .15); fly.position.set(.2, .332, .1); tb.add(fly);
  const calc = new T.Group(); calc.position.set(-.45, .32, .1); calc.rotation.y = .3; tb.add(calc); calc.add(box(.09, .015, .14, 0x2a2a2e, 0, .008, 0)); calc.add(box(.07, .004, .03, 0x9ab89a, 0, .018, -.04));
  const lt = listTex(), book = new T.Mesh(new T.PlaneGeometry(.2, .265), new T.MeshStandardMaterial({ map: lt, roughness: .85 })); book.rotation.set(-PI / 2, 0, PI); book.position.set(-.08, .335, .1); book.visible = false; tb.add(book);
  const pen = new T.Group(); pen.add(cyl(.005, .005, .13, 0x1a3a8a, 0, 0, 0, 12)); pen.add(K.mesh(new T.ConeGeometry(.005, .015, 12), K.mat(0xd8d8d8), 0, -.072, 0)); pen.children[1].rotation.x = PI; scene.add(pen); pen.visible = false;
  const env = new T.Group(); env.position.set(.33, .325, -.12); env.rotation.y = -.4; tb.add(env); env.add(box(.17, .006, .1, 0xf0e2c0, 0, 0, 0)); const es = K.sign('BAYAR HUTANG', .14, .03, { bg: '#f0e2c0', color: '#8a2a1a', font: '900 60px Inter, Arial' }); es.rotation.x = -PI / 2; es.position.set(0, .004, 0); env.add(es);
  for (let i = 0; i < 3; i++) { const nt = note50(); nt.scale.setScalar(.45); nt.rotation.x = -PI / 2; nt.position.set(-.02 + i * .012, .008 + i * .001, -.03); env.add(nt); } env.visible = false;
  const lampW = new T.PointLight(0xffc890, 3.5, 3.5, 1.5); lampW.position.set(-.6, .9, -2.1); scene.add(lampW);
  motes(scene, rng(3), 30, [0, 1.2, -2], [2, 1.5, 1.5], 0xffc890);
  return Object.assign(scene, { tb, papers, fly, book, lt, pen, env, calc });
}

// ---------- night food stall (gerai) ----------
function stripeTex() { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f4f0e6' : '#c8302a'; g.fillRect(i * 32, 0, 32, 64); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
function gerai() {
  const scene = K.outdoor({ mood: 'night', grass: 0x2a3424, fog: 0x161a30, fogNear: 8, fogFar: 36 });
  scene.traverse(o => { if (o.isDirectionalLight) o.intensity = .6; });
  scene.add(box(40, .02, 5, 0x2a2a30, 0, .01, 3.2, { roughness: .6 })); for (let i = -8; i < 8; i++) scene.add(box(1.2, .005, .1, 0xe8e4d0, i * 2.6, .025, 3.2));
  scene.add(box(40, .04, 2.2, 0x6a6a62, 0, .02, .3, { roughness: 1 }));                                   // gravel shoulder
  const G = new T.Group(); G.position.set(0, 0, -.6); scene.add(G);
  for (const [x, z] of [[-1.4, -.8], [1.4, -.8], [-1.4, .8], [1.4, .8]]) G.add(cyl(.03, .03, 2.3, 0xc0c0c8, x, 1.15, z, 16));
  const cv = new T.Mesh(new T.BoxGeometry(3.1, .04, 2.0, 1, 1, 1), new T.MeshStandardMaterial({ map: stripeTex(), roughness: .9 })); cv.material.map.wrapS = T.RepeatWrapping; cv.material.map.repeat.set(3, 1); cv.position.set(0, 2.35, 0); cv.rotation.x = -.08; G.add(cv);
  for (let i = 0; i < 12; i++) G.add(box(.25, .14, .01, i % 2 ? 0xf4f0e6 : 0xc8302a, -1.4 + i * .255, 2.24, 1.02));   // valance
  G.add(box(2.4, .9, .6, 0x2f6fa8, 0, .45, .25, { roughness: .5 })); G.add(box(2.46, .04, .66, 0xd8d8dc, 0, .92, .25, { metalness: .5, roughness: .3 }));
  const sg = K.sign('NASI GORENG PAK DIN', 2.1, .34, { bg: '#f4e8c0', color: '#a8201a', font: '900 54px Inter, Arial' }); sg.position.set(0, .55, .556); G.add(sg);
  const hd = K.sign('HALAL', .5, .2, { bg: '#1f7a3a', color: '#ffffff', font: '900 70px Inter, Arial' }); hd.position.set(.95, .2, .556); G.add(hd);
  // stove + wok + ingredients
  G.add(box(.5, .12, .4, 0x3a3a3e, -.35, 1.0, .2)); const wok = K.mesh(new T.SphereGeometry(.26, 48, 16, 0, 2 * PI, PI * .62, PI * .38), K.mat(0x2a2a2a, { metalness: .6, roughness: .4, side: T.DoubleSide }), 0, 0, 0);
  const wokG = new T.Group(); wokG.position.set(-.35, 1.31, .2); G.add(wokG); wokG.add(wok); wok.position.y = .02; const rice = K.mesh(new T.SphereGeometry(1, 40, 20), K.mat(0xd8a84a, { roughness: .9 }), 0, -.15, 0); rice.scale.set(.175, .045, .175); wokG.add(rice);
  const hdv = V3(-Math.SQRT1_2 * Math.cos(.28), Math.sin(.28), -Math.SQRT1_2 * Math.cos(.28)), hb = V3(-Math.SQRT1_2 * .232, -.082, -Math.SQRT1_2 * .232);
  const hdl = cyl(.016, .016, .2, 0x2a2a2a, 0, 0, 0, 16); hdl.position.copy(hb).addScaledVector(hdv, .1); hdl.quaternion.setFromUnitVectors(V3(0, 1, 0), hdv); wokG.add(hdl);
  const grip = cyl(.024, .024, .14, 0x5a3a22, 0, 0, 0, 20, { roughness: .8 }); grip.position.copy(hb).addScaledVector(hdv, .26); grip.quaternion.copy(hdl.quaternion); wokG.add(grip);
  wokG.hb = hb; wokG.hd = hdv;
  const flame = glowSprite(.35, '120,170,255', .8); flame.position.set(-.35, 1.08, .2); G.add(flame);
  [[.35, .1, 0xd8c8a0], [.55, .1, 0xc83a2a], [.75, .1, 0x5a9a3a], [.45, .33, 0xf0d070], [.68, .33, 0xe8e0d0]].forEach(([x, z, c]) => { G.add(cyl(.08, .07, .1, 0xd8d8dc, x, .99, z, 24)); G.add(K.mesh(new T.SphereGeometry(.065, 20, 10, 0, 2 * PI, 0, PI / 2), K.mat(c), x, 1.03, z)); });
  for (let i = 0; i < 4; i++) G.add(cyl(.03, .035, .22, [0x8a2a1a, 0x2a1a0a, 0xd8a83a, 0x1a6a2a][i], 1.0 + (i % 2) * .08, 1.05, .05 + Math.floor(i / 2) * .1, 16));
  const steam = []; for (let i = 0; i < 10; i++) { const s = glowSprite(.25, '230,230,240', .12); s.o = i / 10; G.add(s); steam.push(s); }
  // bulbs + lights
  const bulbs = []; for (let i = 0; i < 6; i++) { const b = K.mesh(new T.SphereGeometry(.045, 20, 14), K.glow(0xffe0a0, 3), -1.3 + i * .52, 2.12 - Math.sin(i / 5 * PI) * .08, .95); G.add(b); bulbs.push(b); }
  const warm = new T.PointLight(0xffd090, 9, 6, 1.4); warm.position.set(0, 2.0, .6); G.add(warm); const warm2 = new T.PointLight(0xffd090, 4, 5, 1.6); warm2.position.set(0, 1.4, 1.8); G.add(warm2);
  addC(G, glowSprite(3, '255,210,140', .25)).position.set(0, 2.0, .9);
  // plastic table + stools, motorbike, street lamp, trees
  const tbl = new T.Group(); tbl.position.set(1.9, 0, 1.4); scene.add(tbl); tbl.add(box(.7, .03, .7, 0xc83a2a, 0, .7, 0)); for (const [x, z] of [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]]) tbl.add(cyl(.02, .02, .7, 0xc83a2a, x, .35, z, 10));
  [[1.4, 1.4], [2.4, 1.4], [1.9, .9]].forEach(([x, z]) => { const s = new T.Group(); s.position.set(x, 0, z); scene.add(s); s.add(cyl(.15, .15, .03, 0x2a6ac8, 0, .42, 0, 24)); for (let k = 0; k < 4; k++) s.add(cyl(.015, .015, .42, 0x2a6ac8, Math.cos(k * PI / 2) * .11, .21, Math.sin(k * PI / 2) * .11, 8)); });
  const mt = motor(0x1a4a9a); mt.position.set(-2.4, 0, 1.0); mt.rotation.y = .4; scene.add(mt);
  scene.add(lamp(-4.5, 1.6)); const sl = new T.SpotLight(0xfff0c8, 30, 10, .6, .6, 1.2); sl.position.set(-3.6, 4.0, 1.6); sl.target.position.set(-3.4, 0, 1.6); scene.add(sl, sl.target);
  [[-5, -4, 1.5], [4.5, -4.5, 1.6], [-8, -6, 1.8], [8, -6, 1.7], [0, -7, 1.6]].forEach(([x, z, s], i) => scene.add(K.tree(x, z, s, 400 + i, [0x1f3a24, 0x2a4a2a, 0x24402a])));
  nightSky(scene); fireflies(scene, rng(4), 18, [-6, 6, .4, 2, -4, 2]);
  addLife(scene, t => { steam.forEach((s, i) => { const k = (t * .5 + s.o) % 1; s.position.set(-.35 + Math.sin(t + i) * .06, 1.4 + k * .9, .2 + Math.cos(t * .7 + i) * .05); s.material.opacity = .16 * (1 - k); s.scale.setScalar(.2 + k * .5); });
    flame.material.opacity = .7 + Math.sin(t * 23) * .15; bulbs.forEach((b, i) => b.material.emissiveIntensity = 3 + Math.sin(t * 3 + i) * .2); });
  return Object.assign(scene, { G, wokG });
}

// ---------- mosque interior, late Friday afternoon (Asar) ----------
function carpetTex() { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#1f5a3a'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) { g.fillStyle = '#2a6a46'; g.fillRect(0, i * 128 + 10, 512, 100); g.strokeStyle = '#d8b04a'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, i * 128 + 8); g.lineTo(512, i * 128 + 8); g.stroke();
    for (let k = 0; k < 4; k++) { g.fillStyle = '#18482e'; g.beginPath(); g.moveTo(k * 128 + 20, i * 128 + 110); g.lineTo(k * 128 + 20, i * 128 + 50); g.quadraticCurveTo(k * 128 + 64, i * 128 + 10, k * 128 + 108, i * 128 + 50); g.lineTo(k * 128 + 108, i * 128 + 110); g.fill(); } }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(4, 4); return t; }
function kitabTex() { const c = document.createElement('canvas'); c.width = 512; c.height = 360; const g = c.getContext('2d'); g.fillStyle = '#efe0b0'; g.fillRect(0, 0, 512, 360);
  g.strokeStyle = '#8a6a2a'; g.lineWidth = 3; g.strokeRect(14, 14, 228, 332); g.strokeRect(270, 14, 228, 332); g.fillStyle = '#3a2410'; g.textAlign = 'center'; g.direction = 'rtl';
  g.font = '700 24px Amiri'; g.fillText('سنن الترمذي', 128, 48); g.fillText('كتاب الدعوات', 384, 48);
  g.font = '400 17px Amiri'; const lines = ['قَالَ عَلِيٌّ رَضِيَ اللَّهُ عَنْهُ', 'أَلَا أُعَلِّمُكَ كَلِمَاتٍ', 'عَلَّمَنِيهِنَّ رَسُولُ اللَّهِ ﷺ', 'لَوْ كَانَ عَلَيْكَ مِثْلُ جَبَلٍ', 'دَيْنًا أَدَّاهُ اللَّهُ عَنْكَ', 'قُلْ: اللَّهُمَّ اكْفِنِي', 'بِحَلَالِكَ عَنْ حَرَامِكَ', 'وَأَغْنِنِي بِفَضْلِكَ', 'عَمَّنْ سِوَاكَ'];
  lines.forEach((l, i) => { g.fillText(l, 384, 90 + i * 28); g.fillText(lines[(i + 4) % lines.length], 128, 90 + i * 28); });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
function calliTex() { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#123a28'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#d8b04a'; g.lineWidth = 8; g.strokeRect(10, 10, 492, 236);
  g.fillStyle = '#e8c86a'; g.textAlign = 'center'; g.direction = 'rtl'; g.font = '700 110px Amiri'; g.fillText('اللّٰه', 256, 170); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
function masjidIn() {
  const scene = new T.Scene(); scene.background = new T.Color(0xf2e6cc); scene.fog = new T.Fog(0xf2e6cc, 10, 26);
  scene.add(new T.HemisphereLight(0xfff2dc, 0x6a5a3a, .9));
  const sun = new T.DirectionalLight(0xffc888, 2.4); sun.position.set(8, 3.2, 2); sun.target.position.set(0, 0, -2); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); const c = sun.shadow.camera; c.left = c.bottom = -8; c.right = c.top = 8; scene.add(sun, sun.target);
  const fl = new T.Mesh(new T.PlaneGeometry(14, 14), new T.MeshStandardMaterial({ map: carpetTex(), roughness: 1 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  const WC = 0xf4efe4; scene.add(box(14, 5, .2, WC, 0, 2.5, -5)); scene.add(box(.2, 5, 14, WC, -5, 2.5, 0)); scene.add(box(14, .2, 14, 0xefe6d4, 0, 5, 0));
  // right wall with tall arched windows (openings let the sun in)
  const wx = 5; for (let z = -5; z < 7; z += 2) { scene.add(box(.2, 5, 1.2, WC, wx, 2.5, z + .6)); scene.add(box(.2, 1.0, .8, WC, wx, .5, z + 1.6)); scene.add(box(.2, 1.3, .8, WC, wx, 4.35, z + 1.6));
    const arch = K.mesh(new T.CylinderGeometry(.4, .4, .2, 32, 1, false, 0, PI), K.mat(WC), wx, 3.7, z + 1.6); arch.rotation.set(0, 0, PI / 2); scene.add(arch); }
  const shM = new T.MeshBasicMaterial({ color: 0xffd89a, transparent: true, opacity: .09, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
  for (let z = -5; z < 7; z += 2) { const s = new T.Mesh(new T.PlaneGeometry(.8, 7), shM); s.position.set(2.2, 1.6, z + 1.6); s.rotation.set(0, 0, 1.18); scene.add(s); }
  // mihrab + mimbar + calligraphy + clock
  scene.add(box(1.6, 3.0, .3, 0xe8dcc0, 0, 1.5, -4.95)); const mh = K.mesh(new T.CylinderGeometry(.8, .8, .32, 48, 1, false, 0, PI), K.mat(0xe8dcc0), 0, 3.0, -4.95); mh.rotation.set(PI / 2, 0, PI / 2, 'ZYX'); scene.add(mh);
  scene.add(box(1.1, 2.5, .1, 0x2a6a46, 0, 1.25, -4.78)); const mt2 = K.mesh(new T.CylinderGeometry(.55, .55, .1, 48, 1, false, 0, PI), K.mat(0x2a6a46), 0, 2.5, -4.78); mt2.rotation.set(PI / 2, 0, PI / 2, 'ZYX'); scene.add(mt2);
  const mb = new T.Group(); mb.position.set(1.6, 0, -4.4); scene.add(mb); for (let i = 0; i < 4; i++) mb.add(box(.7, .25, .4, 0x6a4428, 0, .125 + i * .25, .6 - i * .4)); mb.add(box(.06, 1.8, 1.8, 0x5a3820, -.36, .9, .1)); mb.add(box(.06, 1.8, 1.8, 0x5a3820, .36, .9, .1)); mb.add(box(.8, .08, .5, 0x5a3820, 0, 2.2, -.6));
  const cal = new T.Mesh(new T.PlaneGeometry(1.2, .6), new T.MeshStandardMaterial({ map: calliTex(), roughness: .6 })); cal.position.set(-1.9, 3.3, -4.88); scene.add(cal);
  const clk = wallClock(-1.9, 2.25, -4.86, 0, 1.4); clk.set(6, 50); scene.add(clk);
  // saf lines, fans, rehal with the kitab, quran shelf
  for (let i = 0; i < 4; i++) { const ln = box(10, .004, .03, 0xd8b04a, 0, .003, -3.0 + i * 1.3); scene.add(ln); }
  for (const [x, z] of [[-1.5, -1.5], [1.8, 1.0]]) { const f = new T.Group(); f.position.set(x, 4.9, z); scene.add(f); f.add(cyl(.012, .012, .4, 0x8a8a8a, 0, -.2, 0, 6)); f.add(cyl(.09, .09, .08, 0xe8e0d0, 0, -.42, 0, 24)); for (let k = 0; k < 3; k++) { const bl = new T.Group(); bl.rotation.y = k * 2 * PI / 3; bl.add(box(.6, .01, .11, 0xd8d0c0, .34, -.42, 0)); f.add(bl); } }
  const shelf = new T.Group(); shelf.position.set(-4.75, 0, -2.5); shelf.rotation.y = PI / 2; scene.add(shelf); shelf.add(box(1.6, 1.4, .35, 0x6a4428, 0, .7, 0)); for (let s = 0; s < 3; s++) { shelf.add(box(1.5, .02, .3, 0x4a2e1a, 0, .25 + s * .4, .02)); for (let k = 0; k < 14; k++) shelf.add(box(.07, .26, .22, [0x1f5a3a, 0x7a2a2a, 0x1a3a6a][(k + s) % 3], -.68 + k * .1, .39 + s * .4, .04)); }
  const rh = rehal(); rh.scale.setScalar(1.4); rh.position.set(-.9, 0, -2.7); rh.rotation.y = PI + .5; scene.add(rh);
  const kit = new T.Mesh(new T.PlaneGeometry(.36, .25), new T.MeshStandardMaterial({ map: kitabTex(), roughness: .8, side: T.DoubleSide })); rh.add(kit); kit.position.set(0, .215, 0); kit.rotation.set(-2.12, 0, PI); kit.scale.set(.72, .8, 1);
  goldDust(scene, 140, [2, 1.6, 0], [5, 3, 9], 0xffe2b0, .03, 4);
  addLife(scene, t => { scene.children.filter(o => o.isGroup && o.position.y === 4.9).forEach(f => f.rotation.y = t * 3); });
  return Object.assign(scene, { rh, kit, clk });
}

// =============================== shots ===============================
const B = [0, 2.8, 5.5, 9.0, 13.1, 18.45, 25.4, 31.6, 35.2, 44.0, 50.8, 53.6, 60.3, 62.8, 66.8, 70.4, 77.7, 80.6, 86.7, 91.9, 98.8];
let n = 0;
const S = f => { const i = n++, st = B[i], d = f(st), su = d.setup;
  d.setup = (...x) => { const L = su(...x), u = L.update; L.update = (t, k) => { document.getElementById('c').style.filter = d.filter || ''; u && u(t, k); L.scene && L.scene.life && L.scene.life(st + t); }; return L; };
  K.shot(Object.assign({ dur: (Math.round(B[i + 1] * 30) - Math.round(B[i] * 30)) / 30 }, d)); };
/** the man standing small at the foot of the hill, looking up */
function manAtHill(scene, x = .5, z = -3.2) { const p = pakDin(); p.position.set(x, 0, z); p.rotation.y = PI; scene.add(p); return p; }

// 0. HOOK: a mountain of bills; tiny man at its foot
S(st => ({ caption: 'Hutang kau setinggi gunung pun…', title: hookT('HUTANG SETINGGI GUNUNG?', 'SPECIAL JUMAAT'), setup() {
  const scene = debtHill('dusk'), cam = K.camera(50), p = manAtHill(scene);
  return { scene, camera: cam, update(t, k) { scene.crumble(0); scene.glowOn(0); P.reset(p); P.idle(p, st + t, .05); p.parts.head.rotation.x = -.45;
    setT(hookT('HUTANG SETINGGI GUNUNG?', 'SPECIAL JUMAAT'), Math.min(1, t / .25) * (1 - smooth((t - 2.5) / .3)));
    K.dolly(cam, k, [2.0, .75, 2.2], [1.8, .8, 1.5], [0, 4.0, -9]); } };
} }));
// 1. "Allah boleh lunaskan." — light breaks over the peak
S(st => ({ caption: 'Allah boleh lunaskan.', setup() {
  const scene = debtHill('dusk'), cam = K.camera(46), p = manAtHill(scene);
  return { scene, camera: cam, update(t, k) { scene.crumble(0); scene.glowOn(smooth((t - .25) / 1.2)); P.reset(p); p.parts.head.rotation.x = -.5;
    K.dolly(cam, k, [5.5, 2.4, 6.5], [5.0, 2.6, 5.6], [0, 3.6, -9]); } };
} }));
// 2. "And the doa… only one sentence." — glowing scroll unrolls in the dark
S(st => ({ caption: 'Dan doanya…<br>cuma satu ayat.', setup() {
  const scene = scrollScene(), cam = K.camera(42);
  return { scene, camera: cam, update(t, k) { const u = smooth((t - .3) / 1.4); scene.sc.scale.y = .06 + .94 * u; scene.rods.forEach((r, i) => r.position.y = (i ? 1 : -1) * (.03 + .49 * u)); scene.hold.rotation.y = Math.sin(t * .5) * .08; scene.hold.position.y = 1.6 + Math.sin(t * 1.2) * .03;
    K.dolly(cam, k, [0, 1.7, 3.9], [0, 1.65, 3.2], [0, 1.6, 0]); } };
} }));
// 3. "One day, a slave came to see Saidina Ali." — he walks the alley toward the lit door
S(st => ({ caption: 'Satu hari, seorang hamba<br>datang jumpa Saidina Ali.', setup() {
  const scene = madinah(), cam = K.camera(46), h = hamba(); scene.add(h);
  return { scene, camera: cam, update(t, k) { const z = lerp(-1.0, -4.2, k); h.position.set(.35, 0, z); h.rotation.y = PI - .08; P.reset(h); walkP(h, (st + t) * 6.5, .32); h.parts.head.rotation.x = .1;
    cam.position.set(-.85, 1.8, z + 4.3); cam.lookAt(.8, 1.1, -8.5); } };
} }));
// 4. "He was at a loss… couldn't pay the ransom to free himself." — on the bench, head in his hands
S(st => ({ caption: 'Dia buntu…', setup() {
  const scene = madinah(), cam = K.camera(42), h = hamba(); scene.add(h); h.setSit(true);
  const bx = scene.lfx + .3; h.position.set(bx, 0, -4.1); h.rotation.y = PI / 2; h.baseY = -.36;
  const pouch = new T.Group(); pouch.position.set(bx, .45, -3.45); scene.add(pouch); const pb = K.mesh(new T.SphereGeometry(.07, 24, 16), K.mat(0x6a4426, { roughness: .9 }), 0, .05, 0); pb.scale.set(1, .7, 1); pouch.add(pb); pouch.add(cyl(.03, .045, .04, 0x6a4426, 0, .1, 0, 16));
  for (let i = 0; i < 2; i++) { const c = cyl(.018, .018, .004, 0xc8a04a, bx + .1 + i * .05, .452, -3.6 + i * .03, 24, { metalness: .8, roughness: .3 }); scene.add(c); }
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setCap(T0 < 14.85 ? 'Dia buntu…' : 'Tak mampu bayar wang tebusan<br>untuk merdekakan dirinya.');
    P.reset(h); h.position.y = h.baseY; K.sit(h); h.parts.torso.rotation.x = .12; h.parts.head.rotation.x = .5 + Math.sin(T0 * .8) * .03;
    h.updateMatrixWorld(true); const hd = h.parts.head.getWorldPosition(V3(0, 0, 0)), f = fwd(h.rotation.y), sd = side(h.rotation.y);
    reach(h, 'armL', h.parts.head.localToWorld(V3(-.27, .3, .13))); reach(h, 'armR', h.parts.head.localToWorld(V3(.27, .3, .13)));
    K.dolly(cam, k, [1.05, 1.5, -1.0], [.85, 1.4, -1.4], [bx + .2, .8, -4.0]); } };
} }));
// 5. "Saidina Ali answered… 'Shall I teach you words the Messenger of Allah taught me?'" — the lit doorway, from behind the slave
S(st => ({ caption: 'Saidina Ali jawab…', setup() {
  const scene = madinah(), cam = K.camera(44), h = hamba(); scene.add(h); const [DX, DZ] = ALLEY.door; h.position.set(scene.lx - .95, 0, DZ + .05); h.rotation.y = PI / 2;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setCap(T0 < 20.8 ? 'Saidina Ali jawab…' : '"Mahu tak aku ajar kau kalimah<br>yang Rasulullah ajar kepadaku?"');
    P.reset(h); P.idle(h, T0, .02); h.parts.head.rotation.x = -.05;
    K.dolly(cam, k, [-1.45, 1.75, DZ + 2.9], [-1.3, 1.65, DZ + 2.4], [scene.lx - .55, 1.25, DZ]); } };
} }));
// 6. "Even with a debt as big as a mountain… Allah will pay it for you." — the beam pours onto the hill
S(st => ({ caption: '"Kalau kau ada hutang<br>sebesar gunung sekalipun…', setup() {
  const scene = debtHill('dusk'), cam = K.camera(48);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setCap(T0 < 28.4 ? '"Kalau kau ada hutang<br>sebesar gunung sekalipun…' : '…Allah akan lunaskan<br>untuk kau."');
    const g = smooth((T0 - 28.4) / 1.0); scene.glowOn(.35 + .65 * g, g); scene.crumble(.06 * g);
    K.dolly(cam, k, [-3.2, 1.2, 4.5], [-2.6, 1.6, 3.2], [0, 4.0, -9]); } };
} }));
// 7. "Which words? Here they are." — the slave's face in the doorway light
S(st => ({ caption: 'Kalimah apa?', setup() {
  const scene = madinah(), cam = K.camera(36), h = hamba(); scene.add(h); const DZ = ALLEY.door[1]; h.position.set(scene.lx - .95, 0, DZ + .05); h.rotation.y = PI / 2;
  const key = new T.PointLight(0xffc070, 5, 3, 1.4); key.position.set(scene.lx - .3, 1.8, DZ + .1); scene.add(key);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setCap(T0 < 33.85 ? 'Kalimah apa?' : 'Ni dia.');
    P.reset(h); h.parts.head.rotation.x = -.12; h.parts.head.rotation.y = .05; P.brows(h, .35 * smooth((T0 - 33.9) / .4)); h.parts.eyes.forEach(e => e.scale.y = 1 + .25 * smooth((T0 - 33.9) / .4));
    const hd = h.parts.head.getWorldPosition(V3(0, 0, 0)); K.dolly(cam, k, [hd.x + .95, hd.y + .3, hd.z + 1.75], [hd.x + .8, hd.y + .28, hd.z + 1.45], [hd.x, hd.y + .2, hd.z]); } };
} }));
// 8. THE DOA in Arabic over the night dunes
S(st => ({ caption: "Allahummakfini bihalalika 'an haramik,", setup() {
  const scene = dunes(), cam = K.camera(46);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setCap(T0 < 40.05 ? "Allahummakfini bihalalika 'an haramik," : "wa aghnini bifadhlika 'amman siwak.");
    setT(arHTML(smooth((T0 - 35.6) / .9), smooth((T0 - 40.15) / .9)), 1 - smooth((t - (8.8 - .45)) / .4));
    K.dolly(cam, k, [0, 1.4, 6], [0, 1.6, 4.6], [0, 4.2, -20]); } };
} }));
// 9. "Meaning… O Allah, suffice me with what You made halal," — the man raises his hands on the sejadah
S(st => ({ caption: 'Maksudnya…', setup() {
  const scene = rumah(), cam = K.camera(40), p = pakDin(); scene.add(p); p.position.set(...MANP); p.rotation.y = PI; p.restA = -1.15;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setCap(T0 < 46.35 ? 'Maksudnya…' : '"Ya Allah, cukupkanlah aku<br>dengan yang halal daripada-Mu,');
    doaPose(p, T0, smooth((T0 - 45.0) / 1.2));
    K.dolly(cam, k, [2.5, 1.4, -3.35], [2.25, 1.3, -3.25], [0, .8, -1.9]); } };
} }));
// 10. "…so I don't need the haram." — he pushes the loan-shark flyer off the table
S(st => ({ caption: 'sampai aku tak perlukan<br>yang haram.', setup() {
  const scene = rumah(), cam = K.camera(46), p = pakDin(); scene.add(p); p.position.set(...MANP); p.rotation.y = PI; p.mode('sila');
  return { scene, camera: cam, update(t, k) { P.reset(p); p.mode('sila'); p.position.y = p.baseY; p.parts.head.rotation.x = .55;
    const u = smooth((t - .5) / 1.3), f = scene.fly; f.position.set(.2 + .04 * u, .332, .1 - .36 * u); f.rotation.z = PI - .15 + .8 * u;
    const hp = scene.tb.localToWorld(V3(.2 + .02 * Math.min(u, .5), .36, .14 - .4 * Math.min(u, .45))); reach(p, 'armL', hp); restKnee(p, 'armR');
    K.dolly(cam, k, [1.45, 1.95, -3.72], [1.3, 1.85, -3.6], [.1, .55, -2.0]); } };
} }));
// 11. "And enrich me with Your bounty, so I depend on none but You." — the mountain dissolves into light at dawn
S(st => ({ caption: 'Dan kayakanlah aku<br>dengan kurnia-Mu,', setup() {
  const scene = debtHill('dawn'), cam = K.camera(48), p = manAtHill(scene, .6, -2.6);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setCap(T0 < 56.8 ? 'Dan kayakanlah aku<br>dengan kurnia-Mu,' : 'sampai aku tak bergantung<br>pada sesiapa selain-Mu."');
    const u = smooth((t - .4) / 5.6); scene.crumble(u); scene.glowOn(.7 - .5 * u, 1); P.reset(p); p.parts.head.rotation.x = -.35 * (1 - u);
    K.dolly(cam, k, [4.2, 1.5, 5.4], [3.7, 1.7, 4.4], [0, 2.8 - 1.6 * k, -9]); } };
} }));
// 12. "Narrated by Imam at-Tirmizi." — the kitab on a rehal in the mosque
S(st => ({ caption: 'Riwayat Imam at-Tirmizi.', setup() {
  const scene = masjidIn(), cam = K.camera(36);
  return { scene, camera: cam, update(t, k) { scene.kit.updateMatrixWorld(true); const c = scene.kit.getWorldPosition(V3(0, 0, 0));
    K.dolly(cam, k, [c.x + .55, c.y + .55, c.z + .75], [c.x + .4, c.y + .45, c.z + .58], [c.x, c.y, c.z]); } };
} }));
// 13. "But there's one thing… most people miss." — the man looks up from his doa
S(st => ({ caption: 'Tapi ada satu perkara…', setup() {
  const scene = rumah(), cam = K.camera(34), p = pakDin(); scene.add(p); p.position.set(...MANP); p.rotation.y = PI; p.restA = -1.15;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setCap(T0 < 64.95 ? 'Tapi ada satu perkara…' : '…yang ramai terlepas.');
    doaPose(p, T0, 1 - smooth((T0 - 64.6) / .8), lerp(.2, -.12, smooth((T0 - 64.6) / .6))); P.brows(p, .22 * smooth((T0 - 64.7) / .4)); if (T0 > 64.7) p.parts.eyes.forEach(e => e.scale.y = 1.1);
    const hd = p.parts.head.getWorldPosition(V3(0, 0, 0)); K.dolly(cam, k, [hd.x + .5, hd.y + .3, hd.z - 1.6], [hd.x + .42, hd.y + .26, hd.z - 1.35], [hd.x, hd.y + .18, hd.z]); } };
} }));
// 14. "This doa is no replacement for effort." — he cooks at his night stall
S(st => ({ caption: 'Doa ni bukan pengganti usaha.', setup() {
  const scene = gerai(), cam = K.camera(42), p = pakDin(); scene.add(p); p.position.set(-.45, 0, -1.1); p.rotation.y = 0;
  const ap = box(.46, .6, .02, 0xf2f2ee, 0, .95, .17); p.add(ap);
  const sud = new T.Group(); scene.add(sud); const sh = cyl(.012, .012, .36, 0x8a5a32, 0, 0, 0, 12); sud.add(sh); sh.position.y = .18;
  const bl = K.mesh(new T.BoxGeometry(.1, .085, .008, 1, 1, 1), K.mat(0x9a9aa2, { metalness: .7, roughness: .35 }), 0, -.035, 0); sud.add(bl);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(p); p.parts.head.rotation.x = .38; const w = scene.wokG;
    w.position.y = 1.31 + Math.max(0, Math.sin(T0 * 7)) * .025; w.rotation.z = Math.sin(T0 * 7) * .04;
    scene.G.updateMatrixWorld(true); const gp = w.localToWorld(w.hb.clone().addScaledVector(w.hd, .26)), wp = w.getWorldPosition(V3(0, 0, 0));
    reach(p, 'armL', gp);
    const bp = wp.clone().add(V3(.04 + Math.sin(T0 * 6) * .07, -.12, -.02 + Math.cos(T0 * 6) * .05)), dv = V3(-.11, 1.32, -.7).sub(bp).normalize(), hp = bp.clone().addScaledVector(dv, .3);
    sud.position.copy(bp); sud.quaternion.setFromUnitVectors(V3(0, 1, 0), dv); reach(p, 'armR', hp);
    K.dolly(cam, k, [1.6, 1.55, 2.9], [1.2, 1.5, 2.4], [-.2, 1.25, -.5]); } };
} }));
// 15. "It asks for two things… halal provision, and a heart that depends on Allah alone." — counting the day's money, then looking up
S(st => ({ caption: 'Ia minta dua benda…', setup() {
  const scene = gerai(), cam = K.camera(40), p = pakDin(); scene.add(p); p.position.set(.3, 0, -1.12); p.rotation.y = .3;
  const ap = box(.46, .6, .02, 0xf2f2ee, 0, .95, .17); p.add(ap);
  const notes = []; for (let i = 0; i < 4; i++) { const nt = note50(); nt.scale.setScalar(.55); scene.add(nt); notes.push(nt); }
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setCap(T0 < 72.5 ? 'Ia minta dua benda…' : T0 < 74.0 ? 'rezeki yang halal,' : 'dan hati yang bergantung<br>pada Allah saja.');
    setT(chip('① REZEKI YANG HALAL', smooth((T0 - 72.6) / .4), 11) + chip('② HATI BERGANTUNG PADA ALLAH', smooth((T0 - 74.1) / .4), 17), 1 - smooth((t - 6.9) / .35));
    P.reset(p); const up = smooth((T0 - 74.3) / 1.0); p.parts.head.rotation.x = lerp(.45, -.5, up); P.brows(p, .3 * up);
    p.updateMatrixWorld(true); const f = fwd(p.rotation.y), sd = side(p.rotation.y), c0 = p.position.clone().add(V3(0, 1.22, 0)).addScaledVector(f, .4);
    const hl = c0.clone().addScaledVector(sd, -.1), hr = c0.clone().addScaledVector(sd, .12).add(V3(0, .02, 0)); reach(p, 'armL', hl); reach(p, 'armR', hr);
    notes.forEach((nt, i) => { nt.position.copy(hl).add(V3(0, .1, 0)).addScaledVector(f, .02 + i * .003).addScaledVector(sd, (i - 1.5) * .02); nt.rotation.set(0, p.rotation.y, (i - 1.5) * .22 + .3); });
    K.dolly(cam, k, [1.25, 1.7, 2.6], [1.1, 1.65, 2.15], [.3, 1.3, -1.1]); } };
} }));
// 16. "And today… is Friday." — the kampung surau in golden afternoon light
S(st => ({ caption: 'Dan hari ni…<br>hari Jumaat.', title: hookT('JUMAAT', 'SPECIAL JUMAAT', 14), setup() {
  const scene = surau(), cam = K.camera(46), p = pakDin(); scene.add(p);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setT(hookT('JUMAAT', 'SPECIAL JUMAAT', 14), smooth((T0 - 79.3) / .4) * (1 - smooth((t - 2.5) / .35)));
    p.position.set(2.2, 0, lerp(5.6, 4.6, k)); p.rotation.y = PI; P.reset(p); walkP(p, T0 * 6, .3);
    K.dolly(cam, k, [4.8, 1.5, 10.5], [4.2, 1.6, 9.5], [0, 2.0, -2]); } };
} }));
// 17. "There's an hour of acceptance today… many scholars say, at the end of Asar." — inside, sun shafts, clock at 6:50
S(st => ({ caption: 'Ada satu saat mustajab hari ini.', setup() {
  const scene = masjidIn(), cam = K.camera(42), p = pakDin(); scene.add(p); p.position.set(.4, 0, -1.4); p.rotation.y = PI;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setCap(T0 < 83.6 ? 'Ada satu saat mustajab hari ini.' : 'Ramai ulama kata…<br>di hujung waktu Asar.');
    scene.clk.set(6, 50 + t / 6); doaPose(p, T0, smooth((t - .3) / 1.0), .15);
    K.dolly(cam, k, [3.5, 1.75, 1.9], [3.1, 1.6, 1.3], [-.4, 1.1, -3.0]); } };
} }));
// 18. "Practise this doa, and intend to settle every last sen." — he crosses debts off his list
S(st => ({ caption: 'Amalkan doa ni, dan pasang niat<br>untuk langsaikan setiap sen.', setup() {
  const scene = rumah(), cam = K.camera(46), p = pakDin(); scene.add(p); p.position.set(...MANP); p.rotation.y = PI;
  scene.papers.forEach(m => m.visible = false); scene.fly.visible = false; scene.book.visible = true; scene.env.visible = true; scene.pen.visible = true; scene.calc.position.x = -.33;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(p); p.mode('sila'); p.position.y = p.baseY; p.parts.head.rotation.x = .6;
    const u = clamp((t - .4) / 4.2); scene.lt.draw(u);
    const row = Math.min(4, Math.floor(u * 5)), ku = clamp(u * 5 - row), bk = scene.book; bk.updateMatrixWorld(true);
    const lx = -.1 + (74 + 400 * ku) / 512 * .2 - .1 + .1, ly = .265 * (.5 - (190 + row * 80 - 14) / 680);
    const tip = bk.localToWorld(V3(-.1 + (74 + 400 * ku) / 512 * .2, ly, .002));
    const pen = scene.pen; pen.rotation.set(.5, 0, .25); const upv = V3(0, 1, 0).applyEuler(pen.rotation); pen.position.copy(tip).addScaledVector(upv, .078);
    reach(p, 'armR', tip.clone().addScaledVector(upv, .1)); restKnee(p, 'armL');
    K.dolly(cam, k, [-1.45, 1.95, -3.72], [-1.3, 1.85, -3.6], [-.1, .55, -2.0]); } };
} }));
// 19. "Write 'Amin' in the comments… share with a friend tested by debt." — dawn, the hill is gone; he walks into the sunrise
S(st => ({ caption: 'Tulis "Amin" di komen…', setup() {
  const scene = debtHill('dawn'), cam = K.camera(46), p = pakDin(); scene.add(p); scene.crumble(1); scene.glowOn(0, .6);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.crumble(1); scene.glowOn(0, .5); setCap(T0 < 94.1 ? 'Tulis "Amin" di komen…' : 'dan kongsi dengan kawan yang<br>sedang diuji dengan hutang.');
    setT(hookT('AMIN', 'YA RABBAL ‘ALAMIN', 16), smooth((t - .4) / .6) * (1 - smooth((t - 6.3) / .5)));
    p.position.set(.3, 0, lerp(-3.0, -5.2, k)); p.rotation.y = PI; P.reset(p); walkP(p, T0 * 6, .3);
    document.getElementById('c').style.filter = `brightness(${1 - .85 * smooth((t - 6.2) / .7)})`;
    K.dolly(cam, k, [1.2, 1.1, 1.8], [1.0, 1.2, 1.0], [0, 1.6, -12]); } };
} }));
