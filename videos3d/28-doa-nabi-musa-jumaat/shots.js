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
      // UVs from the rounded positions, so a texture fills the whole flat face (BoxGeometry face order px nx py ny pz nz)
      const uv = this.attributes.uv.array, per = p.length / 3 / 6, dim = [w, h, d];
      const F = [[2, 1, -1, -1], [2, 1, 1, -1], [0, 2, 1, 1], [0, 2, 1, -1], [0, 1, 1, -1], [0, 1, -1, -1]];
      for (let v = 0; v < p.length / 3; v++) { const [au, av, ud, vd] = F[Math.floor(v / per)];
        uv[v * 2] = .5 + ud * p[v * 3 + au] / dim[au]; uv[v * 2 + 1] = .5 - vd * p[v * 3 + av] / dim[av]; }
      this.parameters = { width: w, height: h, depth: d };
    }
  }
  T.BoxGeometry = class extends OBox {
    constructor(w = 1, h = 1, d = 1, ws, hs, ds) {
      const m = Math.min(w, h, d);
      if (ws > 1 || hs > 1 || ds > 1 || m < .0015 || Math.max(w, h, d) > 60) { super(w, h, d, ws, hs, ds); return; }
      return new RBox(w, h, d, m < .02 ? m * .45 : Math.min(m * .2, .07));      // thin plates get fully rounded edges too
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

// =====================================================================================
// PONTENG MALAM TU — Episod 1. Four friends sneak out of the asrama at 1 a.m. for the mamak;
// at 3 a.m. they climb back in and find themselves asleep in their own beds. Faris is gone.
// Every character is a new design: different hair, skin, build and clothes.
// =====================================================================================
const fwd = ry => V3(Math.sin(ry), 0, Math.cos(ry)), side = ry => V3(Math.cos(ry), 0, -Math.sin(ry));
const addC = (par, c) => { par.add(c); return c; };
const hookT = (big, small, top = 15, col = '#ffd77a') => `<div style="position:absolute;top:${top}%;left:0;right:0"><div style="font-size:1.12em;letter-spacing:.05em;color:${col}">${big}</div>${small ? `<div style="font-size:.46em;color:#f6f0e2;margin-top:.55em;letter-spacing:.22em">${small}</div>` : ''}</div>`;
const chip = (txt, o, y, col = '#ff5a4a') => `<div style="position:absolute;top:${y}%;left:0;right:0;opacity:${o};transform:translateY(${(1 - o) * 14}px)"><span style="display:inline-block;font-size:.5em;letter-spacing:.12em;padding:.5em 1.1em;border-radius:.6em;background:rgba(10,12,22,.8);border:2px solid ${col};color:#fff">${txt}</span></div>`;
const nameTag = (txt, o, x, y) => `<div style="position:absolute;top:${y}%;left:${x}%;opacity:${o};transform:translate(-50%,${(1 - o) * 12}px)"><span style="display:inline-block;font-size:.48em;letter-spacing:.16em;padding:.4em .9em;border-radius:.5em;background:rgba(10,12,22,.78);border:2px solid #f2c66a;color:#fff">${txt}</span></div>`;
const setCap = h => { document.getElementById('cap').innerHTML = h; };
const setT = (h, o) => { const el = document.getElementById('title'); el.innerHTML = h; el.style.opacity = o; };
const softTex = (rgba = '255,214,140') => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${rgba},1)`); gr.addColorStop(.35, `rgba(${rgba},.35)`); gr.addColorStop(1, `rgba(${rgba},0)`); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); };
const glowSprite = (s, col = '255,214,140', op = .8) => { const m = new T.Sprite(new T.SpriteMaterial({ map: softTex(col), transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, fog: false })); m.scale.setScalar(s); return m; };
const canvasTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t; };

// ---------------- the four friends ----------------
function checkTex(a, b, line) { return canvasTex(128, 128, (g) => { g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.fillStyle = b; for (let i = 0; i < 128; i += 32) { g.fillRect(i, 0, 16, 128); g.fillRect(0, i, 128, 16); } g.fillStyle = line; for (let i = 8; i < 128; i += 32) { g.fillRect(i, 0, 2, 128); g.fillRect(0, i, 128, 2); } }, [2, 3]); }
/** a boy: skin, hair style, top, bottoms, footwear, optional glasses; s = [x, y, z] body scale */
function boy({ skin, hair = 0x15110e, top, bottom, shoes, style = 'short', sleeve = 'long', shorts = false, glasses = false, s = [1, 1, 1] }) {
  const p = browsOn(K.person({ shirt: top, pants: typeof bottom === 'number' ? bottom : 0x334466, skin, hair })), q = p.parts, h = q.head;
  const SK = K.mat(skin, { flatShading: false }), HM = K.mat(hair, { roughness: .9 });
  if (typeof bottom !== 'number') { const pm = new T.MeshStandardMaterial({ map: bottom, roughness: .9 }); [q.legL, q.legR].forEach(l => [0, 2, 3].forEach(i => l.children[i].material = pm)); }
  if (sleeve === 'short' || sleeve === 'none') [q.armL, q.armR].forEach(a => { a.children[2].material = SK; a.children[3].material = SK; if (sleeve === 'none') { a.children[0].material = SK; } });
  if (shorts) [q.legL, q.legR].forEach(l => { l.children[2].material = SK; l.children[3].material = SK; });
  [q.legL, q.legR].forEach(l => { l.children[1].material = K.mat(shoes, { roughness: .6 }); });
  const hr = h.children[2], bk = h.children[1];
  if (style === 'quiff') {        // short sides, swept-up front
    const f = K.mesh(new T.SphereGeometry(.16, 40, 24), HM, .02, .5, .1); f.scale.set(1.35, .55, 1.05); f.rotation.set(-.35, 0, -.12); h.add(f);
    const f2 = K.mesh(new T.SphereGeometry(.12, 32, 20), HM, -.08, .49, .14); f2.scale.set(1.1, .5, .9); f2.rotation.set(-.4, 0, .2); h.add(f2);
  } else if (style === 'buzz') {  // nearly shaved: a thin dark shadow on the skull
    hr.material = K.mat(new T.Color(hair).lerp(new T.Color(skin), .35).getHex(), { roughness: 1 }); hr.scale.set(.985, 1.1, .985); bk.scale.set(.97, 1.0, .97); bk.material = hr.material;
  } else if (style === 'mop') {   // thick messy mop with a fringe
    hr.scale.set(1.08, 1.16, 1.08); bk.scale.set(1.08, 1.12, 1.08);
    for (let i = 0; i < 5; i++) { const t = K.mesh(new T.SphereGeometry(.07, 24, 16), HM, -.16 + i * .08, .385 - Math.abs(i - 2) * .012, .2 - Math.abs(i - 2) * .025); t.scale.set(1, .7, .75); h.add(t); }
    for (const sx of [-1, 1]) { const sb = K.mesh(new T.SphereGeometry(.07, 24, 16), HM, sx * .225, .33, .02); sb.scale.set(.6, 1.1, 1.1); h.add(sb); }
  } else if (style === 'cap') {   // black cap worn backwards
    hr.scale.set(.9, 1, .9); hr.position.y = .25;
    const cm = K.mat(0x1c1c22, { roughness: .7 }), dome = K.mesh(new T.SphereGeometry(.266, 48, 24, 0, 2 * PI, 0, PI * .5), cm, 0, .33, -.01); dome.scale.set(1, .8, 1.02); h.add(dome);
    addC(h, K.mesh(new T.TorusGeometry(.262, .014, 10, 64), cm, 0, .335, -.01)).rotation.x = PI / 2;
    const brim = K.mesh(new T.CylinderGeometry(.2, .2, .018, 40, 1, false, PI * .7, PI * .6), cm, 0, .33, -.08); brim.scale.set(1, 1, 1.25); h.add(brim);
    h.add(K.mesh(new T.SphereGeometry(.022, 16, 12), cm, 0, .545, -.01));
    const logo = K.mesh(new T.BoxGeometry(.08, .03, .01), K.mat(0xd8d8d8), 0, .38, -.255); logo.rotation.x = .3; h.add(logo);
  }
  if (glasses) {
    const gm = K.mat(0x111114, { roughness: .4 });
    for (const sx of [-1, 1]) { const r = K.mesh(new T.TorusGeometry(.046, .008, 10, 32), gm, sx * .085, .25, .246); h.add(r);
      const lens = new T.Mesh(new T.CircleGeometry(.044, 32), new T.MeshStandardMaterial({ color: 0xaac4e0, transparent: true, opacity: .16, roughness: .05, metalness: .3 })); lens.position.set(sx * .085, .25, .247); h.add(lens);
      h.add(K.mesh(new T.BoxGeometry(.012, .01, .042), gm, sx * .133, .255, .228));
      const ag = new T.Group(); ag.position.set(0, .258, 0); ag.rotation.y = .2; ag.scale.x = sx; h.add(ag);
      const arc = K.mesh(new T.TorusGeometry(.252, .005, 8, 40, 1.22), gm); arc.rotation.x = PI / 2; ag.add(arc); }
    h.add(K.mesh(new T.BoxGeometry(.05, .007, .007), gm, 0, .262, .25));
  }
  p.scale.set(...s); p.armOut = () => .07;
  return p;
}
/** Aku: medium skin, swept quiff, charcoal hoodie, black trackpants with a white stripe, blue selipar */
function akuBoy() {
  const p = boy({ skin: 0xc98d64, top: 0x3a3f4a, bottom: 0x1c1d22, shoes: 0x2f5fb0, style: 'quiff' });
  const hm = K.mat(0x3a3f4a, { roughness: .95 });
  const hood = K.mesh(new T.TorusGeometry(.17, .06, 16, 40), hm, 0, 1.43, -.1); hood.rotation.x = PI / 2 + .35; hood.scale.set(1.15, 1, 1); p.add(hood);
  p.add(box(.34, .13, .02, 0x33373f, 0, .98, .158)); for (const sx of [-1, 1]) p.add(cyl(.006, .006, .16, 0xe8e8e8, sx * .055, 1.32, .158, 8));
  for (const l of [p.parts.legL, p.parts.legR]) l.add(box(.012, .7, .03, 0xf0f0f0, l === p.parts.legL ? -.098 : .098, -.42, 0));
  return p;
}
/** Hakim: dark skin, buzz cut, glasses, blue football jersey (white side panels, number 10), black shorts, white sneakers; a bit shorter */
function hakimBoy() {
  const p = boy({ skin: 0x7a4a2e, top: 0x1f5fc0, bottom: 0x18181c, shoes: 0xf2f2f2, style: 'buzz', sleeve: 'short', shorts: true, glasses: true, s: [1, .96, 1] });
  for (const sx of [-1, 1]) p.add(box(.012, .56, .2, 0xf2f2f2, sx * .262, 1.12, 0));
  const n = K.sign('10', .2, .2, { bg: 'rgba(0,0,0,0)', color: '#ffffff', font: '900 150px Inter, Arial' }); n.material.transparent = true; n.position.set(0, 1.2, -.152); n.rotation.y = PI; p.add(n);
  const c = K.mesh(new T.TorusGeometry(.105, .016, 10, 32, PI), K.mat(0xf2f2f2), 0, 1.43, .02); c.rotation.x = PI / 2; c.rotation.z = PI; p.add(c);
  return p;
}
/** Zul: fair skin, thick mop with fringe, chubby, mustard tee, blue checked pyjama trousers, red selipar */
function zulBoy() {
  return boy({ skin: 0xeac0a0, hair: 0x2a1a10, top: 0xd8a02a, bottom: checkTex('#2a4a8a', '#c8d4ea', '#f2f2f2'), shoes: 0xc0302a, style: 'mop', sleeve: 'short', s: [1.1, 1, 1.1] });
}
/** Faris: tan skin, black cap worn backwards, white tee with red raglan sleeves, blue jeans, black sneakers; tall and lean */
function farisBoy() {
  const p = boy({ skin: 0xb07a52, top: 0xf2f2ee, bottom: 0x3a5a8a, shoes: 0x1a1a1e, style: 'cap', sleeve: 'short', s: [.95, 1.06, .95] });
  const rm = K.mat(0xc0302a, { roughness: .8 }); [p.parts.armL, p.parts.armR].forEach(a => { a.children[0].material = rm; a.userData.sh && (a.userData.sh.material = rm); });
  p.add(box(.3, .025, .02, 0xc0302a, 0, 1.38, .155));
  return p;
}
const GENG = { aku: akuBoy, hakim: hakimBoy, zul: zulBoy, faris: farisBoy };
const eyesShut = (p, k = .14) => p.parts.eyes.forEach(e => e.scale.y = k);
/** the mamak: dark skin, bald crown with a grey fringe, thick moustache, big belly, white singlet, checked towel on the shoulder, dark trousers */
function mamakMan() {
  const p = browsOn(K.person({ shirt: 0xf4f2ea, pants: 0x2e2e36, skin: 0x6a3e26, hair: 0xbdbdbd })), q = p.parts, h = q.head, SK = K.mat(0x6a3e26, { flatShading: false });
  h.children[2].scale.set(.9, .95, .9); h.children[2].position.y = .24;                    // crown: bald
  h.children[1].position.set(0, .19, -.05); h.children[1].scale.set(1.04, .82, 1.0);       // grey horseshoe fringe at the back and sides
  const ms = K.mesh(new T.CapsuleGeometry(.022, .12, 8, 20), K.mat(0x2a2624, { roughness: .9 }), 0, .158, .23); ms.rotation.z = PI / 2; ms.scale.z = .7; h.add(ms);
  for (const sx of [-1, 1]) { const tip = K.mesh(new T.SphereGeometry(.02, 16, 12), K.mat(0x2a2624), sx * .078, .145, .22); h.add(tip); }
  [q.armL, q.armR].forEach(a => { a.children[0].material = SK; a.children[2].material = SK; a.children[3].material = SK; a.userData.sh.material = SK; });
  q.armL.position.x = -.37; q.armR.position.x = .37;
  const belly = K.mesh(new T.SphereGeometry(.3, 48, 32), K.mat(0xf4f2ea, { roughness: .9 }), 0, 1.0, .05); belly.scale.set(.95, .85, .72); p.add(belly);
  for (const sx of [-1, 1]) p.add(box(.06, .02, .32, 0xf4f2ea, sx * .14, 1.43, 0));            // singlet straps over the shoulders
  const tw = new T.MeshStandardMaterial({ map: checkTex('#b02a2a', '#f2efe6', '#2a2a2a'), roughness: .95 });
  [[0, 1.29, .2, .02, .3], [0, 1.27, -.165, .02, .34], [0, 1.445, .02, .38, .02]].forEach(([x, y, z, d, hh], i) => { const t = K.mesh(new T.BoxGeometry(.14, i < 2 ? hh : .02, i < 2 ? .02 : .34), tw, -.2, y, z); p.add(t); });
  p.armOut = () => .1; return p;
}

// ---------------- phone torch held in the right hand ----------------
function phoneTorch(scene, I = 45) {
  const ph = new T.Group(); scene.add(ph); ph.add(box(.075, .15, .012, 0x15151a, 0, 0, 0));
  const lens = K.mesh(new T.CircleGeometry(.009, 20), K.glow(0xffffff, 6), .022, .055, .007); ph.add(lens);
  const sp = new T.SpotLight(0xf2f5ff, I * .22, 11, .42, .55, 1.6); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); scene.add(sp, sp.target);
  const beam = new T.Mesh(new T.ConeGeometry(.9, 3.6, 32, 1, true), new T.MeshBasicMaterial({ color: 0xeef2ff, transparent: true, opacity: .045, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }));
  beam.geometry.translate(0, -1.8, 0); beam.geometry.rotateX(-PI / 2); scene.add(beam);
  const f = (p, at, on = 1, loc = V3(.1, 1.22, .42)) => { p.updateMatrixWorld(true); const w = p.localToWorld(loc.clone()); reach(p, 'armR', w);
    ph.position.copy(w).add(V3(0, .04, 0)); ph.lookAt(at); sp.position.copy(ph.position); sp.target.position.copy(at); sp.intensity = I * .22 * on;
    beam.position.copy(ph.position); beam.lookAt(at); beam.visible = on > .05; beam.material.opacity = .045 * on; lens.material.emissiveIntensity = 6 * on; };
  f.ph = ph; f.sp = sp; return f;
}

// ---------------- the asrama at night: block, back wall, road ----------------
const WALLZ = -1.5, BLOCKZ = -4, ROOMWIN = 1.5;
function asramaExt() {
  const scene = K.outdoor({ mood: 'night', grass: 0x1f2a1c, fog: 0x0c1224, fogNear: 10, fogFar: 48 }); nightSky(scene);
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = .55; });
  const r = rng(13), blk = new T.Group(); blk.position.set(0, 0, BLOCKZ - 3); scene.add(blk);
  blk.add(box(16, 6.6, 6, 0xd8d2c0, 0, 3.3, 0, { roughness: .95 })); blk.add(box(16, .2, 6.2, 0xb8b0a0, 0, 3.3, 0)); blk.add(box(16.6, .25, 6.8, 0x8a3a2a, 0, 6.65, 0));
  const roof = box(16.6, .1, 3.8, 0x9a4632, 0, 7.4, 1.6); roof.rotation.x = .42; blk.add(roof); const roof2 = box(16.6, .1, 3.8, 0x9a4632, 0, 7.4, -1.6); roof2.rotation.x = -.42; blk.add(roof2);
  blk.add(box(16, 1.0, .05, 0x7aa08a, 0, .5, 3.03));                                    // dado paint
  const sg = K.sign('ASRAMA PUTERA  ·  BLOK C', 4.6, .5, { bg: '#1f4a3a', color: '#f2e6c8', font: '800 60px Inter, Arial' }); sg.position.set(-4, 5.9, 3.04); blk.add(sg);
  const wins = []; const glassOff = K.mat(0x14203a, { emissive: 0x0a1428, emissiveIntensity: .6, roughness: .2 });
  for (const fl of [0, 1]) for (let i = 0; i < 7; i++) { const x = -6.75 + i * 2.25, y = fl ? 4.7 : 1.6, lit = (fl === 1 && (i === 1 || i === 5)) || (fl === 0 && i === 2 && false);
    const gl = box(1.1, 1.15, .04, 0x14203a, x, y, 3.02); gl.material = lit ? K.mat(0xffe0a0, { emissive: 0xffd48a, emissiveIntensity: 1.2 }) : glassOff.clone(); blk.add(gl); wins.push(gl);
    blk.add(box(1.3, .1, .14, 0xe8e2d0, x, y - .62, 3.06)); blk.add(box(1.3, .08, .1, 0xe8e2d0, x, y + .62, 3.05)); for (const sx of [-1, 1]) blk.add(box(.08, 1.3, .1, 0xe8e2d0, x + sx * .61, y, 3.05));
    for (let k = 1; k < 4; k++) blk.add(box(1.14, .012, .02, 0x9aa0a8, x, y - .58 + k * .29, 3.06));
    if (r() > .55) blk.add(box(.22, .5, .015, [0xc0302a, 0x2f8f5f, 0xe8c040, 0x3a6ab0][Math.floor(r() * 4)], x - .3 + r() * .5, y - .2, 3.09)); }   // towels on the grilles
  const ours = wins[Math.round((ROOMWIN + 6.75) / 2.25)];
  blk.add(box(1.0, 2.1, .06, 0x5a4a3a, -.6, 1.05, 3.03)); blk.add(box(.28, .12, .16, 0xf2f0e6, -.6, 2.55, 3.1, { emissive: 0xffe6b8, emissiveIntensity: 1.5 }));
  const dl = new T.PointLight(0xffd8a8, 7, 7.5, 1.5); dl.position.set(-.6, 2.4, BLOCKZ + .5); scene.add(dl); const dg = glowSprite(1.0, '255,220,170', .6); dg.position.set(-.6, 2.55, BLOCKZ + .2); scene.add(dg);
  for (let i = 0; i < 3; i++) blk.add(cyl(.05, .05, 6.6, 0x8a8a86, -7.6 + i * 7.6, 3.3, 3.06, 12));     // drainpipes
  // our room's window light (switch with scene.roomLight(k))
  const rl = new T.PointLight(0xdfe8ff, 0, 6, 1.5); rl.position.set(ROOMWIN, 1.6, BLOCKZ + .6); scene.add(rl);
  const rg = glowSprite(2.2, '220,232,255', 0); rg.position.set(ROOMWIN, 1.6, BLOCKZ + .1); scene.add(rg);
  // back wall: plastered brick, coping, spikes; a mango tree inside leans over it
  const W = new T.Group(); W.position.z = WALLZ; scene.add(W);
  W.add(box(22, 2.0, .2, 0xbdb6a6, 0, 1.0, 0, { roughness: 1 })); W.add(box(22.2, .08, .3, 0xa49c8c, 0, 2.04, 0));
  for (let x = -10.5; x <= 10.5; x += 2.5) W.add(box(.34, 2.2, .34, 0xa8a090, x, 1.1, 0));
  for (let x = -10.8; x <= 10.8; x += .3) W.add(K.mesh(new T.ConeGeometry(.02, .12, 8), K.mat(0x3a3a3e, { metalness: .5 }), x, 2.14, 0));
  W.add(box(22, .25, .21, 0x6a7a5a, 0, .12, 0, { roughness: 1 }));                             // mossy foot
  const gr = K.sign('SKL 2009', .9, .35, { bg: 'rgba(0,0,0,0)', color: '#2a5a9a', font: '900 70px Inter, Arial' }); gr.material.transparent = true; gr.position.set(-3.2, 1.1, .102); W.add(gr);
  // the road outside, verge, street lamps
  scene.add(box(60, .04, 3.2, 0x2a2a30, 0, .02, 3.2, { roughness: .9 })); for (let x = -28; x < 28; x += 3) scene.add(box(1.4, .005, .1, 0xd8d8c8, x, .045, 3.2));
  scene.add(box(60, .05, .5, 0x8a8478, 0, .025, 1.35));
  const lampL = []; for (const x of [-6, 6]) { const l = lamp(x, 5.1); l.rotation.y = PI; scene.add(l); const pl = new T.PointLight(0xffb868, 14, 11, 1.5); pl.position.set(x - .9, 3.9, 5.1); scene.add(pl); const gs = glowSprite(1.4, '255,190,110', .7); gs.position.set(x - .9, 4.0, 5.1); scene.add(gs); lampL.push(pl); }
  for (const [x, z, s, sd] of [[-8.5, -2.6, 1.5, 1], [8, -2.4, 1.3, 2], [-3.5, -2.8, 1.1, 3], [10, 6.5, 1.6, 4], [-11, 7, 1.4, 5], [3.5, 7.4, 1.2, 6]]) scene.add(K.tree(x, z, s, 400 + sd));
  for (let i = 0; i < 9; i++) scene.add(bush(-12 + i * 3 + r(), 1.2 + r() * .2, .9 + r() * .4, r, 0x2f4a2a));
  grassField(scene, r, 500, () => { const x = -14 + r() * 28, z = -3.8 + r() * 12; return (z > -1.75 && z < 1.65) || (z > 1.55 && z < 4.85) ? null : [x, z]; }, 0x2a3a24);
  fireflies(scene, r, 10, [-8, 8, .6, 2.2, -3.6, -1.9]);
  const moths = []; for (const l of lampL) for (let i = 0; i < 4; i++) { const m = K.mesh(new T.SphereGeometry(.015, 8, 6), K.glow(0xffe0b0, 2)); m.o = [l.position.x, i * 1.7]; scene.add(m); moths.push(m); }
  addLife(scene, t => moths.forEach(m => m.position.set(m.o[0] + Math.sin(t * 3 + m.o[1]) * .35, 3.8 + Math.sin(t * 4.3 + m.o[1]) * .25, 5.1 + Math.cos(t * 2.7 + m.o[1]) * .35)));
  scene.roomLight = k => { ours.material.color.set(k > 0 ? 0xeaf0ff : 0x14203a); ours.material.emissive.set(k > 0 ? 0xdfe8ff : 0x0a1428); ours.material.emissiveIntensity = .6 + 1.4 * k; rl.intensity = 9 * k; rg.material.opacity = .6 * k; };
  scene.roomLight(0);
  return scene;
}
/** kampung road at night: asphalt along z, lamps every 14 m, houses with lit windows, poles + wires, the mamak glow far ahead (-z) */
function jalan() {
  const scene = K.outdoor({ mood: 'night', grass: 0x1c2618, fog: 0x0c1224, fogNear: 8, fogFar: 46 }); nightSky(scene);
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = .5; });
  const r = rng(21);
  scene.add(box(4.2, .04, 120, 0x26262c, 0, .02, -40, { roughness: .9 })); for (let z = 15; z > -100; z -= 3.2) scene.add(box(.1, .005, 1.5, 0xd8d8c8, 0, .045, z));
  for (const sx of [-1, 1]) scene.add(box(.06, .006, 120, 0xd8d0b0, sx * 1.95, .045, -40));
  const lamps = []; for (let z = 8, i = 0; z > -70; z -= 14, i++) { const sx = i % 2 ? 1 : -1, l = lamp(sx * 2.6, z); l.rotation.y = sx > 0 ? PI : 0; scene.add(l);
    const pl = new T.PointLight(0xffb060, 16, 12, 1.5); pl.position.set(sx * 1.7, 3.9, z); scene.add(pl); const gs = glowSprite(1.5, '255,185,100', .75); gs.position.set(sx * 1.7, 4.0, z); scene.add(gs); lamps.push([pl, gs]); }
  for (let z = 10; z > -80; z -= 9) for (const sx of [-1, 1]) { if (r() < .35) continue; const x = sx * (4.5 + r() * 4); scene.add(r() < .6 ? K.tree(x, z + r() * 3, 1.1 + r() * .6, 500 + Math.floor(z * 3) + sx) : bush(x, z, 1 + r() * .5, r, 0x24401f)); }
  for (let i = 0; i < 7; i++) { const sx = i % 2 ? 1 : -1, z = -8 - i * 11 - r() * 4, hx = sx * (9 + r() * 3), H = new T.Group(); H.position.set(hx, 0, z); scene.add(H);
    H.add(box(4, .8, 3.4, 0x5a4a3a, 0, .4, 0)); H.add(box(3.8, 2.2, 3.2, [0xd8c8a8, 0xc8d8c0, 0xe0c8b0][i % 3], 0, 1.9, 0)); const rf = K.mesh(new T.ConeGeometry(3.2, 1.4, 4), K.mat(0x6a3a2a), 0, 3.7, 0); rf.rotation.y = PI / 4; rf.scale.z = .85; H.add(rf);
    if (r() < .7) H.add(box(.8, .7, .05, 0xffd890, -sx * .6, 2.0, -sx * 1.62, { emissive: 0xffc870, emissiveIntensity: 1.1 })); }
  for (let z = 6; z > -80; z -= 18) { const pole = cyl(.08, .1, 7, 0x5a4a3a, 3.4, 3.5, z, 10); scene.add(pole); scene.add(box(1.2, .07, .07, 0x4a3a2a, 3.4, 6.6, z)); }
  const wire = new T.Mesh(new T.CylinderGeometry(.008, .008, 90, 6), K.mat(0x111111)); wire.rotation.x = PI / 2; wire.position.set(3.0, 6.4, -36); scene.add(wire); const w2 = wire.clone(); w2.position.x = 3.8; scene.add(w2);
  const sgn = new T.Group(); sgn.position.set(-2.4, 0, -4); scene.add(sgn); sgn.add(cyl(.04, .04, 2.2, 0x8a8a8a, 0, 1.1, 0, 10)); const sp = K.sign('PERLAHAN · KAWASAN SEKOLAH', 1.4, .5, { bg: '#e8c020', color: '#1c1c22', font: '900 44px Inter, Arial' }); sp.position.set(0, 2.0, .03); sgn.add(sp); sgn.rotation.y = .5;
  const far = glowSprite(6, '255,236,190', .55); far.position.set(1.5, 2.0, -62); scene.add(far); scene.add(box(5, 3, .2, 0xfff0d0, 2.5, 1.6, -64, { emissive: 0xffe8c0, emissiveIntensity: 1.4 }));
  grassField(scene, r, 520, () => { const x = (r() < .5 ? -1 : 1) * (2.25 + r() * 7), z = 12 - r() * 70; return [x, z]; }, 0x263620);
  fireflies(scene, r, 14, [-7, 7, .5, 2, -30, 6]);
  scene.lamps = lamps; return scene;
}
// ---------------- the mamak stall ----------------
const MTB = [0, 0, 0];   // their table
function kedaiMamak({ late = false } = {}) {
  const scene = K.outdoor({ mood: 'night', grass: 0x1c2618, fog: 0x0c1224, fogNear: 9, fogFar: 40 }); nightSky(scene);
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = .45; });
  const r = rng(31);
  scene.add(box(9, .1, 7.5, 0x8a867e, 0, .05, -1.2, { roughness: .95 }));                       // concrete floor
  scene.add(box(30, .04, 4, 0x26262c, 0, .02, 4.6, { roughness: .9 }));
  // shophouse front
  const S = new T.Group(); S.position.set(0, 0, -4.4); scene.add(S);
  S.add(box(9, 3.6, .25, 0xe8e0c8, 0, 1.8, 0)); S.add(box(9, 1.4, .3, 0xe8e0c8, 0, 4.1, 0));
  S.add(box(6.4, 2.6, .05, 0xfff4dc, 0, 1.4, .14, { emissive: 0xffeac8, emissiveIntensity: .5 }));
  const sg = K.sign('RESTORAN SELERA MAMAK  ·  24 JAM', 7.6, .8, { bg: '#1f6a3a', color: '#ffe680', font: '900 64px Inter, Arial' }); sg.position.set(0, 4.15, .16); S.add(sg);
  const menu = K.sign('', 1.6, 1.0, { bg: '#1c1c22' }); menu.material = new T.MeshBasicMaterial({ map: canvasTex(320, 200, (g) => { g.fillStyle = '#1c1c22'; g.fillRect(0, 0, 320, 200); g.fillStyle = '#ffd24a'; g.font = '900 26px Inter, Arial'; g.fillText('MENU', 128, 32);
    g.fillStyle = '#ffffff'; g.font = '700 20px Inter, Arial'; [['ROTI CANAI', '1.50'], ['NASI LEMAK', '3.50'], ['MAGGI GORENG', '6.00'], ['TEH TARIK', '2.20'], ['MILO AIS', '3.00']].forEach(([a, b], i) => { g.fillText(a, 22, 66 + i * 28); g.fillText(b, 240, 66 + i * 28); }); }) }); menu.position.set(-2.4, 2.4, .17); S.add(menu);
  // tea counter with urns, roti canai station, drinks fridge, TV
  const C = new T.Group(); C.position.set(1.6, 0, -3.6); scene.add(C);
  C.add(box(2.6, 1.0, .7, 0xc8c8cc, 0, .5, 0, { metalness: .5, roughness: .35 })); C.add(box(2.64, .04, .74, 0xe8e8ec, 0, 1.02, 0, { metalness: .6, roughness: .25 }));
  for (const x of [-.8, -.35]) { C.add(cyl(.16, .16, .45, 0xd8d8dc, x, 1.26, -.1, 32, { metalness: .8, roughness: .2 })); C.add(cyl(.02, .02, .08, 0x9a9a9a, x + .12, 1.15, .06, 10)); }
  for (let i = 0; i < 8; i++) C.add(cyl(.035, .03, .1, 0xe8e8e8, .2 + (i % 4) * .1, 1.09, -.15 + Math.floor(i / 4) * .12, 16, { transparent: true, opacity: .7 }));
  const R = new T.Group(); R.position.set(-1.8, 0, -3.6); scene.add(R);
  R.add(box(1.8, .95, .7, 0x9a9aa0, 0, .475, 0, { metalness: .5, roughness: .35 })); R.add(box(1.8, .05, .74, 0x4a4a4e, 0, .97, 0, { metalness: .7, roughness: .3 }));
  R.add(box(1.1, .55, .5, 0xdff2ff, .2, 1.28, 0, { transparent: true, opacity: .35, roughness: .05 })); for (let i = 0; i < 6; i++) R.add(cyl(.12, .12, .02, 0xd8a85a, -.1 + (i % 3) * .2, 1.03 + Math.floor(i / 3) * .2, 0, 24));
  const fr = new T.Group(); fr.position.set(3.6, 0, -3.7); scene.add(fr); fr.add(box(.8, 1.9, .6, 0xc02a2a, 0, .95, 0)); fr.add(box(.66, 1.5, .02, 0xdff4ff, 0, 1.1, .31, { emissive: 0xcfeaff, emissiveIntensity: .8 }));
  for (let i = 0; i < 12; i++) fr.add(cyl(.03, .03, .16, [0xe8c020, 0x2a8a3a, 0xc02a2a][i % 3], -.22 + (i % 4) * .15, .6 + Math.floor(i / 4) * .45, .2, 12));
  const tv = new T.Group(); tv.position.set(-3.3, 2.5, -4.2); scene.add(tv); tv.add(box(1.1, .66, .06, 0x111111, 0, 0, 0)); tv.add(new T.Mesh(new T.PlaneGeometry(1.0, .58), new T.MeshBasicMaterial({ map: canvasTex(256, 148, (g) => { g.fillStyle = '#2f8a3a'; g.fillRect(0, 0, 256, 148); g.strokeStyle = '#e8f8e8'; g.lineWidth = 3; g.strokeRect(10, 10, 236, 128); g.beginPath(); g.moveTo(128, 10); g.lineTo(128, 138); g.stroke(); g.beginPath(); g.arc(128, 74, 22, 0, 2 * PI); g.stroke(); for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#e83a3a' : '#3a6ae8'; g.beginPath(); g.arc(30 + (i * 37) % 200, 30 + (i * 53) % 90, 4, 0, 2 * PI); g.fill(); } }) })));
  tv.children[1].position.z = .032; tv.rotation.x = .15;
  // canopy over the tables, tube lights, fans
  for (const [x, z] of [[-4.2, 2.2], [4.2, 2.2]]) scene.add(cyl(.05, .05, 3.0, 0xb8b8bc, x, 1.5, z, 12));
  const can = box(9.2, .08, 6.8, 0x2f6a4a, 0, 3.05, -1.0); scene.add(can); const can2 = box(9.2, .02, 6.8, 0xe8e8e0, 0, 3.0, -1.0); scene.add(can2);
  const tubes = []; for (const [x, z] of [[-2.4, -1.4], [0, -1.4], [2.4, -1.4], [-1.2, 1.0], [1.2, 1.0]]) { const tb = box(1.2, .05, .06, 0xffffff, x, 2.93, z, { emissive: 0xf4fbff, emissiveIntensity: 2.2 }); scene.add(tb); const pl = new T.PointLight(0xeef6ff, 5.5, 6, 1.6); pl.position.set(x, 2.7, z); scene.add(pl); tubes.push([tb, pl]); }
  const fans = []; for (const [x, z] of [[-1.2, -.2], [1.6, -.4]]) { const f = new T.Group(); f.position.set(x, 2.75, z); scene.add(f); f.add(cyl(.015, .015, .25, 0x8a8a8a, 0, .12, 0, 8)); f.add(cyl(.08, .08, .06, 0xd8d8d8, 0, 0, 0, 20)); for (let i = 0; i < 3; i++) { const bl = box(.5, .012, .1, 0xd8d8d8, .3, 0, 0); const pv = new T.Group(); pv.rotation.y = i * 2 * PI / 3; pv.add(bl); f.add(pv); } fans.push(f); }
  // tables + stools (theirs at MTB, five glasses later); others empty
  const tables = []; const tableAt = (x, z, ry, w = .72) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    g.add(box(w, .03, w, 0xd8d8dc, 0, .74, 0, { metalness: .6, roughness: .3 })); g.add(box(w - .02, .07, w - .02, 0xb8b8bc, 0, .69, 0, { metalness: .5, roughness: .4 }));
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(cyl(.016, .016, .7, 0xa8a8ac, sx * (w / 2 - .04), .35, sz * (w / 2 - .04), 10, { metalness: .6 })); tables.push(g); return g; };
  const stool = (x, z, col) => { const g = new T.Group(); g.position.set(x, 0, z); scene.add(g); g.add(cyl(.17, .15, .03, col, 0, .44, 0, 32, { roughness: .5 })); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, lg = cyl(.014, .018, .44, col, Math.cos(a) * .12, .22, Math.sin(a) * .12, 10); lg.rotation.set(Math.sin(a) * .12, 0, -Math.cos(a) * .12); g.add(lg); } addC(g, K.mesh(new T.TorusGeometry(.12, .008, 8, 24), K.mat(col), 0, .15, 0)).rotation.x = PI / 2; return g; };
  tableAt(...[MTB[0], MTB[2]], 0, .96);
  const stoolCols = [0x2a5ab0, 0xc0302a, 0x2a5ab0, 0xc0302a];
  const seats = { aku: [0, .68, PI], hakim: [-.68, 0, PI / 2], zul: [.72, 0, -PI / 2], faris: [0, -.68, 0] };
  Object.values(seats).forEach(([x, z], i) => stool(x, z, stoolCols[i]));
  const fifth = stool(.5, 1.25, 0xe8c020);
  for (const [x, z, ry] of [[-2.6, -1.8, .2], [2.5, -1.5, -.1], [-2.7, 1.4, .1], [2.8, 1.6, .3]]) { tableAt(x, z, ry); for (const [dx, dz] of [[0, .55], [0, -.55], [.55, 0]]) stool(x + dx, z + dz, stoolCols[(Math.abs(Math.round(x * 3 + dz * 5))) % 4]); }
  // napkin box, sauce bottles on every table
  tables.forEach((t, i) => { t.add(box(.12, .07, .08, 0xf2f2f2, .2, .79, -.2)); t.add(cyl(.025, .025, .14, 0xc02a2a, -.22, .82, -.2, 12)); if (i) t.add(cyl(.025, .025, .14, 0xe8a020, -.16, .82, -.24, 12)); });
  // motorbikes parked by the road, a cat
  const mb = motor(0x2a4a9a); mb.position.set(-3.6, 0, 3.0); mb.rotation.y = .3; scene.add(mb); const mb2 = motor(0x9a1a1a); mb2.position.set(4.3, 0, 2.9); mb2.rotation.y = -.2; scene.add(mb2);
  const lp = lamp(-6.5, 6.4); lp.rotation.y = PI; scene.add(lp); const lpl = new T.PointLight(0xffb060, 12, 10, 1.5); lpl.position.set(-7.4, 3.9, 6.4); scene.add(lpl);
  for (const [x, z, s, sd] of [[-7.5, -3.5, 1.4, 1], [7.5, -2.5, 1.5, 2], [9, 7, 1.3, 3], [-9, 8, 1.2, 4]]) scene.add(K.tree(x, z, s, 600 + sd));
  grassField(scene, r, 260, () => { const x = -12 + r() * 24, z = -6 + r() * 16; return (Math.abs(x) < 4.6 && z > -5 && z < 2.6) || (z > 2.5 && z < 6.7) ? null : [x, z]; }, 0x263620);
  motes(scene, r, 40, [0, 2.0, -.5], [6, 1.6, 4], 0xffffff);
  addLife(scene, t => { fans.forEach((f, i) => f.rotation.y = t * (4 + i)); });
  if (late) { tables.slice(1).forEach(t => t.visible = false); }
  return Object.assign(scene, { seats, fifth, tubes, tables });
}
/** five teh tarik glasses (no saucer) */
function tehT() { const g = new T.Group(); g.add(K.mesh(new T.CylinderGeometry(.038, .032, .13, 32), K.mat(0xc08850, { transparent: true, opacity: .9, roughness: .15 }), 0, .065, 0)); g.add(K.mesh(new T.CylinderGeometry(.0385, .0385, .018, 32), K.mat(0xefe0c8, { roughness: .6 }), 0, .136, 0)); return g; }
/** seat a boy on a stool at the table: sitting height .45, facing the table */
function sitStool(p, x, z, ry) { p.position.set(x, 0, z); p.rotation.y = ry; p.baseY = -.265; return p; }
function stoolPose(p, t, look = 0) { P.reset(p); p.position.y = p.baseY + Math.sin(t * 2) * .004; K.sit(p); p.parts.torso.rotation.x = .05; p.parts.head.rotation.y = look; }
/** both forearms resting on the table edge in front */
function armsOnTable(p, k = 1) { p.updateMatrixWorld(true); const s = p.scale.x; reach(p, 'armL', p.localToWorld(V3(-.17 / s, 1.105 / p.scale.y, (p.position.length() - .42) / p.scale.z))); reach(p, 'armR', p.localToWorld(V3(.17 / s, 1.105 / p.scale.y, (p.position.length() - .42) / p.scale.z))); }

// ---------------- the dorm room (bilik): 4 single beds, lockers, window on the back wall ----------------
const BEDS = { aku: [-2.0, -1.6, -1], hakim: [-2.0, .9, -1], zul: [2.0, -1.6, 1], faris: [2.0, .9, 1] };   // [x, z, head side (-1 = wall at -x)]
function bilik({ lights = 0 } = {}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x05070e); scene.fog = new T.Fog(0x05070e, 7, 16);
  const hemi = new T.HemisphereLight(0x6a7cc0, 0x1a1c2a, .95); scene.add(hemi); const nfill = new T.PointLight(0x5a70c0, 6, 9, 1.2); nfill.position.set(0, 2.6, 1.2); scene.add(nfill);
  const tile = canvasTex(256, 256, (g) => { g.fillStyle = '#b8b2a4'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 400; i++) { g.fillStyle = ['#8a8478', '#d8d2c4', '#6a6458'][i % 3]; g.fillRect(Math.random() * 256, Math.random() * 256, 3, 3); } g.strokeStyle = '#7a7466'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); }, [12, 12]);
  const fl = new T.Mesh(new T.PlaneGeometry(6.4, 6.4), new T.MeshStandardMaterial({ map: tile, roughness: .55 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  const wallM = (c) => K.mat(c, { roughness: .95 });
  // walls: green dado + cream above; back wall has the window opening (x -.8..+.8, y 1.0..2.3)
  const wall = (w, h, x, y, z, ry) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g; };
  const back = wall(6, 3, 0, 0, -3, 0);
  back.add(box(2.2, 3.0, .2, 0xeae2cc, -1.9, 1.5, -.1)); back.add(box(2.2, 3.0, .2, 0xeae2cc, 1.9, 1.5, -.1)); back.add(box(1.6, 1.0, .2, 0xeae2cc, 0, .5, -.1)); back.add(box(1.6, .7, .2, 0xeae2cc, 0, 2.65, -.1));
  back.add(box(6, 1.0, .02, 0x7aa08a, 0, .5, .005));
  const side = (sx) => { const g = new T.Group(); g.position.set(sx * 3, 0, 0); scene.add(g); g.add(box(.2, 3.0, 6.2, 0xeae2cc, sx * .1, 1.5, 0)); g.add(box(.02, 1.0, 6.2, 0x7aa08a, -sx * .005, .5, 0)); return g; };
  side(-1); side(1);
  const front = wall(6, 3, 0, 0, 3, 0); front.add(box(6.2, 3.0, .2, 0xeae2cc, 0, 1.5, .1)); front.add(box(6, 1.0, .02, 0x7aa08a, 0, .5, -.005));
  const door = box(.9, 2.1, .06, 0x6a4a2a, -1.8, 1.05, 2.96); scene.add(door); scene.add(K.mesh(new T.SphereGeometry(.03, 12, 8), K.mat(0xd8c070, { metalness: .8 }), -1.45, 1.0, 2.92));
  scene.add(box(6.2, .1, 6.2, 0xf2eee4, 0, 3.0, 0));
  // window: frame, sliding panes pushed aside, curtains (the right curtain sways)
  const wf = 0xd8d0bc; for (const [w, h, x, y] of [[1.7, .08, 0, 1.0], [1.7, .08, 0, 2.3], [.08, 1.34, -.81, 1.65], [.08, 1.34, .81, 1.65], [.05, 1.3, 0, 1.65]]) scene.add(box(w, h, .14, wf, x, y, -3.02));
  const pane = box(.76, 1.22, .02, 0x9ab4d8, -.42, 1.65, -2.97, { transparent: true, opacity: .25, roughness: .05 }); scene.add(pane);
  const outside = new T.Mesh(new T.PlaneGeometry(4, 3), new T.MeshBasicMaterial({ map: canvasTex(400, 300, (g) => { const gr = g.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, '#0a1230'); gr.addColorStop(1, '#22305a'); g.fillStyle = gr; g.fillRect(0, 0, 400, 300);
    for (let i = 0; i < 70; i++) { g.fillStyle = 'rgba(230,236,255,' + (.3 + Math.random() * .6) + ')'; g.fillRect(Math.random() * 400, Math.random() * 160, 2, 2); }
    g.fillStyle = '#0c1410'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(i * 52, 220, 40 + (i % 3) * 16, PI, 2 * PI); g.fill(); } g.fillRect(0, 216, 400, 90); g.fillStyle = '#f4f0d8'; g.beginPath(); g.arc(300, 60, 18, 0, 2 * PI); g.fill(); }), fog: false }));
  outside.position.set(0, 1.7, -3.9); scene.add(outside);
  const curtM = K.mat(0x8a3a4a, { roughness: .95, side: T.DoubleSide });
  const curtL = K.mesh(new T.BoxGeometry(.34, 1.6, .05, 1, 1, 1), curtM, -1.05, 1.62, -2.84); scene.add(curtL);
  const curtR = new T.Group(); curtR.position.set(1.0, 2.42, -2.84); scene.add(curtR); const cr = K.mesh(new T.BoxGeometry(.36, 1.6, .05, 1, 1, 1), curtM, 0, -.8, 0); curtR.add(cr);
  scene.add(cyl(.012, .012, 2.6, 0x8a8a8a, 0, 2.44, -2.84, 8)); scene.children[scene.children.length - 1].rotation.z = PI / 2;
  const moon = new T.SpotLight(0x8fa8ff, 60, 14, .75, .6, 1.1); moon.position.set(.6, 2.6, -3.8); moon.target.position.set(-.4, 0, .2); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); scene.add(moon, moon.target);
  const shaft = new T.Mesh(new T.ConeGeometry(1.6, 4.4, 4, 1, true), new T.MeshBasicMaterial({ color: 0x9ab4ff, transparent: true, opacity: .035, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }));
  shaft.geometry.translate(0, -2.2, 0); shaft.position.set(0, 2.0, -3.0); shaft.lookAt(-.4, 0, .6); shaft.rotateX(-PI / 2); scene.add(shaft);
  // ceiling: two tube lights (switchable) + fan
  const tubes = []; for (const z of [-1.2, 1.2]) { const tb = box(1.2, .05, .06, 0xdfe4ea, 0, 2.92, z); scene.add(tb); scene.add(box(1.3, .04, .12, 0xd8d8d8, 0, 2.96, z)); const pl = new T.PointLight(0xeef4ff, 0, 7, 1.4); pl.position.set(0, 2.7, z); pl.castShadow = z < 0; scene.add(pl); tubes.push([tb, pl]); }
  const fan = new T.Group(); fan.position.set(0, 2.62, 0); scene.add(fan); fan.add(cyl(.015, .015, .36, 0x9a9a9a, 0, .18, 0, 8)); fan.add(cyl(.1, .1, .08, 0xe8e8e8, 0, 0, 0, 24)); for (let i = 0; i < 3; i++) { const pv = new T.Group(); pv.rotation.y = i * 2 * PI / 3; pv.add(box(.62, .012, .12, 0xe8e8e8, .36, 0, 0)); fan.add(pv); }
  const clk = wallClock(2.88, 2.3, .0, -PI / 2, 1.0); scene.add(clk);
  const jad = K.sign('JADUAL PREP: 8.30 - 10.30 MLM', 1.0, .5, { bg: '#f4f0e0', color: '#1c1c22', font: '800 32px Inter, Arial' }); jad.position.set(-2.88, 2.1, -.35); jad.rotation.y = PI / 2; scene.add(jad);
  // beds
  const beds = {}, mattM = K.mat(0xe8e4dc, { roughness: .95 });
  const sheetCols = { aku: 0x3a5f9a, hakim: 0x7a2a3a, zul: 0x3a7a5a, faris: 0x6a5a8a };
  for (const [nm, [x, z, hs]] of Object.entries(BEDS)) { const g = new T.Group(); g.position.set(x, 0, z); scene.add(g);
    const fm = K.mat(0x2f4a3a, { metalness: .5, roughness: .5 });
    for (const [ex, ez] of [[-.95, -.43], [.95, -.43], [-.95, .43], [.95, .43]]) { const hgt = ex * hs > 0 ? .95 : .62; const po = cyl(.022, .022, hgt, 0x2f4a3a, ex, hgt / 2, ez, 12); po.material = fm; g.add(po); }
    g.add(box(1.92, .05, .9, 0x2f4a3a, 0, .32, 0)); for (const ez of [-.43, .43]) g.add(box(1.92, .04, .04, 0x2f4a3a, 0, .34, ez));
    g.add(box(.04, .3, .86, 0x2f4a3a, hs * .95, .78, 0)); g.add(box(.04, .04, .86, 0x2f4a3a, -hs * .95, .6, 0));
    g.add(K.mesh(new T.BoxGeometry(1.9, .14, .86), mattM, 0, .43, 0));
    const pil = K.mesh(new T.BoxGeometry(.42, .1, .6), K.mat(0xf4f2ee, { roughness: .95 }), hs * .68, .55, 0); g.add(pil);
    const sheet = K.mat(sheetCols[nm], { roughness: .95 });
    // flat, neatly folded blanket (empty bed) at the foot
    const fold = K.mesh(new T.BoxGeometry(.4, .1, .8), sheet, -hs * .62, .55, 0); g.add(fold);
    g.add(box(.4, .26, .5, 0x3a3a40, -hs * .55, .13, 0));                                    // bag under the bed
    beds[nm] = Object.assign(g, { fold, pil, sheet, hs });
  }
  // lockers between the beds on each wall
  for (const sx of [-1, 1]) for (const z of [-.35]) { const lk = new T.Group(); lk.position.set(sx * 2.68, 0, z); scene.add(lk); lk.add(box(.5, 1.8, .7, 0x8a9aa8, 0, .9, 0, { metalness: .4, roughness: .5 })); lk.add(box(.02, 1.7, .01, 0x5a6a78, -sx * .25, .9, 0)); for (const lz of [-.17, .17]) { lk.add(box(.02, .12, .03, 0x2a2a2e, -sx * .26, 1.0, lz)); for (let i = 0; i < 4; i++) lk.add(box(.01, .02, .2, 0x5a6a78, -sx * .255, 1.55 + i * .05, lz)); } }
  // clutter: towels on the bed rails, buckets, slippers, shoes, a guitar
  for (const [nm, col] of [['aku', 0xe8c040], ['hakim', 0x2f8f9a], ['zul', 0xd84a3a]]) { const [x, z, hs] = BEDS[nm]; scene.add(box(.03, .36, .5, col, x - hs * .99, .48, z)); }
  for (const [x, z, c] of [[-.9, -2.6, 0x2a7ab0], [.9, 2.5, 0xd84a3a]]) { scene.add(cyl(.16, .13, .3, c, x, .15, z, 24)); scene.add(K.mesh(new T.TorusGeometry(.15, .008, 8, 24, PI), K.mat(0x9a9a9a), x, .3, z)); }
  scene.add(slippers(-1.1, -1.0, .3, 0x2f5fb0)); scene.add(slippers(1.0, -1.2, -.2, 0xc0302a));
  const gtr = new T.Group(); gtr.position.set(2.75, 0, 1.75); gtr.rotation.set(0, -PI / 2, -.12); scene.add(gtr); const gb = K.mesh(new T.SphereGeometry(.2, 32, 20), K.mat(0x9a5a2a), 0, .3, 0); gb.scale.set(1, 1.25, .35); gtr.add(gb); gtr.add(box(.06, .62, .03, 0x3a2a1a, 0, .8, 0));
  scene.lights = k => { tubes.forEach(([tb, pl]) => { tb.material.emissive.set(0xf4fbff); tb.material.emissiveIntensity = 2.4 * k; pl.intensity = 7 * k; }); hemi.intensity = .95 + .3 * k; nfill.intensity = 6 * (1 - k); moon.intensity = 60 * (1 - .6 * k); };
  scene.lights(lights);
  addLife(scene, t => { fan.rotation.y = t * (lights ? 6 : 0) ; curtR.rotation.x = Math.sin(t * 1.3) * .08 + Math.sin(t * 3.1) * .03; });
  return Object.assign(scene, { beds, curtR, clk, fan, moon });
}
/** a sleeping double under the blanket in bed nm: same character, eyes shut, head on the pillow; returns {p, bl} */
let HEADTURN = -.8;
function sleepIn(scene, nm) {
  const bed = scene.beds[nm], hs = bed.hs, p = GENG[nm](); eyesShut(p);
  bed.fold.visible = false;
  const w = new T.Group(); bed.add(w); w.rotation.y = hs < 0 ? PI / 2 : -PI / 2;        // body length along the bed, head at the headboard
  const q = new T.Group(); w.add(q); q.add(p);
  p.baseY = .66; P.reset(p); p.rotation.x = -PI / 2; p.position.set(0, .66, .98);          // feet at the foot end (local +z), head toward -z on the pillow
  p.parts.head.position.z += .2; p.parts.head.rotation.y = (hs < 0 ? 1 : -1) * HEADTURN; [p.parts.armL, p.parts.armR, p.parts.legL, p.parts.legR].forEach(l => l.visible = false); p.userData.hp.neck.visible = false;
  const bm = K.mat(BEDS && ({ aku: 0x3a5f9a, hakim: 0x7a2a3a, zul: 0x3a7a5a, faris: 0x6a5a8a })[nm], { roughness: .95, side: T.DoubleSide });
  const g = new T.CylinderGeometry(.47, .47, 1.42, 48, 1, true, PI / 2, PI); g.rotateX(PI / 2);
  const bl = new T.Mesh(g, bm); bl.castShadow = bl.receiveShadow = true; bl.position.set(0, .5, .19); bl.scale.set(1, .9 * Math.max(1, p.scale.x * .98), 1); q.add(bl);
  const cap = new T.Mesh(new T.CircleGeometry(.47, 48, 0, PI), bm); cap.rotation.y = PI; cap.position.set(0, .5, -.52); cap.scale.y = bl.scale.y; q.add(cap);
  const hem = K.mesh(new T.TorusGeometry(.47, .025, 10, 48, PI), K.mat(0xf2f0ea, { roughness: .95 }), 0, .5, -.52); hem.scale.y = bl.scale.y; q.add(hem);
  addLife(scene, () => { cap.scale.y = hem.scale.y = bl.scale.y; });
  return { p, bl, w, q, base: bl.scale.y };
}

// ================= Episod 2 helpers =================
const B = [0, 1.82, 4.2, 7.54, 11.62, 14.48, 16.97, 21.38, 24.32, 28.3, 33.39, 38.61, 46.44, 49.43, 51.55, 55.71, 59.0, 62.78, 66.68, 68.9, 74.79, 79.42, 85.6];
let n = 0;
const S = f => { const i = n++, st = B[i], d = f(st), su = d.setup;
  d.setup = (...x) => { const L = su(...x), u = L.update; L.update = (t, k) => { document.getElementById('c').style.filter = d.filter || ''; setT('', 0); u && u(t, k); L.scene && L.scene.life && L.scene.life(st + t); }; return L; };
  K.shot(Object.assign({ dur: (Math.round(B[i + 1] * 30) - Math.round(B[i] * 30)) / 30 }, d)); };
const bedHead = (scene, nm) => { const [x, z, hs] = BEDS[nm]; return V3(x + hs * .72, .82, z); };
const capAt = (T0, list) => { let c = list[0][1]; for (const [t, s] of list) if (T0 >= t) c = s; setCap(c); };
/** Faris's bed after someone got up: folded blanket gone, the blanket thrown back in a crumple, a dent in the pillow */
function farisTossed(scene) {
  const bed = scene.beds.faris; bed.fold.visible = false;
  const m = K.mat(0x6a5a8a, { roughness: .95 });
  const c1 = K.mesh(new T.BoxGeometry(.9, .06, .78), m, -.35, .53, 0); c1.rotation.z = .06; bed.add(c1);
  const c2 = K.mesh(new T.CylinderGeometry(.09, .1, .8, 24), m, -.78, .58, 0); c2.rotation.x = PI / 2; c2.scale.set(1, 1, .7); bed.add(c2);
  bed.pil.scale.y = .7; bed.pil.rotation.z = .08;
  return bed;
}
/** someone lying in Faris's bed with the blanket pulled right over the head */
function farisLump(scene) {
  const d = sleepIn(scene, 'faris'); d.p.parts.head.visible = false; d.p.userData.hp && (d.p.userData.hp.neck.visible = false);
  d.bl.position.z -= .2; d.bl.scale.z = 1.12; scene.beds.faris.pil.scale.y = .8;
  return d;
}
/** door of the room (front wall), the corridor light under it and two shadow feet */
function doorRig(scene) {
  const door = scene.children.find(o => o.isMesh && Math.abs(o.position.x + 1.8) < .01 && Math.abs(o.position.z - 2.96) < .01);
  const gap = box(.86, .012, .012, 0xffd9a0, -1.8, .006, 2.925, { emissive: 0xffd9a0, emissiveIntensity: 0 }); scene.add(gap);
  const tex = canvasTex(256, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,214,150,.95)'); gr.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const spill = new T.Mesh(new T.PlaneGeometry(.86, .55), new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); spill.rotation.x = -PI / 2; spill.position.set(-1.8, .004, 2.66); scene.add(spill);
  const feet = []; for (const sx of [-1, 1]) { const f = new T.Mesh(new T.PlaneGeometry(.13, .26), new T.MeshBasicMaterial({ map: canvasTex(64, 128, (g) => { g.shadowColor = 'rgba(0,0,0,1)'; g.shadowBlur = 14; g.fillStyle = '#000'; g.beginPath(); g.ellipse(32, 64, 15, 42, 0, 0, 2 * PI); g.fill(); }), transparent: true, opacity: 0, depthWrite: false })); f.rotation.x = -PI / 2; f.position.set(-1.8 + sx * .1, .007, 2.82); scene.add(f); feet.push(f); }
  const pl = new T.PointLight(0xffc890, 0, 1.6, 1.6); pl.position.set(-1.8, .05, 2.6);
  const cold = new T.PointLight(0x8fa4e0, 1.4, 3, 1.4); cold.position.set(-1.0, 1.8, 1.6); scene.add(cold); scene.add(pl);
  const knob = K.mesh(new T.SphereGeometry(.03, 12, 8), K.mat(0xd8c070, { metalness: .8 }), -1.45, 1.0, 2.92);
  const f = (on, ft = 0, T0 = 0) => { gap.material.emissiveIntensity = 3 * on; spill.material.opacity = .7 * on; pl.intensity = .25 * on; feet.forEach((m, i) => { m.material.opacity = .85 * ft; m.position.z = 2.8 + Math.sin(T0 * 1.3 + i * 2) * .015 * ft; }); };
  f.door = door; f.knobPt = V3(-1.45, 1.0, 2.9); f.knock = (T0, hits) => { let j = 0; for (const h of hits) { const d = T0 - h; if (d > 0 && d < .25) j = Math.max(j, Math.exp(-d * 18)); } door.position.z = 2.96 - .012 * j; door.rotation.y = .004 * j * Math.sin(T0 * 90); };
  return f;
}
// ---------- the phone ----------
const SCW = 600, SCH = 1200;
function screenTex(draw) { const c = document.createElement('canvas'); c.width = SCW; c.height = SCH; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.draw = (T0) => { const g = c.getContext('2d'); g.clearRect(0, 0, SCW, SCH); draw(g, T0); t.needsUpdate = true; }; return t; }
function rr(g, x, y, w, h, r, fill) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fillStyle = fill; g.fill(); }
function statusBar(g, time = '3:07') { g.fillStyle = '#fff'; g.font = '600 34px Inter, Arial'; g.fillText(time, 46, 62); g.fillRect(470, 40, 60, 26); g.fillStyle = '#000'; g.fillRect(474, 44, 22, 18); g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) g.fillRect(390 + i * 16, 64 - i * 8, 10, 8 + i * 8); }
function bgGrad(g, a = '#0b1430', b = '#1c0f2a') { const gr = g.createLinearGradient(0, 0, 0, SCH); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, SCW, SCH); }
function phoneIcon(g, x, y, s, col) { g.save(); g.translate(x, y); g.fillStyle = col; g.beginPath(); g.arc(0, 0, s, 0, 2 * PI); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = s * .16; g.lineCap = 'round'; g.beginPath(); g.arc(0, s * .05, s * .42, PI * .15, PI * .85); g.stroke(); g.restore(); }
const LOCK = (g, T0) => { bgGrad(g); statusBar(g); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '200 190px Inter, Arial'; g.fillText('3:07', SCW / 2, 330); g.font = '500 34px Inter, Arial'; g.fillText('Sabtu', SCW / 2, 390);
  const o = clamp((T0 - 26.35) / .3); g.globalAlpha = o; rr(g, 34, 470 + (1 - o) * 30, SCW - 68, 230, 34, 'rgba(255,255,255,.16)'); phoneIcon(g, 100, 545 + (1 - o) * 30, 34, '#2fbf5a');
  g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = '700 38px Inter, Arial'; g.fillText('Faris', 156, 540 + (1 - o) * 30); g.font = '500 30px Inter, Arial'; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText('sekarang', 420, 540 + (1 - o) * 30);
  const o2 = clamp((T0 - 28.3) / .3); g.globalAlpha = o * (.5 + .5 * o2); g.fillStyle = '#ff6a5a'; g.font = '800 44px Inter, Arial'; g.fillText('14 panggilan', 72, 625 + (1 - o) * 30); g.fillText('tidak dijawab', 72, 675 + (1 - o) * 30);
  g.globalAlpha = 1; g.textAlign = 'left'; };
const LOG = (g, T0) => { g.fillStyle = '#0a0a0e'; g.fillRect(0, 0, SCW, SCH); statusBar(g); g.fillStyle = '#fff'; g.font = '800 64px Inter, Arial'; g.fillText('Terkini', 40, 170);
  const times = ['1:14 PG', '1:13 PG', '1:11 PG', '1:10 PG', '1:08 PG', '1:06 PG', '1:05 PG', '1:04 PG', '1:03 PG', '1:02 PG', '1:02 PG', '1:01 PG'], sc = Math.min(1, Math.max(0, (T0 - 30.6) / 2.6)) * 260;
  g.save(); g.beginPath(); g.rect(0, 210, SCW, SCH - 210); g.clip();
  times.forEach((tm, i) => { const y = 270 + i * 118 - sc; g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(40, y + 52, SCW - 80, 2); phoneIcon(g, 76, y, 26, '#3a3a44');
    g.fillStyle = '#ff5a4a'; g.font = '700 40px Inter, Arial'; g.fillText('Faris', 124, y + 6); g.font = '500 26px Inter, Arial'; g.fillStyle = 'rgba(255,255,255,.55)'; g.fillText('Panggilan tidak dijawab', 124, y + 40);
    const hl = clamp((T0 - 33.4) / .3); g.fillStyle = hl > 0 ? `rgba(255,${210 - 120 * hl},${170 - 120 * hl},1)` : 'rgba(255,255,255,.7)'; g.font = `${600 + 200 * hl} 30px Inter, Arial`; g.textAlign = 'right'; g.fillText(tm, SCW - 46, y + 18); g.textAlign = 'left'; });
  g.restore(); };
const VMAIL = (g, T0) => { g.fillStyle = '#0a0a0e'; g.fillRect(0, 0, SCW, SCH); statusBar(g, '3:09'); g.fillStyle = '#fff'; g.font = '800 60px Inter, Arial'; g.fillText('Mel Suara', 40, 170);
  rr(g, 30, 220, SCW - 60, 300, 30, 'rgba(255,255,255,.09)'); g.fillStyle = '#fff'; g.font = '700 44px Inter, Arial'; g.fillText('Faris', 70, 300); g.font = '500 28px Inter, Arial'; g.fillStyle = 'rgba(255,255,255,.6)'; g.fillText('1:14 PG  ·  0:09', 70, 345);
  const pressed = T0 > 43.1, pulse = pressed ? Math.exp(-(T0 - 43.1) * 4) : 0;
  g.fillStyle = `rgba(80,150,255,${.25 + .5 * pulse})`; g.beginPath(); g.arc(470, 420, 58 + 30 * pulse, 0, 2 * PI); g.fill(); g.fillStyle = '#3d8bff'; g.beginPath(); g.arc(470, 420, 52, 0, 2 * PI); g.fill(); g.fillStyle = '#fff';
  if (!pressed) { g.beginPath(); g.moveTo(455, 395); g.lineTo(455, 445); g.lineTo(495, 420); g.fill(); } else { g.fillRect(452, 398, 12, 44); g.fillRect(476, 398, 12, 44); }
  g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(70, 450, 330, 6); g.fillStyle = '#3d8bff'; g.fillRect(70, 450, 330 * clamp((T0 - 43.1) / 9), 6);
  g.fillStyle = 'rgba(255,255,255,.4)'; g.font = '500 28px Inter, Arial'; for (let i = 0; i < 3; i++) { rr(g, 30, 560 + i * 150, SCW - 60, 120, 26, 'rgba(255,255,255,.05)'); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillText(['Mak', 'Abang Long', 'Cikgu Rahim'][i], 70, 630 + i * 150); } };
const WAVE = (g, T0) => { g.fillStyle = '#05060a'; g.fillRect(0, 0, SCW, SCH); statusBar(g, '3:09'); g.fillStyle = 'rgba(255,255,255,.75)'; g.textAlign = 'center'; g.font = '600 36px Inter, Arial'; g.fillText('Mel Suara · Faris', SCW / 2, 200);
  const env = K.ENV || []; for (let i = 0; i < 26; i++) { const e = env[clamp(Math.round((T0 - (25 - i) * .045) * 30), 0, env.length - 1)] || 0, h = 16 + e * 520 * (.6 + .4 * Math.sin(i * 1.7)); g.fillStyle = i > 20 ? '#ff5a4a' : '#3d8bff'; rr(g, 60 + i * 19, 600 - h / 2, 11, h, 5, g.fillStyle); }
  g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '500 30px Inter, Arial'; g.fillText(`0:0${Math.min(9, Math.floor(T0 - 43.1))} / 0:09`, SCW / 2, 780); g.textAlign = 'left'; };
/** a phone held by p in the right hand, screen showing tex; returns setter f(T0, aimAt, vib) */
function heldPhone(scene, p, tex) {
  const ph = new T.Group(); scene.add(ph); ph.add(box(.076, .152, .011, 0x111116, 0, 0, 0, { metalness: .5, roughness: .35 }));
  const scr = new T.Mesh(new T.PlaneGeometry(.068, .136), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.z = .0058; ph.add(scr);
  const glow = new T.PointLight(0xb8ccff, 1.4, 1.2, 1.6); scene.add(glow);
  const f = (T0, at, vib = 0, loc = V3(.06, 1.18, .34)) => { p.updateMatrixWorld(true); const w = p.localToWorld(loc.clone()); reach(p, 'armR', w.clone().add(V3(0, -.1, -.02)));
    ph.position.copy(w); if (vib) ph.position.add(V3(Math.sin(T0 * 97) * .003 * vib, Math.sin(T0 * 83) * .002 * vib, 0)); ph.lookAt(at); tex.draw(T0); glow.position.copy(ph.position).add(at.clone().sub(ph.position).normalize().multiplyScalar(.12)); };
  f.ph = ph; f.glow = glow; return f;
}
function steam(scene, at, n = 7) {
  const sp = []; for (let i = 0; i < n; i++) { const s = glowSprite(.12, '235,240,255', 0); scene.add(s); sp.push(s); }
  return (T0) => sp.forEach((s, i) => { const ph = ((T0 * .35 + i / n) % 1); s.position.set(at.x + Math.sin(T0 * 1.3 + i * 2.1) * .05, at.y + ph * .38, at.z + Math.cos(T0 * 1.1 + i) * .05); s.material.opacity = .32 * Math.sin(PI * ph); s.scale.setScalar(.08 + ph * .16); });
}
function mamakSet(scene) {
  const ps = {}; for (const nm of ['aku', 'hakim', 'zul', 'faris']) { const [x, z, ry] = scene.seats[nm]; const p = GENG[nm](); scene.add(p); sitStool(p, x, z, ry); ps[nm] = p; }
  const GP = [[-.13, .17], [.13, .16], [-.16, -.12], [.14, -.14], [0, .0]]; for (const [x, z] of GP) { const g = tehT(); g.position.set(x, .755, z); scene.add(g); }
  return ps;
}
const trio = (scene) => { const ak = akuBoy(), hk = hakimBoy(), zl = zulBoy(); scene.add(ak, hk, zl); return [ak, hk, zl]; };

// ================= Episod 3 helpers =================
// the three face the front wall; a light behind them throws four shadows on it
const TRIO3 = [[.1, 1.5], [.6, 1.55], [1.1, 1.5]], SLX = .6, SF = 1.714, SHWZ = 2.95;
const shX = (x) => SLX + (x - SLX) * SF;
function silTex(type) { const W = 1.2, H = 2.7, S = 300; return canvasTex(W * S, H * S, (c) => {
  const X = (x) => (x + W / 2) * S, Y = (y) => (H - y) * S; c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 14;
  const g = type === 'g', sh = g ? .42 : .47, hy = g ? 1.62 : 1.44;
  c.beginPath(); c.moveTo(X(-.34), Y(.86)); c.lineTo(X(-sh), Y(hy - .12)); c.quadraticCurveTo(X(-sh + .02), Y(hy + .02), X(-.3), Y(hy + .03)); c.lineTo(X(-.1), Y(hy + .08));
  c.lineTo(X(.1), Y(hy + .08)); c.lineTo(X(.3), Y(hy + .03)); c.quadraticCurveTo(X(sh - .02), Y(hy + .02), X(sh), Y(hy - .12)); c.lineTo(X(.34), Y(.86)); c.closePath(); c.fill();
  const arm = (sx) => { c.beginPath(); c.moveTo(X(sx * (sh - .03)), Y(hy - .06)); c.lineTo(X(sx * (sh + .1)), Y(hy - .2)); c.lineTo(X(sx * (sh + .13)), Y(g ? .3 : .62)); c.lineTo(X(sx * (sh - .02)), Y(g ? .28 : .6)); c.lineTo(X(sx * (sh - .1)), Y(hy - .2)); c.closePath(); c.fill(); }; arm(-1); arm(1);
  for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(X(sx * .05), Y(.95)); c.lineTo(X(sx * .33), Y(.95)); c.lineTo(X(sx * .3), Y(0)); c.lineTo(X(sx * .08), Y(0)); c.closePath(); c.fill(); }
  c.fillRect(X(-.11), Y(hy + .36), .22 * S, .4 * S);
  if (g) return;
  const hc = 1.98, r = type === 'z' ? .35 : .32; c.beginPath(); c.arc(X(0), Y(hc), r * S, 0, 2 * PI); c.fill();
  if (type === 'a') { c.beginPath(); c.ellipse(X(.05), Y(hc + r - .02), .2 * S, .11 * S, -.35, 0, 2 * PI); c.fill(); }
  if (type === 'z') for (let a = .15; a < PI - .1; a += .3) { c.beginPath(); c.arc(X(Math.cos(a) * r * 1.02), Y(hc + Math.sin(a) * r * 1.02), .1 * S, 0, 2 * PI); c.fill(); }
  if (type === 'h') { c.fillRect(X(-r - .05), Y(hc + .03), .08 * S, .03 * S); c.fillRect(X(r - .03), Y(hc + .03), .08 * S, .03 * S); } }); }
// the fourth shadow: a tall, thin, adult figure (not one of the boys); its head is redrawn every frame as it turns
const GW = 1.2, GH = 3.0, GS = 300;
function ghostBody(c) { const W = GW, H = GH, S = GS;
  const X = (x) => (x + W / 2) * S, Y = (y) => (H - y) * S; c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 12;
  c.beginPath(); c.moveTo(X(-.08), Y(2.2)); c.lineTo(X(-.09), Y(2.1)); c.bezierCurveTo(X(-.2), Y(2.02), X(-.36), Y(1.99), X(-.39), Y(1.86));
  c.bezierCurveTo(X(-.43), Y(1.6), X(-.42), Y(1.2), X(-.4), Y(.62)); c.quadraticCurveTo(X(-.37), Y(.54), X(-.33), Y(.62)); c.lineTo(X(-.3), Y(1.35));
  c.lineTo(X(-.27), Y(1.0)); c.lineTo(X(-.25), Y(0)); c.lineTo(X(-.06), Y(0)); c.lineTo(X(-.02), Y(.95)); c.lineTo(X(.02), Y(.95)); c.lineTo(X(.06), Y(0)); c.lineTo(X(.25), Y(0)); c.lineTo(X(.27), Y(1.0)); c.lineTo(X(.3), Y(1.35));
  c.lineTo(X(.33), Y(.62)); c.quadraticCurveTo(X(.37), Y(.54), X(.4), Y(.62)); c.bezierCurveTo(X(.42), Y(1.2), X(.43), Y(1.6), X(.39), Y(1.86));
  c.bezierCurveTo(X(.36), Y(1.99), X(.2), Y(2.02), X(.09), Y(2.1)); c.lineTo(X(.08), Y(2.2)); c.closePath(); c.fill(); }
function ghostHead(c, th) { const S = GS, cx = GW / 2 * S, cy = (GH - 2.35) * S; c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 10;
  const s = Math.sin(th), cb = Math.abs(Math.cos(th)), E = (x, y, rx, ry) => { c.beginPath(); c.ellipse(cx + x * S, cy + y * S, Math.max(.5, rx * S), Math.max(.5, ry * S), 0, 0, 2 * PI); c.fill(); };
  c.fillRect(cx - (.085 + .02 * s) * S, cy + .1 * S, .17 * S, .2 * S);                       // neck
  E(-.025 * s, -.015, .158 + .025 * s, .2);                                               // skull (longer front-to-back in profile)
  E(.05 * s, .1, .12, .105);                                                              // jaw
  for (const sx of [-1, 1]) E(sx * (.158 + .012 * cb), .02, .03 * cb, .05 * cb);           // ears, only facing to/away from the wall
  if (s > .02) { c.beginPath(); c.moveTo(cx + .13 * s * S, cy - .055 * S); c.lineTo(cx + .225 * s * S, cy + .045 * S); c.lineTo(cx + .2 * s * S, cy + .065 * S); c.lineTo(cx + .13 * s * S, cy + .07 * S); c.closePath(); c.fill();   // nose
    E(.15 * s, -.07, .04 * s, .03); E(.16 * s, .115, .035 * s, .025); E(.14 * s, .17, .04 * s, .03); E(.11 * s, .2, .05 * s, .04); }   // brow, lips, chin
}
function shadowWall(scene, I = 14) {
  const sp = new T.SpotLight(0xdfe6ff, 0, 9, .62, .65, 1.2); sp.position.set(SLX, 1.0, -.6); sp.target.position.set(1.05, 1.35, 3.0); scene.add(sp, sp.target);
  const mat = (tex) => new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: .9, depthWrite: false, color: 0x040509, fog: false });
  const mk = (type, x, sc = 1) => { const m = new T.Mesh(new T.PlaneGeometry(1.2, 2.7), mat(silTex(type))); m.scale.setScalar(sc); m.position.set(x, 1.35 * sc, SHWZ); m.rotation.y = PI; scene.add(m); return m; };
  const sils = [mk('a', shX(TRIO3[0][0])), mk('h', shX(TRIO3[1][0])), mk('z', shX(TRIO3[2][0]), 1.08)];
  const GX = 2.42, hc = document.createElement('canvas'); hc.width = GW * GS; hc.height = GH * GS; const hctx = hc.getContext('2d'); const htex = new T.CanvasTexture(hc); htex.anisotropy = 8;
  const ghost = new T.Mesh(new T.PlaneGeometry(GW, GH), mat(htex)); ghost.position.set(GX, GH / 2, SHWZ - .001); ghost.rotation.y = PI; scene.add(ghost); const head = ghost;
  let lastTh = -1;
  const eyes = []; for (const sx of [-1, 1]) { const e = new T.Mesh(new T.CircleGeometry(.018, 20), new T.MeshBasicMaterial({ color: 0xf4f8ff, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); e.position.set(GX - sx * .062, 2.27, SHWZ - .004); e.rotation.y = PI; e.renderOrder = 7; scene.add(e);
    const h = glowSprite(.16, '190,215,255', 0); h.position.set(GX - sx * .062, 2.27, SHWZ - .01); h.renderOrder = 8; h.material.depthTest = false; scene.add(h); eyes.push([e, h]); }
  const glow = new T.Mesh(new T.CircleGeometry(1, 48), new T.MeshBasicMaterial({ color: 0xc8d4ff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); glow.scale.set(2.3, 1.5, 1); glow.position.set(1.05, 1.45, SHWZ + .006); glow.rotation.y = PI; scene.add(glow);
  // turn 0..1: back of the head → profile (held a beat) → facing the room
  const f = (on, turn = 0, eye = 0, T0 = 0) => { sp.intensity = I * on; glow.material.opacity = .05 * on;
    sils.forEach((m, i) => { m.material.opacity = .9 * on; m.position.x = shX(TRIO3[i][0]) + .006 * Math.sin(T0 * .7 + i * 2); });
    ghost.material.opacity = head.material.opacity = .92 * on; ghost.visible = head.visible = on > .02;
    const th = Math.round(turn * PI * 200) / 200; if (th !== lastTh) { hctx.clearRect(0, 0, hc.width, hc.height); ghostBody(hctx); ghostHead(hctx, th); htex.needsUpdate = true; lastTh = th; }
    eyes.forEach(([e, h]) => { e.material.opacity = eye * on; h.material.opacity = .85 * eye * on; }); };
  f.sp = sp; return f;
}
// turn timeline: 0 → .5 (profile) by p1, hold, → 1 by p3
const turnAt = (T0, a, b, c, d) => .5 * smooth((T0 - a) / (b - a)) + .5 * smooth((T0 - c) / (d - c));
const trioWall = (scene) => { const ps = trio(scene); ps.forEach((p, i) => { p.position.set(TRIO3[i][0], 0, TRIO3[i][1]); p.rotation.y = 0; }); return ps; };
function flatPhone(scene, tex, pos, ry = 0) { const g = new T.Group(); g.position.copy(pos); g.rotation.y = ry; scene.add(g); const ph = new T.Group(); ph.rotation.x = -PI / 2; g.add(ph);
  ph.add(box(.076, .152, .011, 0x111116, 0, 0, 0, { metalness: .5, roughness: .35 })); const scr = new T.Mesh(new T.PlaneGeometry(.068, .136), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.z = .0058; ph.add(scr);
  const gl = new T.PointLight(0xb8ccff, 0, 1.0, 1.6); gl.position.set(0, .12, 0); g.add(gl); return { g, gl }; }
const DARK = (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, SCW, SCH); };
const CALLING = (g, T0) => { bgGrad(g, '#14203a', '#0a0f1c'); statusBar(g, '3:12'); g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '500 36px Inter, Arial'; g.fillText('Memanggil' + '...'.slice(0, 1 + Math.floor(T0 * 2) % 3), SCW / 2, 260);
  g.fillStyle = '#fff'; g.font = '700 64px Inter, Arial'; g.fillText('012-748 3391', SCW / 2, 350); g.fillStyle = 'rgba(255,255,255,.5)'; g.font = '500 30px Inter, Arial'; g.fillText('Mudah alih', SCW / 2, 400);
  const p = (T0 * 1.2) % 1; g.strokeStyle = `rgba(120,170,255,${1 - p})`; g.lineWidth = 6; g.beginPath(); g.arc(SCW / 2, 640, 90 + 80 * p, 0, 2 * PI); g.stroke(); g.fillStyle = '#2a3a5a'; g.beginPath(); g.arc(SCW / 2, 640, 90, 0, 2 * PI); g.fill(); g.fillStyle = '#fff'; g.font = '800 80px Inter, Arial'; g.fillText('?', SCW / 2, 668);
  phoneIcon(g, SCW / 2, 1010, 62, '#e8433a'); g.textAlign = 'left'; };
const INCOMING = (g, T0) => { bgGrad(g, '#0d2a1c', '#0a0f1c'); statusBar(g, '3:12'); g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '500 36px Inter, Arial'; g.fillText('Panggilan masuk', SCW / 2, 260);
  g.fillStyle = '#fff'; g.font = '800 92px Inter, Arial'; g.fillText('Faris', SCW / 2, 370);
  const p = (T0 * 1.4) % 1; phoneIcon(g, 150, 1010, 62, '#e8433a'); g.strokeStyle = `rgba(80,220,120,${1 - p})`; g.lineWidth = 6; g.beginPath(); g.arc(450, 1010, 62 + 40 * p, 0, 2 * PI); g.stroke(); phoneIcon(g, 450, 1010, 62, '#2fbf5a');
  g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '500 28px Inter, Arial'; g.fillText('Tolak', 150, 1110); g.fillText('Jawab', 450, 1110); g.textAlign = 'left'; };
function paperTex() { return canvasTex(600, 420, (g, w, h) => { g.fillStyle = '#efeadc'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,120,190,.35)'; g.lineWidth = 2; for (let y = 70; y < h; y += 52) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = 'rgba(200,80,80,.4)'; g.beginPath(); g.moveTo(60, 0); g.lineTo(60, h); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
  g.fillStyle = '#1c2340'; [['Kira berapa', 112, -.04], ['orang dalam', 214, .02], ['bilik tu.', 316, -.03]].forEach(([t, y, r], i) => { g.save(); g.translate(96 + i * 14, y); g.rotate(r); g.font = 'italic 700 64px "Liberation Serif", serif'; g.fillText(t, 0, 0); g.restore(); }); }); }
function paper(scene) { const m = new T.Mesh(new T.PlaneGeometry(.18, .126), new T.MeshStandardMaterial({ map: paperTex(), roughness: .9, side: T.DoubleSide })); m.rotation.set(-PI / 2, 0, PI); m.receiveShadow = true; scene.add(m); return m; }
const topDown = (cam, c, ang, h, shift = 0) => { const up = V3(Math.sin(ang), 0, Math.cos(ang)); cam.up.copy(up); const p = c.clone().addScaledVector(up, -shift); cam.position.set(p.x, c.y + h, p.z); cam.lookAt(p.x, c.y, p.z); };
const BACKCAM = [[1.05, 2.15, -2.1], [1.05, 2.05, -1.55], [1.05, 1.4, 3.0]];

// ================= Episod akhir helpers =================
const BLK = new T.MeshBasicMaterial({ color: 0x020205 });
/** turn a character into the black thing: every surface flat black, two pale eyes (k 0..1) */
function shade(p) { const keep = []; p.traverse(o => { if (o.isMesh) keep.push([o, o.material]); });
  const eyes = []; for (const sx of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(.03, 16, 12), new T.MeshBasicMaterial({ color: 0xf2f6ff, transparent: true, opacity: 0 })); e.position.set(sx * .085, .25, .235); p.parts.head.add(e);
    const g = glowSprite(.13, '190,215,255', 0); g.position.copy(e.position); g.position.z += .02; p.parts.head.add(g); eyes.push([e, g]); }
  const f = (on, eye = on) => { keep.forEach(([o, m]) => { o.material = on ? BLK : m; }); eyes.forEach(([e, g]) => { e.visible = g.visible = eye > .01; e.material.opacity = eye; g.material.opacity = .8 * eye; }); };
  f(0, 0); return f; }
/** the room door on a hinge, a hole in the front wall behind it and a lit corridor */
function doorway(scene, glow = 0xfff0d8) {
  scene.updateMatrixWorld(true); const wp = new T.Vector3();
  scene.traverse(o => { if (o.isMesh && o.geometry.parameters) { const g = o.geometry.parameters; o.getWorldPosition(wp); if (wp.z > 2.98 && Math.abs((g.width || 0) - 6.2) < .01 && Math.abs((g.height || 0) - 3) < .01) o.visible = false; if (wp.z > 2.98 && Math.abs((g.width || 0) - 6) < .01 && Math.abs((g.height || 0) - 1) < .01) o.visible = false; } });
  const wall = 0xeae2cc, dado = 0x7aa08a;
  scene.add(box(.85, 3.0, .2, wall, -2.675, 1.5, 3.1)); scene.add(box(4.45, 3.0, .2, wall, .875, 1.5, 3.1)); scene.add(box(.9, .9, .2, wall, -1.8, 2.55, 3.1));
  scene.add(box(.85, 1.0, .02, dado, -2.675, .5, 2.995)); scene.add(box(4.45, 1.0, .02, dado, .875, .5, 2.995));
  scene.add(box(3, .02, 2.4, 0xb8b4a8, -1.8, .0, 4.3)); scene.add(box(3, 3, .1, 0xe8e2d4, -1.8, 1.5, 5.4, { emissive: glow, emissiveIntensity: .35 }));
  for (const sx of [-1, 1]) scene.add(box(.1, 3, 2.4, 0xe0dacc, -1.8 + sx * 1.5, 1.5, 4.3));
  const cl = new T.PointLight(glow, 0, 6, 1.4); cl.position.set(-1.8, 2.4, 4.4); scene.add(cl);
  const door = scene.children.find(o => o.isMesh && Math.abs(o.position.x + 1.8) < .01 && Math.abs(o.position.z - 2.96) < .01 && o.geometry.parameters && Math.abs(o.geometry.parameters.height - 2.1) < .01);
  const knob = scene.children.find(o => o.isMesh && Math.abs(o.position.x + 1.45) < .01 && Math.abs(o.position.z - 2.92) < .01);
  const pv = new T.Group(); pv.position.set(-2.25, 0, 2.96); scene.add(pv); pv.add(door); door.position.set(.45, 1.05, 0); if (knob) { pv.add(knob); knob.position.set(.8, 1.0, -.04); }
  const f = (k) => { pv.rotation.y = 1.65 * k; cl.intensity = 6 * Math.min(1, k * 2); }; f(0); return f; }
const pale = (p) => p.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === 0xb07a52) { o.material = o.material.clone(); o.material.color.set(0xc8a48a); } });
const dawnFilter = 'saturate(.85) brightness(1.05) contrast(1.05)';


// ---------- QC probe (read by studio3d/qc.js): how deep do limbs sink into bodies and solid props? ----------
// Include after the kit patch and before the shots. Tag props that hands must not enter with o.userData.solid = true.
const QC_DEFS = [];
{ const o = KAZ.shot; KAZ.shot = d => { QC_DEFS.push(d); o(d); }; }
window.KAZ_QC = (si) => {
  const T = KAZ.THREE, L = QC_DEFS[si] && QC_DEFS[si]._live; if (!L) return [];
  const sc = L.scene, cam = L.camera; sc.updateMatrixWorld(true); cam.updateMatrixWorld(true);
  const fr = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  const shown = o => { for (let q = o; q; q = q.parent) if (q.visible === false) return false; return true; };
  const V = (x, y, z) => new T.Vector3(x, y, z), out = [];
  const ppl = []; sc.traverse(o => { if (o.parts && o.parts.torso && o.parts.armL && o.parts.legL && shown(o)) ppl.push(o); });
  const solids = []; sc.traverse(o => { if (o.userData && o.userData.solid && shown(o)) solids.push(new T.Box3().setFromObject(o)); });
  const sdBox = (q, h) => { const dx = Math.abs(q.x) - h.x, dy = Math.abs(q.y) - h.y, dz = Math.abs(q.z) - h.z; const o = Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)); return o + Math.min(Math.max(dx, dy, dz), 0); };
  const sdAABB = (p, b) => { const c = b.getCenter(V()), h = b.getSize(V()).multiplyScalar(.5); return sdBox(p.clone().sub(c), h); };
  const segSeg = (p1, q1, p2, q2) => {   // closest distance between two segments
    const d1 = q1.clone().sub(p1), d2 = q2.clone().sub(p2), r = p1.clone().sub(p2), a = d1.dot(d1), e = d2.dot(d2), f = d2.dot(r);
    let s, t; const c = d1.dot(r), b = d1.dot(d2), den = a * e - b * b;
    s = den > 1e-9 ? Math.min(1, Math.max(0, (b * f - c * e) / den)) : 0; t = (b * s + f) / e;
    if (t < 0) { t = 0; s = Math.min(1, Math.max(0, -c / a)); } else if (t > 1) { t = 1; s = Math.min(1, Math.max(0, (b - c) / a)); }
    return p1.clone().addScaledVector(d1, s).distanceTo(p2.clone().addScaledVector(d2, t)); };
  const wscale = o => { const s = V(); o.getWorldScale(s); return (s.x + s.y + s.z) / 3; };
  // body model of each person, all in world space
  const body = ppl.map(p => {
    const q = p.parts, sc0 = wscale(p), wp = p.getWorldPosition(V()), nm = p.name || p.qcName || `person@${wp.x.toFixed(1)},${wp.z.toFixed(1)}`;
    const tg = q.torso.geometry; if (!tg.boundingBox) tg.computeBoundingBox(); const th = tg.boundingBox.getSize(V()).multiplyScalar(.5);
    const sk = q.head.children[0], skR = (sk.geometry.parameters && sk.geometry.parameters.radius) || .24;
    const arm = n => { const piv = q[n], J = (piv.userData.jt && piv.userData.jt.J) || .29, r = ((piv.children[0].geometry.parameters || {}).radiusTop || .075) * sc0;
      return { n, S: piv.localToWorld(V(0, -.04, 0)), S2: piv.localToWorld(V(0, -.11, 0)), E: piv.localToWorld(V(0, -J, 0)), H: piv.children[1].getWorldPosition(V()), r, rh: .085 * sc0 }; };
    const leg = n => { const piv = q[n], J = (piv.userData.jt && piv.userData.jt.J) || .4; return { S: piv.localToWorld(V(0, -.08, 0)), E: piv.localToWorld(V(0, -J, 0)), F: piv.children[1].getWorldPosition(V()), r: .1 * sc0 }; };
    const c = q.torso.getWorldPosition(V()), vis = fr.intersectsSphere(new T.Sphere(c, 1.3 * sc0));
    return { p, nm, th, sk, skR, A: [arm('armL'), arm('armR')], G: [leg('legL'), leg('legR')], c, vis, sc0 };
  });
  const hit = (who, what, d) => { if (d > 0) out.push({ who, what, d: +d.toFixed(4) }); };
  const inTorso = (b, pt, r) => r - sdBox(b.p.parts.torso.worldToLocal(pt.clone()), b.th) * b.sc0;
  const inHead = (b, pt, r) => { const l = b.sk.worldToLocal(pt.clone()), s = V(); b.sk.getWorldScale(s); return r - (l.length() - b.skR) * Math.min(s.x, s.y, s.z); };
  const samples = (a, b, n) => { const l = []; for (let i = 0; i <= n; i++) l.push(a.clone().lerp(b, i / n)); return l; };
  for (const b of body) {
    if (!b.vis) continue;
    for (const a of b.A) {
      const up = samples(a.S2, a.E, 5).slice(2), fo = samples(a.E, a.H, 6);
      // own torso (the shoulder joint itself sits against it, so the top of the upper arm is skipped)
      let d = 0; for (const pt of up) d = Math.max(d, inTorso(b, pt, a.r)); hit(b.nm, a.n + ' upper→torso', d);
      d = 0; for (const pt of fo) d = Math.max(d, inTorso(b, pt, a.r * .95)); d = Math.max(d, inTorso(b, a.H, a.rh)); hit(b.nm, a.n + ' forearm/hand→torso', d);
      d = 0; for (const pt of [...up, ...fo]) d = Math.max(d, inHead(b, pt, a.r)); d = Math.max(d, inHead(b, a.H, a.rh)); hit(b.nm, a.n + '→head', d);
      d = 0; for (const g of b.G) { d = Math.max(d, a.r + g.r - segSeg(a.E, a.H, g.S, g.E), a.r + g.r - segSeg(a.E, a.H, g.E, g.F), a.rh + g.r - segSeg(a.H, a.H, g.S, g.E)); } hit(b.nm, a.n + '→legs', d);
      for (const o of body) if (o !== b && o.c.distanceTo(b.c) < 2.5 * b.sc0) {
        d = 0; for (const pt of [...up, ...fo]) d = Math.max(d, inTorso(o, pt, a.r), inHead(o, pt, a.r)); d = Math.max(d, inTorso(o, a.H, a.rh), inHead(o, a.H, a.rh)); hit(b.nm, a.n + '→' + o.nm, d); }
      d = 0; for (const s of solids) { for (const pt of fo) d = Math.max(d, a.r * .9 - sdAABB(pt, s)); d = Math.max(d, a.rh - sdAABB(a.H, s)); } hit(b.nm, a.n + '→prop', d);
    }
    const [l, r] = b.A; hit(b.nm, 'arm↔arm', Math.max(l.r + r.r - segSeg(l.E, l.H, r.E, r.H), l.r + r.r - segSeg(l.S2, l.E, r.E, r.H), l.r + r.r - segSeg(l.E, l.H, r.S2, r.E)));
    for (const o of body) if (o !== b && o.nm < b.nm + '~') { const dh = Math.hypot(o.c.x - b.c.x, o.c.z - b.c.z), dy = Math.abs(o.c.y - b.c.y); if (dy < .6 && b !== o && body.indexOf(o) > body.indexOf(b)) hit(b.nm, 'body↔' + o.nm, .44 * (b.sc0 + o.sc0) / 2 - dh); }
    { const hc = x => { const s = V(); x.sk.getWorldScale(s); return [x.sk.getWorldPosition(V()), x.skR * Math.min(s.x, s.y, s.z)]; }; const [hb, rb] = hc(b);   // head↔head, head↔torso between people
      for (const o of body) if (body.indexOf(o) > body.indexOf(b) && o.c.distanceTo(b.c) < 2.5 * b.sc0) { const [ho, ro] = hc(o);
        hit(b.nm, 'head↔head ' + o.nm, rb + ro - hb.distanceTo(ho)); hit(b.nm, 'head→torso ' + o.nm, inTorso(o, hb, rb * .9)); hit(o.nm, 'head→torso ' + b.nm, inTorso(b, ho, ro * .9)); } }
    let d = 0; for (const s of solids) d = Math.max(d, .14 * b.sc0 - sdAABB(b.c, s)); hit(b.nm, 'body→prop', d);
  }
  return out;
};


// ================= Kononnya Driver Grab: characters, cars, props, sets =================
const recolor = (p, map) => p.traverse(o => { if (o.isMesh && o.material && o.material.color) { const h = o.material.color.getHex(); if (map[h] !== undefined) { o.material = o.material.clone(); o.material.color.set(map[h]); } } });
const skinMeshes = (p, skin) => { const l = []; p.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === skin) l.push(o); }); return l; };
/** drain a face of colour: k 0..1 */
function paleRig(p, skin, to = 0xd8d4cc) { const ms = skinMeshes(p, skin), mats = new Map(); ms.forEach(o => { if (!mats.has(o.material)) mats.set(o.material, o.material.clone()); o.material = mats.get(o.material); });
  const a = new T.Color(skin), b = new T.Color(to); return k => mats.forEach(m => m.color.copy(a).lerp(b, k)); }

// ---------- people ----------
/** short side-parted adult hair */
function hairSide(h, HM) {
  const hr = h.children[2]; hr.scale.set(1.03, 1.1, 1.04);
  const f = K.mesh(new T.SphereGeometry(.12, 40, 24), HM, .05, .44, .15); f.scale.set(1.5, .34, .7); f.rotation.set(-.5, 0, -.2); h.add(f);
}
/** slicked-back glossy hair */
function hairSlick(h, col) {
  const GM = K.mat(col, { roughness: .22, metalness: .25 }), hr = h.children[2], bk = h.children[1];
  hr.material = GM; bk.material = GM; hr.scale.set(1.04, 1.08, 1.06); bk.scale.set(1.05, 1.08, 1.05);
  const f = K.mesh(new T.SphereGeometry(.16, 40, 24), GM, 0, .45, .06); f.scale.set(1.25, .36, 1.12); f.rotation.x = -.25; h.add(f);
}
/** HAZIQ: medium-brown skin, side-part, plain light-blue shirt, dark slacks, brown shoes, a cheap black plastic watch */
function haziq() {
  const p = boy({ skin: 0xb98058, hair: 0x15100c, top: 0x9cc0dc, bottom: 0x2b2e36, shoes: 0x4a3222 });
  hairSide(p.parts.head, K.mat(0x15100c, { roughness: .9 }));
  for (const sx of [-1, 1]) { const c = addC(p, box(.13, .055, .025, 0xa8cae4, sx * .075, 1.41, .152)); c.rotation.z = sx * .45; }
  p.add(box(.034, .58, .006, 0x8fb4d2, 0, 1.12, .152));
  for (let i = 0; i < 4; i++) { const b = addC(p, cyl(.009, .009, .005, 0xf2f2f2, 0, 1.33 - i * .14, .157, 12)); b.rotation.x = PI / 2; }
  p.add(box(.1, .09, .006, 0x8fb4d2, -.13, 1.27, .153));                       // pocket
  p.watch = cheapWatch(p.parts.armL);
  p.name = 'Haziq'; return p;
}
function cheapWatch(arm, x = -1) {
  const w = new T.Group(); w.position.set(0, -.535, 0); arm.add(w);
  const strap = K.mesh(new T.TorusGeometry(.069, .016, 10, 40), K.mat(0x1c1c1e, { roughness: .75 })); strap.rotation.x = PI / 2; strap.scale.set(1, 1, 1.1); w.add(strap);
  const face = new T.Group(); face.position.set(x * .078, 0, 0); face.rotation.y = x * PI / 2; w.add(face);
  face.add(box(.062, .06, .022, 0x222226, 0, 0, 0, { roughness: .5 }));
  const lcd = new T.Mesh(new T.PlaneGeometry(.044, .034), new T.MeshBasicMaterial({ map: canvasTex(128, 100, (g) => { g.fillStyle = '#8f9a84'; g.fillRect(0, 0, 128, 100); g.fillStyle = '#20241c'; g.font = '700 46px "DejaVu Sans Mono", monospace'; g.fillText('9:47', 12, 66); g.font = '700 16px Arial'; g.fillText('PM', 96, 30); }) }));
  lcd.position.z = .0115; face.add(lcd);
  for (const sx of [-1, 1]) face.add(box(.008, .014, .01, 0x3a3a3e, sx * .035, .012, 0));
  return w;
}
/** FIRDAUS: fair skin, glossy slicked-back hair, navy suit, white shirt, maroon tie, pocket square, silver watch */
function firdaus() {
  const p = boy({ skin: 0xe6c2a0, hair: 0x0c0a08, top: 0x1d2640, bottom: 0x1d2640, shoes: 0x0e0e10 });
  hairSlick(p.parts.head, 0x0c0a08);
  p.add(box(.16, .27, .008, 0xf4f4f2, 0, 1.295, .152));
  for (const sx of [-1, 1]) { const l = addC(p, box(.06, .34, .014, 0x18203a, sx * .085, 1.255, .158)); l.rotation.z = sx * .32; }
  p.add(box(.05, .045, .014, 0x7a1a28, 0, 1.405, .16)); const tie = addC(p, box(.048, .24, .01, 0x8a1e2e, 0, 1.27, .16)); tie.scale.x = 1;
  p.add(box(.07, .025, .008, 0xf4f4f2, -.15, 1.3, .156));
  for (let i = 0; i < 2; i++) p.add(cyl(.012, .012, .006, 0x0e121e, 0, .98 + i * .1, .155, 14)).children.slice(-1)[0].rotation.x = PI / 2;
  const w = new T.Group(); w.position.set(0, -.535, 0); p.parts.armL.add(w);
  const band = K.mesh(new T.TorusGeometry(.068, .014, 10, 40), K.mat(0xd8dade, { metalness: .9, roughness: .2 })); band.rotation.x = PI / 2; w.add(band);
  const fc = K.mesh(new T.CylinderGeometry(.033, .033, .02, 32), K.mat(0xd8dade, { metalness: .9, roughness: .2 }), -.078, 0, 0); fc.rotation.z = PI / 2; w.add(fc);
  p.name = 'Firdaus'; return p;
}
/** AINA: fair skin, long free dark-brown hair with soft waves, burgundy satin midi dress, gold earrings + necklace, red lips, lashes */
function aina() {
  const SKIN = 0xf0cdb2, HC = 0x2b1a12, DR = 0x8a1530;
  const p = boy({ skin: SKIN, hair: HC, top: DR, bottom: DR, shoes: 0x16101a, sleeve: 'short', shorts: true, s: [.93, .97, .93] });
  const q = p.parts, h = q.head, HM = K.mat(HC, { roughness: .55 }), HM2 = K.mat(0x3a2418, { roughness: .5 });
  // satin dress: soft skirt to mid-shin, a thin gold belt
  const DM = K.mat(DR, { roughness: .35, metalness: .15 });
  const skirt = K.mesh(new T.CylinderGeometry(.268, .36, .56, 56, 1, true), new T.MeshStandardMaterial({ color: DR, roughness: .35, metalness: .15, side: T.DoubleSide }), 0, .575, 0); skirt.scale.z = .72; p.add(skirt);
  const belt = K.mesh(new T.CylinderGeometry(.268, .268, .022, 56, 1, true), K.mat(0xd8b060, { metalness: .8, roughness: .3 }), 0, .855, 0); belt.scale.z = .62; p.add(belt);
  // hair
  const hr = h.children[2], bk = h.children[1]; hr.material = HM; bk.material = HM;
  hr.scale.set(1.03, 1.1, 1.05); bk.scale.set(1.1, 1.22, 1.1); bk.position.y = .2;
  for (const sx of [-1, 1]) { const e = K.mesh(new T.SphereGeometry(.09, 24, 16), HM, sx * .225, -.07, -.03); e.scale.set(.8, .75, 1.15); h.add(e); }   // soft ends on the shoulders
  for (const sx of [-1, 1]) { const c = K.mesh(new T.SphereGeometry(.1, 32, 24), HM, sx * .205, .12, .0); c.scale.set(.6, 1.95, 1.15); c.rotation.z = -sx * .06; h.add(c); }
  const mane = K.mesh(new T.SphereGeometry(.3, 48, 32), HM, 0, 1.33, -.165); mane.scale.set(.9, 1.36, .4); p.add(mane);
  for (let i = 0; i < 6; i++) { const w = K.mesh(new T.SphereGeometry(.07, 24, 16), i % 2 ? HM2 : HM, -.2 + i * .08, .97 + Math.abs(i - 2.5) * .02, -.2); w.scale.set(1, 1.3, .8); p.add(w); }
  // face: lashes + liner, red lips, blush, thin arched brows, earrings, necklace
  const ink = new T.MeshBasicMaterial({ color: 0x120c0c });
  q.eyes.forEach(e => e.scale.set(1.05, 1.15, 1));
  for (const sx of [-1, 1]) { const l = K.mesh(new T.TorusGeometry(.03, .0055, 6, 20, PI * .9), ink, sx * .085, .252, .229); l.rotation.z = PI * .05; h.add(l);
    const wg = K.mesh(new T.BoxGeometry(.02, .006, .008), ink, sx * .118, .262, .214); wg.rotation.z = sx * .5; wg.rotation.y = sx * .5; h.add(wg);
    const bl = new T.Mesh(new T.CircleGeometry(.028, 24), new T.MeshBasicMaterial({ color: 0xe88a8a, transparent: true, opacity: .22, depthWrite: false })); bl.position.set(sx * .13, .175, .199); bl.rotation.y = sx * .59; h.add(bl);
    const er = K.mesh(new T.SphereGeometry(.018, 16, 12), K.mat(0xe0b860, { metalness: .9, roughness: .2 }), sx * .228, .1, .02); h.add(er);
    const er2 = K.mesh(new T.SphereGeometry(.012, 16, 12), K.mat(0xe0b860, { metalness: .9, roughness: .2 }), sx * .228, .06, .02); h.add(er2); }
  q.mouth.material = new T.MeshBasicMaterial({ color: 0xb01c34 }); q.mouth.geometry = new T.SphereGeometry(.5, 24, 12).scale(.1, .026, .014);
  q.browL.scale.set(.85, .55, 1); q.browR.scale.set(.85, .55, 1); q.browL.position.y = q.browR.position.y = .335;
  const neck = K.mesh(new T.TorusGeometry(.1, .006, 8, 40), K.mat(0xe0b860, { metalness: .9, roughness: .2 }), 0, 1.445, .0); neck.rotation.x = PI / 2 + .25; p.add(neck);
  const pend = K.mesh(new T.SphereGeometry(.014, 16, 12), K.mat(0xf2f6ff, { metalness: .6, roughness: .05 }), 0, 1.415, .148); p.add(pend);
  // engagement ring on the left hand
  const ring = new T.Group(); ring.position.set(0, -.68, .07); q.armL.add(ring); ring.add(K.mesh(new T.TorusGeometry(.022, .006, 8, 24), K.mat(0xe0c070, { metalness: .9, roughness: .2 })));
  const gem = K.mesh(new T.OctahedronGeometry(.014, 0), new T.MeshStandardMaterial({ color: 0xffffff, metalness: .3, roughness: 0, emissive: 0xbfd8ff, emissiveIntensity: .6 }), 0, .025, 0); ring.add(gem);
  p.ring = ring; p.HC = HC; p.name = 'Aina'; return p;
}
/** a smug / sly face: k 0..1 */
{ const _r = P.reset; P.reset = g => { _r(g); const m = g.parts.mouth; if (!m) return; const b = m.userData.base || (m.userData.base = { s: m.scale.clone(), x: m.position.x, z: m.rotation.z }); m.scale.copy(b.s); m.position.x = b.x; m.rotation.z = b.z; }; }
function smirk(p, k, side = 1) { const q = p.parts; q.mouth.rotation.z = side * .32 * k; q.mouth.position.x = side * .02 * k; const m = q.mouth, u = m.userData; let sx = m.scale.x; if (u.smW !== undefined && Math.abs(sx - u.smW) < 1e-9) sx = u.smB; u.smB = sx; m.scale.x = u.smW = sx * (1 + .25 * k); // idempotent: never compounds frame to frame
  q.eyes.forEach(e => e.scale.y = 1 - .38 * k); (side > 0 ? q.browL : q.browR).rotation.z += side * .25 * k * (side > 0 ? -1 : 1); }
/** reunion guests: batik shirts, kurung + tudung, all different */
function batikTex(a, b, c) { return canvasTex(256, 256, (g) => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); const r = rng(a.length * 7 + b.length); g.strokeStyle = b; g.lineWidth = 6;
  for (let i = 0; i < 9; i++) { const x = r() * 256, y = r() * 256, s = 20 + r() * 30; g.beginPath(); for (let k = 0; k < 6; k++) { const an = k / 6 * 2 * PI; g.ellipse(x + Math.cos(an) * s * .6, y + Math.sin(an) * s * .6, s * .35, s * .16, an, 0, 2 * PI); } g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(x, y, s * .2, 0, 2 * PI); g.fill(); } }, [1, 1]); }
function guest(i) {
  const r = rng(300 + i * 17), skins = [0xc98d64, 0xe0ac84, 0x9a6440, 0xd9a27a, 0xb07a52, 0xe8c4a2];
  if (i % 3 === 1) { // lady in baju kurung + tudung
    const p = browsOn(mak()), cols = [[0x2f7a8a, 0x1f5a6a, 0xe8d8b8, 0xc8b898], [0x7a3f8a, 0x5a2a6a, 0xf0c8d8, 0xd8a8b8], [0x3a5f2f, 0x2a4a22, 0xe8e0c0, 0xc0b890], [0x8a2a3a, 0x6a1a2a, 0xf2e0c8, 0xd0b89a]][(i / 3 | 0) % 4];
    recolor(p, { 0x6a4fb0: cols[0], 0x4e3590: cols[1], 0xe07aa8: cols[2], 0xc2578a: cols[3], 0xd9a27a: skins[i % 6] }); return p;
  }
  const tops = [['#2f4a8a', '#e8c060', '#f2f2f2'], ['#8a3a2a', '#f2d8a0', '#2a2a2a'], ['#1f6a5a', '#f2f2e0', '#e8a040'], ['#5a2a6a', '#e8c0f0', '#f2e060'], ['#2a2a2e', '#c8a040', '#e8e8e8']][i % 5];
  const p = boy({ skin: skins[i % 6], hair: 0x15110e, top: 0xffffff, bottom: [0x2a2a30, 0x3a3428, 0x1f2a3a][i % 3], shoes: 0x1a1414, style: ['short', 'buzz', 'quiff', 'short', 'mop'][i % 5], glasses: i % 4 === 2 });
  const bm = new T.MeshStandardMaterial({ map: batikTex(...tops), roughness: .85 }); p.parts.torso.material = bm; [p.parts.armL, p.parts.armR].forEach(a => { [0, 2, 3].forEach(k => a.children[k].material = bm); a.userData.sh && (a.userData.sh.material = bm); });
  if (i % 4 === 3) p.parts.head.add(box(.16, .03, .03, 0x15110e, 0, .17, .235));      // moustache
  p.scale.setScalar(.96 + r() * .08); return p;
}

// ---------- cars (shape-extruded bodies, side profile x = 0 rear .. L front; the car faces +z when built) ----------
let _env = null;
/** a soft night-street reflection environment for paint, chrome and glass (built once) */
function carEnv() { if (_env) return _env;
  const tex = canvasTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a3450'); gr.addColorStop(.47, '#8a90a8'); gr.addColorStop(.5, '#3a3a42'); gr.addColorStop(1, '#101014'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff4dc'; for (let i = 0; i < 8; i++) g.fillRect(i * 128 + 30, 120, 60, 22); g.fillStyle = '#ffffff'; g.fillRect(0, 40, w, 10); g.fillStyle = 'rgba(255,220,170,.8)'; g.fillRect(0, 230, w, 6); });
  tex.mapping = T.EquirectangularReflectionMapping; const pm = new T.PMREMGenerator(K.renderer); _env = pm.fromEquirectangular(tex).texture; pm.dispose(); return _env; }
function envAll(o, k = 1) { o.traverse(m => { if (m.isMesh && m.material && (m.material.isMeshStandardMaterial)) { m.material.envMap = carEnv(); m.material.envMapIntensity = k; m.material.needsUpdate = true; } }); return o; }
const GLASS = () => new T.MeshStandardMaterial({ color: 0x0c1016, roughness: .08, metalness: .6, side: T.DoubleSide });
function extr(shape, depth, bevel, mat, seg = 24) {
  const g = new T.ExtrudeGeometry(shape, { depth: depth - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 5, curveSegments: seg });
  g.translate(0, 0, -(depth - 2 * bevel) / 2); g.computeVertexNormals(); return new T.Mesh(g, mat);
}
function flatShape(pts) { const s = new T.Shape(); s.moveTo(...pts[0]); pts.slice(1).forEach(p => p.length === 2 ? s.lineTo(...p) : s.quadraticCurveTo(...p)); return s; }
/** lean the cabin in (tumblehome): bake each tagged mesh into body space and narrow z linearly with height above y0 (linear keeps flat faces flat) */
function taper(body, y0, k) { body.children.slice().forEach(m => { if (!m.isMesh || !m.userData.tp) return; m.updateMatrix(); const g = m.geometry.clone(); g.applyMatrix4(m.matrix); const pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); pa.setZ(i, pa.getZ(i) * (1 - k * Math.max(0, y - y0))); } g.computeVertexNormals(); m.geometry = g; m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.quaternion.identity(); m.scale.set(1, 1, 1); }); }
const TP = (m) => { m.userData.tp = true; return m; };
/** glass quad between two profile points, across width w, on the outside of the cabin */
function slopeGlass(a, b, w, m, off = .012) {   // a -> b must run so the outside is on the right (normal = (dy, -dx))
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), X = V3(dx / len, dy / len, 0), Y = V3(0, 0, 1), N = V3(dy / len, -dx / len, 0);
  const q = new T.Mesh(new T.PlaneGeometry(len, w), m); q.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, N)); q.position.set((a[0] + b[0]) / 2 + N.x * off, (a[1] + b[1]) / 2 + N.y * off, 0); return q;
}
function wheel(r, w, rimCol, spokes, dark = false) {
  const g = new T.Group(), tyre = K.mesh(new T.CylinderGeometry(r, r, w, 48), K.mat(0x141416, { roughness: .9 })); tyre.rotation.x = PI / 2; g.add(tyre);
  const sw = K.mesh(new T.TorusGeometry(r * .82, r * .1, 12, 48), K.mat(0x1c1c1f, { roughness: .8 })); g.add(sw); sw.position.z = w / 2 - .01;
  const rimM = K.mat(rimCol, { metalness: .85, roughness: .25 });
  const rim = K.mesh(new T.CylinderGeometry(r * .68, r * .68, .03, 40), dark ? K.mat(0x2a2a2e, { metalness: .5, roughness: .5 }) : K.mat(0x2a2c30, { metalness: .4, roughness: .5 })); rim.rotation.x = PI / 2; rim.position.z = w / 2 - .005; g.add(rim);
  const lip = K.mesh(new T.TorusGeometry(r * .68, r * .035, 8, 48), rimM); lip.position.z = w / 2 + .01; g.add(lip);
  for (let i = 0; i < spokes; i++) { const s = K.mesh(new T.BoxGeometry(r * .62, r * (spokes > 6 ? .07 : .14), .03), rimM); s.position.set(Math.cos(i / spokes * 2 * PI) * r * .33, Math.sin(i / spokes * 2 * PI) * r * .33, w / 2 + .012); s.rotation.z = i / spokes * 2 * PI; g.add(s); }
  g.add(K.mesh(new T.CylinderGeometry(r * .14, r * .14, .04, 24), rimM).rotateX(PI / 2).translateY(w / 2 + .02));
  return g;
}
function placeWheels(c, L, W, xs, r, w, rimCol, spokes) { const ws = []; for (const x of xs) for (const sz of [-1, 1]) { const wh = wheel(r, w, rimCol, spokes); wh.position.set(x, r, sz * (W / 2 - w / 2 - .02)); if (sz < 0) wh.rotation.y = PI; c.add(wh); ws.push(wh); } return ws; }
function roundelTex() { return canvasTex(256, 256, (g) => { g.fillStyle = '#0d0d0f'; g.beginPath(); g.arc(128, 128, 124, 0, 2 * PI); g.fill(); g.strokeStyle = '#c8ccd2'; g.lineWidth = 8; g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 70, 0, 2 * PI); g.fill(); g.fillStyle = '#2a76c8'; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 70, -PI / 2, 0); g.closePath(); g.fill(); g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 70, PI / 2, PI); g.closePath(); g.fill();
  g.strokeStyle = '#c8ccd2'; g.lineWidth = 5; g.beginPath(); g.arc(128, 128, 70, 0, 2 * PI); g.stroke();
  g.fillStyle = '#ffffff'; g.font = '700 40px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; [['B', -.62], ['M', 0], ['W', .62]].forEach(([c, a]) => { g.save(); g.translate(128 + Math.sin(a) * 97, 128 - Math.cos(a) * 97); g.rotate(a); g.fillText(c, 0, 0); g.restore(); }); }); }
function decal(tex, w, h, opt = {}) { return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial(Object.assign({ map: tex, transparent: true, roughness: .3, metalness: .2 }, opt))); }
function plateTex(txt) { return canvasTex(400, 100, (g) => { g.fillStyle = '#0c0c0e'; g.fillRect(0, 0, 400, 100); g.strokeStyle = '#e8e8e8'; g.lineWidth = 6; g.strokeRect(6, 6, 388, 88); g.fillStyle = '#f2f2f2'; g.font = '700 62px Arial'; g.textAlign = 'center'; g.fillText(txt, 200, 74); }); }
/** in car space (x along length, y up, z across): a front/rear face item facing ±x */
function faceX(o, x, y, z, dir = 1) { o.position.set(x, y, z); o.rotation.y = dir * PI / 2; return o; }
/** Perodua Myvi, 1st generation (2005–2011): short tall rounded hatch, swept-back headlamps reaching onto the wings, small upper grille, big lower intake, tall rear lamps by the hatch, roof spoiler, black B-pillars */
function myvi(col = 0xa8acb2, faded = true) {
  const L = 3.85, W = 1.9, c = new T.Group(), body = new T.Group(); c.add(body);
  const PM = new T.MeshStandardMaterial({ color: col, roughness: faded ? .62 : .3, metalness: faded ? .35 : .55 }), GM = GLASS();
  const shp = flatShape([[.2, .3], [.08, .48], [.0, .75, .03, 1.02], [.1, 1.12], [L - 1.05, 1.05], [L - .45, 1.02, L - .14, .86], [L + .03, .68, L - .02, .48], [L - .1, .3]]);
  shp.lineTo(L - .42, .3); shp.absarc(L - .8, .34, .4, 0, PI, false); shp.lineTo(1.14, .3); shp.absarc(.76, .34, .4, 0, PI, false); shp.lineTo(.2, .3);
  body.add(extr(shp, W, .09, PM));
  const cab = flatShape([[L - 1.08, 1.04], [L - 1.4, 1.38, L - 1.9, 1.68], [L - 2.3, 1.76, .7, 1.74], [.42, 1.73, .3, 1.6], [.1, 1.12]]);
  const cm = TP(extr(cab, W * .9, .24, PM)); body.add(cm);
  const Wc = W * .9;
  // glass: windscreen, rear glass, side windows (front door, rear door, quarter) split by black pillars
  body.add(TP(slopeGlass([L - 1.16, 1.1], [L - 1.84, 1.63], Wc - .46, GM, .06)));
  body.add(TP(slopeGlass([.33, 1.56], [.112, 1.2], Wc - .5, GM)));
  const side = flatShape([[L - 1.2, 1.12], [L - 1.84, 1.6], [.7, 1.66], [.42, 1.65, .34, 1.52], [.2, 1.16]]);
  for (const sz of [-1, 1]) { const m = TP(new T.Mesh(new T.ShapeGeometry(side, 16), GM)); m.position.z = sz * (Wc / 2 + .004); body.add(m);
    for (const px of [1.78, .78]) body.add(TP(box(.11, .56, .012, 0x101012, px, 1.4, sz * (Wc / 2 + .01))));
    const dh = box(.12, .03, .02, 0x2a2a2e, 2.25, 1.0, sz * (W / 2 + .005)); body.add(dh); body.add(box(.12, .03, .02, 0x2a2a2e, 1.25, 1.02, sz * (W / 2 + .005)));
    const mir = K.mesh(new T.SphereGeometry(.09, 20, 14), PM, L - 1.25, 1.18, sz * (W / 2 + .07)); mir.scale.set(.7, .65, 1); body.add(mir);
    // swept headlamp (front corner, wraps onto the wing)
    const hf = K.mesh(new T.SphereGeometry(.3, 32, 20), new T.MeshStandardMaterial({ color: 0xeef2f4, roughness: .05, metalness: .3, emissive: 0xfff4d8, emissiveIntensity: .3 }), L - .2, .84, sz * .68); hf.scale.set(.7, .3, .55); hf.rotation.y = sz * .45; body.add(hf);
    body.add(K.mesh(new T.SphereGeometry(.05, 16, 12), K.mat(0xff9a20, { emissive: 0xff8a10, emissiveIntensity: .4 }), L - .38, .84, sz * .8));
    // tall rear lamp beside the hatch
    const tl = box(.05, .42, .2, 0xc0141c, .045, 1.1, sz * .78, { emissive: 0x6a0408, emissiveIntensity: .5, roughness: .2 }); body.add(tl); body.add(box(.05, .12, .2, 0xe8e8e8, .05, .86, sz * .78, { roughness: .2 }));
  }
  body.add(box(.03, .07, .5, 0x16161a, L - .02, .82, 0)); const logo = K.mesh(new T.CylinderGeometry(.045, .045, .02, 24), K.mat(0xd8dade, { metalness: .9, roughness: .2 }), L - .005, .83, 0); logo.rotation.z = PI / 2; body.add(logo);
  body.add(box(.04, .22, 1.0, 0x141418, L - .04, .52, 0)); body.add(box(.03, .06, .26, 0x2a2a2e, L - .05, .38, .62)); body.add(box(.03, .06, .26, 0x2a2a2e, L - .05, .38, -.62));
  const sp = K.mesh(new T.BoxGeometry(.3, .05, W * .62), PM, .46, 1.74, 0); sp.rotation.z = .12; body.add(sp);
  body.add(faceX(decal(plateTex('WKJ 4291'), .42, .1, { roughness: .4 }), L + .01, .5, 0, 1)); body.add(faceX(decal(plateTex('WKJ 4291'), .42, .1), -.005, .6, 0, -1));
  body.add(box(.05, .18, 1.5, 0x2a2a2e, .02, .4, 0));
  if (faded) { // dents + faded clearcoat patches on the roof and bonnet
    const fm = new T.MeshStandardMaterial({ color: 0xc8ccd0, roughness: .95, transparent: true, opacity: .35, depthWrite: false });
    const f1 = new T.Mesh(new T.CircleGeometry(.3, 24), fm); f1.rotation.x = -PI / 2; f1.position.set(1.5, 1.755, .1); f1.scale.set(1.6, 1, 1); body.add(f1);
    const f2 = new T.Mesh(new T.CircleGeometry(.3, 24), fm); f2.rotation.x = -PI / 2; f2.rotation.z = .1; f2.position.set(L - .7, 1.04, -.3); body.add(f2);
    const dent = new T.Mesh(new T.CircleGeometry(.12, 20), new T.MeshStandardMaterial({ color: 0x6a6e74, roughness: .9, transparent: true, opacity: .5 })); dent.position.set(1.5, .62, W / 2 + .004); body.add(dent);
    const scr = box(.5, .008, .004, 0x5a5e64, 2.3, .78, W / 2 + .004); scr.rotation.z = .05; body.add(scr);
  }
  taper(body, 1.05, .3);
  c.wheels = placeWheels(body, L, W, [.76, L - .8], .33, .24, 0xb8bcc2, 5);
  c.wheels.forEach(w => w.children[2].material = K.mat(0x9a9ea6, { metalness: .7, roughness: .3 }));
  body.position.x = -L / 2; const out = new T.Group(); c.rotation.y = -PI / 2; out.add(c); out.L = L; out.W = W; out.body = body; envAll(out); return out;
}
/** BMW 5 Series (G30): long low sedan, long bonnet, big chrome-framed kidney grille, LED twin-ring headlamps that meet the grille, Hofmeister kink, L-shaped tail lamps, roundel on bonnet + boot */
function bmw5(col = 0x0c0e12, sedanOnly = false) {
  const L = 5.65, W = 2.1, c = new T.Group(), body = new T.Group(); c.add(body);
  const PM = new T.MeshPhysicalMaterial({ color: col === 0x0c0e12 ? 0x2a303c : col, roughness: .3, metalness: .3, clearcoat: 1, clearcoatRoughness: .05 }), GM = GLASS(), CH = K.mat(0xe2e4e8, { metalness: 1, roughness: .12 });
  const shp = flatShape([[.25, .32], [.07, .48], [.0, .76, .05, .98], [.12, 1.06], [1.05, 1.1], [L - 1.62, 1.08], [L - .45, 1.0, L - .1, .92], [L + .02, .82, L - .01, .56], [L - .06, .4, L - .3, .32]]);
  shp.lineTo(L - .52, .32); shp.absarc(L - 1.0, .4, .47, 0, PI, false); shp.lineTo(1.66, .32); shp.absarc(1.2, .4, .47, 0, PI, false); shp.lineTo(.25, .32);
  body.add(extr(shp, W, .1, PM));
  const cab = flatShape([[1.1, 1.08], [2.3, 1.62], [2.75, 1.7, 3.1, 1.64], [L - 1.72, 1.08]]);
  const Wc = W * .86; body.add(TP(extr(cab, Wc, .2, PM)));
  body.add(TP(slopeGlass([L - 1.78, 1.12], [3.12, 1.6], Wc - .42, GM, .05)));
  body.add(TP(slopeGlass([2.26, 1.58], [1.17, 1.1], Wc - .42, GM, .05)));
  // side glass with the Hofmeister kink at the rear lower corner
  const dlo = flatShape([[L - 1.92, 1.15], [3.12, 1.56], [2.75, 1.62, 2.3, 1.56], [1.72, 1.36, 1.58, 1.2], [1.78, 1.15]]);
  const trim = flatShape([[L - 1.98, 1.13], [3.13, 1.59], [2.75, 1.65, 2.28, 1.59], [1.68, 1.38, 1.53, 1.19], [1.76, 1.12]]);
  for (const sz of [-1, 1]) {
    const zz = sz * (Wc / 2 + .004);
    const t = TP(new T.Mesh(new T.ShapeGeometry(trim, 20), new T.MeshStandardMaterial({ color: 0xd8dade, metalness: 1, roughness: .15, side: T.DoubleSide }))); t.position.z = zz; body.add(t);
    const g = TP(new T.Mesh(new T.ShapeGeometry(dlo, 20), new T.MeshStandardMaterial({ color: 0x0c1016, roughness: .06, metalness: .7, side: T.DoubleSide }))); g.position.z = zz + sz * .002; body.add(g);
    body.add(TP(box(.1, .46, .012, 0x0c0d10, 2.85, 1.36, sz * (Wc / 2 + .009))));
    for (const x of [3.6, 2.2]) body.add(box(.16, .03, .02, 0xd8dade, x, 1.0, sz * (W / 2 + .005), { metalness: 1, roughness: .15 }));
    const mir = K.mesh(new T.SphereGeometry(.1, 20, 14), PM, L - 1.68, 1.2, sz * (W / 2 + .08)); mir.scale.set(.75, .6, 1); body.add(mir);
    body.add(box(2.6, .015, .01, 0x1a1c22, 2.6, .72, sz * (W / 2 + .003), { roughness: .4 }));                         // shoulder crease shadow
    // headlamp: dark housing, two LED rings, a light bar into the grille
    const hz = sz * .66, hx = L - .03, hy = .8;
    const hh = box(.06, .13, .44, 0x0c0d12, hx - .03, hy, hz, { roughness: .1, metalness: .6 }); hh.rotation.y = -sz * .12; body.add(hh);
    for (const dz of [-.1, .1]) { const ring = K.mesh(new T.TorusGeometry(.045, .01, 10, 32), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xeaf4ff, emissiveIntensity: 2.2 })); faceX(ring, hx + .03 + (dz * sz > 0 ? 1 : 0) * .0, hy, hz + dz * sz + sz * .02, 1); ring.position.x += (dz * sz) * sz * -.12 * .0 + .02; ring.position.x -= Math.abs(dz + .1) * .35 * 0; body.add(ring); }
    const bar = box(.02, .016, .2, 0xffffff, hx + .015, hy + .055, sz * .5, { emissive: 0xeaf4ff, emissiveIntensity: 2 }); bar.rotation.y = -sz * .2; body.add(bar);
    // kidney grille half
    const kz = sz * .21, kf = new T.Shape(); const kw = .32, kh = .24; kf.moveTo(-kw / 2 + .05, -kh / 2); kf.lineTo(kw / 2 - .03, -kh / 2); kf.quadraticCurveTo(kw / 2, -kh / 2, kw / 2, -kh / 2 + .05); kf.lineTo(kw / 2, kh / 2 - .03); kf.quadraticCurveTo(kw / 2, kh / 2, kw / 2 - .04, kh / 2);
    kf.lineTo(-kw / 2 + .08, kh / 2); kf.quadraticCurveTo(-kw / 2, kh / 2, -kw / 2, kh / 2 - .06); kf.lineTo(-kw / 2, -kh / 2 + .03); kf.quadraticCurveTo(-kw / 2, -kh / 2, -kw / 2 + .05, -kh / 2);
    if (!sedanOnly) {
      const kg = new T.Group(); faceX(kg, L + .015, .76, kz, 1); if (sz < 0) kg.scale.x = -1; body.add(kg);
      kg.add(new T.Mesh(new T.ShapeGeometry(kf, 16), K.mat(0x08090b, { roughness: .4 })));
      const fr = new T.Mesh(new T.ExtrudeGeometry(kf, { depth: .02, bevelEnabled: false, curveSegments: 16 }), CH); fr.scale.set(1.08, 1.08, 1); fr.position.z = -.012; kg.add(fr);
      const inner = new T.Mesh(new T.ShapeGeometry(kf, 16), K.mat(0x050507, { roughness: .5 })); inner.position.z = .012; inner.scale.set(.92, .9, 1); kg.add(inner);
      for (let i = 0; i < 7; i++) kg.add(box(.012, .2, .012, 0xc8ccd2, -.12 + i * .04, 0, .02, { metalness: 1, roughness: .2 }));
    }
    // L-shaped tail lamp
    const tl1 = box(.06, .1, .38, 0xa0080e, .03, .98, sz * .76, { emissive: 0xc00810, emissiveIntensity: 1.1, roughness: .15 }); body.add(tl1);
    const tl2 = box(.06, .2, .09, 0xa0080e, .03, .9, sz * .91, { emissive: 0xc00810, emissiveIntensity: 1.1, roughness: .15 }); body.add(tl2);
    body.add(box(.05, .06, .3, 0x16080a, .04, .9, sz * .72, { roughness: .2 }));
    body.add(box(.04, .05, .18, 0x0c0c0e, L - .04, .45, sz * .74));                                                    // fog/air curtain
  }
  body.add(box(.04, .13, .9, 0x0a0a0c, L - .03, .46, 0)); body.add(box(.02, .012, .9, 0xd8dade, L - .015, .53, 0, { metalness: 1, roughness: .15 }));
  if (!sedanOnly) {
    const rd = decal(roundelTex(), .14, .14, { roughness: .2, metalness: .4 }); rd.position.set(L - .3, .968, 0); rd.rotation.order = 'YXZ'; rd.rotation.set(-1.32, PI / 2, 0); body.add(rd);
    const rr2 = faceX(decal(roundelTex(), .1, .1), -.01, 1.0, 0, -1); body.add(rr2);
  }
  body.add(faceX(decal(plateTex('VJF 88'), .46, .11, { roughness: .4 }), L + .025, .5, 0, 1)); body.add(faceX(decal(plateTex('VJF 88'), .46, .11), -.012, .75, 0, -1));
  body.add(box(.03, .035, .9, 0xd8dade, -.01, .9, 0, { metalness: 1, roughness: .15 }));
  for (const sz of [-1, 1]) body.add(cyl(.045, .045, .04, 0xc8ccd2, .02, .38, sz * .55, 20, { metalness: 1 })).children.slice(-1)[0].rotation.z = PI / 2;   // exhaust
  taper(body, 1.08, .42);
  c.wheels = placeWheels(body, L, W, [1.2, L - 1.0], .4, .27, 0xc8ccd2, 10);
  body.position.x = -L / 2; const out = new T.Group(); c.rotation.y = -PI / 2; out.add(c); out.L = L; out.W = W; out.body = body; envAll(out, 1.2); return out;
}

// ---------- props ----------
/** BMW key fob: black gloss rounded body, chrome side band, roundel at the top, three buttons (lock, unlock, boot), small ring. s scales it up for the blocky hands */
function bmwKey(s = 1.9) {
  const g = new T.Group(), w = .04 * s, h = .072 * s, d = .014 * s, r = .016 * s;
  const sh = new T.Shape(); sh.moveTo(-w / 2 + r, -h / 2); sh.lineTo(w / 2 - r, -h / 2); sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); sh.lineTo(w / 2, h / 2 - r * 1.4); sh.quadraticCurveTo(w / 2, h / 2, w / 2 - r * 1.4, h / 2);
  sh.lineTo(-w / 2 + r * 1.4, h / 2); sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r * 1.4); sh.lineTo(-w / 2, -h / 2 + r); sh.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const bodyG = new T.ExtrudeGeometry(sh, { depth: d * .6, bevelEnabled: true, bevelThickness: d * .2, bevelSize: d * .18, bevelSegments: 6, curveSegments: 20 }); bodyG.translate(0, 0, -d * .3);
  g.add(new T.Mesh(bodyG, new T.MeshPhysicalMaterial({ color: 0x08080a, roughness: .12, metalness: .3, clearcoat: 1, clearcoatRoughness: .05 })));
  const bandG = new T.ExtrudeGeometry(sh, { depth: d * .3, bevelEnabled: false, curveSegments: 20 }); bandG.translate(0, 0, -d * .15); const band = new T.Mesh(bandG, K.mat(0xdfe2e6, { metalness: 1, roughness: .12 })); band.scale.set(1.045, 1.03, 1); g.add(band);
  const rd = decal(roundelTex(), w * .5, w * .5, { roughness: .2, metalness: .3 }); rd.position.set(0, h * .3, d * .52); g.add(rd);
  const icons = ['lock', 'unlock', 'boot'];
  icons.forEach((ic, i) => { const b = K.mesh(new T.CylinderGeometry(w * .16, w * .16, d * .14, 24), K.mat(0x1a1a1e, { roughness: .35 }), 0, h * (.02 - i * .17), d * .5); b.rotation.x = PI / 2; b.scale.set(1.5, 1, 1); g.add(b);
    const t = decal(canvasTex(64, 64, (c) => { c.strokeStyle = '#c8ccd2'; c.fillStyle = '#c8ccd2'; c.lineWidth = 5; if (ic === 'boot') { c.beginPath(); c.moveTo(14, 40); c.lineTo(22, 24); c.lineTo(48, 24); c.lineTo(52, 40); c.closePath(); c.stroke(); } else { c.strokeRect(22, 30, 20, 18); c.beginPath(); c.arc(32, 30, 8, PI, ic === 'lock' ? 0 : -.6 * PI); c.stroke(); } }), w * .22, w * .22, { roughness: .4 }); t.position.set(0, h * (.02 - i * .17), d * .58); g.add(t); });
  const ring = K.mesh(new T.TorusGeometry(.012 * s, .0022 * s, 8, 24), K.mat(0xd8dade, { metalness: 1, roughness: .15 }), 0, h / 2 + .01 * s, 0); ring.rotation.y = PI / 2; g.add(ring);
  envAll(g, .8); return g;
}
/** a straight glass of plain water; level 0..1 */
function waterGlass() {
  const g = new T.Group();
  g.add(K.mesh(new T.CylinderGeometry(.05, .042, .15, 32, 1, true), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, metalness: 0, transmission: .9, transparent: true, opacity: .35, side: T.DoubleSide }), 0, .075, 0));
  g.add(K.mesh(new T.CylinderGeometry(.042, .042, .01, 32), new T.MeshStandardMaterial({ color: 0xdfe8f0, transparent: true, opacity: .4 }), 0, .005, 0));
  const wm = new T.MeshStandardMaterial({ color: 0xb8d8f0, transparent: true, opacity: .55, roughness: .05 }), w = K.mesh(new T.CylinderGeometry(.047, .043, .12, 32), wm, 0, .065, 0); g.add(w); g.water = w; return g;
}

// ---------- sets ----------
function carpetTex() { return canvasTex(512, 512, (g) => { g.fillStyle = '#5a1820'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(214,170,90,.45)'; g.lineWidth = 5;
  for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 128) { g.beginPath(); g.moveTo(x + 64, y + 14); g.lineTo(x + 114, y + 64); g.lineTo(x + 64, y + 114); g.lineTo(x + 14, y + 64); g.closePath(); g.stroke(); g.beginPath(); g.arc(x + 64, y + 64, 14, 0, 2 * PI); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 4000; i++) g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); }, [8, 8]); }
function bannerTex() { return canvasTex(1600, 560, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#0e1a3a'); gr.addColorStop(1, '#1d0e2e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#d8b060'; g.lineWidth = 10; g.strokeRect(24, 24, w - 48, h - 48); g.fillStyle = '#d8b060'; g.textAlign = 'center';
  g.font = '700 64px "Liberation Serif", serif'; g.fillText('M A J L I S   R E U N I O N', w / 2, 150); g.font = '900 170px Inter, Arial'; g.fillStyle = '#ffffff'; g.fillText('10 TAHUN', w / 2, 330);
  g.font = '700 70px Inter, Arial'; g.fillStyle = '#d8b060'; g.fillText('5 SAINS 1  ·  KELAS 2016', w / 2, 440); g.font = '500 40px Inter, Arial'; g.fillStyle = '#c8c0d8'; g.fillText('SMK SERI PERMATA', w / 2, 505); }); }
/** hotel ballroom: dark red carpet, round tables in white cloth, chandeliers, stage + banner at z -7. The open floor in the middle (x ±2, z -3..4) is where people stand. */
function dewan() {
  const scene = new T.Scene(); scene.background = new T.Color(0x120c0e); scene.fog = new T.Fog(0x120c0e, 14, 34);
  scene.add(new T.HemisphereLight(0xffe0c0, 0x2a1418, .85)); scene.add(new T.AmbientLight(0xffe8d0, .18));
  const d = new T.DirectionalLight(0xfff0dc, 1.5); d.position.set(3, 9, 6); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.radius = 5; d.shadow.bias = -.0005; d.shadow.normalBias = .03; Object.assign(d.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: .5, far: 40 }); scene.add(d, d.target);
  const fl = K.mesh(new T.PlaneGeometry(26, 26), new T.MeshStandardMaterial({ map: carpetTex(), roughness: .95 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  const WC = 0x3a2a26; scene.add(box(26, 7, .3, WC, 0, 3.5, -8.2)); scene.add(box(.3, 7, 26, WC, -9, 3.5, 0)); scene.add(box(.3, 7, 26, WC, 9, 3.5, 0)); scene.add(box(26, 7, .3, WC, 0, 3.5, 9));
  scene.add(box(26, .3, 26, 0x1e1416, 0, 6.6, 0));
  for (const sx of [-1, 1]) for (let z = -6; z <= 6; z += 3) { scene.add(box(.06, 4.6, .7, 0x5a4234, sx * 8.82, 2.6, z)); const sc = glowSprite(1.1, '255,200,140', .55); sc.position.set(sx * 8.7, 2.6, z + 1.5); scene.add(sc); scene.add(box(.08, .3, .18, 0xd8b060, sx * 8.82, 2.6, z + 1.5, { emissive: 0xffc880, emissiveIntensity: 1.2 })); }
  // stage + banner
  scene.add(box(8, .45, 2.6, 0x2a1a1c, 0, .225, -6.8)); scene.add(box(8.1, .04, 2.64, 0xd8b060, 0, .45, -6.8, { metalness: .7, roughness: .3 }));
  const ban = new T.Mesh(new T.PlaneGeometry(6.4, 2.24), new T.MeshBasicMaterial({ map: bannerTex(), toneMapped: false })); ban.position.set(0, 2.75, -8.0); scene.add(ban);
  scene.add(box(6.6, 2.44, .06, 0xd8b060, 0, 2.75, -8.06, { metalness: .7, roughness: .3 }));
  for (const sx of [-1, 1]) { const dr = box(.9, 4.6, .12, 0x6a1420, sx * 3.9, 2.6, -7.95, { roughness: .8 }); scene.add(dr); }
  const mic = new T.Group(); mic.position.set(1.4, .45, -6.3); scene.add(mic); mic.add(cyl(.015, .015, 1.25, 0x18181c, 0, .62, 0, 12)); mic.add(cyl(.18, .18, .03, 0x18181c, 0, .015, 0, 24));
  // tables
  const tables = [];
  const tpos = [[-5.2, -3.6], [-5.6, .2], [-5.0, 4.0], [5.2, -3.6], [5.6, .2], [5.0, 4.0], [-2.8, 6.6], [2.8, 6.6], [-3.2, -6.0], [3.2, -6.0]];
  for (const [x, z] of tpos) {
    const t = new T.Group(); t.position.set(x, 0, z); scene.add(t); tables.push(t);
    t.add(K.mesh(new T.CylinderGeometry(1.02, 1.08, .82, 48, 1, true), new T.MeshStandardMaterial({ color: 0xf4efe6, roughness: .8, side: T.DoubleSide }), 0, .41, 0));
    t.add(K.mesh(new T.CylinderGeometry(1.02, 1.02, .03, 48), K.mat(0xf8f4ec, { roughness: .8 }), 0, .835, 0));
    t.add(K.mesh(new T.CylinderGeometry(.06, .09, .34, 16), K.mat(0xd8b060, { metalness: .8, roughness: .25 }), 0, 1.02, 0));
    for (let i = 0; i < 7; i++) { const f = K.mesh(new T.SphereGeometry(.06, 12, 8), K.mat([0xe84a5a, 0xf2f2f2, 0xf0b0c0][i % 3]), Math.cos(i) * .08, 1.22 + (i % 3) * .03, Math.sin(i) * .08); t.add(f); }
    const cg = glowSprite(.5, '255,200,140', .5); cg.position.set(.25, .95, .1); t.add(cg);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + .2; const gl = K.mesh(new T.CylinderGeometry(.035, .03, .12, 16), new T.MeshStandardMaterial({ color: 0xe8f0f8, transparent: true, opacity: .45, roughness: .05 }), Math.cos(a) * .72, .91, Math.sin(a) * .72); t.add(gl);
      const pl = K.mesh(new T.CylinderGeometry(.14, .12, .02, 24), K.mat(0xffffff, { roughness: .4 }), Math.cos(a + .2) * .7, .86, Math.sin(a + .2) * .7); t.add(pl); }
  }
  // chandeliers
  for (const [x, z] of [[0, -3], [0, 3], [-5.4, 0], [5.4, 0]]) {
    const ch = new T.Group(); ch.position.set(x, 5.6, z); scene.add(ch);
    ch.add(cyl(.01, .01, 1.0, 0xd8b060, 0, .5, 0, 6));
    for (let k = 0; k < 3; k++) { const ring = K.mesh(new T.TorusGeometry(.55 - k * .15, .02, 8, 40), K.mat(0xd8b060, { metalness: .8, roughness: .2 }), 0, -k * .22, 0); ring.rotation.x = PI / 2; ch.add(ring);
      for (let i = 0; i < 12 - k * 3; i++) { const a = i / (12 - k * 3) * 2 * PI; const cr = K.mesh(new T.OctahedronGeometry(.05, 0), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe0b0, emissiveIntensity: 1.2, roughness: 0, metalness: .2 }), Math.cos(a) * (.55 - k * .15), -k * .22 - .08, Math.sin(a) * (.55 - k * .15)); cr.scale.y = 1.8; ch.add(cr); } }
    const gs = glowSprite(2.6, '255,220,170', .55); gs.position.y = -.25; ch.add(gs);
    const pl = new T.PointLight(0xffd8a8, 12, 11, 1.4); pl.position.set(x, 5.0, z); scene.add(pl);
  }
  // entrance doors at z +8.8 (x 0)
  for (const sx of [-1, 1]) scene.add(box(1.1, 2.9, .1, 0x5a3a28, sx * .58, 1.45, 8.82));
  scene.add(box(2.6, .2, .2, 0xd8b060, 0, 3.0, 8.8, { metalness: .7, roughness: .3 }));
  scene.tables = tables; return scene;
}
/** seat guests round a table (t: table group), facing the centre; they can turn their heads */
function seatGuests(scene, t, n, seed, skip = []) { const list = []; for (let i = 0; i < n; i++) { if (skip.includes(i)) continue; const a = i / n * 2 * PI + .3, g = guest(seed + i); scene.add(g);
  const x = t.position.x + Math.cos(a) * 1.6, z = t.position.z + Math.sin(a) * 1.6; g.position.set(x, 0, z); g.rotation.y = Math.atan2(t.position.x - x, t.position.z - z); g.baseY = -.22;
  const ch = new T.Group(); ch.position.set(x, 0, z); ch.rotation.y = g.rotation.y; scene.add(ch); ch.add(box(.56, .5, .52, 0xf4efe6, 0, .25, -.02)); ch.add(box(.56, .86, .08, 0xf4efe6, 0, .9, -.3)); ch.add(box(.57, .12, .09, 0xd8b060, 0, .86, -.3));
  list.push(g); } return list; }
function seatPose(g, T0, k = 1) { P.reset(g); K.sit(g); g.position.y = g.baseY; }
/** night hotel exterior: facade + lit lobby at z -7, porte-cochère over the drive (z -4..-1), parking bays to the east (x 5..16) */
function hotelLuar() {
  const scene = K.outdoor({ mood: 'night', grass: 0x14200f, fog: 0x0c1224, fogNear: 14, fogFar: 60 }); nightSky(scene);
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = .55; });
  scene.add(box(60, .04, 22, 0x2a2a30, 0, .02, 0, { roughness: .85 }));
  for (let x = 5; x <= 17; x += 2.6) scene.add(box(.08, .006, 4.6, 0xe8e8e0, x, .045, 4.2));
  scene.add(box(60, .12, 1.4, 0x8a867e, 0, .06, -5.9));
  // facade
  const F = new T.Group(); F.position.set(0, 0, -7.2); scene.add(F);
  F.add(box(30, 14, 1, 0xd8d0c0, 0, 7, -.5));
  const winT = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#2a2c34'; g.fillRect(0, 0, w, h); const r = rng(5); for (let y = 0; y < 8; y++) for (let x = 0; x < 20; x++) { const on = r() < .55; g.fillStyle = on ? `rgba(255,${200 + r() * 40},${130 + r() * 60},1)` : '#1a1c24'; g.fillRect(x * 51 + 8, y * 64 + 10, 36, 44); } });
  F.add(K.mesh(new T.PlaneGeometry(29, 9), new T.MeshBasicMaterial({ map: winT, toneMapped: false }), 0, 9.6, .02));
  F.add(box(12, 3.4, .2, 0xfff0d8, 0, 1.7, .05, { emissive: 0xffe0b8, emissiveIntensity: .9 }));
  for (let i = -5; i <= 5; i++) F.add(box(.06, 3.4, .1, 0x2a2622, i * 1.1, 1.7, .18));
  const sg = K.sign('HOTEL SERI MUTIARA', 7, .9, { bg: '#16120e', color: '#e8c070', font: '700 92px "Liberation Serif", serif' }); sg.position.set(0, 4.3, .2); F.add(sg); sg.material.emissive && (sg.material.emissive.set(0x403020));
  // porte-cochère canopy over the drive
  scene.add(box(10, .35, 4.2, 0xe8e2d4, 0, 4.0, -3.6)); for (const x of [-4.6, 4.6]) for (const z of [-1.8]) scene.add(cyl(.22, .22, 4, 0xe8e2d4, x, 2, z, 24));
  for (let i = 0; i < 6; i++) { const l = glowSprite(.9, '255,220,170', .8); l.position.set(-3.75 + i * 1.5, 3.78, -3.2); scene.add(l); }
  const pl = new T.PointLight(0xffe0b8, 30, 14, 1.3); pl.position.set(0, 3.4, -3.2); scene.add(pl);
  const pl2 = new T.PointLight(0xffe0b8, 12, 10, 1.5); pl2.position.set(0, 2, -6); scene.add(pl2);
  // reunion standee by the door
  const st = new T.Group(); st.position.set(-2.6, 0, -5.6); st.rotation.y = .35; scene.add(st);
  st.add(cyl(.03, .03, 1.6, 0x2a2a2a, 0, .8, -.06, 10)); const bt = new T.Mesh(new T.PlaneGeometry(1.2, .42), new T.MeshBasicMaterial({ map: bannerTex(), toneMapped: false })); bt.position.set(0, 1.55, 0); bt.scale.set(1, 1, 1); st.add(bt); st.add(box(1.24, .46, .02, 0xd8b060, 0, 1.55, -.012));
  // parking lights + palms + other cars
  const lamps = []; for (const [x, z] of [[8, 1.5], [14, 1.5], [8, 7.5], [14, 7.5]]) { scene.add(cyl(.07, .09, 5.5, 0x3a3a40, x, 2.75, z, 10)); scene.add(box(1.0, .12, .3, 0x3a3a40, x, 5.5, z)); const g = glowSprite(1.6, '255,230,190', .7); g.position.set(x, 5.4, z); scene.add(g); const p = new T.PointLight(0xffe8c8, 22, 12, 1.4); p.position.set(x, 5.2, z); scene.add(p); lamps.push(p); }
  for (const [x, z] of [[-7, -5], [7, -5], [-12, -5], [12, -5]]) { scene.add(cyl(.18, .26, 5, 0x6a5a40, x, 2.5, z, 10)); for (let i = 0; i < 7; i++) { const f = K.mesh(new T.BoxGeometry(1.8, .05, .35), K.mat(0x2a5a2a), x + Math.cos(i) * .8, 5 - .2 * Math.abs(Math.sin(i)), z + Math.sin(i) * .8); f.rotation.y = -i; f.rotation.z = -.4; scene.add(f); } }
  return scene;
}
/** bright corporate boardroom on a high floor: glass wall + skyline at z -5, long table along z, the big chair at its head (z -3.1) facing the window */
function boardroom() {
  const scene = new T.Scene(); scene.background = new T.Color(0xcfe0f0);
  scene.add(new T.HemisphereLight(0xf2f6ff, 0x8a8478, 1.15));
  const d = new T.DirectionalLight(0xfff6e8, 2.2); d.position.set(-3, 7, -8); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.radius = 4; d.shadow.bias = -.0005; d.shadow.normalBias = .03; Object.assign(d.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: .5, far: 30 }); scene.add(d, d.target);
  const fl = K.mesh(new T.PlaneGeometry(20, 20), K.mat(0x5a5f66, { roughness: .95 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  const sky = canvasTex(2048, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9cc4ea'); gr.addColorStop(.7, '#e8eef2'); gr.addColorStop(1, '#d8d8d0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng(11); for (let i = 0; i < 46; i++) { const x = r() * w, bw = 40 + r() * 110, bh = 140 + r() * (i % 7 === 0 ? 620 : 380), y = h - bh; g.fillStyle = `rgb(${120 + r() * 60},${140 + r() * 50},${160 + r() * 40})`; g.fillRect(x, y, bw, bh);
      g.fillStyle = 'rgba(255,255,255,.25)'; for (let yy = y + 10; yy < h - 10; yy += 18) g.fillRect(x + 6, yy, bw - 12, 6); } });
  const sk = new T.Mesh(new T.PlaneGeometry(30, 15), new T.MeshBasicMaterial({ map: sky, toneMapped: false, fog: false })); sk.position.set(0, 3.5, -14); scene.add(sk);
  for (let i = -4; i <= 4; i++) scene.add(box(.08, 4, .1, 0x2a2e34, i * 1.6, 2, -5));                                 // mullions
  scene.add(box(14, .2, .2, 0x2a2e34, 0, 4.0, -5)); scene.add(box(14, .1, .2, 0x2a2e34, 0, .05, -5));
  scene.add(box(14, .3, 14, 0xe8eaec, 0, 4.15, 0));
  scene.add(box(.2, 4, 12, 0xe2e0da, -6, 2, 1)); scene.add(box(.2, 4, 12, 0xe2e0da, 6, 2, 1));
  const logo = K.sign('TERAJU HOLDINGS', 3.2, .5, { bg: '#e2e0da', color: '#1c2a44', font: '800 88px Inter, Arial' }); logo.position.set(-5.88, 2.6, -.5); logo.rotation.y = PI / 2; scene.add(logo);
  const lg2 = K.mesh(new T.TorusGeometry(.22, .05, 12, 40), K.mat(0xc8a040, { metalness: .8, roughness: .3 }), -5.88, 3.3, -.5); lg2.rotation.y = PI / 2; scene.add(lg2);
  // glass door + glass wall at z 4.2
  scene.add(box(14, 4, .06, 0xd8e8f0, 0, 2, 4.2, { transparent: true, opacity: .25, roughness: .05 })); scene.add(box(.06, 2.4, .1, 0x2a2e34, 1.2, 1.2, 4.2));
  // table
  const tm = new T.MeshPhysicalMaterial({ color: 0x3a2418, roughness: .2, clearcoat: 1, clearcoatRoughness: .1 });
  scene.add(K.mesh(new T.BoxGeometry(1.7, .07, 5.6), tm, 0, .86, .2)); scene.add(box(.9, .82, 4.6, 0x24160e, 0, .41, .2));
  const chairs = []; for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { const c = officeChair(false); c.position.set(sx * 1.25, 0, -1.3 + i * 1.15); c.rotation.y = -sx * PI / 2; scene.add(c); chairs.push(c); }
  const boss = officeChair(true); boss.position.set(0, 0, -3.15); boss.rotation.y = PI; scene.add(boss);
  for (let i = 0; i < 3; i++) { const p = cyl(.18, .14, .3, 0xe8e4dc, -5.4, .15, 3 - i * 3.5, 20); scene.add(p); const pl = K.mesh(new T.SphereGeometry(.4, 16, 12), K.mat(0x3a7a3a), -5.4, .62, 3 - i * 3.5); pl.scale.y = 1.3; scene.add(pl); }
  scene.boss = boss; return scene;
}
/** leather office chair. big = the tall executive one. Seat top at y .56, the back on local -z. */
function officeChair(big) {
  const g = new T.Group(), LM = new T.MeshStandardMaterial({ color: big ? 0x16120f : 0x2a2a2e, roughness: .45 }), MM = K.mat(0x9aa0a8, { metalness: .9, roughness: .25 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI, l = K.mesh(new T.BoxGeometry(.04, .04, .36), MM, Math.sin(a) * .18, .07, Math.cos(a) * .18); l.rotation.y = a; g.add(l); g.add(K.mesh(new T.SphereGeometry(.035, 12, 8), K.mat(0x111111), Math.sin(a) * .36, .035, Math.cos(a) * .36)); }
  g.add(K.mesh(new T.CylinderGeometry(.03, .03, .4, 16), MM, 0, .28, 0));
  const top = new T.Group(); g.add(top); g.top = top;
  const W = big ? 1.1 : .78;
  top.add(K.mesh(new T.BoxGeometry(W - .1, .12, .66), LM, 0, .5, .02));
  const bh = big ? 1.4 : .7, back = K.mesh(new T.BoxGeometry(W, bh, .16), LM, 0, .56 + bh / 2 + .02, -.34); top.add(back);
  if (big) { for (let i = 0; i < 4; i++) top.add(K.mesh(new T.BoxGeometry(W - .06, .02, .02), K.mat(0x0c0a08), 0, .75 + i * .32, -.255)); top.add(K.mesh(new T.BoxGeometry(W * .7, .3, .18), LM, 0, 1.95, -.34)); }
  for (const sx of [-1, 1]) { top.add(K.mesh(new T.BoxGeometry(.09, .05, .46), LM, sx * (W / 2 - .02), .82, .02)); top.add(K.mesh(new T.BoxGeometry(.04, .26, .04), MM, sx * (W / 2 - .02), .68, .02)); }
  return g;
}

// ================= Kononnya Driver Grab — Episod 2: natural arm IK, motion helpers, new cast + sets =================

// ---------- arm IK with a pole and collision search ----------
// Replaces the kit's reach(): the elbow is placed with a pole (out, down, a little back, like a relaxed person)
// and swung around the shoulder→hand line until neither the upper arm, the forearm nor the hand touches the
// torso, the head, the legs or any box in scene.ikSolids. The hand target itself is pushed out of the body first.
const IKA = .29, IKC = .33, IKMAX = .608;
const _ikT = new T.Vector3(), _ikM = new T.Matrix4();
function sdBox3(px, py, pz, hx, hy, hz) { const dx = Math.abs(px) - hx, dy = Math.abs(py) - hy, dz = Math.abs(pz) - hz; return Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dy, dz), 0); }
function segDist(p, a, b) { const ab = _ikT.copy(b).sub(a), t = clamp(p.clone().sub(a).dot(ab) / Math.max(1e-9, ab.lengthSq())); return p.distanceTo(a.clone().addScaledVector(ab, t)); }
function ikBody(p) {
  const q = p.parts, u = p.userData; if (!u.ikb) { const tg = q.torso.geometry; if (!tg.boundingBox) tg.computeBoundingBox(); u.ikb = { th: tg.boundingBox.getSize(new T.Vector3()).multiplyScalar(.5) }; }
  const legs = ['legL', 'legR'].map(n => { const l = q[n]; l.updateMatrix(); const hip = l.position.clone(), knee = V3(0, -.4, 0).applyMatrix4(l.matrix), ank = l.children[1].position.clone().applyMatrix4(l.matrix); return [hip, knee, ank]; });
  return { tc: q.torso.position, th: u.ikb.th, hc: q.head.position.clone().add(V3(0, .25, 0)), hr: .272, legs };
}
function ikCost(p, B, S, E, H, solids) {
  let c = 0; const pts = [];
  for (const t of [.45, .72, 1]) pts.push([S.clone().lerp(E, t), .083, t < .5]);
  for (const t of [.25, .5, .75]) pts.push([E.clone().lerp(H, t), .08, false]);
  pts.push([H, .093, false]);
  for (const [pt, r, nearSh] of pts) {
    const tc = B.tc; c += Math.max(0, r - sdBox3(pt.x - tc.x, pt.y - tc.y, pt.z - tc.z, B.th.x, B.th.y, B.th.z)) * (nearSh ? .5 : 1);
    c += Math.max(0, r - (pt.distanceTo(B.hc) - B.hr));
    for (const [hip, knee, ank] of B.legs) c += Math.max(0, r + .1 - Math.min(segDist(pt, hip, knee), segDist(pt, knee, ank)));
    if (solids) { const w = p.localToWorld(pt.clone()); for (const b of solids) { const cx = (b.min.x + b.max.x) / 2, cy = (b.min.y + b.max.y) / 2, cz = (b.min.z + b.max.z) / 2; c += Math.max(0, r - .012 - sdBox3(w.x - cx, w.y - cy, w.z - cz, (b.max.x - b.min.x) / 2, (b.max.y - b.min.y) / 2, (b.max.z - b.min.z) / 2)); } }
  }
  return c;
}
function reach(p, arm, w, side = 0) {
  const piv = p.parts[arm]; p.updateMatrixWorld(true);
  const sx = arm === 'armR' ? 1 : -1, S = piv.position.clone(), B = ikBody(p), H = p.worldToLocal(w.clone());
  // keep the hand target out of its own torso and head
  { const tc = B.tc, d = H.clone().sub(tc), R = .093 + .006, px = B.th.x + R - Math.abs(d.x), py = B.th.y + R - Math.abs(d.y), pz = B.th.z + R - Math.abs(d.z);
    if (px > 0 && py > 0 && pz > 0) { if (pz <= px && pz <= py) H.z += Math.sign(d.z || 1) * pz; else if (px <= py) H.x += Math.sign(d.x || sx) * px; else H.y += Math.sign(d.y || 1) * py; }
    const hd = H.clone().sub(B.hc), need = B.hr + (p.userData.hrPad ?? .095); if (hd.length() < need) H.copy(B.hc).addScaledVector(hd.normalize(), need); }
  let dv = H.clone().sub(S), d = dv.length(); if (d > IKMAX) { dv.setLength(IKMAX); d = IKMAX; } if (d < .08) { dv.setLength(.08); d = .08; }
  const Hc = S.clone().add(dv), u = dv.clone().normalize();
  const ca = clamp((IKA * IKA + d * d - IKC * IKC) / (2 * IKA * d), -1, 1), al = Math.acos(ca);
  const pole = p.userData.pole && p.userData.pole[arm] ? p.userData.pole[arm].clone() : V3(sx * .85, -.5, -.3);
  let w0 = pole.sub(u.clone().multiplyScalar(pole.dot(u))); if (w0.lengthSq() < 1e-6) w0 = V3(sx, 0, 0).sub(u.clone().multiplyScalar(u.x * sx)); w0.normalize();
  let root = p; while (root.parent) root = root.parent; const solids = p.ikSolids || root.ikSolids || null;
  let best = null;
  for (const deg of [0, 14, -14, 28, -28, 42, -42, 58, -58, 75, -75, 95, -95, 120, -120, 150, -150, 180]) {
    const wv = w0.clone().applyAxisAngle(u, deg * PI / 180), E = S.clone().addScaledVector(u, IKA * ca).addScaledVector(wv, IKA * Math.sin(al));
    const c = ikCost(p, B, S, E, Hc, solids), score = c + Math.abs(deg) * 2e-5;
    if (!best || score < best.score) best = { score, E, c }; if (c < 1e-5) break;
  }
  const E = best.E, y = S.clone().sub(E).normalize(), f = Hc.clone().sub(E).normalize();
  let z = f.clone().sub(y.clone().multiplyScalar(f.dot(y))); if (z.lengthSq() < 1e-8) z = V3(0, 0, 1).sub(y.clone().multiplyScalar(y.z)); z.normalize();
  const x = y.clone().cross(z).normalize(); _ikM.makeBasis(x, y, z); piv.quaternion.setFromRotationMatrix(_ikM);
  piv.userData.bend = -Math.acos(clamp(-y.dot(f), -1, 1)); piv.userData.comp = 0;
}

// ---------- natural motion ----------
const ease = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };     // cubic in-out
const win = (T0, a, b, fi = .25, fo = .25) => smooth((T0 - a) / fi) * (1 - smooth((T0 - b) / fo));
let _lifeId = 0;
/** breathing, a slow weight shift, small head drift and natural blinks. Call after P.reset, before any expression. */
function life(p, T0, o = {}) {
  const q = p.parts, id = p.userData.lid ?? (p.userData.lid = _lifeId++), ph = id * 1.73;
  p.position.y = (p.baseY || 0) + Math.sin(T0 * 2.05 + ph) * .005 * (o.breath ?? 1);
  if (!o.still) { q.head.rotation.y += Math.sin(T0 * .43 + ph) * (o.look ?? .035) + Math.sin(T0 * 1.13 + ph * 2) * .01; q.head.rotation.x += Math.sin(T0 * .71 + ph) * .012; q.head.rotation.z += Math.sin(T0 * .37 + ph) * .012; }
  q.armL.rotation.x += Math.sin(T0 * 1.05 + ph) * .025; q.armR.rotation.x += Math.sin(T0 * 1.05 + ph + .6) * .025;
}
/** blink (after smirk / eye shapes): returns the lid factor */
function blink(p, T0, every = 3.6) {
  const id = p.userData.lid ?? 0, t = (T0 + id * 1.91) % every, t2 = (T0 + id * 1.91 + 1.3) % (every * 2.7);
  const k = Math.min(t < .14 ? Math.abs(t - .07) / .07 : 1, t2 < .12 ? Math.abs(t2 - .06) / .06 : 1), s = .08 + .92 * k;
  p.parts.eyes.forEach(e => e.scale.y *= s); return s; }
/** lip-sync for a speaking character between a and b (voice envelope), with a tiny nod on stressed syllables */
function speak(p, T0, a, b) { if (T0 < a || T0 > b) return 0; const env = K.ENV, o = env ? env[clamp(Math.round(T0 * 30), 0, env.length - 1)] || 0 : 0;
  const m = p.parts.mouth; m.scale.y = Math.max(m.scale.y, 1 + o * 5.5); m.scale.x *= 1 - o * .15; p.parts.head.rotation.x += o * .025; return o; }
/** head turn toward a world point (yaw + pitch), weight k */
function lookAt(p, wp, k = 1, max = 1.1) { p.updateMatrixWorld(true); const l = p.worldToLocal(wp.clone()).sub(V3(0, 1.74, 0)); const yaw = Math.atan2(l.x, l.z), pit = -Math.atan2(l.y, Math.hypot(l.x, l.z));
  p.parts.head.rotation.y += clamp(yaw, -max, max) * k; p.parts.head.rotation.x += clamp(pit, -.5, .5) * k * .8; }
/** relaxed hand at the side (no swing): both arms hang slightly out; adds the life sway */
function restArms(p, T0, out = .075) { const q = p.parts; q.armL.rotation.z = -out; q.armR.rotation.z = out; }
/** walk without foot sliding: phase from distance (stride ~1.24 m per cycle at amp .4) */
function walkBy(p, dist, amp = .38, k = 1) { if (k <= 0) return; const stride = 1.24 * Math.sin(amp) / Math.sin(.38) * (p.scale.y || 1), ph = dist / stride * 2 * PI; K.walk(p, ph, amp * k); }
/** subtle handheld camera breathing */
function camAlive(cam, T0, a = 1) { cam.position.x += Math.sin(T0 * .9) * .004 * a + Math.sin(T0 * 2.3) * .0015 * a; cam.position.y += Math.sin(T0 * 1.1 + 1) * .003 * a; cam.rotation.z += Math.sin(T0 * .7) * .0015 * a; }
/** a talking hand: hand drifts and beats with the voice in front of the body (p-local base point) */
function gesture(p, arm, T0, base, amp = 1, a = 0, b = 999) { const env = K.ENV, o = env ? env[clamp(Math.round(T0 * 30), 0, env.length - 1)] || 0 : 0, on = T0 > a && T0 < b ? 1 : 0;
  const sx = arm === 'armR' ? 1 : -1, j = V3(base[0] + sx * Math.sin(T0 * 1.7) * .02 * amp, base[1] + (o * .07 * on + Math.sin(T0 * 2.3) * .012) * amp, base[2] + o * .04 * on * amp);
  reach(p, arm, LW(p, j.x, j.y, j.z)); }

// ---------- cast ----------
/** PN. RINA, Haziq's secretary: beige tudung, charcoal blazer over a cream blouse, long dark skirt, a tablet */
function rina() {
  const p = browsOn(mak());
  recolor(p, { 0x6a4fb0: 0xcdb79c, 0x4e3590: 0xa8927a, 0xe07aa8: 0x3a3f48, 0xc2578a: 0x2a2d34, 0xd9a27a: 0xd4a07a });
  p.traverse(o => { if (o.isMesh && o.geometry && o.geometry.type === 'LatheGeometry') { o.scale.set(1.0, .55, .72); o.position.y = 1.5; } });
  p.add(box(.12, .2, .008, 0xf0e6d4, 0, 1.3, .152));                                      // blouse
  for (const sx of [-1, 1]) { const l = addC(p, box(.07, .3, .012, 0x2e323a, sx * .09, 1.24, .158)); l.rotation.z = sx * .28; }
  p.add(cyl(.011, .011, .006, 0x1e2026, 0, 1.0, .156, 14)).children.slice(-1)[0].rotation.x = PI / 2;
  const tag = box(.07, .03, .006, 0xd8b060, .14, 1.32, .156); p.add(tag);
  p.name = 'Rina'; return p;
}
function tablet() { const g = new T.Group(); g.add(box(.2, .28, .012, 0x16181c, 0, 0, 0, { roughness: .3, metalness: .4 }));
  const s = new T.Mesh(new T.PlaneGeometry(.18, .25), new T.MeshBasicMaterial({ map: canvasTex(256, 360, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1c2a44'); gr.addColorStop(1, '#0e1422'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#d8b060'; c.font = '800 22px Inter, Arial'; c.fillText('TERAJU HOLDINGS', 18, 40); c.fillStyle = 'rgba(255,255,255,.75)'; c.font = '500 16px Inter, Arial'; ['Jadual hari ini', '9:00  Lembaga Pengarah', '10:30 Temuduga Pengurus Besar', '2:00  Audit kewangan'].forEach((s, i) => c.fillText(s, 18, 90 + i * 34)); }), toneMapped: false }));
  s.position.z = .0065; g.add(s); return g; }

// ---------- the boardroom, three times of day, with a real glass door ----------
function skyTex(mode) { return canvasTex(2048, 1024, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  if (mode === 'night') { gr.addColorStop(0, '#060a18'); gr.addColorStop(.6, '#101a34'); gr.addColorStop(1, '#22263a'); }
  else if (mode === 'dusk') { gr.addColorStop(0, '#3a4a7a'); gr.addColorStop(.45, '#e8925a'); gr.addColorStop(.75, '#ffc27a'); gr.addColorStop(1, '#f0c890'); }
  else { gr.addColorStop(0, '#9cc4ea'); gr.addColorStop(.7, '#e8eef2'); gr.addColorStop(1, '#d8d8d0'); }
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (mode === 'dusk') { const sg = g.createRadialGradient(w * .7, h * .62, 10, w * .7, h * .62, 260); sg.addColorStop(0, 'rgba(255,236,190,1)'); sg.addColorStop(.25, 'rgba(255,190,110,.6)'); sg.addColorStop(1, 'rgba(255,160,90,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h); }
  const r = rng(11); for (let i = 0; i < 52; i++) { const x = r() * w, bw = 40 + r() * 110, bh = 140 + r() * (i % 7 === 0 ? 620 : 380), y = h - bh;
    g.fillStyle = mode === 'night' ? `rgb(${14 + r() * 14},${18 + r() * 14},${30 + r() * 16})` : mode === 'dusk' ? `rgb(${70 + r() * 40},${60 + r() * 30},${80 + r() * 30})` : `rgb(${120 + r() * 60},${140 + r() * 50},${160 + r() * 40})`; g.fillRect(x, y, bw, bh);
    for (let yy = y + 10; yy < h - 10; yy += 18) for (let xx = x + 6; xx < x + bw - 10; xx += 14) { const on = r();
      if (mode === 'night') { if (on < .38) { g.fillStyle = on < .1 ? 'rgba(255,236,180,.95)' : 'rgba(255,214,150,.7)'; g.fillRect(xx, yy, 8, 6); } }
      else if (mode === 'dusk') { if (on < .22) { g.fillStyle = 'rgba(255,214,150,.75)'; g.fillRect(xx, yy, 8, 6); } else { g.fillStyle = 'rgba(255,200,160,.12)'; g.fillRect(xx, yy, 8, 6); } }
      else { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(xx, yy, 8, 6); } } }
  if (mode === 'night') { g.fillStyle = 'rgba(255,90,70,.9)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(r() * w, h - 300 - r() * 400, 3, 0, 2 * PI); g.fill(); } } }); }
function boardroom2(mode = 'day') {
  const scene = new T.Scene(), night = mode === 'night', dusk = mode === 'dusk';
  scene.background = new T.Color(night ? 0x0a0e1a : dusk ? 0x6a4a50 : 0xcfe0f0);
  scene.add(new T.HemisphereLight(night ? 0x34406a : dusk ? 0xffd2b0 : 0xf2f6ff, night ? 0x141014 : dusk ? 0x5a4038 : 0x8a8478, night ? .32 : dusk ? .7 : 1.15));
  const d = new T.DirectionalLight(night ? 0x8aa0ff : dusk ? 0xffa45a : 0xfff6e8, night ? .35 : dusk ? 2.8 : 2.2); d.position.set(dusk ? -1.5 : -3, dusk ? 2.6 : 7, -8); d.castShadow = true;
  d.shadow.mapSize.set(2048, 2048); d.shadow.radius = 4; d.shadow.bias = -.0005; d.shadow.normalBias = .03; Object.assign(d.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: .5, far: 30 }); scene.add(d, d.target);
  if (!night && !dusk) { const f = new T.PointLight(0xfff4e8, 3, 9, 1.6); f.position.set(.5, 3.6, 1.2); scene.add(f); }
  const fl = K.mesh(new T.PlaneGeometry(20, 20), new T.MeshStandardMaterial({ color: night ? 0x3a3c42 : 0x55585e, roughness: .9 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  const rug = K.mesh(new T.PlaneGeometry(3.6, 7.4), new T.MeshStandardMaterial({ color: 0x2c3038, roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(0, .004, .2); rug.receiveShadow = true; scene.add(rug);
  const sk = new T.Mesh(new T.PlaneGeometry(30, 15), new T.MeshBasicMaterial({ map: skyTex(mode), toneMapped: false, fog: false })); sk.position.set(0, 3.5, -14); scene.add(sk);
  for (let i = -4; i <= 4; i++) scene.add(box(.08, 4, .1, 0x2a2e34, i * 1.6, 2, -5));
  scene.add(box(14, .2, .2, 0x2a2e34, 0, 4.0, -5)); scene.add(box(14, .1, .2, 0x2a2e34, 0, .05, -5));
  scene.add(box(14, 4, .03, 0xc8dcec, 0, 2, -5, { transparent: true, opacity: night ? .1 : .06, roughness: .02, metalness: .3 }));
  scene.add(box(14, .3, 14, night ? 0x9a9ca2 : 0xe8eaec, 0, 4.15, 0));
  for (let i = 0; i < 3; i++) for (const sx of [-1, 1]) scene.add(K.mesh(new T.CylinderGeometry(.12, .12, .02, 32), new T.MeshStandardMaterial({ color: 0xfffbf0, emissive: 0xfff4d8, emissiveIntensity: night ? .0 : dusk ? .6 : 1.2 }), sx * 1.6, 3.99, -2 + i * 2.6));
  scene.add(box(.2, 4, 12, night ? 0x8e8c88 : 0xe2e0da, -6, 2, 1)); scene.add(box(.2, 4, 12, night ? 0x8e8c88 : 0xe2e0da, 6, 2, 1));
  const logo = K.sign('TERAJU HOLDINGS', 3.2, .5, { bg: night ? '#8e8c88' : '#e2e0da', color: '#1c2a44', font: '800 88px Inter, Arial' }); logo.position.set(-5.88, 2.6, -.5); logo.rotation.y = PI / 2; scene.add(logo);
  const lg2 = K.mesh(new T.TorusGeometry(.22, .05, 12, 40), K.mat(0xc8a040, { metalness: .8, roughness: .3 }), -5.88, 3.3, -.5); lg2.rotation.y = PI / 2; scene.add(lg2);
  // front wall z 4.2: glass panels, the door opening x 1.2..2.2, a corridor behind
  const GL = { transparent: true, opacity: .2, roughness: .04, metalness: .2 };
  scene.add(box(8.2, 4, .05, 0xd8e8f0, -2.9, 2, 4.2, GL)); scene.add(box(4.8, 4, .05, 0xd8e8f0, 4.6, 2, 4.2, GL)); scene.add(box(1.0, 1.6, .05, 0xd8e8f0, 1.7, 3.2, 4.2, GL));
  for (const x of [1.17, 2.23]) scene.add(box(.06, 4, .12, 0x2a2e34, x, 2, 4.2)); scene.add(box(1.12, .06, .12, 0x2a2e34, 1.7, 2.4, 4.2));
  const band = canvasTex(1024, 64, (g, w, h) => { g.fillStyle = 'rgba(240,244,248,.75)'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(28,42,68,.8)'; g.font = '700 30px Inter, Arial'; for (let x = 20; x < w; x += 300) g.fillText('TERAJU', x, 43); });
  const bd = new T.Mesh(new T.PlaneGeometry(13, .18), new T.MeshBasicMaterial({ map: band, transparent: true, opacity: .55, depthWrite: false })); bd.position.set(0, 1.45, 4.17); scene.add(bd);
  scene.add(box(4, .02, 3, 0xbab6ae, 1.7, 0, 5.7)); scene.add(box(4, 4, .1, night ? 0x6a6660 : 0xe8e4dc, 1.7, 2, 7.2, { emissive: 0xfff0d8, emissiveIntensity: night ? .05 : .2 }));
  const cl = new T.PointLight(0xfff0d8, night ? 1.5 : 4, 6, 1.5); cl.position.set(1.7, 3.2, 5.8); scene.add(cl);
  const door = new T.Group(); door.position.set(1.2, 0, 4.2); scene.add(door);
  door.add(box(.98, 2.36, .035, 0xd8e8f0, .5, 1.19, 0, GL)); door.add(box(.98, .05, .05, 0x2a2e34, .5, 2.35, 0)); door.add(box(.98, .05, .05, 0x2a2e34, .5, .03, 0)); door.add(box(.04, 2.36, .05, 0x2a2e34, .97, 1.19, 0));
  const dband = new T.Mesh(new T.PlaneGeometry(.96, .18), bd.material); dband.position.set(.5, 1.45, -.03); door.add(dband);
  const MM = K.mat(0xb8bec6, { metalness: .9, roughness: .2 });
  for (const zz of [-.07, .07]) { door.add(K.mesh(new T.CylinderGeometry(.014, .014, .5, 16), MM, .86, 1.05, zz)); door.add(box(.03, .03, .05, 0xb8bec6, .86, .84, zz * .6)); door.add(box(.03, .03, .05, 0xb8bec6, .86, 1.28, zz * .6)); }
  const lock = new T.Group(); lock.position.set(.72, .95, -.04); door.add(lock); lock.add(K.mesh(new T.CylinderGeometry(.03, .03, .02, 24), MM, 0, 0, 0)).rotation.x = PI / 2;
  const lever = box(.012, .045, .02, 0xb8bec6, 0, 0, -.012); lock.add(lever); lock.lever = lever;
  scene.door = door; scene.lock = lock;
  // table + chairs (the head of the table is left clear for standing)
  const tm = new T.MeshPhysicalMaterial({ color: 0x3a2418, roughness: .22, clearcoat: 1, clearcoatRoughness: .08 });
  const top = K.mesh(new T.BoxGeometry(1.7, .07, 5.6), tm, 0, .86, .2); scene.add(top); scene.add(box(.9, .82, 4.6, 0x24160e, 0, .41, .2)); top.userData.solid = true;
  scene.ikSolids = [new T.Box3(V3(-.85, .825, -2.6), V3(.85, .895, 3.0))];
  const chairs = []; for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const c = officeChair(false); c.position.set(sx * 1.25, 0, -.45 + i * 1.15); c.rotation.y = -sx * PI / 2; scene.add(c); chairs.push(c); }
  const boss = officeChair(true); boss.position.set(0, 0, -2.85); boss.rotation.y = PI; scene.add(boss);
  boss.top.children.forEach(m => { if (m.geometry && m.geometry.parameters && Math.abs(m.geometry.parameters.depth - .46) < .01) m.userData.solid = true; });
  for (let i = 0; i < 3; i++) { const p = cyl(.18, .14, .3, 0xe8e4dc, -5.4, .15, 3 - i * 3.5, 20); scene.add(p); const pl = K.mesh(new T.SphereGeometry(.4, 16, 12), K.mat(0x3a7a3a), -5.4, .62, 3 - i * 3.5); pl.scale.y = 1.3; scene.add(pl); }
  // desk things at the head: nameplate, pen, glass of water
  const np = K.sign('HAZIQ · PENGARAH URUSAN', .36, .07, { bg: '#1a1612', color: '#d8b060', font: '700 40px Inter, Arial' }); np.position.set(-.5, .935, -2.28); np.rotation.x = -.35; scene.add(np);
  scene.add(box(.37, .08, .05, 0x1a1612, -.5, .925, -2.3));
  const pen = cyl(.008, .008, .16, 0x18181c, .45, .905, -2.25, 12); pen.rotation.z = PI / 2; pen.rotation.y = .4; scene.add(pen);
  if (night) { const lamp = new T.Group(); lamp.position.set(-.62, .895, -2.4); scene.add(lamp); lamp.add(cyl(.08, .09, .02, 0x1a1a1c, 0, .01, 0, 32)); lamp.add(cyl(.01, .01, .42, 0x2a2a2e, 0, .22, 0, 12));
    const sh = K.mesh(new T.ConeGeometry(.12, .14, 32, 1, true), new T.MeshStandardMaterial({ color: 0x1a1a1c, side: T.DoubleSide, roughness: .5 }), .06, .44, .04); sh.rotation.z = -.5; lamp.add(sh);
    const bulb = K.mesh(new T.SphereGeometry(.03, 16, 12), new T.MeshBasicMaterial({ color: 0xfff0c8 }), .07, .41, .04); lamp.add(bulb);
    const ll = new T.PointLight(0xffc888, 5, 4.5, 1.6); ll.position.set(-.5, 1.25, -2.35); ll.castShadow = true; ll.shadow.mapSize.set(1024, 1024); ll.shadow.bias = -.002; scene.add(ll); scene.lampLight = ll; }
  scene.boss = boss; scene.chairs = chairs; return scene;
}
/** seat a person in the boss chair (faces +z when the chair top is turned to 0 + PI) */
function seatBoss(scene, p) { const boss = scene.boss; boss.top.add(p); p.position.set(0, -.265, .05); p.baseY = -.265; p.rotation.y = 0; boss.top.rotation.y = PI; return p; }
function bossSit(p) { P.reset(p); K.sit(p); p.position.y = p.baseY; }

// ---------- props ----------
function avatarDraw(g, x, y, s, skin, hair, suit) { g.fillStyle = '#c8d2dc'; g.fillRect(x, y, s, s * 1.25); g.fillStyle = suit; g.beginPath(); g.ellipse(x + s / 2, y + s * 1.25, s * .45, s * .35, 0, PI, 2 * PI); g.fill();
  g.fillStyle = '#f4f4f2'; g.beginPath(); g.moveTo(x + s * .42, y + s * .92); g.lineTo(x + s * .5, y + s * 1.1); g.lineTo(x + s * .58, y + s * .92); g.fill(); g.fillStyle = '#8a1e2e'; g.fillRect(x + s * .48, y + s * .95, s * .04, s * .2);
  g.fillStyle = skin; g.beginPath(); g.ellipse(x + s / 2, y + s * .55, s * .26, s * .3, 0, 0, 2 * PI); g.fill(); g.fillStyle = hair; g.beginPath(); g.ellipse(x + s / 2, y + s * .36, s * .27, s * .15, 0, PI, 2 * PI); g.fill();
  g.fillStyle = '#1a1512'; g.fillRect(x + s * .39, y + s * .52, s * .05, s * .05); g.fillRect(x + s * .56, y + s * .52, s * .05, s * .05); }
function fileTex() { return canvasTex(720, 960, (g, w, h) => { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1c2a44'; g.font = '800 34px Inter, Arial'; g.fillText('TERAJU HOLDINGS', 50, 80); g.fillStyle = '#d8b060'; g.fillRect(50, 98, 620, 5);
  g.fillStyle = '#1c2a44'; g.font = '700 30px Inter, Arial'; g.fillText('PERMOHONAN JAWATAN', 50, 160); g.font = '900 46px Inter, Arial'; g.fillStyle = '#9a1e2e'; g.fillText('CALON PENGURUS BESAR', 50, 222);
  avatarDraw(g, 50, 270, 190, '#e6c2a0', '#0c0a08', '#1d2640');
  g.fillStyle = '#333'; g.font = '600 26px Inter, Arial'; [['Nama', 'Firdaus Rahman'], ['Jabatan', 'Jualan & Pemasaran'], ['Pengalaman', '8 tahun'], ['Status', 'Menunggu kelulusan']].forEach(([k, v], i) => { g.fillStyle = '#8a8a8a'; g.fillText(k, 280, 300 + i * 52); g.fillStyle = '#1a1a1a'; g.fillText(v, 280, 326 + i * 52); });
  g.fillStyle = '#c8c8c4'; for (let i = 0; i < 9; i++) g.fillRect(50, 560 + i * 34, 520 + (i % 3) * 40, 12);
  g.fillStyle = '#8a8a8a'; g.font = '500 22px Inter, Arial'; g.fillText('Diluluskan oleh:', 50, 900); g.fillStyle = '#1a1a1a'; g.fillRect(250, 890, 220, 2); }); }
function stampTex() { return canvasTex(512, 256, (g, w, h) => { g.strokeStyle = 'rgba(200,30,40,.92)'; g.lineWidth = 16; g.strokeRect(20, 20, w - 40, h - 40); g.lineWidth = 5; g.strokeRect(42, 42, w - 84, h - 84);
  g.fillStyle = 'rgba(200,30,40,.92)'; g.font = '900 118px Inter, Arial'; g.textAlign = 'center'; g.fillText('LULUS', w / 2, h / 2 + 42);
  g.globalCompositeOperation = 'destination-out'; const r = rng(4); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${r() * .6})`; g.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 5); } }); }
/** a manila folder lying on the table; open(k) lifts the cover over its far edge (away from the reader); stamp(k) shows the red mark */
function folder() {
  const g = new T.Group(), W = .3, D = .4;
  g.add(box(W, .006, D, 0xd8b872, 0, .003, 0, { roughness: .8 })); const pg = K.mesh(new T.PlaneGeometry(W - .02, D - .02), new T.MeshStandardMaterial({ map: fileTex(), roughness: .9 }), 0, .0075, 0); pg.rotation.x = -PI / 2; g.add(pg);
  const st = K.mesh(new T.PlaneGeometry(.15, .075), new T.MeshBasicMaterial({ map: stampTex(), transparent: true, depthWrite: false }), -.05, .008, .1); st.rotation.x = -PI / 2; st.rotation.z = -.14; g.add(st); st.visible = false;
  const hinge = new T.Group(); hinge.position.set(0, .009, -D / 2); g.add(hinge); const cv = box(W, .004, D, 0xe0c27e, 0, 0, D / 2, { roughness: .8 }); hinge.add(cv);
  const lab = K.mesh(new T.PlaneGeometry(.18, .05), new T.MeshBasicMaterial({ map: canvasTex(360, 100, (c, w, h) => { c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, w, h); c.fillStyle = '#9a1e2e'; c.font = '800 40px Inter, Arial'; c.fillText('SULIT', 20, 66); c.fillStyle = '#333'; c.font = '600 28px Inter, Arial'; c.fillText('F. RAHMAN', 160, 64); }) }), 0, .0025, D * .62); lab.rotation.x = -PI / 2; lab.rotation.z = PI; hinge.add(lab);
  g.open = k => { hinge.rotation.x = -PI * .985 * clamp(k); }; g.stamp = k => { st.visible = k > .01; st.material.opacity = Math.min(1, k * 1.5); st.scale.setScalar(1 + .25 * (1 - k)); };
  g.hinge = hinge; g.W = W; g.D = D; return g; }
function rubberStamp() { const g = new T.Group(); g.add(box(.09, .028, .055, 0x2a1c14, 0, .014, 0)); g.add(box(.088, .006, .053, 0xa01818, 0, .003, 0));
  g.add(cyl(.012, .016, .07, 0x6a4022, 0, .062, 0, 20)); g.add(K.mesh(new T.SphereGeometry(.024, 24, 16), K.mat(0x6a4022), 0, .105, 0)); return g; }
function ledgerTex() { return canvasTex(900, 1200, (g, w, h) => { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c2a44'; g.font = '800 40px Inter, Arial'; g.fillText('PENYATA AKAUN SYARIKAT', 50, 80);
  g.font = '600 26px Inter, Arial'; g.fillStyle = '#666'; g.fillText('Teraju Holdings Sdn Bhd  ·  Jan–Dis', 50, 122); g.fillStyle = '#d8b060'; g.fillRect(50, 140, 800, 5);
  const rows = [['03/02', 'Bekalan pejabat', '2,140.00'], ['17/03', 'F. RAHMAN — "perunding luar"', '95,000.00', 1], ['02/05', 'Sewa gudang', '18,500.00'], ['21/06', 'BMW 530i — atas nama F. Rahman', '389,000.00', 1], ['09/08', 'Gaji kontrak', '32,000.00'], ['30/09', 'Kedai emas — cincin berlian', '48,700.00', 1], ['14/11', 'Iklan media sosial', '12,300.00'], ['05/12', 'F. RAHMAN — "bonus khas"', '120,000.00', 1]];
  rows.forEach(([d, s, v, hl], i) => { const y = 210 + i * 92; if (hl) { g.fillStyle = 'rgba(255,214,60,.55)'; g.fillRect(40, y - 40, 820, 60); } g.fillStyle = '#222'; g.font = '500 28px Inter, Arial'; g.fillText(d, 56, y); g.fillText(s, 180, y); g.textAlign = 'right'; g.font = '700 28px "DejaVu Sans Mono", monospace'; g.fillText('RM ' + v, 850, y); g.textAlign = 'left';
    if (hl) { g.strokeStyle = 'rgba(200,30,40,.85)'; g.lineWidth = 5; g.beginPath(); g.ellipse(700, y - 10, 165, 38, -.02, 0, 2 * PI); g.stroke(); } });
  g.fillStyle = '#9a1e2e'; g.font = '900 44px Inter, Arial'; g.fillText('JUMLAH: RM 652,700.00', 50, 1010); g.font = '600 26px Inter, Arial'; g.fillStyle = '#666'; g.fillText('Kelulusan: F. Rahman (tandatangan sendiri)', 50, 1060); }); }
function phoneFlat(tex) { const g = new T.Group(); g.add(box(.076, .011, .152, 0x111116, 0, .0055, 0, { metalness: .5, roughness: .35 }));
  const s = new T.Mesh(new T.PlaneGeometry(.068, .136), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); s.rotation.x = -PI / 2; s.position.y = .0115; g.add(s); g.screen = s; return g; }
const callTex = (name, sub, col = '#2fbf5a') => screenTex((g, T0) => { bgGrad(g, '#141a26', '#07090e'); statusBar(g, '11:48');
  g.fillStyle = 'rgba(255,255,255,.65)'; g.textAlign = 'center'; g.font = '500 34px Inter, Arial'; g.fillText('Panggilan masuk', SCW / 2, 210);
  g.fillStyle = '#fff'; g.font = '800 54px Inter, Arial'; g.fillText(name, SCW / 2, 300); g.font = '500 28px Inter, Arial'; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText(sub, SCW / 2, 350);
  rr(g, SCW / 2 - 90, 420, 180, 180, 90, '#d8b060'); g.fillStyle = '#16120e'; g.font = '900 84px Inter, Arial'; g.fillText('TH', SCW / 2, 540);
  const p = .5 + .5 * Math.sin(T0 * 7); phoneIcon(g, 160, 960, 62, '#e8483a'); phoneIcon(g, 440, 960, 62 + 8 * p, col); g.textAlign = 'left'; });

// ================= Smooth-look pass (Episod 2 remake): hair that hugs the skull, round mouths and brows,
// a continuous shoulder line, a soft rolled-hem tudung. Nothing floats, no hard plate edges. =================
const SKULL = { c: V3(0, .24, 0), rx: .24, ry: .24 * 1.12, rz: .24 };
const sstep = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
/** hide a mesh without touching .visible (pose() reads head.children[2].visible to show ears and shoulder balls) */
function ghost(o) { if (!o || !o.material) return; o.material = o.material.clone(); o.material.visible = false; o.castShadow = false; }
/** A hair cap that is one smooth surface over the skull. hairline(phi) gives the polar angle (radians, from the crown) where
 *  the hair ends; thick(phi, v) gives the height above the skin (v = 0 crown .. 1 hairline). At the hairline it thins to
 *  ~3 mm, so the edge lies on the skin: no gap, no floating shell, no hard rim. */
function hairCap(head, mat, hairline, thick, nu = 128, nv = 56) {
  const P = (phi, v) => {
    const tm = hairline(phi), th = Math.max(.0008, v * tm), d = V3(Math.sin(th) * Math.sin(phi), Math.cos(th), Math.sin(th) * Math.cos(phi));
    const edge = sstep(0, .2, 1 - v), t = .003 + edge * thick(phi, v);
    return V3(SKULL.c.x + d.x * (SKULL.rx + t), SKULL.c.y + d.y * (SKULL.ry + t), SKULL.c.z + d.z * (SKULL.rz + t));
  };
  const pos = [], nor = [], idx = [], e = 1e-3;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const phi = i / nu * 2 * PI, v = j / nv, p = P(phi, v);
    const du = P(phi + e, v).sub(P(phi - e, v)), dv = P(phi, Math.min(1, v + e)).sub(P(phi, Math.max(0, v - e)));
    let n = dv.clone().cross(du).normalize(); if (j === 0 || !isFinite(n.x) || n.lengthSq() < .5) n = V3(0, 1, 0);
    if (n.dot(p.clone().sub(SKULL.c)) < 0) n.negate();
    pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  const m = new T.Mesh(g, mat); mat.side = T.DoubleSide; m.castShadow = true; m.receiveShadow = true; head.add(m); return m;
}
/** hide every hair piece the older builders stacked on the head (caps, fringe blobs) */
function stripHair(p, hairHex) {
  const h = p.parts.head; ghost(h.children[1]); ghost(h.children[2]);
  h.children.slice(3).forEach(o => { if (o.isMesh && o.material && o.material.color && !o.material.isMeshBasicMaterial && o.material.color.getHex() === hairHex) ghost(o); });
}
const deg = d => d * PI / 180, gs = x => Math.exp(-x * x);
/** front/side/back hairline blend: f at phi 0 (forehead), s at +-90 deg (over the ear), b at 180 deg (nape) */
const hl3 = (f, s, b) => phi => { const c = Math.cos(phi); return deg(s + (f - s) * Math.pow(Math.max(0, c), 1.4) + (b - s) * Math.pow(Math.max(0, -c), 1.2)); };
const angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
/** HAZIQ: neat matte side-part, a soft swept fringe that dips over one brow */
function hairHaziq(p) {
  stripHair(p, 0x15100c);
  const base = hl3(60, 80, 136), part = .62;
  const line = phi => base(phi) + deg(7) * gs(angD(phi, -.45) / .45);
  const thick = (phi, v) => {
    const top = .02 + .018 * Math.pow(1 - v, .7), sweep = .016 * gs(angD(phi, -.25) / .75) * gs((v - .62) / .22);
    const groove = -.009 * gs(angD(phi, part) / .05) * sstep(.95, .55, v) * sstep(.05, .25, v);
    const sides = -.008 * Math.pow(Math.abs(Math.sin(phi)), 3) * v - .006 * sstep(.6, 1, v) * Math.max(0, -Math.cos(phi));
    return Math.max(.004, top + sweep + groove + sides);
  };
  p.hair = hairCap(p.parts.head, K.mat(0x2b1e15, { roughness: .5, metalness: .08 }), line, thick);
  return p;
}
/** FIRDAUS: glossy slicked-back hair with a combed pompadour, tight sides, fine comb lines */
function hairFirdaus(p) {
  stripHair(p, 0x0c0a08);
  const line = hl3(54, 82, 136);
  const thick = (phi, v) => {
    const top = .014 + .012 * Math.pow(1 - v, .8), pomp = .03 * gs(angD(phi, 0) / .85) * gs((v - .58) / .2);
    const comb = .0012 * Math.sin(phi * 44) * sstep(.95, .7, v) * sstep(.08, .3, v), sides = -.006 * Math.pow(Math.abs(Math.sin(phi)), 3) * v;
    return Math.max(.004, top + pomp + comb + sides);
  };
  p.hair = hairCap(p.parts.head, K.mat(0x0d0b09, { roughness: .26, metalness: .2 }), line, thick);
  return p;
}
/** round mouth (an ellipse that opens into an oval when talking) and soft capsule brows, for every face */
function softFace(p, mouthHex) {
  const q = p.parts;
  q.mouth.geometry = new T.SphereGeometry(1, 40, 20).scale(.046, .0085, .009);
  if (mouthHex !== undefined) q.mouth.material = new T.MeshBasicMaterial({ color: mouthHex });
  for (const b of [q.browL, q.browR]) if (b) b.geometry = new T.CapsuleGeometry(.0095, .066, 8, 24).rotateZ(PI / 2).scale(1, 1, .8);
  return p;
}
/** a soft shoulder line: one capsule across the top of the torso joining both shoulder balls */
function shoulderLine(p) {
  const m = p.parts.torso.material, y = new T.Mesh(new T.CapsuleGeometry(.074, .6, 12, 40).rotateZ(PI / 2), m);
  y.position.set(0, 1.388, -.005); y.scale.set(1, 1, 1.02); y.castShadow = y.receiveShadow = true; p.add(y); p.parts.yoke = y; return p;
}
/** round the open sleeve / trouser ends with a small rolled cuff, so no cylinder ends in a hard rim */
function softCuffs(p) {
  for (const n of ['armL', 'armR', 'legL', 'legR']) { const piv = p.parts[n], arm = n[0] === 'a', len = arm ? .58 : .8, lo = piv.children[2];
    if (!lo || !lo.geometry || !lo.geometry.parameters) continue; const r = lo.geometry.parameters.radiusBottom;
    const c = K.mesh(new T.TorusGeometry(r - .006, .0075, 12, 48), lo.material, 0, -len + .004, 0); c.rotation.x = PI / 2; piv.add(c); }
  return p;
}
/** RINA's tudung + kain rebuilt: a bell drape with a rolled (round) hem, a skirt that tucks under the jacket */
function rinaSmooth(p) {
  const old = []; p.traverse(o => { if (o.isMesh && o.geometry && (o.geometry.type === 'LatheGeometry' || (o.geometry.type === 'CylinderGeometry' && o.parent === p && o.position.y < .5))) old.push(o); });
  old.forEach(o => o.parent.remove(o));
  const TM = K.mat(0xcdb79c, { roughness: .85, side: T.DoubleSide });
  const outer = [[.14, .02], [.21, -.01], [.29, -.035], [.37, -.075], [.425, -.14], [.45, -.21], [.46, -.265]];
  const hem = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * PI; hem.push([.448 + .012 * Math.cos(a), -.268 - .012 * Math.sin(a)]); }
  const inner = [[.436, -.25], [.43, -.2], [.405, -.13], [.35, -.07], [.27, -.03], [.19, 0], [.13, .02]];
  const prof = [...outer, ...hem.slice(1), ...inner].map(([r, y]) => new T.Vector2(r, y));
  const drape = K.mesh(new T.LatheGeometry(prof, 96), TM, 0, 1.5, -.005); drape.scale.set(1.12, 1, .84); drape.castShadow = false; p.add(drape); p.drape = drape;
  const SM = K.mat(0x22252b, { roughness: .8 });
  const skirt = K.mesh(new T.CylinderGeometry(.238, .335, .9, 72, 1, true), new T.MeshStandardMaterial({ color: 0x22252b, roughness: .8, side: T.DoubleSide }), 0, .45, 0); skirt.scale.z = .62; p.add(skirt);
  const hemR = K.mesh(new T.TorusGeometry(.335, .011, 12, 96), SM, 0, .011, 0); hemR.rotation.x = PI / 2; hemR.scale.set(1, .62, 1); p.add(hemR);
  return p;
}
// every builder used in this episode goes through the smooth pass
{ const H0 = haziq, F0 = firdaus, R0 = rina;
  haziq = () => softCuffs(shoulderLine(softFace(hairHaziq(H0()))));
  firdaus = () => softCuffs(shoulderLine(softFace(hairFirdaus(F0()))));
  rina = () => softCuffs(softFace(rinaSmooth(R0()), 0x7a3a3a)); }

// ================= Kononnya Driver Grab — Episod 1 shots =================
const at = (p, x, z, ry = 0, y = 0) => { p.position.set(x, y, z); p.rotation.y = ry; p.baseY = y; return p; };
const yawTo = (p, x, z) => Math.atan2(x - p.position.x, z - p.position.z);
const camTo = (cam, p, l) => { cam.position.set(...p); cam.lookAt(...l); };
function holdObj(p, arm, w, obj, off) { reach(p, arm, w); const hp = handAt(p, arm, p.parts[arm].userData.bend); obj.position.copy(hp); if (off) obj.position.add(off); return hp; }
const LW = (p, x, y, z) => { p.updateMatrixWorld(true); return p.localToWorld(V3(x, y, z)); };
/** standing guests at [x, z] spots, each turned toward (lx, lz) */
function standGuests(scene, spots, seed, lx = 0, lz = 0) { return spots.map(([x, z], i) => { const g = guest(seed + i); scene.add(g); at(g, x, z); g.rotation.y = yawTo(g, lx, lz); g.ry0 = g.rotation.y; return g; }); }
/** everyone round the tables, seated; ladies lose the standing kain (legs take its colour) */
function fillTables(scene, idx, n = 5, seed = 40) { const all = []; idx.forEach((ti, k) => all.push(...seatGuests(scene, scene.tables[ti], n, seed + k * 11))); all.forEach(g => { if (g.kain) g.kain.visible = false; }); return all; }
function seatedPose(g, T0, i, lk = 0, look) { P.reset(g); K.sit(g); g.position.y = g.baseY; const s = g.scale.x;
  const fw = V3(Math.sin(g.rotation.y), 0, Math.cos(g.rotation.y)), sd = V3(Math.cos(g.rotation.y), 0, -Math.sin(g.rotation.y));
  for (const [arm, sx] of [['armL', -1], ['armR', 1]]) reach(g, arm, g.position.clone().setY(.8 * s).addScaledVector(fw, .36 * s).addScaledVector(sd, sx * .16 * s));
  if (look !== undefined) g.parts.head.rotation.y = clamp(look - g.rotation.y, -1, 1) * .8;
  if (lk) laugh(g, T0, i * 1.7, lk); }
const sparkle = (scene) => { const s = glowSprite(.16, '255,255,255', 0); scene.add(s); return (pos, k, T0) => { s.position.copy(pos); s.material.opacity = k * (.6 + .4 * Math.sin(T0 * 14)); s.scale.setScalar(.1 + .08 * k * Math.abs(Math.sin(T0 * 7))); }; };
/** wet patch on Haziq's shirt (grows k 0..1) */
function wetRig(h) { const m = new T.MeshStandardMaterial({ color: 0x3e6a92, transparent: true, opacity: .55, roughness: .15, depthWrite: false }); const g = new T.Group(); h.add(g);
  const a = new T.Mesh(new T.CircleGeometry(.13, 28), m); a.position.set(-.02, 1.2, .158); g.add(a); const b2 = new T.Mesh(new T.CircleGeometry(.07, 20), m); b2.position.set(.08, 1.08, .158); g.add(b2);
  const dr = []; for (let i = 0; i < 3; i++) { const d = new T.Mesh(new T.PlaneGeometry(.025, .14), m); d.position.set(-.08 + i * .07, 1.02, .158); g.add(d); dr.push(d); }
  return k => { g.visible = k > .01; const s = Math.max(.01, k); a.scale.set(s, s * 1.15, 1); b2.scale.setScalar(Math.max(.01, k * 1.1 - .1)); dr.forEach((d, i) => { const q = clamp(k * 1.4 - .3 - i * .1); d.scale.set(1, Math.max(.01, q), 1); d.position.y = 1.08 - .07 * q; }); }; }

const GOLDC = 0xf2c66a;
const AR1 = 'اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ', AR2 = 'وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ';
const arHTML = (o1, o2) => `<div style="position:absolute;top:24%;left:4%;right:4%;text-transform:none;letter-spacing:0;font-family:Amiri,serif;font-weight:700;direction:rtl;color:#f6dc96;line-height:1.75;text-shadow:0 0 calc(var(--u)*26px) rgba(255,200,90,.55),0 4px 18px rgba(0,0,0,.8)">
  <div style="font-size:1.0em;opacity:${o1}">${AR1}</div><div style="font-size:1.0em;opacity:${o2}">${AR2}</div></div>`;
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
function carpetTexJ() { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#1f5a3a'; g.fillRect(0, 0, 512, 512);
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
  const fl = new T.Mesh(new T.PlaneGeometry(14, 14), new T.MeshStandardMaterial({ map: carpetTexJ(), roughness: 1 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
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



// =====================================================================================
// SPECIAL JUMAAT: Doa Nabi Musa (Surah Al-Qasas: 24), the first Friday of 2027
// The prophet is never shown: his story is told through footprints, an empty shade, the well of Madyan, its flock and a lit house.
// The practice is shown through Amir, an ordinary young man in a small city flat.
// =====================================================================================
const AYAH = ['رَبِّ', 'إِنِّي لِمَا أَنْزَلْتَ إِلَيَّ', 'مِنْ خَيْرٍ فَقِيرٌ'];
const TRANSLIT = ['Rabbi,', 'inni lima anzalta ilayya', 'min khairin faqir.'];
const SUN_ASAR = 0xffc27a, SUN_SET = 0xff8a4a;
const softMat = (c, o = {}) => K.mat(c, Object.assign({ flatShading: false }, o));
const smesh = (g, c, x, y, z, o) => K.mesh(g, softMat(c, o), x, y, z);
/** a box that keeps hard faces but soft edges (the high-poly patch rounds them), smooth shaded */
const sbox = (w, h, d, c, x, y, z, o) => smesh(new T.BoxGeometry(w, h, d), c, x, y, z, o);
const scyl = (rt, rb, h, c, x, y, z, seg = 32, o) => smesh(new T.CylinderGeometry(rt, rb, h, seg), c, x, y, z, o);
/** additive light shaft: a long soft-edged quad from a to b */
function shaftTex() { return canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h); const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(.15, 'rgba(0,0,0,1)'); v.addColorStop(.8, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = v; g.fillRect(0, 0, w, h); }); }
let _shT; function shaft(from, to, width, col = 0xffd9a0, op = .18) {
  _shT = _shT || shaftTex(); const a = V3(...from), b = V3(...to), len = a.distanceTo(b);
  const m = new T.Mesh(new T.PlaneGeometry(width, len), new T.MeshBasicMaterial({ map: _shT, color: col, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }));
  m.position.copy(a).add(b).multiplyScalar(.5); m.lookAt(b); m.rotateX(PI / 2); m.userData.op = op; m.castShadow = m.receiveShadow = false; return m;
}
/** pointed (Moorish) arch outline as a THREE.Shape: width w, straight sides up to h0, apex at h */
function archShape(w, h0, h, hole) { const s = hole ? new T.Path() : new T.Shape(), x = w / 2;
  s.moveTo(-x, 0); s.lineTo(-x, h0); s.quadraticCurveTo(-x, h0 + (h - h0) * .75, 0, h); s.quadraticCurveTo(x, h0 + (h - h0) * .75, x, h0); s.lineTo(x, 0); s.lineTo(-x, 0); return s; }
function archPanel(w, h0, h, col, o = {}) { const g = new T.ShapeGeometry(archShape(w, h0, h), 24); const m = new T.Mesh(g, o.basic ? new T.MeshBasicMaterial({ color: col, fog: o.fog ?? true }) : softMat(col, o)); return m; }
/** a frame of an arch: outer arch minus inner arch, extruded with a soft bevel */
function archFrame(w, h0, h, t, d, col, o = {}) { const s = archShape(w + 2 * t, h0, h + t); s.holes.push(archShape(w, h0, h, true));
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: .01, bevelSize: .01, bevelSegments: 3, curveSegments: 24 }); g.translate(0, 0, -d / 2); return new T.Mesh(g, softMat(col, o)); }
/** onion dome: lathe profile, radius r, height h */
function onionDome(r, h, col, o = {}) { const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40, y = u * h;
    const rad = u < .55 ? r * (1 + .12 * Math.sin(u / .55 * PI)) * Math.cos(Math.max(0, u - .35) * 1.6) : r * 1.02 * Math.pow(Math.max(0, 1 - (u - .55) / .45), 1.25) * (1 + .25 * Math.max(0, .75 - u)); pts.push(new T.Vector2(Math.max(.001, rad), y)); }
  const m = new T.Mesh(new T.LatheGeometry(pts, 64), softMat(col, o)); m.castShadow = m.receiveShadow = true; return m; }
function crescent(s, col = 0xe8c060) { const g = new T.Group(); g.add(scyl(.02 * s, .02 * s, .5 * s, col, 0, .25 * s, 0, 12, { metalness: .7, roughness: .3 }));
  const tor = smesh(new T.TorusGeometry(.12 * s, .025 * s, 10, 32, PI * 1.45), col, 0, .62 * s, 0, { metalness: .7, roughness: .3 }); tor.rotation.z = PI * .78; g.add(tor);
  g.add(smesh(new T.SphereGeometry(.05 * s, 16, 12), col, 0, .42 * s, 0, { metalness: .7, roughness: .3 })); return g; }
/** soft wavy curtain: a plane with folds, w x h, hanging from its top edge */
function curtain(w, h, col, folds = 6, amp = .05) { const g = new T.PlaneGeometry(w, h, 48, 8), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin((x / w + .5) * folds * 2 * PI) * amp); } g.computeVertexNormals(); g.translate(0, -h / 2, 0);
  const m = new T.Mesh(g, softMat(col, { side: T.DoubleSide, roughness: .95 })); m.castShadow = m.receiveShadow = true; m.base = Float32Array.from(p.array); m.w = w; m.folds = folds; m.amp = amp;
  m.sway = (t, a = 1) => { for (let i = 0; i < p.count; i++) { const x = m.base[i * 3], y = m.base[i * 3 + 1], d = clamp(-y / h); p.setZ(i, Math.sin((x / w + .5) * folds * 2 * PI + Math.sin(t * .7) * .3 * d * a) * amp + Math.sin(t * 1.3 + x * 3) * .03 * d * a); }
    p.needsUpdate = true; g.computeVertexNormals(); }; return m; }
/** a slow flock of birds (dark Vs) */
function flock(scene, n, c, spread, seed = 4, col = 0x2a2420) { const r = rng(seed), gs = []; const m = softMat(col, { side: T.DoubleSide });
  for (let i = 0; i < n; i++) { const b = new T.Group(); const wl = new T.Mesh(new T.PlaneGeometry(.5, .12), m), wr = wl.clone(); wl.position.x = -.25; wr.position.x = .25; const pl = new T.Group(), pr = new T.Group(); pl.add(wl); pr.add(wr); b.add(pl, pr);
    b.o = [r() * 9, (r() - .5) * spread[0], (r() - .5) * spread[1], (r() - .5) * spread[2], .7 + r() * .6]; b.pl = pl; b.pr = pr; scene.add(b); gs.push(b); }
  addLife(scene, t => gs.forEach(b => { const [o, x, y, z, s] = b.o; b.position.set(c[0] + x + ((t * s * .9 + o * 3) % 30) - 15, c[1] + y + Math.sin(t * .6 + o) * .4, c[2] + z); b.scale.setScalar(s * .9);
    const f = Math.sin(t * 7 * s + o) * .55; b.pl.rotation.z = f; b.pr.rotation.z = -f; })); return gs; }

let _genv; function goldEnv() { if (_genv) return _genv;
  const tex = canvasTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8aa8d8'); gr.addColorStop(.4, '#ffe6c0'); gr.addColorStop(.5, '#d89a60'); gr.addColorStop(.56, '#5a3a24'); gr.addColorStop(1, '#1a120c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,250,235,.95)'; g.fillRect(0, 70, w, 16); for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(i * 170 + 80, 150, 26, 0, 2 * PI); g.fill(); } g.fillStyle = 'rgba(255,200,130,.7)'; g.fillRect(0, 300, w, 8); });
  tex.mapping = T.EquirectangularReflectionMapping; const pm = new T.PMREMGenerator(K.renderer); _genv = pm.fromEquirectangular(tex).texture; pm.dispose(); return _genv; }
/** give every metal in the scene something warm to reflect */
function metalEnv(scene, k = 1) { scene.traverse(m => { if (m.isMesh && m.material && m.material.isMeshStandardMaterial && m.material.metalness > .25) { m.material.envMap = goldEnv(); m.material.envMapIntensity = k; m.material.needsUpdate = true; } }); return scene; }

// ---------------- Amir: a young man, maroon baju melayu, black kopiah, kain pelikat ----------------
function amir() {
  const p = abahN(); p.armOut = () => p.sarong.visible ? .2 : 0; p.parts.head.children[2].receiveShadow = false;
  p.traverse(o => { if (!o.isMesh || !o.material || !o.material.color) return; const h = o.material.color.getHex();
    if (h === 0x2f8f7f) { o.material = o.material.clone(); o.material.color.set(0x7c2c3a); }
    else if (h === 0x24786a) { o.material = o.material.clone(); o.material.color.set(0x5a1c28); }
    else if (h === 0xd8d8d8) { if (o.geometry && o.geometry.type === 'CapsuleGeometry') o.visible = false; else { o.material = o.material.clone(); o.material.color.set(0x1a1512); } } });
  const SC = .85; p.scale.setScalar(SC); const m0 = p.mode; p.mode = md => { m0(md); p.baseY *= SC; }; p.mode('stand');
  p.parts.head.children.filter(o => o.geometry && o.geometry.type === 'CylinderGeometry' && o.position.y > .45).forEach(o => { o.scale.y = .8; o.position.y = .47; });
  p.name = 'Amir'; return p;
}
/** abahSila with the arms kept clear of the torso (the stock pose lets the upper arms sink into the baju) */
function silaA(p, T0, r = 0) { abahSila(p, T0, r); const o = .14 + .14 * smooth(r); p.parts.armL.rotation.z -= o; p.parts.armR.rotation.z += o; }
/** sitting sila on the sejadah, hands raised in doa (r 0..1), head bowed a little */
function doaA(p, T0, r = 1, head = .16, eyes = true) { silaA(p, T0, r); p.parts.head.rotation.x = head + Math.sin(T0 * .7) * .01; if (eyes) p.parts.eyes.forEach(e => e.scale.y = .22); }
/** tasbih: a loop of beads */
function tasbih() { const g = new T.Group(), m = softMat(0x6a3a1e, { roughness: .4 }); for (let i = 0; i < 33; i++) { const a = i / 33 * 2 * PI; const b = new T.Mesh(new T.SphereGeometry(.009, 12, 8), m); b.position.set(Math.cos(a) * .055, 0, Math.sin(a) * .09 - .07); g.add(b); }
  const t = new T.Mesh(new T.CylinderGeometry(.006, .01, .04, 12), softMat(0xd8b04a, { metalness: .6, roughness: .35 })); t.position.set(0, 0, -.18); t.rotation.x = PI / 2; g.add(t); return g; }

// ---------------- the flat: a small city flat, 6 x 6 m; window on the back wall, front door on the left ----------------
function woodTex(base = '#a87850') { return canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(9);
  for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(${60 + r() * 40},${35 + r() * 25},${15 + r() * 15},${.12 + r() * .12})`; g.fillRect(0, i * 64, w, 64); g.fillStyle = 'rgba(40,22,10,.35)'; g.fillRect(0, i * 64, w, 2);
    const off = r() * w; g.fillRect(off, i * 64, 2, 64); }
  for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(70,40,18,${.05 + r() * .08})`; g.lineWidth = 1; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + (r() - .5) * 8, w * .6, y + (r() - .5) * 8, w, y + (r() - .5) * 6); g.stroke(); } }, [3, 3]); }
function skylineTex(mood) { return canvasTex(2048, 1024, (g, w, h) => {
  const sky = { night: ['#0b1230', '#1c2a5a', '#3a3a6a'], asar: ['#7fb2e2', '#cfe0ee', '#ffe2b0'], sunset: ['#3d3a78', '#c86a7a', '#ffb060'] }[mood];
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, sky[0]); gr.addColorStop(.55, sky[1]); gr.addColorStop(.85, sky[2]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (mood === 'sunset') { const sg = g.createRadialGradient(w * .62, h * .7, 0, w * .62, h * .7, 260); sg.addColorStop(0, 'rgba(255,240,200,1)'); sg.addColorStop(.12, 'rgba(255,214,140,.95)'); sg.addColorStop(1, 'rgba(255,150,80,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h); }
  if (mood === 'asar') { const sg = g.createRadialGradient(w * .7, h * .35, 0, w * .7, h * .35, 380); sg.addColorStop(0, 'rgba(255,250,230,.95)'); sg.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h); }
  if (mood === 'night') { const r = rng(3); for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(255,255,240,${.3 + r() * .6})`; g.fillRect(r() * w, r() * h * .55, 2, 2); } }
  // far skyline layers
  const layer = (seed, base, col, hmin, hmax, lit) => { const r = rng(seed); let x = -20; while (x < w) { const bw = 40 + r() * 110, bh = hmin + r() * (hmax - hmin); g.fillStyle = col; g.fillRect(x, base - bh, bw, bh + 400);
      if (lit) for (let yy = base - bh + 14; yy < base - 10; yy += 18) for (let xx = x + 8; xx < x + bw - 8; xx += 14) if (r() < lit) { g.fillStyle = mood === 'night' ? `rgba(255,${200 + r() * 40},${120 + r() * 60},${.6 + r() * .4})` : 'rgba(255,240,210,.35)'; g.fillRect(xx, yy, 6, 8); g.fillStyle = col; }
      x += bw + 4 + r() * 10; } };
  const far = { night: '#1a2248', asar: '#9fb2c6', sunset: '#7a5a78' }[mood], mid = { night: '#121834', asar: '#7d8fa2', sunset: '#553e5c' }[mood], near = { night: '#0b0f22', asar: '#5f6e80', sunset: '#3a2a40' }[mood];
  layer(11, h * .8, far, 60, 220, mood === 'night' ? .18 : 0);
  // the masjid on the skyline: dome and two minarets
  g.fillStyle = mid; const mx = w * .3, my = h * .8; g.beginPath(); g.ellipse(mx, my - 150, 70, 80, 0, PI, 0); g.fill(); g.fillRect(mx - 90, my - 150, 180, 160); g.fillRect(mx - 150, my - 330, 18, 340); g.fillRect(mx + 132, my - 330, 18, 340);
  g.beginPath(); g.moveTo(mx - 152, my - 330); g.lineTo(mx - 141, my - 370); g.lineTo(mx - 130, my - 330); g.fill(); g.beginPath(); g.moveTo(mx + 130, my - 330); g.lineTo(mx + 141, my - 370); g.lineTo(mx + 152, my - 330); g.fill();
  g.fillRect(mx - 2, my - 262, 4, 34);
  layer(23, h * .86, mid, 40, 160, mood === 'night' ? .3 : 0); layer(37, h * .95, near, 30, 120, mood === 'night' ? .35 : 0);
}); }
function wallClockTex() { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  t.set = (hh, mm) => { g.fillStyle = '#f6f2ea'; g.beginPath(); g.arc(128, 128, 124, 0, 2 * PI); g.fill(); g.strokeStyle = '#2a2a2e'; g.lineWidth = 10; g.stroke();
    g.fillStyle = '#2a2a2e'; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; g.save(); g.translate(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); g.rotate(a); g.fillRect(-3, -10, 6, i % 3 ? 12 : 20); g.restore(); }
    const hand = (a, l, wd, c) => { g.save(); g.translate(128, 128); g.rotate(a); g.fillStyle = c; g.beginPath(); g.roundRect(-wd / 2, -l, wd, l + 14, wd / 2); g.fill(); g.restore(); };
    hand((hh % 12 + mm / 60) / 12 * 2 * PI, 58, 10, '#1c1c20'); hand(mm / 60 * 2 * PI, 88, 7, '#1c1c20'); g.fillStyle = '#c0302a'; g.beginPath(); g.arc(128, 128, 8, 0, 2 * PI); g.fill(); t.needsUpdate = true; };
  t.set(10, 10); return t; }
function calendarTex(month = 'JANUARI 2027') { return canvasTex(400, 560, (g, w, h) => { const jan = month.startsWith('JAN'); g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); g.fillStyle = jan ? '#1f6a4a' : '#c0302a'; g.fillRect(0, 0, w, 96);
  g.fillStyle = '#fff'; g.font = '800 38px Inter, Arial'; g.textAlign = 'center'; g.fillText(month, w / 2, 62); g.fillStyle = '#4a4a50'; g.font = '700 18px Inter, Arial';
  ['I', 'S', 'R', 'K', 'J', 'S', 'A'].forEach((d, i) => { g.fillStyle = i === 4 ? '#1f6a4a' : '#4a4a50'; g.fillText(d, 36 + i * 54, 132); }); g.font = '600 26px Inter, Arial';
  const off = jan ? 3 : 1;
  for (let d = 1; d <= 31; d++) { const c = (d + off) % 7, r = Math.floor((d + off) / 7); const x = 36 + c * 54, y = 180 + r * 66; g.fillStyle = jan ? (c === 4 ? '#1f6a4a' : '#2a2a30') : '#b0b0b6'; g.fillText(String(d), x, y);
    if (!jan) { g.strokeStyle = 'rgba(192,48,42,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 16, y - 18); g.lineTo(x + 16, y + 6); g.stroke(); }
    if (jan && d === 1) { g.strokeStyle = '#c89a2a'; g.lineWidth = 5; g.beginPath(); g.arc(x, y - 9, 25, 0, 2 * PI); g.stroke(); g.font = '700 13px Inter, Arial'; g.fillStyle = '#c89a2a'; g.fillText('JUMAAT', x, y + 22); g.font = '600 26px Inter, Arial'; } } }); }
function walletTex() { return canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#3a2416'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6a4a30'; g.setLineDash([6, 5]); g.lineWidth = 3; g.strokeRect(10, 10, w - 20, h - 20); }); }
/** helmet + delivery box: a rider's day job, by the door */
function riderKit() { const g = new T.Group();
  const hm = smesh(new T.SphereGeometry(.15, 32, 20, 0, 2 * PI, 0, PI * .62), 0x1f6f8b, 0, .15, 0, { roughness: .35, metalness: .1 }); hm.scale.set(1, 1.05, 1.15); g.add(hm);
  const vis = smesh(new T.SphereGeometry(.152, 32, 16, -PI * .38, PI * .76, PI * .28, PI * .27), 0x101418, 0, .15, .004, { roughness: .05, metalness: .5 }); vis.scale.set(1, 1.05, 1.15); g.add(vis);
  g.add(scyl(.15, .15, .02, 0x14181c, 0, .065, 0, 32)); return g; }
function deliveryBox() { const g = new T.Group(); g.add(sbox(.44, .4, .38, 0xd8562a, 0, .2, 0, { roughness: .6 })); g.add(sbox(.46, .03, .4, 0xb8461f, 0, .41, 0));
  g.add(sbox(.3, .08, .002, 0xf6efe0, 0, .25, .191)); for (const x of [-.18, .18]) g.add(sbox(.025, .3, .02, 0x2a2a2e, x, .55, -.17)); g.add(sbox(.38, .025, .02, 0x2a2a2e, 0, .7, -.17)); return g; }
function plant(h = 1) { const g = new T.Group(); g.add(scyl(.16, .12, .3, 0xe8e2d6, 0, .15, 0, 32, { roughness: .6 })); g.add(scyl(.15, .15, .02, 0x3a2a1e, 0, .29, 0));
  const r = rng(Math.round(h * 100)); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI + r(), l = .35 + r() * .3 * h; const st = new T.Group(); st.position.y = .3; st.rotation.set(Math.cos(a) * .6, 0, Math.sin(a) * .6); g.add(st);
    st.add(scyl(.008, .01, l, 0x3a6a2a, 0, l / 2, 0, 8)); const lf = smesh(new T.SphereGeometry(.13, 24, 12), 0x3d7a3a, 0, l + .05, 0, { roughness: .7 }); lf.scale.set(1, .18, 1.5); lf.rotation.x = .5; st.add(lf); } return g; }
function frameArt(w, h, draw) { const g = new T.Group(); g.add(sbox(w + .06, h + .06, .03, 0x2a1e16)); const t = canvasTex(256, Math.round(256 * h / w), draw);
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: .8 })); m.position.z = .017; g.add(m); return g; }
const FL = { win: [0, -3], door: [-3, .6], man: [0, 0, -1.15], table: [1.3, 1.5] };
function flat(mood = 'asar') {
  const scene = new T.Scene(), night = mood === 'night', sunset = mood === 'sunset';
  scene.background = new T.Color(night ? 0x0c1022 : 0x302820); scene.fog = new T.Fog(night ? 0x0c1022 : 0xf0d8b0, 18, 40);
  const hemi = new T.HemisphereLight(night ? 0x6a7ab0 : 0xfff0dc, night ? 0x2a2028 : 0x6a4a30, night ? .62 : .75); scene.add(hemi);
  // sun through the window (low, warm); at night the cool city glow
  const sun = new T.DirectionalLight(night ? 0x6a80c0 : sunset ? SUN_SET : SUN_ASAR, night ? .35 : sunset ? 3.4 : 3.0); sun.position.set(night ? -2 : -1.6, night ? 4 : sunset ? 2.6 : 3.6, -9); sun.target.position.set(.4, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 7; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; const sc = sun.shadow.camera; sc.left = -5; sc.right = 5; sc.top = 5; sc.bottom = -5; sc.near = 1; sc.far = 30;
  scene.add(sun, sun.target); scene.sun = sun;
  const WALL = night ? 0xcfc4b0 : 0xeee2cc, wallM = softMat(WALL, { roughness: .95 });
  const floor = new T.Mesh(new T.PlaneGeometry(6, 6), new T.MeshStandardMaterial({ map: woodTex(), roughness: .55, metalness: .05 })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; scene.add(floor);
  const ceil = new T.Mesh(new T.PlaneGeometry(6, 6), softMat(0xf4efe6)); ceil.rotation.x = PI / 2; ceil.position.y = 2.9; scene.add(ceil);
  const wb = (w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), wallM); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  // back wall with the window opening (x -1.3..1.3, y .8..2.5)
  wb(1.7 + .02, 2.9, .2, -2.15, 1.45, -3.1); wb(1.7 + .02, 2.9, .2, 2.15, 1.45, -3.1); wb(2.6, .8, .2, 0, .4, -3.1); wb(2.6, .4, .2, 0, 2.7, -3.1);
  // left wall with the door opening (z .15..1.05, y 0..2.1), right wall, front wall
  wb(.2, 2.9, 3.15, -3.1, 1.45, -1.43); wb(.2, 2.9, 1.95, -3.1, 1.45, 2.03); wb(.2, .8, .9, -3.1, 2.5, .6);
  wb(.2, 2.9, 6.4, 3.1, 1.45, 0); wb(6.4, 2.9, .2, 0, 1.45, 3.1);
  scene.add(sbox(6, .1, .03, 0xd8ccb6, 0, .05, -2.99)); scene.add(sbox(.03, .1, 6, 0xd8ccb6, 2.99, .05, 0)); scene.add(sbox(.03, .1, 6, 0xd8ccb6, -2.99, .05, 0)); // skirting
  // window: frame, mullions, sill, glass, curtains, the city outside
  const WF = 0xf4f0e8; [[2.7, .07, 0, 2.53], [2.7, .07, 0, .77]].forEach(([w, h, x, y]) => scene.add(sbox(w, h, .14, WF, x, y, -3.03)));
  [-1.33, 0, 1.33].forEach(x => scene.add(sbox(.07, 1.76, .14, WF, x, 1.65, -3.03))); scene.add(sbox(2.9, .05, .3, 0xe8e0d0, 0, .77, -2.92));
  const glass = new T.Mesh(new T.PlaneGeometry(2.6, 1.7), new T.MeshStandardMaterial({ color: 0xbfd8e8, transparent: true, opacity: .1, roughness: .05, metalness: .3, depthWrite: false })); glass.position.set(0, 1.65, -3.05); scene.add(glass);
  const city = new T.Mesh(new T.PlaneGeometry(46, 23), new T.MeshBasicMaterial({ map: skylineTex(mood), fog: false })); city.position.set(2, 3.4, -24); scene.add(city);
  const rod = scyl(.012, .012, 3.6, 0xb89060, 0, 2.62, -2.86, 16, { metalness: .6, roughness: .3 }); rod.rotation.z = PI / 2; scene.add(rod);
  const cuL = curtain(.75, 2.0, night ? 0x6a7a8a : 0xd8c8a8, 5, .045), cuR = curtain(.75, 2.0, night ? 0x6a7a8a : 0xd8c8a8, 5, .045); cuL.position.set(-1.55, 2.6, -2.86); cuR.position.set(1.55, 2.6, -2.86); scene.add(cuL, cuR);
  const sheer = curtain(1.2, 1.9, 0xfff6ea, 7, .03); sheer.material = sheer.material.clone(); sheer.material.transparent = true; sheer.material.opacity = .28; sheer.position.set(-.75, 2.6, -2.93); sheer.castShadow = false; scene.add(sheer);
  addLife(scene, t => { cuL.sway(t, .5); cuR.sway(t + 2, .5); sheer.sway(t * 1.3, 1.4); });
  // a few nearer blocks outside for parallax
  [[-7, -9, 3, 9, 3, 0x8a96a8], [6, -11, 4, 12, 4, 0x9aa4b0], [11, -16, 5, 16, 5, 0x7f8a9c], [-12, -15, 5, 13, 4, 0x8c94a2]].forEach(([x, z, w, h, d, c]) => { const b = sbox(w, h, d, night ? 0x1a2036 : sunset ? 0x6a5068 : c, x, h / 2 - 6, z); b.castShadow = false; scene.add(b);
    if (night) { const r = rng(x * 7 + 50); for (let i = 0; i < 26; i++) { const lw = box(.25, .3, .02, 0xffd08a, x - w / 2 + .4 + r() * (w - .8), -6 + 1 + r() * (h - 2), z + d / 2 + .02, { emissive: 0xffc070, emissiveIntensity: 1.4 }); lw.castShadow = false; scene.add(lw); } } });
  // floor rug, sejadah facing the window (qiblat), rehal + mushaf, tasbih
  const rug = new T.Mesh(new T.CircleGeometry(1.25, 64), new T.MeshStandardMaterial({ map: canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#e6dcc8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b89a70'; for (let r = 60; r < 256; r += 34) { g.lineWidth = r % 68 ? 3 : 8; g.beginPath(); g.arc(256, 256, r, 0, 2 * PI); g.stroke(); } }), roughness: 1 }));
  rug.rotation.x = -PI / 2; rug.position.set(-.2, .004, -.8); rug.scale.y = .78; rug.receiveShadow = true; scene.add(rug);
  const sj = sejadah(); sj.position.set(0, .012, -1.45); sj.rotation.z = 0; scene.add(sj); scene.sj = sj;
  const tb = tasbih(); tb.position.set(.42, .02, -1.25); tb.rotation.y = .6; scene.add(tb); scene.tasbih = tb;
  // living side (right): low sofa, side table + lamp, plant, framed art, wall clock, calendar
  const sofa = new T.Group(); sofa.position.set(2.45, 0, -.6); sofa.rotation.y = -PI / 2; scene.add(sofa); const SO = 0x5a6a78;
  sofa.add(sbox(1.9, .38, .8, SO, 0, .27, 0)); sofa.add(sbox(1.9, .5, .2, SO, 0, .66, -.32)); for (const x of [-.95, .95]) sofa.add(sbox(.2, .6, .82, SO, x, .32, 0)); for (const x of [-.45, .45]) sofa.add(sbox(.86, .12, .66, 0x6a7a88, x, .51, .04));
  const cush = sbox(.38, .34, .12, 0xd8a84a, .55, .66, -.18); cush.rotation.set(-.2, 0, .15); sofa.add(cush); for (const x of [-.85, .85]) for (const z of [-.3, .3]) sofa.add(scyl(.025, .02, .08, 0x2a1e16, x, .04, z, 12));
  const st = new T.Group(); st.position.set(2.6, 0, -2.45); scene.add(st); st.add(scyl(.24, .24, .03, 0x6a4428, 0, .55, 0, 40)); st.add(scyl(.03, .03, .54, 0x3a2a1e, 0, .27, 0, 12)); st.add(scyl(.16, .18, .02, 0x3a2a1e, 0, .01, 0, 32));
  st.add(scyl(.05, .07, .3, 0xe8e0d0, 0, .72, 0, 24)); const shade = scyl(.12, .17, .2, 0xf6ead0, 0, .95, 0, 32, { emissive: 0xffd8a0, emissiveIntensity: night ? .9 : .05, side: T.DoubleSide }); st.add(shade);
  if (night) { const ll = new T.PointLight(0xffc890, 2.2, 3.5, 1.6); ll.position.set(2.6, 1.0, -2.45); scene.add(ll); }
  const pl = plant(1.1); pl.position.set(-2.6, 0, -1.35); scene.add(pl); const pl2 = plant(.8); pl2.position.set(1.85, 0, -2.6); pl2.scale.setScalar(.8); scene.add(pl2);
  const art = frameArt(.9, .6, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f0c890'); gr.addColorStop(1, '#a8684a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#6a4a3a'; g.beginPath(); g.moveTo(0, h); g.lineTo(w * .35, h * .45); g.lineTo(w * .6, h * .75); g.lineTo(w * .8, h * .5); g.lineTo(w, h); g.fill(); g.fillStyle = '#fff2d0'; g.beginPath(); g.arc(w * .7, h * .3, 18, 0, 2 * PI); g.fill(); });
  art.position.set(2.99, 1.55, -.6); art.rotation.y = -PI / 2; scene.add(art);
  const ct = wallClockTex(), clock = new T.Group(); clock.position.set(-2.1, 2.15, -2.99); scene.add(clock); clock.add(scyl(.2, .2, .04, 0x2a2a2e, 0, 0, 0, 48)); clock.children[0].rotation.x = PI / 2;
  const cf = new T.Mesh(new T.CircleGeometry(.185, 48), new T.MeshStandardMaterial({ map: ct, roughness: .5 })); cf.position.z = .022; clock.add(cf); scene.clock = ct;
  const cal = new T.Mesh(new T.PlaneGeometry(.4, .56), new T.MeshStandardMaterial({ map: calendarTex(), roughness: .8 })); cal.position.set(2.99, 1.5, 1.6); cal.rotation.y = -PI / 2; scene.add(cal); scene.cal = cal;
  scene.add(sbox(.02, .02, .3, 0x8a8a8a, 2.99, 1.8, 1.6));
  // dining corner (front right): small table, two chairs, pendant lamp, the wallet
  const [TX, TZ] = FL.table, tbl = new T.Group(); tbl.position.set(TX, 0, TZ); scene.add(tbl); tbl.add(scyl(.5, .5, .04, 0x8a5a34, 0, .74, 0, 48, { roughness: .45 })); tbl.add(scyl(.05, .07, .72, 0x3a2a1e, 0, .37, 0, 16)); tbl.add(scyl(.28, .32, .03, 0x3a2a1e, 0, .015, 0, 32));
  const chairAt = (x, z, ry) => { const c = new T.Group(); c.position.set(x, 0, z); c.rotation.y = ry; scene.add(c); c.add(sbox(.42, .05, .42, 0x6a4428, 0, .46, 0)); c.add(sbox(.42, .5, .04, 0x6a4428, 0, .72, -.2)); for (const a of [-.18, .18]) for (const b of [-.18, .18]) c.add(scyl(.018, .015, .45, 0x3a2a1e, a, .22, b, 12)); return c; };
  scene.chairA = chairAt(TX, TZ + .72, PI); chairAt(TX + .72, TZ, -PI / 2);
  const wal = new T.Group(); wal.position.set(TX - .05, .765, TZ + .18); wal.rotation.y = .25; tbl.parent.add(wal); const wt = walletTex();
  const wa = new T.Mesh(new T.BoxGeometry(.2, .012, .11), new T.MeshStandardMaterial({ map: wt, roughness: .7 })); wa.position.set(-.05, .006, 0); wal.add(wa); const wb2 = new T.Mesh(new T.BoxGeometry(.2, .012, .11), new T.MeshStandardMaterial({ map: wt, roughness: .7 })); wb2.position.set(.05, .006, 0); wb2.rotation.z = -.5; wb2.position.set(.13, .03, 0); wal.add(wb2); scene.wallet = wal;
  [[.12, .0], [-.1, .1]].forEach(([x, z], i) => { const c = cyl(.012, .012, .003, 0xb8b8b8, TX + x + .1, .762, TZ + z - .05, 24, { metalness: .8, roughness: .3 }); scene.add(c); });
  const slip = new T.Mesh(new T.PlaneGeometry(.16, .22), new T.MeshStandardMaterial({ map: canvasTex(256, 352, (g, w, h) => { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a3a6a'; g.font = '800 22px Inter'; g.fillText('SLIP GAJI DIS', 20, 40); g.fillStyle = '#9a9aa0'; for (let i = 0; i < 8; i++) g.fillRect(20, 70 + i * 26, 150 + (i * 37 % 60), 8); g.fillStyle = '#c0302a'; g.font = '900 30px Inter'; g.fillText('BAKI: RM 8.20', 20, 320); }), roughness: .8 }));
  slip.rotation.set(-PI / 2, 0, -.3); slip.position.set(TX + .2, .762, TZ - .12); scene.add(slip);
  const pend = new T.Group(); pend.position.set(TX, 2.9, TZ); scene.add(pend); pend.add(scyl(.006, .006, 1.1, 0x1a1a1a, 0, -.55, 0, 8)); const sh2 = smesh(new T.SphereGeometry(.2, 32, 16, 0, 2 * PI, 0, PI / 2), 0x2a2a2e, 0, -1.1, 0, { side: T.DoubleSide, roughness: .4, metalness: .3 }); sh2.rotation.x = PI; pend.add(sh2);
  const bulb = smesh(new T.SphereGeometry(.05, 16, 12), 0xffe6b0, 0, -1.2, 0, { emissive: 0xffd28a, emissiveIntensity: night ? 3 : .4 }); pend.add(bulb);
  if (night) { const pk = new T.SpotLight(0xffc98a, 14, 4.5, .85, .6, 1.6); pk.position.set(TX, 1.75, TZ); pk.target.position.set(TX, 0, TZ); pk.castShadow = true; pk.shadow.mapSize.set(1024, 1024); pk.shadow.bias = -.0005; scene.add(pk, pk.target); }
  // kitchen (back right): counter, cabinets, fridge, kettle
  const kit = new T.Group(); kit.position.set(2.68, 0, 2.0); scene.add(kit); kit.add(sbox(.62, .86, 1.6, 0xe8e2d6, 0, .43, 0)); kit.add(sbox(.66, .04, 1.64, 0x3a3a40, -.01, .88, 0, { roughness: .3 }));
  for (const z of [-.4, .4]) kit.add(sbox(.01, .7, .74, 0xdcd4c4, -.315, .45, z)); for (const z of [-.08, .08]) kit.add(sbox(.02, .02, .1, 0x9a9aa0, -.33, .75, z, { metalness: .7 }));
  kit.add(sbox(.4, .6, 1.6, 0xe8e2d6, .1, 2.0, 0)); const ket = scyl(.08, .1, .2, 0xc8c8cc, -.05, 1.0, -.45, 32, { metalness: .7, roughness: .25 }); kit.add(ket);
  const fr = new T.Group(); fr.position.set(2.66, 0, .95); scene.add(fr); fr.add(sbox(.66, 1.75, .68, 0xdedad4, 0, .875, 0, { roughness: .35 })); fr.add(sbox(.02, .5, .03, 0x9a9aa0, -.34, 1.2, -.25, { metalness: .7 })); fr.add(sbox(.005, .01, .66, 0xb8b4ae, -.333, 1.05, 0));
  // front door (left wall), frame, rider kit by the door, shoe rack
  const [DXp, DZp] = FL.door, dfr = 0xf0ead8; scene.add(sbox(.16, 2.18, .07, dfr, -2.97, 1.09, DZp - .5)); scene.add(sbox(.16, 2.18, .07, dfr, -2.97, 1.09, DZp + .5)); scene.add(sbox(.16, .07, 1.07, dfr, -2.97, 2.15, DZp));
  const dpiv = new T.Group(); dpiv.position.set(-2.98, 0, DZp - .46); scene.add(dpiv); const door = sbox(.05, 2.08, .9, 0x7a4e2e, 0, 1.05, .45, { roughness: .55 }); dpiv.add(door);
  [[.62, .32], [1.48, .32]].forEach(([y, h]) => { dpiv.add(sbox(.012, .62, .32, 0x6a4024, .03, y, .25)); dpiv.add(sbox(.012, .62, .32, 0x6a4024, .03, y, .65)); });
  const knob = scyl(.03, .03, .05, 0xd8b04a, .05, 1.02, .82, 24, { metalness: .8, roughness: .25 }); knob.rotation.z = PI / 2; dpiv.add(knob); scene.door = dpiv;
  // light leaking round the closed door + the bright world beyond it
  const leakM = new T.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false, fog: false });
  const leak = new T.Group(); scene.add(leak); [[.012, 2.06, DZp - .47, 1.03], [.012, 2.06, DZp + .47, 1.03]].forEach(([w, h, z, y]) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), leakM); m.position.set(-2.94, y, z); m.rotation.y = PI / 2; leak.add(m); });
  { const m = new T.Mesh(new T.PlaneGeometry(.92, .014), leakM); m.position.set(-2.94, .01, DZp); m.rotation.y = PI / 2; leak.add(m); const fl = glowSprite(.9, '255,214,150', .35); fl.position.set(-2.9, .05, DZp); leak.add(fl); }
  const beyond = new T.Mesh(new T.PlaneGeometry(1.4, 2.6), new T.MeshBasicMaterial({ color: 0xfff2d8, fog: false })); beyond.position.set(-3.3, 1.2, DZp); beyond.rotation.y = PI / 2; scene.add(beyond);
  const dlight = new T.PointLight(0xffd6a0, 0, 7, 1.3); dlight.position.set(-2.6, 1.4, DZp); scene.add(dlight);
  const dshaft = shaft([-3.1, 1.6, DZp], [-.4, .02, DZp + .5], 1.2, 0xffe0b0, 0); scene.add(dshaft);
  scene.doorOpen = (k, glow = 1) => { dpiv.rotation.y = -1.45 * ease(k); leak.children.forEach(m => { if (m.material) m.material.opacity = (.9 - .9 * clamp(k * 4)) * glow; }); leakM.opacity = .9 * glow * (1 - clamp(k * 4));
    dlight.intensity = 9 * ease(k); dshaft.material.opacity = .22 * ease(k); };
  scene.doorOpen(0);
  const dbx = deliveryBox(); dbx.position.set(-2.5, 0, -2.45); dbx.rotation.y = .5; scene.add(dbx); const rk = riderKit(); rk.position.set(-2.1, 0, -2.0); rk.rotation.y = 1.1; scene.add(rk); scene.rk = rk;
  const rack = new T.Group(); rack.position.set(-2.82, 0, -.35); scene.add(rack); rack.add(sbox(.3, .05, .7, 0x6a4428, 0, .3, 0)); rack.add(sbox(.3, .05, .7, 0x6a4428, 0, .05, 0)); for (const z of [-.33, .33]) rack.add(sbox(.3, .32, .04, 0x6a4428, 0, .17, z));
  [[-.18, 0x2a2a2e], [.1, 0x8a5a3a]].forEach(([z, c]) => { const s = smesh(new T.CapsuleGeometry(.05, .14, 6, 16), c, -.02, .35, z); s.rotation.x = PI / 2; s.rotation.z = .1; rack.add(s); });
  // warm light from the window: shafts, dust, a bounce
  if (!night) { [[-.6, .15], [.6, .1], [0, .2]].forEach(([x, w], i) => { const s = shaft([x - .9, 2.3, -3.6], [x + 1.1, 0, -.6 + i * .2], .5 + w, sunset ? 0xffb070 : 0xffe2b0, sunset ? .16 : .13); scene.add(s); });
    const bounce = new T.PointLight(sunset ? 0xff9a60 : 0xffd8a0, sunset ? 2.2 : 1.8, 6, 1.4); bounce.position.set(.3, .5, -1.3); scene.add(bounce);
    goldDust(scene, 140, [0, 1.3, -1.8], [2.6, 2.2, 2.2], sunset ? 0xffc890 : 0xfff0d0, .022, 5); }
  else { const fill = new T.PointLight(0x7a90d0, 3.0, 7, 1.4); fill.position.set(0, 2.2, -2.4); scene.add(fill); const spill = new T.PointLight(0xffc890, 1.6, 2.6, 1.6); spill.position.set(-2.75, .25, FL.door[1]); scene.add(spill); scene.spill = spill; motes(scene, rng(3), 30, [1.7, 1.4, .7], [1.4, 1, 1.4], 0xffd8a0); }
  return metalEnv(scene, .8);
}

// ---------------- the masjid: white walls, golden dome, two minarets, a courtyard with a pool; Asar or sunset ----------------
function tileTex() { return canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#e8dcc6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#e2d4bc' : '#efe4d0'; g.fillRect(i * 64 + 1, j * 64 + 1, 62, 62); }
  g.strokeStyle = 'rgba(150,120,80,.35)'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }, [24, 24]); }
function masjid(mood = 'asar') {
  const sunset = mood === 'sunset';
  const scene = K.outdoor({ skyTop: sunset ? '#3a3e7e' : '#5f97d6', skyBottom: sunset ? '#ffa45e' : '#ffe2b8', fog: sunset ? 0xf0a070 : 0xf2dcc0, fogNear: 30, fogFar: 140, grass: 0x6a9a4a, sunPos: sunset ? [-34, 11, 8] : [-20, 25, 10], range: 30 });
  scene.traverse(o => { if (o.isDirectionalLight) { o.color.set(sunset ? 0xffa060 : 0xffd8a0); o.intensity = sunset ? 3.2 : 3.0; o.shadow.mapSize.set(4096, 4096); o.shadow.radius = 3; }
    if (o.isHemisphereLight) { o.color.set(sunset ? 0xffb890 : 0xcfe2ff); o.groundColor.set(sunset ? 0x6a3a40 : 0x8a7050); o.intensity = sunset ? .7 : .95; } });
  const court = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshStandardMaterial({ map: tileTex(), roughness: .6 })); court.rotation.x = -PI / 2; court.position.y = .01; court.receiveShadow = true; scene.add(court);
  const WH = 0xf4efe4, GOLD = 0xf0c060, TEAL = 0x2a8a88, gold = { metalness: .55, roughness: .3 };
  const M = new T.Group(); M.position.set(0, 0, -26); scene.add(M);
  // prayer hall
  M.add(sbox(22, 7, 14, WH, 0, 3.5, 0)); M.add(sbox(22.6, .5, 14.6, 0xe8dcc4, 0, 7.15, 0)); M.add(sbox(22, .8, 14, 0xe0d2b8, 0, .4, .02));
  for (let i = 0; i < 9; i++) { const x = -9.6 + i * 2.4; const wn = archPanel(1.3, 2.1, 3.1, sunset ? 0x3a2a30 : 0x2a3a48, { roughness: .3, metalness: .2 }); wn.position.set(x, 3.1, 7.01); M.add(wn); const fr = archFrame(1.3, 2.1, 3.1, .12, .12, 0xe2d2b4); fr.position.set(x, 3.1, 7.03); M.add(fr);
    if (sunset) { const gl = archPanel(1.1, 1.9, 2.85, 0xffc070, { basic: true }); gl.position.set(x, 3.2, 7.012); gl.material.transparent = true; gl.material.opacity = .55; M.add(gl); } }
  // drum + great golden dome + finial
  M.add(scyl(5.6, 5.8, 2.4, 0xede4d2, 0, 8.4, -.5, 64)); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; const w2 = archPanel(.7, .7, 1.3, 0x2a3a48); w2.position.set(Math.sin(a) * 5.82, 7.8, -.5 + Math.cos(a) * 5.82); w2.rotation.y = a; M.add(w2); }
  const dome = onionDome(5.9, 7.5, GOLD, gold); dome.position.set(0, 9.6, -.5); M.add(dome); const fin = crescent(4.2, 0xe8c060); fin.position.set(0, 16.9, -.5); M.add(fin);
  // four small domes on the corners of the hall
  [[-9.5, 5.5], [9.5, 5.5], [-9.5, -5.5], [9.5, -5.5]].forEach(([x, z]) => { M.add(scyl(1.3, 1.4, 1.2, 0xede4d2, x, 7.9, z, 40)); const d = onionDome(1.35, 2.0, TEAL, { roughness: .35, metalness: .3 }); d.position.set(x, 8.5, z); M.add(d); const c = crescent(1.2); c.position.set(x, 10.4, z); M.add(c); });
  // minarets
  [-14.5, 14.5].forEach(x => { const mg = new T.Group(); mg.position.set(x, 0, 4.5); M.add(mg); mg.add(sbox(2.6, 1.2, 2.6, 0xe8dcc4, 0, .6, 0)); mg.add(scyl(1.05, 1.15, 16, WH, 0, 9, 0, 40));
    [6, 12].forEach(y => { mg.add(scyl(1.55, 1.25, .5, 0xe8dcc4, 0, y, 0, 40)); mg.add(scyl(1.6, 1.6, .5, 0xf4efe4, 0, y + .5, 0, 40, { transparent: false })); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; mg.add(scyl(.05, .05, .5, 0xe8dcc4, Math.sin(a) * 1.5, y + 1.0, Math.cos(a) * 1.5, 8)); } mg.add(smesh(new T.TorusGeometry(1.5, .06, 8, 48), 0xe8dcc4, 0, y + 1.28, 0)); mg.children[mg.children.length - 1].rotation.x = PI / 2; });
    mg.add(scyl(.9, 1.0, 2.6, WH, 0, 18.3, 0, 40)); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; const w = archPanel(.4, .5, .95, 0x2a3a48); w.position.set(Math.sin(a) * .92, 17.6, Math.cos(a) * .92); w.rotation.y = a; mg.add(w); }
    const md = onionDome(1.05, 2.4, GOLD, gold); md.position.set(0, 19.6, 0); mg.add(md); const c = crescent(1.6); c.position.set(0, 21.9, 0); mg.add(c); });
  // portico (iwan) with three grand arches at the front
  const por = new T.Group(); por.position.set(0, 0, 8.6); M.add(por); por.add(sbox(12, 6.2, 3.2, WH, 0, 3.1, 0));
  [-3.8, 0, 3.8].forEach((x, i) => { const w = i === 1 ? 2.8 : 2.2, h0 = i === 1 ? 3.0 : 2.4, h = i === 1 ? 5.0 : 4.0;
    const dark = archPanel(w, h0, h, sunset ? 0x4a3030 : 0x3a3a40, { roughness: .9 }); dark.position.set(x, .8, 1.61); por.add(dark); const fr = archFrame(w, h0, h, .2, .2, GOLD, gold); fr.position.set(x, .8, 1.66); por.add(fr);
    if (i === 1) { const lamp = smesh(new T.SphereGeometry(.22, 24, 16), 0xffd890, x, 4.2, 1.2, { emissive: 0xffc060, emissiveIntensity: sunset ? 2.2 : .6 }); por.add(lamp); } });
  por.add(sbox(12.4, .4, 3.4, 0xe8dcc4, 0, 6.4, 0)); for (let i = 0; i < 25; i++) por.add(sbox(.3, .35, .3, 0xe8dcc4, -5.9 + i * .49, 6.75, 1.55));
  for (let i = 0; i < 4; i++) por.add(sbox(13 + i * .8, .18, .6, 0xeae0cc, 0, .09 + i * .18, 1.9 + (3 - i) * .45));
  // courtyard pool with soft blue water + fountains, palms, lamp posts, hedges
  const pool = new T.Group(); pool.position.set(0, 0, -6); scene.add(pool); pool.add(sbox(5, .35, 14, 0xe8dcc4, 0, .17, 0)); const water = new T.Mesh(new T.PlaneGeometry(4.5, 13.5), new T.MeshStandardMaterial({ color: sunset ? 0x6a7aa0 : 0x5aa8c8, roughness: .05, metalness: .65 }));
  water.rotation.x = -PI / 2; water.position.y = .33; pool.add(water); [-4, 0, 4].forEach(z => { pool.add(scyl(.12, .18, .5, 0xe8dcc4, 0, .5, z, 20)); const sp = glowSprite(.5, '230,245,255', .35); sp.position.set(0, .85, z); pool.add(sp); });
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const p = datePalm(s * 5.2, -12 + i * 3.6, 4.6 + (i % 2) * .8, 30 + i * 2 + (s > 0 ? 1 : 0)); scene.add(p); scene.add(sbox(1.1, .25, 1.1, 0xe0d2b8, s * 5.2, .12, -12 + i * 3.6)); }
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const lp = new T.Group(); lp.position.set(s * 3.4, 0, -10.5 + i * 3.6); scene.add(lp); lp.add(scyl(.06, .08, 2.6, 0x2a2a2e, 0, 1.3, 0, 16, { metalness: .6, roughness: .4 }));
    const lan = smesh(new T.CylinderGeometry(.16, .12, .34, 6), 0xffe2a0, 0, 2.75, 0, { emissive: 0xffc060, emissiveIntensity: sunset ? 2.4 : .3 }); lp.add(lan); lp.add(smesh(new T.ConeGeometry(.22, .2, 6), 0x2a2a2e, 0, 3.02, 0, { metalness: .6, roughness: .4 })); }
  for (const s of [-1, 1]) { const hd = new T.Mesh(new T.BoxGeometry(1, .8, 22), softMat(0x4a7a3a, { roughness: .9 })); hd.position.set(s * 8, .4, -10); hd.castShadow = hd.receiveShadow = true; scene.add(hd); }
  // background: low city and trees beyond the masjid, clouds, birds, the sun
  const r = rng(17); for (let i = 0; i < 30; i++) { const x = (r() - .5) * 140, z = -60 - r() * 40, h = 4 + r() * 14; if (Math.abs(x) < 26) continue; const b = sbox(5 + r() * 6, h, 5 + r() * 5, sunset ? 0xb89088 : 0xd8d0c4, x, h / 2, z); scene.add(b); }
  for (let i = 0; i < 26; i++) { const x = (r() - .5) * 120, z = -42 - r() * 14; if (Math.abs(x) < 16) continue; const tr = K.tree(x, z, 1.3 + r() * .8); scene.add(tr); }
  clouds(scene, 7, 12, { y: 34, spread: 140, z: -90 });
  const sunS = glowSprite(sunset ? 40 : 30, sunset ? '255,190,120' : '255,240,210', sunset ? .9 : .6); sunS.position.set(sunset ? -38 : -48, sunset ? 10 : 40, -120); scene.add(sunS);
  flock(scene, 9, [0, 24, -40], [30, 6, 8], 6, sunset ? 0x3a2430 : 0x3a3a40);
  goldDust(scene, 160, [0, 3, -4], [16, 6, 18], sunset ? 0xffc890 : 0xfff0d0, .06, 9);
  scene.M = M; return metalEnv(scene, 1.1);
}

// ---------------- the throne hall (no one on the throne): marble, colonnades, gold, braziers, light shafts ----------------
function marbleTex() { return canvasTex(1024, 1024, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#e8e0d0' : '#2a2a30'; g.fillRect(i * 256, j * 256, 256, 256); }
  const r = rng(21); for (let k = 0; k < 140; k++) { g.strokeStyle = `rgba(${r() < .5 ? '255,255,255' : '120,110,100'},${.05 + r() * .1})`; g.lineWidth = 1 + r() * 2; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (r() - .5) * 120; y += (r() - .5) * 120; g.lineTo(x, y); } g.stroke(); }
  g.strokeStyle = 'rgba(200,160,80,.7)'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 256); g.lineTo(w, i * 256); g.stroke(); } }, [8, 16]); }
function runnerTex() { return canvasTex(256, 1024, (g, w, h) => { g.fillStyle = '#8a1a26'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8a840'; g.lineWidth = 10; g.strokeRect(14, -10, w - 28, h + 20); g.lineWidth = 3; g.strokeRect(34, -10, w - 68, h + 20);
  g.fillStyle = 'rgba(216,168,64,.5)'; for (let y = 60; y < h; y += 120) { g.beginPath(); g.moveTo(w / 2, y - 30); g.lineTo(w / 2 + 30, y); g.lineTo(w / 2, y + 30); g.lineTo(w / 2 - 30, y); g.fill(); } }, [1, 6]); }
function column(h, col = 0xeae2d2) { const g = new T.Group(); g.add(sbox(1.3, .4, 1.3, col, 0, .2, 0)); g.add(scyl(.55, .62, .3, col, 0, .55, 0, 48)); g.add(scyl(.45, .5, h - 1.6, col, 0, h / 2, 0, 48));
  for (const y of [1.0, h - 1.2]) { const ring = smesh(new T.TorusGeometry(.5, .05, 10, 48), 0xd8a840, 0, y, 0, { metalness: .75, roughness: .3 }); ring.rotation.x = PI / 2; g.add(ring); }
  g.add(scyl(.7, .5, .5, col, 0, h - .6, 0, 48)); g.add(sbox(1.5, .35, 1.5, col, 0, h - .18, 0)); return g; }
function throneSeat() { const g = new T.Group(), GOLD = 0xd8a840, gm = { metalness: .8, roughness: .26 }, RED = 0x8a1a26;
  g.add(sbox(1.5, .5, 1.1, GOLD, 0, .25, 0, gm)); g.add(sbox(1.3, .2, .95, RED, 0, .6, .05, { roughness: .8 }));
  const back = new T.Mesh(new T.ExtrudeGeometry(archShape(1.5, 1.6, 2.6), { depth: .18, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 4, curveSegments: 32 }), softMat(GOLD, gm)); back.position.set(0, .45, -.55); back.castShadow = true; g.add(back);
  const pad = new T.Mesh(new T.ExtrudeGeometry(archShape(1.1, 1.25, 2.05), { depth: .08, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 4, curveSegments: 32 }), softMat(RED, { roughness: .8 })); pad.position.set(0, .72, -.38); g.add(pad);
  for (const s of [-1, 1]) { g.add(sbox(.2, .45, 1.0, GOLD, s * .75, .85, .02, gm)); const roll = scyl(.13, .13, .26, GOLD, s * .75, 1.1, .5, 32, gm); roll.rotation.z = PI / 2; g.add(roll); g.add(smesh(new T.SphereGeometry(.12, 24, 16), GOLD, s * .75, .2, .5, gm)); }
  const gem = smesh(new T.OctahedronGeometry(.12, 0), 0x2aa0c8, 0, 2.75, -.44, { metalness: .3, roughness: .1, emissive: 0x1a6080, emissiveIntensity: .6 }); g.add(gem); return g; }
function brazier(scene, x, z) { const g = new T.Group(); g.position.set(x, 0, z); scene.add(g); const GOLD = 0xc89838, gm = { metalness: .8, roughness: .3 };
  g.add(scyl(.35, .45, .15, GOLD, 0, .08, 0, 32, gm)); g.add(scyl(.06, .1, 1.2, GOLD, 0, .75, 0, 24, gm)); const bowl = smesh(new T.SphereGeometry(.42, 32, 16, 0, 2 * PI, PI / 2, PI / 2), GOLD, 0, 1.55, 0, Object.assign({ side: T.DoubleSide }, gm)); g.add(bowl);
  const fl = []; for (let i = 0; i < 3; i++) { const f = new T.Mesh(new T.ConeGeometry(.22 - i * .05, .7 - i * .12, 24), new T.MeshBasicMaterial({ color: [0xff7a20, 0xffb040, 0xfff0a0][i], transparent: true, opacity: .85, blending: T.AdditiveBlending, depthWrite: false })); f.position.y = 1.8; g.add(f); fl.push(f); }
  const gl = glowSprite(2.6, '255,170,80', .55); gl.position.y = 1.95; g.add(gl); const L = new T.PointLight(0xff9a40, 6, 9, 1.6); L.position.y = 2.1; g.add(L);
  addLife(scene, t => { fl.forEach((f, i) => { f.scale.set(1 + .1 * Math.sin(t * 9 + i * 2 + x), 1 + .18 * Math.sin(t * 7.3 + i + z), 1 + .1 * Math.cos(t * 8.1 + i)); f.position.y = 1.8 + (.7 - i * .12) * .5 * f.scale.y - .2; });
    L.intensity = 6 + Math.sin(t * 11 + x) * .8 + Math.sin(t * 17) * .4; gl.material.opacity = .5 + .08 * Math.sin(t * 9 + z); }); return g; }
function treasure(scene, x, z, seed = 2, ry = 0) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const r = rng(seed), GOLD = 0xe8b848, gm = { metalness: .85, roughness: .22 };
  g.add(sbox(.9, .5, .6, 0x5a3420, 0, .25, 0, { roughness: .6 })); [-.35, .35].forEach(x2 => g.add(sbox(.06, .52, .62, GOLD, x2, .26, 0, gm)));
  const lid = new T.Group(); lid.position.set(0, .5, -.3); lid.rotation.x = -1.9; g.add(lid); const lc = smesh(new T.CylinderGeometry(.3, .3, .9, 32, 1, false, 0, PI), 0x5a3420, 0, 0, .3, { roughness: .6 }); lc.rotation.z = PI / 2; lc.scale.set(1, 1, 1); lid.add(lc);
  const heap = smesh(new T.SphereGeometry(.42, 32, 16), GOLD, 0, .48, 0, gm); heap.scale.set(1, .35, .65); g.add(heap);
  const cm = softMat(GOLD, gm); for (let i = 0; i < 70; i++) { const c = new T.Mesh(new T.CylinderGeometry(.05, .05, .012, 24), cm); const a = r() * 2 * PI, d = .5 + r() * 1.1; c.position.set(Math.cos(a) * d, .006 + (r() < .3 ? .012 : 0), Math.sin(a) * d * .8); c.rotation.set((r() - .5) * .3, r() * 3, (r() - .5) * .3); c.castShadow = true; c.receiveShadow = true; g.add(c); }
  for (let i = 0; i < 6; i++) { const gem = smesh(new T.OctahedronGeometry(.05, 0), [0xd02a3a, 0x2a8ad0, 0x2ac07a][i % 3], (r() - .5) * .6, .55 + r() * .08, (r() - .5) * .3, { metalness: .2, roughness: .1 }); g.add(gem); }
  const gob = new T.Group(); gob.position.set(.75, 0, .35); g.add(gob); gob.add(scyl(.09, .12, .02, GOLD, 0, .01, 0, 24, gm)); gob.add(scyl(.02, .02, .22, GOLD, 0, .12, 0, 16, gm)); gob.add(smesh(new T.CylinderGeometry(.1, .05, .16, 24, 1, true), GOLD, 0, .3, 0, Object.assign({ side: T.DoubleSide }, gm))); return g; }
const TH = { throne: [0, 2.1, -22] };
function throneHall(o = {}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x140e0c); scene.fog = new T.Fog(0x2a1a12, 14, 60);
  scene.add(new T.HemisphereLight(0xffe2c0, 0x4a3020, .9));
  const sun = new T.DirectionalLight(0xffd090, 2.6, 0); sun.position.set(-14, 26, -40); sun.target.position.set(0, 0, -16); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.radius = 3; sun.shadow.bias = -.0004;
  const c = sun.shadow.camera; c.left = -16; c.right = 16; c.top = 22; c.bottom = -22; c.near = 5; c.far = 90; scene.add(sun, sun.target);
  const fl = new T.Mesh(new T.PlaneGeometry(20, 60), new T.MeshStandardMaterial({ map: marbleTex(), roughness: .22, metalness: .25 })); fl.rotation.x = -PI / 2; fl.position.z = -18; fl.receiveShadow = true; scene.add(fl);
  const run = new T.Mesh(new T.PlaneGeometry(2.6, 22), new T.MeshStandardMaterial({ map: runnerTex(), roughness: .9 })); run.rotation.x = -PI / 2; run.position.set(0, .012, -8); run.receiveShadow = true; scene.add(run);
  const WALL = 0xd8c8a8, wm = softMat(WALL, { roughness: .9 });
  for (const s of [-1, 1]) { const w = new T.Mesh(new T.BoxGeometry(.6, 14, 60), wm); w.position.set(s * 9.5, 7, -18); w.receiveShadow = true; scene.add(w);
    for (let i = 0; i < 6; i++) { const z = -2 - i * 4.4; const col = column(9.5); col.position.set(s * 5.2, 0, z); scene.add(col);
      const ar = archFrame(3.0, 7.6, 9.6, .25, .5, 0xe8dcc4); ar.position.set(s * 9.18, 0, z - 2.2); ar.rotation.y = -s * PI / 2; scene.add(ar);
      const hw = archPanel(1.6, 7.9, 9.3, 0xffe0b0, { basic: true, fog: false }); hw.position.set(s * 9.18, 0, z - 2.2); hw.rotation.y = -s * PI / 2; scene.add(hw); } }
  // the high windows pour light in: long shafts across the hall
  for (let i = 0; i < 6; i++) { const z = -4.2 - i * 4.4; scene.add(shaft([-9.2, 8.6, z], [1.5, 0, z + 1.5], 1.4, 0xffd8a0, .1)); }
  const beams = new T.Group(); scene.add(beams); for (let i = 0; i < 14; i++) { const b = sbox(19, .5, .5, 0x4a2e1e, 0, 11.5, -2 - i * 3.3); beams.add(b); }
  const ceil = new T.Mesh(new T.PlaneGeometry(20, 60), softMat(0x3a2418)); ceil.rotation.x = PI / 2; ceil.position.set(0, 11.8, -18); scene.add(ceil);
  // dais, steps, throne, canopy, back window
  const [TX0, TY0, TZ0] = TH.throne, dais = new T.Group(); dais.position.set(0, 0, TZ0); scene.add(dais);
  for (let i = 0; i < 7; i++) dais.add(sbox(7 - i * .5, .3, 6 - i * .5, i % 2 ? 0xeae2d2 : 0xe2d8c4, 0, .15 + i * .3, .6 - i * .15, { roughness: .3, metalness: .1 }));
  for (let i = 0; i < 7; i++) dais.add(sbox(7.02 - i * .5, .04, .06, 0xd8a840, 0, .3 + i * .3, .6 - i * .15 + (6 - i * .5) / 2, { metalness: .8, roughness: .25 }));
  const th = throneSeat(); th.position.set(0, 2.1, -.6); dais.add(th); scene.throne = th;
  const backW = new T.Mesh(new T.ShapeGeometry(archShape(4.2, 6, 10), 24), new T.MeshBasicMaterial({ map: canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9ac0e8'); gr.addColorStop(.6, '#ffe8c0'); gr.addColorStop(1, '#ffc880'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), fog: false })); backW.geometry.computeBoundingBox(); { const bb = backW.geometry.boundingBox, uv = backW.geometry.attributes.uv, ps = backW.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (ps.getX(i) - bb.min.x) / (bb.max.x - bb.min.x), (ps.getY(i) - bb.min.y) / (bb.max.y - bb.min.y)); } backW.position.set(0, 2.2, -3.4); dais.add(backW); const bfr = archFrame(4.2, 6, 10, .4, .6, 0xd8a840, { metalness: .7, roughness: .3 }); bfr.position.set(0, 2.2, -3.3); dais.add(bfr);
  for (const s of [-1, 1]) { const cu = curtain(2.2, 9, 0x8a1a26, 5, .12); cu.position.set(s * 3.4, 11.4, -3.0); dais.add(cu); const tie = smesh(new T.TorusGeometry(.35, .07, 10, 32), 0xd8a840, s * 3.4, 4.4, -2.9, { metalness: .8, roughness: .3 }); dais.add(tie); addLife(scene, t => cu.sway(t + s, .25)); }
  const val = curtain(9, 1.2, 0x8a1a26, 14, .06); val.position.set(0, 11.4, -2.9); dais.add(val);
  brazier(scene, -3.2, TZ0 + 4.2); brazier(scene, 3.2, TZ0 + 4.2); brazier(scene, -3.6, -6); brazier(scene, 3.6, -6);
  scene.treasure = [treasure(scene, -2.4, TZ0 + 5.4, 3, .4), treasure(scene, 2.6, TZ0 + 5.8, 5, -.5), treasure(scene, -1.9, -3.2, 7, .9)];
  // the beam that answers: a column of light onto the empty throne
  const beam = shaft([0, 14, TZ0 - 1], [0, 2.2, TZ0 - .6], 3.4, 0xfff2c8, 0); scene.add(beam); const bglow = glowSprite(6, '255,240,200', 0); bglow.position.set(0, 4, TZ0 - .6); scene.add(bglow);
  const bl = new T.PointLight(0xfff0c8, 0, 12, 1.4); bl.position.set(0, 6, TZ0); scene.add(bl);
  scene.answer = k => { beam.material.opacity = .45 * k; bglow.material.opacity = .55 * k; bl.intensity = 30 * k; };
  goldDust(scene, 260, [0, 4, -12], [14, 8, 22], 0xffe2a8, .05, 11);
  return metalEnv(scene, 1.2);
}

// ---------------- the desert: a far palace at night under the crescent (for the doa), and a golden windy day ----------------
function palace(col = 0xd8b88a, dome = 0xd8a840, lit = false) { const g = new T.Group(), gm = { metalness: .6, roughness: .3 };
  g.add(sbox(18, 6, 8, col, 0, 3, 0)); g.add(sbox(10, 4, 6, col, 0, 8, -1)); g.add(scyl(3.2, 3.3, 1.6, col, 0, 10.8, -1, 48)); const d = onionDome(3.3, 4.6, dome, gm); d.position.set(0, 11.6, -1); g.add(d);
  [-7, 7].forEach(x => { g.add(scyl(.9, 1.0, 13, col, x, 6.5, 2.5, 32)); const td = onionDome(1.0, 1.8, dome, gm); td.position.set(x, 13, 2.5); g.add(td); });
  [-11, 11].forEach(x => { g.add(sbox(4, 9, 6, col, x, 4.5, -.5)); const td = onionDome(1.6, 2.4, dome, gm); td.position.set(x, 9, -.5); g.add(td); });
  for (let i = 0; i < 7; i++) { const x = -6 + i * 2; const w = archPanel(.7, 1.0, 1.7, lit ? 0xb87a3a : 0x3a2a20, lit ? { basic: true, fog: false } : {}); w.position.set(x, 1.4, 4.01); g.add(w); }
  for (let i = 0; i < 5; i++) { const x = -4 + i * 2; const w = archPanel(.55, .8, 1.3, lit ? 0xa86a30 : 0x3a2a20, lit ? { basic: true, fog: false } : {}); w.position.set(x, 7, 2.01); g.add(w); }
  return g; }
function desertNight() { const scene = dunes(); const pal = palace(0x302a48, 0x5a4a62, true); pal.position.set(-4, .6, -58); pal.scale.setScalar(.75); scene.add(pal); const rim = new T.DirectionalLight(0xb8c4ff, .8); rim.position.set(12, 8, -70); rim.target = pal; scene.add(rim);
  const gl = glowSprite(26, '255,190,120', .12); gl.position.set(-2, 6, -44); scene.add(gl); return scene; }
function desertWind() {
  const scene = K.outdoor({ skyTop: '#6a9ed0', skyBottom: '#f6d6a0', fog: 0xf0d0a0, fogNear: 18, fogFar: 110, grass: 0xd8b078, sunPos: [-20, 14, -24], range: 30 });
  scene.children.filter(o => o.isMesh && o.geometry.type === 'PlaneGeometry').forEach(o => o.material = softMat(0xdcb47c, { roughness: 1 }));
  scene.traverse(o => { if (o.isDirectionalLight) { o.color.set(0xffd8a0); o.intensity = 3.0; } });
  const dm = softMat(0xe0b880, { roughness: 1 }); [[-14, -26, 12, .2], [12, -30, 14, .18], [-2, -44, 18, .16], [22, -18, 9, .24], [-26, -16, 10, .22], [5, -16, 7, .14], [-8, -10, 6, .12]].forEach(([x, z, s, h]) => { const d = K.mesh(new T.SphereGeometry(s, 64, 32), dm, x, -s * (1 - h) * .98, z); d.scale.set(1.6, 1, 1); scene.add(d); });
  const pal = palace(0xe2c49a, 0xd8a840); pal.position.set(6, 0, -60); scene.add(pal);
  // banners on the palace towers ripple in the wind
  const bans = []; [[-7 + 6, 14.6, -57.5], [7 + 6, 14.6, -57.5], [6, 16.6, -61]].forEach(([x, y, z]) => { const pole = scyl(.06, .06, 3, 0x6a4a2a, x, y + 1.5, z, 12); scene.add(pole);
    const g = new T.PlaneGeometry(2.2, 1, 24, 4); g.translate(1.1, 0, 0); const b = new T.Mesh(g, softMat(0x2a7a5a, { side: T.DoubleSide })); b.position.set(x, y + 2.4, z); scene.add(b); b.base = Float32Array.from(g.attributes.position.array); bans.push(b); });
  // palms that bend with the gusts
  const palms = []; [[-6, -9, 5.5], [-4.2, -11, 4.6], [8.5, -14, 6], [10, -12, 5], [-12, -18, 6.5]].forEach(([x, z, h], i) => { const p = datePalm(x, z, h, 40 + i); scene.add(p); palms.push(p); });
  // sand streams: fine particles racing low across the dunes
  const N = 1400, pos = new Float32Array(N * 3), r = rng(5), base = []; for (let i = 0; i < N; i++) base.push([r() * 60 - 30, r() * 1.6, -2 - r() * 30, .6 + r() * .8]);
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(pos, 3)); const pts = new T.Points(sg, new T.PointsMaterial({ color: 0xfff0d0, size: .06, map: softTex('255,240,210'), transparent: true, opacity: .75, depthWrite: false })); scene.add(pts);
  const streaks = []; for (let i = 0; i < 26; i++) { const s = shaft([0, 0, 0], [6, 0, 0], .35, 0xfff2dc, .12); s.base = [r() * 50 - 25, .3 + r() * 1.8, -3 - r() * 24, 3 + r() * 3]; scene.add(s); streaks.push(s); }
  scene.gust = 1;
  addLife(scene, t => { const G = scene.gust;
    base.forEach(([x, y, z, s], i) => { pos[i * 3] = ((x + t * 9 * s * G + 30) % 60) - 30; pos[i * 3 + 1] = y + Math.sin(t * 3 + i) * .15 + Math.max(0, Math.sin(x * .3 + t)) * .3; pos[i * 3 + 2] = z; }); sg.attributes.position.needsUpdate = true;
    streaks.forEach(s => { const [x, y, z, sp] = s.base; const xx = ((x + t * sp * 4 * G + 30) % 60) - 30; s.position.set(xx, y + Math.sin(t + x) * .2, z); s.rotation.set(0, 0, PI / 2); s.material.opacity = .1 * G * (.6 + .4 * Math.sin(t * 2 + x)); });
    palms.forEach((p, i) => { const b = G * (.08 + .04 * Math.sin(t * 2.2 + i)); p.rotation.z = -b; p.children.forEach((c, j) => { if (c.isGroup) c.rotation.z = -b * .8 + Math.sin(t * 6 + j + i) * .05 * G; }); });
    bans.forEach((b, k) => { const p = b.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = b.base[i * 3]; p.setZ(i, Math.sin(x * 2.6 - t * 9 + k) * .22 * (x / 2.2) * G); p.setY(i, b.base[i * 3 + 1] - .1 * (x / 2.2) * (1 - G * .6)); } p.needsUpdate = true; b.geometry.computeVertexNormals(); }); });
  const cl = clouds(scene, 5, 10, { y: 30, spread: 120, z: -80 }).children;
  addLife(scene, t => cl.forEach((c, i) => c.position.x = ((c.userData.x0 ?? (c.userData.x0 = c.position.x)) + t * 2.5 * scene.gust + 80) % 160 - 80));
  flock(scene, 7, [0, 18, -36], [24, 5, 6], 8);
  const sunS = glowSprite(34, '255,236,200', .55); sunS.position.set(-50, 34, -110); scene.add(sunS);
  return scene;
}

/* Hand-painted surface textures (Canvas2D painters: planksHD, beamHD, stoneHD, cobbleHD, roofHD, grassHD, facadeHD, plus plasterHD).
 * From mromidev/claude-animated-shorts, references/reports/textures.md (MIT License, Copyright (c) 2026 Mr omi),
 * converted to plain JS and wrapped as PR.*. plasterHD is the plaster part of facadeHD on its own (no windows, no cracks).
 * Use: PR.planksHD() etc. return repeating CanvasTextures (cached per key); set .repeat on a clone per surface (texRep). */
const PR = (() => {
const rng = (seed) => { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const _c = {};
const ctex = (key, w, h, draw) => { if (_c[key]) return _c[key]; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); let s = 7; for (const ch of key) s = (s * 31 + ch.charCodeAt(0)) >>> 0; draw(g, rng(s));
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 16; return (_c[key] = t); };
// Texture recipe for the bridge short: Canvas2D painters in the style of reel-kit/src/videos/bridge/paint.ts
// (ctex + rng, no external images). Prototype copy for checking only; in reel-kit they go into paint.ts next to
// the old painters (import line becomes `from "./paint"` / local). Numbers in comments are the reference
// measurements each value is tuned to (reports/textures.md). All sizes assume the uv scales noted per function.


                      
                                  
const pick =     (r   , a     ) => a[Math.floor(r() * a.length) % a.length];
const U = (r   , a        , b        ) => a + (b - a) * r();
const TAU = Math.PI * 2;

/** run fn at x and again one tile over when [x, x + w] crosses the left / right edge (seamless repeat in x) */
const wrapX = (W        , x        , w        , fn                     ) => {
  fn(x);
  if (x + w > W) fn(x - W);
  if (x < 0) fn(x + W);
};
/** same for a scattered mark of radius rad, in x and y */
const wrap2 = (W        , H        , x        , y        , rad        , fn                                ) => {
  for (const ox of [0, -W, W]) for (const oy of [0, -H, H]) {
    const X = x + ox, Y = y + oy;
    if (X + rad > 0 && X - rad < W && Y + rad > 0 && Y - rad < H) fn(X, Y);
  }
};
/** rounded-rectangle path */
const rr = (g   , x        , y        , w        , h        , k        ) => {
  k = Math.max(0, Math.min(k, w / 2, h / 2));
  g.beginPath();
  g.moveTo(x + k, y);
  g.arcTo(x + w, y, x + w, y + h, k); g.arcTo(x + w, y + h, x, y + h, k);
  g.arcTo(x, y + h, x, y, k); g.arcTo(x, y, x + w, y, k);
  g.closePath();
};
/** soft elliptical blotch (radial gradient) stretched sx along x */
const blotch = (g   , x        , y        , rad        , sx        , rgb        , a        ) => {
  g.save(); g.translate(x, y); g.scale(sx, 1);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(-rad, -rad, rad * 2, rad * 2);
  g.restore();
};
/** long, soft wood-grain stroke along +x; random offsets drawn once so the wrapped copy matches */
const grain = (g   , r   , W        , x        , y        , len        , amp        , lw        , col        ) => {
  const n = Math.max(2, Math.round(len / 180));
  const dy = Array.from({ length: n + 1 }, () => (r() - 0.5) * 2 * amp);
  wrapX(W, x, len, (xx) => {
    g.strokeStyle = col; g.lineWidth = lw; g.lineCap = "round";
    g.beginPath(); g.moveTo(xx, y + dy[0]);
    for (let i = 1; i <= n; i++) {
      const x1 = xx + (len * i) / n;
      g.quadraticCurveTo(x1 - len / n / 2, y + (dy[i - 1] + dy[i]) / 2 + (i % 2 ? 0.3 : -0.3) * amp, x1, y + dy[i]);
    }
    g.stroke();
  });
};
/** nail / bolt head with a small painted glint (ref: dark dots with a white catch-light) */
const nail = (g   , x        , y        , rad        , col = "#3a2212") => {
  g.fillStyle = col; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
  g.fillStyle = "rgba(255,240,215,0.55)"; g.beginPath(); g.arc(x - rad * 0.32, y - rad * 0.32, rad * 0.36, 0, TAU); g.fill();
};

// ---------------------------------------------------------------------------------------------------------------
/** Deck top, transverse boards. 2048 px = 2 m x 2 m (1024 texels/m: the 0.5 m lens then magnifies ~5.8 px per
 *  texel, the same as the reference's closest deck shot, 10-90 % edge ramp ~4.8 px at 1080p).
 *  Canvas y runs along the bridge (z): 8 boards of 0.25 m = 256 px. world.ts deckTop uv -> [0, z / 2, 2.5, z / 2].
 *  Ref: board-to-board L* std 1.2-4.2 (ours 5-6), within-board 1.3-2.6, gaps ~4 % of the pitch (FWHM) dark brown
 *  #571e00-#6b2903 (dL* 40-48), sunlit lip +4..7 L*, shaded lip -3..-6 L*, nails + rare knots. */
const planksHD = () => ctex("planksHD", 2048, 2048, (g, r) => {
  const S = 2048, B = 256, GAP = 8;
  // albedo: under the current day light sunlit boards must then measure L* 72-80 on screen (ref #f8bb60, #dea04b,
  // #cd9a66); if they come out darker, raise these (up to #ffd08a) before touching the light
  const fills = ["#efbd82", "#e8b47a", "#f4c58b", "#e3ae74", "#ecb97e"];
  for (let i = 0; i < 8; i++) {
    const y = i * B;
    g.save(); g.beginPath(); g.rect(0, y, S, B); g.clip();
    g.fillStyle = pick(r, fills); g.fillRect(0, y, S, B);
    for (let k = 0; k < 5; k++) { // broad tone drift along the board, +-2 L*
      const x = U(r, 0, S), rad = U(r, 120, 260), light = r() > 0.5;
      wrapX(S, x - rad * 3, rad * 6, (xx) => blotch(g, xx + rad * 3, y + B / 2, rad, 3, light ? "255,236,200" : "150,90,40", light ? 0.12 : 0.08));
    }
    for (let k = 0; k < 10; k++) { // grain: long, thin, low contrast; never as dark as a gap
      const light = r() < 0.3;
      grain(g, r, S, U(r, 0, S), y + U(r, 16, B - 16), U(r, 500, 1500), U(r, 2, 7), U(r, 1.5, 3.5),
        light ? "rgba(255,238,205,0.14)" : "rgba(140,82,36,0.13)");
    }
    if (r() < 0.35) { // knot, about one board in three
      const kx = U(r, 120, S - 120), ky = y + U(r, 70, B - 70), rx = U(r, 14, 24), ry = rx * U(r, 0.45, 0.6);
      g.strokeStyle = "rgba(140,82,36,0.20)"; g.lineWidth = 2;
      g.beginPath(); g.ellipse(kx, ky, rx * 2.3, ry * 1.9, 0, 0, TAU); g.stroke();
      g.fillStyle = "rgba(150,88,38,0.30)"; g.beginPath(); g.ellipse(kx, ky, rx, ry, 0, 0, TAU); g.fill();
      g.strokeStyle = "rgba(105,55,22,0.55)"; g.lineWidth = 2.5; g.stroke();
    }
    for (let k = 0; k < 3; k++) blotch(g, U(r, 100, S - 100), y + U(r, 40, B - 40), U(r, 40, 110), 1.6, "120,70,30", 0.06); // wear
    // board edges: sunlit lip on one side, soft darkening on the other
    g.fillStyle = "rgba(255,238,200,0.35)"; g.fillRect(0, y + GAP / 2 + 1, S, 3);
    const sh = g.createLinearGradient(0, y + B - GAP / 2 - 18, 0, y + B - GAP / 2);
    sh.addColorStop(0, "rgba(80,35,10,0)"); sh.addColorStop(1, "rgba(80,35,10,0.24)");
    g.fillStyle = sh; g.fillRect(0, y + B - GAP / 2 - 18, S, 18);
    // one butt joint per board per tile (staggered), nailed both sides; joist nails every 1 m
    const jx = U(r, 90, S - 90);
    g.fillStyle = "#66300f"; g.fillRect(jx - 3, y, 6, B);
    g.fillStyle = "rgba(255,238,200,0.30)"; g.fillRect(jx + 3, y, 2, B);
    for (const nx of [jx - 24, jx + 24]) for (const f of [0.28, 0.72]) nail(g, nx, y + B * f, 5);
    for (const nx of [512, 1536]) for (const f of [0.3, 0.7]) nail(g, nx + U(r, -3, 3), y + B * f, 5);
    g.restore();
  }
  for (let i = 0; i <= 8; i++) { // gaps last: 8 px core + 1 px soft rim = ~4 % of the 256 px pitch
    g.fillStyle = "rgba(102,48,15,0.5)"; g.fillRect(0, i * B - GAP / 2 - 1, S, GAP + 2);
    g.fillStyle = "#66300f"; g.fillRect(0, i * B - GAP / 2, S, GAP);
  }
});

/** Deck side beams / stringers: 1024 x 512 = 3 m along the beam x 1 m (matches the side uv: z / 3, height in m).
 *  Ours rendered #231001 (L* 7, reads as a black hole); ref timber in shade stays at L* 27-34 (#77331b, #632918). */
const beamHD = () => ctex("beamHD", 1024, 512, (g, r) => {
  const W = 1024, H = 512, T = H / 7; // 0.143 m timbers
  for (let k = 0; k < 7; k++) {
    const y = k * T;
    g.save(); g.beginPath(); g.rect(0, y, W, T); g.clip();
    g.fillStyle = pick(r, ["#a8743f", "#9e6b39", "#b07a44"]); g.fillRect(0, y, W, T);
    for (let i = 0; i < 6; i++) {
      const light = r() < 0.3;
      grain(g, r, W, U(r, 0, W), y + U(r, 8, T - 8), U(r, 250, 700), U(r, 1.5, 4), U(r, 1.5, 3), light ? "rgba(255,232,190,0.12)" : "rgba(85,48,20,0.16)");
    }
    g.fillStyle = "rgba(255,235,195,0.30)"; g.fillRect(0, y + 3, W, 3);
    const sh = g.createLinearGradient(0, y + T - 12, 0, y + T);
    sh.addColorStop(0, "rgba(60,28,8,0)"); sh.addColorStop(1, "rgba(60,28,8,0.26)");
    g.fillStyle = sh; g.fillRect(0, y + T - 12, W, 12);
    const jx = U(r, 120, W - 120);
    g.fillStyle = "#4a2510"; g.fillRect(jx - 2, y, 4, T);
    for (const bx of [jx - 30, jx + 30]) nail(g, bx, y + T / 2, 7, "#2f2a2a");
    g.restore();
    g.fillStyle = "#4a2510"; g.fillRect(0, y - 1.5, W, 3); // seam between timbers
  }
});

/** Ashlar courses, 1024 px per tile: with boxGeo tile 2 (towers) courses are 0.25 m at 512 texels/m; with the 4 m
 *  quad tile (quay walls) 0.5 m blocks. Ref: blocks #c2b2a5 / #cdbdb0 (C* 5-12), mortar dL* -14..-20 and only
 *  2.8-3.6 px wide at 1080p (ours #503f26, 5.4 px, yellow C* 18), top bevel +5 L*, bottom -3 L*, 2-4 px speckles,
 *  hairline cracks. Joint = 7 px = 5.5 % of a course. */
const stoneHD = (key = "stoneHD", cols = ["#ddd0bf", "#d3c5b3", "#e5d9c9", "#cabba8"], mortar = "#a39584") =>
  ctex(key, 1024, 1024, (g, r) => {
    const S = 1024, RH = 128, J = 7;
    g.fillStyle = mortar; g.fillRect(0, 0, S, S);
    for (let row = 0; row < S / RH; row++) {
      const y = row * RH, ws           = [];
      let sum = 0;
      while (sum < S) { const w = U(r, 200, 360); ws.push(w); sum += w; }
      const k = S / sum; // stretch so every course closes exactly on the tile width
      let x = (row % 2) * 140 + U(r, 0, 60);
      for (const w0 of ws) {
        const w = w0 * k, col = pick(r, cols), dl = U(r, -1, 1);
        const sp = Array.from({ length: 16 }, () => [r(), r(), U(r, 1, 2.2), r() < 0.6 ? 1 : 0]);
        const crack = r() < 0.15 ? Array.from({ length: 4 }, () => [r(), r()]) : null;
        wrapX(S, x % S, w, (xx) => {
          const X = xx + J / 2, Y = y + J / 2, BW = w - J, BH = RH - J;
          rr(g, X, Y, BW, BH, 5); g.fillStyle = col; g.fill();
          g.fillStyle = dl > 0 ? `rgba(255,252,245,${0.07 * dl})` : `rgba(70,55,45,${-0.06 * dl})`; g.fill();
          g.fillStyle = "rgba(255,252,245,0.22)"; g.fillRect(X + 3, Y, BW - 6, 6);        // top bevel
          g.fillStyle = "rgba(255,252,245,0.10)"; g.fillRect(X, Y + 4, 4, BH - 8);        // left bevel
          g.fillStyle = "rgba(70,55,45,0.14)"; g.fillRect(X + 3, Y + BH - 5, BW - 6, 5); // bottom shade
          for (const [u, v, s, dark] of sp) {
            g.fillStyle = dark ? "rgba(95,82,72,0.38)" : "rgba(255,255,255,0.35)";
            g.beginPath(); g.arc(X + 6 + u * (BW - 12), Y + 8 + v * (BH - 16), s, 0, TAU); g.fill();
          }
          if (crack) {
            g.strokeStyle = "rgba(110,95,85,0.45)"; g.lineWidth = 1.2; g.beginPath();
            crack.forEach(([u, v], i) => { const px = X + 10 + u * (BW - 20), py = Y + 10 + v * (BH - 20); if (i) g.lineTo(px, py); else g.moveTo(px, py); });
            g.stroke();
          }
        });
        x += w;
      }
    }
  });

/** Cobbled quay: granite setts in staggered courses, 1024 px = 4 m (256 texels/m; setts 0.19-0.28 x 0.167 m).
 *  Replaces the polka-dot ellipses (ours: regular grid, dark rims, L* std 20): low tone spread, sand-coloured
 *  joints, a soft top-left light and bottom-right shade per sett, no outline ring. */
const cobbleHD = () => ctex("cobbleHD", 1024, 1024, (g, r) => {
  const S = 1024, N = 24, CH = S / N, J = 5;
  g.fillStyle = "#8c7e69"; g.fillRect(0, 0, S, S);
  const cols = ["#c4baa8", "#b9ae9b", "#cfc5b3", "#b3a793", "#c9bfae", "#bdb4a6"];
  for (let row = 0; row < N; row++) {
    const y = row * CH, ws           = [];
    let sum = 0;
    while (sum < S) { const w = U(r, 48, 72); ws.push(w); sum += w; }
    const k = S / sum;
    let x = U(r, 0, 60);
    for (const w0 of ws) {
      const w = w0 * k, col = pick(r, cols), dy = U(r, -1.5, 1.5), rad = U(r, 7, 12);
      const sp = Array.from({ length: 3 }, () => [r(), r(), r() < 0.5 ? 1 : 0]);
      wrapX(S, x % S, w, (xx) => {
        const X = xx + J / 2, Y = y + J / 2 + dy, W = w - J, H = CH - J;
        rr(g, X, Y, W, H, rad); g.fillStyle = col; g.fill();
        g.save(); rr(g, X, Y, W, H, rad); g.clip();
        const gr = g.createLinearGradient(X, Y, X + W * 0.6, Y + H);
        gr.addColorStop(0, "rgba(255,250,240,0.20)"); gr.addColorStop(0.5, "rgba(255,250,240,0)"); gr.addColorStop(1, "rgba(70,58,45,0.16)");
        g.fillStyle = gr; g.fillRect(X, Y, W, H);
        g.restore();
        for (const [u, v, d] of sp) {
          g.fillStyle = d ? "rgba(90,80,68,0.35)" : "rgba(255,255,255,0.3)";
          g.beginPath(); g.arc(X + 5 + u * (W - 10), Y + 5 + v * (H - 10), 1.4, 0, TAU); g.fill();
        }
      });
      x += w;
    }
  }
  for (let i = 0; i < 14; i++) { // damp / worn patches
    const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 60, 160);
    wrap2(S, S, x, y, rad * 1.3, (xx, yy) => blotch(g, xx, yy, rad, 1.3, "80,70,55", 0.07));
  }
});

/** Roof tiles (or slates with slate = true), 1024 px = 4 m (256 texels/m; keep the 4 m roof uv), courses 0.25 m.
 *  No per-tile ink outline: ref tile joints are 3.3 px at 1080p and only dL* 10 (ours 9.4 px, dL* 15, INKL stroke);
 *  the course shadow carries the pattern. Canvas y runs down the slope (flip the course if v runs the other way). */
const roofHD = (col        , slate = false) => ctex("roofHD" + col, 1024, 1024, (g, r) => {
  const S = 1024, C = 64, TW = slate ? 52 : 77;
  g.fillStyle = col; g.fillRect(0, 0, S, S);
  for (let row = 0; row < S / C; row++) {
    const y = row * C, off = (row % 2) * TW / 2 + U(r, -6, 6);
    const n = Math.ceil(S / TW) + 1;
    for (let i = 0; i < n; i++) {
      const x = i * TW - off, tone = U(r, -1, 1);
      const fill = tone > 0 ? `rgba(255,240,225,${0.10 * tone})` : `rgba(60,25,20,${-0.10 * tone})`;
      wrapX(S, x, TW, (xx) => {
        g.fillStyle = fill; g.fillRect(xx, y, TW, C);
        const gr = g.createLinearGradient(xx, 0, xx + TW, 0); // rounded pan: light left, darker right
        gr.addColorStop(0, "rgba(255,240,225,0.12)"); gr.addColorStop(0.55, "rgba(255,240,225,0)"); gr.addColorStop(1, slate ? "rgba(20,25,35,0.10)" : "rgba(60,25,20,0.12)");
        g.fillStyle = gr; g.fillRect(xx, y, TW, C);
        g.fillStyle = slate ? "rgba(20,25,35,0.25)" : "rgba(60,25,20,0.22)"; g.fillRect(xx, y, 2, C); // thin soft joint
      });
    }
    g.fillStyle = slate ? "rgba(220,230,245,0.18)" : "rgba(255,235,220,0.22)"; g.fillRect(0, y + C - 9, S, 3); // lower-lip light
    g.fillStyle = slate ? "rgba(15,20,30,0.32)" : "rgba(55,22,18,0.32)"; g.fillRect(0, y + C - 5, S, 5);        // course shadow
  }
  for (let i = 0; i < 18; i++) { // weathering
    const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 40, 120);
    wrap2(S, S, x, y, rad * 1.5, (xx, yy) => blotch(g, xx, yy, rad, 1.5, "70,60,40", 0.08));
  }
});

/** Grass bank: 1024 px = 4 m (256 texels/m). Ref lawns: flat, saturated (#71b038 / #7dbf3f, L* 62-66, C* 55-64),
 *  broad soft variation (autocorrelation ~40 px at 1080p, +-4 L*), sparse tufts and flowers, low fine noise.
 *  Ours had the right hue (#6dad37) but only fine uniform noise (autocorrelation 6 px). */
const grassHD = () => ctex("grassHD", 1024, 1024, (g, r) => {
  const S = 1024;
  g.fillStyle = "#73b23d"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 16; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 120, 320), light = r() > 0.5;
    wrap2(S, S, x, y, rad * 1.4, (xx, yy) => blotch(g, xx, yy, rad, 1.4, light ? "140,198,80" : "92,154,48", 0.35));
  }
  g.lineWidth = 2; g.lineCap = "round"; g.lineJoin = "round";
  for (let i = 0; i < 1400; i++) { // tufts ~90 per m2
    const x = U(r, 0, S), y = U(r, 0, S), h = U(r, 7, 16), lean = U(r, -3, 3), light = r() < 0.4;
    wrap2(S, S, x, y, 20, (xx, yy) => {
      g.strokeStyle = light ? "rgba(165,218,98,0.35)" : "rgba(78,138,38,0.45)";
      g.beginPath(); g.moveTo(xx - 3 + lean, yy - h); g.lineTo(xx, yy); g.lineTo(xx + 3 + lean, yy - h * 0.8); g.stroke();
    });
  }
  for (let i = 0; i < 12; i++) { // flowers ~0.75 per m2
    const x = U(r, 0, S), y = U(r, 0, S), c = pick(r, ["#f7f3e8", "#f4d24a", "#f3a9bb", "#f7f3e8"]);
    wrap2(S, S, x, y, 8, (xx, yy) => {
      g.fillStyle = c; g.beginPath(); g.arc(xx, yy, 3.5, 0, TAU); g.fill();
      g.fillStyle = "rgba(240,190,60,0.9)"; g.beginPath(); g.arc(xx, yy, 1.3, 0, TAU); g.fill();
    });
  }
});

/** Plaster / timber / brick facade at 96 px/m (2x the old 48, capped at 2048 px a side). Windows as in the ref:
 *  white trim with a thin dark line (no heavy ink), mid-tone blue-violet glass (never near-black), two diagonal
 *  glints, curtains in about a third, louvred shutters. Same options object as facade(). */
const facadeHD = (key        , wm        , hm        , o                                                                                      ) => {
  const PX = Math.min(96, 2048 / Math.max(wm, hm));
  const W = Math.round(wm * PX), H = Math.round(hm * PX), m = (v        ) => v * PX;
  return ctex("facHD" + key, W, H, (g, r) => {
    if (o.brick) { // real-size bricks 0.25 x 0.085 m with light mortar (ref brick #cf5e30 / mortar #f6d9b1)
      g.fillStyle = "#e9d3b4"; g.fillRect(0, 0, W, H);
      const bw = m(0.25), bh = m(0.085);
      for (let y = 0, row = 0; y < H; y += bh, row++) for (let x = -(row % 2) * bw / 2; x < W; x += bw) {
        g.fillStyle = pick(r, ["#c0583a", "#b44f35", "#c8643f", "#a94a33", "#cf6e45"]);
        g.fillRect(x + 1, y + 1, bw - 2, bh - 2);
      }
    } else {
      g.fillStyle = o.wall; g.fillRect(0, 0, W, H);
      const n = Math.round((wm * hm) / 3) + 6;
      for (let i = 0; i < n; i++) {
        const light = r() > 0.5;
        blotch(g, U(r, 0, W), U(r, 0, H), m(U(r, 0.4, 1.5)), 1.5, light ? "255,255,255" : "120,90,60", light ? 0.07 : 0.05);
      }
      for (let i = 0; i < 4; i++) { // hairline cracks
        let x = U(r, 0, W), y = U(r, 0, H * 0.8);
        g.strokeStyle = "rgba(120,100,80,0.35)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y);
        for (let k = 0; k < 4; k++) { x += m(U(r, -0.08, 0.08)); y += m(U(r, 0.04, 0.12)); g.lineTo(x, y); }
        g.stroke();
      }
    }
    const floors = Math.max(1, Math.floor(hm / 2.8));
    const nWin = Math.max(1, Math.floor(wm / 2.2));
    g.fillStyle = "rgba(70,55,45,0.28)"; g.fillRect(0, H - m(0.45), W, m(0.45)); // plinth
    g.fillStyle = "rgba(70,55,45,0.35)"; g.fillRect(0, H - m(0.45), W, 2);
    const timberBeam = (x        , y        , w        , h        ) => {
      g.fillStyle = "#6e4a30"; g.fillRect(x, y, w, h);
      g.strokeStyle = "rgba(40,25,15,0.5)"; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, h - 2);
      g.fillStyle = "rgba(255,230,200,0.22)"; g.fillRect(x + 2, y + 2, w - 4, 2);
    };
    if (o.timber) {
      const t = m(0.18);
      timberBeam(0, 0, t, H); timberBeam(W - t, 0, t, H); timberBeam(0, 0, W, t);
      for (let fl = 1; fl < floors; fl++) timberBeam(0, H - m(fl * 2.8) - t / 2, W, t);
      for (let i = 1; i < nWin; i++) timberBeam((i * W) / nWin - t / 2, 0, t, H - m(2.8)); // posts, upper floors
    }
    const door = (cx        ) => {
      const dw = m(1.1), dh = m(2.1);
      const path = (k        ) => {
        g.beginPath(); g.moveTo(cx - dw / 2 - k, H); g.lineTo(cx - dw / 2 - k, H - dh + dw / 2);
        g.arc(cx, H - dh + dw / 2, dw / 2 + k, Math.PI, 0); g.lineTo(cx + dw / 2 + k, H); g.closePath();
      };
      path(m(0.1)); g.fillStyle = "#e9e2d4"; g.fill(); g.strokeStyle = "rgba(60,45,40,0.6)"; g.lineWidth = 1.5; g.stroke();
      path(0); g.fillStyle = "#7a4a2c"; g.fill();
      g.save(); path(0); g.clip();
      for (let x = cx - dw / 2 + m(0.14); x < cx + dw / 2; x += m(0.14)) {
        g.fillStyle = "rgba(40,20,10,0.45)"; g.fillRect(x - 1, H - dh, 2, dh);
        g.fillStyle = "rgba(255,225,190,0.15)"; g.fillRect(x + 1, H - dh, 2, dh);
      }
      g.restore();
      path(0); g.strokeStyle = "rgba(40,25,15,0.7)"; g.lineWidth = 2; g.stroke();
      nail(g, cx + dw / 3, H - dh / 2, m(0.035), "#d9b04a");
    };
    for (let fl = 0; fl < floors; fl++) for (let i = 0; i < nWin; i++) {
      const cx = ((i + 0.5) * W) / nWin, by = H - m(fl * 2.8 + 0.9);
      if (o.door && fl === 0 && i === Math.floor(nWin / 2)) { door(cx); continue; }
      const ww = m(0.85), wh = m(1.25), x0 = cx - ww / 2, y0 = by - wh, tr = m(0.08), sw = m(0.45);
      for (const sx of [x0 - tr - sw - m(0.02), x0 + ww + tr + m(0.02)]) { // louvred shutters
        g.fillStyle = o.shutter; g.fillRect(sx, y0, sw, wh);
        const lw = Math.max(1.5, m(0.012));
        for (let ly = y0 + m(0.06); ly < y0 + wh - m(0.04); ly += m(0.06)) {
          g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(sx + m(0.04), ly, sw - m(0.08), lw);
          g.fillStyle = "rgba(255,255,255,0.14)"; g.fillRect(sx + m(0.04), ly + lw, sw - m(0.08), 1);
        }
        g.strokeStyle = "rgba(0,0,0,0.18)"; g.lineWidth = m(0.03); g.strokeRect(sx + m(0.015), y0 + m(0.015), sw - m(0.03), wh - m(0.03));
        g.strokeStyle = "rgba(40,30,40,0.55)"; g.lineWidth = 1.5; g.strokeRect(sx, y0, sw, wh);
      }
      g.fillStyle = "#f7f2e8"; g.fillRect(x0 - tr, y0 - tr, ww + 2 * tr, wh + 2 * tr); // trim
      const gl = g.createLinearGradient(0, y0, 0, y0 + wh);
      gl.addColorStop(0, "#8d9cdb"); gl.addColorStop(1, "#5761a8"); // ref glass #6670b0
      g.fillStyle = gl; g.fillRect(x0, y0, ww, wh);
      if (r() < 0.35) { // curtains from the top corners
        g.fillStyle = pick(r, ["#f5c4c8", "#f3e3c6", "#d7e6cf"]);
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + ww * 0.42, y0); g.lineTo(x0, y0 + wh * 0.75); g.fill();
        g.beginPath(); g.moveTo(x0 + ww, y0); g.lineTo(x0 + ww * 0.58, y0); g.lineTo(x0 + ww, y0 + wh * 0.75); g.fill();
      }
      g.save(); g.beginPath(); g.rect(x0, y0, ww, wh); g.clip(); // two diagonal glints
      g.fillStyle = "rgba(255,255,255,0.5)";
      for (const [a, b] of [[0.3, m(0.07)], [0.58, m(0.035)]]) {
        g.save(); g.translate(x0 + ww * a, y0 + wh * 0.5); g.rotate(Math.PI / 4); g.fillRect(-b / 2, -wh, b, wh * 2); g.restore();
      }
      g.restore();
      g.fillStyle = "#f7f2e8"; g.fillRect(cx - m(0.02), y0, m(0.04), wh); g.fillRect(x0, y0 + wh * 0.45 - m(0.02), ww, m(0.04)); // mullions
      g.strokeStyle = "rgba(60,45,40,0.6)"; g.lineWidth = 1.5; g.strokeRect(x0 - tr, y0 - tr, ww + 2 * tr, wh + 2 * tr);
      g.strokeStyle = "rgba(60,45,40,0.45)"; g.strokeRect(x0, y0, ww, wh);
      g.fillStyle = "#ebe3d4"; g.fillRect(x0 - tr - m(0.06), by + tr, ww + 2 * tr + m(0.12), m(0.07)); // sill
      g.fillStyle = "rgba(60,45,40,0.35)"; g.fillRect(x0 - tr - m(0.06), by + tr + m(0.07), ww + 2 * tr + m(0.12), m(0.03));
    }
  });
};

/** River marks as a DATA texture for the water shader (world.ts): R = crest, G = trough, B = glint; 1024 px = 8 m.
 *  Two instances: a sparse one for the near band and a dense one sampled at 40 m tiles for the far band, because the
 *  ref thins the marks out towards the camera (area far 1.5-5 %, mid 0-1.6 %, near 0-0.9 %; ours 4-12 % everywhere).
 *  Ref marks: 12-30 px wide at 1080p (p90 36-97), 3-6 px tall, aspect 3-6, crest +8..+13 L* with a trough
 *  -8..-9 L* right under it, thin glint lines 1-3 x 30-100 px. The marks are short, deep, randomly turned arcs
 *  (isotropic on average): foreshortening alone then makes horizontal dashes on screen from ANY heading (aspect
 *  1 / sin(grazing) = 3.4 at 17 deg, 5.8 at 10 deg); ours drew 30-100 px strokes along u, which turn into dots /
 *  vertical streaks when the camera looks along the river. In reel-kit set colorSpace = THREE.NoColorSpace. */
const waterMarks = (key        , nCrest        , nGlint        ) => ctex("waterMarks" + key, 1024, 1024, (g, r) => {
  const S = 1024;
  g.fillStyle = "#000"; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = "lighter"; // channels add independently
  g.lineCap = "round";
  for (let i = 0; i < nCrest; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), w = U(r, 18, 44), sag = w * U(r, 0.3, 0.45), lw = U(r, 3, 5), a = U(r, 0, Math.PI);
    wrap2(S, S, x, y, w, (xx, yy) => {
      g.save(); g.translate(xx, yy); g.rotate(a);
      const arc = (dy        , col        , k        ) => {
        g.strokeStyle = col; g.lineWidth = lw * k;
        g.beginPath(); g.moveTo(-w / 2, dy); g.quadraticCurveTo(0, dy - sag * 2, w / 2, dy); g.stroke();
      };
      arc(0, "rgb(255,0,0)", 1);          // crest
      arc(lw * 1.5, "rgb(0,255,0)", 0.9); // trough right under it
      g.restore();
    });
  }
  for (let i = 0; i < nGlint; i++) { // glints: long thin straight lines
    const x = U(r, 0, S), y = U(r, 0, S), len = U(r, 40, 140), lw = U(r, 1.2, 2.4), a = U(r, 0, Math.PI);
    wrap2(S, S, x, y, len, (xx, yy) => {
      g.save(); g.translate(xx, yy); g.rotate(a); g.strokeStyle = "rgb(0,0,255)"; g.lineWidth = lw;
      g.beginPath(); g.moveTo(-len / 2, 0); g.lineTo(len / 2, 0); g.stroke(); g.restore();
    });
  }
  g.globalCompositeOperation = "source-over";
});
const waterNear = () => waterMarks("near", 28, 5);  // ~0.3 % crest area
const waterFar = () => waterMarks("far", 220, 30);  // ~2.5 % crest + glints, at 40 m tiles

/** Cloud sprite, 1024 x 512, three painted tones and a flat soft bottom, no outline.
 *  Ref cumulus: lit crown #f1f6fc-#fbfafd (L* 96-98, warm in haze #faedd7), mid #dadae9-#e5edf9, lavender-blue
 *  underside #b6c1f2 / #c7cedf / #d1d4e1 (L* 79-86) mostly in the bottom third, edge ramp 8-20 px at 1080p
 *  (median ~10), no dark rim in 9 of 11 clouds. Ours: one flat tone (#f0f0f0 = 83 % of the cloud), 4-5 px edge.
 *  Golden: use CLOUD_GOLD instead of multiplying the white sprite by #ffd6b8 (a tint cannot make the cool belly). */
const CLOUD_DAY = { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" };
const CLOUD_GOLD = { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" };
const cloudHD = (seed        , pal = CLOUD_DAY) => ctex(`cloudHD_${pal.lit}_${seed}`, 1024, 512, (g) => {
  const r = rng(seed * 7919 + 17); // own seed: ctex keys of equal length would otherwise share shapes
  const W = 1024, H = 512, base = 400;
  const n = 6 + Math.floor(r() * 4), lobes                                        = [];
  for (let i = 0; i < n; i++) { // main row, biggest in the middle
    const t = (i + 0.5) / n, rad = (60 + 110 * Math.sin(Math.PI * t) ** 0.8) * U(r, 0.75, 1.15);
    lobes.push({ x: 150 + t * 724 + U(r, -30, 30), y: base - rad * U(r, 0.35, 0.65), r: rad });
  }
  for (let i = 0; i < Math.floor(n / 2); i++) { // crown
    const t = U(r, 0.25, 0.75), rad = U(r, 60, 110);
    lobes.push({ x: 150 + t * 724, y: base - 150 - rad * U(r, 0.3, 0.7), r: rad });
  }
  const layer = (dx        , dy        , k        , col        , blur        ) => {
    g.save(); g.filter = `blur(${blur}px)`; g.fillStyle = col; g.beginPath();
    for (const l of lobes) { const x = l.x + dx * l.r, y = l.y + dy * l.r; g.moveTo(x + l.r * k, y); g.arc(x, y, l.r * k, 0, TAU); }
    g.fill(); g.restore();
  };
  layer(0, 0, 1.0, pal.shade, 6);         // silhouette in the underside tone
  layer(-0.04, -0.12, 0.9, pal.mid, 8);   // mid band
  layer(-0.1, -0.26, 0.72, pal.lit, 10);  // sunlit crown, offset up-left
  g.globalCompositeOperation = "destination-in"; // flat, soft bottom
  const m = g.createLinearGradient(0, base - 18, 0, base + 6);
  m.addColorStop(0, "rgba(0,0,0,1)"); m.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = m; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = "source-over";
});

/** Chain strand: 4 faces side by side (Strand uv: u = k / 4 around the tube), 1024 px = 2 m along (512 texels/m).
 *  Ref iron: blue-grey with a painted matcap-like bright band (#e3d5c6-#e8e7df, ~25-30 % of the area), mids
 *  #586076 / #8790a6, darks #282f41 (L* 19). Ours renders #040d16 / #050b1b (L* 3-5). */
const chainHD = () => ctex("chainHD", 256, 1024, (g) => {
  const F = 64, P = 128; // face width, link pitch 0.25 m
  g.fillStyle = "#262c3e"; g.fillRect(0, 0, 256, 1024);
  for (let f = 0; f < 4; f++) {
    const cx = f * F + F / 2;
    for (let i = 0; i < 1024 / P; i++) {
      const cy = i * P + P / 2;
      if (i % 2 === 0) { // face-on link
        g.lineWidth = 15; g.strokeStyle = "#5f6880"; g.beginPath(); g.ellipse(cx, cy, 22, 58, 0, 0, TAU); g.stroke();
        g.lineWidth = 2.5; g.strokeStyle = "#20263a";
        for (const d of [-7.5, 7.5]) { g.beginPath(); g.ellipse(cx, cy, 22 + d, 58 + d, 0, 0, TAU); g.stroke(); }
        g.lineWidth = 5; g.strokeStyle = "#d4d6de"; g.beginPath(); g.ellipse(cx, cy, 22, 58, 0, Math.PI * 1.05, Math.PI * 1.55); g.stroke();
        g.fillStyle = "#fbfaf4"; g.beginPath(); g.arc(cx - 15, cy - 40, 2.5, 0, TAU); g.fill();
      } else { // edge-on link
        rr(g, cx - 8, cy - 62, 16, 124, 8); g.fillStyle = "#56607a"; g.fill();
        g.strokeStyle = "#20263a"; g.lineWidth = 2.5; g.stroke();
        g.fillStyle = "#c9ccd6"; g.fillRect(cx - 5, cy - 52, 3, 104);
      }
    }
  }
});

/** Sky colour stops by elevation (degrees), for the 4-stop sky shader in world.ts. Values are on-screen targets
 *  (check after the grade): ref day C* 40-89 (#208cfb, #0b6ced, #5ba8f0 -> #82c4fc), ours C* 22-29 (#8ab6e7);
 *  ref golden C* 40-67 through coral / pink / lilac, ours C* 16-19 dusty mauve (blue-to-orange mix through grey). */
const SKY = {
  day: { c: ["#d8ecf7", "#8ccbf8", "#4aa3f2", "#2a7fe6"], e: [3, 12, 30] },
  golden: { c: ["#ffd08a", "#ffad7e", "#e9849a", "#8c78c4"], e: [4, 14, 32] },
};
/** CPU copy of the shader's stop interpolation (for checking / preview strips) */
const skyAt = (p                              , el        ) => {
  const hex = (s        ) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
  const lin = (v        ) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const srgb = (v        ) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
  const ss = (a        , b        , x        ) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const C = p.c.map((s) => hex(s).map(lin));
  const e = [0, ...p.e];
  let c = C[0];
  for (let i = 1; i < 4; i++) { const t = ss(e[i - 1], e[i], el); c = c.map((v, k) => v + (C[i][k] - v) * t); }
  return c.map((v) => Math.round(srgb(v) * 255));
};

const plasterHD = (key, col) => ctex("plHD" + key, 1024, 1024, (g, r) => { g.fillStyle = col; g.fillRect(0, 0, 1024, 1024); const m = v => v * 256;
  for (let i = 0; i < 16; i++) { const light = r() > 0.5; const x = U(r, 0, 1024), y = U(r, 0, 1024), rad = m(U(r, 0.4, 1.5)); wrap2(1024, 1024, x, y, rad * 1.5, (X, Y) => blotch(g, X, Y, rad, 1.5, light ? "255,255,255" : "120,90,60", light ? 0.07 : 0.05)); } });

return { plasterHD, planksHD, beamHD, stoneHD, cobbleHD, roofHD, grassHD, facadeHD };
})();

// ================= Cinematic lens pass (Episod 5) =================
// Every shot is drawn into an HDR target with depth, then:
//   depth of field with round bokeh (focus on the camera's look point unless a shot gives cine.focus),
//   bloom on practical lights, a soft anamorphic streak through bright highlights,
//   and an optional lens flare (ghosts + halo) from a light the shot names (cine.flare), occluded by the scene's depth.
// The image is then tone mapped and converted exactly as the plain renderer did (ACES, sRGB), so the colour stays the same.
// Pure function of the frame: no history, no noise, so it cannot flicker.
const CINE = (() => {
  const R = K.renderer, sz = new T.Vector2();
  const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const ocam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), oscene = new T.Scene(), quad = new T.Mesh(tri); quad.frustumCulled = false; oscene.add(quad);
  const VS = 'varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
  const mk = (fs, u, final) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: !!final });
  const LIN = `uniform float cN, cF; float linZ(float d){ float z = d * 2. - 1.; return 2. * cN * cF / (cF + cN - z * (cF - cN)); }
    float cocOf(float z){ float sl = .14 + .09 * zf; float dz = z - zf; dz = sign(dz) * max(abs(dz) - sl, 0.); return clamp(ap * dz / (z * zf), -.55 * mr, mr); }`;
  let W = 0, H = 0, rt = {};
  const tgt = (w, h, o = {}) => new T.WebGLRenderTarget(w, h, Object.assign({ type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }, o));
  function alloc() { R.getDrawingBufferSize(sz); if (sz.x === W && sz.y === H) return; W = sz.x; H = sz.y; Object.values(rt).forEach(r => r.dispose());
    const dt = new T.DepthTexture(W, H); dt.type = T.UnsignedIntType;
    rt.main = tgt(W, H, { depthBuffer: true, depthTexture: dt, samples: 4 });
    const hw = Math.ceil(W / 2), hh = Math.ceil(H / 2), qw = Math.ceil(W / 4), qh = Math.ceil(H / 4);
    rt.half = tgt(hw, hh); rt.bok = tgt(hw, hh); rt.bok2 = tgt(hw, hh); rt.br = tgt(qw, qh); rt.b1 = tgt(qw, qh); rt.b2 = tgt(qw, qh); rt.st = tgt(qw, qh); }
  // 1. half res: colour (4-tap box) + signed circle of confusion in half-res pixels (negative = in front of focus)
  const mHalf = mk(`varying vec2 vUv; uniform sampler2D tC, tD; uniform vec2 px; uniform float zf, ap, mr; ${LIN}
    void main(){ vec3 c = .25 * (texture2D(tC, vUv + px * vec2(-.5, -.5)).rgb + texture2D(tC, vUv + px * vec2(.5, -.5)).rgb + texture2D(tC, vUv + px * vec2(-.5, .5)).rgb + texture2D(tC, vUv + px * vec2(.5, .5)).rgb);
      float z = linZ(texture2D(tD, vUv).r); gl_FragColor = vec4(c, cocOf(z)); }`,
    { tC: { value: null }, tD: { value: null }, px: { value: new T.Vector2() }, zf: { value: 2 }, ap: { value: 10 }, mr: { value: 12 }, cN: { value: .05 }, cF: { value: 400 } });
  // 2. bokeh gather: golden-angle disc, a tap counts where its own blur disc reaches us; bright taps weigh more so highlights bloom into round discs
  const N = 64, mBok = mk(`varying vec2 vUv; uniform sampler2D tH; uniform vec2 px; uniform float mr, hb;
    void main(){ vec4 c0 = texture2D(tH, vUv); float r0 = abs(c0.a); vec3 acc = vec3(0.); float wsum = 0.;
      float w0 = 1. / max(r0 * r0, 1.); acc += c0.rgb * w0; wsum += w0;
      for (int i = 1; i < ${N}; i++) { float fi = float(i); float rr = mr * sqrt(fi / ${N}.); float th = fi * 2.39996323;
        vec2 o = vec2(cos(th), sin(th)) * rr; vec4 s = texture2D(tH, vUv + o * px);
        float rs = s.a < 0. ? -s.a : min(s.a, max(c0.a, 0.) + 1.);   // background never spreads onto something sharper in front of it
        float cover = smoothstep(rr - 1., rr + .5, rs); float l = dot(s.rgb, vec3(.3, .59, .11));
        float w = cover / max(rs * rs, 1.) * (1. + (s.a > 0. ? hb : .1 * hb) * min(l * l, 4.)); acc += s.rgb * w; wsum += w; }
      gl_FragColor = vec4(acc / wsum, c0.a); }`, { tH: { value: null }, px: { value: new T.Vector2() }, mr: { value: 12 }, hb: { value: 2 } });
  // 2b. smooth the gathered bokeh with a ring of taps scaled to the blur, so sparse taps never read as streaks
  const mSm = mk(`varying vec2 vUv; uniform sampler2D tB; uniform vec2 px;
    void main(){ vec4 c0 = texture2D(tB, vUv); float r = abs(c0.a) * .4; if (r < 1.) { gl_FragColor = c0; return; }
      vec3 a = c0.rgb; float n = 1.; for (int i = 0; i < 12; i++) { float th = float(i) * .5235988 + .26; vec4 s = texture2D(tB, vUv + vec2(cos(th), sin(th)) * r * px);
        float w = smoothstep(.5, 2., abs(s.a) * .4); a += s.rgb * w; n += w; } gl_FragColor = vec4(a / n, c0.a); }`, { tB: { value: null }, px: { value: new T.Vector2() } });
  // 3. bright pass (soft knee) at quarter res
  const mBr = mk(`varying vec2 vUv; uniform sampler2D tH; uniform vec2 px; uniform float th, kn;
    void main(){ vec3 c = .25 * (texture2D(tH, vUv + px * vec2(-.5)).rgb + texture2D(tH, vUv + px * vec2(.5, -.5)).rgb + texture2D(tH, vUv + px * vec2(-.5, .5)).rgb + texture2D(tH, vUv + px * vec2(.5)).rgb);
      float l = max(c.r, max(c.g, c.b)); float s = clamp(l - th + kn, 0., 2. * kn); s = s * s / (4. * kn + 1e-4); float w = max(s, l - th) / max(l, 1e-4);
      gl_FragColor = vec4(min(c * w, vec3(8.)), 1.); }`, { tH: { value: null }, px: { value: new T.Vector2() }, th: { value: 1 }, kn: { value: .4 } });
  // 4. separable gaussian (bloom) and a long horizontal streak (anamorphic)
  const mBlur = mk(`varying vec2 vUv; uniform sampler2D tS; uniform vec2 dir;
    void main(){ vec3 a = vec3(0.); float ws = 0.; for (int i = -8; i <= 8; i++) { float fi = float(i); float w = exp(-fi * fi / 18.); a += texture2D(tS, vUv + dir * fi).rgb * w; ws += w; } gl_FragColor = vec4(a / ws, 1.); }`,
    { tS: { value: null }, dir: { value: new T.Vector2() } });
  const mStr = mk(`varying vec2 vUv; uniform sampler2D tS; uniform vec2 px;
    void main(){ vec3 a = vec3(0.); float ws = 0.; for (int i = -24; i <= 24; i++) { float fi = float(i); float w = exp(-abs(fi) / 7.); a += texture2D(tS, vUv + vec2(px.x * fi * 4., 0.)).rgb * w; ws += w; } gl_FragColor = vec4(a / ws, 1.); }`,
    { tS: { value: null }, px: { value: new T.Vector2() } });
  // 5. final: sharp/blurred mix by CoC, bloom + streak, lens flare, then the renderer's own tone mapping and colour space
  const mFin = mk(`varying vec2 vUv; uniform sampler2D tC, tD, tB, tBl, tSt; uniform vec2 px; uniform float zf, ap, mr, bk, sk, asp;
    uniform vec3 lp; uniform float fl, lz; uniform vec3 ftint; ${LIN}
    float disc(vec2 p, vec2 c, float r, float soft){ return 1. - smoothstep(r - soft, r, length((p - c) * vec2(asp, 1.))); }
    void main(){ vec3 sharp = texture2D(tC, vUv).rgb; float z = linZ(texture2D(tD, vUv).r); float coc = cocOf(z);
      vec3 blur = texture2D(tB, vUv).rgb; float m = smoothstep(.35, 1.6, abs(coc)); vec3 c = mix(sharp, blur, m);
      c += texture2D(tBl, vUv).rgb * bk + texture2D(tSt, vUv).rgb * sk * vec3(.55, .75, 1.25);
      if (fl > 0.) { vec2 L = lp.xy * .5 + .5; float vis = 0.;
        for (int i = 0; i < 9; i++) { vec2 o = vec2(float(i - (i / 3) * 3) - 1., float(i / 3) - 1.) * .006; float dz = linZ(texture2D(tD, L + o).r); vis += step(lz - .15, dz); }
        vis /= 9.; float onS = smoothstep(1.25, .95, max(abs(lp.x), abs(lp.y))) * step(0., lp.z); float f = fl * vis * onS;
        vec2 p = vUv, Cc = vec2(.5), d = Cc - L; vec3 g = vec3(0.);
        g += ftint * .5 * exp(-pow(length((p - L) * vec2(asp, 1.)) / .05, 2.));                               // glow at the source
        g += ftint * .22 * exp(-pow(abs(p.y - L.y) / .0035, 2.)) * exp(-abs(p.x - L.x) * 2.2);                   // thin anamorphic line
        g += vec3(.25, .55, 1.) * .1 * disc(p, L + d * .55, .045, .02);
        g += vec3(1., .65, .3) * .07 * disc(p, L + d * 1.25, .08, .05);
        g += vec3(.4, 1., .6) * .05 * disc(p, L + d * 1.6, .03, .015);
        g += vec3(.8, .45, 1.) * .06 * disc(p, L + d * 2.1, .12, .09);
        float hr = length((p - L) * vec2(asp, 1.)); g += ftint * .05 * exp(-pow((hr - .2) / .012, 2.));      // faint halo ring
        c += g * f; }
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`, { tC: { value: null }, tD: { value: null }, tB: { value: null }, tBl: { value: null }, tSt: { value: null }, px: { value: new T.Vector2() },
    zf: { value: 2 }, ap: { value: 10 }, mr: { value: 12 }, bk: { value: .35 }, sk: { value: .25 }, asp: { value: 1 }, lp: { value: new T.Vector3() }, fl: { value: 0 }, lz: { value: 0 },
    ftint: { value: new T.Color(1, .85, .6) }, cN: { value: .05 }, cF: { value: 400 } }, true);
  function pass(m, target) { quad.material = m; R.setRenderTarget(target); R.render(oscene, ocam); }
  const _f = new T.Vector3(), _v = new T.Vector3();
  /** draw one frame of shot L with options o (per-shot cine: focus, fstop, maxBlur, bloom, streak, threshold, flare, flareTint, flareGain) */
  function render(renderer, L, o, T0) {
    alloc(); const cam = L.camera, scene = L.scene, ss = W / (+new URLSearchParams(location.search).get('w') || W);
    const fv = x => typeof x === 'function' ? x(T0) : x;
    // focus distance along the view axis: the shot's focus point, else the camera's look point
    cam.updateMatrixWorld(); cam.getWorldDirection(_f); const fp = fv(o.focus) || cam.userData.focusPt || cam.userData.look;
    const zf = Math.max(.25, (fp ? _v.copy(fp).sub(cam.position).dot(_f) : 3) - (o.focusBias ?? .08));
    const outPx = W / ss / 1080;                                       // 1 at 1080 wide output
    const ap = (o.fstop ?? 1) * 22 * outPx * ss / 2, mr = (o.maxBlur ?? 15) * outPx * ss / 2;   // in half-res pixels
    renderer.setRenderTarget(rt.main); renderer.render(scene, cam);
    const cn = cam.near, cf = cam.far;
    Object.assign(mHalf.uniforms, {}); mHalf.uniforms.tC.value = rt.main.texture; mHalf.uniforms.tD.value = rt.main.depthTexture; mHalf.uniforms.px.value.set(1 / W, 1 / H);
    for (const m of [mHalf, mFin]) { m.uniforms.zf.value = zf; m.uniforms.ap.value = ap; m.uniforms.mr.value = mr; m.uniforms.cN.value = cn; m.uniforms.cF.value = cf; }
    pass(mHalf, rt.half);
    mBok.uniforms.tH.value = rt.half.texture; mBok.uniforms.px.value.set(1 / rt.half.width, 1 / rt.half.height); mBok.uniforms.mr.value = mr; mBok.uniforms.hb.value = o.bokehBoost ?? 2.5;
    pass(mBok, rt.bok);
    mSm.uniforms.tB.value = rt.bok.texture; mSm.uniforms.px.value.set(1 / rt.half.width, 1 / rt.half.height); pass(mSm, rt.bok2);
    mBr.uniforms.tH.value = rt.half.texture; mBr.uniforms.px.value.set(1 / rt.half.width, 1 / rt.half.height); mBr.uniforms.th.value = o.threshold ?? 1.5;
    pass(mBr, rt.br);
    mBlur.uniforms.tS.value = rt.br.texture; mBlur.uniforms.dir.value.set(1.5 / rt.br.width, 0); pass(mBlur, rt.b1);
    mBlur.uniforms.tS.value = rt.b1.texture; mBlur.uniforms.dir.value.set(0, 1.5 / rt.br.height); pass(mBlur, rt.b2);
    mStr.uniforms.tS.value = rt.br.texture; mStr.uniforms.px.value.set(1 / rt.br.width, 1 / rt.br.height); pass(mStr, rt.st);
    const u = mFin.uniforms; u.tC.value = rt.main.texture; u.tD.value = rt.main.depthTexture; u.tB.value = rt.bok2.texture; u.tBl.value = rt.b2.texture; u.tSt.value = rt.st.texture;
    u.bk.value = o.bloom ?? .3; u.sk.value = o.streak ?? .25; u.asp.value = W / H;
    const fl = fv(o.flare); u.fl.value = 0;
    if (fl) { _v.copy(fl).project(cam); u.lp.value.set(_v.x, _v.y, _v.z < 1 ? 1 : -1); u.lz.value = _v.copy(fl).sub(cam.position).dot(_f); u.fl.value = fv(o.flareGain) ?? 1; if (o.flareTint) u.ftint.value.set(o.flareTint); }
    pass(mFin, null);
  }
  return { render };
})();
// every shot registered from here on films through the lens pass (a shot can opt out with cine: false)
{ const ks = K.shot; K.shot = def => { if (def.cine !== false) { const su = def.setup; def.setup = (...x) => { const L = su(...x); L.post = (r, t) => CINE.render(r, L, def.cine || {}, t); return L; }; } ks(def); }; }

// =====================================================================================
// Doa Nabi Musa: new sets. References in REFERENCES.md:
//   Madyan / Al-Bad' (Tabuk): red sandstone ridges, rock-cut Nabataean tomb facades with stepped (crow-step) tops (Maghaer Shuaib),
//   a rock-cut stone well with troughs (Bi'r Sa'idni, the "Moses well"), an oasis with date palms, Najdi sheep
//   (black body, white head, long drooping ears, Roman nose, fat tail), the flat-topped desert acacia (Vachellia tortilis).
//   The first night of 2027 in a Malaysian flat: fireworks over the city, a new wall calendar, bills, an azam list on the fridge.
// =====================================================================================
// the lens pass focuses on the point the camera looks at
(() => { const la = T.Object3D.prototype.lookAt; T.PerspectiveCamera.prototype.lookAt = function (x, y, z) { this.userData.look = x.isVector3 ? x.clone() : new T.Vector3(x, y, z); return la.call(this, x, y, z); }; })();
const texRep = (t, x, y) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(x, y); return c; };
function texOn(o, t, sx, sy, tint = 0xffffff) { const m = o.material.clone(); m.map = texRep(t, sx, sy); m.color.setHex(tint); m.needsUpdate = true; o.material = m; }

// ---------------- the flat on New Year's night: fireworks outside, bills, the azam list ----------------
/** fireworks bursting over the city beyond the window; each burst rises, opens, falls and fades, on its own cycle */
function fireworks(scene, list) {
  const tex = softTex(), bursts = [];
  const flash = new T.PointLight(0xffd8a0, 0, 9, 1.2); flash.position.set(0, 2.2, -2.6); scene.add(flash);
  (list || [[-6, 4.2, -19, 0xffd27a, 0], [4, 5.2, -22, 0xff6a5a, .7], [9, 3.6, -20, 0xbfe6ff, 1.3], [-11, 5.6, -24, 0x9aff9a, 1.9], [1, 6.4, -26, 0xffffff, 2.5]]).forEach(([x, y, z, col, ph], bi) => {
    const N = 90, r = rng(40 + bi), dir = [], pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { const u = r() * 2 - 1, a = r() * 2 * PI, s = Math.sqrt(1 - u * u); dir.push([s * Math.cos(a), u, s * Math.sin(a), .85 + r() * .3]); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(g, new T.PointsMaterial({ color: col, size: .55, map: tex, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
    pts.frustumCulled = false; scene.add(pts); bursts.push({ x, y, z, ph, pts, dir, pos, col: new T.Color(col) }); });
  addLife(scene, t => { let fl = 0; const c = new T.Color(0, 0, 0);
    bursts.forEach(b => { const u = ((t + b.ph) % 3.1) / 3.1, open = clamp((u - .12) / .88), R = 2.6 * (1 - Math.pow(1 - open, 3)), drop = 1.4 * open * open;
      for (let i = 0; i < b.dir.length; i++) { const d = b.dir[i]; b.pos[i * 3] = b.x + d[0] * R * d[3]; b.pos[i * 3 + 1] = (u < .12 ? b.y - 3 + 3 * u / .12 : b.y) + d[1] * R * d[3] - drop; b.pos[i * 3 + 2] = b.z + d[2] * R * d[3]; }
      if (u < .12) { for (let i = 1; i < b.dir.length; i++) { b.pos[i * 3] = b.x; b.pos[i * 3 + 1] = b.y - 3 + 3 * u / .12; b.pos[i * 3 + 2] = b.z; } }
      b.pts.geometry.attributes.position.needsUpdate = true; const op = u < .12 ? .5 : (1 - open) * 1.0; b.pts.material.opacity = op; b.pts.material.size = u < .12 ? .25 : .55;
      const f = u > .12 ? Math.max(0, 1 - (u - .12) * 6) : 0; fl += f; c.add(b.col.clone().multiplyScalar(f)); });
    flash.intensity = 2.2 * Math.min(1, fl); if (fl > 0) flash.color.copy(c.multiplyScalar(1 / Math.max(fl, .001))); });
  return bursts;
}
/** a bill: coloured header, the amount due and the January deadline */
function billPaperTex(title, col, amt, seed) { return canvasTex(256, 340, (g, w, h) => { const r = rng(seed); g.fillStyle = '#f9f7f1'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.fillRect(0, 0, w, 58);
  g.fillStyle = '#fff'; g.font = '900 26px Inter, Arial'; g.textAlign = 'center'; g.fillText(title, w / 2, 39); g.textAlign = 'left'; g.fillStyle = '#9a9aa2';
  for (let i = 0; i < 7; i++) g.fillRect(18, 84 + i * 22, 90 + r() * 120, 7); g.fillStyle = '#2a2a30'; g.font = '700 15px Inter, Arial'; g.fillText('JUMLAH PERLU DIBAYAR', 18, 262);
  g.fillStyle = '#c0302a'; g.font = '900 30px Inter, Arial'; g.fillText(amt, 18, 296); g.fillStyle = '#6a6a72'; g.font = '600 13px Inter, Arial'; g.fillText('TARIKH AKHIR: 15/01/2027', 18, 322); }); }
const BILLS = [['TNB', '#7a2a8a', 'RM 186.40'], ['SEWA RUMAH', '#2a5a8a', 'RM 850.00'], ['KAD KREDIT', '#1a1a20', 'RM 1,240.00'], ['AIR', '#1a8ab0', 'RM 42.10'], ['YURAN SEKOLAH', '#c0602a', 'RM 320.00']];
function billPile(scene, x, z) { const g = new T.Group(); g.position.set(x, .762, z); scene.add(g); const ps = [];
  BILLS.forEach(([t, c, a], i) => { const m = new T.Mesh(new T.PlaneGeometry(.17, .225), new T.MeshStandardMaterial({ map: billPaperTex(t, c, a, i + 3), roughness: .85, color: 0xb8b2a8 }));
    m.rotation.x = -PI / 2; m.rotation.z = (i - 2) * .22 + .1; m.position.set((i - 2) * .06, .001 + i * .0012, Math.abs(i - 2) * .02); m.receiveShadow = true; g.add(m); ps.push(m); });
  g.papers = ps; return g; }
/** the azam list: a yellow sticky note on the fridge door */
function azamNote() { const t = canvasTex(300, 300, (g, w, h) => { g.fillStyle = '#ffe680'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(0, h - 26, w, 26);
  g.fillStyle = '#1a2a6a'; g.font = "italic 700 38px 'Bitstream Charter', Charter, Georgia, serif"; g.fillText('AZAM 2027', 26, 58); g.fillRect(26, 68, 200, 3);
  g.font = "italic 26px 'Bitstream Charter', Charter, Georgia, serif"; ['1. Simpan RM500 sebulan', '2. Langsai hutang', '3. Bawa mak umrah', '4. Solat awal waktu'].forEach((s, i) => g.fillText(s, 26, 116 + i * 42)); });
  const m = new T.Mesh(new T.PlaneGeometry(.2, .2), new T.MeshStandardMaterial({ map: t, roughness: .9 })); return m; }
/** dress the night flat for New Year: fireworks, bills on the table, the azam note, the new calendar */
function flatNY(mood = 'night') { const scene = flat(mood), [TX, TZ] = FL.table;
  if (mood === 'night') fireworks(scene);
  scene.bills = billPile(scene, TX - .02, TZ - .14);
  const note = azamNote(); note.position.set(2.318, 1.42, .95); note.rotation.y = -PI / 2; note.rotation.z = .04; scene.add(note); scene.note = note;
  const mag = smesh(new T.CylinderGeometry(.018, .018, .01, 20), 0xc0302a, 2.312, 1.51, .95); mag.rotation.z = PI / 2; scene.add(mag);
  // a pen and a calculator beside the bills
  const pen = scyl(.006, .006, .14, 0x1a3a8a, TX + .22, .768, TZ + .02, 12); pen.rotation.set(PI / 2, 0, .6); scene.add(pen);
  const calc = new T.Group(); calc.position.set(TX - .26, .766, TZ - .05); calc.rotation.y = .4; scene.add(calc); calc.add(sbox(.09, .012, .14, 0x2a2a30, 0, 0, 0));
  calc.add(smesh(new T.PlaneGeometry(.07, .03), 0x9ab8a0, 0, .0065, -.045, { emissive: 0x6a8a70, emissiveIntensity: .3 })); calc.children[1].rotation.x = -PI / 2;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const k = sbox(.014, .006, .014, 0x8a8a92, -.027 + i * .018, .007, -.01 + j * .02); calc.add(k); }
  return scene; }
/** the calendar on the wall: the December page above January, hinged at the top so it can be flipped up */
function calFlip(scene) { scene.cal.visible = false; const P = V3(2.2, 1.86, -2.988), g = new T.Group(); g.position.copy(P); scene.add(g);
  const jan = new T.Mesh(new T.PlaneGeometry(.4, .56), new T.MeshStandardMaterial({ map: calendarTex('JANUARI 2027'), roughness: .8 })); jan.position.set(0, -.28, -.001); g.add(jan);
  const hinge = new T.Group(); hinge.position.set(0, 0, .004); g.add(hinge);
  const dec = new T.Mesh(new T.PlaneGeometry(.4, .56), new T.MeshStandardMaterial({ map: calendarTex('DISEMBER 2026'), roughness: .8 })); dec.position.set(0, -.28, 0); hinge.add(dec);
  const back = new T.Mesh(new T.PlaneGeometry(.4, .56), softMat(0xeeeae0, { roughness: .9 })); back.rotation.y = PI; back.position.set(0, -.28, -.0005); hinge.add(back);
  g.add(sbox(.42, .025, .01, 0x8a8a8a, 0, .005, .006)); return hinge; }

// ---------------- sheep (Najdi: black body, white head, long drooping ears, Roman nose, fat tail) ----------------
const _wool = {}; function sheep(seed = 1, o = {}) {
  const r = rng(seed), g = new T.Group(), dark = o.white ? 0xe8e0d0 : [0x1e1a18, 0x2a2420, 0x16130f][seed % 3], WOOL = softMat(dark, { roughness: 1 }), HEAD = softMat(o.white ? 0xd8cfc0 : 0xf2ece2, { roughness: .85 });
  const body = new T.Mesh(new T.SphereGeometry(.3, 24, 16), WOOL); body.scale.set(1.45, .95, 1); body.position.y = .55; body.castShadow = true; g.add(body);
  for (let i = 0; i < 9; i++) { const b = new T.Mesh(new T.SphereGeometry(.12 + r() * .05, 12, 10), WOOL); b.position.set((r() - .5) * .62, .55 + (r() - .2) * .26, (r() - .5) * .4); b.castShadow = true; g.add(b); }
  const tail = new T.Mesh(new T.SphereGeometry(.13, 14, 10), WOOL); tail.position.set(-.45, .5, 0); tail.scale.set(.8, 1.1, 1); g.add(tail);
  const neck = new T.Group(); neck.position.set(.36, .66, 0); g.add(neck); g.neck = neck;
  const nk = new T.Mesh(new T.CylinderGeometry(.09, .12, .26, 14), WOOL); nk.rotation.z = -1.0; nk.position.set(.06, .04, 0); neck.add(nk);
  const head = new T.Group(); head.position.set(.17, .1, 0); neck.add(head);
  const sk = new T.Mesh(new T.SphereGeometry(.1, 18, 14), HEAD); sk.scale.set(1.5, .95, .82); sk.position.x = .06; sk.castShadow = true; head.add(sk);
  const nose = new T.Mesh(new T.SphereGeometry(.07, 14, 10), HEAD); nose.position.set(.17, -.03, 0); nose.scale.set(1, 1.05, .9); head.add(nose);
  const mu = new T.Mesh(new T.SphereGeometry(.02, 8, 6), softMat(0x3a2a2a)); mu.position.set(.235, -.03, 0); head.add(mu);
  for (const s of [-1, 1]) { const ear = new T.Mesh(new T.CapsuleGeometry(.03, .14, 4, 10), HEAD); ear.position.set(-.02, -.02, s * .085); ear.rotation.set(s * .5, 0, .35); ear.scale.z = .5; head.add(ear);
    const eye = new T.Mesh(new T.SphereGeometry(.014, 8, 6), softMat(0x120c08, { roughness: .3 })); eye.position.set(.08, .03, s * .075); head.add(eye); }
  const LEG = softMat(o.white ? 0xd8d0c0 : 0xe6ded0, { roughness: .9 }); g.legs = [];
  [[.24, .13], [.24, -.13], [-.26, .13], [-.26, -.13]].forEach(([x, z]) => { const l = new T.Group(); l.position.set(x, .42, z); g.add(l); const m = new T.Mesh(new T.CylinderGeometry(.035, .028, .42, 10), LEG); m.position.y = -.21; m.castShadow = true; l.add(m);
    const hf = new T.Mesh(new T.CylinderGeometry(.03, .034, .04, 10), softMat(0x2a2420)); hf.position.y = -.42; l.add(hf); g.legs.push(l); });
  g.ph = r() * 9; g.graze = o.graze ?? .5;
  g.anim = t => { const a = t * .8 + g.ph, down = g.graze > 0 ? smooth(.5 + .5 * Math.sin(a * .45)) * g.graze : 0;
    neck.rotation.z = -.15 - 1.05 * down; head.rotation.z = -.2 * down + .06 * Math.sin(a * 3) * (1 - down); head.rotation.y = .25 * Math.sin(a * .6) * (1 - down); body.position.y = .55 + .006 * Math.sin(a * 1.7); };
  g.scale.setScalar(o.s ?? 1); return g; }
function herd(scene, spots, seed = 1, o = {}) { const list = spots.map(([x, z, ry, gz], i) => { const s = sheep(seed + i, Object.assign({ graze: gz }, o)); s.position.set(x, 0, z); s.rotation.y = ry; scene.add(s); return s; });
  addLife(scene, t => list.forEach(s => s.anim(t))); return list; }

// ---------------- desert acacia (flat umbrella crown), stone well, troughs, Nabataean cliffs ----------------
function acacia(seed = 3, s = 1) { const g = new T.Group(), r = rng(seed), bark = softMat(0x4a3628, { roughness: 1 }), leaf = softMat(0x55622e, { roughness: .95 }), leaf2 = softMat(0x6a7438, { roughness: .95 });
  const limb = (a, b, r0, r1) => { const d = b.clone().sub(a), m = new T.Mesh(new T.CylinderGeometry(r1, r0, d.length(), 10), bark); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); m.castShadow = true; g.add(m); };
  const base = V3(0, 0, 0), fork = V3(.15, 1.3, 0); limb(base, fork, .2, .15);
  const tops = [V3(-1.6, 2.9, .6), V3(1.9, 3.0, -.4), V3(.3, 3.2, 1.6), V3(.4, 3.05, -1.7), V3(-.9, 3.1, -1.1)];
  tops.forEach(tp => { const mid = fork.clone().lerp(tp, .55); mid.y += .15; limb(fork, mid, .13, .08); limb(mid, tp, .08, .035); });
  for (let i = 0; i < 26; i++) { const tp = tops[i % tops.length], m = new T.Mesh(new T.SphereGeometry(.9 + r() * .5, 14, 10), r() < .5 ? leaf : leaf2);
    m.position.set(tp.x + (r() - .5) * 1.5, tp.y + .25 + r() * .25, tp.z + (r() - .5) * 1.5); m.scale.set(1.3, .26 + r() * .1, 1.3); m.castShadow = true; m.receiveShadow = true; g.add(m); }
  g.scale.setScalar(s); return g; }
function stoneWell(scene, x, z) { const g = new T.Group(); g.position.set(x, 0, z); scene.add(g);
  const stone = PR.stoneHD('wellStone', ['#c9a47a', '#b8916a', '#d4b088', '#a8835e'], '#8a6a4c');
  const wall = new T.Mesh(new T.CylinderGeometry(.85, .9, .75, 40, 1, true), new T.MeshStandardMaterial({ map: texRep(stone, 4, .8), roughness: .95, side: T.DoubleSide })); wall.position.y = .375; wall.castShadow = wall.receiveShadow = true; g.add(wall);
  const rim = new T.Mesh(new T.TorusGeometry(.86, .09, 10, 40), new T.MeshStandardMaterial({ map: texRep(stone, 6, .5), roughness: .9 })); rim.rotation.x = PI / 2; rim.position.y = .76; rim.castShadow = true; g.add(rim);
  const water = new T.Mesh(new T.CircleGeometry(.8, 40), new T.MeshStandardMaterial({ color: 0x0c1a1e, roughness: .05, metalness: .4 })); water.rotation.x = -PI / 2; water.position.y = .25; g.add(water);
  const wood = softMat(0x6a4a30, { roughness: .9 });
  for (const s of [-1, 1]) { const p = new T.Mesh(new T.CylinderGeometry(.05, .06, 1.9, 10), wood); p.position.set(s * .95, .95, 0); p.rotation.z = s * -.08; p.castShadow = true; g.add(p); }
  const beam = new T.Mesh(new T.CylinderGeometry(.045, .045, 2.1, 10), wood); beam.rotation.z = PI / 2; beam.position.y = 1.82; beam.castShadow = true; g.add(beam);
  const pul = new T.Mesh(new T.TorusGeometry(.11, .03, 8, 20), wood); pul.position.set(0, 1.72, 0); g.add(pul);
  const rope = new T.Mesh(new T.CylinderGeometry(.008, .008, 1.1, 6), softMat(0xb89a6a)); rope.position.set(.11, 1.2, 0); g.add(rope);
  const bucket = new T.Mesh(new T.CylinderGeometry(.13, .1, .2, 16), softMat(0x5a3a22, { roughness: .7 })); bucket.position.set(.11, .6, 0); bucket.castShadow = true; g.add(bucket);
  const rope2 = new T.Mesh(new T.CylinderGeometry(.008, .008, .9, 6), softMat(0xb89a6a)); rope2.position.set(.55, 1.32, .2); rope2.rotation.z = .9; g.add(rope2);
  return g; }
function trough(scene, x, z, ry = 0, L = 1.6) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const st = PR.stoneHD('wellStone', ['#c9a47a', '#b8916a', '#d4b088', '#a8835e'], '#8a6a4c'), m = new T.MeshStandardMaterial({ map: texRep(st, L, .4), roughness: .95 });
  [[L, .36, .08, 0, .18, .2], [L, .36, .08, 0, .18, -.2], [.08, .36, .48, L / 2, .18, 0], [.08, .36, .48, -L / 2, .18, 0], [L, .08, .48, 0, .04, 0]].forEach(([w, h, d, px, py, pz]) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(px, py, pz); b.castShadow = b.receiveShadow = true; g.add(b); });
  const w = new T.Mesh(new T.PlaneGeometry(L - .08, .32), new T.MeshStandardMaterial({ color: 0x3a6a72, roughness: .05, metalness: .35, transparent: true, opacity: .85 })); w.rotation.x = -PI / 2; w.position.y = .3; g.add(w);
  return g; }
/** a rock-cut Nabataean tomb facade (stepped top, pilasters, doorway) painted on a canvas, for the cliff faces */
function nabFacadeTex(seed) { return canvasTex(512, 640, (g, w, h) => { const r = rng(seed); g.fillStyle = '#b5683e'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${90 + r() * 80},${40 + r() * 40},${20 + r() * 30},${.05 + r() * .12})`; g.fillRect(r() * w, r() * h, 2 + r() * 20, 1 + r() * 4); }
  const L = 96, R = w - 96, T0 = 150, B0 = h - 40; g.fillStyle = 'rgba(60,24,10,.28)'; g.fillRect(L - 10, T0 - 10, R - L + 20, B0 - T0 + 10);
  g.fillStyle = '#c4784a'; g.fillRect(L, T0, R - L, B0 - T0);
  for (let s = 0; s < 2; s++) for (let i = 0; i < 4; i++) { const sx = s ? R - 40 - i * 20 : L + i * 20, sy = T0 - 30 - i * 26; g.fillStyle = '#c4784a'; g.fillRect(sx, sy, 40, 30); g.fillStyle = 'rgba(60,24,10,.3)'; g.fillRect(sx, sy + 26, 40, 4); }
  g.fillStyle = 'rgba(60,24,10,.35)'; g.fillRect(L, T0 + 60, R - L, 10); g.fillRect(L, T0 + 92, R - L, 6);
  for (const x of [L + 14, R - 38]) { g.fillStyle = 'rgba(255,220,180,.12)'; g.fillRect(x, T0 + 100, 24, B0 - T0 - 100); g.fillStyle = 'rgba(60,24,10,.25)'; g.fillRect(x + 20, T0 + 100, 4, B0 - T0 - 100); }
  const dx = w / 2 - 54; g.fillStyle = 'rgba(60,24,10,.35)'; g.fillRect(dx - 12, T0 + 190, 132, 16); g.fillStyle = '#2a120a'; g.fillRect(dx, T0 + 210, 108, B0 - T0 - 210);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(dx, T0 + 210, 108, 20); }); }
function cliffs(scene, z0 = -42, light = 1) { const rock = softMat(0xa85a34, { roughness: 1, flatShading: true }), rock2 = softMat(0x94502e, { roughness: 1, flatShading: true }), r = rng(77);
  for (let i = 0; i < 16; i++) { const x = -60 + i * 8 + r() * 4, s = 5 + r() * 6, m = new T.Mesh(new T.IcosahedronGeometry(s, 1), i % 2 ? rock : rock2); m.position.set(x, s * .35, z0 - r() * 10); m.scale.set(1.2, .8 + r() * .7, .8); m.rotation.y = r() * 3; m.receiveShadow = true; scene.add(m); }
  [[-9, z0 + 4.8, 2.6, 1], [-3.5, z0 + 5.2, 3.2, 2], [6, z0 + 4.5, 2.4, 3], [12, z0 + 4.2, 2.8, 4]].forEach(([x, z, s, sd]) => { const f = new T.Mesh(new T.PlaneGeometry(s, s * 1.25), new T.MeshStandardMaterial({ map: nabFacadeTex(sd), roughness: 1 }));
    f.position.set(x, s * .62, z); scene.add(f); const back = new T.Mesh(new T.BoxGeometry(s * 1.3, s * 1.5, 3), rock); back.position.set(x, s * .7, z - 1.52); scene.add(back); }); }
function sandTex(base = '#d29a62') { return canvasTex(1024, 1024, (g, w, h) => { const r = rng(5); g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4000; i++) { const v = r(); g.fillStyle = v < .5 ? `rgba(120,70,30,${.04 + r() * .06})` : `rgba(255,230,190,${.04 + r() * .07})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
  g.strokeStyle = 'rgba(120,70,30,.10)'; g.lineWidth = 3; for (let i = 0; i < 70; i++) { const y = r() * h; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * .02 + i) * 7); g.stroke(); } }, [24, 24]); }
function skyDome(top, mid, bot, stars = false) { const t = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(.42, mid); gr.addColorStop(.52, bot); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const m = new T.Mesh(new T.SphereGeometry(180, 32, 16), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, depthWrite: false })); m.renderOrder = -1; return m; }
/** footprints in the sand along a path (pairs of soft dark prints) */
function footprints(scene, pts, step = .38, op = .5) { const tex = canvasTex(64, 128, (g) => { g.fillStyle = 'rgba(40,20,10,1)'; g.beginPath(); g.ellipse(32, 44, 16, 26, 0, 0, 2 * PI); g.fill(); g.beginPath(); g.ellipse(32, 98, 12, 18, 0, 0, 2 * PI); g.fill(); });
  const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, depthWrite: false }); const list = [];
  const curve = new T.CatmullRomCurve3(pts.map(p => V3(p[0], .015, p[1]))), L = curve.getLength(), n = Math.floor(L / step);
  for (let i = 0; i < n; i++) { const u = i / n, p = curve.getPointAt(u), d = curve.getTangentAt(u), side = i % 2 ? 1 : -1, nx = -d.z, nz = d.x;
    const m = new T.Mesh(new T.PlaneGeometry(.12, .24), mat); m.rotation.x = -PI / 2; m.rotation.z = Math.atan2(d.x, d.z) + PI; m.position.set(p.x + nx * .09 * side, .015 + i * .0001, p.z + nz * .09 * side); scene.add(m); list.push(m); }
  return list; }

const MD = { tree: [3.2, -7], well: [-3.0, -3.2], house: [5.5, -10] };
/** Madyan: the oasis below red sandstone ridges. mood: noon (hard white sun), night (moon, stars), dusk (orange, the house lit) */
function madyan(mood = 'noon') {
  const scene = new T.Scene(), night = mood === 'night', dusk = mood === 'dusk';
  const fogC = night ? 0x10142a : dusk ? 0xd88a5a : 0xf0d6ae; scene.fog = new T.Fog(fogC, night ? 16 : 24, night ? 70 : 110); scene.background = new T.Color(fogC);
  scene.add(night ? skyDome('#050816', '#121a3a', '#1c2240') : dusk ? skyDome('#3a4a7a', '#f0905a', '#f6b07a') : skyDome('#6aa0d8', '#e8dcc0', '#f2dcb4'));
  const hemi = new T.HemisphereLight(night ? 0x6a7ab8 : dusk ? 0xffb488 : 0xfff2dc, night ? 0x1a1420 : 0x8a5a3a, night ? .75 : dusk ? .7 : .85); scene.add(hemi);
  const sun = new T.DirectionalLight(night ? 0x9ab0ff : dusk ? 0xff8a4a : 0xfff0d8, night ? 1.0 : dusk ? 2.8 : 3.6);
  sun.intensity = night ? 1.7 : sun.intensity; sun.position.set(night ? -8 : dusk ? -16 : -4, night ? 12 : dusk ? 4.5 : 16, night ? -10 : dusk ? -14 : 2); sun.target.position.set(1, 0, -5); scene.add(sun, sun.target); scene.sun = sun;
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 4; const sc = sun.shadow.camera; sc.left = -12; sc.right = 12; sc.top = 12; sc.bottom = -12; sc.near = 1; sc.far = 60;
  const ground = new T.Mesh(new T.PlaneGeometry(240, 240), new T.MeshStandardMaterial({ map: sandTex(night ? '#8a6a52' : '#d49c64'), roughness: 1 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; scene.add(ground);
  const dm = softMat(night ? 0x7a5c46 : 0xcf9660, { roughness: 1 }); [[-22, -26, 12, .2], [24, -30, 14, .18], [-40, -14, 10, .22], [36, -12, 9, .2], [-8, 14, 9, .12], [18, 16, 11, .14]].forEach(([x, z, s, h]) => { const d = new T.Mesh(new T.SphereGeometry(s, 48, 24), dm); d.position.set(x, -s * (1 - h), z); d.scale.set(1.6, 1, 1); d.receiveShadow = true; scene.add(d); });
  cliffs(scene, -46);
  // the oasis: date palms behind the well, scrub, scattered rocks
  [[-7, -9, 6.2], [-8.5, -11, 5.4], [-5.2, -12.5, 6.8], [-11, -8, 5], [9, -16, 6], [11, -14, 5.2], [-2, -15, 5.8]].forEach(([x, z, h], i) => scene.add(datePalm(x, z, h, 30 + i)));
  const r = rng(21), rk = softMat(0x8a5a3a, { roughness: 1, flatShading: true }), sh = softMat(0x6a6a34, { roughness: 1 });
  for (let i = 0; i < 40; i++) { const x = (r() - .5) * 36, z = -2 - r() * 22; if (Math.hypot(x - MD.tree[0], z - MD.tree[1]) < 3 || Math.hypot(x - MD.well[0], z - MD.well[1]) < 2.4) continue;
    const m = new T.Mesh(new T.IcosahedronGeometry(.12 + r() * .3, 0), rk); m.position.set(x, .05, z); m.rotation.set(r() * 3, r() * 3, 0); m.castShadow = true; scene.add(m);
    if (r() < .5) { const b = new T.Mesh(new T.SphereGeometry(.2 + r() * .25, 10, 8), sh); b.position.set(x + .6, .1, z + .3); b.scale.y = .55; b.castShadow = true; scene.add(b); } }
  const tree = acacia(3, 1.05); tree.position.set(MD.tree[0], 0, MD.tree[1]); scene.add(tree); scene.tree = tree;
  stoneWell(scene, MD.well[0], MD.well[1]); trough(scene, MD.well[0] + 1.6, MD.well[1] + .6, .5); trough(scene, MD.well[0] - 1.4, MD.well[1] + .9, -.6, 1.3);
  scene.sheep = herd(scene, [[-1.0, -1.9, -2.6, .9], [-.6, -2.6, -2.8, .9], [-.8, -3.4, 2.9, .2], [-4.2, -1.6, -.9, .9], [-4.9, -2.4, -1.2, .6], [-1.8, -.8, -2.2, .5], [.6, -3.8, 2.5, .8], [-5.6, -.6, -.4, .7], [1.2, -1.4, -2.0, .4], [-3.1, -5.2, 1.6, .6]], 3);
  if (dusk) madyanHouse(scene, night);
  if (night) { const sp = []; for (let i = 0; i < 1400; i++) { const a = r() * 2 * PI, e = .08 + r() * 1.3, R = 150; sp.push(Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, Math.sin(a) * Math.cos(e) * R); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); scene.add(new T.Points(sg, new T.PointsMaterial({ color: 0xf6f0dd, size: .5, fog: false, sizeAttenuation: true })));
    const cres = canvasTex(256, 256, (g) => { g.fillStyle = '#fff4d4'; g.beginPath(); g.arc(128, 128, 90, 0, 2 * PI); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(160, 108, 84, 0, 2 * PI); g.fill(); });
    const moon = new T.Sprite(new T.SpriteMaterial({ map: cres, fog: false, transparent: true })); moon.scale.setScalar(9); moon.position.set(34, 36, -90); scene.add(moon); const mh = glowSprite(34, '255,236,200', .3); mh.position.copy(moon.position); scene.add(mh);
    goldDust(scene, 120, [1, 1.6, -5], [8, 3, 8], 0xffe8c0, .04, 9); }
  else goldDust(scene, 140, [0, 1.4, -4], [10, 2.5, 8], dusk ? 0xffc890 : 0xfff2d8, .03, 9);
  return metalEnv(scene, .6); }
/** a mudbrick house at the edge of the oasis: plaster walls, palm-trunk roof beams, a lit doorway, a lantern, a mat with two cups, two pairs of sandals, a sheep pen */
function madyanHouse(scene, night) { const [HX, HZ] = MD.house, g = new T.Group(); g.position.set(HX, 0, HZ); g.rotation.y = -.35; scene.add(g); scene.house = g;
  const pl = PR.plasterHD('mudbrick', '#c49a6c'), wm = new T.MeshStandardMaterial({ map: texRep(pl, 1.5, 1), roughness: 1, color: 0xe8d0b0 });
  const wb = (w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), wm); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); };
  wb(4.2, 2.6, .3, 0, 1.3, -1.5); wb(.3, 2.6, 3, -2.1, 1.3, 0); wb(.3, 2.6, 3, 2.1, 1.3, 0);
  wb(1.6, 2.6, .3, -1.3, 1.3, 1.5); wb(1.6, 2.6, .3, 1.3, 1.3, 1.5); wb(1.0, .7, .3, 0, 2.25, 1.5);   // front wall with the doorway (1.0 x 1.9)
  wb(4.5, .18, 3.4, 0, 2.66, 0); const beam = softMat(0x5a4028, { roughness: 1 });
  for (let i = 0; i < 7; i++) { const b = new T.Mesh(new T.CylinderGeometry(.07, .07, .5, 8), beam); b.rotation.x = PI / 2; b.position.set(-1.9 + i * .63, 2.5, 1.8); b.castShadow = true; g.add(b); }
  // windows (small, lit) and the doorway, glowing warm from the oil lamp inside
  const glowM = new T.MeshBasicMaterial({ color: 0xffb860, fog: false }), inner = new T.MeshBasicMaterial({ color: 0xff9a40, fog: false });
  const dw = new T.Mesh(new T.PlaneGeometry(1.0, 1.9), inner); dw.position.set(0, .95, 1.36); g.add(dw);
  [[-1.3, 1.6], [1.3, 1.6]].forEach(([x, y]) => { const w = new T.Mesh(new T.PlaneGeometry(.42, .34), glowM); w.position.set(x, y, 1.66); g.add(w); const f = new T.Mesh(new T.BoxGeometry(.5, .05, .1), beam); f.position.set(x, y - .2, 1.68); g.add(f); });
  const inL = new T.PointLight(0xffa050, night ? 5 : 3.5, 6, 1.4); inL.position.set(0, 1.2, 2.2); g.add(inL);
  // lantern by the door
  const lan = new T.Group(); lan.position.set(.78, 1.95, 1.78); g.add(lan); lan.add(new T.Mesh(new T.CylinderGeometry(.008, .008, .2, 6), softMat(0x2a2420))); lan.children[0].position.y = .1;
  const lb = new T.Mesh(new T.CylinderGeometry(.07, .09, .18, 8), new T.MeshStandardMaterial({ color: 0xffd090, emissive: 0xffa040, emissiveIntensity: 2.4, transparent: true, opacity: .9 })); lan.add(lb);
  const lanL = new T.PointLight(0xffb060, night ? 2.6 : 1.8, 4, 1.6); lan.add(lanL); scene.lantern = lan;
  addLife(scene, t => { const f = .9 + .1 * Math.sin(t * 13) * Math.sin(t * 7.3); inL.intensity = (night ? 5 : 3.5) * f; lanL.intensity = (night ? 2.6 : 1.8) * f; });
  // a woven mat by the door with two clay cups and a jug; two pairs of sandals at the threshold
  const mat = new T.Mesh(new T.PlaneGeometry(1.3, .8), new T.MeshStandardMaterial({ map: canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#b88a4a'; c.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 8) { c.fillStyle = i % 16 ? '#a07440' : '#c89a58'; c.fillRect(i, 0, 4, h); } c.strokeStyle = '#7a3a22'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); }), roughness: 1 }));
  mat.rotation.x = -PI / 2; mat.position.set(-1.1, .01, 2.4); g.add(mat);
  const clay = softMat(0xa8603a, { roughness: .8 }); [[-1.35, 2.35], [-1.0, 2.5]].forEach(([x, z]) => { const c = new T.Mesh(new T.CylinderGeometry(.05, .04, .09, 14), clay); c.position.set(x, .055, z); c.castShadow = true; g.add(c); });
  const jug = new T.Mesh(new T.SphereGeometry(.12, 16, 12), clay); jug.position.set(-.7, .12, 2.3); jug.scale.y = 1.2; g.add(jug); const jn = new T.Mesh(new T.CylinderGeometry(.04, .06, .1, 12), clay); jn.position.set(-.7, .27, 2.3); g.add(jn);
  const sand = softMat(0x6a4024, { roughness: .9 }), sand2 = softMat(0x8a5a3a, { roughness: .9 });
  [[-.22, 1.95, sand, .27], [-.08, 1.97, sand, .27], [.12, 1.92, sand2, .23], [.24, 1.94, sand2, .23]].forEach(([x, z, m, L]) => { const s = new T.Mesh(new T.BoxGeometry(.09, .02, L), m); s.position.set(x, .012, z); s.rotation.y = x * .4; g.add(s); });
  // the sheep pen beside the house: a ring of low stones and palm-rib fencing, the flock inside
  const pen = new T.Group(); pen.position.set(-4.3, 0, .6); g.add(pen); const rk = softMat(0x9a6a44, { roughness: 1, flatShading: true });
  for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * PI; if (a > .1 && a < .55) continue; const m = new T.Mesh(new T.IcosahedronGeometry(.16, 0), rk); m.position.set(Math.cos(a) * 1.9, .12, Math.sin(a) * 1.5); m.castShadow = true; pen.add(m);
    const st = new T.Mesh(new T.CylinderGeometry(.025, .03, .95, 6), beam); st.position.set(Math.cos(a) * 1.9, .48, Math.sin(a) * 1.5); st.rotation.z = Math.sin(i * 7) * .06; pen.add(st); }
  for (const y of [.45, .8]) { const ring = new T.Mesh(new T.TorusGeometry(1, .015, 6, 64, 2 * PI - .45), beam); ring.rotation.x = PI / 2; ring.rotation.z = .55; ring.scale.set(1.9, 1.5, 1); ring.position.y = y; pen.add(ring); }
  const ps = herd(scene, [[-.6, -.4, .4, .7], [.5, .3, 2.2, .5], [-.2, .7, -1.2, .8], [.8, -.5, 1.0, .3], [-.9, .4, 2.8, .6], [.1, -.8, -.4, .9]], 31);
  ps.forEach(s => { scene.remove(s); pen.add(s); s.scale.setScalar(.9); }); scene.penSheep = ps; scene.pen = pen;
  return g; }

// ---------------- Egypt at night: the pyramids far behind, one line of footprints heading away from them ----------------
function egyptNight() { const scene = dunes(); scene.traverse(o => { if (o.isDirectionalLight) { o.intensity = 2.4; o.castShadow = true; o.shadow.mapSize.set(2048, 2048); const c = o.shadow.camera; c.left = -10; c.right = 10; c.top = 10; c.bottom = -10; } });
  scene.children.filter(o => o.isMesh && o.geometry.type === 'PlaneGeometry').forEach(o => { o.material = new T.MeshStandardMaterial({ map: sandTex('#9a7c60'), roughness: 1 }); o.receiveShadow = true; });
  const pm = softMat(0x4a4058, { roughness: 1, flatShading: true }), pm2 = softMat(0x3a3448, { roughness: 1, flatShading: true });
  [[-10, -62, 14], [6, -70, 17], [20, -64, 9]].forEach(([x, z, s], i) => { const p = new T.Mesh(new T.ConeGeometry(s, s * .95, 4), i % 2 ? pm2 : pm); p.position.set(x, s * .47, z); p.rotation.y = PI / 4 + i * .1; scene.add(p); });
  const glow = glowSprite(60, '255,170,110', .14); glow.position.set(4, 2, -72); scene.add(glow);
  scene.prints = footprints(scene, [[1.5, -40], [.8, -24], [-.6, -12], [.3, -4], [-.2, 2], [.4, 6]], .42, .8);
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity *= 1.6; }); const fill = new T.PointLight(0xa8b8ff, 3, 14, 1.2); fill.position.set(2, 3, 3); scene.add(fill);
  // wind: sand blown low over the ground
  const r = rng(8), N = 260, pos = new Float32Array(N * 3), base = []; for (let i = 0; i < N; i++) base.push([(r() - .5) * 16, r() * .5, -r() * 30, r()]);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
  const pts = new T.Points(g, new T.PointsMaterial({ color: 0xd8c0a0, size: .05, map: softTex(), transparent: true, opacity: .55, depthWrite: false })); pts.frustumCulled = false; scene.add(pts);
  addLife(scene, t => { base.forEach((b, i) => { pos[i * 3] = ((b[0] + t * (2.4 + b[3] * 1.8) + 8) % 16) - 8; pos[i * 3 + 1] = b[1] + .08 * Math.sin(t * 3 + i); pos[i * 3 + 2] = b[2]; }); g.attributes.position.needsUpdate = true; });
  return scene; }

// ===== doa card + mushaf (from the Sulaiman video) =====
const MANP2 = FL.man;
/** Amir on the sejadah, facing the window (qiblat) */
function amirOnMat(scene) { const p = amir(); scene.add(p); at(p, MANP2[0], MANP2[2], PI); p.restA = -1.15; return p; }
const L1 = 39.38, L2 = 40.46, L3 = 43.24;
/** the doa card: the ayah in Amiri Quran, gold; each line lights up as it is recited; transliteration under it */
function ayahCard(T0, o = {}) { const lit = [L1, L2, L3].map(a => o.all ? 1 : smooth((T0 - a + .15) / .5)), cur = [L1, L2, L3].filter(a => T0 >= a - .15).length - 1;
  const lines = AYAH.map((a, i) => { const k = lit[i], on = o.all ? 1 : (i === cur ? 1 : .55 + .45 * (1 - k));
    let txt = a; if (o.split) { const gw = o.glowWord, GL = w => `<span style="opacity:1;color:#fff3c4;text-shadow:0 0 calc(var(--u)*30px) rgba(255,214,120,.95)">${w}</span>`;
      txt = gw && a.includes(gw) ? `<span style="opacity:${o.dimRest ?? 1}">${a.replace(gw, `</span>${GL(gw)}<span style="opacity:${o.dimRest ?? 1}">`)}</span>` : `<span style="opacity:${o.dimRest ?? 1}">${a}</span>`; }
    return `<div style="opacity:${(.18 + .82 * k) * (o.split ? 1 : on)};transform:scale(${1 + .03 * (i === cur && !o.all ? 1 : 0)});font-size:${i === 2 ? 1.12 : 1.0}em;margin:.1em 0">${txt}</div>`; }).join('');
  const tl = o.noTl ? '' : `<div style="margin-top:.9em;font-family:'Bitstream Charter',Charter,Georgia,serif;font-style:italic;font-size:.4em;letter-spacing:.02em;color:#f6f0e2;direction:ltr;text-transform:none;line-height:1.5">${TRANSLIT.map((s, i) => `<div style="opacity:${o.all ? .9 : .25 + .75 * (i === cur ? 1 : .2) * lit[i]}">${s}</div>`).join('')}</div>`;
  const head = o.head === false ? '' : `<div style="font-family:Inter,Arial;font-weight:800;font-size:.34em;letter-spacing:.32em;color:#f2c66a;direction:ltr;margin-bottom:1.1em">SURAH AL-QASAS · AYAT 24</div>`;
  return `<div style="position:absolute;top:${o.top ?? 17}%;left:5%;right:5%;text-transform:none;letter-spacing:0;font-family:'Amiri Quran',Amiri,serif;font-weight:400;direction:rtl;color:#f6dc96;line-height:1.85;
    text-shadow:0 0 calc(var(--u)*22px) rgba(255,200,90,.5),0 4px 18px rgba(0,0,0,.85);opacity:${o.op ?? 1}">${head}<div style="font-size:1.02em">${lines}</div>${tl}</div>`; }
/** two numbered chips under each other */
const chips2 = (a, b, ka, kb, y = 20) => chip(a, ka, y, '#f2c66a') + chip(b, kb, y + 6.2, '#f2c66a');
/** a mushaf open on the rehal: the right page holds Surah Al-Qasas 24, the left page an illumination */
function pageTex(right) { return canvasTex(512, 720, (g, w, h) => { g.fillStyle = '#f6eed8'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(right ? 0 : w, 0, right ? 60 : w - 60, 0); gr.addColorStop(0, 'rgba(120,90,50,.35)'); gr.addColorStop(1, 'rgba(120,90,50,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#b8862a'; g.lineWidth = 8; g.strokeRect(34, 34, w - 68, h - 68); g.lineWidth = 2; g.strokeRect(48, 48, w - 96, h - 96);
  if (right) { g.fillStyle = '#1f5a3a'; g.fillRect(70, 80, w - 140, 74); g.strokeStyle = '#d8b04a'; g.lineWidth = 4; g.strokeRect(74, 84, w - 148, 66); g.fillStyle = '#f2d890'; g.font = "44px 'Amiri Quran', Amiri"; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText('سُورَةُ القَصَص', w / 2, 134);
    g.fillStyle = '#1a1a1a'; g.font = "33px 'Amiri Quran', Amiri"; AYAH.forEach((a, i) => g.fillText(a, w / 2, 270 + i * 96));
    g.fillStyle = 'rgba(216,176,74,.25)'; g.fillRect(64, 205, w - 128, 290); g.strokeStyle = '#b8862a'; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, 560, 26, 0, 2 * PI); g.stroke(); g.fillStyle = '#6a4a1a'; g.font = '30px Amiri'; g.fillText('٢٤', w / 2, 570); }
  else { g.save(); g.translate(w / 2, h / 2); for (let r = 0; r < 12; r++) { g.rotate(PI / 6); g.strokeStyle = '#b8862a'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -90, 34, 90, 0, 0, 2 * PI); g.stroke(); g.fillStyle = r % 2 ? 'rgba(31,90,58,.55)' : 'rgba(216,176,74,.45)'; g.beginPath(); g.ellipse(0, -150, 14, 30, 0, 0, 2 * PI); g.fill(); }
    g.fillStyle = '#d8b04a'; g.beginPath(); g.arc(0, 0, 40, 0, 2 * PI); g.fill(); g.restore(); } }); }
function mushaf() { const g = new T.Group(), w = 0x6a3e20, wm = softMat(w, { roughness: .5 });
  for (const s of [-1, 1]) { const a = new T.Mesh(new T.BoxGeometry(.42, .022, .3), wm); a.position.set(0, .12, s * .075); a.rotation.x = s * .72; a.castShadow = a.receiveShadow = true; g.add(a); }
  const bk = new T.Group(); bk.position.set(0, .29, 0); bk.rotation.x = .62; g.add(bk); bk.add(sbox(.46, .012, .32, 0x1f5a3a, 0, -.004, 0, { roughness: .6 }));
  for (const s of [-1, 1]) { const pg = new T.Group(); pg.position.set(s * .002, .004, 0); bk.add(pg); const geo = new T.CylinderGeometry(.6, .6, .3, 48, 1, true, s > 0 ? -PI / 2 : PI / 2 - .37, .37);
    const m = new T.Mesh(new T.PlaneGeometry(.21, .3, 12, 1), new T.MeshStandardMaterial({ map: pageTex(s > 0), roughness: .85, side: T.DoubleSide }));
    const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + .105, u = x / .21; p.setZ(i, Math.sin(u * PI) * .012 + u * .006); } m.geometry.computeVertexNormals();
    m.rotation.x = -PI / 2; m.position.set(s * .108, .006, 0); if (s > 0) m.rotation.z = 0; if (s < 0) { m.geometry.scale(-1, 1, 1); } m.receiveShadow = true; pg.add(m); bk.add(sbox(.006, .02, .3, 0xf0e6cc, s * .21, .002, 0)); }
  return g; }

// =============================== shots: Doa Nabi Musa, Jumaat pertama 2027 ===============================
// The prophet is never shown. His part is told by footprints, the empty shade of the acacia, the well of Madyan, the flock and a lit house.
const C = (o = {}) => Object.assign({ fstop: 1.6, bokehBoost: 2.5, bloom: .35, streak: .2 }, o);
const [TX, TZ] = FL.table;

// 0. HOOK "Gaji Disember dah habis." New Year's night: fireworks over the city, Amir at the table, the empty wallet, the payslip
S(st => ({ caption: 'Gaji Disember dah habis…', cine: C({ fstop: 2.2 }), setup() {
  const scene = flatNY('night'), cam = K.camera(44), p = amir(); scene.add(p); p.mode('sit'); at(p, TX, TZ + .68, PI, -.1);
  const bnc = new T.PointLight(0xffd0a0, 1.6, 1.8, 1.5); bnc.position.set(TX - .1, 1.0, TZ + .1); scene.add(bnc);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(p); p.mode('sit'); p.position.y = p.baseY = -.1; life(p, T0, { look: .01 }); blink(p, T0, 3.2);
    p.parts.head.rotation.x = .42 + Math.sin(T0 * .6) * .015; p.parts.torso && (p.parts.torso.rotation.x = .1); P.brows(p, -.55);
    reach(p, 'armL', V3(TX + .24, .8, TZ + .28)); reach(p, 'armR', V3(TX - .17, .8, TZ + .24));
    setT(hookT('GAJI DISEMBER DAH HABIS?', 'SPECIAL JUMAAT', 8), Math.min(1, t / .15));
    K.dolly(cam, k, [TX - .42, 1.6, TZ - 1.55], [TX - .34, 1.56, TZ - 1.32], [TX, 1.1, TZ + .55]); cam.userData.focusPt = V3(TX, 1.15, TZ + .66); camAlive(cam, T0, .6); } };
} }));
// 1. "Bil tahun baru dah menunggu." over his shoulder: the bills fanned on the table, fireworks soft beyond the window
S(st => ({ caption: 'Bil tahun baru dah menunggu.', cine: C({ fstop: 2.8, maxBlur: 22, bokehBoost: 3.5 }), setup() {
  const scene = flatNY('night'), cam = K.camera(40), b = scene.bills;
  return { scene, camera: cam, update(t, k) { const T0 = st + t;
    b.papers.forEach((m, i) => { const u = smooth((T0 - 1.9 - i * .32) / .45); m.position.y = .001 + i * .0012 + (1 - u) * .05; m.material.opacity = 1; m.visible = u > 0.01; m.rotation.z = (i - 2) * .22 + .1 + (1 - u) * .5; });
    K.dolly(cam, k, [TX + .32, 1.32, TZ + .78], [TX + .22, 1.2, TZ + .62], [TX - .03, .76, TZ - .12]); camAlive(cam, T0, .4); } };
} }));
// 2. "Azam banyak, tapi poket kosong." the AZAM 2027 note on the fridge, then a pan down to the open, empty wallet
S(st => ({ caption: 'Azam banyak…', cine: C({ fstop: 2.6, maxBlur: 20 }), setup() {
  const scene = flatNY('night'), cam = K.camera(38);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Azam banyak…'], [5.82, 'Azam banyak…<br>tapi poket kosong.']]);
    const u = smooth((T0 - 5.55) / 1.1), look = V3(2.32, 1.42, .95).lerp(V3(TX - .08, .77, TZ + .18), u);
    cam.position.set(lerp(1.35, 1.05, k), lerp(1.45, 1.38, k), lerp(.45, .62, k)); cam.lookAt(look); camAlive(cam, T0, .4); } };
} }));
// 3. "Dan hari ni, Jumaat pertama 2027." morning: the December page flips up; JANUARI 2027, Friday the 1st circled
S(st => ({ caption: 'Dan hari ni…', cine: C({ fstop: 2.4 }), setup() {
  const scene = flatNY('asar'), cam = K.camera(34), hinge = calFlip(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dan hari ni…'], [9.42, 'Jumaat pertama 2027.']]);
    hinge.rotation.x = -2.7 * ease(clamp((T0 - 8.75) / .7));
    setT(chip('JUMAAT PERTAMA 2027', smooth((T0 - 9.6) / .4), 15, '#f2c66a'), 1);
    K.dolly(cam, k, [1.55, 1.62, -1.5], [1.78, 1.62, -1.78], [2.2, 1.6, -2.99]); camAlive(cam, T0, .3); } };
} }));
// 4. "Ada satu saat, doa tak ditolak." the masjid in the Asar light
S(st => ({ caption: 'Ada satu saat…', cine: C({ fstop: 1.2 }), setup() {
  const scene = masjid('asar'), cam = K.camera(50);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Ada satu saat…'], [13.3, 'Ada satu saat…<br>doa tak ditolak.']]);
    setT(chip('SATU SAAT, DOA TAK DITOLAK', smooth((T0 - 13.4) / .4), 15, '#f2c66a'), 1);
    K.dolly(cam, k, [2, 1.4, 12], [1.4, 3.0, 6.5], [0, 9, -26]); } };
} }));
// 5. "Jadi, doa apa yang patut kau baca?" Amir on the sejadah, wondering
S(st => ({ caption: 'Jadi… doa apa yang patut kau baca?', cine: C({ fstop: 2.0 }), setup() {
  const scene = flatNY('asar'), cam = K.camera(52), p = amirOnMat(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; silaA(p, T0, 0); p.parts.head.rotation.x = -.08 + .04 * Math.sin(T0 * .5); p.parts.head.rotation.y = .1 * Math.sin(T0 * .35); blink(p, T0, 3.4); P.brows(p, .25);
    K.dolly(cam, k, [-1.45, 1.3, -2.85], [-1.3, 1.25, -2.75], [0, .78, -1.1]); camAlive(cam, T0, .5); } };
} }));
// 6. "Doa Nabi Musa. Surah Al-Qasas ayat 24." the mushaf open on the rehal at Al-Qasas 24
S(st => ({ caption: 'Doa Nabi Musa…', cine: C({ fstop: 2.6 }), setup() {
  const scene = flatNY('asar'), cam = K.camera(34), ms = mushaf(); ms.position.set(0, .012, -1.75); ms.scale.setScalar(1.25); scene.add(ms);
  const key = new T.PointLight(0xffe0b0, 2.2, 2.5, 1.5); key.position.set(-.3, 1.0, -2.3); scene.add(key);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Doa Nabi Musa…'], [19.18, 'Doa Nabi Musa…<br>Surah Al-Qasas, ayat 24.']]); setT(chip('SURAH AL-QASAS · AYAT 24', smooth((T0 - 19.3) / .4), 16, '#f2c66a'), 1);
    K.dolly(cam, k, [.16, 1.2, -.75], [.12, 1.1, -.92], [.07, .36, -1.8]); } };
} }));
// 7. "Masa tu, dia lari dari Mesir." night: one line of footprints in the sand, leading away from the far pyramids
S(st => ({ caption: 'Masa tu… dia lari dari Mesir.', cine: C({ fstop: 2.0, maxBlur: 20 }), setup() {
  const scene = egyptNight(), cam = K.camera(46);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; K.dolly(cam, k, [.9, .45, 7.5], [.6, .6, 5.2], [-.4, .2, -14]); cam.userData.focusPt = V3(0, 0, 1.5 - 2.3 * k); camAlive(cam, T0, .4); } };
} }));
// 8. "Dalam ketakutan, seorang diri. Tak ada apa-apa." noon heat: the footprints end in the empty shade of a lone acacia
S(st => ({ caption: 'Dalam ketakutan…', cine: C({ fstop: 1.6 }), setup() {
  const scene = madyan('noon'), cam = K.camera(42), [X, Z] = MD.tree;
  footprints(scene, [[X + 9, Z + 9], [X + 5, Z + 5.5], [X + 2.2, Z + 2.6], [X + .5, Z + .9]], .42, .7);
  scene.sheep.forEach(s => s.visible = false);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dalam ketakutan…'], [26.14, 'Dalam ketakutan… seorang diri.'], [27.48, 'Tak ada apa-apa.']]);
    K.dolly(cam, k, [X + 10, 1.3, Z + 11], [X + 8, 1.2, Z + 9], [X - .2, 1.6, Z]); camAlive(cam, T0, .5); } };
} }));
// 9. "Tapi doa ni langsung tak sebut perkataan minta." the well of Madyan: the flock drinking at the troughs, low among them
S(st => ({ caption: 'Tapi doa ni…', cine: C({ fstop: 2.4, maxBlur: 22, bokehBoost: 2 }), setup() {
  const scene = madyan('noon'), cam = K.camera(40), [X, Z] = MD.well;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Tapi doa ni…'], [30.3, 'Tapi doa ni… langsung tak sebut<br>perkataan "minta".']]);
    setT(chip('TAK SEBUT "MINTA"', smooth((T0 - 32.6) / .35), 16, '#f2c66a'), 1);
    K.dolly(cam, k, [X + 5.4, .8, Z + 5.2], [X + 4.4, .85, Z + 4.4], [X + .3, .7, Z + .2]); cam.userData.focusPt = V3(X + 1.6, .6, Z + .8); camAlive(cam, T0, .4); } };
} }));
// 10. "Ini doanya. Dengar betul-betul dan ikut baca dalam hati." night over Madyan: the acacia under the crescent and the stars
S(st => ({ caption: 'Ini doanya.', cine: C({ fstop: 1.2, bloom: .5 }), setup() {
  const scene = madyan('night'), cam = K.camera(46), [X, Z] = MD.tree;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Ini doanya.'], [35.16, 'Dengar betul-betul…<br>dan ikut baca dalam hati.']]);
    setT(`<div style="position:absolute;top:20%;left:0;right:0;opacity:${smooth((T0 - 33.9) / .5)}"><div style="font-size:1.05em;letter-spacing:.12em;color:#ffd77a;text-shadow:0 0 calc(var(--u)*24px) rgba(255,200,90,.6)">INI DOANYA</div><div style="font-size:.4em;letter-spacing:.24em;color:#f6f0e2;margin-top:.7em;opacity:${smooth((T0 - 35.3) / .5)}">DENGAR · IKUT BACA DALAM HATI</div></div>`, 1);
    K.dolly(cam, k, [X + 11, 1.2, Z + 15], [X + 9.5, 1.6, Z + 12.5], [X - 2, 3.4, Z - 20]); } };
} }));
// 11. THE DOA: the ayah lights up line by line over the night sky; music near silence
S(st => ({ caption: '', cine: C({ fstop: 1.0, bloom: .5 }), setup() {
  const scene = madyan('night'), cam = K.camera(46), [X, Z] = MD.tree;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setT(ayahCard(T0, { top: 17 }), smooth(t / .4)); K.dolly(cam, k, [X + 9, 1.5, Z + 13], [X + 7.4, 2.0, Z + 11.6], [X - 4, 4.8, Z - 22]); } };
} }));
// 12. "Maksudnya… Ya Tuhanku," Amir raises his hands in the Asar light
S(st => ({ caption: 'Maksudnya…', cine: C({ fstop: 1.8 }), setup() {
  const scene = flatNY('asar'), cam = K.camera(54), p = amirOnMat(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Maksudnya…'], [48.34, '"Ya Tuhanku,']]); doaA(p, T0, smooth((T0 - 47.7) / 1.1), .1);
    K.dolly(cam, k, [1.6, 1.3, -2.85], [1.45, 1.25, -2.75], [0, .8, -1.1]); camAlive(cam, T0, .5); } };
} }));
// 13. "sesungguhnya aku sangat berhajat" close: eyes closed, head bowed
S(st => ({ caption: 'sesungguhnya aku sangat berhajat…', cine: C({ fstop: 2.6 }), setup() {
  const scene = flatNY('asar'), cam = K.camera(40), p = amirOnMat(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; doaA(p, T0, 1, .2 + .05 * smooth((T0 - 50.2) / .8)); K.dolly(cam, k, [.75, 1.12, -2.65], [.65, 1.1, -2.5], [0, .92, -1.15]); } };
} }));
// 14. "kepada apa saja kebaikan yang Engkau turunkan kepadaku." from behind: his raised hands against the window light
S(st => ({ caption: 'kepada apa saja kebaikan<br>yang Engkau turunkan kepadaku."', cine: C({ fstop: 1.6, bloom: .5, streak: .35 }), setup() {
  const scene = flatNY('asar'), cam = K.camera(44), p = amirOnMat(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; doaA(p, T0, 1, .12); scene.sun.intensity = 3.0 + 1.2 * smooth((T0 - 52.5) / 2.5);
    K.dolly(cam, k, [.3, 1.25, 1.6], [.2, 1.2, .95], [0, 1.1, -3.2]); cam.userData.focusPt = V3(0, 1.0, -1.15); } };
} }));
// 15. "Perasan tak? Dia tak sebut duit langsung." the ayah again: خَيْرٍ (kebaikan) glows; not "money"
S(st => ({ caption: 'Perasan tak?', cine: C({ fstop: 1.0, bloom: .5 }), setup() {
  const scene = madyan('night'), cam = K.camera(46), [X, Z] = MD.tree;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Perasan tak?'], [56.82, 'Dia tak sebut duit langsung…']]);
    const a = smooth((T0 - 57.0) / .4);
    setT(ayahCard(T0, { all: true, split: true, glowWord: 'خَيْرٍ', dimRest: 1 - .6 * a, noTl: true, top: 14, head: false }) + chip('خَيْرٍ = KEBAIKAN, BUKAN "DUIT"', a, 47, '#f2c66a'), smooth(t / .3));
    K.dolly(cam, k, [X + 8.4, 1.3, Z + 13.6], [X + 8.0, 1.55, Z + 12.6], [X - 4, 4.4, Z - 22]); } };
} }));
// 16. "Dia cuma mengaku, aku perlukan Engkau." close: his open hands, head bowed low; faqir glows on the card
S(st => ({ caption: 'Dia cuma mengaku…', cine: C({ fstop: 2.4 }), setup() {
  const scene = flatNY('asar'), cam = K.camera(42), p = amirOnMat(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dia cuma mengaku…'], [60.8, 'Dia cuma mengaku…<br>aku perlukan Engkau.']]); doaA(p, T0, 1, .2 + .12 * smooth((T0 - 60.6) / 1.2));
    setT(chip('فَقِيرٌ = AKU PERLUKAN ENGKAU', smooth((T0 - 61.1) / .4), 15, '#f2c66a'), 1);
    K.dolly(cam, k, [-1.15, 1.18, -2.75], [-1.0, 1.15, -2.6], [0, .9, -1.15]); camAlive(cam, T0, .4); } };
} }));
// 17. "Lepas doa tu, Allah terus bagi dia perlindungan." dusk in Madyan: a house at the oasis edge, its doorway lit
S(st => ({ caption: 'Lepas doa tu…', cine: C({ fstop: 1.6, bloom: .5, streak: .3 }), setup() {
  const scene = madyan('dusk'), cam = K.camera(44), [HX, HZ] = MD.house;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Lepas doa tu…'], [64.64, 'Allah terus bagi dia… perlindungan,']]);
    setT(chip('① PERLINDUNGAN', smooth((T0 - 65.8) / .35), 15, '#f2c66a'), 1);
    K.dolly(cam, k, [HX + 4.5, 1.3, HZ + 9.5], [HX + 3.2, 1.45, HZ + 7.4], [HX - .3, 1.2, HZ + .8]); camAlive(cam, T0, .4); } };
} }));
// 18. "Kerja dan isteri." the flock in the pen (work), then the mat by the door with two cups and two pairs of sandals (a family)
S(st => ({ caption: 'kerja… dan isteri.', cine: C({ fstop: 2.6, maxBlur: 20, bloom: .5 }), setup() {
  const scene = madyan('dusk'), cam = K.camera(42), h = scene.house; h.updateMatrixWorld(true);
  const pen = h.localToWorld(V3(-4.3, .5, .6)), door = h.localToWorld(V3(-.6, .2, 2.2));
  return { scene, camera: cam, update(t, k) { const T0 = st + t, u = smooth((T0 - 67.5) / 1.0), L = pen.clone().lerp(door, u);
    setT(chip('① PERLINDUNGAN', 1, 15, '#f2c66a') + chip('② KERJA', smooth((T0 - 66.9) / .3), 21.2, '#f2c66a') + chip('③ ISTERI', smooth((T0 - 68.0) / .3), 27.4, '#f2c66a'), 1);
    cam.position.copy(L).add(V3(1.6 + .3 * k, 1.0, 3.4 - .3 * k)); cam.lookAt(L); camAlive(cam, T0, .3); } };
} }));
// 19. "Bila saat mustajab? Ramai ulama kata, hujung waktu Asar sebelum Maghrib." the masjid at sunset
S(st => ({ caption: 'Bila saat mustajab?', cine: C({ fstop: 1.2, streak: .3 }), setup() {
  const scene = masjid('sunset'), cam = K.camera(50);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Bila saat mustajab?'], [70.92, 'Ramai ulama kata…'], [71.88, 'Ramai ulama kata…<br>hujung waktu Asar, sebelum Maghrib.']]);
    setT(chip('HUJUNG WAKTU ASAR', smooth((T0 - 72.0) / .4), 15, '#f2c66a') + chip('SEBELUM MAGHRIB', smooth((T0 - 73.3) / .4), 21.2, '#f2c66a'), 1);
    K.dolly(cam, k, [-2, 1.5, 11], [-1.2, 3, 6], [0, 8, -26]); } };
} }));
// 20. "Petang ni istighfar, kemudian baca doa ni." sunset in the flat: the tasbih, then the mushaf
S(st => ({ caption: 'Petang ni… istighfar,', cine: C({ fstop: 2.0 }), setup() {
  const scene = flatNY('sunset'), cam = K.camera(52), p = amirOnMat(scene), tb = scene.tasbih, ms = mushaf(); ms.position.set(0, .012, -2.0); ms.scale.setScalar(1.25); scene.add(ms);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Petang ni… istighfar,'], [77.62, 'kemudian baca doa ni.']]); const rd = smooth((T0 - 77.4) / .8);
    silaA(p, T0, 0); p.parts.head.rotation.x = .3 + .25 * rd; p.parts.eyes.forEach(e => e.scale.y = rd > .5 ? .5 : .25);
    if (rd < .5) { holdObj(p, 'armR', LW(p, .14, .98, .3), tb); tb.rotation.set(-1.2, p.rotation.y, 0); } else { tb.position.set(.42, .02, -1.25); tb.rotation.set(0, .6, 0); }
    K.dolly(cam, k, [1.6, 1.25, -2.85], [1.45, 1.2, -2.75], [0, .68, -1.3]); camAlive(cam, T0, .5); } };
} }));
// 21. "Tulis Amin dan kongsi dengan kawan yang tengah susah." the masjid at sunset, rising; AMIN
S(st => ({ caption: 'Tulis "Amin"…', cine: C({ fstop: 1.0, streak: .3 }), setup() {
  const scene = masjid('sunset'), cam = K.camera(50);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Tulis "Amin"…'], [80.54, 'Tulis "Amin"… dan kongsi dengan kawan<br>yang tengah susah.'], [83.6, '']]);
    setT(`<div style="position:absolute;top:16%;left:0;right:0;opacity:${smooth((T0 - 80.0) / .6)}"><div style="font-size:1.5em;letter-spacing:.14em;color:#ffd77a;text-shadow:0 0 calc(var(--u)*30px) rgba(255,190,90,.7)">AMIN</div><div style="font-size:.42em;letter-spacing:.3em;color:#f6f0e2;margin-top:.5em">YA RABBAL 'ALAMIN</div></div>`, 1);
    K.dolly(cam, k, [2.5, 1.4, 12], [1.2, 7, 4], [0, 10, -26]); } };
} }));
