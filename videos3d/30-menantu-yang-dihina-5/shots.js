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
const B = [0, 2.5, 6.1, 8.0, 10.35, 14.45, 17.9, 22.55, 26.1, 28.5, 33.3, 35.2, 40.2, 43.3, 46.3, 48.9, 54.1, 59.3, 62.4, 66.0, 67.7, 72.55, 76.0, 77.75, 81.5, 83.3, 87.35, 90.45, 95.05, 100.4, 102.6, 106.75, 108.3, 113.0, 114.85, 118.05, 122.8, 128.55, 135.15, 139.75, 144.1, 150.05, 152.25, 155.35, 158.6, 163.5, 167.75, 169.9, 174.0, 177.3, 179.2, 184.0, 187.4, 194.4];
let n = 0;
const S = f => { const i = n++, st = B[i], d = f(st), su = d.setup;
  d.setup = (...x) => { const L = su(...x), u = L.update; L.update = (t, k) => { document.getElementById('c').style.filter = d.filter || ''; setT('', 0); u && u(t, k); L.scene && L.scene.life && L.scene.life(st + t); if (typeof camSafe === 'function' && L.camera && L.scene && !d.noSafe) camSafe(L.scene, L.camera); if (window.DBG && L.scene && L.camera) dbgShot(i, L.scene, L.camera); }; return L; };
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
  const ring = new T.Group(); ring.position.set(0, -.70, .05); ring.rotation.x = PI / 2; q.armL.add(ring); ring.add(K.mesh(new T.TorusGeometry(.022, .006, 8, 24), K.mat(0xe0c070, { metalness: .9, roughness: .2 })));
  const gem = K.mesh(new T.OctahedronGeometry(.014, 0), new T.MeshStandardMaterial({ color: 0xffffff, metalness: .3, roughness: 0, emissive: 0xbfd8ff, emissiveIntensity: .6 }), 0, .025, 0); ring.add(gem);
  { const hm = q.armL.children.find(m => m.geometry && m.geometry.type === 'SphereGeometry' && m.geometry.parameters.radius > .08); const fg = K.mesh(new T.CylinderGeometry(.016, .017, .075, 16), hm ? hm.material : K.mat(0xe8c8a8), 0, 0, -.012); fg.rotation.x = PI / 2; ring.add(fg); }   // ring finger the band sits on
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
  const lg2 = K.mesh(new T.TorusGeometry(.22, .05, 12, 40), K.mat(0xc8a040, { metalness: .8, roughness: .3 }), -5.88, 3.3, -.5); lg2.rotation.y = PI / 2; scene.add(lg2); const lgp = K.mesh(new T.CylinderGeometry(.3, .3, .02, 48), K.mat(0x1c2a44, { roughness: .5 }), -5.89, 3.3, -.5); lgp.rotation.z = PI / 2; scene.add(lgp); lg2.position.x = -5.86;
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
  const lg2 = K.mesh(new T.TorusGeometry(.22, .05, 12, 40), K.mat(0xc8a040, { metalness: .8, roughness: .3 }), -5.88, 3.3, -.5); lg2.rotation.y = PI / 2; scene.add(lg2); const lgp = K.mesh(new T.CylinderGeometry(.3, .3, .02, 48), K.mat(0x1c2a44, { roughness: .5 }), -5.89, 3.3, -.5); lgp.rotation.z = PI / 2; scene.add(lgp); lg2.position.x = -5.86;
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

// ================= Episod 3: the board meeting. The board room (long table, seven directors, a big screen at the far end),
// Tan Sri (the chairman, Haziq's father), the directors, Aina's free hair rebuilt so it hangs from the head (nothing floats). =================

// ---------- hair helpers ----------
/** a smooth loft along a path: each ring is an ellipse (rx across, rz deep), so the piece has no edges at all.
 *  path(v) -> V3 centre, rx(v), rz(v), v 0..1; both ends close to a point (round). */
function loft(path, rx, rz, mat, nu = 48, nv = 40) {
  const pos = [], idx = [];
  for (let j = 0; j <= nv; j++) { const v = j / nv, c = path(v), a = rx(v), b = rz(v);
    for (let i = 0; i <= nu; i++) { const t = i / nu * 2 * PI; pos.push(c.x + Math.cos(t) * a, c.y, c.z + Math.sin(t) * b); } }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}
const endR = v => Math.sqrt(Math.max(0, Math.sin(PI * Math.min(1, v * 1.0001))));   // 0 at both ends, round

/** AINA: free hair rebuilt. A centre-parted cap over the skull, one long soft fall down the back (behind the jacket line),
 *  two front locks that frame the face and rest on the shoulders. Everything is a child of the head: it moves with it. */
function hairAina(p) {
  const h = p.parts.head, HC = p.HC || 0x2b1a12;
  ghost(h.children[1]); ghost(h.children[2]);
  h.children.slice(3).forEach(o => { if (o.isMesh && o.material && o.material.color && [HC, 0x3a2418].includes(o.material.color.getHex()) && o.geometry.type === 'SphereGeometry') ghost(o); });
  p.children.filter(o => o.isMesh && o.material && o.material.color && [HC, 0x3a2418].includes(o.material.color.getHex())).forEach(ghost);
  const HM = K.mat(HC, { roughness: .42, metalness: .1 });
  const line = phi => { const c = Math.cos(phi); return deg(112 + (58 - 112) * Math.pow(Math.max(0, c), 1.3) + (150 - 112) * Math.pow(Math.max(0, -c), 1.2)); };
  const thick = (phi, v) => { const part = -.007 * gs(angD(phi, 0) / .06) * sstep(.9, .6, v) * sstep(.05, .2, v);
    const vol = .02 + .016 * Math.pow(1 - v, .6) + .01 * Math.pow(Math.abs(Math.sin(phi)), 2) * v;
    return Math.max(.004, vol + part); };
  p.hair = hairCap(h, HM, line, thick);
  // the long fall: from inside the back of the cap down past the shoulder blades, held off the jacket
  const fall = loft(v => V3(0, lerp(.2, -.5, v), lerp(-.17, -.225, sstep(0, .45, v)) - .02 * sstep(.6, 1, v)),
    v => (.2 + .03 * sstep(.2, .7, v)) * Math.min(1, endR(v) * 1.4 + .25 * (v < .5 ? 1 : 0)), v => .07 * endR(v) + .004, HM);
  h.add(fall); p.hairFall = fall;
  // two front locks: from the temples, over the ears, ending on the shoulders
  for (const sx of [-1, 1]) {
    const lock = loft(v => V3(sx * lerp(.205, .215, v), lerp(.2, -.015, v), lerp(.04, -.04, v)), v => .035 * endR(v) + .002, v => .05 * endR(v) + .002, HM, 32, 24);
    h.add(lock);
  }
  return p;
}

// ---------- the cast ----------
/** a man in a dark suit: shirt, lapels, tie, a hair cap that hugs the head; optional glasses, moustache, grey */
function suitMan(o) {
  const p = boy({ skin: o.skin, hair: o.hair, top: o.suit, bottom: o.suit, shoes: 0x0e0e10, glasses: !!o.glasses, s: o.s || [1, 1, 1] });
  stripHair(p, o.hair);
  const [f, s, b] = o.line || [58, 84, 134];
  const line = phi => hl3(f, s, b)(phi) + deg(o.recede || 0) * gs(angD(Math.abs(phi), .55) / .3);
  const thick = (phi, v) => Math.max(.004, (o.top || .014) + .012 * Math.pow(1 - v, .8) + (o.quiff || 0) * gs(angD(phi, 0) / .8) * gs((v - .6) / .2) - .006 * Math.pow(Math.abs(Math.sin(phi)), 3) * v);
  p.hair = hairCap(p.parts.head, K.mat(o.hair, { roughness: o.gloss ? .3 : .62, metalness: o.gloss ? .15 : .04 }), line, thick);
  const lap = new T.Color(o.suit).multiplyScalar(.82).getHex();
  p.add(box(.16, .27, .008, o.shirt || 0xf4f4f2, 0, 1.295, .152));
  for (const sx of [-1, 1]) { const l = addC(p, box(.06, .34, .014, lap, sx * .085, 1.255, .158)); l.rotation.z = sx * .32; }
  p.add(box(.05, .045, .014, new T.Color(o.tie).multiplyScalar(.85).getHex(), 0, 1.405, .16)); addC(p, box(.048, .24, .01, o.tie, 0, 1.27, .16));
  if (o.pocket) p.add(box(.07, .03, .008, o.pocket, -.15, 1.3, .156));
  for (let i = 0; i < 2; i++) p.add(cyl(.012, .012, .006, 0x0e121e, 0, .98 + i * .1, .155, 14)).children.slice(-1)[0].rotation.x = PI / 2;
  if (o.moustache) { const m = K.mesh(new T.CapsuleGeometry(.013, .085, 8, 20).rotateZ(PI / 2), K.mat(o.moustache, { roughness: .7 }), 0, .186, .228); m.scale.set(1, 1, .55); m.rotation.x = -.12; p.parts.head.add(m); p.parts.stache = m; }
  softFace(p); shoulderLine(p); softCuffs(p);
  return p;
}
/** TAN SRI HASHIM: the chairman. Haziq's father: the same warm skin, silver swept-back hair with a high forehead,
 *  a silver moustache, gold-rim glasses, a charcoal three-piece look with a gold tie. Older, heavier, never smiles. */
function tansri() {
  const p = suitMan({ skin: 0xa8714e, hair: 0xb4b2ac, suit: 0x26272b, tie: 0xb08a2e, pocket: 0xd8c27a, line: [70, 88, 132], recede: 14, top: .012, gloss: 1, moustache: 0xc4c2bc, s: [1.06, 1.0, 1.06] });
  // gold-rim glasses (thin, sitting on the face)
  const gm = K.mat(0xc8a24a, { metalness: .9, roughness: .25 }), hd = p.parts.head;
  for (const sx of [-1, 1]) { const r = K.mesh(new T.TorusGeometry(.046, .0042, 10, 40), gm, sx * .085, .262, .232); r.scale.y = .78; hd.add(r);
    // temple: leaves the outer rim, hugs the side of the head 7 mm off the skin, rides over the ear and tucks behind it
    const surf = (y, z, off) => { const rr = Math.sqrt(Math.max(0, .0576 - ((y - .24) / 1.12) ** 2)) + off; return Math.sqrt(Math.max(0, rr * rr - z * z)); };
    const pts = [[.262, .232], [.263, .214], [.266, .17], [.27, .12], [.276, .07], [.283, .025], [.285, -.004], [.279, -.03], [.262, -.05], [.248, -.058]]
      .map(([y, z]) => V3(sx * Math.max(.1325, surf(y, z, .0075)), y, z));
    pts[0].x = sx * .1315;
    hd.add(K.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, .0034, 8, false), gm)); }
  const br = K.mesh(new T.TorusGeometry(.03, .0035, 8, 24, PI), gm, 0, .258, .233); hd.add(br);   // arched bridge, rim to rim
  // brows: silver, heavier
  for (const b of [p.parts.browL, p.parts.browR]) if (b) { b.material = new T.MeshBasicMaterial({ color: 0x6e6c66 }); b.scale.set(1.08, 1.25, 1); }
  // waistcoat line under the jacket
  p.add(box(.12, .1, .006, 0x34353a, 0, 1.12, .154));
  p.name = 'Tan Sri'; return p;
}
/** a director in a baju kurung / jacket with a soft tudung (same rolled-hem drape as Rina's, other colours) */
function ladyDirector(drape, jacket, skirt, skin) {
  const p = browsOn(mak());
  recolor(p, { 0x6a4fb0: drape, 0x4e3590: new T.Color(drape).multiplyScalar(.82).getHex(), 0xe07aa8: jacket, 0xc2578a: new T.Color(jacket).multiplyScalar(.8).getHex(), 0xd9a27a: skin });
  const old = []; p.traverse(o => { if (o.isMesh && o.geometry && (o.geometry.type === 'LatheGeometry' || (o.geometry.type === 'CylinderGeometry' && o.parent === p && o.position.y < .5))) old.push(o); }); old.forEach(o => o.parent.remove(o));
  const TM = K.mat(drape, { roughness: .85, side: T.DoubleSide });
  const outer = [[.14, .02], [.21, -.01], [.29, -.035], [.37, -.075], [.425, -.14], [.45, -.21], [.46, -.265]];
  const hem = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * PI; hem.push([.448 + .012 * Math.cos(a), -.268 - .012 * Math.sin(a)]); }
  const inner = [[.436, -.25], [.43, -.2], [.405, -.13], [.35, -.07], [.27, -.03], [.19, 0], [.13, .02]];
  const drapeM = K.mesh(new T.LatheGeometry([...outer, ...hem.slice(1), ...inner].map(([r, y]) => new T.Vector2(r, y)), 96), TM, 0, 1.5, -.005); drapeM.scale.set(1.12, 1, .84); drapeM.castShadow = false; p.add(drapeM);
  const SM = K.mat(skirt, { roughness: .8 });
  const sk = K.mesh(new T.CylinderGeometry(.238, .335, .9, 72, 1, true), new T.MeshStandardMaterial({ color: skirt, roughness: .8, side: T.DoubleSide }), 0, .45, 0); sk.scale.z = .62; p.add(sk);
  const hr = K.mesh(new T.TorusGeometry(.335, .011, 12, 96), SM, 0, .011, 0); hr.rotation.x = PI / 2; hr.scale.set(1, .62, 1); p.add(hr);
  softFace(p, 0x7a3a3a); softCuffs(p);
  return p;
}
/** the seven directors: none of them alike */
function director(i) {
  switch (i) {
    case 0: return suitMan({ skin: 0xc98d64, hair: 0x15110e, suit: 0x1f2a44, tie: 0x2a5a8a, line: [56, 84, 134], quiff: .012 });
    case 1: return suitMan({ skin: 0x9a6440, hair: 0x2a2826, suit: 0x3a3a40, tie: 0x7a1a28, line: [66, 86, 134], recede: 10, glasses: true, moustache: 0x1a1816 });
    case 2: return ladyDirector(0x2f4a5a, 0x22303c, 0x1c2228, 0xd9a27a);
    case 3: return suitMan({ skin: 0xe0ac84, hair: 0x7a7874, suit: 0x2e2a26, tie: 0x5a4a2a, line: [62, 86, 132], top: .01, glasses: true });
    case 4: return suitMan({ skin: 0xb07a52, hair: 0x0c0a08, suit: 0x1a1c22, tie: 0x8a6a2a, line: [52, 82, 134], gloss: 1, quiff: .02 });
    case 5: return ladyDirector(0x6a2a3a, 0x2a2228, 0x1e1a1e, 0xc98d64);
    default: return suitMan({ skin: 0xd9a27a, hair: 0x3a2a1e, suit: 0x44484e, tie: 0x2a3a2a, line: [60, 84, 134], moustache: 0x2a2018, s: [1.05, 1, 1.05] });
  }
}
{ const A0 = aina; aina = () => softCuffs(softFace(hairAina(A0()), 0xb01c34)); }

// ---------- the board room ----------
const TVW = 1280, TVH = 720;
function tvTex(draw) { const c = document.createElement('canvas'); c.width = TVW; c.height = TVH; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  t.draw = T0 => { const g = c.getContext('2d'); g.clearRect(0, 0, TVW, TVH); draw(g, T0); t.needsUpdate = true; }; return t; }
/** the far-end screen while idle: the agenda */
const tvAgenda = (g, T0) => { const gr = g.createLinearGradient(0, 0, TVW, TVH); gr.addColorStop(0, '#16213a'); gr.addColorStop(1, '#0a0f1c'); g.fillStyle = gr; g.fillRect(0, 0, TVW, TVH);
  g.strokeStyle = '#d8b060'; g.lineWidth = 6; g.beginPath(); g.arc(150, 150, 50, 0, 2 * PI); g.stroke();
  g.fillStyle = '#f2f4fa'; g.font = '800 64px Inter, Arial'; g.fillText('TERAJU HOLDINGS', 230, 172); g.fillStyle = '#d8b060'; g.fillRect(100, 240, 1080, 5);
  g.fillStyle = '#f2f4fa'; g.font = '700 50px Inter, Arial'; g.fillText('MESYUARAT LEMBAGA PENGARAH', 100, 340);
  g.font = '500 36px Inter, Arial'; g.fillStyle = 'rgba(242,244,250,.7)'; ['1.  Laporan kewangan', '2.  Tatakelakuan CEO', '3.  Undian'].forEach((s, i) => g.fillText(s, 120, 430 + i * 62));
  g.fillStyle = 'rgba(242,244,250,.5)'; g.font = '600 30px Inter, Arial'; g.fillText('24 DIS · 9:00 PAGI', 100, 660); };
/** the fake clip, full screen: the ballroom, a man in a light-blue shirt, and the line he never said */
function tvFake(g, T0, a, sub) {
  const gr = g.createLinearGradient(0, 0, 0, TVH); gr.addColorStop(0, '#5a3f2a'); gr.addColorStop(1, '#1e130c'); g.fillStyle = gr; g.fillRect(0, 0, TVW, TVH);
  g.fillStyle = 'rgba(255,214,150,.55)'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(60 + i * 106, 60, 12, 0, 2 * PI); g.fill(); }
  g.fillStyle = 'rgba(20,12,8,.8)'; for (const [x, w] of [[60, 260], [960, 260]]) { g.beginPath(); g.ellipse(x + w / 2, TVH - 160, w / 2, 40, 0, 0, 2 * PI); g.fill(); g.fillRect(x + w / 2 - 9, TVH - 160, 18, 160); }
  const cx = TVW / 2, bob = Math.sin(T0 * 3) * 4; g.fillStyle = '#8fb4d2'; g.beginPath(); g.ellipse(cx, TVH + 40 + bob, 190, 300, 0, PI, 2 * PI); g.fill();
  g.fillStyle = '#b98058'; g.beginPath(); g.ellipse(cx, 300 + bob, 118, 136, 0, 0, 2 * PI); g.fill(); g.fillStyle = '#15100c'; g.beginPath(); g.ellipse(cx, 222 + bob, 122, 72, 0, PI, 2 * PI); g.fill();
  const env = K.ENV ? K.ENV[clamp(Math.round(T0 * 30), 0, K.ENV.length - 1)] || 0 : 0, talk = T0 > a && T0 < a + 2.2;
  g.fillStyle = '#1a1210'; g.beginPath(); g.ellipse(cx, 360 + bob, 34, 5 + (talk ? 26 * env : 0), 0, 0, 2 * PI); g.fill();
  g.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 0; y < TVH; y += 6) g.fillRect(0, y, TVW, 2);
  g.fillStyle = '#e8483a'; g.beginPath(); g.arc(60, 112, 13, 0, 2 * PI); g.fill(); g.fillStyle = '#fff'; g.font = '600 34px Inter, Arial'; g.fillText('REUNION_22DIS.MP4   23:41', 86, 124);
  const so = clamp((T0 - sub) / .25); if (so > 0) { g.globalAlpha = so; g.fillStyle = 'rgba(0,0,0,.72)'; g.fillRect(240, 560, 800, 100); g.fillStyle = '#ffd24a'; g.font = '800 54px Inter, Arial'; g.textAlign = 'center'; g.fillText('"Aku bunuh kau, Firdaus."', TVW / 2, 628); g.textAlign = 'left'; g.globalAlpha = 1; }
}
/** the hotel CCTV: the ballroom from a ceiling corner, two men at the table, one leans in and speaks quietly */
function tvCCTV(g, T0, a, sub) {
  g.fillStyle = '#20261f'; g.fillRect(0, 0, TVW, TVH);
  const gr = g.createRadialGradient(640, 420, 80, 640, 420, 760); gr.addColorStop(0, '#5e6a58'); gr.addColorStop(1, '#1c2219'); g.fillStyle = gr; g.fillRect(0, 0, TVW, TVH);
  // floor tiles in perspective, round tables seen from above
  g.strokeStyle = 'rgba(200,220,190,.12)'; g.lineWidth = 2; for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(640 + i * 60, 0); g.lineTo(640 + i * 200, TVH); g.stroke(); }
  for (let j = 0; j < 8; j++) { const y = 40 + j * j * 12; g.beginPath(); g.moveTo(0, y); g.lineTo(TVW, y); g.stroke(); }
  g.fillStyle = 'rgba(230,236,220,.35)'; for (const [x, y, r] of [[230, 210, 80], [1060, 230, 84], [180, 560, 120], [1110, 600, 120]]) { g.beginPath(); g.ellipse(x, y, r, r * .55, 0, 0, 2 * PI); g.fill(); }
  // the two men: Firdaus (dark suit) and Haziq (light shirt) leaning in to his ear
  const lean = .6 + .4 * Math.sin(clamp((T0 - a + .6) / 1) * PI / 2);
  const fx = 700, fy = 420; g.fillStyle = '#1c2236'; g.beginPath(); g.ellipse(fx, fy + 40, 70, 46, 0, 0, 2 * PI); g.fill(); g.fillStyle = '#d2b294'; g.beginPath(); g.arc(fx, fy - 20, 34, 0, 2 * PI); g.fill(); g.fillStyle = '#0c0a08'; g.beginPath(); g.arc(fx, fy - 28, 30, PI, 2 * PI); g.fill();
  const hx = fx - 110 + 40 * lean, hy = fy + 6; g.fillStyle = '#9cc0dc'; g.beginPath(); g.ellipse(hx, hy + 40, 66, 44, -.3 * lean, 0, 2 * PI); g.fill(); g.fillStyle = '#a87656'; g.beginPath(); g.arc(hx + 10 * lean, hy - 18, 33, 0, 2 * PI); g.fill(); g.fillStyle = '#2b1e15'; g.beginPath(); g.arc(hx + 10 * lean, hy - 26, 30, PI, 2 * PI); g.fill();
  // CCTV overlay: grain, timecode, camera name, REC
  const r = (Math.sin(T0 * 91.7) * 43758.5453) % 1; g.fillStyle = `rgba(255,255,255,${.025 + .02 * Math.abs(r)})`; for (let y = 0; y < TVH; y += 4) g.fillRect(0, y, TVW, 1);
  g.fillStyle = '#f2f2f2'; g.font = '600 32px "DejaVu Sans Mono", monospace'; g.fillText('CAM 07 · DEWAN SERI TERAJU', 40, 60);
  const secs = 52 * 60 + 14 + Math.floor(T0 - a + 20); g.fillText(`22-12-2026  23:${String(Math.floor(secs / 60) % 60).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`, 40, TVH - 40);
  if (Math.floor(T0 * 2) % 2) { g.fillStyle = '#e8483a'; g.beginPath(); g.arc(TVW - 150, 50, 12, 0, 2 * PI); g.fill(); g.fillStyle = '#f2f2f2'; g.fillText('REC', TVW - 128, 62); }
  // the real line, subtitled
  const so = clamp((T0 - sub) / .25); if (so > 0) { g.globalAlpha = so; g.fillStyle = 'rgba(0,0,0,.72)'; g.fillRect(140, 540, 1000, 96); g.fillStyle = '#f2f4fa'; g.font = 'italic 600 40px Inter, Arial'; g.textAlign = 'center'; g.fillText('"…semua tu dibeli guna duit syarikat aku."', TVW / 2, 602); g.textAlign = 'left'; g.globalAlpha = 1; }
}

/** BOARD ROOM: the Ep1 board room dressed for the meeting: the chairman's chair at the head (z -3.15), four chairs each side,
 *  a screen wall at the far end (z 3.75), name plates, water glasses, notepads, warm ceiling panels. */
function boardRoom3() {
  const scene = boardroom();
  scene.ikSolids = [new T.Box3(V3(-.85, .825, -2.6), V3(.85, .895, 3.0))];
  scene.chairs = scene.children.filter(o => o.isGroup && o.top && o !== scene.boss).sort((a, b) => (a.position.x - b.position.x) * 10 + (a.position.z - b.position.z));
  // L = x -1.25 (z -1.3, -.15, 1.0, 2.15), R = x +1.25
  scene.L = scene.chairs.filter(c => c.position.x < 0); scene.R = scene.chairs.filter(c => c.position.x > 0);
  // screen wall at the far end
  scene.add(box(5.2, 3.9, .12, 0x2a2e34, 0, 1.95, 3.85));
  const tv = tvTex(tvAgenda); const scr = new T.Mesh(new T.PlaneGeometry(2.6, 1.4625), new T.MeshBasicMaterial({ map: tv, toneMapped: false })); scr.position.set(0, 2.05, 3.74); scr.rotation.y = PI; scene.add(scr);
  scene.add(box(2.72, 1.58, .05, 0x0c0d10, 0, 2.05, 3.8, { roughness: .3, metalness: .4 }));
  const glow = new T.PointLight(0x9ab4ff, 1.2, 4.5, 1.6); glow.position.set(0, 2.0, 3.2); scene.add(glow); scene.tvGlow = glow;
  scene.tv = tv; scene.screen = scr; tv.draw(0);
  // ceiling: warm light panels over the table
  for (let i = 0; i < 3; i++) { scene.add(box(.9, .03, .5, 0xfff4e0, 0, 3.98, -1.8 + i * 2.1, { emissive: 0xfff0d8, emissiveIntensity: 1.2 })); const l = new T.PointLight(0xffeedc, 2.2, 5.5, 1.6); l.position.set(0, 3.6, -1.8 + i * 2.1); scene.add(l); }
  // table dressing: a notepad + pen + glass at each seat, a name plate at the head
  const pad = K.mat(0xf6f4ee, { roughness: .9 }), pen = K.mat(0x1a1a1e, { metalness: .5, roughness: .3 });
  for (const c of scene.chairs) { const sx = Math.sign(c.position.x), z = c.position.z;
    const n = K.mesh(new T.BoxGeometry(.21, .012, .28), pad, sx * .5, .9, z - .05); n.rotation.y = sx * .08; scene.add(n);
    const pn = K.mesh(new T.CylinderGeometry(.006, .006, .15, 10), pen, sx * .36, .904, z - .05); pn.rotation.z = PI / 2; pn.rotation.y = .3; scene.add(pn);
    const wg = waterGlass(); wg.position.set(sx * .55, .895, z + .22); scene.add(wg); }
  return scene;
}
/** seat a person in one of the board chairs (or the boss chair) */
function seatIn(chair, p, turn = 0) { chair.top.add(p); p.position.set(0, -.265, .05); p.baseY = -.265; p.rotation.y = 0; chair.top.rotation.y = (chair.userData.boss ? PI : 0) + turn; return p; }
/** seated at the table: sit, breathe, hands on the wood in front of the chair */
function atTable(p, T0, o = {}) {
  P.reset(p); K.sit(p); p.position.y = p.baseY; life(p, T0, { look: o.look ?? .02 });
  p.updateMatrixWorld(true); const c = p.localToWorld(V3(0, 0, 0)), fw = p.localToWorld(V3(0, 0, 1)).sub(c).setY(0).normalize(), sd = p.localToWorld(V3(1, 0, 0)).sub(c).setY(0).normalize();
  for (const [arm, sx] of [['armL', -1], ['armR', 1]]) { if (o.skip === arm) continue;
    const tgt = c.clone().setY(.983).addScaledVector(fw, .5 + (o.fw || 0)).addScaledVector(sd, sx * (o.w || .17) + Math.sin(T0 * .7 + sx) * .004);
    reach(p, arm, tgt); }
  if (!o.noBlink) blink(p, T0, o.blink || 3.6);
}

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

// Ep3 board-room kit: helpers and props from 19-kononnya-driver-grab-3/shots_part.js (shots removed)
// ================= Kononnya Driver Grab — Episod 3: the board meeting. Seven hands, a camera nobody remembered, and the chairman =================
const FIR = [1.0, -3.0], AIN = [1.7, -2.76], RIN = [-.95, -3.05];
const HZ = [-1.2, -1.3];                                   // where Haziq stands once he is up (his chair is pushed back)
const hook = (top, big, o, col = '#ffd24a') => `<div style="position:absolute;top:9%;left:0;right:0;opacity:${o}"><div style="font-size:.5em;letter-spacing:.22em;color:#f6f0e2">${top}</div><div style="font-size:1.25em;letter-spacing:.03em;color:${col};margin-top:.18em">${big}</div></div>`;
const head = p => LW(p, 0, 1.74, 0);
const SWIVEL = 4.08;  // 0 faces the table, PI the window (how he sits through the meeting), SWIVEL toward Rina                                       // the chairman turns his chair away (toward Rina and the window)

/** hands resting on the boss chair's armrests (armrests become IK obstacles so the forearm lies along them, never through) */
function armHands(h, scene) { scene.boss.updateMatrixWorld(true); const top = scene.boss.top;
  h.ikSolids = scene.ikSolids.concat(top.children.filter(m => m.userData.solid).map(m => new T.Box3().setFromObject(m)));
  reach(h, 'armL', top.localToWorld(V3(-.53, .94, .16))); reach(h, 'armR', top.localToWorld(V3(.53, .94, .16))); }
function sweat(p) { const d = K.mesh(new T.SphereGeometry(.014, 16, 12), new T.MeshStandardMaterial({ color: 0xcfe8ff, roughness: .02, metalness: .2, transparent: true, opacity: .85 }), .16, .36, .17); d.scale.set(.8, 1.3, .8); p.parts.head.add(d); d.visible = false;
  return (T0, a) => { const u = clamp((T0 - a) / 1.6); d.visible = T0 > a; d.position.set(.16 - .015 * u, .36 - .2 * u, .17 + .045 * u); }; }
/** an upright phone; the screen faces the phone's +z */
function phoneUp(tex) { const g = new T.Group(); g.rotation.order = 'YXZ'; g.add(box(.076, .152, .011, 0x111116, 0, 0, 0, { metalness: .5, roughness: .35 }));
  if (tex) { const s = new T.Mesh(new T.PlaneGeometry(.068, .136), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); s.position.z = .0058; g.add(s); } return g; }
/** camera framed by distance: it sits on the line from look toward dirPt, d0 -> d1 metres away over the shot */
function frameCam(cam, k, look, dirPt, d0, d1, lk1) { const L = V3(...look), D = V3(...dirPt).sub(L).normalize(), d = lerp(d0, d1, ease(k));
  const L2 = lk1 ? L.clone().lerp(V3(...lk1), ease(k)) : L; cam.position.copy(L2.clone().addScaledVector(D, d)); cam.lookAt(L2); }
// ---------- props ----------
/** Haziq's name plate on the table; stamp(k) slams a red DIGANTUNG across it */
function namePlate() {
  const g = new T.Group(); let sk = 0;
  const tex = canvasTex(640, 190, () => {}); const c = tex.image;
  const draw = () => { const x = c.getContext('2d'); const gr = x.createLinearGradient(0, 0, 0, 190); gr.addColorStop(0, '#1c2433'); gr.addColorStop(1, '#0e131c'); x.fillStyle = gr; x.fillRect(0, 0, 640, 190);
    x.strokeStyle = '#c8a24a'; x.lineWidth = 6; x.strokeRect(10, 10, 620, 170); x.fillStyle = '#f2f4fa'; x.font = '800 62px Inter, Arial'; x.textAlign = 'center'; x.fillText('HAZIQ HASHIM', 320, 92);
    x.fillStyle = '#c8a24a'; x.font = '600 30px Inter, Arial'; x.fillText('KETUA PEGAWAI EKSEKUTIF', 320, 146);
    if (sk > 0) { x.save(); x.translate(320, 98); x.rotate(-.12); x.scale(1 + 1.2 * (1 - sk), 1 + 1.2 * (1 - sk)); x.globalAlpha = Math.min(1, sk * 1.6);
      x.strokeStyle = '#e8302a'; x.lineWidth = 10; x.strokeRect(-250, -62, 500, 124); x.fillStyle = '#e8302a'; x.font = '900 92px Inter, Arial'; x.fillText('DIGANTUNG', 0, 34); x.restore(); }
    x.textAlign = 'left'; tex.needsUpdate = true; };
  draw();
  const body = box(.36, .1, .03, 0x14181f, 0, .05, 0, { roughness: .35, metalness: .3 }); body.rotation.x = -.32; g.add(body);
  const face = new T.Mesh(new T.PlaneGeometry(.34, .1), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.set(0, .052, .017); face.rotation.x = -.32; g.add(face);
  g.add(box(.36, .012, .09, 0x14181f, 0, .006, -.02));
  g.stamp = k => { if (Math.abs(k - sk) > .004) { sk = k; draw(); } };
  return g;
}
/** the folder: PERJANJIAN PINDAH MILIK SAHAM, his name on the cover, the buyer blacked out */
function sharesTex() { return canvasTex(720, 960, (g, w, h) => { g.fillStyle = '#f6f2e8'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1c2a44'; g.font = '800 36px Inter, Arial'; g.fillText('TERAJU HOLDINGS', 50, 86); g.fillStyle = '#c8a24a'; g.fillRect(50, 104, 620, 6);
  g.fillStyle = '#9a1e2e'; g.font = '900 50px Inter, Arial'; g.fillText('PERJANJIAN', 50, 200); g.fillText('PINDAH MILIK SAHAM', 50, 262);
  g.fillStyle = '#8a8a8a'; g.font = '600 28px Inter, Arial'; g.fillText('Pemilik saham', 50, 360); g.fillStyle = '#111'; g.font = '800 46px Inter, Arial'; g.fillText('HAZIQ HASHIM', 50, 414);
  g.fillStyle = '#8a8a8a'; g.font = '600 28px Inter, Arial'; g.fillText('Bilangan saham', 50, 480); g.fillStyle = '#111'; g.font = '800 40px Inter, Arial'; g.fillText('51%', 50, 528);
  g.fillStyle = '#8a8a8a'; g.font = '600 28px Inter, Arial'; g.fillText('Penerima', 50, 596); g.fillStyle = '#111'; g.fillRect(50, 612, 420, 52);
  g.fillStyle = '#c8c8c4'; for (let i = 0; i < 4; i++) g.fillRect(50, 712 + i * 32, 520 + (i % 2) * 60, 12);
  g.fillStyle = '#8a8a8a'; g.font = '500 24px Inter, Arial'; g.fillText('Diluluskan oleh Pengerusi', 50, 900); g.fillStyle = '#1a1a1a'; g.fillRect(380, 892, 260, 2); }); }
function sharesFolder() { const g = new T.Group(); g.add(box(.24, .012, .32, 0x1c2a44, 0, 0, 0, { roughness: .6 }));
  const pg = new T.Mesh(new T.PlaneGeometry(.22, .293), new T.MeshStandardMaterial({ map: sharesTex(), roughness: .85 })); pg.rotation.x = -PI / 2; pg.position.y = .0065; g.add(pg); return g; }
/** Haziq's phone: cast to the board-room screen; the play button turns to pause when he taps */
const castTex = () => screenTex((g, T0) => { g.fillStyle = '#0c0e14'; g.fillRect(0, 0, SCW, SCH); statusBar(g, '9:24');
  g.fillStyle = '#fff'; g.font = '800 38px Inter, Arial'; g.fillText('Strim ke skrin', 40, 160); g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '500 26px Inter, Arial'; g.fillText('BILIK LEMBAGA · TERAJU', 40, 200);
  rr(g, 40, 260, SCW - 80, 300, 26, '#2a3326'); g.fillStyle = 'rgba(230,236,220,.4)'; for (const [x, y, r] of [[150, 360, 46], [430, 380, 50]]) { g.beginPath(); g.ellipse(x, y, r, r * .55, 0, 0, 2 * PI); g.fill(); }
  g.fillStyle = '#f2f2f2'; g.font = '600 24px "DejaVu Sans Mono", monospace'; g.fillText('CAM 07 · DEWAN', 60, 300);
  g.fillStyle = '#fff'; g.font = '700 30px Inter, Arial'; g.fillText('CCTV_DEWAN_CAM07.mp4', 40, 620); g.fillStyle = 'rgba(255,255,255,.5)'; g.font = '500 24px Inter, Arial'; g.fillText('22 Dis 2026 · 23:52 · 1:12', 40, 660);
  const on = T0 > 67.62, pr = clamp((T0 - 67.62) / 6) * .3; const cx = SCW / 2, cy = 860; g.fillStyle = on ? '#2a3a6a' : '#3d6bff'; g.beginPath(); g.arc(cx, cy, 92 * (1 + .12 * win(T0, 67.5, 67.85, .05, .15)), 0, 2 * PI); g.fill();
  g.fillStyle = '#fff'; if (!on) { g.beginPath(); g.moveTo(cx - 28, cy - 42); g.lineTo(cx + 44, cy); g.lineTo(cx - 28, cy + 42); g.fill(); } else { g.fillRect(cx - 30, cy - 38, 20, 76); g.fillRect(cx + 10, cy - 38, 20, 76); }
  g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(40, 1040, SCW - 80, 6); g.fillStyle = '#fff'; g.fillRect(40, 1040, (SCW - 80) * pr, 6); });
/** a ceiling CCTV camera on a wall bracket; the red light blinks */
function cctvCam() { const g = new T.Group(), W = K.mat(0xe6e6e2, { roughness: .45 }), D = K.mat(0x14161a, { roughness: .2, metalness: .5 });
  g.add(K.mesh(new T.BoxGeometry(.06, .16, .16), W, 0, 0, 0)); const arm = K.mesh(new T.CylinderGeometry(.02, .02, .36, 16), W, .18, 0, 0); arm.rotation.z = PI / 2; g.add(arm);
  const hs = new T.Group(); hs.position.set(.38, -.02, 0); hs.rotation.z = -.42; g.add(hs);
  hs.add(K.mesh(new T.CapsuleGeometry(.075, .26, 8, 24).rotateZ(PI / 2), W, .1, 0, 0)); const sh = K.mesh(new T.BoxGeometry(.36, .012, .18), W, .12, .085, 0); hs.add(sh);
  const lens = K.mesh(new T.CylinderGeometry(.052, .052, .03, 32), D, .37, 0, 0); lens.rotation.z = PI / 2; hs.add(lens);
  const gl = K.mesh(new T.SphereGeometry(.036, 24, 16), new T.MeshStandardMaterial({ color: 0x0a0c12, roughness: .02, metalness: .3 }), .382, 0, 0); gl.scale.x = .5; hs.add(gl);
  const led = K.mesh(new T.SphereGeometry(.012, 12, 8), new T.MeshBasicMaterial({ color: 0xff2a1a }), .3, .05, .06); hs.add(led); g.led = led; return g; }

// ---------- the room and everyone in it ----------
/** builds the board room and the cast. o.stand: Haziq is up (his chair pushed back) */
function room(o = {}) {
  const scene = boardRoom3(), c = { scene };
  c.h = haziq();
  if (o.stand) { scene.add(c.h); scene.L[0].position.x = -1.62; scene.L[0].rotation.y += .25; } else seatIn(scene.L[0], c.h);
  c.ts = tansri(); seatBoss(scene, c.ts);
  c.ds = [scene.L[1], scene.L[2], scene.L[3], scene.R[0], scene.R[1], scene.R[2], scene.R[3]].map((ch, i) => seatIn(ch, director(i)));
  c.f = firdaus(); c.a = aina(); c.r = rina(); c.tb = tablet(); c.tb.rotation.order = 'YXZ'; scene.add(c.f, c.a, c.r, c.tb);
  at(c.f, ...FIR); c.f.ry0 = yawTo(c.f, -1.2, -1.1);
  at(c.a, ...AIN); c.a.ry0 = yawTo(c.a, -1.0, -.6) + .3;
  at(c.r, ...RIN); c.r.ry0 = yawTo(c.r, .2, -1.6);
  scene.boss.top.rotation.y = PI + (o.swivel ?? PI);
  return c;
}
/** one frame of everyone. o: { look: world point the directors watch, hLook, fLook, aLook, rLook, skip: [names] } */
function pose(c, T0, o = {}) {
  const sk = o.skip || [];
  if (!sk.includes('h')) { if (o.stand) { P.reset(c.h); at(c.h, ...HZ, PI / 2); life(c.h, T0, { look: .01 }); restArms(c.h, T0); blink(c.h, T0); } else atTable(c.h, T0, { look: .01 }); if (o.hLook) lookAt(c.h, o.hLook, o.hLw ?? .8); }
  if (!sk.includes('ts')) { bossSit(c.ts); life(c.ts, T0, { look: .01 }); armHands(c.ts, c.scene); blink(c.ts, T0, 4.5); if (o.tsLook) lookAt(c.ts, o.tsLook, .6); }
  c.ds.forEach((d, i) => { if (sk.includes('d' + i)) return; atTable(d, T0, { look: .025 }); if (o.look) lookAt(d, o.look, (o.lookW ?? .75) * smooth((T0 - (o.lookT ?? -9) - i * .09) / .35)); });
  for (const [p, key] of [[c.f, 'f'], [c.a, 'a']]) { if (sk.includes(key)) continue; P.reset(p); at(p, p.position.x, p.position.z, p.ry0); life(p, T0, { look: .02 }); restArms(p, T0); blink(p, T0); }
  if (o.fLook && !sk.includes('f')) lookAt(c.f, o.fLook, .7); if (o.aLook && !sk.includes('a')) lookAt(c.a, o.aLook, .7);
  if (!sk.includes('r')) { const r = c.r; P.reset(r); at(r, r.position.x, r.position.z, r.ry0); life(r, T0, { look: .01 }); restArms(r, T0);
    holdObj(r, 'armL', LW(r, -.1, 1.0, .27), c.tb, LW(r, 0, .07, .1).sub(LW(r, 0, 0, 0))); c.tb.rotation.set(-.35, r.rotation.y, 0); if (!sk.includes('rR')) reach(r, 'armR', LW(r, .08, .98, .29)); blink(r, T0, 3.9);
    if (o.rLook) lookAt(r, o.rLook, .7); }
}
/** Haziq's hands rest on the table but his body leans in a little when he speaks */
const HZHEAD = () => V3(-1.2, 1.48, -1.3), HZUP = () => V3(-1.2, 1.745, -1.3);

// 0. COLD OPEN — "Pukul sembilan pagi… aku digantung. Dari syarikat aku sendiri." — his name plate; a red stamp: DIGANTUNG
/** a soft fill on Haziq's face wherever he is */
function haziqFill(scene, x, z, y = 1.65) { const f = new T.PointLight(0xfff0e2, 3.2, 3.2, 1.5); f.position.set(x + .9, y + .2, z + .25); scene.add(f); const r = new T.PointLight(0xdfe8ff, 2.4, 2, 1.4); r.position.set(x - .35, y + .55, z - .45); scene.add(r); }

/** draw the far screen: 'agenda' | 'fake' | 'cctv' | 'off' (with a white flash on the switch) */
function drawTV(scene, T0, mode, sub) { const g = scene.tv.image.getContext('2d');
  if (mode === 'fake') tvFake(g, T0, 25.9, sub); else if (mode === 'cctv') tvCCTV(g, T0, 68.8, sub); else if (mode === 'agenda') tvAgenda(g, T0); else { g.fillStyle = '#05060a'; g.fillRect(0, 0, TVW, TVH); }
  scene.tv.needsUpdate = true; scene.tvGlow.color.set(mode === 'fake' ? 0xffb27a : mode === 'cctv' ? 0xb8d8a8 : 0x9ab4ff); scene.tvGlow.intensity = mode === 'off' ? 0 : 1.6; }

/** the vote: the seven directors raise their right hands, one after another */
function vote(c, T0, a = 35.0, down = 99) { c.ds.forEach((d, i) => { const u = ease((T0 - a - [0, .35, .15, .5, .25, .6, .42][i]) / .4) * (1 - ease((T0 - down - i * .08) / .5)); if (u <= 0) return;
  const base = LW(d, .2, 1.0, .36), up = LW(d, .3, 2.25, .14); reach(d, 'armR', base.lerp(up, u)); lookAt(d, V3(0, 1.5, -3.1), -.2 * u); }); }

/** Haziq rising: from the chair (sitting) to standing at HZ, the chair rolls back. u 0..1 */
function standUp(c, T0, u) { const h = c.h, e = ease(u), ch = c.scene.L[0];
  ch.position.x = -1.25 - .37 * ease(clamp((u - .1) / .6)); ch.rotation.y = PI / 2 + .25 * ease(clamp((u - .2) / .6));
  P.reset(h); at(h, lerp(-1.25 + .05, HZ[0], e), HZ[1], PI / 2); h.position.y = lerp(-.265, 0, e); h.baseY = h.position.y;
  h.parts.legL.rotation.x = h.parts.legR.rotation.x = lerp(-1.45, 0, e); h.parts.torso && (h.rotation.x = 0);
  life(h, T0, { look: .01 }); blink(h, T0);
  const push = 1 - smooth((u - .55) / .3); if (push > 0) { reach(h, 'armL', V3(-.75, .983, -1.13).lerp(LW(h, -.26, .9, .2), 1 - push)); reach(h, 'armR', V3(-.75, .983, -1.47).lerp(LW(h, .26, .9, .2), 1 - push)); } else restArms(h, T0); }

/** Aina's hand on Firdaus's forearm; let = 1 holds on, 0 has let go (hand back at her side) */
function ainaHold(c, T0, hold) { const a = c.a, f = c.f; f.updateMatrixWorld(true);
  const on = LW(f, .61, 1.07, .05), off = LW(a, -.28, .84, .04), e = ease(hold), away = a.position.clone().sub(f.position).setY(0).normalize().multiplyScalar(.6).add(V3(0, .5, 0));
  reach(a, 'armL', off.lerp(on, e).addScaledVector(away, .3 * Math.sin(PI * e))); reach(f, 'armR', LW(f, .26, .98, .1)); }

/** the folder in Tan Sri's hands, page up, its top away from him, tilted toward his eyes */
function readFolder(fd, ts, y = 1.1, z = .4) { holdObj(ts, 'armR', LW(ts, .13, y - .04, z - .12), fd); fd.position.copy(LW(ts, 0, y, z)); reach(ts, 'armL', LW(ts, -.13, y - .04, z - .12));
  const q = ts.getWorldQuaternion(new T.Quaternion()), fw = V3(0, 0, 1).applyQuaternion(q); fd.rotation.set(0, Math.atan2(fw.x, fw.z) + PI, 0); fd.rotateX(.55); fd.updateMatrixWorld(true); }

function tsLights(scene) { const f = new T.PointLight(0xfff0e0, 4, 3.2, 1.5); f.position.set(.35, 1.9, -2.3); const r = new T.PointLight(0xdfe8ff, 3, 2.2, 1.4); r.position.set(-.4, 2.25, -3.7); scene.add(f, r); }

// ================= Kononnya Driver Grab — Episod 4: new sets, cast and props =================
// Board room layout this episode (Ep3 room): Tan Sri in the tall chair at the head (0, -3.15), facing the table (+z);
// Haziq standing back from the table, facing his father; his own chair L[0] pushed back and empty.
const HZ4 = [-1.85, -2.25];
const FIRH = [.86, -3.08];                      // Firdaus beside the tall chair, a hand on Tan Sri's shoulder
const AINA4 = [-2.55, -1.8];                     // Aina, once she has come round to stand beside "his" chair
const RINA4 = [-.6, -4.25];                    // Rina, a little behind the tall chair on the left
const CH0 = [-1.62, -1.3];                      // Haziq's chair, pushed back
const TSHEAD = () => V3(0, 1.5, -3.08);
const hzHead = h => LW(h, 0, 1.68, 0);

/** smooth step from a to b over d seconds */
const sm = (T0, a, d) => smooth((T0 - a) / d);
const es = (T0, a, d) => ease(clamp((T0 - a) / d));
/** gentle standing life on top of life(): weight shifting from foot to foot, a slow sway of the shoulders */
function stand(p, T0, o = {}) {
  const id = p.userData.lid ?? (p.userData.lid = Math.floor(Math.random() * 9)), ph = id * 2.3, w = o.sway ?? 1;
  life(p, T0, { look: o.look ?? .015 });
  p.rotation.z = Math.sin(T0 * .55 + ph) * .012 * w;
  p.position.x += Math.sin(T0 * .55 + ph) * .006 * w;
  if (!o.arms) restArms(p, T0, .085 + .01 * Math.sin(T0 * .8 + ph));
  if (!o.noBlink) blink(p, T0, o.blink || 3.8);
}
/** turn the head toward a point with a lead (head first, body follows a little) */
function turnTo(p, wp, k = 1, body = .25) {
  if (body) { const y = yawTo(p, wp.x, wp.z); let d = y - p.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); p.rotation.y += d * body * k; }
  lookAt(p, wp, .8 * k);
}

// ---------- the glass door and the corridor outside the board room ----------
function glassDoor(scene) {
  const g = new T.Group(); g.position.set(3.9, 0, 4.2); scene.add(g);      // hinge on the right post; the panel spans x 3.0..3.9 (right of the screen wall)
  const gl = new T.MeshPhysicalMaterial({ color: 0xe0eef6, roughness: .04, metalness: 0, transparent: true, opacity: .28, side: T.DoubleSide });
  const pan = K.mesh(new T.BoxGeometry(.9, 2.36, .03), gl, -.45, 1.2, -.05); g.add(pan);
  const fr = K.mat(0x2a2e34, { metalness: .6, roughness: .3 });
  for (const [w, h, x, y] of [[.9, .05, -.45, 2.39], [.9, .05, -.45, .025], [.04, 2.4, -.02, 1.2], [.04, 2.4, -.88, 1.2]]) g.add(K.mesh(new T.BoxGeometry(w, h, .05), fr, x, y, -.05));
  const hd = K.mesh(new T.CylinderGeometry(.014, .014, .9, 16), K.mat(0xc8ccd2, { metalness: .95, roughness: .2 }), -.8, 1.05, -.12); g.add(hd);
  for (const y of [.65, 1.45]) { const s = K.mesh(new T.CylinderGeometry(.01, .01, .09, 10), hd.material, -.8, y, -.085); s.rotation.x = PI / 2; g.add(s); }
  scene.add(box(.06, 2.4, .1, 0x2a2e34, 3.9, 1.2, 4.2)); scene.add(box(.06, 2.4, .1, 0x2a2e34, 2.98, 1.2, 4.2)); scene.add(box(.98, .06, .1, 0x2a2e34, 3.44, 2.42, 4.2));
  scene.door = g; g.open = k => { g.rotation.y = -1.35 * k; };
  // corridor beyond the glass: a warm wall with the company name, downlights, a bench
  scene.add(box(14, 4, .2, 0xd8d2c6, 0, 2, 7.6));
  const nm = K.sign('TERAJU HOLDINGS', 2.4, .36, { bg: '#d8d2c6', color: '#1c2a44', font: '800 88px Inter, Arial' }); nm.position.set(-1.6, 2.3, 7.48); nm.rotation.y = PI; scene.add(nm);
  for (const x of [-3, 0, 3]) { const l = new T.PointLight(0xffe2c0, 1.6, 4.5, 1.6); l.position.set(x, 3.4, 6); scene.add(l); }
  scene.add(box(1.6, .45, .45, 0x3a3a3e, 3.4, .225, 7.2));
  return g;
}

// ---------- cast ----------
/** building security: black suit, white shirt, black tie, an earpiece with a clear coil, a lanyard card */
function guard(i) {
  const p = suitMan({ skin: i ? 0x9a6440 : 0xc08a60, hair: 0x0c0a08, suit: 0x121418, tie: 0x0e0e10, line: [50, 82, 134], top: .008, s: i ? [1.1, 1.02, 1.1] : [1.06, 1.04, 1.06] });
  const ep = K.mesh(new T.SphereGeometry(.02, 16, 12), K.mat(0x111111), -.245, .2, .02); p.parts.head.add(ep);
  const coil = K.mesh(new T.TorusGeometry(.03, .004, 8, 24, PI * 1.5), new T.MeshStandardMaterial({ color: 0xd8e8f0, transparent: true, opacity: .7, roughness: .1 }), -.25, .12, -.02); coil.rotation.y = PI / 2; p.parts.head.add(coil);
  p.add(box(.08, .11, .006, 0xf2f2f2, .12, 1.15, .16)); p.add(box(.05, .022, .007, 0x1c3a6a, .12, 1.18, .164));
  p.name = 'Pengawal ' + (i + 1); return p;
}
/** an office worker in shirt sleeves (no jacket), lanyard: the one who films */
function staffer(i) {
  if (i === 1) { const p = ladyDirector(0xc89a8a, 0x5a6a7a, 0x2a2e36, 0xd9a27a); p.name = 'Staf 2'; return p; }
  const p = boy({ skin: 0xc98d64, hair: 0x15110e, top: 0xe6e8ec, bottom: 0x2a2e36, shoes: 0x1a1410 }); hairSide(p.parts.head, K.mat(0x15110e, { roughness: .9 }));
  p.add(box(.012, .3, .006, 0x1c3a6a, 0, 1.25, .152)); p.add(box(.07, .1, .006, 0xf2f2f2, 0, 1.06, .156)); p.name = 'Staf 1'; return p;
}

// ---------- props ----------
/** a brown cardboard archive box, open top, the flaps folded out; origin at the bottom centre */
function kotak() {
  const g = new T.Group(), M = K.mat(0xb8875a, { roughness: .95 }), Md = K.mat(0x9a6e46, { roughness: .95 }), W = .42, D = .3, H = .24, t = .008;
  g.add(K.mesh(new T.BoxGeometry(W, t, D), Md, 0, t / 2, 0));
  for (const s of [-1, 1]) { g.add(K.mesh(new T.BoxGeometry(W, H, t), M, 0, H / 2, s * (D / 2 - t / 2))); g.add(K.mesh(new T.BoxGeometry(t, H, D), M, s * (W / 2 - t / 2), H / 2, 0)); }
  for (const s of [-1, 1]) { const hg = new T.Group(); hg.position.set(0, H, s * (D / 2 - t / 2)); hg.rotation.x = s * .55; g.add(hg); hg.add(K.mesh(new T.BoxGeometry(W, t, .12), Md, 0, t / 2, s * .06)); }   // flaps hinged on the top edge, folded out
  for (const s of [-1, 1]) { const h = K.mesh(new T.BoxGeometry(.012, .028, .09), K.mat(0x3a2818), s * (W / 2 + .001), H - .05, 0); g.add(h); }
  const lb = new T.Mesh(new T.PlaneGeometry(.18, .07), new T.MeshStandardMaterial({ map: canvasTex(256, 100, (c, w, h) => { c.fillStyle = '#f2eee4'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2a2a'; c.font = '700 34px Inter, Arial'; c.fillText('BARANG PERIBADI', 14, 46); c.font = '500 26px Inter, Arial'; c.fillText('H. HASHIM', 14, 84); }), roughness: .9 }));
  lb.position.set(0, H * .55, D / 2 + .001); g.add(lb);
  g.H = H; return g;
}
/** small things already inside the box: a framed photo, a mug, a plant, a few files */
function boxContents(b) {
  const g = new T.Group(); b.add(g);
  const fr = box(.15, .19, .02, 0x2a2420, -.1, .13, -.06); fr.rotation.x = -.25; g.add(fr);
  const pic = new T.Mesh(new T.PlaneGeometry(.12, .155), new T.MeshBasicMaterial({ map: canvasTex(120, 155, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9cc4ea'); gr.addColorStop(1, '#e8d8b8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#5a3a2a'; c.beginPath(); c.arc(60, 70, 22, 0, 7); c.fill(); c.fillRect(34, 92, 52, 63); }) }));
  pic.position.set(-.1, .13, -.049); pic.rotation.x = -.25; g.add(pic);
  g.add(cyl(.04, .036, .1, 0xf2f2f2, .11, .06, .05, 24)); g.add(box(.24, .03, .18, 0x2a4a7a, .02, .02, -.02));
  const pot = cyl(.04, .03, .07, 0xe8e4dc, .14, .045, -.07, 16); g.add(pot); const lf = K.mesh(new T.SphereGeometry(.06, 16, 12), K.mat(0x3a7a3a), .14, .12, -.07); lf.scale.y = 1.3; g.add(lf);
  return g;
}
/** old envelope, yellowed, handwritten: "Untuk anakku, Haziq." */
function oldEnvelope() {
  const g = new T.Group();
  const tex = canvasTex(512, 320, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#efe0bd'); gr.addColorStop(1, '#ddc99c'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(150,110,60,.18)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(60 + i * 53, 40 + (i * 71) % 240, 18 + (i % 3) * 9, 0, 7); c.fill(); }
    c.fillStyle = '#2a3a6a'; c.font = 'italic 44px "Bitstream Charter", Georgia, serif'; c.fillText('Untuk anakku,', 70, 150); c.font = 'italic 60px "Bitstream Charter", Georgia, serif'; c.fillText('Haziq.', 150, 220);
    c.font = 'italic 30px "Bitstream Charter", Georgia, serif'; c.fillText('— Mak', 330, 280); });
  const m = new T.MeshStandardMaterial({ map: tex, roughness: .92 });
  const body = new T.Mesh(new T.BoxGeometry(.26, .16, .006), [K.mat(0xd8c49a), K.mat(0xd8c49a), K.mat(0xd8c49a), K.mat(0xd8c49a), m, K.mat(0xd8c49a, { roughness: .92 })]); g.add(body);
  const flap = K.mesh(new T.CylinderGeometry(.13, .13, .004, 3, 1), K.mat(0xd2bc8e, { roughness: .92 }), 0, .045, -.0035); flap.rotation.x = PI / 2; flap.rotation.y = PI / 6 + PI; flap.scale.set(1, 1, .42); g.add(flap);
  const seal = K.mesh(new T.CylinderGeometry(.018, .018, .004, 24), K.mat(0x8a1e1e, { roughness: .5 }), 0, .0, -.006); seal.rotation.x = PI / 2; g.add(seal);
  return g;
}
/** the will: one page. hl(n) highlights line n (0 none, 1 the 51% line, 2 "milik", 3 the heir, 4 age thirty) */
function wasiatPage() {
  let cur = -1; const tex = canvasTex(900, 1200, () => {}), c = tex.image;
  const draw = n => { const g = c.getContext('2d'), w = 900, h = 1200;
    g.fillStyle = '#f6efdc'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(160,120,60,.08)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc((i * 137) % w, (i * 241) % h, 40 + (i % 4) * 22, 0, 7); g.fill(); }
    g.strokeStyle = '#b89a5a'; g.lineWidth = 4; g.strokeRect(36, 36, w - 72, h - 72); g.lineWidth = 1.5; g.strokeRect(50, 50, w - 100, h - 100);
    g.fillStyle = '#1c2a44'; g.textAlign = 'center'; g.font = '800 64px "Bitstream Charter", Georgia, serif'; g.fillText('WASIAT', w / 2, 150);
    g.font = 'italic 30px "Bitstream Charter", Georgia, serif'; g.fillText('Puan Sri Zarina binti Hamzah', w / 2, 200); g.fillStyle = '#b89a5a'; g.fillRect(w / 2 - 160, 222, 320, 3);
    g.textAlign = 'left';
    const L = [[1, 'Saham TERAJU HOLDINGS sebanyak', '51%'], [2, 'adalah milik saya sepenuhnya,', 'bukan milik suami saya.'], [3, 'Saya wariskan kepada anak saya,', 'HAZIQ HASHIM'], [4, 'apabila dia genap', 'umur 30 tahun.']];
    let y = 340;
    for (const [k, a, b] of L) { if (n === k) { g.fillStyle = 'rgba(255,214,90,.55)'; g.fillRect(80, y - 52, w - 160, 150); }
      g.fillStyle = '#2a2a2a'; g.font = '500 40px "Bitstream Charter", Georgia, serif'; g.fillText(a, 110, y); g.fillStyle = k === 3 ? '#9a1e2e' : '#1a1a1a'; g.font = (k === 1 ? '800 58px' : '700 44px') + ' "Bitstream Charter", Georgia, serif'; g.fillText(b, 110, y + 62); y += 190; }
    g.fillStyle = '#555'; g.font = 'italic 30px "Bitstream Charter", Georgia, serif'; g.fillText('Kuala Lumpur, 25 Disember 2016', 110, 1080);
    g.strokeStyle = '#2a3a6a'; g.lineWidth = 3; g.beginPath(); g.moveTo(560, 1060); g.bezierCurveTo(600, 1000, 640, 1100, 690, 1040); g.bezierCurveTo(720, 1010, 760, 1070, 800, 1030); g.stroke();
    tex.needsUpdate = true; };
  const pg = new T.Mesh(new T.BoxGeometry(.21, .28, .002), [0, 0, 0, 0, 0, 0].map((_, i) => i === 4 ? new T.MeshStandardMaterial({ map: tex, roughness: .9 }) : K.mat(0xf0e8d4, { roughness: .9 })));
  pg.hl = n => { if (n !== cur) { cur = n; draw(n); } }; pg.hl(0); return pg;
}
/** a phone held up to film: the screen shows a recording (REC + timer) of a blurred board room */
function recPhone() {
  const tex = canvasTex(360, 720, () => {}), c = tex.image; let last = -1;
  const draw = sec => { const g = c.getContext('2d'), w = 360, h = 720; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#c8d8e4'); gr.addColorStop(.55, '#8a8f96'); gr.addColorStop(1, '#3a2c22'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(40,30,24,.85)'; g.fillRect(40, 430, 280, 40); for (const [x, y, s] of [[90, 380, 36], [180, 360, 40], [270, 382, 34]]) { g.fillStyle = 'rgba(30,34,44,.8)'; g.beginPath(); g.arc(x, y, s * .55, 0, 7); g.fill(); g.fillRect(x - s * .6, y + s * .4, s * 1.2, 60); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, w, 64); g.fillStyle = '#ff3b30'; g.beginPath(); g.arc(34, 32, 10, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = '600 26px "DejaVu Sans Mono", monospace'; g.fillText('00:' + String(sec).padStart(2, '0'), 56, 41);
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; for (const [x, y, dx, dy] of [[30, 100, 1, 1], [330, 100, -1, 1], [30, 600, 1, -1], [330, 600, -1, -1]]) { g.beginPath(); g.moveTo(x, y + dy * 30); g.lineTo(x, y); g.lineTo(x + dx * 30, y); g.stroke(); }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, 660, 28, 0, 7); g.fill(); g.fillStyle = '#ff3b30'; g.fillRect(w / 2 - 12, 648, 24, 24); tex.needsUpdate = true; };
  const ph = phoneUp(tex); ph.rec = T0 => { const s = 14 + Math.floor(T0 - 63.5); if (s !== last) { last = s; draw(s); } }; ph.rec(63.5); return ph;
}

// ---------- the lift and the lift lobby ----------
// Lift car: x -0.8..0.8, z -1.45..0 (door plane z 0), floor y 0, ceiling 2.45. Lobby: z > 0.
function liftSet() {
  const scene = new T.Scene(); scene.background = new T.Color(0x1a1612);
  scene.add(new T.HemisphereLight(0xfff4e8, 0x5a4a3a, .75));
  const steel = K.mat(0xb8bcc2, { metalness: .85, roughness: .32 }), steelD = K.mat(0x8a8e94, { metalness: .85, roughness: .3 });
  // car
  const fl = K.mesh(new T.BoxGeometry(1.6, .04, 1.45), K.mat(0x2a2624, { roughness: .45 }), 0, -.02, -.725); fl.receiveShadow = true; scene.add(fl);
  for (const s of [-1, 1]) scene.add(K.mesh(new T.BoxGeometry(.04, 2.45, 1.45), steel, s * .82, 1.225, -.725));
  const back = K.mesh(new T.BoxGeometry(1.6, 2.45, .04), steelD, 0, 1.225, -1.47); scene.add(back);
  const mir = new T.Mesh(new T.PlaneGeometry(1.3, 1.5), new T.MeshPhysicalMaterial({ color: 0x9aa6b0, metalness: 1, roughness: .06 })); mir.position.set(0, 1.45, -1.445); scene.add(mir);
  const rail = K.mat(0xd8c08a, { metalness: .9, roughness: .2 });
  for (const s of [-1, 1]) { const r = K.mesh(new T.CylinderGeometry(.018, .018, 1.2, 16), rail, s * .77, .92, -.75); r.rotation.x = PI / 2; scene.add(r); }
  const rb = K.mesh(new T.CylinderGeometry(.018, .018, 1.4, 16), rail, 0, .92, -1.4); rb.rotation.z = PI / 2; scene.add(rb);
  scene.add(box(1.64, .06, 1.49, 0x2a2a2e, 0, 2.48, -.725));
  const cp = K.mesh(new T.BoxGeometry(1.2, .02, 1.0), new T.MeshStandardMaterial({ color: 0xfff6e8, emissive: 0xfff2dc, emissiveIntensity: 1.1 }), 0, 2.445, -.72); scene.add(cp);
  const cl = new T.PointLight(0xfff0dc, 3.2, 4, 1.4); cl.position.set(0, 2.25, -.72); cl.castShadow = true; cl.shadow.mapSize.set(1024, 1024); cl.shadow.radius = 6; cl.shadow.bias = -.002; scene.add(cl);
  // front wall of the car with the door opening (x -0.5..0.5, y 0..2.15) and the button panel on the right
  for (const s of [-1, 1]) scene.add(K.mesh(new T.BoxGeometry(.3, 2.45, .06), steel, s * .65, 1.225, -.03));
  scene.add(K.mesh(new T.BoxGeometry(1.0, .3, .06), steel, 0, 2.3, -.03));
  const pnl = K.mesh(new T.BoxGeometry(.16, .62, .015), K.mat(0x1a1c20, { metalness: .5, roughness: .3 }), .62, 1.25, -.065); scene.add(pnl);
  const btns = []; const BM = () => new T.MeshStandardMaterial({ color: 0xd8dce2, metalness: .9, roughness: .25, emissive: 0xffb43a, emissiveIntensity: 0 });
  const labels = ['38', '37', '36', 'G'];
  for (let i = 0; i < 4; i++) { const b = K.mesh(new T.CylinderGeometry(.022, .022, .012, 28), BM(), .62, 1.46 - i * .12, -.075); b.rotation.x = PI / 2; scene.add(b); btns.push(b);
    const lt = new T.Mesh(new T.PlaneGeometry(.05, .03), new T.MeshBasicMaterial({ map: canvasTex(100, 60, (c, w, h) => { c.fillStyle = '#1a1c20'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8e8e8'; c.font = '700 40px Inter, Arial'; c.textAlign = 'center'; c.fillText(labels[i], 50, 44); }), toneMapped: false }));
    lt.position.set(.565, 1.46 - i * .12, -.0735); lt.rotation.y = PI; scene.add(lt); }
  scene.btns = btns;
  // floor display above the door (inside), shows the floor and an arrow
  const dtex = canvasTex(256, 96, () => {}); let dLast = '';
  const disp = new T.Mesh(new T.PlaneGeometry(.3, .11), new T.MeshBasicMaterial({ map: dtex, toneMapped: false })); disp.position.set(0, 2.3, -.064); disp.rotation.y = PI; scene.add(disp);
  scene.floor = (txt, up) => { const key = txt + up; if (key === dLast) return; dLast = key; const g = dtex.image.getContext('2d'); g.fillStyle = '#0a0a0c'; g.fillRect(0, 0, 256, 96);
    g.fillStyle = '#ff9a2a'; g.font = '700 64px "DejaVu Sans Mono", monospace'; g.textAlign = 'center'; g.fillText(txt, 150, 72); if (up) { g.beginPath(); g.moveTo(40, 70); g.lineTo(62, 28); g.lineTo(84, 70); g.fill(); } dtex.needsUpdate = true; };
  scene.floor('G', false);
  // doors: two brushed panels sliding from the pockets (|x| .25..1.0 open) to the middle
  const dm = K.mat(0xc4c8ce, { metalness: .88, roughness: .28 });
  const dl = K.mesh(new T.BoxGeometry(.5, 2.15, .03), dm, -.25, 1.075, .02), dr = K.mesh(new T.BoxGeometry(.5, 2.15, .03), dm, .25, 1.075, .02); scene.add(dl, dr);
  scene.doors = k => { const o = .5 * clamp(k, 0, 1.05); dl.position.x = -.25 - o; dr.position.x = .25 + o; };     // k 1 open, 0 shut
  scene.doors(1);
  // lobby
  const lf = K.mesh(new T.PlaneGeometry(12, 8), new T.MeshStandardMaterial({ map: canvasTex(1024, 1024, (c, w, h) => { c.fillStyle = '#d8d2c8'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,110,100,.35)'; c.lineWidth = 3; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 128); c.lineTo(w, i * 128); c.stroke(); }
    c.strokeStyle = 'rgba(160,150,140,.25)'; c.lineWidth = 2; for (let i = 0; i < 30; i++) { c.beginPath(); c.moveTo((i * 97) % w, (i * 53) % h); c.bezierCurveTo((i * 41) % w, (i * 131) % h, (i * 173) % w, (i * 67) % h, (i * 59) % w, (i * 151) % h); c.stroke(); } }, [2, 2]), roughness: .25, metalness: .05 }));
  lf.rotation.x = -PI / 2; lf.position.set(0, 0, 4); lf.receiveShadow = true; scene.add(lf);
  const wallM = K.mat(0x3a302a, { roughness: .6 });
  for (const s of [-1, 1]) scene.add(K.mesh(new T.BoxGeometry(5, 3.2, .1), wallM, s * 3.0, 1.6, .06));       // lift wall (dark wood) either side of the car
  scene.add(K.mesh(new T.BoxGeometry(1.0, .7, .1), wallM, 0, 2.85, .06));
  const brass = K.mat(0xb8a06a, { metalness: .8, roughness: .3 });
  for (const sx of [-1, 1]) scene.add(K.mesh(new T.BoxGeometry(.06, 2.24, .05), brass, sx * .53, 1.12, .12));
  scene.add(K.mesh(new T.BoxGeometry(1.12, .06, .05), brass, 0, 2.21, .12));
  const call = K.mesh(new T.BoxGeometry(.1, .2, .02), K.mat(0xb8a06a, { metalness: .8, roughness: .3 }), .85, 1.15, .12); scene.add(call);
  const cb = K.mesh(new T.CylinderGeometry(.025, .025, .015, 24), new T.MeshStandardMaterial({ color: 0xffd8a0, emissive: 0xffb43a, emissiveIntensity: .8 }), .85, 1.15, .133); cb.rotation.x = PI / 2; scene.add(cb);
  scene.add(K.mesh(new T.BoxGeometry(12, 3.2, .1), K.mat(0xe8e0d2, { roughness: .8 }), 0, 1.6, 7.5));
  scene.add(K.mesh(new T.BoxGeometry(.1, 3.2, 7.5), K.mat(0xe2dace, { roughness: .8 }), -5.5, 1.6, 3.8)); scene.add(K.mesh(new T.BoxGeometry(.1, 3.2, 7.5), K.mat(0xe2dace, { roughness: .8 }), 5.5, 1.6, 3.8));
  scene.add(box(12, .1, 7.5, 0xf2eee8, 0, 3.25, 3.8));
  const sg = K.sign('TERAJU HOLDINGS', 2.2, .34, { bg: '#e8e0d2', color: '#1c2a44', font: '800 88px Inter, Arial' }); sg.position.set(0, 2.2, 7.44); sg.rotation.y = PI; scene.add(sg);
  for (const x of [-2.6, 2.6]) { const p = cyl(.2, .16, .36, 0xe8e4dc, x, .18, 1.0, 24); scene.add(p); const pl = K.mesh(new T.SphereGeometry(.42, 20, 14), K.mat(0x3a7a3a), x, .7, 1.0); pl.scale.y = 1.4; scene.add(pl); }
  for (const [x, z] of [[-2, 1.8], [2, 1.8], [-2, 4.5], [2, 4.5]]) { const l = new T.PointLight(0xffe2c0, 1.9, 4.2, 1.6); l.position.set(x, 3.05, z); scene.add(l); scene.add(K.mesh(new T.CylinderGeometry(.09, .09, .02, 24), new T.MeshStandardMaterial({ color: 0xfff6e8, emissive: 0xffeed8, emissiveIntensity: 1 }), x, 3.19, z)); }
  const sun = new T.DirectionalLight(0xfff0dc, .9); sun.position.set(2, 6, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 6; sun.shadow.bias = -.0005; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: .5, far: 20 }); scene.add(sun);
  scene.ikSolids = [];
  return scene;
}
/** the watch on Haziq's wrist, reset to show the date: JUM 25-12 */
function dateWatch(h) { h.watch.traverse(o => { if (o.isMesh && o.material && o.material.map && o.geometry.type === 'PlaneGeometry') o.material.map = canvasTex(128, 100, g => { g.fillStyle = '#8f9a84'; g.fillRect(0, 0, 128, 100); g.fillStyle = '#20241c'; g.font = '700 30px "DejaVu Sans Mono", monospace'; g.fillText('JUM', 8, 34); g.font = '700 40px "DejaVu Sans Mono", monospace'; g.fillText('25-12', 4, 84); }); }); }

// ---------- camera guard: never leave the camera inside or behind geometry ----------
(() => { const la = THREE.Object3D.prototype.lookAt; THREE.PerspectiveCamera.prototype.lookAt = function (x, y, z) { this.userData.look = x.isVector3 ? x.clone() : new THREE.Vector3(x, y, z); return la.call(this, x, y, z); }; })();
const _rc = new THREE.Raycaster(), _bs = new THREE.Sphere(), _v = new THREE.Vector3();
function shownChain(o) { for (; o; o = o.parent) if (!o.visible) return false; return true; }
/** pull the camera in along the look line to just before the first solid surface between the subject and the lens */
function camSafe(scene, cam) { const L = cam.userData.look; if (!L || scene.noSafe) return;
  scene.updateMatrixWorld(true); const D = cam.position.clone().sub(L), dist = D.length(); if (dist < .2) return; D.normalize();
  _rc.set(L, D); _rc.near = .32; _rc.far = dist + .15;
  const hs = [], far = dist + .15; scene.traverse(o => { if (!o.isMesh || o.isSprite || !o.geometry) return;
    const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingSphere) return;
    _bs.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); _v.copy(_bs.center).sub(L); const tp = clamp(_v.dot(D), 0, far);
    if (_v.addScaledVector(D, -tp).length() > _bs.radius) return;                       // the sphere misses the subject-to-lens segment: no hit possible
    if (!shownChain(o)) return; try { o.raycast(_rc, hs); } catch (e) {} }); hs.sort((p, q) => p.distance - q.distance);
  const hit = hs.find(h => { const o = h.object; if (!o.isMesh || o.isSprite) return false; const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!m || (m.transparent && m.opacity < .6) || m.userData?.camPass) return false; return shownChain(o); });
  if (window.DBG) window.DBGHIT = hit ? (hit.object.name || hit.object.parent?.name || hit.object.geometry.type) + '@' + hit.distance.toFixed(2) + '/' + dist.toFixed(2) : 'none/' + dist.toFixed(2);
  const castOf = o => { for (; o; o = o.parent) if (o.parts && o.name) return o; return null; };
  if (!hit || hit.distance < .5) return; if (castOf(hit.object) && dist - hit.distance > .3) return;
  const nd = hit.distance - .1; if (nd >= dist) return;
  const rz = cam.rotation.z; cam.position.copy(L).addScaledVector(D, nd); }

// debug names for the cast
for (const nm of ['haziq', 'firdaus', 'aina', 'rina', 'tansri', 'guard', 'staffer', 'director']) { const f = globalThis[nm] || eval(nm); const w = (...a) => { const p = f(...a); p.name = nm + (a.length && typeof a[0] === 'number' ? a[0] : ''); return p; }; eval(nm + ' = w'); }
function dbgShot(i, scene, cam) { window.DBGARMS = 1; const f = v => v.toArray().map(x => +x.toFixed(2)).join(','); const out = ['#' + i, 'cam ' + f(cam.position), 'look ' + (cam.userData.look ? f(cam.userData.look) : '-'), 'hit ' + (window.DBGHIT || '-')];
  scene.traverse(o => { if (o.parts && o.parts.head && o.visible) out.push(o.name + ' h=' + f(o.parts.head.getWorldPosition(new THREE.Vector3())) + (window.DBGARMS ? ' aL=' + f(o.parts.armL.getWorldPosition(new THREE.Vector3())) + ' aR=' + f(o.parts.armR.getWorldPosition(new THREE.Vector3())) : '')); }); console.log(out.join(' | ')); }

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

// ================= Kononnya Driver Grab — Episod 5 sets =================
// The board room at golden hour (sun through the glass, for the lens flare), my bedroom at night (city lights behind the glass for bokeh),
// the phone's screens, Rina's house (front at night, the kitchen with two cups still steaming) and the old photograph.
const HDR = (c, k) => { const m = new T.MeshBasicMaterial({ color: c, toneMapped: true, fog: false }); m.color.multiplyScalar(k); return m; };   // a light source brighter than white: blooms, streaks, makes round bokeh
const SUN5 = V3(4.2, 3.4, -13.2);
const HZW = [-1.6, -3.75], TSW = [-.85, -3.65];   // Haziq and my father standing at the window

/** the board room after everyone has gone: my father standing, golden low sun through the windows */
function room5(o = {}) {
  const scene = boardRoom3(), c = { scene }; glassDoor(scene); drawTV(scene, 0, 'off');
  // the sun low over the city: a hot disc on the sky plane, warm key through the glass, a soft fill bounce
  const sun = new T.Mesh(new T.SphereGeometry(.42, 32, 16), HDR(0xffd9a0, 7)); sun.position.copy(SUN5); scene.add(sun);
  const sl = new T.DirectionalLight(0xffc890, 1.6); sl.position.set(4.2, 3.6, -9); sl.target.position.set(-1, .8, -2); scene.add(sl, sl.target);
  sl.castShadow = true; sl.shadow.mapSize.set(2048, 2048); Object.assign(sl.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 20 }); sl.shadow.bias = -.0008; sl.shadow.radius = 4;
  // the lock on the glass door (inside face, above the handle): a thumb-turn that the hand turns
  const lk = new T.Group(); lk.position.set(-.8, 1.32, -.1); scene.door.add(lk);
  lk.add(K.mesh(new T.CylinderGeometry(.03, .03, .025, 24), K.mat(0xc8ccd2, { metalness: .95, roughness: .2 }), 0, 0, 0)); lk.children[0].rotation.x = PI / 2;
  const tb = K.mesh(new T.BoxGeometry(.012, .045, .02), K.mat(0xd8dce2, { metalness: .95, roughness: .18 }), 0, 0, -.022); lk.add(tb); scene.lockTurn = k => { tb.rotation.z = -PI / 2 * clamp(k); };
  c.h = haziq(); scene.add(c.h); at(c.h, ...HZW, 0); c.h.rotation.y = yawTo(c.h, TSW[0], TSW[1]);
  c.ts = tansri(); scene.add(c.ts); at(c.ts, ...TSW, 0); c.ts.rotation.y = yawTo(c.ts, HZW[0], HZW[1]);
  c.f = firdaus(); c.a = aina(); scene.add(c.f, c.a); at(c.f, 2.2, 5.6, -PI / 2); at(c.a, 2.6, 5.4, -PI / 2);
  c.f.visible = c.a.visible = !!o.leaving;
  if (o.staff) { c.st = [staffer(0), staffer(1)]; c.st.forEach((s, i) => { scene.add(s); at(s, .9 + i * .9, 6.3, PI + (i ? .4 : -.3)); }); }
  scene.boss.top.rotation.y = PI + .5;          // his tall chair left turned away, empty
  haziqFill(scene, HZW[0], HZW[1], 1.8);
  return c;
}

// ---------------------------------------------------------------- night: the bedroom ----------------------------------------------------------------
/** far city at night: skyline with lit windows on a navy sky, plus bright points at many depths (they become round bokeh) */
function nightCity(scene, seed = 5, o = {}) {
  const sky = canvasTex(2048, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#05070f'); gr.addColorStop(.55, '#111a33'); gr.addColorStop(.78, '#2a2440'); gr.addColorStop(1, '#3a2a3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng(seed); for (let i = 0; i < 70; i++) { const bw = 30 + r() * 90, bh = 120 + r() * 520, x = r() * w, y = h - bh; g.fillStyle = `rgb(${10 + r() * 14},${12 + r() * 16},${24 + r() * 22})`; g.fillRect(x, y, bw, bh);
      for (let yy = y + 10; yy < h - 8; yy += 16) for (let xx = x + 6; xx < x + bw - 6; xx += 12) if (r() < .32) { const wm = r() < .75; g.fillStyle = wm ? `rgba(255,${200 + r() * 40},${120 + r() * 60},${.55 + r() * .4})` : `rgba(170,210,255,${.5 + r() * .4})`; g.fillRect(xx, yy, 6, 8); } } });
  const pl = new T.Mesh(new T.PlaneGeometry(90, 45), new T.MeshBasicMaterial({ map: sky, fog: false })); pl.position.set(o.x ?? 0, o.y ?? 9, o.z ?? -42); if (o.ry) pl.rotation.y = o.ry; scene.add(pl);
  const r = rng(seed + 7), cols = [0xffc27a, 0xffd9a0, 0xff9a5a, 0x9ac8ff, 0xfff0d8, 0xff5a4a];
  for (let i = 0; i < (o.n ?? 90); i++) { const d = 7 + r() * 30, a = (r() - .5) * 1.5, x = (o.x ?? 0) + Math.sin(a) * d * 1.1, z = (o.cz ?? 0) - Math.cos(a) * d, y = -2 + r() * 9;
    const m = new T.Mesh(new T.SphereGeometry(.04 + r() * .07, 10, 8), HDR(cols[Math.floor(r() * cols.length)], 3 + r() * 5)); m.position.set(x, y, z); if (o.ry) m.position.applyAxisAngle(V3(0, 1, 0), o.ry); scene.add(m); }
  return pl;
}
/** a bedroom at night. o.who: 'haziq' (navy) | 'firdaus' (warm penthouse) | 'aina' (soft rose). The window is in the wall at z -2.6. */
function nightRoom(o = {}) {
  const who = o.who || 'haziq', W = { haziq: [0x2a3140, 0x1d2430, 0x2c3a58], firdaus: [0x3a3028, 0x2a221c, 0x5a2a22], aina: [0x4a3a40, 0x382c32, 0x8a5a6a] }[who];
  const scene = new T.Scene(); scene.background = new T.Color(0x05070d); scene.fog = new T.Fog(0x0a0d18, 30, 80);
  scene.add(new T.HemisphereLight(0x5a6a98, 0x1a1410, .62)); { const fl = new T.PointLight(0x7a90d0, .9, 4.5, 1.6); fl.position.set(-.6, 1.7, -1.9); scene.add(fl); }
  const wall = K.mat(W[0], { roughness: .95 }), wall2 = K.mat(W[1], { roughness: .95 });
  const fl = K.mesh(new T.BoxGeometry(5.4, .04, 5.4), K.mat(who === 'firdaus' ? 0x2a1c14 : 0x3a2c22, { roughness: .6 }), 0, -.02, 0); scene.add(fl);
  // walls; the window opening in the back wall: x -2.2..0.9, y .45..2.45
  scene.add(K.mesh(new T.BoxGeometry(.4, 2.9, .12), wall, -2.4, 1.45, -2.6), K.mesh(new T.BoxGeometry(1.8, 2.9, .12), wall, 1.8, 1.45, -2.6));
  scene.add(K.mesh(new T.BoxGeometry(3.1, .45, .12), wall, -.65, .225, -2.6), K.mesh(new T.BoxGeometry(3.1, .45, .12), wall, -.65, 2.675, -2.6));
  scene.add(K.mesh(new T.BoxGeometry(.12, 2.9, 5.4), wall2, 2.65, 1.45, 0), K.mesh(new T.BoxGeometry(.12, 2.9, 5.4), wall2, -2.65, 1.45, 0));
  scene.add(K.mesh(new T.BoxGeometry(5.4, .1, 5.4), K.mat(0x14161c, { roughness: 1 }), 0, 2.95, 0));
  const fr = K.mat(0x111318, { metalness: .5, roughness: .4 });
  for (const x of [-2.2, -.65, .9]) scene.add(K.mesh(new T.BoxGeometry(.05, 2.0, .08), fr, x, 1.45, -2.58));
  scene.add(K.mesh(new T.BoxGeometry(3.15, .05, .08), fr, -.65, .45, -2.58), K.mesh(new T.BoxGeometry(3.15, .05, .08), fr, -.65, 2.45, -2.58));
  const gl = new T.Mesh(new T.PlaneGeometry(3.1, 2.0), new T.MeshPhysicalMaterial({ color: 0x8090a8, roughness: .05, transparent: true, opacity: .07, depthWrite: false })); gl.position.set(-.65, 1.45, -2.59); gl.material.userData.camPass = true; scene.add(gl);
  // sheer curtains, gathered at both sides of the window
  const cm = new T.MeshStandardMaterial({ color: who === 'aina' ? 0xd8c0c4 : 0xb8b0a4, roughness: .95, transparent: true, opacity: .82, side: T.DoubleSide });
  for (const [x, w] of [[-2.05, .5], [.72, .45]]) { const g = new T.PlaneGeometry(w, 2.5, 24, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) / w * 24) * .035); g.computeVertexNormals();
    const cu = new T.Mesh(g, cm); cu.position.set(x, 1.5, -2.45); cu.castShadow = true; scene.add(cu); }
  scene.add(K.mesh(new T.CylinderGeometry(.015, .015, 3.6, 12), fr, -.65, 2.78, -2.47)).children; scene.children.slice(-1)[0].rotation.z = PI / 2;
  nightCity(scene, who === 'firdaus' ? 11 : who === 'aina' ? 17 : 5);
  // moonlight + city glow through the glass
  const ml = new T.DirectionalLight(0x8aa4e0, .85); ml.position.set(-1.5, 4, -9); ml.target.position.set(.6, .5, 0); scene.add(ml, ml.target);
  ml.castShadow = true; ml.shadow.mapSize.set(2048, 2048); Object.assign(ml.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 }); ml.shadow.bias = -.001; ml.shadow.radius = 5;
  // bed: headboard on the right wall, the long edge along z 0.05 (where I sit)
  const duvet = { haziq: 0x23304a, firdaus: 0x3a2a24, aina: 0xc89aa4 }[who];
  scene.add(K.mesh(new T.BoxGeometry(2.05, .3, 1.66), K.mat(0x2a211c, { roughness: .6 }), 1.52, .15, -.75));
  scene.add(K.mesh(new T.BoxGeometry(2.0, .22, 1.6), K.mat(0xe8e4dc, { roughness: .95 }), 1.52, .41, -.75));
  const dv = K.mesh(new T.BoxGeometry(1.55, .09, 1.7), K.mat(duvet, { roughness: .95 }), 1.22, .56, -.75); scene.add(dv);
  scene.add(K.mesh(new T.BoxGeometry(.12, 1.05, 1.75), K.mat(who === 'aina' ? 0xe8d8d4 : 0x3a3a40, { roughness: .9 }), 2.56, .78, -.75));
  for (const z of [-1.15, -.38]) { const pw = K.mesh(new T.SphereGeometry(.3, 24, 12), K.mat(0xf2efe8, { roughness: .95 }), 2.28, .63, z); pw.scale.set(.42, .26, 1); scene.add(pw); }
  // bedside table + lamp (warm practical, in frame in many shots: blooms and makes a soft flare)
  scene.add(K.mesh(new T.BoxGeometry(.45, .5, .4), K.mat(0x3a2c22, { roughness: .6 }), 2.3, .25, .48));
  scene.add(K.mesh(new T.CylinderGeometry(.06, .08, .32, 20), K.mat(0xc8b8a0, { roughness: .5 }), 2.3, .66, .48));
  const shade = K.mesh(new T.CylinderGeometry(.13, .19, .22, 32, 1, true), new T.MeshStandardMaterial({ color: 0xf6e8d0, emissive: 0xffc890, emissiveIntensity: 1.6, side: T.DoubleSide, roughness: .9 }), 2.3, .92, .48); scene.add(shade);
  const bulb = new T.Mesh(new T.SphereGeometry(.05, 16, 10), HDR(0xffd8a0, 6)); bulb.position.set(2.3, .9, .48); scene.add(bulb); scene.lamp = bulb.position.clone();
  const ll = new T.PointLight(0xffb870, o.lamp ?? 3.4, 5, 1.5); ll.position.set(2.3, .95, .48); ll.castShadow = true; ll.shadow.mapSize.set(1024, 1024); ll.shadow.radius = 6; ll.shadow.bias = -.003; scene.add(ll);
  // desk under the window on the left, a closed laptop, a mug; a rug
  scene.add(K.mesh(new T.BoxGeometry(1.2, .05, .55), K.mat(0x2a211c, { roughness: .55 }), -1.6, .75, -2.2));
  for (const x of [-2.15, -1.05]) scene.add(K.mesh(new T.BoxGeometry(.05, .75, .5), K.mat(0x1c1612), x, .375, -2.2));
  scene.add(K.mesh(new T.BoxGeometry(.34, .02, .24), K.mat(0x8a8e96, { metalness: .7, roughness: .3 }), -1.7, .785, -2.2));
  const rug = K.mesh(new T.BoxGeometry(2.2, .015, 1.5), K.mat(who === 'aina' ? 0x8a7078 : 0x4a4a52, { roughness: 1 }), .9, .008, .9); scene.add(rug);
  scene.who = who; return scene;
}
/** someone sitting on the bed edge at x, facing +z (mattress top .55) */
function bedSit(p, x = 1.1, z = -.12) { P.reset(p); p.position.set(x, -.275, z); p.baseY = -.275; p.rotation.y = 0; K.sit(p); }
/** a phone with a live screen texture; a cool point light on its face lights whoever looks at it */
function phone5(tex, light = .22) { const g = phoneUp(tex); const l = new T.PointLight(0xbfd4ff, light, 1.3, 1.6); l.position.set(0, 0, .12); g.add(l); g.light = l; return g; }
/** hold the phone in the right hand at local spot (x,y,z) of p, screen turned toward point `face` */
function holdPhone(p, ph, x = .06, y = 1.04, z = .44, face) { const hp = holdObj(p, 'armR', LW(p, x, y, z), ph); const f = face || LW(p, 0, 1.62, .1), d = f.clone().sub(hp).normalize();
  ph.position.copy(hp).addScaledVector(d, .1); ph.position.y += .02; ph.lookAt(f); return hp; }   // the hand cups the back of the phone; the screen faces the eyes

// ---------------------------------------------------------------- the phone's screens ----------------------------------------------------------------
/** wrap text into lines of at most w px */
function wrapT(g, s, w) { const out = []; let line = ''; for (const word of s.split(' ')) { const t = line ? line + ' ' + word : word; if (g.measureText(t).width > w && line) { out.push(line); line = word; } else line = t; } if (line) out.push(line); return out; }
function avatar(g, x, y, r, col, ch) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `800 ${r}px Inter, Arial`; g.textAlign = 'center'; g.fillText(ch, x, y + r * .36); g.textAlign = 'left'; }
/** the death certificate as an image (drawn into any canvas at x,y with width w); hl 0..1 rings the date */
function drawCert(g, x, y, w, hl = 0, hlRow = 'date') { const h = w * 1.38, s = w / 500; g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#f1ede2'; g.fillRect(0, 0, 500, 690); g.strokeStyle = '#7a8a9a'; g.lineWidth = 3; g.strokeRect(14, 14, 472, 662);
  g.fillStyle = 'rgba(120,140,160,.12)'; g.beginPath(); g.arc(250, 330, 150, 0, 7); g.fill();
  g.fillStyle = '#2a3442'; g.textAlign = 'center'; g.font = '700 20px Inter, Arial'; g.fillText('JABATAN PENDAFTARAN NEGARA', 250, 62); g.font = '900 38px Inter, Arial'; g.fillText('SIJIL KEMATIAN', 250, 112);
  g.font = '500 16px Inter, Arial'; g.fillStyle = '#556'; g.fillText('No. Daftar: KL 0451762', 250, 140); g.textAlign = 'left';
  const rows = [['Nama', 'ZARINA BINTI HAMZAH'], ['No. K/P', '640312-14-5528'], ['Tarikh Kematian', '24 DISEMBER 2016'], ['Masa', '11.40 malam'], ['Tempat', 'Hospital Kuala Lumpur'], ['Sebab', 'Kegagalan jantung']];
  rows.forEach(([a, b], i) => { const yy = 200 + i * 66; g.fillStyle = '#6a7484'; g.font = '600 17px Inter, Arial'; g.fillText(a, 46, yy); g.fillStyle = '#1a2230'; g.font = (i === 2 ? '900 30px' : '700 24px') + ' Inter, Arial'; g.fillText(b, 46, yy + 32);
    if (i === 2 && hl > 0) { g.strokeStyle = `rgba(230,40,40,${hl})`; g.lineWidth = 6; g.beginPath(); g.ellipse(190, yy + 20, 170 + 8 * (1 - hl), 34, -.03, 0, 2 * PI * Math.min(1, hl * 1.2)); g.stroke(); } });
  g.save(); g.translate(380, 600); g.rotate(-.18); g.strokeStyle = 'rgba(160,40,40,.65)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 56, 0, 7); g.stroke(); g.font = '800 14px Inter, Arial'; g.fillStyle = 'rgba(160,40,40,.7)'; g.textAlign = 'center'; g.fillText('PENDAFTAR', 0, -6); g.fillText('KUALA LUMPUR', 0, 14); g.restore();
  g.restore(); g.textAlign = 'left'; return h; }
/** the clip of me carrying my box out, rendered once from a small scene into an image the feed shows */
let _clip = null;
function clipImage() { if (_clip) return _clip;
  const sc = liftSet(); const h = haziq(), bx = kotak(); boxContents(bx); sc.add(h, bx); at(h, 0, -.85, 0); P.reset(h); stand(h, 1); h.updateMatrixWorld(true);
  bx.position.copy(LW(h, 0, 1.0, .36)); bx.rotation.y = 0; bx.scale.setScalar(.8); reach(h, 'armL', LW(h, -.17, 1.0, .3)); reach(h, 'armR', LW(h, .17, 1.0, .3)); lookAt(h, V3(0, 1.4, 2), .5); P.brows(h, -.2);
  const cam = new T.PerspectiveCamera(42, 300 / 420, .05, 50); cam.position.set(.35, 1.55, 1.2); cam.lookAt(0, 1.2, -.8);
  const R = K.renderer, rt = new T.WebGLRenderTarget(300, 420, { samples: 4 }); R.setRenderTarget(rt); R.render(sc, cam); const px = new Uint8Array(300 * 420 * 4); R.readRenderTargetPixels(rt, 0, 0, 300, 420, px); R.setRenderTarget(null); rt.dispose();
  const c = document.createElement('canvas'); c.width = 300; c.height = 420; const g = c.getContext('2d'), id = g.createImageData(300, 420);
  for (let y = 0; y < 420; y++) for (let x = 0; x < 300; x++) { const s = ((419 - y) * 300 + x) * 4, d = (y * 300 + x) * 4; for (let k = 0; k < 3; k++) id.data[d + k] = Math.min(255, Math.pow(px[s + k] / 255, 1 / 2.2) * 255 * 1.05); id.data[d + 3] = 255; }
  g.putImageData(id, 0, 0); _clip = c; return c; }
/** all of this episode's phone screens. mode: lock | feed | comments | cert | penipu | chat. tl: per-mode timing (T0 seconds) */
function phoneUI(mode, tl = {}) {
  return screenTex((g, T0) => {
    const W = SCW, H = SCH;
    if (mode === 'lock') { bgGrad(g, '#0e1426', '#251a30'); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '300 150px Inter, Arial'; g.fillText(tl.time || '2:00', W / 2, 300); g.font = '500 30px Inter, Arial'; g.fillText(tl.date || 'Jumaat, 26 Disember', W / 2, 352); g.textAlign = 'left';
      const n = tl.notifs || []; n.forEach((nf, i) => { const a = clamp((T0 - nf.t) / .35); if (a <= 0) return; const y = 430 + i * 150 - 30 * (1 - a); g.globalAlpha = a; rr(g, 30, y, W - 60, 130, 26, 'rgba(255,255,255,.16)'); avatar(g, 92, y + 64, 34, nf.col || '#2fbf5a', nf.ch || 'A');
        g.fillStyle = '#fff'; g.font = '800 30px Inter, Arial'; g.fillText(nf.from, 144, y + 52); g.font = '400 27px Inter, Arial'; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(nf.text, 144, y + 94); g.font = '400 22px Inter, Arial'; g.fillStyle = 'rgba(255,255,255,.6)'; g.fillText('sekarang', W - 150, y + 52); g.globalAlpha = 1; }); return; }
    if (mode === 'feed') { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); const im = clipImage(), z = 1 + .04 * Math.sin(T0 * .3); g.save(); g.translate(W / 2, H / 2 - 40); g.scale(z, z); g.drawImage(im, -W / 2, -H * .42, W, H * .84); g.restore();
      const gr = g.createLinearGradient(0, H * .55, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.85)'); g.fillStyle = gr; g.fillRect(0, H * .55, W, H * .45); statusBar(g, tl.time || '11:52');
      const v = tl.views ? tl.views(T0) : 1000000, vs = v >= 1e6 ? (v / 1e6).toFixed(1).replace('.', ',') + 'J' : Math.round(v / 1000) + 'K';
      g.fillStyle = '#fff'; g.font = '800 30px Inter, Arial'; g.fillText('@kakitularMY', 30, H - 250); g.font = '500 28px Inter, Arial'; wrapT(g, tl.caption || 'Anak Tan Sri menyamar jadi driver… nak rampas syarikat ayah 😳 #viral #tansri', W - 150).forEach((l, i) => g.fillText(l, 30, H - 205 + i * 36));
      g.font = '700 26px Inter, Arial'; g.fillStyle = '#ff4a5a'; g.fillText('▶ ' + vs + ' tontonan', 30, H - 110); const pv = (T0 * .12) % 1; g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(0, H - 8, W, 8); g.fillStyle = '#fff'; g.fillRect(0, H - 8, W * pv, 8);
      [['♥', '84,2K'], ['💬', '12,7K'], ['↗', '31K']].forEach(([ic, n], i) => { const y = H - 560 + i * 120; g.fillStyle = 'rgba(255,255,255,.95)'; g.textAlign = 'center'; g.font = '800 54px Inter, Arial'; g.fillText(ic, W - 60, y); g.font = '700 22px Inter, Arial'; g.fillText(n, W - 60, y + 36); g.textAlign = 'left'; });
      if (tl.pulse) { const a = clamp(1 - Math.abs(T0 - tl.pulse) / .6); if (a > 0) { g.fillStyle = `rgba(255,74,90,${.25 * a})`; rr(g, 20, H - 145, 330, 52, 14, `rgba(255,74,90,${.25 * a})`); } }
      return; }
    if (mode === 'comments' || mode === 'penipu') { g.fillStyle = '#121214'; g.fillRect(0, 0, W, H); statusBar(g, tl.time || '11:58'); g.fillStyle = '#fff'; g.font = '800 30px Inter, Arial'; g.textAlign = 'center'; g.fillText('12,7K komen', W / 2, 130); g.textAlign = 'left';
      g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, 160, W, 2);
      const list = mode === 'penipu' ? [['zack.95', 'PENIPU.', '#7a5af8'], ['mira_ah', 'driver penipu', '#e86a4a'], ['hairi', 'sijil kematian tak tipu bro', '#3aa0e8'], ['nadd', 'penipu dari dulu', '#d84a8a'], ['amir.k', 'PENIPU PENIPU', '#4ac88a'], ['yus', 'kesian ayah dia kena tipu', '#e8b04a'], ['farah', 'penipu 🤡', '#8a8af8'], ['ijat', 'report polis terus', '#e85a5a']]
        : [['kak.yah', 'kesian ayah dia', '#e8b04a'], ['firdaus.hashim', 'Hantu pun boleh sign ke, driver? 👻', '#c8a040', true], ['mira_ah', 'wasiat palsu ke ni?', '#e86a4a'], ['zack.95', 'tunggu esok', '#7a5af8']];
      const sc = mode === 'penipu' ? (T0 - (tl.t0 || 0)) * 160 : (tl.scroll ? tl.scroll(T0) : 0);
      let yc = 200; list.forEach(([u, txt, col, star], i) => { const y = yc - sc; yc += star ? 600 : 150; if (y < 120 || y > H) return;
        const hl = star && tl.hl ? tl.hl(T0) : 0; if (hl > 0) { g.fillStyle = `rgba(232,197,106,${.16 * hl})`; g.fillRect(0, y - 20, W, 560); }
        avatar(g, 62, y + 30, 32, col, u[0].toUpperCase()); g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '600 24px Inter, Arial'; g.fillText(u, 112, y + 14);
        g.fillStyle = '#fff'; g.font = (mode === 'penipu' ? '800 34px' : '500 30px') + ' Inter, Arial'; wrapT(g, txt, W - 160).forEach((l, k) => g.fillText(l, 112, y + 56 + k * 38));
        if (star) { const a = tl.img ? tl.img(T0) : 1; g.globalAlpha = a; rr(g, 112, y + 100, 300, 410, 16, '#333'); drawCert(g, 112, y + 100, 300, 0); g.globalAlpha = 1; g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '500 22px Inter, Arial'; g.fillText('♥ 9,8K   · Balas', 112, y + 545); } });
      return; }
    if (mode === 'cert') { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); statusBar(g, tl.time || '11:59'); const z = tl.zoom ? tl.zoom(T0) : [1, 0, 0]; g.save(); g.translate(W / 2 + z[1], H / 2 + z[2]); g.scale(z[0], z[0]); drawCert(g, -270, -372, 540, tl.hl ? tl.hl(T0) : 0); g.restore(); return; }
    if (mode === 'chat') { g.fillStyle = '#0b141a'; g.fillRect(0, 0, W, H); statusBar(g, tl.time || '2:00'); g.fillStyle = '#1f2c34'; g.fillRect(0, 90, W, 110); avatar(g, 80, 145, 36, '#d84a8a', 'A'); g.fillStyle = '#fff'; g.font = '700 32px Inter, Arial'; g.fillText('Aina', 132, 140);
      g.font = '400 22px Inter, Arial'; g.fillStyle = 'rgba(255,255,255,.6)'; const typing = (tl.typing || []).some(([a, b]) => T0 > a && T0 < b); g.fillText(typing ? 'sedang menaip…' : 'dalam talian', 132, 172);
      let y = 260; (tl.msgs || []).forEach(m => { const a = clamp((T0 - m.t) / .3); if (a <= 0) return; g.font = '400 30px Inter, Arial'; const ls = wrapT(g, m.text, 400), bw = Math.max(...ls.map(l => g.measureText(l).width)) + 44, bh = ls.length * 40 + 50;
        g.globalAlpha = a; rr(g, 26, y, bw, bh, 18, '#202c33'); g.fillStyle = '#e9edef'; ls.forEach((l, k) => g.fillText(l, 48, y + 46 + k * 40)); g.fillStyle = 'rgba(255,255,255,.5)'; g.font = '400 20px Inter, Arial'; g.fillText(m.at || '2:00 pg', 26 + bw - 92, y + bh - 12); g.globalAlpha = 1; y += bh + 22; });
      if (typing) { rr(g, 26, y, 120, 64, 22, '#202c33'); for (let i = 0; i < 3; i++) { const b = .5 + .5 * Math.sin(T0 * 9 - i * .9); g.fillStyle = `rgba(233,237,239,${.4 + .5 * b})`; g.beginPath(); g.arc(60 + i * 26, y + 32 - 5 * b, 8, 0, 7); g.fill(); } }
      return; }
  });
}

// ---------------------------------------------------------------- Rina's house: the front at night ----------------------------------------------------------------
/** a terrace house at night: the porch lamp on, the door (hinged at x -0.6, opens inward), a pair of men's shoes on the step that are not mine */
function rinaFront() {
  const scene = new T.Scene(); scene.background = new T.Color(0x070a14); scene.fog = new T.Fog(0x0a0e1a, 14, 45);
  scene.add(new T.HemisphereLight(0x4a5a88, 0x1a1612, .75));
  const wallM = K.mat(0xd8cdb4, { roughness: .95 }), trim = K.mat(0x6a5a48, { roughness: .8 });
  // ground: road, kerb, yard, porch
  scene.add(K.mesh(new T.BoxGeometry(40, .04, 12), K.mat(0x1c1d22, { roughness: .9 }), 0, -.02, 11));
  scene.add(K.mesh(new T.BoxGeometry(40, .1, 4.4), K.mat(0x55524c, { roughness: .9 }), 0, .03, 2.2));
  scene.add(K.mesh(new T.BoxGeometry(5.2, .16, 1.8), K.mat(0x8a6a5a, { roughness: .7 }), 0, .08, .9));
  // house front (z 0 plane), two storeys; the door opening x -0.6..0.3, y .16..2.26
  scene.add(K.mesh(new T.BoxGeometry(2.2, 2.3, .2), wallM, -1.7, 1.31, -.1), K.mesh(new T.BoxGeometry(3.0, 2.3, .2), wallM, 1.8, 1.31, -.1));
  scene.add(K.mesh(new T.BoxGeometry(.9, .2, .2), wallM, -.15, 2.36, -.1), K.mesh(new T.BoxGeometry(7.2, 3.0, .2), wallM, .3, 3.96, -.1));
  // porch roof
  scene.add(K.mesh(new T.BoxGeometry(5.4, .12, 1.9), K.mat(0x4a3a30, { roughness: .8 }), 0, 2.62, .85));
  for (const x of [-2.5, 2.5]) scene.add(K.mesh(new T.CylinderGeometry(.08, .08, 2.46, 16), trim, x, 1.39, 1.7));
  // windows with warm curtains lit from inside
  const win = (x, y, w, h, on) => { scene.add(K.mesh(new T.BoxGeometry(w + .1, h + .1, .06), trim, x, y, .02)); const m = on ? new T.MeshStandardMaterial({ color: 0xf0c890, emissive: 0xffb060, emissiveIntensity: .9, roughness: .9 }) : K.mat(0x1a2030, { roughness: .2 });
    scene.add(K.mesh(new T.PlaneGeometry(w, h), m, x, y, .06)); for (let i = 1; i < 3; i++) scene.add(K.mesh(new T.BoxGeometry(.025, h, .03), trim, x - w / 2 + i * w / 3, y, .07)); };
  win(1.6, 1.45, 1.6, 1.1, true); win(-1.7, 3.95, 1.0, .9, false); win(1.6, 3.95, 1.4, .9, true);
  // the door: a hinged leaf (pivot at x -0.6), with a handle; a warm hall light beyond it
  const dg = new T.Group(); dg.position.set(-.6, .16, -.05); scene.add(dg);
  dg.add(K.mesh(new T.BoxGeometry(.9, 2.1, .05), K.mat(0x5a3a26, { roughness: .6 }), .45, 1.05, 0));
  for (const y of [.55, 1.55]) dg.add(K.mesh(new T.BoxGeometry(.66, .7, .02), K.mat(0x4a2e1e, { roughness: .6 }), .45, y, .03));
  dg.add(K.mesh(new T.CylinderGeometry(.018, .018, .12, 12), K.mat(0xc8a860, { metalness: .9, roughness: .25 }), .8, 1.0, .06)); dg.children.slice(-1)[0].rotation.x = PI / 2;
  scene.door = dg; dg.open = k => { dg.rotation.y = 1.25 * clamp(k); };
  scene.add(K.mesh(new T.BoxGeometry(3, 2.4, .1), K.mat(0xc8b090), -.15, 1.36, -1.8)); const hall = new T.PointLight(0xffc080, 2.2, 3.5, 1.6); hall.position.set(-.1, 2.0, -1.0); scene.add(hall);
  scene.add(K.mesh(new T.BoxGeometry(3, .04, 2), K.mat(0x8a6a50), -.15, .14, -.95));
  // porch lamp (the flare source)
  scene.add(K.mesh(new T.BoxGeometry(.14, .2, .1), K.mat(0x1a1a1e, { metalness: .5 }), -1.05, 2.2, .02));
  const pb = new T.Mesh(new T.SphereGeometry(.055, 16, 10), HDR(0xffd090, 8)); pb.position.set(-1.05, 2.17, .1); scene.add(pb); scene.lamp = pb.position.clone();
  const pl = new T.PointLight(0xffb868, 3.0, 6, 1.5); pl.position.set(-1.05, 2.1, .3); pl.castShadow = true; pl.shadow.mapSize.set(1024, 1024); pl.shadow.radius = 5; pl.shadow.bias = -.003; scene.add(pl);
  // shoes on the step: Rina's slippers, and a pair of men's black leather shoes
  const sh = (x, z, col, ry, s = 1) => { const m = K.mesh(new T.BoxGeometry(.1 * s, .07, .27 * s), K.mat(col, { roughness: .35, metalness: .1 }), x, .195, z); m.rotation.y = ry; scene.add(m); };
  sh(.55, .45, 0x3a2a4a, .1, .9); sh(.68, .47, 0x3a2a4a, -.05, .9); sh(-.95, .5, 0x0c0c0e, -.15); sh(-.8, .52, 0x0c0c0e, .08);
  // potted plants, a low front wall + open grille gate at z 4.2, the street lamp and the street beyond
  for (const [x, s] of [[1.15, 1], [2.1, .8], [-2.1, 1.1]]) { scene.add(cyl(.16 * s, .12 * s, .3 * s, 0x8a5a3a, x, .3 + .15 * s, .55, 20)); const b = K.mesh(new T.SphereGeometry(.26 * s, 20, 12), K.mat(0x2a5a32, { roughness: .9 }), x, .66 + .3 * s, .55); scene.add(b); }
  for (const x of [-3.2, -1.2]) scene.add(K.mesh(new T.BoxGeometry(2.0, .9, .18), wallM, x - .0, .45, 4.25)); scene.add(K.mesh(new T.BoxGeometry(2.0, .9, .18), wallM, 3.2, .45, 4.25));
  for (const x of [-2.2, 2.2]) scene.add(K.mesh(new T.BoxGeometry(.3, 1.3, .3), wallM, x, .65, 4.25));
  const gm = K.mat(0x1a1a1c, { metalness: .6, roughness: .4 }); for (let i = 0; i < 12; i++) scene.add(K.mesh(new T.BoxGeometry(.03, 1.1, .03), gm, 2.08, .6, 4.35 - i * .1)); scene.add(K.mesh(new T.BoxGeometry(.04, .05, 1.2), gm, 2.08, 1.12, 3.8), K.mesh(new T.BoxGeometry(.04, .05, 1.2), gm, 2.08, .1, 3.8));   // the gate stands open
  const pole = cyl(.06, .08, 5.2, 0x3a3c40, 4.2, 2.6, 5.6, 16); scene.add(pole); scene.add(K.mesh(new T.BoxGeometry(.9, .08, .2), K.mat(0x3a3c40), 3.8, 5.15, 5.6));
  const sb = new T.Mesh(new T.BoxGeometry(.4, .04, .14), HDR(0xdfe8ff, 6)); sb.position.set(3.55, 5.1, 5.6); scene.add(sb); scene.street = sb.position.clone();
  const sp = new T.SpotLight(0xd8e4ff, 40, 14, .7, .5, 1.4); sp.position.set(3.55, 5.0, 5.6); sp.target.position.set(2.5, 0, 4); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -.002; scene.add(sp, sp.target);
  // houses across the street and far street lamps (bokeh)
  for (let i = -3; i <= 3; i++) { scene.add(K.mesh(new T.BoxGeometry(6.6, 5, .3), K.mat(0x1c1e26, { roughness: 1 }), i * 7, 2.5, 17.5)); if (i % 2) { const w = new T.Mesh(new T.PlaneGeometry(1.2, .9), HDR(0xffc078, 1.4)); w.position.set(i * 7 + 1, 1.6, 17.3); w.rotation.y = PI; scene.add(w); } }
  for (let i = -6; i <= 6; i++) { if (i === 0) continue; const b = new T.Mesh(new T.SphereGeometry(.12, 12, 8), HDR(0xffcf90, 6)); b.position.set(i * 6.5 + 4.2, 5.0, 7.2 + (i % 2) * 9); scene.add(b); }
  return scene;
}

// ---------------------------------------------------------------- Rina's kitchen ----------------------------------------------------------------
/** the old photograph: young Rina holding a two-year-old boy, rendered once and printed sepia; and its back, with handwriting */
let _photo = null;
function photoImages() { if (_photo) return _photo;
  const sc = new T.Scene(); sc.background = new T.Color(0x8a8070); sc.add(new T.HemisphereLight(0xfff4e0, 0x5a4a3a, 1.1)); const kl = new T.DirectionalLight(0xfff0dc, 1.6); kl.position.set(2, 3, 4); sc.add(kl);
  const bd = new T.Mesh(new T.PlaneGeometry(6, 4), K.mat(0x9a8c78, { roughness: 1 })); bd.position.set(0, 1.4, -1.2); sc.add(bd);
  const r = rina(); sc.add(r); at(r, 0, 0, 0); P.reset(r); stand(r, 0, { arms: true });
  const b = boy({ skin: 0xd8a47a, hair: 0x1a120c, top: 0xe8e0d0, bottom: 0x4a5a7a, shoes: 0x3a2a20, s: [.42, .42, .42] }); sc.add(b); r.updateMatrixWorld(true);
  b.position.copy(LW(r, .02, .62, .3)); b.rotation.y = .3; P.reset(b); b.position.y = .62; b.parts.legL.rotation.x = b.parts.legR.rotation.x = -1.3;
  reach(r, 'armL', LW(r, -.12, .95, .32)); reach(r, 'armR', LW(r, .14, 1.12, .3)); lookAt(r, V3(0, 1.5, 3), .6); smirk(r, .35, 1); lookAt(b, V3(0, 1.4, 3), .5);
  const cam = new T.PerspectiveCamera(34, 320 / 400, .05, 30); cam.position.set(0, 1.35, 3.1); cam.lookAt(0, 1.18, 0);
  const R = K.renderer, rt = new T.WebGLRenderTarget(320, 400, { samples: 4 }); R.setRenderTarget(rt); R.render(sc, cam); const px = new Uint8Array(320 * 400 * 4); R.readRenderTargetPixels(rt, 0, 0, 320, 400, px); R.setRenderTarget(null); rt.dispose();
  const c = document.createElement('canvas'); c.width = 380; c.height = 480; const g = c.getContext('2d'); g.fillStyle = '#efe6d2'; g.fillRect(0, 0, 380, 480);
  const id = g.createImageData(320, 400);
  for (let y = 0; y < 400; y++) for (let x = 0; x < 320; x++) { const s = ((399 - y) * 320 + x) * 4, d = (y * 320 + x) * 4; const l = (.3 * px[s] + .59 * px[s + 1] + .11 * px[s + 2]) / 255, lg = Math.pow(l, 1 / 2.2);
    const v = 1 - .55 * Math.pow(Math.hypot((x - 160) / 180, (y - 200) / 220), 2.2); const q = clamp(lg * 1.05 * v + .04);
    id.data[d] = 255 * clamp(q * 1.06 + .03); id.data[d + 1] = 255 * clamp(q * .9 + .02); id.data[d + 2] = 255 * clamp(q * .68); id.data[d + 3] = 255; }
  g.putImageData(id, 30, 30); g.fillStyle = 'rgba(120,90,50,.08)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc((i * 97) % 380, (i * 151) % 480, 6 + (i % 5) * 5, 0, 7); g.fill(); }
  const back = canvasTex(380, 480, (q, w, h) => { q.fillStyle = '#e8dcc0'; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(140,110,60,.12)'; for (let i = 0; i < 20; i++) { q.beginPath(); q.arc((i * 113) % w, (i * 71) % h, 10 + (i % 4) * 9, 0, 7); q.fill(); }
    q.save(); q.translate(190, 230); q.rotate(-.06); q.fillStyle = '#1c2a5a'; q.textAlign = 'center'; q.font = 'italic 64px "URW Chancery L", "Z003", "Bitstream Charter", Georgia, serif'; q.fillText('Firdaus.', 0, -20); q.font = 'italic 50px "URW Chancery L", "Z003", "Bitstream Charter", Georgia, serif'; q.fillText('Dua tahun.', 0, 50);
    q.font = 'italic 30px "Bitstream Charter", Georgia, serif'; q.fillStyle = '#4a4a6a'; q.fillText('— 1996', 70, 120); q.restore(); });
  const front = new T.CanvasTexture(c); front.colorSpace = T.SRGBColorSpace; front.anisotropy = 8;
  _photo = { front, back }; return _photo; }
/** a framed photo (group origin at its centre; front faces +z) */
function photoFrame() { const { front, back } = photoImages(), g = new T.Group(); const wd = K.mat(0x5a3a22, { roughness: .55 });
  for (const [w, h, x, y] of [[.36, .03, 0, .215], [.36, .03, 0, -.215], [.03, .46, -.165, 0], [.03, .46, .165, 0]]) g.add(K.mesh(new T.BoxGeometry(w, h, .025), wd, x, y, 0));
  const f = new T.Mesh(new T.PlaneGeometry(.3, .4), new T.MeshStandardMaterial({ map: front, roughness: .7 })); f.position.z = .004; g.add(f);
  const bk = new T.Mesh(new T.PlaneGeometry(.3, .4), new T.MeshStandardMaterial({ map: back, roughness: .9 })); bk.position.z = -.006; bk.rotation.set(0, PI, PI); g.add(bk);   // the back reads upright once the frame is flipped over its horizontal axis
  g.add(K.mesh(new T.BoxGeometry(.3, .4, .006), K.mat(0x3a2a1a), 0, 0, -.001)); return g; }
/** steam: soft wisps rising from a cup (animated in scene.life, smooth sine motion, no noise) */
function steam(scene, x, y, z, seed = 1) {
  const tex = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.15, 'rgba(255,255,255,.9)'); gr.addColorStop(.6, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const sg = g.createLinearGradient(0, 0, w, 0); sg.addColorStop(0, 'rgba(0,0,0,1)'); sg.addColorStop(.5, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = sg; g.fillRect(0, 0, w, h); });
  const ws = []; for (let i = 0; i < 3; i++) { const geo = new T.PlaneGeometry(.035, .22, 1, 16), m = new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: .32, depthWrite: false, side: T.DoubleSide, color: 0xfff6ec });
    m.userData.camPass = true; const w = new T.Mesh(geo, m); w.castShadow = false; w.receiveShadow = false; w.position.set(x, y + .11, z); w.rotation.y = i * 1.05 + seed; scene.add(w); ws.push({ w, base: geo.attributes.position.array.slice(), ph: i * 2.1 + seed }); }
  addLife(scene, T0 => ws.forEach(({ w, base, ph }) => { const p = w.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const yy = base[k * 3 + 1] + .11; p.array[k * 3] = base[k * 3] + Math.sin(yy * 22 - T0 * 2.2 + ph) * .012 * (yy / .22) + Math.sin(T0 * .7 + ph) * .006 * yy / .22; }
    p.needsUpdate = true; w.material.opacity = .26 + .08 * Math.sin(T0 * 1.3 + ph); w.rotation.y += 0; }));
  return ws; }
function cup(x, z, rot = 0) { const g = new T.Group(); g.position.set(x, .785, z); g.rotation.y = rot; const cm = K.mat(0xf4f0e8, { roughness: .35 });
  g.add(K.mesh(new T.CylinderGeometry(.075, .075, .008, 32), cm, 0, .004, 0));
  const body = new T.Mesh(new T.LatheGeometry([V3(0, 0, 0), V3(.032, 0, 0), V3(.04, .01, 0), V3(.044, .075, 0), V3(.041, .075, 0), V3(.037, .012, 0), V3(0, .012, 0)].map(v => new T.Vector2(v.x, v.y)), 40), cm); body.position.y = .008; body.castShadow = body.receiveShadow = true; g.add(body);
  const cf = K.mesh(new T.CylinderGeometry(.039, .039, .004, 32), K.mat(0x2a160c, { roughness: .15 }), 0, .072, 0); g.add(cf);
  const h = K.mesh(new T.TorusGeometry(.02, .005, 10, 24, PI * 1.2), cm, .05, .045, 0); h.rotation.z = -PI * .6; g.add(h); return g; }
/** the kitchen: table with two cups still steaming under a pendant lamp; the old photo on the right wall (x 3); the hall doorway in the left wall (x -3, z -.3..0.6) */
function kitchen() {
  const scene = new T.Scene(); scene.background = new T.Color(0x0a0a10);
  scene.add(new T.HemisphereLight(0xffe8cc, 0x2a2018, .28));
  const wallM = K.mat(0xd8c8a8, { roughness: .95 }), wall2 = K.mat(0xcdbb98, { roughness: .95 });
  const tex = canvasTex(256, 256, (g, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#b8a88a' : '#d8ccb0'; g.fillRect(x * 64, y * 64, 64, 64); } }, [6, 6]);
  scene.add(K.mesh(new T.BoxGeometry(6, .04, 6), new T.MeshStandardMaterial({ map: tex, roughness: .5 }), 0, -.02, 0));
  scene.add(K.mesh(new T.BoxGeometry(6, 2.8, .12), wallM, 0, 1.4, -3.0));
  scene.add(K.mesh(new T.BoxGeometry(.12, 2.8, 6), wall2, 3.0, 1.4, 0));
  scene.add(K.mesh(new T.BoxGeometry(.12, 2.8, 2.7), wall2, -3.0, 1.4, -1.65), K.mesh(new T.BoxGeometry(.12, 2.8, 2.4), wall2, -3.0, 1.4, 1.8), K.mesh(new T.BoxGeometry(.12, .7, .9), wall2, -3.0, 2.45, .15));
  scene.add(K.mesh(new T.BoxGeometry(6, 2.8, .12), wallM, 0, 1.4, 3.0)); scene.add(K.mesh(new T.BoxGeometry(6, .1, 6), K.mat(0xe8e0d0), 0, 2.85, 0));
  // the hall beyond the doorway: a dim warm lamp (it backlights whoever stands in the door)
  scene.add(K.mesh(new T.BoxGeometry(.12, 2.8, 3), K.mat(0xb8a080), -4.3, 1.4, .15)); scene.add(K.mesh(new T.BoxGeometry(1.3, .04, 3), K.mat(0x7a5a40), -3.65, -.02, .15));
  const hb = new T.Mesh(new T.SphereGeometry(.06, 16, 10), HDR(0xffc888, 5)); hb.position.set(-4.0, 2.3, .9); scene.add(hb); scene.hallLamp = hb.position.clone();
  const hl = new T.PointLight(0xffb870, 1.6, 3.5, 1.6); hl.position.set(-3.9, 2.2, .7); scene.add(hl);
  // counter along the back wall, upper cabinets, sink, kettle, the fridge
  const cab = K.mat(0x6a7a6a, { roughness: .6 }), top = K.mat(0x3a3836, { roughness: .3 });
  scene.add(K.mesh(new T.BoxGeometry(4.2, .86, .6), cab, .4, .43, -2.65), K.mesh(new T.BoxGeometry(4.3, .05, .64), top, .4, .885, -2.65));
  for (let i = 0; i < 6; i++) scene.add(K.mesh(new T.BoxGeometry(.66, .78, .02), K.mat(0x5a6a5a, { roughness: .6 }), -1.25 + i * .7, .43, -2.34));
  scene.add(K.mesh(new T.BoxGeometry(4.2, .7, .35), cab, .4, 2.15, -2.8));
  scene.add(K.mesh(new T.BoxGeometry(.5, .02, .36), K.mat(0xa8acb0, { metalness: .9, roughness: .25 }), .9, .9, -2.62));
  scene.add(cyl(.09, .1, .2, 0xd8d8dc, -.6, 1.0, -2.6, 24)); scene.add(K.mesh(new T.BoxGeometry(.7, 1.85, .7), K.mat(0xe8e8ea, { roughness: .4 }), -2.5, .925, -2.55));
  // window over the sink: night outside, one far street light (bokeh)
  scene.add(K.mesh(new T.BoxGeometry(1.0, .7, .02), K.mat(0x0c1424, { roughness: .1 }), .9, 1.5, -2.93)); scene.add(K.mesh(new T.BoxGeometry(1.06, .04, .05), K.mat(0xe8e0d0), .9, 1.15, -2.92));
  // dining table + 4 chairs, two cups, a sugar tin; the pendant lamp
  const wood = K.mat(0x7a5232, { roughness: .5 });
  scene.add(K.mesh(new T.BoxGeometry(1.5, .05, .9), wood, 0, .76, -.3)); for (const [x, z] of [[-.68, -.68], [.68, -.68], [-.68, .08], [.68, .08]]) scene.add(K.mesh(new T.BoxGeometry(.06, .74, .06), wood, x, .37, z));
  const chair = (x, z, ry) => { const c = new T.Group(); c.position.set(x, 0, z); c.rotation.y = ry; c.add(K.mesh(new T.BoxGeometry(.42, .04, .42), wood, 0, .46, 0)); for (const [a, b] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) c.add(K.mesh(new T.BoxGeometry(.04, .46, .04), wood, a, .23, b));
    c.add(K.mesh(new T.BoxGeometry(.42, .5, .04), wood, 0, .72, -.2)); scene.add(c); return c; };
  scene.chairs = [chair(-.4, -1.1, 0), chair(.4, -1.1, 0), chair(-.35, .5, PI), chair(.45, .5, PI + .35)];
  scene.cups = [cup(-.22, -.42, .4), cup(.28, -.26, -1.9)]; scene.add(...scene.cups);
  scene.cups.forEach((c, i) => steam(scene, c.position.x, .785, c.position.z, i * 3.1));
  scene.add(cyl(.06, .06, .12, 0xb83a2a, -.55, .845, -.55, 20));
  scene.add(K.mesh(new T.CylinderGeometry(.004, .004, 1.0, 8), K.mat(0x111111), 0, 2.3, -.3));
  const sh = K.mesh(new T.ConeGeometry(.26, .2, 36, 1, true), new T.MeshStandardMaterial({ color: 0x2a3a34, roughness: .5, side: T.DoubleSide }), 0, 1.72, -.3); scene.add(sh);
  const pb = new T.Mesh(new T.SphereGeometry(.07, 16, 10), HDR(0xffd8a0, 7)); pb.position.set(0, 1.64, -.3); scene.add(pb); scene.lamp = pb.position.clone();
  const pl = new T.PointLight(0xffc890, 3.4, 5, 1.5); pl.position.set(0, 1.58, -.3); pl.castShadow = true; pl.shadow.mapSize.set(2048, 2048); pl.shadow.radius = 5; pl.shadow.bias = -.002; scene.add(pl);
  // right wall: a low cabinet with a vase, the photo above it; a wall clock
  scene.add(K.mesh(new T.BoxGeometry(.4, .8, 1.0), K.mat(0x5a3e28, { roughness: .55 }), 2.78, .4, -.8));
  scene.add(cyl(.06, .08, .22, 0x3a6a8a, 2.78, .91, -1.05, 20));
  { const sp = new T.SpotLight(0xffe0b0, 6, 4, .35, .6, 1.5); sp.position.set(1.6, 2.6, -.8); sp.target.position.set(2.92, 1.5, -.8); scene.add(sp, sp.target); }
  const ph = photoFrame(); ph.position.set(2.925, 1.55, -.8); ph.rotation.y = -PI / 2; scene.add(ph); scene.photo = ph; scene.photoHome = { p: ph.position.clone(), r: ph.rotation.clone() };
  const clk = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f4f0e6'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#3a3030'; g.lineWidth = 8; g.stroke(); g.fillStyle = '#3a3030'; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; g.fillRect(128 + Math.sin(a) * 100 - 3, 128 - Math.cos(a) * 100 - 8, 6, 16); }
    g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(.35) * 55, 128 - Math.cos(.35) * 55); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(PI * .1) * 90, 128 - Math.cos(PI * .1) * 90); g.stroke(); });
  const ck = new T.Mesh(new T.CircleGeometry(.16, 40), new T.MeshStandardMaterial({ map: clk, roughness: .6 })); ck.position.set(2.935, 2.2, .6); ck.rotation.y = -PI / 2; scene.add(ck);
  return scene;
}

// ================= Kononnya Driver Grab — Episod 6: shoulder fix =================
// The arm pivots sat at y 1.38 with a shoulder ball of r .081: the ball and the shoulder capsule stood ~3 cm above the top of the
// torso (1.43), so every character wore "pads" and a raised arm made a hump over the collar. Now the pivot sits lower (1.35), the
// ball is a touch smaller and ends just under the torso top, the shoulder capsule is flush with it, and a soft slope runs from the
// neck to the shoulders. The IK reads the pivot position live, so every reach() adapts.
function shoulderFix(p) {
  const q = p.parts; if (!q || p.userData.shFixed) return p; p.userData.shFixed = true;
  for (const a of [q.armL, q.armR]) { a.position.y = 1.35; const sh = a.userData.sh; if (sh) sh.scale.setScalar(.95); }
  if (q.yoke) { q.yoke.position.y = 1.358; q.yoke.scale.set(1, .95, .97);
    const tr = new T.Mesh(new T.SphereGeometry(1, 48, 24), q.torso.material); tr.scale.set(.17, .042, .11); tr.position.set(0, 1.432, -.01); tr.castShadow = tr.receiveShadow = true; p.add(tr); }
  return p;
}
{ const W = f => (...a) => shoulderFix(f(...a));
  haziq = W(haziq); firdaus = W(firdaus); tansri = W(tansri); aina = W(aina); rina = W(rina); staffer = W(staffer); director = W(director); }

// ================= Kononnya Driver Grab — Episod 6 (Penamat) sets =================
// Rina's kitchen (fuller, with a back door onto the night yard), the sepia memories (1993 nikah, 1994, the hospital in 2016),
// Firdaus' desk, the AGM ballroom, the street outside the tower at golden hour, the inside of my old car, the cemetery at sunset.
{ const _g = guest; guest = (...a) => shoulderFix(_g(...a)); }
const SEPIA6 = 'sepia(.6) saturate(.6) contrast(1.04) brightness(1.12)';

// ---------------------------------------------------------------- new people ----------------------------------------------------------------
/** a PDRM officer: dark-blue uniform, peaked cap with a black visor and gold badge, black belt, name tag, epaulettes */
function polis(i = 0) {
  const skins = [0xb07a52, 0xc98d64, 0x9a6440], NAVY = 0x1a2648;
  const p = boy({ skin: skins[i % 3], hair: 0x0c0a08, top: NAVY, bottom: 0x141c34, shoes: 0x0a0a0c, s: i === 1 ? [1.06, 1.02, 1.06] : [1, 1, 1] }); hairSide(p.parts.head, K.mat(0x0c0a08, { roughness: .9 }));
  const h = p.parts.head, cm = K.mat(0x141c38, { roughness: .6 });
  const crown = K.mesh(new T.CylinderGeometry(.27, .25, .1, 48), cm, 0, .47, -.01); crown.scale.z = 1.06; h.add(crown);
  const band = K.mesh(new T.CylinderGeometry(.253, .253, .05, 48, 1, true), K.mat(0x0c0c10, { roughness: .4 }), 0, .405, -.01); band.scale.z = 1.06; h.add(band);
  const vis = K.mesh(new T.CylinderGeometry(.16, .16, .012, 40, 1, false, -PI / 2, PI), K.mat(0x050506, { roughness: .2, metalness: .3 }), 0, .385, .19); vis.rotation.x = .25; vis.scale.z = .75; h.add(vis);
  const bd = K.mesh(new T.CircleGeometry(.04, 24), K.mat(0xd8b050, { metalness: .9, roughness: .25 }), 0, .44, .258); h.add(bd);
  p.add(box(.54, .05, .32, 0x0c0c0e, 0, .86, 0, { roughness: .4 })); p.add(box(.07, .045, .012, 0xc8b060, 0, .86, .162, { metalness: .8, roughness: .3 }));   // belt + buckle
  p.add(box(.1, .022, .006, 0xf2f2f2, .13, 1.3, .154)); p.add(box(.05, .06, .006, 0xd8b050, -.13, 1.3, .154, { metalness: .8, roughness: .3 }));        // name tag + badge
  for (const sx of [-1, 1]) p.add(box(.1, .012, .16, 0x10182e, sx * .2, 1.432, 0));
  p.name = 'Polis ' + (i + 1); return shoulderFix(p);
}
/** Firdaus' lawyer: grey suit, glasses, receding grey hair */
function peguam() { const p = suitMan({ skin: 0xd9a27a, hair: 0x8a8884, suit: 0x4a4c52, tie: 0x2a3a5a, line: [64, 86, 132], recede: 12, glasses: true, s: [1.04, 1, 1.04] }); p.name = 'Peguam'; return shoulderFix(p); }
/** Arwah Puan Sri Zarina: a soft cream tudung, a dusty-rose baju kurung; gentle */
function puanSri() { const p = ladyDirector(0x7a8698, 0x9a5a6a, 0x5a3a44, 0xd9a882); p.name = 'Puan Sri'; return shoulderFix(p); }
/** Tan Sri thirty years ago: black hair and moustache, no glasses, a slimmer navy suit */
function youngTS() { const p = suitMan({ skin: 0xb07a56, hair: 0x16120e, suit: 0x2a2e3a, tie: 0x6a1a28, line: [64, 86, 132], top: .016, moustache: 0x1a1614, s: [1.03, 1, 1.03] }); p.name = 'Tan Sri (muda)'; return shoulderFix(p); }
/** a swaddled baby (Firdaus, a few months old) */
function babyBundle() { const g = new T.Group(); const wr = K.mat(0xf0e6d6, { roughness: .95 });
  const b = K.mesh(new T.SphereGeometry(.12, 32, 20), wr, 0, 0, 0); b.scale.set(1, .8, 1.9); g.add(b);
  const hd = K.mesh(new T.SphereGeometry(.07, 32, 20), K.mat(0xe6c2a0, { flatShading: false }), 0, .03, .21); g.add(hd);
  const hood = K.mesh(new T.SphereGeometry(.085, 32, 20, 0, 2 * PI, 0, PI * .6), wr, 0, .04, .2); hood.rotation.x = -1.2; g.add(hood); return g; }

// ---------------------------------------------------------------- small props ----------------------------------------------------------------
function jar(x, y, z, h = .16, col = 0xc8a060) { const g = new T.Group(); g.position.set(x, y, z); g.add(K.mesh(new T.CylinderGeometry(.055, .055, h, 24), new T.MeshStandardMaterial({ color: 0xe8f0f0, transparent: true, opacity: .55, roughness: .08 }), 0, h / 2, 0));
  g.add(K.mesh(new T.CylinderGeometry(.05, .05, h * .7, 24), K.mat(col, { roughness: .9 }), 0, h * .35, 0)); g.add(K.mesh(new T.CylinderGeometry(.058, .058, .025, 24), K.mat(0xb83a2a, { roughness: .5 }), 0, h + .012, 0)); return g; }
function plant(x, y, z, s = 1, col = 0x3a6a3a) { const g = new T.Group(); g.position.set(x, y, z); g.add(cyl(.1 * s, .075 * s, .17 * s, 0xa86a44, 0, .085 * s, 0, 20)); const r = rng(Math.floor(x * 97 + z * 31 + 7));
  for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI + r(), l = K.mesh(new T.SphereGeometry(.06 * s, 12, 8), K.mat(col, { roughness: .8 }), Math.cos(a) * .07 * s, (.2 + r() * .14) * s, Math.sin(a) * .07 * s); l.scale.set(.7, 1.9, .35); l.rotation.set(Math.sin(a) * .5, -a, Math.cos(a) * .5); g.add(l); } return g; }
function fruitBowl(x, y, z) { const g = new T.Group(); g.position.set(x, y, z); g.add(K.mesh(new T.SphereGeometry(.13, 32, 12, 0, 2 * PI, PI * .55, PI * .45), K.mat(0xd8d0c0, { roughness: .4, side: T.DoubleSide }), 0, .13, 0));
  for (const [dx, dz, c, s] of [[-.04, .02, 0xf0a020, .045], [.05, -.02, 0xf0a020, .045], [0, -.06, 0xc83a2a, .04], [.02, .06, 0x8ac040, .04]]) g.add(K.mesh(new T.SphereGeometry(s, 20, 14), K.mat(c, { roughness: .5 }), dx, .045 + s, dz)); return g; }
function wallCalendar(x, y, z, ry, title, sub, w = .34) { const t = canvasTex(340, 480, (g, W, H) => { g.fillStyle = '#f6f2ea'; g.fillRect(0, 0, W, H); g.fillStyle = '#b8382a'; g.fillRect(0, 0, W, 130); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 44px Inter, Arial'; g.fillText(title, W / 2, 70); g.font = '500 26px Inter, Arial'; g.fillText(sub, W / 2, 110);
    g.fillStyle = '#3a3a3a'; g.font = '500 22px Inter, Arial'; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { const n = r * 7 + c + 1; if (n <= 31) g.fillText(String(n), 30 + c * 47, 180 + r * 62); } });
  const m = new T.Mesh(new T.PlaneGeometry(w, w * 1.41), new T.MeshStandardMaterial({ map: t, roughness: .9 })); m.position.set(x, y, z); m.rotation.y = ry; return m; }
function ceilingFan(x, y, z) { const g = new T.Group(); g.position.set(x, y, z); g.add(cyl(.012, .012, .4, 0x3a3a3a, 0, -.2, 0, 8)); g.add(cyl(.09, .09, .1, 0xd8d4cc, 0, -.42, 0, 24));
  const bl = new T.Group(); bl.position.y = -.45; g.add(bl); for (let i = 0; i < 3; i++) { const b = K.mesh(new T.BoxGeometry(.55, .01, .1), K.mat(0x7a5a3a, { roughness: .6 }), Math.cos(i * 2.09) * .32, 0, Math.sin(i * 2.09) * .32); b.rotation.y = -i * 2.09; bl.add(b); } g.blades = bl; return g; }
/** a lit window plate: soft day or golden light outside (no geometry behind it) */
function dayWindow(scene, x, y, z, w, h, ry = 0, col = '#fff4dc', glow = 1.6) { const t = canvasTex(256, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, col); gr.addColorStop(1, '#f0e0c0'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(120,140,110,.35)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(i * 31 + 10, H - 20 - (i % 3) * 18, 36, 0, 7); g.fill(); } });
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: true })); m.material.color.multiplyScalar(glow); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m);
  const fr = new T.Group(); fr.position.set(x, y, z); fr.rotation.y = ry; scene.add(fr); const fm = K.mat(0xe8e2d8, { roughness: .6 });
  fr.add(K.mesh(new T.BoxGeometry(w + .08, .05, .06), fm, 0, h / 2, .02), K.mesh(new T.BoxGeometry(w + .08, .05, .06), fm, 0, -h / 2, .02), K.mesh(new T.BoxGeometry(.05, h, .06), fm, -w / 2, 0, .02), K.mesh(new T.BoxGeometry(.05, h, .06), fm, w / 2, 0, .02), K.mesh(new T.BoxGeometry(.03, h, .05), fm, 0, 0, .02)); return m; }
function curtains(scene, x, y, z, w, h, ry, col) { const cm = new T.MeshStandardMaterial({ color: col, roughness: .95, side: T.DoubleSide }); const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
  for (const s of [-1, 1]) { const ge = new T.PlaneGeometry(w * .28, h, 20, 1), p = ge.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) / (w * .28) * 18) * .03); ge.computeVertexNormals(); const c = new T.Mesh(ge, cm); c.position.set(s * (w / 2 - w * .1), 0, .06); c.castShadow = true; g.add(c); } return g; }

// ---------------------------------------------------------------- Rina's kitchen, fuller, with the back door ----------------------------------------------------------------
/** kitchen() plus: dish rack, rice cooker, jars on a shelf, fruit, a calendar, plants, a curtain, a doormat; the right wall gets a back door
 *  (opening z 1.25..2.15 at x 3) onto a dark yard where a car's tail lights leave. scene.back.open(k), scene.tail(T0) */
function kitchen6() {
  const scene = kitchen();
  const rw = scene.children.find(o => o.isMesh && o.geometry.type === 'BoxGeometry' && Math.abs(o.position.x - 3.0) < .01 && o.geometry.parameters.depth === 6); if (rw) scene.remove(rw);
  const wall2 = K.mat(0xcdbb98, { roughness: .95 });
  scene.add(K.mesh(new T.BoxGeometry(.12, 2.8, 4.25), wall2, 3.0, 1.4, -.875), K.mesh(new T.BoxGeometry(.12, 2.8, .85), wall2, 3.0, 1.4, 2.575), K.mesh(new T.BoxGeometry(.12, .7, .9), wall2, 3.0, 2.45, 1.7));
  const trimM = K.mat(0x6a4a30, { roughness: .6 }); scene.add(K.mesh(new T.BoxGeometry(.14, .06, 1.0), trimM, 3.0, 2.12, 1.7), K.mesh(new T.BoxGeometry(.14, 2.1, .05), trimM, 3.0, 1.05, 1.22), K.mesh(new T.BoxGeometry(.14, 2.1, .05), trimM, 3.0, 1.05, 2.18));
  // the door leaf: hinged at z 2.15, swings out into the yard (rotation about y), a window grille in its top half
  const dg = new T.Group(); dg.position.set(3.02, 0, 2.15); scene.add(dg);
  dg.add(K.mesh(new T.BoxGeometry(.045, 2.08, .9), K.mat(0x7a5232, { roughness: .6 }), 0, 1.04, -.45));
  dg.add(K.mesh(new T.BoxGeometry(.05, .55, .5), K.mat(0x0c1424, { roughness: .1 }), 0, 1.55, -.45)); for (let i = 0; i < 4; i++) dg.add(K.mesh(new T.BoxGeometry(.06, .55, .015), K.mat(0x2a2a2a), 0, 1.55, -.62 + i * .115));
  dg.add(K.mesh(new T.SphereGeometry(.025, 12, 8), K.mat(0xc8a860, { metalness: .9, roughness: .25 }), -.04, 1.0, -.82));
  scene.back = dg; dg.open = k => { dg.rotation.y = -1.45 * clamp(k); };
  // the yard outside: dark ground, a low wall, a hanging lamp, a car that drives off (tail lights = red HDR, its headlights sweep)
  scene.add(K.mesh(new T.BoxGeometry(12, .04, 10), K.mat(0x2a2c30, { roughness: .9 }), 9, -.03, 1.7)); { const l2 = new T.PointLight(0xffd0a0, 6, 10, 1.4); l2.position.set(6.5, 2.8, .2); scene.add(l2); const b2 = new T.Mesh(new T.SphereGeometry(.07, 12, 8), HDR(0xffd8a8, 6)); b2.position.set(6.5, 2.9, .2); scene.add(b2); }
  scene.add(K.mesh(new T.BoxGeometry(.2, 1.1, 8), K.mat(0x3a3a3c, { roughness: 1 }), 6.0, .55, 1.7));
  const yl = new T.Mesh(new T.SphereGeometry(.05, 12, 8), HDR(0xffd0a0, 6)); yl.position.set(3.3, 2.3, 1.0); scene.add(yl); scene.yardLamp = yl.position.clone(); { const l = new T.PointLight(0xffb870, 1.2, 4, 1.6); l.position.set(3.4, 2.2, 1.0); scene.add(l); }
  const car = new T.Group(); scene.add(car); const tl = []; for (const dz of [-.6, .6]) { const m = new T.Mesh(new T.BoxGeometry(.05, .08, .22), HDR(0xff2a1a, 6)); m.position.set(0, .82, dz); car.add(m); tl.push(m); }
  { const cm = K.car(0x6a6e76); cm.rotation.y = PI / 2; cm.position.x = 1.95; car.add(cm); } const tlL = new T.PointLight(0xff3020, 1.2, 3, 1.6); tlL.position.set(-.3, .8, 0); car.add(tlL);
  scene.tail = T0 => { const u = clamp((T0 - (scene.tailT0 ?? 49.0)) / 3.2); car.position.set(5.2 + 7 * u * u, 0, 1.75 - .3 * u); car.visible = u < 1; };
  scene.tail(0);
  // more life on the counter and walls
  const rack = new T.Group(); rack.position.set(1.55, .91, -2.62); scene.add(rack); rack.add(K.mesh(new T.BoxGeometry(.42, .02, .3), K.mat(0xc8ccd0, { metalness: .6, roughness: .3 }), 0, .01, 0));
  for (let i = 0; i < 6; i++) { const pl = K.mesh(new T.CylinderGeometry(.11, .11, .012, 32), K.mat([0xf4f2ee, 0xe8f0f4, 0xf2e8dc][i % 3], { roughness: .35 }), -.16 + i * .065, .12, 0); pl.rotation.z = PI / 2 - .12; rack.add(pl); }
  const rc = new T.Group(); rc.position.set(-.05, .91, -2.62); scene.add(rc); rc.add(K.mesh(new T.CylinderGeometry(.13, .14, .2, 32), K.mat(0xf2f0ea, { roughness: .35 }), 0, .1, 0)); rc.add(K.mesh(new T.SphereGeometry(.13, 32, 10, 0, 2 * PI, 0, PI / 2), K.mat(0xe8e4dc, { roughness: .35 }), 0, .2, 0)); rc.add(K.mesh(new T.BoxGeometry(.04, .02, .02), HDR(0xff4a2a, 3), .1, .14, .11));
  scene.add(K.mesh(new T.BoxGeometry(1.6, .03, .22), K.mat(0x5a3e28, { roughness: .6 }), -.6, 1.75, -2.88)); [[-1.25, 0xc8a060], [-1.05, 0x8a5a2a], [-.85, 0xe8e0d0], [-.6, 0xd84a2a], [-.35, 0x6a8a3a], [-.12, 0xc8a060]].forEach(([x, c], i) => scene.add(jar(x, 1.765, -2.88, .14 + (i % 2) * .05, c)));
  { const fl = new T.PointLight(0xffc890, .9, 4.5, 1.6); fl.position.set(1.8, 2.2, 1.3); scene.add(fl); }
  scene.add(fruitBowl(-.52, .785, -.6)); scene.add(K.mesh(new T.CylinderGeometry(.09, .09, .006, 32), K.mat(0x8a6a4a, { roughness: .6 }), -.45, .788, -.1));
  { const tc = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f4efe4'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(160,60,50,.35)'; g.lineWidth = 6; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } }, [3, 2]);
    const cl = K.mesh(new T.BoxGeometry(1.56, .006, .96), new T.MeshStandardMaterial({ map: tc, roughness: .9 }), 0, .786, -.3); scene.add(cl); }
  scene.add(wallCalendar(-2.93, 1.55, -.9, PI / 2, 'DISEMBER', '2026'));
  scene.add(plant(2.3, .91, -2.62, 1.0)); scene.add(plant(-2.7, 0, 2.6, 2.2, 0x2f5a32)); scene.add(plant(2.78, .8, -.45, .8, 0x4a7a3a));
  curtains(scene, .9, 1.48, -2.86, 1.2, .6, 0, 0xe8d8b8);
  scene.add(K.mesh(new T.BoxGeometry(.6, .01, .9), K.mat(0x6a4a3a, { roughness: 1 }), 2.6, .005, 1.7));
  for (let i = 0; i < 4; i++) { const u = K.mesh(new T.BoxGeometry(.02, .26, .05), K.mat(0x8a8e94, { metalness: .8, roughness: .3 }), 1.75 + i * .1, 1.32, -2.9); scene.add(u); }
  scene.add(K.mesh(new T.BoxGeometry(.5, .02, .03), K.mat(0x3a3a3a, { metalness: .6 }), 1.9, 1.47, -2.92));
  // fridge magnets / a child's drawing, a small radio on the cabinet
  scene.add(K.mesh(new T.PlaneGeometry(.18, .14), new T.MeshStandardMaterial({ map: canvasTex(180, 140, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e84a3a'; g.lineWidth = 6; g.beginPath(); g.arc(60, 60, 30, 0, 7); g.stroke(); g.fillStyle = '#3a7ae8'; g.fillRect(100, 40, 50, 60); }) }), -2.5, 1.3, -2.19));
  scene.add(K.mesh(new T.BoxGeometry(.22, .12, .1), K.mat(0x3a2a22, { roughness: .5 }), 2.78, .86, -1.25));
  return scene;
}

// ---------------------------------------------------------------- memories (filmed through SEPIA6) ----------------------------------------------------------------
/** a simple room with a window plate; o: { w, d, wall, floor, win: [x, y, z, w, h, ry] } */
function plainRoom(o = {}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x1a1612);
  scene.add(new T.HemisphereLight(0xfff0dc, 0x3a3026, o.hemi ?? .9));
  const W = o.w ?? 6, D = o.d ?? 6, wm = K.mat(o.wall ?? 0xd8ccb4, { roughness: .95 });
  scene.add(K.mesh(new T.BoxGeometry(W, .04, D), K.mat(o.floor ?? 0x8a6a4a, { roughness: .7 }), 0, -.02, 0));
  scene.add(K.mesh(new T.BoxGeometry(W, 2.9, .1), wm, 0, 1.45, -D / 2), K.mesh(new T.BoxGeometry(.1, 2.9, D), wm, -W / 2, 1.45, 0), K.mesh(new T.BoxGeometry(.1, 2.9, D), wm, W / 2, 1.45, 0), K.mesh(new T.BoxGeometry(W, 2.9, .1), wm, 0, 1.45, D / 2));
  scene.add(K.mesh(new T.BoxGeometry(W, .08, D), K.mat(0xeee8dc), 0, 2.92, 0));
  const sun = new T.DirectionalLight(0xffe8c8, o.sun ?? 1.8); sun.position.set(...(o.sunPos || [-3, 3.5, -4])); sun.target.position.set(0, .8, 0); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: .5, far: 20 }); sun.shadow.bias = -.0008; sun.shadow.radius = 4;
  return scene;
}
/** the 1993 marriage certificate (a plane, upright) */
function nikahCert(w = .21) { return new T.Mesh(new T.PlaneGeometry(w, w * 1.38), new T.MeshStandardMaterial({ map: canvasTex(420, 580, (g, w, h) => { g.fillStyle = '#f2ead8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a6a4a'; g.lineWidth = 8; g.strokeRect(16, 16, w - 32, h - 32);
    g.fillStyle = '#1e3a2a'; g.textAlign = 'center'; g.font = '800 30px Inter, Arial'; g.fillText('SURAT PERAKUAN', w / 2, 90); g.fillText('NIKAH', w / 2, 128); g.font = '500 20px Inter, Arial'; g.fillStyle = '#444'; g.fillText('Kuala Lumpur · 1993', w / 2, 168);
    g.textAlign = 'left'; g.font = '600 18px Inter, Arial'; [['Suami', 'HASHIM'], ['Isteri', 'RINA']].forEach(([a, b], i) => { g.fillStyle = '#666'; g.fillText(a, 50, 240 + i * 90); g.fillStyle = '#111'; g.font = '800 30px Inter, Arial'; g.fillText(b, 50, 278 + i * 90); g.font = '600 18px Inter, Arial'; });
    g.strokeStyle = '#2a3a6a'; g.lineWidth = 3; g.beginPath(); g.moveTo(240, 500); g.bezierCurveTo(270, 460, 300, 530, 340, 480); g.stroke(); }), roughness: .9, side: T.DoubleSide })); }
/** 1993: a small office, mid-morning. Two chairs at a wooden desk; on it the marriage certificate and a ring box */
function nikahRoom() {
  const scene = plainRoom({ wall: 0xd8d0b8, floor: 0x7a5a3a, sunPos: [-2.5, 3, -4] });
  dayWindow(scene, -1.2, 1.6, -2.94, 1.3, 1.0); curtains(scene, -1.2, 1.65, -2.92, 1.6, 1.15, 0, 0xc8b89a);
  { const fl = new T.PointLight(0xfff0dc, 1.6, 4, 1.5); fl.position.set(0, 1.7, -1.5); scene.add(fl); }
  const wood = K.mat(0x6a4428, { roughness: .5 });
  scene.add(K.mesh(new T.BoxGeometry(1.5, .05, .8), wood, 0, .76, -.8)); for (const [x, z] of [[-.7, -1.15], [.7, -1.15], [-.7, -.45], [.7, -.45]]) scene.add(K.mesh(new T.BoxGeometry(.06, .74, .06), wood, x, .37, z));
  scene.add(K.mesh(new T.BoxGeometry(1.4, .6, .02), wood, 0, .45, -1.18));
  const chair = (x, z, ry) => { const c = new T.Group(); c.position.set(x, 0, z); c.rotation.y = ry; c.add(K.mesh(new T.BoxGeometry(.44, .05, .44), wood, 0, .46, 0)); for (const [a, b] of [[-.19, -.19], [.19, -.19], [-.19, .19], [.19, .19]]) c.add(K.mesh(new T.BoxGeometry(.04, .46, .04), wood, a, .23, b)); c.add(K.mesh(new T.BoxGeometry(.44, .55, .04), wood, 0, .74, .21)); scene.add(c); return c; };
  scene.chairs = [chair(-.53, -.1, 0), chair(.53, -.1, 0)];
  const cert = nikahCert(); cert.rotation.x = -PI / 2; cert.rotation.z = .25; cert.position.set(-.62, .788, -.62); scene.add(cert); scene.cert = cert;
  const rb = new T.Group(); rb.position.set(.3, .785, -.66); scene.add(rb); rb.add(K.mesh(new T.BoxGeometry(.07, .045, .07), K.mat(0x8a1a2a, { roughness: .6 }), 0, .0225, 0)); const lid = K.mesh(new T.BoxGeometry(.07, .03, .012), K.mat(0x8a1a2a, { roughness: .6 }), 0, .07, -.03); lid.rotation.x = -.9; rb.add(lid);
  const ring = K.mesh(new T.TorusGeometry(.014, .0035, 10, 32), K.mat(0xe8c060, { metalness: .95, roughness: .15 }), 0, .055, 0); ring.rotation.x = -.5; rb.add(ring); scene.ring = rb;
  scene.add(K.mesh(new T.BoxGeometry(.18, .03, .12), K.mat(0x2a2a2a), .55, .8, -1.0)); scene.add(cyl(.03, .03, .1, 0x3a5a8a, -.55, .84, -1.0, 16));
  scene.add(wallCalendar(1.4, 1.7, -2.94, 0, 'MAC', '1993')); scene.add(K.mesh(new T.BoxGeometry(.5, 1.2, .4), K.mat(0x8a8a84, { metalness: .4, roughness: .5 }), 2.4, .6, -2.7));
  const fan = ceilingFan(0, 2.88, -.5); scene.add(fan); scene.fan = fan; addLife(scene, T0 => { fan.blades.rotation.y = T0 * 6; });
  return scene;
}
/** 1994: Puan Sri's dressing room; a drawer pulled open, a framed wedding photo, warm afternoon */
function puanSriRoom() {
  const scene = plainRoom({ wall: 0xe8dcc8, floor: 0x9a7a5a, sunPos: [3, 3, -3], sun: 2.0 });
  dayWindow(scene, 1.4, 1.6, -2.94, 1.4, 1.2, 0, '#fff0d0', 1.9); curtains(scene, 1.4, 1.65, -2.92, 1.8, 1.35, 0, 0xe8d0c0);
  const wood = K.mat(0x4a2e1c, { roughness: .45 });
  scene.add(K.mesh(new T.BoxGeometry(1.2, .8, .48), wood, -1.0, .4, -2.7)); const dr = K.mesh(new T.BoxGeometry(1.0, .18, .44), K.mat(0x5a3a24, { roughness: .45 }), -1.0, .62, -2.42); scene.add(dr); scene.drawer = dr;
  scene.add(K.mesh(new T.BoxGeometry(.9, 1.0, .04), new T.MeshStandardMaterial({ color: 0xd8e0e8, metalness: .9, roughness: .05 }), -1.0, 1.4, -2.92));
  scene.add(frame(.26, .32, 0x3a2418)); scene.children.slice(-1)[0].position.set(-.6, .93, -2.8);
  scene.add(K.mesh(new T.BoxGeometry(1.8, .5, 2.0), K.mat(0xe8e0d4, { roughness: .9 }), 1.5, .25, .4)); scene.add(K.mesh(new T.BoxGeometry(1.8, .12, 2.0), K.mat(0xb88a8a, { roughness: .9 }), 1.5, .56, .4));
  scene.add(plant(-2.6, 0, -2.5, 2.4));
  return scene;
}
/** a little flat in 1994: a window with rain-grey light, a cot, a fan; the door on the left wall */
function flat94() {
  const scene = plainRoom({ wall: 0xc8c0b0, floor: 0x6a5a4a, hemi: .7, sun: 1.0, sunPos: [-3, 3, -4] });
  dayWindow(scene, -.6, 1.55, -2.94, 1.2, 1.1, 0, '#dfe4ea', 1.4); curtains(scene, -.6, 1.6, -2.92, 1.5, 1.25, 0, 0xa8a090);
  const cot = new T.Group(); cot.position.set(1.4, 0, -2.2); scene.add(cot); const cw = K.mat(0xe8e0d0, { roughness: .7 }); cot.add(K.mesh(new T.BoxGeometry(1.0, .06, .6), cw, 0, .45, 0)); for (let i = 0; i < 11; i++) cot.add(K.mesh(new T.CylinderGeometry(.012, .012, .5, 8), cw, -.48 + i * .096, .72, .29));
  scene.add(K.mesh(new T.BoxGeometry(.05, 2.1, .9), K.mat(0x6a4a30, { roughness: .6 }), -2.94, 1.05, 1.0));
  const fan = ceilingFan(0, 2.88, 0); scene.add(fan); addLife(scene, T0 => { fan.blades.rotation.y = T0 * 5; });
  scene.add(wallCalendar(2.94, 1.6, .4, -PI / 2, 'OGOS', '1994'));
  return scene;
}
/** 2016: a private hospital room. o.night: 9 p.m. (the lamp on, the city outside), else morning sun. bed head at z -2.3 against the back wall */
function hospital(o = {}) {
  const night = !!o.night, scene = plainRoom({ wall: 0xdfe4e2, floor: 0xb8bcb8, hemi: night ? .45 : .95, sun: night ? 0 : 2.1, sunPos: [3.5, 3, -2] });
  if (night) { scene.background = new T.Color(0x05070d); const pl = nightCity(scene, 23, { ry: -PI / 2, n: 40 }); pl.position.set(42, 9, 0); }
  // window on the right wall
  if (!night) dayWindow(scene, 2.94, 1.6, -.8, 1.8, 1.3, -PI / 2, '#fff6e0', 2.0);
  else { const g = new T.Mesh(new T.PlaneGeometry(1.8, 1.3), new T.MeshBasicMaterial({ color: 0x0a1020 })); g.position.set(2.94, 1.6, -.8); g.rotation.y = -PI / 2; scene.add(g); }
  curtains(scene, 2.9, 1.65, -.8, 2.4, 1.5, -PI / 2, 0xa8c0c0);
  // bed: frame, mattress, raised back, rails, white sheet
  const bed = new T.Group(); bed.position.set(0, 0, -1.4); scene.add(bed); scene.bed = bed; const mt = K.mat(0xc8ccd0, { metalness: .6, roughness: .35 });
  bed.add(K.mesh(new T.BoxGeometry(1.0, .3, 2.1), mt, 0, .45, 0)); bed.add(K.mesh(new T.BoxGeometry(.95, .16, 2.0), K.mat(0xf4f6f6, { roughness: .9 }), 0, .68, .05));
  const back = K.mesh(new T.BoxGeometry(.95, .8, .1), K.mat(0xf4f6f6, { roughness: .9 }), 0, 1.12, -.84); back.rotation.x = -.12; bed.add(back);
  bed.add(K.mesh(new T.BoxGeometry(.8, .5, .07), K.mat(0xffffff, { roughness: .95 }), 0, 1.3, -.77));
  { const bl = K.mesh(new T.BoxGeometry(1.0, .22, 1.3), K.mat(0xd8e8ec, { roughness: .95 }), 0, .86, .35); bed.add(bl); bed.add(K.mesh(new T.BoxGeometry(1.02, .05, .16), K.mat(0xf6f8f8, { roughness: .95 }), 0, .985, -.22)); }
  for (const sx of [-1, 1]) { bed.add(K.mesh(new T.BoxGeometry(.03, .22, .9), mt, sx * .52, .84, .3)); }
  bed.add(K.mesh(new T.BoxGeometry(1.0, .75, .05), mt, 0, .6, -1.05)); for (const [x, z] of [[-.42, -.95], [.42, -.95], [-.42, .95], [.42, .95]]) bed.add(K.mesh(new T.CylinderGeometry(.04, .04, .06, 12), K.mat(0x2a2a2a), x, .03, z));
  // over-bed table (for the will), drip stand, monitor, side cabinet with flowers, a visitor chair, clock and calendar
  const tb = new T.Group(); tb.position.set(-.18, 0, -1.35); scene.add(tb); scene.otable = tb; tb.add(K.mesh(new T.BoxGeometry(.8, .03, .38), K.mat(0xe8e2d6, { roughness: .5 }), 0, 1.02, 0)); tb.add(K.mesh(new T.BoxGeometry(.05, 1.0, .05), mt, -.42, .5, 0)); tb.add(K.mesh(new T.BoxGeometry(.5, .04, .4), mt, -.42, .02, 0));
  const iv = new T.Group(); iv.position.set(.85, 0, -2.25); scene.add(iv); iv.add(cyl(.012, .012, 1.9, 0xc8ccd0, 0, .95, 0, 8)); iv.add(cyl(.2, .2, .03, 0x6a6e72, 0, .02, 0, 20)); iv.add(K.mesh(new T.BoxGeometry(.11, .18, .03), new T.MeshStandardMaterial({ color: 0xe8f4f8, transparent: true, opacity: .7, roughness: .1 }), .1, 1.75, 0));
  const mon = new T.Group(); mon.position.set(.8, 1.7, -2.78); scene.add(mon); scene.add(K.mesh(new T.BoxGeometry(.06, .06, .14), K.mat(0x3a3e42, { metalness: .5 }), .8, 1.7, -2.88)); mon.add(K.mesh(new T.BoxGeometry(.4, .3, .08), K.mat(0x2a2e32, { roughness: .4 })));
  const mtex = canvasTex(400, 300, () => {}), mg = mtex.image.getContext('2d'); const ms = new T.Mesh(new T.PlaneGeometry(.34, .24), new T.MeshBasicMaterial({ map: mtex })); ms.position.z = .042; mon.add(ms);
  scene.monitor = T0 => { mg.fillStyle = '#04120c'; mg.fillRect(0, 0, 400, 300); mg.strokeStyle = '#3aff7a'; mg.lineWidth = 4; mg.beginPath(); for (let x = 0; x < 400; x += 2) { const ph = (x / 400 * 3 + T0 * .9) % 1, y = 120 - (ph > .48 && ph < .52 ? 60 * Math.sin((ph - .48) / .04 * PI) : 0); x ? mg.lineTo(x, y) : mg.moveTo(x, y); } mg.stroke();
    mg.fillStyle = '#3aff7a'; mg.font = '700 52px Inter, Arial'; mg.fillText('72', 30, 250); mg.fillStyle = '#4ac8ff'; mg.fillText('96%', 220, 250); mtex.needsUpdate = true; };
  scene.monitor(0);
  scene.add(K.mesh(new T.BoxGeometry(.45, .7, .45), K.mat(0xe8e2d6, { roughness: .5 }), -1.0, .35, -2.3));
  const vase = cyl(.06, .05, .2, 0xd8e4ec, -1.0, .8, -2.3, 20); scene.add(vase); for (let i = 0; i < 7; i++) { const a = i * .9; scene.add(K.mesh(new T.SphereGeometry(.045, 14, 10), K.mat([0xf2f2f2, 0xf0d050, 0xe86a8a][i % 3], { roughness: .7 }), -1.0 + Math.cos(a) * .06, 1.0 + (i % 3) * .03, -2.3 + Math.sin(a) * .06)); }
  const vc = new T.Group(); vc.position.set(-1.3, 0, -.6); vc.rotation.y = PI / 2 + .4; scene.add(vc); const vm = K.mat(0x5a7a8a, { roughness: .7 }); vc.add(K.mesh(new T.BoxGeometry(.5, .08, .5), vm, 0, .46, 0)); vc.add(K.mesh(new T.BoxGeometry(.5, .5, .08), vm, 0, .75, -.22)); for (const [a, b] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) vc.add(K.mesh(new T.BoxGeometry(.04, .44, .04), K.mat(0x3a3a3a), a, .22, b)); scene.vchair = vc;
  const clk = canvasTex(256, 256, () => {}), cg = clk.image.getContext('2d'); const ck = new T.Mesh(new T.CircleGeometry(.17, 40), new T.MeshBasicMaterial({ map: clk })); ck.position.set(-2.94, 2.2, -.9); ck.rotation.y = PI / 2; scene.add(ck);
  scene.clock = (hh, mm) => { cg.fillStyle = '#f8f6f0'; cg.beginPath(); cg.arc(128, 128, 124, 0, 7); cg.fill(); cg.strokeStyle = '#2a2a2a'; cg.lineWidth = 8; cg.stroke(); cg.fillStyle = '#2a2a2a'; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; cg.fillRect(128 + Math.sin(a) * 100 - 3, 128 - Math.cos(a) * 100 - 9, 6, 18); }
    const ha = (hh % 12 + mm / 60) / 12 * 2 * PI, ma = mm / 60 * 2 * PI; cg.lineCap = 'round'; cg.lineWidth = 10; cg.beginPath(); cg.moveTo(128, 128); cg.lineTo(128 + Math.sin(ha) * 58, 128 - Math.cos(ha) * 58); cg.stroke(); cg.lineWidth = 6; cg.beginPath(); cg.moveTo(128, 128); cg.lineTo(128 + Math.sin(ma) * 92, 128 - Math.cos(ma) * 92); cg.stroke(); clk.needsUpdate = true; };
  scene.clock(night ? 21 : 9, 0);
  const cal = canvasTex(300, 400, (g, w, h) => { g.fillStyle = '#f6f2ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a6a8a'; g.fillRect(0, 0, w, 90); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 38px Inter, Arial'; g.fillText('DISEMBER 2016', w / 2, 60); g.fillStyle = '#b8382a'; g.font = '900 170px Inter, Arial'; g.fillText('25', w / 2, 270); g.fillStyle = '#555'; g.font = '600 34px Inter, Arial'; g.fillText('AHAD', w / 2, 340); });
  const cm = new T.Mesh(new T.PlaneGeometry(.3, .4), new T.MeshStandardMaterial({ map: cal, roughness: .9 })); cm.position.set(-2.94, 1.55, -.45); cm.rotation.y = PI / 2; scene.add(cm); scene.cal = cm;
  const lamp = new T.Mesh(new T.BoxGeometry(.5, .04, .12), HDR(0xfff0dc, night ? 3 : 1)); lamp.position.set(0, 1.9, -2.42); scene.add(lamp); scene.lamp = lamp.position.clone();
  { const fl = new T.PointLight(0xfff0e0, night ? 1.1 : 1.4, 5, 1.6); fl.position.set(.7, 1.75, -.2); scene.add(fl); }
  if (night) { const l = new T.PointLight(0xffe0c0, 2.2, 4, 1.6); l.position.set(0, 1.8, -2.0); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.radius = 5; l.shadow.bias = -.003; scene.add(l); const ml = new T.PointLight(0x7a90d0, .8, 5, 1.6); ml.position.set(2.4, 1.8, -.8); scene.add(ml); }
  return scene;
}
/** someone half sitting up in the hospital bed (bed group at z -1.4; the backrest slope) */
function bedRecline(p, scene) { const b = scene.bed; P.reset(p); p.position.set(b.position.x, -.06, b.position.z - .42); p.baseY = -.06; p.rotation.set(0, 0, 0); K.sit(p); p.parts.torso.rotation.x = 0; p.rotation.x = -.38; p.parts.head.rotation.x = .3; }

// ---------------------------------------------------------------- Firdaus' desk: the certificate being edited ----------------------------------------------------------------
/** the laptop screen: an image editor with the death certificate; at T0 >= t0 the "5" of 25 is selected and retyped as "4" */
function editorTex(t0) { return screenTex((g, T0) => { const W = SCW, H = SCH; g.fillStyle = '#1e1f24'; g.fillRect(0, 0, W, H); g.fillStyle = '#2c2d33'; g.fillRect(0, 0, W, 70); g.fillStyle = '#c8c8cc'; g.font = '500 24px Inter, Arial'; g.fillText('sijil_kematian_scan.jpg  —  Edit', 20, 46);
  g.save(); g.translate(40, 110); const s = (W - 80) / 500; g.scale(s, s); g.save(); g.translate(0, 0); drawCertEdit(g, T0, t0); g.restore(); g.restore(); }); }
function drawCertEdit(g, T0, t0) { drawCert(g, 0, 0, 500, 0); const u = clamp((T0 - t0) / .6), v = clamp((T0 - t0 - .9) / .3);
  // cover the printed date and draw it ourselves so the 5 can become a 4
  g.fillStyle = '#f1ede2'; g.fillRect(40, 336, 420, 40); g.fillStyle = '#1a2230'; g.font = '900 30px Inter, Arial'; const pre = '2', dig = v > .5 ? '4' : '5', post = ' DISEMBER 2016'; g.fillText(pre, 46, 364); const x1 = 46 + g.measureText(pre).width;
  if (u > 0 && v < 1) { g.fillStyle = `rgba(60,120,255,${.55 * u})`; g.fillRect(x1 - 2, 336, g.measureText('5').width + 4, 36); g.fillStyle = '#fff'; }
  g.fillStyle = u > 0 && v < .5 ? '#ffffff' : '#1a2230'; g.fillText(dig, x1, 364); g.fillStyle = '#1a2230'; g.fillText(post, x1 + g.measureText(dig).width, 364);
  if (u > 0) { const bl = Math.floor(T0 * 2.2) % 2; if (bl) { g.fillStyle = '#ff4a4a'; g.fillRect(x1 + g.measureText(dig).width + 1, 338, 3, 32); } } }

// ---------------------------------------------------------------- the AGM ballroom ----------------------------------------------------------------
/** the screen behind the stage: 'title' | 'video' (my viral clip) | 'ceo' | 'transfers' (RM40 juta into FH Capital) */
function agmScreenTex() { const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const g = c.getContext('2d'); let last = '';
  t.draw = (mode, T0, a = 1) => { const key = mode + Math.round(T0 * 15); if (key === last) return; last = key; const W = 1280, H = 720;
    if (mode === 'title') { const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#0e1a33'); gr.addColorStop(1, '#2a1a33'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = '#d8b060'; g.textAlign = 'center'; g.font = '800 46px Inter, Arial'; g.fillText('MESYUARAT AGUNG TAHUNAN KE-31', W / 2, 300); g.fillStyle = '#fff'; g.font = '900 96px Inter, Arial'; g.fillText('TERAJU HOLDINGS', W / 2, 410); g.font = '500 36px Inter, Arial'; g.fillStyle = '#c8c8d0'; g.fillText('27 Disember 2026 · Kuala Lumpur', W / 2, 480); g.textAlign = 'left'; }
    else if (mode === 'video') { const im = clipImage(); g.filter = 'blur(18px) brightness(.55)'; g.drawImage(im, 0, -300, W, W * 1.4); g.filter = 'none'; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, W, H); g.drawImage(im, W / 2 - 230, 14, 460, 644); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.strokeRect(W / 2 - 230, 14, 460, 644); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, H - 90, W, 90); g.fillStyle = '#ff4a5a'; g.font = '800 40px Inter, Arial'; g.fillText('▶ 1,0J tontonan', 40, H - 32); g.fillStyle = '#fff'; g.font = '600 34px Inter, Arial'; g.fillText('"Anak Tan Sri menyamar jadi driver…"', 400, H - 32); }
    else if (mode === 'ceo') { g.fillStyle = '#0e1a33'; g.fillRect(0, 0, W, H); g.fillStyle = '#d8b060'; g.textAlign = 'center'; g.font = '700 44px Inter, Arial'; g.fillText('KETUA PEGAWAI EKSEKUTIF BAHARU', W / 2, 290); g.fillStyle = '#fff'; g.font = '900 110px Inter, Arial'; g.fillText('FIRDAUS HASHIM', W / 2, 420); g.font = '600 40px Inter, Arial'; g.fillStyle = '#7ad89a'; g.fillText('DILULUSKAN · 7 UNDI', W / 2, 500); g.textAlign = 'left'; }
    else if (mode === 'transfers') { g.fillStyle = '#0a0c12'; g.fillRect(0, 0, W, H); g.fillStyle = '#ff4a4a'; g.font = '800 40px Inter, Arial'; g.fillText('PINDAHAN DANA SYARIKAT · 2024–2026', 60, 80); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(60, 104, W - 120, 3);
      const rows = [['14/03/2024', 'FH CAPITAL SDN BHD', '6,500,000.00'], ['02/09/2024', 'FH CAPITAL SDN BHD', '8,200,000.00'], ['11/01/2025', 'FH CAPITAL SDN BHD', '9,750,000.00'], ['27/06/2025', 'FH CAPITAL SDN BHD', '7,300,000.00'], ['19/02/2026', 'FH CAPITAL SDN BHD', '8,250,000.00']];
      rows.forEach(([d, n, v], i) => { const k = clamp((T0 - (t.t0 || 0) - i * .25) / .3); if (k <= 0) return; g.globalAlpha = k; const y = 170 + i * 76; g.fillStyle = '#9aa0ac'; g.font = '500 32px "DejaVu Sans Mono", monospace'; g.fillText(d, 60, y); g.fillStyle = '#fff'; g.font = '700 34px Inter, Arial'; g.fillText(n, 330, y); g.fillStyle = '#ff6a5a'; g.font = '700 34px "DejaVu Sans Mono", monospace'; g.fillText('RM ' + v, 830, y); g.globalAlpha = 1; });
      const k = clamp((T0 - (t.t0 || 0) - 1.6) / .4); g.globalAlpha = k; g.fillStyle = 'rgba(255,60,60,.16)'; g.fillRect(40, 560, W - 80, 120); g.fillStyle = '#fff'; g.font = '600 30px Inter, Arial'; g.fillText('Pengarah tunggal FH Capital: FIRDAUS HASHIM', 70, 610); g.fillStyle = '#ff4a4a'; g.font = '900 54px Inter, Arial'; g.fillText('JUMLAH  RM 40,000,000', 70, 664); g.globalAlpha = 1; }
    t.needsUpdate = true; };
  return t; }
/** the ballroom set up for the AGM. Stage at the front (z -8.5) with the board table, podium and screen; rows of shareholders; the back doors (z +9) */
const AGM = { pod: [5.0, -7.3], door: [0, 9.0] };
function agmHall(o = {}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x0c0a0e); scene.fog = new T.Fog(0x0c0a0e, 16, 40);
  scene.add(new T.HemisphereLight(0xffe8d0, 0x2a1c18, .7)); scene.add(new T.AmbientLight(0xfff0e0, .12));
  const key = new T.DirectionalLight(0xfff0e0, 1.2); key.position.set(4, 9, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 4; key.shadow.bias = -.0006; Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 30 }); scene.add(key);
  const fl = K.mesh(new T.PlaneGeometry(22, 22), new T.MeshStandardMaterial({ map: carpetTex(), roughness: .95 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  const WC = 0x3a2c28; scene.add(box(22, 7, .3, WC, 0, 3.5, -10.6)); scene.add(box(.3, 7, 22, WC, -8.5, 3.5, 0)); scene.add(box(.3, 7, 22, WC, 8.5, 3.5, 0)); scene.add(box(8.8, 7, .3, WC, -6.6, 3.5, 9.6), box(8.8, 7, .3, WC, 6.6, 3.5, 9.6), box(4.4, 4, .3, WC, 0, 5.0, 9.6)); scene.add(box(22, .3, 22, 0x1c1416, 0, 6.6, 0));
  for (const sx of [-1, 1]) for (let z = -7; z <= 7; z += 3.5) { scene.add(box(.06, 4.6, .8, 0x5a4234, sx * 8.32, 2.6, z)); const sc = glowSprite(1.0, '255,200,140', .5); sc.position.set(sx * 8.2, 2.7, z + 1.6); scene.add(sc); scene.add(box(.08, .3, .18, 0xd8b060, sx * 8.3, 2.7, z + 1.6, { metalness: .7, roughness: .3 })); }
  // stage, skirt, steps
  scene.add(box(12, .6, 3.6, 0x221618, 0, .3, -8.6)); scene.add(box(12.1, .04, 3.64, 0xd8b060, 0, .6, -8.6, { metalness: .7, roughness: .3 }));
  for (let i = 0; i < 2; i++) scene.add(box(1.4, .2, .35, 0x2a1c1e, 4.8, .1 + i * .2, -6.62 + .35 - i * .35));
  // backdrop: big screen in the middle, banner wings
  const scr = agmScreenTex(); scr.draw('title', 0); scene.screen = scr;
  const sm = new T.Mesh(new T.PlaneGeometry(5.6, 3.15), new T.MeshBasicMaterial({ map: scr, toneMapped: true })); sm.material.color.setScalar(1.25); sm.position.set(0, 3.25, -10.4); scene.add(sm); scene.screenMesh = sm;
  scene.add(box(5.8, 3.35, .06, 0x111114, 0, 3.25, -10.44));
  const ban = canvasTex(1024, 1536, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a2a4a'); gr.addColorStop(1, '#0e1628'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8b060'; g.lineWidth = 14; g.strokeRect(40, 40, w - 80, h - 80);
    g.fillStyle = '#d8b060'; g.textAlign = 'center'; g.font = '900 150px Inter, Arial'; g.fillText('T', w / 2, 520); g.beginPath(); g.arc(w / 2, 470, 180, 0, 7); g.lineWidth = 12; g.stroke(); g.fillStyle = '#fff'; g.font = '800 92px Inter, Arial'; g.fillText('TERAJU', w / 2, 860); g.fillText('HOLDINGS', w / 2, 970); g.font = '500 52px Inter, Arial'; g.fillStyle = '#c8c8d0'; g.fillText('BERHAD', w / 2, 1060); });
  for (const sx of [-1, 1]) { const b = new T.Mesh(new T.PlaneGeometry(2.0, 3.0), new T.MeshStandardMaterial({ map: ban, roughness: .8 })); b.position.set(sx * 4.4, 3.1, -10.42); scene.add(b); }
  // board table on the stage, draped, with nine chairs, name plates, mics, water
  const tbl = new T.Group(); tbl.position.set(0, .6, -8.0); scene.add(tbl); tbl.add(K.mesh(new T.BoxGeometry(8.2, .05, .9), K.mat(0xf4efe6, { roughness: .8 }), 0, .76, 0)); tbl.add(K.mesh(new T.BoxGeometry(8.2, .74, .02), K.mat(0x1a2a4a, { roughness: .8 }), 0, .38, .45));
  tbl.add(K.mesh(new T.BoxGeometry(8.2, .06, .03), K.mat(0xd8b060, { metalness: .7, roughness: .3 }), 0, .72, .465));
  scene.seats = []; const xs = [-3.6, -2.7, -1.8, -.9, 0, .9, 1.8, 2.7, 3.6];
  xs.forEach((x, i) => { const ch = officeChair(i === 4); ch.position.set(x, .6, -8.65); scene.add(ch); scene.seats.push(ch);
    tbl.add(K.mesh(new T.BoxGeometry(.3, .09, .03), K.mat(0x111114), x, .82, .3)); const mc = new T.Group(); mc.position.set(x + .18, .785, .15); tbl.add(mc); mc.add(cyl(.004, .004, .3, 0x18181c, 0, .15, 0, 6)); mc.add(cyl(.04, .04, .015, 0x18181c, 0, .008, 0, 16)); mc.children[0].rotation.x = -.4;
    tbl.add(K.mesh(new T.CylinderGeometry(.03, .025, .12, 16), new T.MeshStandardMaterial({ color: 0xe8f0f8, transparent: true, opacity: .45, roughness: .05 }), x - .22, .84, .1)); });
  // podium
  const pod = new T.Group(); pod.position.set(AGM.pod[0], .6, AGM.pod[1]); pod.rotation.y = -.5; scene.add(pod); scene.pod = pod; pod.add(K.mesh(new T.BoxGeometry(.7, 1.1, .45), K.mat(0x3a2418, { roughness: .5 }), 0, .55, 0)); pod.add(K.mesh(new T.BoxGeometry(.75, .04, .5), K.mat(0x2a1a12), 0, 1.12, -.02));
  pod.add(K.mesh(new T.PlaneGeometry(.5, .3), new T.MeshStandardMaterial({ map: canvasTex(256, 150, (g, w, h) => { g.fillStyle = '#d8b060'; g.font = '900 90px Inter, Arial'; g.textAlign = 'center'; g.fillText('T', w / 2, 110); }), transparent: true }), 0, .75, .231));
  { const mc = cyl(.005, .005, .35, 0x18181c, .1, 1.3, .1, 6); mc.rotation.x = -.5; pod.add(mc); }
  // stage lights: two warm spots + a cool rim, and the HDR lamps of the trusses (bokeh/flare)
  const sp = new T.SpotLight(0xfff0d8, 90, 18, .5, .6, 1.3); sp.position.set(0, 6.2, -2.5); sp.target.position.set(0, .8, -8.2); sp.castShadow = true; sp.shadow.mapSize.set(2048, 2048); sp.shadow.bias = -.0008; scene.add(sp, sp.target);
  const sp2 = new T.SpotLight(0xffe0c0, 40, 14, .35, .6, 1.3); sp2.position.set(5, 6, -4); sp2.target.position.set(AGM.pod[0], 1.2, AGM.pod[1]); scene.add(sp2, sp2.target);
  scene.truss = []; for (let i = -4; i <= 4; i++) { const b = new T.Mesh(new T.SphereGeometry(.09, 12, 8), HDR(0xfff0d8, 5)); b.position.set(i * 1.25, 6.1, -5.6); scene.add(b); scene.truss.push(b.position.clone()); }
  scene.add(box(11, .12, .12, 0x2a2a2e, 0, 6.2, -5.6, { metalness: .6, roughness: .4 }));
  // chandeliers over the audience
  for (const [x, z] of [[-3.5, -1], [3.5, -1], [-3.5, 5], [3.5, 5]]) { const ch = new T.Group(); ch.position.set(x, 5.7, z); scene.add(ch); ch.add(cyl(.01, .01, .8, 0xd8b060, 0, .4, 0, 6));
    for (let k = 0; k < 3; k++) { const ring = K.mesh(new T.TorusGeometry(.5 - k * .14, .02, 8, 40), K.mat(0xd8b060, { metalness: .8, roughness: .2 }), 0, -k * .2, 0); ring.rotation.x = PI / 2; ch.add(ring);
      for (let i = 0; i < 12 - k * 3; i++) { const a = i / (12 - k * 3) * 2 * PI; ch.add(K.mesh(new T.OctahedronGeometry(.045, 0), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe0b0, emissiveIntensity: 1.4, roughness: 0, metalness: .2 }), Math.cos(a) * (.5 - k * .14), -k * .2 - .06, Math.sin(a) * (.5 - k * .14))); } }
    const gs = glowSprite(2.2, '255,220,170', .45); gs.position.y = -.25; ch.add(gs); const pl = new T.PointLight(0xffd8a8, 7, 9, 1.4); pl.position.set(x, 5.0, z); scene.add(pl); }
  // rows of chairs, the aisle at x 0; shareholders seated (skip the seats the story needs)
  scene.rowSeats = []; const cm = K.mat(0x7a1a24, { roughness: .7 }), gm = K.mat(0xc8a050, { metalness: .7, roughness: .3 });
  for (let r = 0; r < 8; r++) for (const side of [-1, 1]) for (let c = 0; c < 6; c++) { const x = side * (1.05 + c * .62), z = -4.6 + r * 1.15; const g = new T.Group(); g.position.set(x, 0, z); scene.add(g);
    g.add(K.mesh(new T.BoxGeometry(.48, .07, .46), cm, 0, .46, 0)); g.add(K.mesh(new T.BoxGeometry(.48, .52, .06), cm, 0, .76, .22)); for (const [a, b] of [[-.2, -.18], [.2, -.18], [-.2, .18], [.2, .18]]) g.add(K.mesh(new T.CylinderGeometry(.012, .012, .44, 8), gm, a, .22, b)); scene.rowSeats.push({ x, z, r, side, c }); }
  // the back doors (double, open inward at o.doors 0..1) with the lobby blazing behind
  lobby6(scene);
  scene.add(box(4.6, .25, .4, 0xd8b060, 0, 3.05, 9.55, { metalness: .7, roughness: .3 })); scene.add(box(4, .04, 1.2, 0x8a6a4a, 0, .0, 10.2)); scene.doors = []; for (const s of [-1, 1]) { const d = new T.Group(); d.position.set(s * 2.18, 0, 9.5); scene.add(d); d.add(K.mesh(new T.BoxGeometry(2.14, 2.95, .08), K.mat(0x5a3a28, { roughness: .5 }), -s * 1.08, 1.475, 0)); for (const yy of [.7, 2.2]) d.add(K.mesh(new T.BoxGeometry(1.7, .5, .02), K.mat(0x4a2e1e, { roughness: .5 }), -s * 1.08, yy, -.05)); d.add(K.mesh(new T.BoxGeometry(.03, .5, .04), K.mat(0xd8b060, { metalness: .8, roughness: .25 }), -s * 2.05, 1.2, -.06)); scene.doors.push(d); }
  const dl = new T.SpotLight(0xfff0dc, 0, 16, .55, .7, 1.3); dl.position.set(0, 2.6, 10.4); dl.target.position.set(0, 0, 3); scene.add(dl, dl.target); scene.doorLight = dl; scene.lobby = V3(0, 1.8, 9.85);
  scene.openDoors = k => { const e = clamp(k); scene.doors.forEach((d, i) => d.rotation.y = (i ? -1 : 1) * 1.45 * e); dl.intensity = 60 * e; };
  scene.openDoors(o.doors ?? 0);
  { const fl = new T.PointLight(0xffe8d0, 2.2, 3.5, 1.6); fl.position.set(.9, 2.5, -8.05); scene.add(fl); }
  // a registration table at the back, stands with roll-up banners
  scene.add(box(2.2, .75, .6, 0xf4efe6, -5.6, .375, 8.2)); for (const sx of [-1, 1]) { const rb = new T.Mesh(new T.PlaneGeometry(.8, 2.0), new T.MeshStandardMaterial({ map: ban, roughness: .8 })); rb.position.set(sx * 6.6, 1.1, -6.2); rb.rotation.y = -sx * .3; scene.add(rb); }
  return scene;
}
/** the lobby outside the hall doors (z 9.6 .. 18): marble floor, daylight windows, rows of pendant lamps (bokeh when the lens is on the
    doorway), pillars, plants, the reception desk under a lit TERAJU sign, a few guests and a guard waiting. scene.lobbyLife(T0) keeps them breathing */
function lobby6(scene) { const Z0 = 9.62, Z1 = 18;
  const mt = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#e8e0d2'; g.fillRect(0, 0, w, h); const r = rng(21); g.strokeStyle = 'rgba(150,130,110,.35)'; for (let i = 0; i < 14; i++) { g.lineWidth = 1 + r() * 2; g.beginPath(); let x = r() * w, y = 0; g.moveTo(x, y); while (y < h) { x += (r() - .5) * 60; y += 30 + r() * 40; g.lineTo(x, y); } g.stroke(); } g.strokeStyle = 'rgba(120,100,80,.5)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } }, [5, 4]);
  scene.add(K.mesh(new T.BoxGeometry(10, .02, Z1 - Z0), new T.MeshStandardMaterial({ map: mt, roughness: .25, metalness: .05 }), 0, -.0, (Z0 + Z1) / 2));
  scene.add(K.mesh(new T.BoxGeometry(10, .05, Z1 - Z0), K.mat(0x2a2420, { roughness: .9 }), 0, 4.2, (Z0 + Z1) / 2));
  const wm = K.mat(0x8a6a4e, { roughness: .6 }); for (const x of [-5, 5]) scene.add(K.mesh(new T.BoxGeometry(.1, 4.2, Z1 - Z0), wm, x, 2.1, (Z0 + Z1) / 2));
  // back wall: wood panels, three tall daylight windows, the lit logo
  scene.add(K.mesh(new T.BoxGeometry(10, 4.2, .1), wm, 0, 2.1, Z1));
  for (const x of [-3.3, 0, 3.3]) { scene.add(K.mesh(new T.PlaneGeometry(2.2, 2.9), HDR(0xfff2dc, 1.9), x, 2.0, Z1 - .06, 0)); const fr = K.mesh(new T.BoxGeometry(2.3, 3.0, .06), K.mat(0x2a221c), x, 2.0, Z1 - .03); scene.add(fr); fr.renderOrder = -1;
    for (const k of [-1, 0, 1]) scene.add(K.mesh(new T.BoxGeometry(.04, 2.9, .03), K.mat(0x2a221c), x + k * .73, 2.0, Z1 - .08)); }
  for (const m of scene.children.slice(-13)) if (m.geometry && m.geometry.type === 'PlaneGeometry') m.rotation.y = PI;
  const sg = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#1a1612'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd890'; g.font = 'bold 118px sans-serif'; g.textAlign = 'center'; g.fillText('TERAJU HOLDINGS', w / 2, 168); });
  const sign = new T.Mesh(new T.PlaneGeometry(3.2, .8), new T.MeshBasicMaterial({ map: sg, toneMapped: false })); sign.position.set(3.3, 3.75, Z1 - .07); sign.rotation.y = PI; scene.add(sign);
  // reception desk under the sign
  const desk = new T.Group(); desk.position.set(3.3, 0, 16.6); scene.add(desk); desk.add(K.mesh(new T.BoxGeometry(2.6, 1.05, .6), K.mat(0x3a2a20, { roughness: .4 }), 0, .525, 0)); desk.add(K.mesh(new T.BoxGeometry(2.7, .05, .7), K.mat(0xe8e0d2, { roughness: .2 }), 0, 1.075, 0)); desk.add(K.mesh(new T.BoxGeometry(2.5, .04, .02), HDR(0xffd890, 3), 0, .12, -.31));
  // pillars, plants, pendant lamps
  for (const [x, z] of [[-1.6, 11.2], [1.6, 11.2], [-3.6, 13.4], [3.6, 13.4], [-3.6, 16.2]]) { scene.add(K.mesh(new T.CylinderGeometry(.24, .24, 4.2, 24), K.mat(0xd8cfc0, { roughness: .3 }), x, 2.1, z)); scene.add(K.mesh(new T.CylinderGeometry(.3, .3, .1, 24), K.mat(0x2a221c), x, .05, z)); }
  for (const [x, z] of [[-4.4, 10.4], [4.4, 10.4], [-2.6, 17.4], [1.4, 17.4], [-4.4, 14.8]]) scene.add(plant(x, 0, z, 3.4));
  const lamps = []; for (let i = 0; i < 4; i++) for (const x of [-2.6, -.9, .9, 2.6]) { const z = 11.0 + i * 1.9, l = new T.Group(); l.position.set(x + (i % 2) * .25, 3.25, z); scene.add(l);
    l.add(K.mesh(new T.CylinderGeometry(.004, .004, .95, 4), K.mat(0x1a1612), 0, .475, 0)); l.add(K.mesh(new T.SphereGeometry(.1, 16, 12), HDR(0xffd8a0, 5), 0, 0, 0)); lamps.push(l); }
  for (const [x, z] of [[0, 12.5], [0, 16]]) { const pl = new T.PointLight(0xffe0b0, 9, 9, 1.5); pl.position.set(x, 3.0, z); scene.add(pl); }
  // people in the lobby: two guests by the pillar, a guard, a receptionist, a couple near the window
  const ppl = [[guest(31), -2.9, 13.6, 2.1], [guest(32), -2.3, 13.9, -1.9], [staffer(1), 3.3, 17.05, PI], [guest(35), 1.9, 15.4, .6], [guest(36), 2.4, 15.8, -2.6]];
  ppl.push([staffer(0), -2.4, 10.2, PI * .1]);
  ppl.forEach(([p, x, z, ry]) => { scene.add(p); p.userData.lb = [x, z, ry]; });
  scene.lobbyLife = T0 => ppl.forEach(([p], i) => { const [x, z, ry] = p.userData.lb; P.reset(p); at(p, x, z, ry); stand(p, T0 + i * 1.7, { sway: .5 }); });
  scene.lobbyLife(0); scene.lobbyLamps = lamps;
}
/** seat the audience in the rows (deterministic), except the listed seats: 12 posed people, cloned (shared geometry + materials) */
function fillAudience(scene, T0, skip = new Set(), seed = 61) { const r = rng(seed), tpl = [];
  for (let i = 0; i < 12; i++) { const pick = i % 12, p = pick < 5 ? guest(i * 3 + (i % 2)) : pick < 9 ? director(i % 7) : staffer(i % 2); P.reset(p); K.sit(p);
    p.parts.armL.rotation.x = p.parts.armR.rotation.x = -.62; p.parts.armL.rotation.z = -.08; p.parts.armR.rotation.z = .08; p.userData.hi = p.children.indexOf(p.parts.head); tpl.push(p); }
  const out = []; scene.rowSeats.forEach((s, i) => { if (skip.has(i) || r() < .22) return; const t0 = tpl[Math.floor(r() * 12)], p = t0.clone(); p.userData.head = p.children[t0.userData.hi]; p.userData.ph = r() * 6;
    p.position.set(s.x, -.33, s.z - .03); p.rotation.y = PI + (r() - .5) * .12; p.baseY = -.33; scene.add(p); out.push(p); });
  return out; }
/** seated audience: a breath and a slow look round; with look, they turn their heads to it */
function audiencePose(ps, T0, look) { ps.forEach(p => { const ph = p.userData.ph, hd = p.userData.head; p.position.y = p.baseY + Math.sin(T0 * 1.6 + ph) * .003;
    let yaw = Math.sin(T0 * .4 + ph * 1.7) * .1; if (look) { const l = p.worldToLocal(look.clone()); yaw = .55 * clamp(Math.atan2(l.x, l.z), -1.1, 1.1) + yaw * .4; }
    if (hd) { hd.rotation.y = yaw; hd.rotation.x = Math.sin(T0 * .7 + ph) * .02; } }); }
function seatIdx(scene, side, r, c) { return scene.rowSeats.findIndex(s => s.side === side && s.r === r && s.c === c); }
/** seated audience pose with small life (they face -z, the stage) */

// ---------------------------------------------------------------- the street outside the tower, golden hour ----------------------------------------------------------------
/** the road runs along x; the tower's entrance canopy at z -5; the low sun down the road at -x */
const SUN6 = V3(-60, 9, 6);
function goldenSky(scene, seed = 3) { const t = canvasTex(2048, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a3a6a'); gr.addColorStop(.45, '#c88a6a'); gr.addColorStop(.72, '#ffc47a'); gr.addColorStop(1, '#ffe2b0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,240,220,.35)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse((i * 233) % w, 200 + (i * 97) % 260, 160, 22, 0, 0, 7); g.fill(); } });
  const sky = new T.Mesh(new T.SphereGeometry(180, 48, 24), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false })); scene.add(sky);
  const sun = new T.Mesh(new T.SphereGeometry(2.4, 32, 16), HDR(0xffe0a8, 9)); sun.position.copy(SUN6); scene.add(sun); scene.sun = sun; return sky; }
function streetTower() {
  const scene = new T.Scene(); scene.fog = new T.Fog(0xe8b080, 35, 140); goldenSky(scene);
  scene.add(new T.HemisphereLight(0xffd8b0, 0x5a4030, .75));
  const sun = new T.DirectionalLight(0xffc890, 2.4); sun.position.set(-20, 6, 4); sun.target.position.set(0, 0, -2); scene.add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 }); sun.shadow.bias = -.0008; sun.shadow.radius = 4;
  scene.add(K.mesh(new T.BoxGeometry(200, .04, 12), K.mat(0x3a3a3e, { roughness: .85 }), 0, -.02, 2)); for (let x = -90; x < 90; x += 4) scene.add(K.mesh(new T.BoxGeometry(2, .01, .12), K.mat(0xe8e4d8), x, .005, 2));
  scene.add(K.mesh(new T.BoxGeometry(200, .16, 5), K.mat(0xa8a098, { roughness: .9 }), 0, .08, -5.5));
  // tower: a glass curtain wall with mullions, the entrance canopy, a revolving door, planters, the company sign
  const gw = new T.MeshStandardMaterial({ color: 0x6a7a8a, metalness: .85, roughness: .12 }); scene.add(K.mesh(new T.BoxGeometry(26, 60, 10), gw, 2, 30, -13.2));
  for (let x = -10; x <= 14; x += 1.5) scene.add(K.mesh(new T.BoxGeometry(.08, 60, .1), K.mat(0x2a2e34, { metalness: .6 }), x, 30, -8.15)); for (let y = 3; y < 60; y += 3.2) scene.add(K.mesh(new T.BoxGeometry(26, .1, .1), K.mat(0x2a2e34, { metalness: .6 }), 2, y, -8.15));
  scene.add(K.mesh(new T.BoxGeometry(7, .25, 3.4), K.mat(0x2a2c30, { metalness: .5, roughness: .4 }), 1, 3.6, -6.6)); for (const x of [-2.3, 4.3]) scene.add(cyl(.09, .09, 3.6, 0xb8bcc0, x, 1.8, -5.1, 16));
  const sg = canvasTex(1024, 160, (g, w, h) => { g.fillStyle = '#d8b060'; g.font = '900 110px Inter, Arial'; g.textAlign = 'center'; g.fillText('TERAJU HOLDINGS', w / 2, 120); }); const sgn = new T.Mesh(new T.PlaneGeometry(5, .78), new T.MeshStandardMaterial({ map: sg, transparent: true, metalness: .6, roughness: .3 })); sgn.position.set(1, 4.1, -4.88); scene.add(sgn);
  for (const x of [-4.5, 6.5]) { scene.add(K.mesh(new T.BoxGeometry(1.6, .6, 1.0), K.mat(0x8a8a84, { roughness: .8 }), x, .38, -5.2)); scene.add(plant(x, .68, -5.2, 2.6, 0x2f5a2a)); }
  // trees along the far kerb, lamp posts, a bus stop; cars parked down the road (bokeh of their glass), the sun down the road
  const r = rng(12); for (let x = -40; x <= 40; x += 7) { if (Math.abs(x - 1) < 5) continue; const tr = new T.Group(); tr.position.set(x + r() * 2, 0, -7.6); scene.add(tr); tr.add(cyl(.14, .2, 3.4, 0x5a4030, 0, 1.7, 0, 10)); for (let i = 0; i < 6; i++) tr.add(K.mesh(new T.SphereGeometry(1.0 + r() * .5, 16, 12), K.mat([0x3a5a2a, 0x4a6a30, 0x2f4a24][i % 3], { roughness: .9 }), (r() - .5) * 1.6, 3.6 + r() * 1.2, (r() - .5) * 1.4)); }
  for (let x = -36; x <= 36; x += 12) { scene.add(cyl(.06, .08, 6, 0x3a3c40, x, 3, -3.6, 12)); scene.add(K.mesh(new T.BoxGeometry(1.2, .08, .2), K.mat(0x3a3c40), x + .5, 5.95, -3.6)); }
  for (const [x, col] of [[-16, 0x8a1a1a], [-24, 0x1a2a4a], [12, 0xe8e8ea], [20, 0x2a2a2c]]) { const c = niceCar(); c.position.set(x, 0, -2.6); c.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === 0xf2f2f6) { o.material = o.material.clone(); o.material.color.setHex(col); } }); scene.add(c); }
  return scene;
}

// ---------------------------------------------------------------- inside my old car ----------------------------------------------------------------
/** a compact car interior, facing +z (windscreen ahead at z 1.0). Seats: driver at x -.38, rear seat at z -.9. The world outside slides past (golden light) */
function carInside(o = {}) {
  const scene = new T.Scene(); scene.fog = new T.Fog(0xf0c090, 20, 90); goldenSky(scene); scene.add(new T.HemisphereLight(0xffd8b0, 0x3a2a20, .85));
  const sun = new T.DirectionalLight(0xffc890, 2.0); sun.position.set(-6, 3, 3); sun.target.position.set(0, .8, 0); scene.add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: .5, far: 20 }); sun.shadow.bias = -.001; sun.shadow.radius = 3;
  const car = new T.Group(); scene.add(car); scene.car = car; const tm = K.mat(0x3a3836, { roughness: .8 }), seatM = K.mat(0x4a4642, { roughness: .9 }), dash = K.mat(0x2a2826, { roughness: .6 });
  car.add(K.mesh(new T.BoxGeometry(1.5, .05, 2.6), K.mat(0x2a2624, { roughness: 1 }), 0, .2, 0));                           // floor
  car.add(K.mesh(new T.BoxGeometry(1.5, .35, .5), dash, 0, .8, 1.1)); car.add(K.mesh(new T.BoxGeometry(1.5, .08, .55), dash, 0, 1.0, 1.05));   // dashboard
  const sw = new T.Group(); sw.position.set(-.38, 1.0, .72); sw.rotation.x = -1.15; car.add(sw); sw.add(K.mesh(new T.TorusGeometry(.17, .018, 12, 40), K.mat(0x1a1a1c, { roughness: .5 }))); sw.add(K.mesh(new T.BoxGeometry(.3, .03, .03), K.mat(0x1a1a1c), 0, 0, 0)); sw.add(K.mesh(new T.CylinderGeometry(.05, .05, .04, 20), K.mat(0x222224), 0, 0, -.01)); sw.children[2].rotation.x = PI / 2; scene.wheel = sw;
  car.add(K.mesh(new T.CylinderGeometry(.035, .035, .4, 12), K.mat(0x1a1a1c), -.38, .9, .88)); car.children.slice(-1)[0].rotation.x = -1.15;
  const seat = (x, z, w = .5) => { const s = new T.Group(); s.position.set(x, .2, z); car.add(s); s.add(K.mesh(new T.BoxGeometry(w, .14, .5), seatM, 0, .3, 0)); const b = K.mesh(new T.BoxGeometry(w, .62, .12), seatM, 0, .66, -.26); b.rotation.x = -.15; s.add(b); s.add(K.mesh(new T.BoxGeometry(w * .55, .16, .1), seatM, 0, 1.05, -.31)); return s; };
  seat(-.38, .15); seat(.38, .15); const rear = seat(0, -.9, 1.36); scene.rearSeat = rear;
  // roof, pillars, doors (lower), the windows open to the world; rear-view mirror
  car.add(K.mesh(new T.BoxGeometry(1.5, .05, 2.4), tm, 0, 1.88, -.1)); for (const sx of [-1, 1]) { car.add(K.mesh(new T.BoxGeometry(.05, .62, 2.4), K.mat(0x8a8e94, { roughness: .5, metalness: .4 }), sx * .76, .61, -.1)); car.add(K.mesh(new T.BoxGeometry(.06, .96, .06), tm, sx * .74, 1.4, .9)); car.add(K.mesh(new T.BoxGeometry(.06, .96, .08), tm, sx * .74, 1.4, -.4)); car.add(K.mesh(new T.BoxGeometry(.06, .96, .08), tm, sx * .74, 1.4, -1.35)); }
  car.add(K.mesh(new T.BoxGeometry(.2, .07, .02), K.mat(0x111111), 0, 1.7, .86)); car.add(K.mesh(new T.CylinderGeometry(.008, .008, .16, 8), K.mat(0x111111), 0, 1.79, .87)); const mir = K.mesh(new T.PlaneGeometry(.18, .055), new T.MeshStandardMaterial({ color: 0xb8c0c8, metalness: 1, roughness: .05 })); mir.position.set(0, 1.7, .848); mir.rotation.y = PI; car.add(mir);
  car.add(K.mesh(new T.BoxGeometry(.14, .02, .08), K.mat(0x1a1a1c), .28, 1.06, .95));                                        // phone mount
  const ph = new T.Group(); ph.position.set(.28, 1.14, .93); ph.rotation.x = -.35; ph.rotation.y = -.25; car.add(ph); scene.phoneMount = ph;
  // the world outside: trees, posts and buildings scrolling past along z (we drive +z)
  const world = new T.Group(); scene.add(world); scene.world = world; const r = rng(21);
  world.add(K.mesh(new T.BoxGeometry(14, .02, 400), K.mat(0x3a3a3e, { roughness: .85 }), 0, -.01, 0)); for (let z = -200; z < 200; z += 6) world.add(K.mesh(new T.BoxGeometry(.12, .01, 2.4), K.mat(0xe8e4d8), 1.6, .005, z));
  for (let z = -200; z < 200; z += 9) for (const sx of [-1, 1]) { const tr = new T.Group(); tr.position.set(sx * (6 + r() * 3), 0, z + r() * 4); world.add(tr); tr.add(cyl(.15, .2, 3, 0x5a4030, 0, 1.5, 0, 8)); tr.add(K.mesh(new T.SphereGeometry(1.4 + r() * .6, 12, 10), K.mat([0x3a5a2a, 0x4a6a30][Math.floor(r() * 2)], { roughness: .9 }), 0, 3.6, 0)); }
  for (let z = -200; z < 200; z += 22) { const b = K.mesh(new T.BoxGeometry(6, 4 + r() * 8, 6), K.mat([0xd8c8a8, 0xc8b8a0, 0xe8dcc8][Math.floor(r() * 3)], { roughness: .9 }), (r() < .5 ? -1 : 1) * 16, 4, z); world.add(b); }
  scene.sun.position.set(-18, 6.5, 70); scene.sunLight = sun; sun.position.set(-4, 2.4, 9);
  scene.drive = T0 => { world.position.z = -((T0 * (o.speed ?? 9)) % 180); };
  car.position.y = 0; scene.bump = T0 => { car.position.y = .006 * Math.sin(T0 * 7.3) + .004 * Math.sin(T0 * 11.9); };
  return scene;
}
/** seated in the car (driver or rear): hips on the seat */
function carSit(p, x, z) { P.reset(p); p.position.set(x, -.255, z + .03); p.baseY = -.255; p.rotation.set(0, 0, 0); K.sit(p); }

// ---------------------------------------------------------------- the phone: a ride booking ----------------------------------------------------------------
function rideTex(o = {}) { return screenTex((g, T0) => { const W = SCW, H = SCH; g.fillStyle = '#eef1f0'; g.fillRect(0, 0, W, H);
  // map with the route
  g.fillStyle = '#dfe6e2'; g.fillRect(0, 0, W, H * .55); g.strokeStyle = '#ffffff'; g.lineWidth = 16; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-20, 80 + i * 110); g.lineTo(W + 20, 40 + i * 120); g.stroke(); g.beginPath(); g.moveTo(60 + i * 100, 0); g.lineTo(20 + i * 110, H * .55); g.stroke(); }
  g.strokeStyle = '#00a86b'; g.lineWidth = 12; g.beginPath(); g.moveTo(120, 560); g.bezierCurveTo(200, 400, 380, 420, 420, 200); g.stroke(); g.fillStyle = '#00a86b'; g.beginPath(); g.arc(120, 560, 18, 0, 7); g.fill(); g.fillStyle = '#e84a3a'; g.beginPath(); g.arc(420, 200, 18, 0, 7); g.fill();
  statusBar(g, o.time || '5:42');
  const a = clamp((T0 - (o.t0 || 0)) / .35); g.globalAlpha = a; rr(g, 24, H * .5, W - 48, H * .46, 30, '#ffffff');
  g.fillStyle = '#00a86b'; g.font = '800 34px Inter, Arial'; g.fillText('TEMPAHAN BARU', 60, H * .5 + 70); g.fillStyle = '#888'; g.font = '500 24px Inter, Arial'; g.fillText('2.1 km · 6 min', 60, H * .5 + 108);
  const hl = o.hl ? o.hl(T0) : 0; if (hl > 0) { g.fillStyle = `rgba(0,168,107,${.14 * hl})`; rr(g, 40, H * .5 + 134, W - 80, 120, 20, `rgba(0,168,107,${.14 * hl})`); }
  avatar(g, 100, H * .5 + 194, 40, '#6a5a4a', 'H'); g.fillStyle = '#888'; g.font = '500 22px Inter, Arial'; g.fillText('Penumpang', 160, H * .5 + 178); g.fillStyle = '#111'; g.font = '800 38px Inter, Arial'; g.fillText(o.name || 'Hashim', 160, H * .5 + 220);
  g.fillStyle = '#555'; g.font = '500 24px Inter, Arial'; g.fillText('● Teraju Tower, Jalan Ampang', 60, H * .5 + 300); g.fillStyle = '#e84a3a'; g.fillText('● Tanah Perkuburan Islam', 60, H * .5 + 344);
  rr(g, 60, H - 150, W - 120, 86, 43, '#00a86b'); g.fillStyle = '#fff'; g.font = '800 34px Inter, Arial'; g.textAlign = 'center'; g.fillText('TERIMA', W / 2, H - 95); g.textAlign = 'left'; g.globalAlpha = 1; }); }

// ---------------------------------------------------------------- the cemetery at golden hour ----------------------------------------------------------------
/** a Muslim cemetery: rows of graves (a low tiled border, white pebbles, two batu nisan), frangipani (kemboja) trees, a path,
 *  the low sun behind the trees. Mak's grave at the origin (head stone at z -.95). scene.flowers = petals + the card */
function nisan(h = .5, col = 0xe8e4dc) { const g = new T.Group(); const pr = [[.11, 0], [.12, .06], [.1, h * .55], [.085, h * .8], [.05, h * .95], [0, h]].map(([r, y]) => new T.Vector2(r, y));
  const m = new T.Mesh(new T.LatheGeometry(pr, 4), K.mat(col, { roughness: .7 })); m.rotation.y = PI / 4; m.scale.set(1, 1, .4); m.castShadow = m.receiveShadow = true; g.add(m); return g; }
function grave(x, z, ry = 0, o = {}) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  const bm = K.mat(o.tile ?? 0xd8d4cc, { roughness: .6 }); for (const [w, d, px, pz] of [[.8, .08, 0, -1.0], [.8, .08, 0, 1.0], [.08, 2.08, -.4, 0], [.08, 2.08, .4, 0]]) g.add(K.mesh(new T.BoxGeometry(w, .14, d), bm, px, .07, pz));
  const pb = K.mesh(new T.BoxGeometry(.72, .1, 1.92), K.mat(o.fill ?? 0xeeeae2, { roughness: 1 }), 0, .06, 0); g.add(pb);
  const r = rng(Math.floor(x * 13 + z * 7 + 99)); for (let i = 0; i < 26; i++) { const s = K.mesh(new T.SphereGeometry(.018 + r() * .012, 8, 6), K.mat(0xf6f4ee, { roughness: .9 }), (r() - .5) * .66, .115, (r() - .5) * 1.86); s.scale.y = .6; g.add(s); }
  const hs = nisan(o.h ?? .48); hs.position.set(0, .1, -.92); g.add(hs); const fs = nisan((o.h ?? .48) * .8); fs.position.set(0, .1, .92); g.add(fs); g.head = hs; return g; }
function kemboja(x, z, s = 1, seed = 1) { const g = new T.Group(); g.position.set(x, 0, z); const r = rng(seed); const bark = K.mat(0x7a6a5a, { roughness: .9 });
  const trunk = (p0, p1, rad) => { const c = new T.CatmullRomCurve3([p0, p0.clone().lerp(p1, .5).add(V3((r() - .5) * .3, 0, (r() - .5) * .3)), p1]); g.add(K.mesh(new T.TubeGeometry(c, 12, rad, 8), bark)); };
  trunk(V3(0, 0, 0), V3(0, 1.3 * s, 0), .12 * s); const tips = []; for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI + r(), p1 = V3(Math.cos(a) * .9 * s, (2.0 + r() * .6) * s, Math.sin(a) * .9 * s); trunk(V3(0, 1.3 * s, 0), p1, .06 * s); tips.push(p1);
    for (let k = 0; k < 2; k++) { const a2 = a + (k - .5) * .9, p2 = p1.clone().add(V3(Math.cos(a2) * .5 * s, (.4 + r() * .3) * s, Math.sin(a2) * .5 * s)); trunk(p1, p2, .035 * s); tips.push(p2); } }
  const lm = K.mat(0x3a6a2a, { roughness: .8 }), fm = K.mat(0xfff8ec, { roughness: .6 }), cm = K.mat(0xf8d860, { roughness: .6 });
  tips.forEach(tp => { for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + r(), l = K.mesh(new T.SphereGeometry(.12 * s, 10, 8), lm, tp.x + Math.cos(a) * .14 * s, tp.y + .03, tp.z + Math.sin(a) * .14 * s); l.scale.set(.5, .16, 1.7); l.rotation.set(.3, -a, 0); g.add(l); }
    for (let i = 0; i < 4; i++) { const f = K.mesh(new T.SphereGeometry(.045 * s, 10, 8), i % 2 ? fm : cm, tp.x + (r() - .5) * .12 * s, tp.y + .1 * s, tp.z + (r() - .5) * .12 * s); f.scale.y = .5; g.add(f); } });
  return g; }
function cemetery() {
  const scene = new T.Scene(); scene.fog = new T.Fog(0xe8b888, 18, 80); goldenSky(scene, 7);
  scene.add(new T.HemisphereLight(0xffd8b0, 0x4a3a28, .8));
  const sun = new T.DirectionalLight(0xffc080, 2.6); sun.position.set(-12, 4, -10); sun.target.position.set(0, 0, 0); scene.add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 50 }); sun.shadow.bias = -.0006; sun.shadow.radius = 4;
  scene.sunDir = V3(-12, 4, -10); scene.sunPt = V3(-60, 18, -50); { const s = new T.Mesh(new T.SphereGeometry(2.6, 32, 16), HDR(0xffe0a8, 9)); s.position.copy(scene.sunPt); scene.add(s); }
  const gt = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#7a8a4a'; g.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${60 + r() * 60},${90 + r() * 50},${30 + r() * 30},.5)`; g.fillRect(r() * w, r() * h, 2, 4); } }, [20, 20]);
  scene.add(K.mesh(new T.BoxGeometry(80, .04, 80), new T.MeshStandardMaterial({ map: gt, roughness: 1 }), 0, -.02, 0));
  scene.add(K.mesh(new T.BoxGeometry(1.4, .02, 40), K.mat(0xb8a888, { roughness: 1 }), 1.6, .005, 0));   // path
  scene.graves = []; const r = rng(31);
  for (let row = -4; row <= 4; row++) for (let col = -6; col <= 5; col++) { const x = col * 1.35 + (col >= 1 ? 1.0 : 0) + .0, z = row * 2.8; if (col === 1) continue; if (row === 0 && col === 0) continue;
    if (r() < .12) continue; const gr = grave(x + (r() - .5) * .1, z + (r() - .5) * .2, (r() - .5) * .06, { tile: [0xd8d4cc, 0xc8c0b4, 0xe0dcd4, 0x9a9a94][Math.floor(r() * 4)], h: .4 + r() * .2 }); scene.add(gr); scene.graves.push(gr); }
  // Mak's grave: newer white tiles, fresh flowers (petals over the pebbles), a jar of flowers, the card against the headstone
  const mk = grave(0, 0, 0, { tile: 0xf2f0ec, h: .52 }); scene.add(mk); scene.mak = mk;
  const pc = [0xe83a5a, 0xf2f2f2, 0xf8d040, 0xe86a9a, 0xff8a4a]; const pr = rng(77); scene.petals = []; for (let i = 0; i < 160; i++) { const p = K.mesh(new T.SphereGeometry(.014, 8, 6), K.mat(pc[i % 5], { roughness: .7 }), (pr() - .5) * .62, .125, (pr() - .5) * 1.7); p.scale.set(1.2, .3, .9); mk.add(p); scene.petals.push(p); }
  const vase = cyl(.06, .05, .16, 0xc8d8e0, .22, .19, -.72, 20); mk.add(vase); for (let i = 0; i < 9; i++) { const a = i * .7; mk.add(K.mesh(new T.SphereGeometry(.035, 12, 8), K.mat(pc[i % 5], { roughness: .7 }), .22 + Math.cos(a) * .05, .32 + (i % 3) * .03, -.72 + Math.sin(a) * .05)); mk.add(K.mesh(new T.CylinderGeometry(.004, .004, .14, 6), K.mat(0x3a6a2a), .22 + Math.cos(a) * .03, .25, -.72 + Math.sin(a) * .03)); }
  const card = new T.Mesh(new T.PlaneGeometry(.14, .1), new T.MeshStandardMaterial({ map: canvasTex(420, 300, (g, w, h) => { g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8a860'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#2a3a6a'; g.textAlign = 'center';
    g.font = 'italic 38px "URW Chancery L", "Z003", "Bitstream Charter", Georgia, serif'; g.fillText('Terima kasih', w / 2, 92); g.fillText('sebab maafkan saya,', w / 2, 146); g.fillText('kak.', w / 2, 200); g.font = 'italic 32px "Bitstream Charter", Georgia, serif'; g.fillText('— Rina', w / 2 + 70, 262); }), roughness: .85 }));
  card.position.set(-.08, .2, -.81); card.rotation.set(-.35, 0, .06); mk.add(card); scene.card = card; mk.add(K.mesh(new T.BoxGeometry(.14, .1, .003), K.mat(0xe8e0cc), -.08, .2, -.813)).children; mk.children.slice(-1)[0].rotation.copy(card.rotation);
  // a bunch of fresh flowers lying on the grave
  const bq = new T.Group(); bq.position.set(-.05, .14, -.1); bq.rotation.y = .4; mk.add(bq); bq.add(K.mesh(new T.ConeGeometry(.08, .34, 16, 1, true), new T.MeshStandardMaterial({ color: 0xf2ecdc, roughness: .8, side: T.DoubleSide }), 0, 0, .1)); bq.children[0].rotation.x = PI / 2;
  for (let i = 0; i < 11; i++) { const a = i * .6; bq.add(K.mesh(new T.SphereGeometry(.035, 12, 8), K.mat(pc[i % 5], { roughness: .7 }), Math.cos(a) * .05, .02 + (i % 2) * .02, -.08 + Math.sin(a) * .04)); }
  // kemboja trees, a low fence, the sign at the gate, a wooden bench under a tree
  [[-3.2, -2.2, 1.1, 3], [3.4, -3.6, 1.2, 5], [-6, 5, 1.3, 7], [5.5, 4.2, 1.0, 9], [-1.5, -9, 1.4, 11], [7, -9, 1.2, 13], [-8, -6, 1.2, 15]].forEach(([x, z, s, sd]) => scene.add(kemboja(x, z, s, sd)));
  for (let x = -20; x <= 20; x += 1.2) scene.add(K.mesh(new T.BoxGeometry(.05, .8, .05), K.mat(0x2a5a3a, { roughness: .6 }), x, .4, 13)); scene.add(K.mesh(new T.BoxGeometry(40, .04, .04), K.mat(0x2a5a3a), 0, .75, 13));
  const sg = canvasTex(1024, 300, (g, w, h) => { g.fillStyle = '#1e5a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 72px Inter, Arial'; g.fillText('TANAH PERKUBURAN ISLAM', w / 2, 130); g.font = '600 54px Inter, Arial'; g.fillText('BUKIT KIARA', w / 2, 220); });
  const sgn = new T.Mesh(new T.PlaneGeometry(2.6, .76), new T.MeshStandardMaterial({ map: sg, roughness: .6 })); sgn.position.set(1.6, 2.1, 12.9); sgn.rotation.y = PI; scene.add(sgn); for (const x of [.4, 2.8]) scene.add(cyl(.05, .05, 2.4, 0x3a3a3a, x, 1.2, 12.9, 8));
  const bench = new T.Group(); bench.position.set(4.2, 0, -1.2); bench.rotation.y = -PI / 2; scene.add(bench); const bw = K.mat(0x7a5a3a, { roughness: .7 }); bench.add(K.mesh(new T.BoxGeometry(1.4, .05, .4), bw, 0, .45, 0)); for (const x of [-.6, .6]) bench.add(K.mesh(new T.BoxGeometry(.06, .45, .4), bw, x, .225, 0));
  // dust motes in the sunbeams (soft, slow; they make bokeh)
  const mr = rng(5); const ms = []; for (let i = 0; i < 60; i++) { const m = new T.Mesh(new T.SphereGeometry(.012, 6, 4), HDR(0xffe8c0, 2.2)); m.position.set((mr() - .5) * 8, .3 + mr() * 2.5, (mr() - .5) * 8); scene.add(m); ms.push([m, m.position.clone(), mr() * 6]); }
  addLife(scene, T0 => ms.forEach(([m, p0, ph]) => { m.position.set(p0.x + Math.sin(T0 * .3 + ph) * .15, p0.y + Math.sin(T0 * .21 + ph * 2) * .1, p0.z + Math.cos(T0 * .27 + ph) * .15); }));
  return scene;
}

/** LOKAP (the stinger after TAMAT): a police lockup cell at night. Concrete floor and bench, walls cream over a green dado, a small barred window
    with the night outside, a steel-bar front with its door; outside, an empty corridor along x under one flickering fluorescent tube, a far doorway
    with warm light (the duty desk). scene.tube = the tube's position (flare); scene.flick(T0) flickers it; scene.farDoor(k) closes the far door */
function lokap() {
  const scene = new T.Scene(); scene.background = new T.Color(0x07080a); scene.fog = new T.Fog(0x07080a, 7, 16);
  scene.add(new T.HemisphereLight(0xb8c4d0, 0x20201c, .1));
  const conc = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8c8a84'; g.fillRect(0, 0, w, h); const r = rng(7); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() > .5 ? '40,38,34' : '190,186,176'},${.05 + r() * .08})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); } g.fillStyle = 'rgba(40,36,30,.18)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(r() * w, r() * h, 20 + r() * 40, 10 + r() * 20, r() * 3, 0, 7); g.fill(); } }, [6, 4]);
  const floorM = new T.MeshStandardMaterial({ map: conc, roughness: .85 });
  scene.add(K.mesh(new T.BoxGeometry(14, .04, 6), floorM, 0, -.02, .4));
  // cell walls: cream above, green dado below, a dark skirting
  const cream = K.mat(0xcfc6aa, { roughness: .95 }), green = K.mat(0x4e6a58, { roughness: .8 }), skirt = K.mat(0x2a2a26);
  const wall = (w, x, z, ry) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); g.add(K.mesh(new T.BoxGeometry(w, 1.85, .12), cream, 0, 2.0, 0)); g.add(K.mesh(new T.BoxGeometry(w, 1.1, .13), green, 0, .55, 0)); g.add(K.mesh(new T.BoxGeometry(w, .03, .15), K.mat(0x2e4436), 0, 1.1, 0)); g.add(K.mesh(new T.BoxGeometry(w, .1, .15), skirt, 0, .05, 0)); return g; };
  wall(14, 0, -1.7, 0); for (const x of [-5.1, -1.7, 1.7, 5.1]) wall(2.8, x, -.3, PI / 2);   // my cell, and the empty ones beside it
  scene.add(K.mesh(new T.BoxGeometry(14, .08, 2.8), K.mat(0x9a9484), 0, 2.94, -.3));
  // scuffs and scratched tally marks on the wall over the bench
  const marks = canvasTex(512, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(40,40,36,.55)'; g.lineWidth = 3; const r = rng(3); for (let k = 0; k < 4; k++) { const x0 = 40 + k * 110, y0 = 60 + r() * 60; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x0 + i * 14, y0); g.lineTo(x0 + i * 14 + 2, y0 + 50); g.stroke(); } g.beginPath(); g.moveTo(x0 - 6, y0 + 40); g.lineTo(x0 + 52, y0 + 8); g.stroke(); } g.fillStyle = 'rgba(30,30,26,.25)'; g.fillRect(0, h - 40, w, 40); });
  const mk = new T.Mesh(new T.PlaneGeometry(1.6, .8), new T.MeshStandardMaterial({ map: marks, transparent: true, roughness: 1 })); mk.position.set(-.4, 1.45, -1.63); scene.add(mk);
  // the concrete bench along the back wall, a folded grey blanket, a plastic cup and a water bottle on the floor
  scene.add(K.mesh(new T.BoxGeometry(3.2, .45, .55), new T.MeshStandardMaterial({ map: conc, color: 0xb0aca0, roughness: .9 }), 0, .225, -1.38));
  scene.add(K.mesh(new T.BoxGeometry(3.24, .04, .6), K.mat(0x7a7870, { roughness: .8 }), 0, .46, -1.37));
  { const bl = K.mesh(new T.BoxGeometry(.55, .1, .4), K.mat(0x5a5c60, { roughness: 1 }), -1.05, .53, -1.4); bl.rotation.y = .12; scene.add(bl); scene.add(K.mesh(new T.BoxGeometry(.52, .03, .38), K.mat(0x6a6c70, { roughness: 1 }), -1.05, .595, -1.4)); }
  { const b = new T.Group(); b.position.set(.95, 0, -.95); scene.add(b); b.add(K.mesh(new T.CylinderGeometry(.035, .035, .22, 16), new T.MeshStandardMaterial({ color: 0xd8e8f0, transparent: true, opacity: .55, roughness: .1 }), 0, .11, 0)); b.add(cyl(.016, .016, .03, 0x2a6ac8, 0, .235, 0, 12)); }
  scene.add(cyl(.04, .03, .09, 0xe8e4d8, .72, .045, -.82, 16));
  // the high little window, barred, the night outside
  scene.add(K.mesh(new T.BoxGeometry(.7, .42, .14), K.mat(0x3a3a36), .7, 2.45, -1.66)); { const gl = new T.Mesh(new T.PlaneGeometry(.62, .34), HDR(0x2a3e66, .9)); gl.position.set(.7, 2.45, -1.6); scene.add(gl); }
  for (let i = -2; i <= 2; i++) scene.add(cyl(.012, .012, .36, 0x1c1c1a, .7 + i * .12, 2.45, -1.58, 8));
  { const ml = new T.SpotLight(0x8aa4d8, 6, 5, .5, .8, 1.2); ml.position.set(.7, 2.45, -1.5); ml.target.position.set(.1, .4, .3); scene.add(ml, ml.target); }
  // the bars: verticals, three cross bars, the door with its lock box and hinges
  const steel = K.mat(0x3c3e40, { metalness: .7, roughness: .45 }), BZ = 1.1;
  for (let x = -6.9; x <= 6.91; x += .15) scene.add(K.mesh(new T.CylinderGeometry(.018, .018, 2.9, 10), steel, x, 1.45, BZ));
  for (const y of [.08, 1.05, 2.1, 2.86]) scene.add(K.mesh(new T.BoxGeometry(14, .05, .06), steel, 0, y, BZ));
  scene.add(K.mesh(new T.BoxGeometry(.16, .26, .1), K.mat(0x2a2c2e, { metalness: .6, roughness: .4 }), .55, 1.08, BZ + .02), K.mesh(new T.BoxGeometry(.06, 2.9, .07), steel, .52, 1.45, BZ), K.mesh(new T.BoxGeometry(.06, 2.9, .07), steel, -.52, 1.45, BZ));
  // the corridor: the opposite wall with a notice board, the far doorway, a chair, the tube
  const cw = wall(14, 0, 2.75, 0); scene.add(K.mesh(new T.BoxGeometry(14, .08, 1.8), K.mat(0x9a9484), 0, 2.94, 1.95));
  for (const x of [-7, 7]) scene.add(K.mesh(new T.BoxGeometry(.12, 2.9, 1.8), cream, x, 1.45, 1.95));
  const nb = canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#5a3e26'; g.fillRect(0, 0, w, h); g.fillStyle = '#b89a70'; g.fillRect(14, 14, w - 28, h - 28); const r = rng(9); for (let i = 0; i < 6; i++) { g.fillStyle = ['#f4f0e6', '#f2e6a8', '#e8eef4'][i % 3]; const x = 30 + (i % 3) * 155, y = 30 + Math.floor(i / 3) * 170; g.fillRect(x, y, 130, 150); g.fillStyle = 'rgba(30,30,30,.6)'; for (let l = 0; l < 7; l++) g.fillRect(x + 12, y + 18 + l * 17, 100 - r() * 40, 5); g.fillStyle = '#c83030'; g.beginPath(); g.arc(x + 65, y + 6, 6, 0, 7); g.fill(); } });
  { const m = new T.Mesh(new T.PlaneGeometry(1.1, .82), new T.MeshStandardMaterial({ map: nb, roughness: .9 })); m.position.set(-1.6, 1.6, 2.68); m.rotation.y = PI; scene.add(m); }
  const sg = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#1a3a7a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4f0e6'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.fillText('LOKAP  ·  BLOK B', w / 2, 84); });
  { const m = new T.Mesh(new T.PlaneGeometry(1.2, .3), new T.MeshStandardMaterial({ map: sg, roughness: .6 })); m.position.set(1.4, 2.35, 2.68); m.rotation.y = PI; scene.add(m); }
  { const ch = new T.Group(); ch.position.set(2.6, 0, 2.35); ch.rotation.y = PI + .3; scene.add(ch); const pm = K.mat(0x2a4a8a, { roughness: .6 }); ch.add(K.mesh(new T.BoxGeometry(.42, .04, .4), pm, 0, .45, 0)); ch.add(K.mesh(new T.BoxGeometry(.42, .4, .03), pm, 0, .7, -.2)); for (const [x, z] of [[-.18, -.17], [.18, -.17], [-.18, .17], [.18, .17]]) ch.add(cyl(.012, .012, .45, 0x2a2a2a, x, .225, z, 6)); }
  // the far doorway at the corridor's end (x -6.9): warm light from the duty desk; a door that can close
  { const dw = K.mesh(new T.PlaneGeometry(1.0, 2.1), HDR(0xffd8a0, 1.6), -6.92, 1.05, 1.95); dw.rotation.y = PI / 2; scene.add(dw); }
  const fd = new T.Group(); fd.position.set(-6.88, 0, 1.45); scene.add(fd); fd.add(K.mesh(new T.BoxGeometry(.05, 2.1, 1.0), K.mat(0x5a4632, { roughness: .6 }), 0, 1.05, .5));
  const dl = new T.PointLight(0xffc88a, 4, 6, 1.6); dl.position.set(-6.4, 1.6, 1.95); scene.add(dl);
  scene.farDoor = k => { fd.rotation.y = -1.35 * (1 - clamp(k)); dl.intensity = 4 * (1 - .85 * clamp(k)); }; scene.farDoor(0);
  // the tube over the corridor, just outside the bars; and a second, dead one further down
  const tubeM = HDR(0xe8f4ff, 4.2), tube = new T.Group(); tube.position.set(.2, 2.82, 1.7); scene.add(tube);
  tube.add(K.mesh(new T.BoxGeometry(1.3, .05, .14), K.mat(0xd8d8d0), 0, .04, 0)); const tm = K.mesh(new T.CylinderGeometry(.025, .025, 1.2, 12), tubeM, 0, -.01, 0); tm.rotation.z = PI / 2; tube.add(tm);
  { const d = new T.Group(); d.position.set(-3.6, 2.82, 1.7); scene.add(d); d.add(K.mesh(new T.BoxGeometry(1.3, .05, .14), K.mat(0xd8d8d0), 0, .04, 0)); const t2 = K.mesh(new T.CylinderGeometry(.025, .025, 1.2, 12), K.mat(0x8a9098), 0, -.01, 0); t2.rotation.z = PI / 2; d.add(t2); }
  const tl = new T.SpotLight(0xd8ecff, 13, 9, .9, .7, 1.4); tl.position.set(.2, 2.7, 1.7); tl.target.position.set(.1, 0, -.4); scene.add(tl, tl.target);
  const tl2 = new T.PointLight(0xd8ecff, 3, 6, 1.6); tl2.position.set(.2, 2.6, 2.1); scene.add(tl2);
  scene.tube = tube.position.clone().add(V3(0, -.02, 0));
  scene.flick = T0 => { const r = Math.sin(T0 * 37.1) * Math.sin(T0 * 11.3 + 1) > .93 ? .55 : 1, b = .92 + .08 * Math.sin(T0 * 120); tubeM.color.setRGB(.91 * 4.2 * r * b, .96 * 4.2 * r * b, 4.2 * r * b); tl.intensity = 13 * r * b; tl2.intensity = 1.6 * r * b; };
  return scene;
}
/** Firdaus in the lockup, the same night: the jacket, tie and watch gone; the white shirt left, sleeves the same white */
function firdausLokap() { const p = firdaus(); const shirt = K.mat(0xe6e4de, { roughness: .9 }), hide = [0x7a1a28, 0x8a1e2e, 0x18203a, 0x0e121e];
  p.updateMatrixWorld(true); const kill = [];
  p.traverse(o => { if (!o.isMesh || !o.material || !o.material.color) return; const hx = o.material.color.getHex();
    if (hide.includes(hx)) kill.push(o);
    else if (hx === 0xd8dade && o.material.metalness > .5) kill.push(o);
    else if (hx === 0xf4f4f2 && o.parent === p && Math.abs(o.position.x + .15) < .01) kill.push(o);
    else if (hx === 0x1d2640) { let q = o, arm = false; while (q && q !== p) { if (q === p.parts.armL || q === p.parts.armR) arm = true; q = q.parent; } const wy = o.getWorldPosition(V3()).y; if (arm || (o.parent === p && wy > .92)) o.material = shirt; } });
  kill.forEach(o => o.visible = false); p.name = 'Firdaus (lokap)'; return p; }

// ================= Kononnya Driver Grab — Episod 6: "Penamat" =================
// Rina's kitchen the same night (she tells the truth), the memories in sepia (1993, 1994, the hospital in 2016), the AGM in the morning,
// the empty hall after, the afternoon ride, the cemetery at sunset. Every shot goes through the cinematic lens pass (cine.js).

// ---------- shared ----------
/** walk along a polyline at speed v (m/s) starting at t0: position + facing; returns arc length walked */
function walkPath(p, T0, t0, pts, v = .8, amp = .34, y = 0) {
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(d); L += d; }
  const s = clamp((T0 - t0) * v, 0, L), rmp = smooth((T0 - t0) / .45) * (1 - smooth((s - (L - .3)) / .3));
  let r = s, i = 0; while (i < segs.length - 1 && r > segs[i]) { r -= segs[i]; i++; }
  const a = pts[i], b = pts[i + 1], u = segs[i] ? r / segs[i] : 0, x = lerp(a[0], b[0], u), z = lerp(a[1], b[1], u);
  const ahead = (q) => { let rr = Math.min(L, s + q), j = 0; while (j < segs.length - 1 && rr > segs[j]) { rr -= segs[j]; j++; } const A = pts[j], Bq = pts[j + 1], uu = segs[j] ? rr / segs[j] : 0; return [lerp(A[0], Bq[0], uu), lerp(A[1], Bq[1], uu)]; };
  const [ax, az] = ahead(.35), yaw = Math.atan2(ax - x, az - z);
  P.reset(p); at(p, x, z, isFinite(yaw) && s < L - .05 ? yaw : p.rotation.y, y);
  walkBy(p, s, amp, rmp); life(p, T0, { look: .01, breath: 0 }); blink(p, T0);
  return { s, L, done: s >= L - .001 };
}
const hook5 = (top, big, o, col = '#ff5a4a') => `<div style="position:absolute;top:8%;left:0;right:0;opacity:${o}"><div style="font-size:.5em;letter-spacing:.2em;color:#f6f0e2">${top}</div><div style="font-size:1.2em;letter-spacing:.03em;color:${col};margin-top:.08em">${big}</div></div>`;
const chip6 = (txt, o, col = '#f6f0e2') => `<div style="position:absolute;top:9%;left:0;right:0;opacity:${o}"><span style="font-size:.42em;letter-spacing:.32em;color:${col};border-top:1px solid rgba(246,240,226,.5);border-bottom:1px solid rgba(246,240,226,.5);padding:.25em .8em">${txt}</span></div>`;
const hd5 = p => p.parts.head.getWorldPosition(V3(0, 0, 0)).add(V3(0, .15, 0));
function breathe(p, T0, a = 1, rate = 1.6) { const s = Math.sin(T0 * rate * PI) * .5 + .5; p.parts.torso.scale.set(1 + .012 * s * a, 1 + .01 * s * a, 1 + .025 * s * a); p.parts.head.rotation.x += .03 * s * a; }
/** camera: position, look, focus (all world). Sets the look the lens pass and camSafe read */
function cam6(cam, pos, look, focus) { const L = look.isVector3 ? look.clone() : V3(...look); cam.position.set(...(pos.isVector3 ? pos.toArray() : pos)); cam.lookAt(L); cam.userData.look = L; cam.userData.focusPt = focus ? (focus.isVector3 ? focus.clone() : V3(...focus)) : L.clone(); }
/** body frame: origin, forward, side (local +x) on the floor plane */
function fw6(p) { p.updateMatrixWorld(true); const c = p.localToWorld(V3(0, 0, 0)); return [c, p.localToWorld(V3(0, 0, 1)).sub(c).setY(0).normalize(), p.localToWorld(V3(1, 0, 0)).sub(c).setY(0).normalize()]; }
/** a world point d in front of p at height y, s to its local +x */
function front6(p, d, y, s = 0) { const [c, f, sd] = fw6(p); return c.clone().setY(y).addScaledVector(f, d).addScaledVector(sd, s); }
/** seated on a seat whose top is at height top (origin over the seat's centre) */
function seat6(p, x, z, ry, top = .48) { P.reset(p); at(p, x, z, ry, top - .825); K.sit(p); }
function sitLife(p, T0, o = {}) { life(p, T0, { look: o.look ?? .012 }); blink(p, T0, o.blink || 3.6); breathe(p, T0, o.br ?? .5); p.position.y = p.baseY; }
/** both hands resting at height y, d in front, w apart */
function hands6(p, d, y, w = .16, T0 = 0) { const j = Math.sin(T0 * .7) * .004; reach(p, 'armL', front6(p, d, y, -w + j)); reach(p, 'armR', front6(p, d, y, w - j)); }
/** the arm whose shoulder is nearer a world point */
const nearArm = (p, wp) => LW(p, -.34, 1.35, 0).distanceTo(wp) < LW(p, .34, 1.35, 0).distanceTo(wp) ? 'armL' : 'armR';
const other = a => a === 'armL' ? 'armR' : 'armL';
/** a soft tear: a glossy drop sliding down one cheek (k 0..1 shows it) */
function tear6(scene, p, side = 1) { const d = K.mesh(new T.SphereGeometry(.014, 12, 10), new T.MeshStandardMaterial({ color: 0xd8f0ff, emissive: 0x6aa0c8, emissiveIntensity: .5, roughness: 0, transparent: true, opacity: .85 })); d.scale.y = 1.4; scene.add(d);
  return (T0, k) => { const ph = (T0 * .22) % 1; p.parts.head.updateMatrixWorld(true); d.position.copy(p.parts.head.localToWorld(V3(side * .09, .19 - ph * .12, .235 + ph * .015))); d.visible = k > .05; d.scale.setScalar(k > .05 ? 1 : .001).setY(1.4 * (k > .05 ? 1 : .001)); }; }


// ======================= Menantu Yang Dihina: cast =======================
/** realistic face kit, layered on a K.person head (skin sphere r .24, y-scale 1.12, centred at y .24).
    Replaces the ink dots/bars with: eyeballs (white, curved iris + pupil, catch-light) in lids with a lash line, tapered arched
    brows, a modelled nose (bridge, tip, wings, nostrils), shaped lips (cupid's bow), cheekbones, chin, jaw, a painted skin map
    (warmth, blush, stubble) and optional age lines. Keeps parts.eyes / parts.mouth / parts.browL/R so blink, talk and P.brows work. */
function realFace(p, o = {}) {
  const q = p.parts, h = q.head, sk = h.children[0], skin = new T.Color(o.skin), hairC = new T.Color(o.brow ?? 0x15100c);
  const female = !!o.female, R = .24;
  // ---- sculpt: gaussian bumps on a dense head sphere, so the face is one smooth surface ----
  const G = (x, y, cx, cy, sx, sy, a) => a * Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2));
  const disp = (x, y) => { let d = 0; const ax = Math.abs(x), M = female ? 0 : 1;
    d += G(ax, y, .085, .262, .05, .032, female ? -.011 : -.017);    // eye sockets (deeper for the men: a set-in, defined eye)
    d += G(ax, y, .08, .308, .065, .017, female ? .005 : .013);      // brow ridge
    d += G(x, y, 0, .243, .0135, .05, .026) + G(x, y, 0, .285, .02, .016, -.002);   // a high, straight nose bridge
    d += G(x, y, 0, .193, .0145, .017, .031);                        // a refined tip
    d += G(ax, y, .0195, .184, .0105, .0105, .012);                  // narrower wings
    d += G(x, y, 0, .14, .03, .008, female ? .011 : .009) + G(x, y, 0, .119, .027, .0105, female ? .015 : .011) + G(x, y, 0, .129, .034, .0028, -.0038);   // lips, mouth line
    d += G(x, y, 0, .157, .0065, .011, -.003);                       // philtrum groove
    d += G(x, y, 0, .096, .024, .008, -.0045);                       // fold under the lower lip
    d += female ? G(x, y, 0, .058, .028, .03, .012) : G(x, y, 0, .055, .036, .028, .012);   // chin
    d += G(ax, y, .118, .218, .038, .026, female ? .012 : .01);       // cheekbones
    d += G(ax, y, .13, .15, .045, .04, female ? -.004 : -.011);       // hollow under the cheekbone
    d += G(ax, y, .205, .3, .04, .06, -.008);                          // temples
    d += G(ax, y, .2, .03, .08, .11, female ? -.03 : -.024);          // taper to the chin (a V for the women)
    return d; };
  const sz0 = (x, y) => Math.sqrt(Math.max(0, R * R - x * x - ((y - .24) / 1.12) ** 2)), sz = (x, y) => sz0(x, y) + disp(x, y);
  const geo = new T.SphereGeometry(R, 384, 256), pa = geo.attributes.position;
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y0 = pa.getY(i), z = pa.getZ(i), Y = y0 * 1.12 + .24; let k = 1;
    if (z > 0) k = 1 + disp(x, Y) * Math.min(1, z / .08) / R;
    let X = x * k, Yn = y0 * k, Z = z * k; const Yw = Yn * 1.12 + .24;
    if (Yw < .1) { const t = clamp((.1 - Yw) / .16); Yn = ((.1 + (Yw - .1) * 1.13) - .24) / 1.12; const nk = 1 - (female ? .16 : .1) * t * t; X *= nk; Z *= nk > 0 ? 1 - (1 - nk) * .35 : 1; }   // a longer, slimmer lower face
    pa.setXYZ(i, X, Yn, Z); }
  geo.computeVertexNormals(); sk.geometry = geo;
  // ---- painted skin: uv of a face point, then warmth, blush, lips, nostrils, stubble, lines ----
  const TW = 2048, TH = 1024, uv = (x, y) => { const ny = clamp((y - .24) / (1.12 * R), -1, 1), th = Math.acos(ny), ph = Math.acos(clamp(-x / (R * Math.sin(th)), -1, 1)); return [ph / (2 * PI) * TW, th / PI * TH]; };
  const lipC = skin.clone().lerp(new T.Color(o.lip ?? 0x9a4848), female ? .85 : .4);
  const tex = canvasTex(TW, TH, (g) => {
    g.fillStyle = '#' + skin.getHexString(); g.fillRect(0, 0, TW, TH);
    const blob = (x, y, r, col) => { const [u, v] = uv(x, y), rr = r / (2 * PI * R) * TW, gr = g.createRadialGradient(u, v, 0, u, v, rr); gr.addColorStop(0, col); gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.fillRect(u - rr, v - rr, rr * 2, rr * 2); };
    for (const s of [-1, 1]) { blob(s * .105, .19, .06, `rgba(205,90,80,${female ? .26 : .12})`); blob(s * .082, .238, .03, 'rgba(70,35,25,.16)'); blob(s * .082, .29, .04, 'rgba(70,35,25,.08)'); }
    blob(0, .19, .025, 'rgba(195,95,85,.14)');
    if (o.stubble) { const r = rng(7), sm2 = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
      for (let i = 0; i < 60000; i++) { const x = (r() - .5) * .3, y = -.03 + r() * .21, ax = Math.abs(x);
        let m = (1 - sm2(.13, .175, y)) * (1 - sm2(.11, .15, ax + Math.max(0, y - .05) * .25));          // fade out up the cheeks and at the sides
        if (y > .108 && y < .149 && ax < .038) m *= .15; if (y > .1 && y < .2 && ax > .035 && ax < .06 && y > .16) m *= .5;
        if (r() > m) continue; const [u, v] = uv(x, y); g.fillStyle = `rgba(25,16,10,${.05 + r() * .1})`; g.fillRect(u, v, 1.4, 1.4); } }
    // lips: upper with a cupid's bow, fuller lower
    const L = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => { const [u, v] = uv(x, y); i ? g.lineTo(u, v) : g.moveTo(u, v); }); g.closePath(); };
    g.fillStyle = '#' + lipC.getHexString(); L([[-.036, .129], [-.024, .1375], [-.009, .1465], [0, .1425], [.009, .1465], [.024, .1375], [.036, .129], [.02, .1275], [0, .128], [-.02, .1275]]); g.fill();
    g.fillStyle = '#' + lipC.clone().multiplyScalar(1.04).getHexString(); L((female ? [[-.035, .129], [-.023, .121], [-.01, .1075], [0, .106], [.01, .1075], [.023, .121], [.035, .129], [0, .1295]] : [[-.034, .129], [-.022, .1225], [-.009, .1105], [0, .109], [.009, .1105], [.022, .1225], [.034, .129], [0, .1295]])); g.fill();
    g.strokeStyle = 'rgba(60,20,18,.85)'; g.lineWidth = 3; L([[-.034, .129], [-.015, .1283], [0, .1287], [.015, .1283], [.034, .129]]); g.stroke();
    for (const s of [-1, 1]) { const [u, v] = uv(s * .0105, .1735); g.fillStyle = 'rgba(40,18,12,.85)'; g.beginPath(); g.ellipse(u, v, 9, 4, 0, 0, 2 * PI); g.fill(); }
    if (o.age) { g.strokeStyle = `rgba(80,40,30,${.26 * o.age})`; g.lineWidth = 3; for (const s of [-1, 1]) { L([[s * .03, .178], [s * .046, .152], [s * .05, .122]]); g.stroke(); L([[s * .062, .232], [s * .085, .226], [s * .106, .234]]); g.stroke(); L([[s * .125, .27], [s * .137, .258]]); g.stroke(); } }
    const r2 = rng(3); for (let i = 0; i < 40000; i++) { g.fillStyle = `rgba(${r2() < .5 ? '0,0,0' : '255,240,230'},${r2() * .03})`; g.fillRect(r2() * TW, r2() * TH, 2, 2); }
  });
  sk.material = new T.MeshStandardMaterial({ map: tex, roughness: .58 });
  q.eyes.forEach(e => e.visible = false); if (q.browL) q.browL.visible = q.browR.visible = false; if (p.userData.hp) p.userData.hp.nose.visible = false;
  const SM = (c, r = .6) => new T.MeshStandardMaterial({ color: c, roughness: r }), SKM = SM(skin.getHex(), .58), dark = k => skin.clone().multiplyScalar(k).getHex();
  // ---- eyes ----
  const WH = SM(0xf1ebe4, .25), IR = new T.MeshStandardMaterial({ color: o.iris ?? 0x2c1a10, roughness: .15, emissive: o.iris ?? 0x2c1a10, emissiveIntensity: .2 }), PU = SM(0x050403, .1), LASH = SM(0x1a120c, .7);
  q.eyes = [-1, 1].map(s => {
    const x = s * .082, y = .26, g = new T.Group(); g.position.set(x, y, sz(x, y) - .03); g.scale.setScalar(female ? 1.24 : 1.17); h.add(g);
    g.add(new T.Mesh(new T.SphereGeometry(.034, 40, 28), WH));
    const ir = new T.Mesh(new T.SphereGeometry(.0342, 40, 10, 0, 2 * PI, 0, .5), IR); ir.rotation.x = PI / 2; g.add(ir);
    const pu = new T.Mesh(new T.SphereGeometry(.0344, 40, 8, 0, 2 * PI, 0, .21), PU); pu.rotation.x = PI / 2; g.add(pu);
    g.add(K.mesh(new T.SphereGeometry(.0045, 12, 8), new T.MeshBasicMaterial({ color: 0xffffff }), .008, .009, .0332));
    const lid = top => { const L = new T.Group(), th = top ? PI * .41 : PI * .33, r = top ? .0366 : .0356, arch = top ? .17 : .1;
      // a cap whose edge arches over the iris (almond eye): coverage shrinks toward the front (+z)
      const edge = phi => th * (1 - arch * Math.max(0, Math.sin(phi)) ** 2);
      const cg = new T.SphereGeometry(r, 48, 14, 0, 2 * PI, top ? 0 : PI - th, th), ca = cg.attributes.position;
      for (let i = 0; i < ca.count; i++) { const x = ca.getX(i), y = ca.getY(i), z = ca.getZ(i), yy = top ? y : -y, t0 = Math.acos(clamp(yy / r, -1, 1)), phi = Math.atan2(z, x), t1 = t0 / th * edge(phi), sn = Math.sin(t1), k = Math.hypot(x, z) || 1;
        ca.setXYZ(i, x / k * r * sn || 0, (top ? 1 : -1) * r * Math.cos(t1), z / k * r * sn || 0); }
      cg.computeVertexNormals(); L.add(new T.Mesh(cg, SKM));
      const ep = (phi, rr, lift = 0) => { const t1 = edge(phi) - lift; return V3(Math.cos(phi) * rr * Math.sin(t1), (top ? 1 : -1) * rr * Math.cos(t1), Math.sin(phi) * rr * Math.sin(t1)); };
      const line = (rr, lift, rad, m) => { const pts = []; for (let i = 0; i <= 24; i++) pts.push(ep(.08 + i / 24 * (PI - .16), rr, lift)); L.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 48, rad, 8), m)); };
      if (top) { line(r * 1.01, 0, female ? .0038 : .0028, LASH); line(r * 1.03, .3, .0014, SM(dark(.66))); line(r * 1.02, .2, .0022, SKM); } else line(r * 1.005, 0, .0013, SM(dark(.72)));
      if (top && female) for (let i = 0; i < 9; i++) { const ph = .5 + i / 8 * (PI - 1), w = ep(ph, r * 1.01), c = K.mesh(new T.ConeGeometry(.0011, .006, 5), LASH, w.x, w.y + .0025, w.z + .001); c.rotation.set(-.6, 0, (ph - PI / 2) * .6); L.add(c); }
      if (top && female) { const w = ep(s < 0 ? .1 : PI - .1, r * 1.01), wing = K.mesh(new T.ConeGeometry(.0032, .011, 8), LASH, w.x - s * .003, w.y + .002, w.z); wing.rotation.z = s * 1.15; L.add(wing); }
      L.rotation.x = top ? .04 : -.3; g.add(L); return L; };
    g.userData.lids = [lid(true), lid(false)]; return g; });
  // ---- brows: tapered, on the sculpted ridge; P.brows rotates the groups ----
  const BM = SM(hairC.getHex(), .9);
  const brow = s => { const cx = s * .088, cy = female ? .328 : .318, Gp = new T.Group(); Gp.position.set(cx, cy, sz(cx, cy)); h.add(Gp);
    const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12, ax = .034 + .104 * u, y = female ? .017 * Math.sin(PI * Math.min(1, u * 1.3)) - .007 * u : .006 * Math.sin(PI * Math.min(1, u * 1.15)) + .002 * u; pts.push(V3(s * ax - cx, y, sz(s * ax, cy + y) - sz(cx, cy) + .0015)); }
    const cv = new T.CatmullRomCurve3(pts), TS = 48, RS = 8, tg = new T.TubeGeometry(cv, TS, 1, RS), ta = tg.attributes.position, r0 = female ? .0058 : .0112, c = V3();
    for (let i = 0; i < ta.count; i++) { const j = Math.floor(i / (RS + 1)), u = j / TS; cv.getPointAt(u, c); const rr = r0 * (1 - (female ? .72 : .55) * u ** 1.4) * (u < .06 ? .55 + u / .06 * .45 : 1); ta.setXYZ(i, c.x + (ta.getX(i) - c.x) * rr, c.y + (ta.getY(i) - c.y) * rr, c.z + (ta.getZ(i) - c.z) * rr); }
    tg.computeVertexNormals(); Gp.add(new T.Mesh(tg, BM));
    Gp.scale.z = .6; return Gp; };
  q.browL = brow(-1); q.browR = brow(1);
  // ---- mouth: the dark opening that talk() stretches, on the painted line ----
  q.mouth.geometry = new T.CapsuleGeometry(.0022, .062, 6, 16).rotateZ(PI / 2); q.mouth.material = new T.MeshBasicMaterial({ color: 0x2a1210 }); q.mouth.position.set(0, .1288, sz(0, .1288) - .0005);
  // ---- ears: an inner bowl ----
  if (p.userData.hp) p.userData.hp.ears.forEach(e => { const i = K.mesh(new T.SphereGeometry(.03, 20, 14), SM(dark(.72)), e.position.x * 1.06, .225, .004); i.scale.set(.3, .78, .55); i.visible = e.visible; h.add(i); });
  p.userData.faceZ = sz; return p;
}
/** gaze for realFace characters: set p.userData.gaze = a world point (or a function returning one). Aimed at render time,
    after the scene hook has posed everyone, so head turns and IK never leave the eyes stale. */
function eyesAt(p, wp) { p.userData.gaze = wp; }
{ const HS = T.Scene; T.Scene = class extends HS { constructor() { super(); const h0 = this.onBeforeRender;
  this.onBeforeRender = (r, s, c, ...x) => { h0 && h0(r, s, c, ...x); let any = false;
    s.traverse(o => { const g = o.userData && o.userData.gaze; if (!g || !o.parts) return; any = true; o.updateMatrixWorld(true); const wp = typeof g === 'function' ? g() : g;
      o.parts.eyes.forEach(e => { if (e.userData.lids) e.lookAt(wp); }); });
    if (any) s.updateMatrixWorld(); }; } }; }
/** raise the hairline to a real forehead (the toy cap comes down to the brows) */
function realHairline(p, hex) { const h = p.parts.head, hr = h.children[2]; hr.geometry = new T.SphereGeometry(.255, 64, 32, 0, PI * 2, 0, PI * .37); return p; }
/** DETAIL face: the same toy head and proportions as everyone else, with a richer face drawn on it: glossy eyes (white, big
    brown iris, pupil, two catch-lights) under a lash line, tapered brows, a smaller nose, shaped lips, a touch of blush,
    optional age lines. Keeps parts.eyes / parts.mouth / parts.browL/R, so blink, talk and P.brows still work. */
function detailFace(p, o = {}) {
  // FACEV 'plain': keep the simple Driver Grab face of the base model (ink eyes, brows, ball nose, mouth line); only faceZ is provided
  if (window.FACEV === 'plain') { const R0 = .24; p.userData.faceZ = (x, y) => Math.sqrt(Math.max(0, R0 * R0 - x * x - ((y - .24) / 1.12) ** 2)); return p; }
  const q = p.parts, h = q.head, skin = new T.Color(o.skin), female = !!o.female, R = .24;
  const sz = (x, y) => Math.sqrt(Math.max(0, R * R - x * x - ((y - .24) / 1.12) ** 2));
  const SM = (c, r = .5) => new T.MeshStandardMaterial({ color: c, roughness: r }), dark = k => skin.clone().multiplyScalar(k).getHex();
  q.eyes.forEach(e => e.visible = false); if (q.browL) q.browL.visible = q.browR.visible = false;
  const LASH = SM(0x16100c, .6), WH = SM(0xfaf6f0, .3), IR = new T.MeshStandardMaterial({ color: o.iris ?? 0x3a2214, roughness: .12, emissive: o.iris ?? 0x3a2214, emissiveIntensity: .25 }), PU = SM(0x060404, .1), HI = new T.MeshBasicMaterial({ color: 0xffffff });
  q.eyes = [-1, 1].map(s => { const x = s * .086, y = .252, g = new T.Group(); g.position.set(x, y, sz(x, y) - .012); g.rotation.y = s * .32; h.add(g);
    const ew = K.mesh(new T.SphereGeometry(.036, 40, 28), WH); ew.scale.set(1.12, 1.12, .42); g.add(ew); if (!female) g.scale.set(1, .92, 1);
    const ir = K.mesh(new T.SphereGeometry(.027, 40, 28), IR, 0, -.002, .0068); ir.scale.set(1, 1.1, .4); g.add(ir);
    const pu = K.mesh(new T.SphereGeometry(.0135, 32, 20), PU, 0, -.002, .011); pu.scale.set(1, 1.1, .35); g.add(pu);
    g.add(K.mesh(new T.SphereGeometry(.0068, 16, 12), HI, .009, .01, .0155), K.mesh(new T.SphereGeometry(.0034, 12, 8), HI, -.008, -.011, .0152));
    // upper lid: a skin cap over the top of the eye, the lash line on its edge (lower and calmer for the men)
    const th = female ? PI * .36 : PI * .42, arch = female ? .38 : .2, tilt = female ? .05 : .2, rr = .0368, SCL = V3(1.12, 1.12, .44), LID = new T.Group(); LID.rotation.x = tilt; g.add(LID);
    const edge = phi => th * (1 - arch * Math.max(0, Math.sin(phi)) ** 2);              // the edge arches up over the iris
    const cg = new T.SphereGeometry(rr, 48, 14, 0, 2 * PI, 0, th), ca = cg.attributes.position;
    for (let i = 0; i < ca.count; i++) { const x = ca.getX(i), y = ca.getY(i), z = ca.getZ(i), t0 = Math.acos(clamp(y / rr, -1, 1)), phi = Math.atan2(z, x), t1 = t0 / th * edge(phi), k = Math.hypot(x, z);
      if (k > 1e-9) ca.setXYZ(i, x / k * rr * Math.sin(t1), rr * Math.cos(t1), z / k * rr * Math.sin(t1)); }
    cg.computeVertexNormals(); const cap = new T.Mesh(cg, SM(skin.getHex(), .55)); cap.scale.copy(SCL); LID.add(cap);
    const ep = phi => { const t = edge(phi); return V3(Math.cos(phi) * rr * Math.sin(t) * SCL.x, rr * Math.cos(t) * SCL.y, Math.sin(phi) * rr * Math.sin(t) * SCL.z + .0012); };
    const lp = []; for (let i = 0; i <= 24; i++) lp.push(ep(.02 + i / 24 * (PI - .04)));
    LID.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(lp), 48, female ? .0056 : .0042, 8), LASH));
    if (female) { const e = ep(s < 0 ? .03 : PI - .03), w = K.mesh(new T.ConeGeometry(.0052, .016, 10), LASH, e.x - s * .004, e.y + .002, e.z); w.rotation.z = s * 1.05; LID.add(w); }
    else { const cr = []; for (let i = 0; i <= 20; i++) { const e = ep(.25 + i / 20 * (PI - .5)); cr.push(e.add(V3(0, .009, 0))); } LID.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(cr), 32, .0014, 6), SM(dark(.72)))); }
    return g; });
  // tapered brows on the skull surface
  const BM = SM(o.brow ?? 0x15100c, .9);
  const brow = s => { const cx = s * .088, cy = female ? .33 : .322, Gp = new T.Group(); Gp.position.set(cx, cy, sz(cx, cy)); h.add(Gp);
    const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12, ax = .036 + .1 * u, y = female ? .016 * Math.sin(PI * Math.min(1, u * 1.3)) - .006 * u : .007 * Math.sin(PI * Math.min(1, u * 1.15)) + .001 * u; pts.push(V3(s * ax - cx, y, sz(s * ax, cy + y) - sz(cx, cy) + .003)); }
    const cv = new T.CatmullRomCurve3(pts), TS = 48, RS = 8, tg = new T.TubeGeometry(cv, TS, 1, RS), ta = tg.attributes.position, r0 = female ? .0068 : .0115, c = V3();
    for (let i = 0; i < ta.count; i++) { const j = Math.floor(i / (RS + 1)), u = j / TS; cv.getPointAt(u, c); const rr = r0 * (1 - (female ? .7 : .5) * u ** 1.4) * (u < .06 ? .6 + u / .06 * .4 : 1); ta.setXYZ(i, c.x + (ta.getX(i) - c.x) * rr, c.y + (ta.getY(i) - c.y) * rr, c.z + (ta.getZ(i) - c.z) * rr); }
    tg.computeVertexNormals(); const m = new T.Mesh(tg, BM); m.scale.z = .6; Gp.add(m); return Gp; };
  q.browL = brow(-1); q.browR = brow(1);
  // nose: 'ball' (the toy nose, smaller), 'button' (small neat tip + wings), 'mancung' (a clear straight bridge)
  const NS = o.nose || window.NOSE || 'button', NM = h.children[0].material, add = (m, x, y, z, sx = 1, sy = 1, sz2 = 1) => { m.position.set(x, y, z); m.scale.set(sx, sy, sz2); h.add(m); return m; };
  if (p.userData.hp) p.userData.hp.nose.scale.set(.78, 1.0, .8);
  if (NS !== 'ball' && p.userData.hp) { p.userData.hp.nose.visible = false; const mc = NS === 'mancung', sk = h.children[0];
    // sculpted into the head itself, so the nose is one smooth form with the face (no seams, no stuck-on parts)
    const G = (x, y, cx, cy, sx, sy, a) => a * Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2));
    const nd = (x, y) => { const ax = Math.abs(x); return mc
      ? G(x, y, 0, .238, .012, .042, .02) + G(x, y, 0, .192, .015, .016, .03) + G(ax, y, .018, .184, .0105, .0105, .011) - G(x, y, 0, .176, .01, .005, .004)
      : G(x, y, 0, .226, .011, .026, .007) + G(x, y, 0, .193, .0165, .016, .03) + G(ax, y, .0175, .185, .011, .0105, .011) - G(x, y, 0, .177, .01, .005, .004); };
    const geo = new T.SphereGeometry(R, 320, 220), pa = geo.attributes.position;
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y0 = pa.getY(i), z = pa.getZ(i); if (z <= 0) continue; const Y = y0 * 1.12 + .24; if (Math.abs(x) > .08 || Y < .12 || Y > .32) continue;
      const k = 1 + nd(x, Y) / R; pa.setXYZ(i, x * k, y0 * k, z * k); }
    geo.computeVertexNormals(); sk.geometry = geo;
    for (const s of [-1, 1]) add(new T.Mesh(new T.SphereGeometry(.0038, 12, 8), SM(dark(.55), .9)), s * .0092, .1778, sz(.0092, .1778) + nd(.0092, .1778) - .0014, 1.4, .5, .6); }
  // mouth: shaped lips (women) / a relaxed line with a lower-lip hint (men); the dark opening that talk() stretches sits between
  const tube = (pts, r, m) => h.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x, y, dz = 0]) => V3(x, y, sz(x, y) + .003 + dz))), 32, r, 8), m));
  if (female) {
    // neat lips: two pillow-shaped surfaces that follow the face and taper to sharp corners (top lip with a cupid's bow, fuller lower lip)
    const lipHex = skin.clone().lerp(new T.Color(o.lip ?? 0xc0606a), o.age ? .62 : .78), W = o.age ? .031 : .029, ML = .1292;
    const pillow = (lo, hi, bul, mat) => { const NU = 48, NV = 10, pos = [], idx = [];
      for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const t = i / NU * 2 - 1, x = t * W, v = j / NV, a = lo(x), b = hi(x), y = a + (b - a) * v;
        const z = sz(x, y) + .0009 + bul * Math.sin(PI * v) ** .7 * (1 - Math.abs(t) ** 2.2); pos.push(x, y, z); }
      for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new T.Mesh(g, mat); h.add(m); return m; };
    const env = x => Math.max(0, 1 - (Math.abs(x) / W) ** 2);
    const line = x => ML + .0012 * env(x) - .0008 * (Math.abs(x) / W) ** 4;                                           // mouth line, corners turned slightly up
    const bow = x => { const ax = Math.abs(x) / W; return .0088 * Math.pow(env(x), .55) * (1 - .32 * Math.exp(-(((ax) / .12) ** 2))) + .0012 * Math.exp(-(((ax - .3) / .14) ** 2)); };
    const up = pillow(line, x => line(x) + bow(x) * (o.age ? .75 : 1), .0028, SM(new T.Color(lipHex).multiplyScalar(.9).getHex(), .45));                 // upper lip, a shade darker
    const dn = pillow(x => line(x) - .0112 * (o.age ? .78 : 1) * Math.pow(env(x * 1.06), .7), line, .0042, SM(lipHex, .32));                               // lower lip, catches the light
    tube([[-W * .82, line(-W * .82)], [-W * .5, line(-W * .5)], [0, line(0)], [W * .5, line(W * .5)], [W * .82, line(W * .82)]].map(([x, y]) => [x, y, -.0024]), .00055, SM(new T.Color(lipHex).multiplyScalar(.45).getHex(), .6));
    up.add(h.children[h.children.length - 1]);   // the fine mouth line rides with the upper lip, so it never crosses the opening
    // talking: the lips part around the dark opening as talk() stretches it
    const gap = () => .0016 * Math.max(0, q.mouth.scale.y - 1);
    q.upLip = up; q.dnLip = dn; up.onBeforeRender = () => { up.position.y = gap() * .35; up.updateMatrixWorld(); }; dn.onBeforeRender = () => { dn.position.y = -gap() * .9; dn.updateMatrixWorld(); };
  } else {
    // men: a fine mouth line and a soft lower lip that ride with the dark opening (smirk shifts and tilts it, talk opens it), so they never come apart
    tube([[-.034, .1302], [-.015, .128], [0, .1285], [.015, .128], [.034, .1302]], .0021, SM(dark(.45), .6)); const ln = h.children[h.children.length - 1];
    tube([[-.015, .1215], [0, .1198], [.015, .1215]], .0038, SM(dark(.82), .6)); const lw = h.children[h.children.length - 1];
    const MY = .1288, MZ = sz(0, MY); [ln, lw].forEach(m => { m.geometry.translate(0, -MY, -MZ); m.position.set(0, MY, MZ); });
    const ride = (m, k) => { m.onBeforeRender = () => { const q0 = q.mouth, b = q0.userData.base, sy = Math.min(1.9, q0.scale.y / (b ? b.s.y : 1)), g = .0024 * Math.max(0, sy - 1);
      m.position.x = q0.position.x - (b ? b.x : 0); m.rotation.z = q0.rotation.z - (b ? b.z : 0); m.scale.x = q0.scale.x / (b ? b.s.x : 1); m.position.y = MY + k * g; m.updateMatrixWorld(); }; };
    ride(ln, .35); ride(lw, -.9);
    q.mouth.onBeforeRender = () => { const q0 = q.mouth, b = q0.userData.base, by = b ? b.s.y : 1; if (q0.scale.y > 1.9 * by) { q0.scale.y = 1.9 * by; q0.updateMatrixWorld(); } }; }
  q.mouth.geometry = female ? new T.CapsuleGeometry(.0016, .046, 6, 16).rotateZ(PI / 2) : new T.CapsuleGeometry(.0024, .058, 6, 16).rotateZ(PI / 2); q.mouth.material = new T.MeshBasicMaterial({ color: female ? 0x3a1614 : 0x4a1c18 }); q.mouth.position.set(0, .1295, sz(0, .1295) + (female ? .0004 : .002));
  // blush
  const BL = new T.MeshBasicMaterial({ color: 0xe8706a, transparent: true, opacity: female ? .26 : .035, depthWrite: false });
  for (const s of [-1, 1]) { const b = K.mesh(new T.SphereGeometry(.036, 24, 16), BL, s * .13, .19, sz(.13, .19) - .002); b.scale.set(1.15, .72, .18); b.rotation.y = s * .55; h.add(b); }
  // age lines (drawn, cartoon-style)
  if (o.age) { const LM = SM(dark(.7), .9); for (const s of [-1, 1]) { tube([[s * .034, .176], [s * .05, .152], [s * .054, .126]], .0022, LM); tube([[s * .066, .222], [s * .088, .216], [s * .108, .224]], .0016, LM); } }
  if (p.userData.hp) p.userData.hp.ears.forEach(e => { const i = K.mesh(new T.SphereGeometry(.03, 20, 14), SM(dark(.75)), e.position.x * 1.06, .225, .004); i.scale.set(.3, .78, .55); i.visible = e.visible; h.add(i); });
  p.userData.faceZ = sz; p.userData.detail = true; return p;
}
/** strand texture for hair caps */
function hairTex(hex) { const c = new T.Color(hex); return canvasTex(512, 512, (g, w, hh) => { g.fillStyle = '#' + c.getHexString(); g.fillRect(0, 0, w, hh); const r = rng(11);
  for (let i = 0; i < 2600; i++) { const x = r() * w, y = r() * hh, l = 20 + r() * 60, k = r() < .5 ? 'rgba(255,255,255,' + (r() * .06) + ')' : 'rgba(0,0,0,' + (r() * .25) + ')'; g.strokeStyle = k; g.lineWidth = 1 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 6, y + l); g.stroke(); } }); }
function realHair(p, hex, gloss = .7) { const m = new T.MeshStandardMaterial({ map: hairTex(hex), roughness: gloss }); p.parts.head.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === new T.Color(hex).getHex() && o.material !== p.parts.browL?.children[0]?.material) o.material = m; }); return p; }

/** sculpted hair: one shell offset from the skull by a thickness field. Outside the hair the shell sinks under the skin, so the
    hairline is where the field crosses zero: a smooth edge at any resolution. spec: line(a) hairline height by azimuth a (0 front,
    pi back), thick(X,Y,Z,a,inside) thickness in metres, col(X,Y,Z,a) -> [r,g,b]. Head space: skull r .24, y-scale 1.12, centre y .24 */
function hairShell(p, spec) {
  const h = p.parts.head, R = .24, inv = new T.MeshBasicMaterial({ visible: false }); h.children[1].material = inv; h.children[2].material = inv;
  const geo = new T.SphereGeometry(1, 256, 160, 0, 2 * PI, 0, PI * .82), pa = geo.attributes.position, cols = new Float32Array(pa.count * 3), n = V3();
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  for (let i = 0; i < pa.count; i++) { const vx = pa.getX(i), vy = pa.getY(i), vz = pa.getZ(i), X = R * vx, Y = R * 1.12 * vy + .24, Z = R * vz, a = Math.abs(Math.atan2(vx, vz));
    const m = sstep(0, .006, Y - spec.line(a, X, Z)), t = m * spec.thick(X, Y, Z, a) - .0025;
    n.set(vx, vy / 1.12, vz).normalize(); pa.setXYZ(i, X + n.x * t, Y + n.y * t, Z + n.z * t);
    const c = spec.col(X, Y, Z, a); cols[i * 3] = c[0]; cols[i * 3 + 1] = c[1]; cols[i * 3 + 2] = c[2]; }
  geo.setAttribute('color', new T.BufferAttribute(cols, 3)); geo.computeVertexNormals();
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: spec.rough ?? .6, metalness: spec.metal ?? 0 })); m.castShadow = m.receiveShadow = true; h.add(m); return m;
}
const lerpKeys = (keys, x) => { for (let i = 1; i < keys.length; i++) if (x <= keys[i][0]) { const [a, ya] = keys[i - 1], [b, yb] = keys[i], t = (x - a) / (b - a), u = t * t * (3 - 2 * t); return ya + (yb - ya) * u; } return keys[keys.length - 1][1]; };
const GX = (x, c, s) => Math.exp(-(((x - c) / s) ** 2));
/** DIN: two-block, after the user's reference. A full textured top in chunky locks, the fringe falling forward onto the forehead
    to just above the brows with pointed tips; the top overhangs very short faded sides; a tapered nape */
function twoBlock(p, hex, skinHex) {
  const hc = new T.Color(hex), lt = new T.Color(hex).lerp(new T.Color(0x6a4c3a), .32), sk = new T.Color(skinHex);
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  // chunky locks that curl as they come down from the crown (the angle twists with height), uneven sizes
  const tw = (a, Y) => a + .9 * Math.max(0, .47 - Y) * (a < 1.2 ? 1 : .3);
  const lock = (a, Y = .4) => { const b = tw(a, Y); return .55 * Math.sin(b * 9 + .4) + .3 * Math.sin(b * 16 + 2.3) + .15 * Math.sin(b * 27 + 1.1); };
  const tips = a => { const b = tw(a, .35); return .016 * Math.max(0, Math.sin(b * 9 + .4)) ** 3 + .01 * Math.max(0, Math.sin(b * 16 + 2.3)) ** 3; };
  const line = (a) => a < .8 ? lerpKeys([[0, .362], [.3, .354], [.55, .354], [.8, .362]], a) + .018 * GX(a, .16, .07) - tips(a) * (1 - sstep(.6, .8, a)) * (1 - GX(a, .16, .08))
    : lerpKeys([[.8, .362], [1.0, .31], [1.15, .24], [1.3, .3], [1.75, .22], [2.3, .11], [PI, .075]], a);
  const block = a => a < .7 ? line(a) - .002 : lerpKeys([[.7, line(.7) - .002], [.95, .372], [1.8, .372], [2.5, .345], [PI, .335]], a);
  return hairShell(p, { rough: .62, line,
    thick: (X, Y, Z, a) => { const B = sstep(-.004, .004, Y - block(a)), e = sstep(0, .025, Y - line(a)) * (a < .8 ? 1 : 0) + (a < .8 ? 0 : 1);
      const top = .02 + .034 * GX(Y, .49, .085) + (Z > 0 ? .014 * GX(a, 0, .8) * GX(Y, .42, .05) : 0) + .006 * lock(a, Y) * sstep(.33, .41, Y) + .0009 * Math.sin(tw(a, Y) * 58);
      return .0055 + (top * (.4 + .6 * e) - .0055) * B; },
    col: (X, Y, Z, a) => { const B = sstep(-.004, .004, Y - block(a)), f = sstep(line(a), block(a), Y), nz = ((Math.sin(X * 12989.8 + Y * 78233 + Z * 37719) * 43758.5453) % 1 + 1) % 1 * .12 - .06;
      const side = hc.clone().lerp(sk, clamp(.08 + .45 * (1 - f) ** 1.5 + nz)), topc = hc.clone().lerp(lt, clamp(.4 * (lock(a, Y) * .5 + .5) ** 2 + .12 * Math.max(0, Math.sin(tw(a, Y) * 58))));
      const c = side.lerp(topc, B); return [c.r, c.g, c.b]; } });
}
/** a neat songket samping: a rounded-square wrap from the waist to above the knee that encloses the shirt hem (no corners poking
 *  through), a gold waistband, small gold motifs and a gold hem band. Sitting, it shortens into a band around the hips. */
const _sampTex = {};
function samping(p, base = '#24163a', gold = '#d8b060') { const key = base + gold;
  const tex = _sampTex[key] || (_sampTex[key] = canvasTex(512, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.fillStyle = gold; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 34, w, 22); g.fillRect(0, h - 8, w, 8);
    g.globalAlpha = .85; for (let y = 34; y < h - 50; y += 30) for (let x = (y / 30 % 2) * 16; x < w; x += 32) { g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + 5, y); g.lineTo(x, y + 6); g.lineTo(x - 5, y); g.closePath(); g.fill(); }
    g.globalAlpha = 1; g.strokeStyle = base; g.lineWidth = 3; for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, h - 34); g.lineTo(x + 8, h - 24); g.lineTo(x + 16, h - 34); g.stroke(); }
  }));
  const NU = 72, NV = 6, pos = [], uv = [], idx = [], TOP = 1.0, BOT = .62;
  for (let j = 0; j <= NV; j++) { const v = j / NV, y = TOP - (TOP - BOT) * v, a = .305 + .02 * v, b = .186 + .016 * v;
    for (let i = 0; i <= NU; i++) { const th = i / NU * 2 * PI, c = Math.cos(th), s = Math.sin(th);
      pos.push(Math.sign(c) * a * Math.abs(c) ** .5, y, Math.sign(s) * b * Math.abs(s) ** .5); uv.push(i / NU * 3, 1 - v); } }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const q0 = j * (NU + 1) + i; idx.push(q0, q0 + NU + 1, q0 + 1, q0 + 1, q0 + NU + 1, q0 + NU + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  g.translate(0, -TOP, 0); const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: tex, roughness: .45, metalness: .25, side: T.DoubleSide })); m.position.y = TOP; m.castShadow = true; p.add(m);
  m.onBeforeRender = () => { const sit = p.parts.legL.rotation.x < -1; m.scale.set(1, sit ? .5 : 1, sit ? 1.08 : 1); m.updateMatrixWorld(); };
  return m; }
/** thin round glasses fitted to the detail face: rims over the eyes, a bridge, temples that follow the side of the head to the ear */
function neatGlasses(p, o = {}) { const h = p.parts.head, gm = K.mat(o.col ?? 0x141416, { roughness: .35, metalness: .3 }), r = o.r ?? .043, Z = .247, Y = .252, X = .087, G = new T.Group(); h.add(G);
  for (const s of [-1, 1]) { const rim = K.mesh(new T.TorusGeometry(r, .0036, 10, 48), gm, s * X, Y, Z); rim.rotation.y = s * .14; G.add(rim);
    const lens = new T.Mesh(new T.CircleGeometry(r, 40), new T.MeshStandardMaterial({ color: 0xc8dcf0, transparent: true, opacity: .14, roughness: .05, metalness: .4, depthWrite: false })); lens.position.set(s * X, Y, Z - .001); lens.rotation.y = s * .14; G.add(lens);
    const ex = s * (X + r * Math.cos(.14)), ez = Z - r * Math.sin(.14) * 1, pts = [V3(ex, Y + .002, ez), V3(s * .138, Y + .005, .222)];
    for (const [th, rr, y] of [[.72, .252, .259], [.98, .254, .258], [1.24, .254, .256], [1.5, .252, .252], [1.7, .248, .244], [1.82, .242, .232]]) pts.push(V3(s * rr * Math.sin(th), y, rr * Math.cos(th)));
    G.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, .0032, 8), gm)); }
  const br = [V3(-X + r * .96, Y + .006, Z - .003), V3(-.02, Y + .013, Z + .006), V3(.02, Y + .013, Z + .006), V3(X - r * .96, Y + .006, Z - .003)];
  G.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(br), 16, .003, 8), gm)); p.parts.glasses = G; return G; }
/** ARIF: a classy middle part (reference: classic centre-part curtains). A neat centre parting with lift at the roots, two smooth
    curtains falling either side of the forehead in a V to brow level at the temples, tapered low-faded sides, a pomade sheen */
function middlePart(p, hex, skinHex) {
  const hc = new T.Color(hex), lt = new T.Color(hex).lerp(new T.Color(0x7a5a48), .3), sk = new T.Color(skinHex), pc = new T.Color(hex).lerp(sk, .6);
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const line = a => lerpKeys([[0, .41], [.1, .385], [.25, .348], [.42, .318], [.6, .306], [.78, .312], [1.0, .31], [1.15, .25], [1.3, .3], [1.75, .21], [2.3, .1], [PI, .068]], a);
  const block = a => a < .75 ? line(a) - .002 : lerpKeys([[.75, line(.75) - .002], [1.0, .365], [1.8, .37], [2.5, .345], [PI, .33]], a);
  const flow = (X, Y, Z) => Z - .35 * Math.max(0, .46 - Y) * (Z > 0 ? 1 : 0) + .15 * Math.abs(X);
  return hairShell(p, { rough: .34, metal: .06, line,
    thick: (X, Y, Z, a) => { const B = sstep(-.004, .004, Y - block(a)), ax = Math.abs(X), part = Z > -.08 ? GX(X, 0, .0045) * sstep(.39, .43, Y) : 0;
      const e = a < .75 ? sstep(0, .03, Y - line(a)) : 1, w = flow(X, Y, Z);
      const top = .015 + .01 * GX(ax, .03, .03) * sstep(.39, .45, Y) + (Z > .04 ? .007 * GX(ax, .08, .045) * GX(Y, .37, .04) : 0) + .006 * GX(Y, .48, .06) + .0006 * Math.sin(w * 320) + .0004 * Math.sin(w * 560 + 2.1);
      return (.006 + (top * (.45 + .55 * e) - .006) * B) * (1 - .7 * part); },
    col: (X, Y, Z, a) => { const B = sstep(-.004, .004, Y - block(a)), f = sstep(line(a), block(a), Y), part = Z > -.08 ? GX(X, 0, .003) * sstep(.4, .43, Y) : 0, w = flow(X, Y, Z);
      const side = hc.clone().lerp(sk, clamp(.06 + .35 * (1 - f) ** 1.5)), topc = hc.clone().lerp(lt, .3 * Math.max(0, Math.sin(w * 320) * .6 + Math.sin(w * 560 + 2.1) * .4));
      const c = side.lerp(topc, B).lerp(pc, .8 * part); return [c.r, c.g, c.b]; } });
}
// ---- hair built the Driver Grab way (hairCap: a smooth matte cap from a hairline + thickness field) ----
/** Haziq's side part (Driver Grab), for any hair colour */
function capSidePart(p, hex) { stripHair(p, hex);
  const base = hl3(60, 80, 136), part = .62, line = phi => base(phi) + deg(7) * gs(angD(phi, -.45) / .45);
  const thick = (phi, v) => { const top = .02 + .018 * Math.pow(1 - v, .7), sweep = .016 * gs(angD(phi, -.25) / .75) * gs((v - .62) / .22);
    const groove = -.009 * gs(angD(phi, part) / .05) * sstep(.95, .55, v) * sstep(.05, .25, v);
    const sides = -.008 * Math.pow(Math.abs(Math.sin(phi)), 3) * v - .006 * sstep(.6, 1, v) * Math.max(0, -Math.cos(phi)); return Math.max(.004, top + sweep + groove + sides); };
  p.hair = hairCap(p.parts.head, K.mat(new T.Color(hex).lerp(new T.Color(0x2b1e15), .7).getHex(), { roughness: .5, metalness: .08 }), line, thick); return p; }
/** Firdaus's slicked pompadour (Driver Grab) */
function capSlick(p, hex) { stripHair(p, hex);
  const line = hl3(54, 82, 136), thick = (phi, v) => { const top = .014 + .012 * Math.pow(1 - v, .8), pomp = .03 * gs(angD(phi, 0) / .85) * gs((v - .58) / .2);
    const comb = .0012 * Math.sin(phi * 44) * sstep(.95, .7, v) * sstep(.08, .3, v), sides = -.006 * Math.pow(Math.abs(Math.sin(phi)), 3) * v; return Math.max(.004, top + pomp + comb + sides); };
  p.hair = hairCap(p.parts.head, K.mat(0x0d0b09, { roughness: .26, metalness: .2 }), line, thick); return p; }
/** two-block, Driver Grab finish: full rounded top with the fringe brushed forward onto the forehead, the top stepping out over short sides */
function capTwoBlock(p, hex) { stripHair(p, hex);
  const line = phi => hl3(70, 80, 136)(phi) - deg(4) * gs(angD(Math.abs(phi), .9) / .35);
  const thick = (phi, v) => { const s = Math.abs(Math.sin(phi)), back = Math.max(0, -Math.cos(phi));
    const top = .024 + .024 * Math.pow(1 - v, .7), fringe = .012 * gs(angD(phi, .15) / .8) * gs((v - .8) / .22);
    const block = -.02 * sstep(.5, .66, v) * Math.min(1, s * 1.6 + back * 1.2);           // the step: short sides and back under the top
    return Math.max(.0045, top + fringe + block); };
  p.hair = hairCap(p.parts.head, K.mat(new T.Color(hex).lerp(new T.Color(0x2b1e15), .6).getHex(), { roughness: .55, metalness: .06 }), line, thick); return p; }
/** middle part, Driver Grab finish: a centre parting, two curtains falling to the temples, tapered sides, a soft sheen */
function capMiddlePart(p, hex) { stripHair(p, hex);
  const line = phi => hl3(64, 80, 136)(phi) - deg(9) * gs(phi / .13) + deg(5) * gs((Math.abs(angD(phi, 0)) - .55) / .25);
  const thick = (phi, v) => { const ap = Math.abs(angD(phi, 0)), top = .018 + .016 * Math.pow(1 - v, .75);
    const part = -.012 * gs(angD(phi, 0) / .06) * sstep(.95, .45, v), curtain = .014 * gs((ap - .45) / .3) * gs((v - .78) / .2);
    const sides = -.009 * Math.pow(Math.abs(Math.sin(phi)), 3) * sstep(.4, .9, v) - .005 * sstep(.6, 1, v) * Math.max(0, -Math.cos(phi)); return Math.max(.004, top + part + curtain + sides); };
  p.hair = hairCap(p.parts.head, K.mat(0x0e0b09, { roughness: .34, metalness: .14 }), line, thick); return p; }
/** modern short fade: skin-tinted sides and back, a textured top swept up and to the side */
function fadeCut(p, hex, skinHex, fade = .3) { const h = p.parts.head, hr = h.children[2], bk = h.children[1];
  const sc = new T.Color(hex).lerp(new T.Color(skinHex), fade), side = new T.MeshStandardMaterial({ roughness: .95, map: canvasTex(256, 256, (g) => { g.fillStyle = '#' + sc.getHexString(); g.fillRect(0, 0, 256, 256); const r = rng(5); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(10,8,6,${r() * .35})`; g.fillRect(r() * 256, r() * 256, 1, 1); } }) });
  hr.geometry = new T.SphereGeometry(.2465, 64, 32, 0, PI * 2, 0, PI * .36); hr.position.set(0, .24, 0); hr.scale.set(1, 1.12, 1); hr.material = side; bk.material = side; bk.scale.multiplyScalar(.985);
  const top = new T.MeshStandardMaterial({ map: hairTex(hex), roughness: .7 });
  const cr = K.mesh(new T.SphereGeometry(.2, 64, 32), top, 0, .44, -.015); cr.scale.set(1.06, .46, 1.1); h.add(cr);
  const q1 = K.mesh(new T.SphereGeometry(.12, 48, 24), top, .03, .475, .12); q1.scale.set(1.4, .46, .78); q1.rotation.set(-.5, 0, -.1); h.add(q1);
  const q2 = K.mesh(new T.SphereGeometry(.09, 40, 20), top, -.075, .465, .125); q2.scale.set(1.15, .42, .72); q2.rotation.set(-.55, 0, .2); h.add(q2);
  return p; }
/** DIN (Izzuddin): warm brown skin, short side-part, a faded grey-blue shirt, dark slacks: plain on purpose */
function din(mode) { const real = mode === 2, det = mode === 1;
  const HC = 0x14100c, SKN = window.SKINV === 'old' ? 0xa8744e : 0xbd8a63;   // brightened at the user's request
  const p = boy({ skin: SKN, hair: HC, top: 0x6a7a88, bottom: 0x2a2c30, shoes: 0x3a2a1e });
  if (!mode) hairSide(p.parts.head, K.mat(HC, { roughness: .9 }));
  for (const sx of [-1, 1]) { const c = addC(p, box(.13, .055, .025, 0x7a8a98, sx * .075, 1.41, .152)); c.rotation.z = sx * .45; }
  p.add(box(.034, .58, .006, 0x5e6e7c, 0, 1.12, .152));
  if (real) { fadeCut(p, HC, SKN); realFace(p, { skin: SKN, brow: 0x120e0a, stubble: true, iris: 0x2a180e }); }
  if (det) { (window.HAIRV === 'cap' ? capTwoBlock : capSidePart)(p, HC); detailFace(p, { skin: SKN, brow: 0x120e0a }); }
  p.name = 'Din'; return shoulderFix(p);
}
/** ARIF: fair skin, glossy slicked hair, thin moustache, maroon satin baju Melayu, black songkok: the show-off */
function arif(mode) { const real = mode === 2, det = mode === 1;
  const HC = 0x100c0a, SKN = window.SKINV === 'old' ? 0xe2b48e : 0xc99470;   // warmer Malay tone (the old one read Chinese)
  const p = boy({ skin: SKN, hair: HC, top: 0x6e1626, bottom: 0x6e1626, shoes: 0x0e0e10 });
  const h = p.parts.head, sm = K.mat(0x0c0c0e, { roughness: .55 });
  if (det) (window.HAIRV === 'cap' ? capMiddlePart : capSlick)(p, HC); else { hairSlick(h, HC); const sg = K.mesh(new T.CylinderGeometry(.232, .238, .13, 64), sm, 0, .45, -.005); sg.scale.z = .86; sg.rotation.x = -.08; h.add(sg); }
  const mo = K.mesh(new T.CapsuleGeometry(.0042, .05, 6, 12).rotateZ(PI / 2), K.mat(HC, { roughness: .9 }), 0, .152, .228); h.add(mo);
  p.add(box(.06, .3, .006, 0x8a2a3a, 0, 1.25, .153)); for (let i = 0; i < 3; i++) p.add(cyl(.008, .008, .005, 0xd8b060, 0, 1.36 - i * .08, .158, 12));
  const samp = samping(p, '#24163a', '#d8b060');
  if (det) detailFace(p, { skin: SKN, brow: 0x0e0a08 });
  if (real) { realHairline(p); realFace(p, { skin: SKN, brow: 0x0e0a08, iris: 0x22140c }); }
  if (mode && p.userData.detail) { mo.visible = false; const fz = p.userData.faceZ; for (const s of [-1, 1]) { const pts = [[s * .005, .1492], [s * .017, .1484], [s * .028, .1452], [s * .034, .1418]].map(([x, y]) => V3(x, y, fz(x, y) + .0015));
    const tg = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, 1, 8), ta = tg.attributes.position, cv = tg.parameters.path, cc = V3();
    for (let i = 0; i < ta.count; i++) { const u = Math.floor(i / 9) / 24, r = .0046 * (1 - .65 * u ** 1.3) * (u < .1 ? .55 + 4.5 * u : 1); cv.getPointAt(u, cc); ta.setXYZ(i, cc.x + (ta.getX(i) - cc.x) * r, cc.y + (ta.getY(i) - cc.y) * r, cc.z + (ta.getZ(i) - cc.z) * r * .6); }
    tg.computeVertexNormals(); const m = new T.Mesh(tg, K.mat(HC, { roughness: .9 })); p.parts.head.add(m); } }
  p.name = 'Arif'; return shoulderFix(p);
}
/** IZZAH: fair warm skin, dusty-rose tudung, soft cream baju kurung */
function izzah(mode) { const real = mode === 2;
  const SKN = 0xe6bc98, p = ladyDirector(0xc4949a, 0xece0d8, 0xece0d8, SKN);
  if (real) realFace(p, { skin: SKN, female: true, brow: 0x2a1a12, iris: 0x3a2414, lip: 0xb85a62 });
  if (mode === 1) detailFace(p, { skin: SKN, female: true, brow: 0x2a1a12, iris: 0x3e2616, lip: 0xc8606c });
  p.name = 'Izzah'; return shoulderFix(p);
}
/** MAK MERTUA: deep-plum tudung, purple songket kurung, older: lines at the nose and eyes */
function makMertua(mode) { const real = mode === 2;
  const SKN = 0xc8946c, p = ladyDirector(0x3e2440, 0x6a3460, 0x6a3460, SKN);
  if (real) realFace(p, { skin: SKN, female: true, brow: 0x2a201a, iris: 0x2a1a10, lip: 0x8a4248, age: 1 });
  if (mode === 1) detailFace(p, { skin: SKN, female: true, brow: 0x2a201a, iris: 0x2e1c10, lip: 0x9a4a52, age: 1 });
  p.name = 'Mak'; return shoulderFix(p);
}

// the series uses the simple Driver Grab face (the user's call after Episod 1); detailFace() keeps the base face in this mode
window.FACEV = 'plain';
// ================= Menantu Yang Dihina — Episod 1: kit =================
// Extras in the approved look (DETAIL face, Driver Grab hair model, neat lips), each one different from the main cast and from
// each other: Malay guests (tudung, baju Melayu, songkok), a few Chinese and Indian friends (free hair for the women), catering
// staff, the hall manager, the bride and groom. Then the wedding hall (pelamin, round tables, buffet, kitchen door) and the
// catering kitchen behind it, and the props (apron, tray, plastic plate, mic, the manager's tablet).

const SKN = { malay: [0xb98058, 0xc58c64, 0xcf9a72, 0xa87450, 0xd8a47c, 0xbf8a62, 0xc99470], chinese: [0xebc8a4, 0xe4bf98, 0xeecfae], indian: [0x8e5a3a, 0x9c6644, 0x7e4e32, 0xa87050] };
const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];

// ---------- hair for the extras: Driver Grab cap model, styles of their own (never Din's side part or Arif's slick) ----------
function xHair(p, hex, style, gloss = .6) { stripHair(p, hex);
  const side = phi => Math.pow(Math.abs(Math.sin(phi)), 3);
  let line = hl3(62, 82, 138), th = () => .012;
  if (style === 'crop') { line = hl3(64, 82, 138); th = (phi, v) => .011 + .005 * Math.pow(1 - v, .7) - .005 * side(phi) * v; }
  if (style === 'wavy') { line = hl3(58, 80, 136); th = (phi, v) => Math.max(.005, .016 + .012 * Math.pow(1 - v, .6) + .004 * Math.sin(phi * 9 + v * 6) * (1 - v) - .007 * side(phi) * v); }
  if (style === 'recede') { const b = hl3(46, 84, 138); line = phi => b(phi) + deg(10) * gs(angD(Math.abs(phi), .6) / .3); th = (phi, v) => .006 + .004 * Math.pow(1 - v, .8); }
  if (style === 'buzz') { line = hl3(66, 84, 140); th = () => .0045; }
  if (style === 'curly') { line = hl3(60, 82, 136); th = (phi, v) => Math.max(.006, .02 + .008 * Math.pow(1 - v, .6) + .004 * Math.sin(phi * 22) * Math.sin(v * 24) - .008 * side(phi) * v); }
  if (style === 'spiky') { line = hl3(60, 82, 138); th = (phi, v) => Math.max(.005, .014 + .01 * gs(angD(phi, 0) / .9) * gs((v - .7) / .25) * (.6 + .4 * Math.abs(Math.sin(phi * 16))) - .007 * side(phi) * v); }
  if (style === 'flatTop') { line = hl3(64, 84, 138); th = (phi, v) => Math.max(.005, .024 * sstep(.25, 0, v) + .01 - .006 * side(phi) * v); }
  p.hair = hairCap(p.parts.head, K.mat(hex, { roughness: gloss, metalness: .04 }), line, th); return p; }
function songkok(p, col = 0x0e0e12) { const s = K.mesh(new T.CylinderGeometry(.236, .242, .13, 64), K.mat(col, { roughness: .6 }), 0, .45, -.005); s.scale.z = .88; s.rotation.x = -.08; p.parts.head.add(s);
  const t = K.mesh(new T.CircleGeometry(.236, 64), K.mat(col, { roughness: .6 }), 0, .516, -.01); t.rotation.x = -PI / 2 - .08; t.scale.y = .88; p.parts.head.add(t); return s; }
function kopiah(p) { const k = K.mesh(new T.SphereGeometry(.25, 48, 16, 0, 2 * PI, 0, PI * .22), K.mat(0xf2f0ea, { roughness: .9 }), 0, .27, -.005); k.scale.set(1, 1.15, 1); p.parts.head.add(k); return k; }
/** free hair for the Chinese and Indian women: a cap with a parting, then a bob, a low bun or a long fall */
function freeHair(p, HC, o = {}) { const h = p.parts.head; stripHair(p, HC); const HM = K.mat(HC, { roughness: .42, metalness: .08 });
  const fr = o.fringe ? 44 : 58, ps = o.part === 'side' ? .45 : 0;
  const line = phi => { const c = Math.cos(phi); return deg(112 + (fr - 112) * Math.pow(Math.max(0, c), 1.3) + (150 - 112) * Math.pow(Math.max(0, -c), 1.2)); };
  const thick = (phi, v) => Math.max(.004, .02 + .016 * Math.pow(1 - v, .6) + .012 * Math.pow(Math.abs(Math.sin(phi)), 2) * v - (o.fringe ? 0 : .007 * gs(angD(phi, ps) / .06) * sstep(.9, .6, v) * sstep(.05, .2, v)));
  p.hair = hairCap(h, HM, line, thick);
  if (o.len === 'bob') { const c = K.mesh(new T.CylinderGeometry(.262, .27, .29, 64, 1, true, .95, 2 * PI - 1.9), new T.MeshStandardMaterial({ color: HC, roughness: .42, metalness: .08, side: T.DoubleSide }), 0, .17, -.008); c.scale.z = .97; h.add(c);
    const rim = K.mesh(new T.TorusGeometry(.268, .012, 10, 64, 2 * PI - 1.9), HM, 0, .026, -.008); rim.rotation.set(PI / 2, 0, -PI / 2 + .95 + (2 * PI - 1.9) - PI); rim.rotation.z = PI / 2 - .95 - (2 * PI - 1.9) + PI; h.add(rim); }
  if (o.len === 'bun') { const b = K.mesh(new T.SphereGeometry(.1, 32, 24), HM, 0, .13, -.27); b.scale.set(1.1, .85, .8); h.add(b);
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 1.6 - PI * .8; h.add(K.mesh(new T.SphereGeometry(.014, 10, 8), K.mat(0xfbf8f0, { roughness: .6 }), Math.sin(a) * .1, .13 + Math.cos(a) * .08, -.32)); } }   // jasmine
  if (o.len === 'long') { const fall = loft(v => V3(0, lerp(.2, -.42, v), lerp(-.17, -.225, sstep(0, .45, v))), v => (.19 + .03 * sstep(.2, .7, v)) * Math.min(1, endR(v) * 1.4 + .25 * (v < .5 ? 1 : 0)), v => .065 * endR(v) + .004, HM); h.add(fall); }
  return p; }

// ---------- bodies ----------
function bajuMelayu(p, col, samp) { p.add(box(.05, .26, .006, new T.Color(col).multiplyScalar(.86).getHex(), 0, 1.27, .153)); for (let i = 0; i < 3; i++) p.add(cyl(.007, .007, .005, 0xd8b060, 0, 1.37 - i * .07, .158, 12));
  if (samp) samping(p, '#' + new T.Color(samp).getHexString(), '#c8a050'); return p; }
function batik(p, a, b, c) { const bm = new T.MeshStandardMaterial({ map: batikTex(a, b, c), roughness: .85 }); p.parts.torso.material = bm; [p.parts.armL, p.parts.armR].forEach(m => { [0, 2, 3].forEach(k => m.children[k] && (m.children[k].material = bm)); m.userData.sh && (m.userData.sh.material = bm); }); return p; }
/** an extra man: race, clothes, hair; o.lite uses the plain ball nose (cheaper, for the far tables) */
function xMan(o) { const r = rng(o.seed || 1), race = o.race || 'malay', skin = o.skin ?? pick(r, SKN[race]), HC = o.hc ?? (o.grey ? 0x6a6662 : race === 'chinese' ? 0x0e0c0a : 0x15110e);
  const top = o.top ?? 0x2a4a6a, p = boy({ skin, hair: HC, top, bottom: o.bottom ?? (o.dress === 'baju' ? top : 0x26262c), shoes: 0x16120e, glasses: false, s: o.s || [1, 1, 1] });
  if (o.dress === 'baju') bajuMelayu(p, top, o.samp ?? 0x2a1a2a); else if (o.dress === 'batik') batik(p, ...(o.batik || ['#2f4a8a', '#e8c060', '#f2f2f2']));
  else if (o.dress === 'kurta') { const k = K.mesh(new T.CylinderGeometry(.27, .29, .3, 48, 1, true), new T.MeshStandardMaterial({ color: top, roughness: .8, side: T.DoubleSide }), 0, .8, 0); k.scale.z = .64; p.add(k); p.add(box(.04, .22, .006, 0xd8b060, 0, 1.3, .153)); }
  else if (o.dress === 'shirt') { for (const sx of [-1, 1]) { const c = addC(p, box(.12, .05, .022, new T.Color(top).multiplyScalar(1.1).getHex(), sx * .072, 1.41, .152)); c.rotation.z = sx * .45; } p.add(box(.03, .56, .005, new T.Color(top).multiplyScalar(.85).getHex(), 0, 1.13, .152)); }
  xHair(p, HC, o.hair || 'crop', o.gloss ?? .6); if (o.songkok) songkok(p); if (o.kopiah) kopiah(p);
  detailFace(p, { skin, brow: o.grey ? 0x4a4642 : 0x120e0a, iris: race === 'indian' ? 0x24140c : 0x2e1c10, nose: o.lite ? 'ball' : (o.nose || 'button'), age: o.age }); if (o.glasses) neatGlasses(p);
  if (o.moustache) { const fz = p.userData.faceZ; for (const s of [-1, 1]) { const pts = [[s * .002, .1488], [s * .018, .1475], [s * .033, .142]].map(([x, y]) => V3(x, y, fz(x, y) + .0015)); p.parts.head.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 16, .006, 8), K.mat(HC, { roughness: .9 }))); } }
  if (o.beard) { const fz = p.userData.faceZ, pts = []; for (let i = 0; i <= 16; i++) { const a = -1.15 + i / 16 * 2.3; pts.push(V3(Math.sin(a) * .1, .085 - Math.cos(a) * .035 + .01, 0)); } pts.forEach(v => v.z = fz(v.x, v.y) + .002); p.parts.head.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 32, .011, 8), K.mat(HC, { roughness: .95 }))); }
  p.scale.setScalar(o.sc || 1); return shoulderFix(p); }
/** an extra Malay woman in tudung and baju kurung */
function xLady(o) { const r = rng(o.seed || 1), skin = o.skin ?? pick(r, SKN.malay), p = ladyDirector(o.drape ?? 0x8aa8b8, o.top ?? 0x5a7a9a, o.top ?? 0x5a7a9a, skin);
  detailFace(p, { skin, female: true, brow: 0x2a1c14, iris: 0x34200f, lip: o.lip ?? pick(r, [0xc0606a, 0xb8686a, 0xa85860, 0xc87070]), nose: o.lite ? 'ball' : 'button', age: o.age });
  if (o.brooch) p.add(K.mesh(new T.SphereGeometry(.016, 16, 12), K.mat(0xe0c070, { metalness: .9, roughness: .2 }), 0, 1.47, .2));
  p.scale.setScalar(o.sc || .97); return shoulderFix(p); }
/** a Chinese or Indian woman: free hair, kept neat */
function xFree(o) { const r = rng(o.seed || 1), race = o.race || 'chinese', skin = o.skin ?? pick(r, SKN[race]), HC = o.hc ?? (race === 'indian' ? 0x120c08 : 0x1a120e);
  const p = boy({ skin, hair: HC, top: o.top ?? 0x3a5a7a, bottom: o.top ?? 0x3a5a7a, shoes: 0x16101a, sleeve: 'long', shorts: true, s: [.93, .97, .93] });
  const sk = K.mesh(new T.CylinderGeometry(.262, .34, .86, 56, 1, true), new T.MeshStandardMaterial({ color: o.skirt ?? o.top ?? 0x3a5a7a, roughness: .6, side: T.DoubleSide }), 0, .43, 0); sk.scale.z = .66; p.add(sk);
  if (race === 'indian') { const sash = K.mesh(new T.BoxGeometry(.2, .78, .012), new T.MeshStandardMaterial({ color: o.skirt, roughness: .5, metalness: .15 }), .04, 1.1, .158); sash.rotation.z = -.62; p.add(sash);
    const bd = K.mesh(new T.BoxGeometry(.03, .78, .014), K.mat(0xd8b060, { metalness: .7, roughness: .3 }), .1, 1.08, .162); bd.rotation.z = -.62; p.add(bd);
    const bk = K.mesh(new T.BoxGeometry(.2, .5, .012), new T.MeshStandardMaterial({ color: o.skirt, roughness: .5 }), -.12, 1.2, -.15); bk.rotation.z = .3; p.add(bk);
    p.parts.head.add(K.mesh(new T.SphereGeometry(.009, 10, 8), K.mat(0xb01c30, { roughness: .4 }), 0, .335, .232)); }        // pottu
  else p.add(box(.12, .18, .006, new T.Color(o.top).multiplyScalar(1.15).getHex(), 0, 1.33, .153));
  freeHair(p, HC, o.hairO || (race === 'indian' ? { len: 'bun', part: 'mid' } : { len: 'bob', part: 'side' }));
  detailFace(p, { skin, female: true, brow: 0x1e140e, iris: race === 'indian' ? 0x1e100a : 0x2a1a10, lip: o.lip ?? (race === 'indian' ? 0xa04a52 : 0xc8646e), nose: o.lite ? 'ball' : 'button' });
  for (const sx of [-1, 1]) p.parts.head.add(K.mesh(new T.SphereGeometry(.011, 12, 8), K.mat(0xe0c070, { metalness: .9, roughness: .2 }), sx * .232, .12, .02));
  return shoulderFix(p); }
/** a wedding guest: mostly Malay families, a few Chinese and Indian friends; i picks a different look every time */
function xGuest(i, lite = true) { const r = rng(900 + i * 37), k = i % 11;
  const pastel = [[0x9ab8c8, 0x5a7a9a], [0xd8b0c0, 0xa86a88], [0xb8c8a0, 0x6a8a5a], [0xe8d0a8, 0xb89060], [0xc0a8d8, 0x7a5aa0], [0xf0c0b0, 0xc07a6a], [0xa8d0c8, 0x4a8a80], [0x2a2a3a, 0x8a3a4a], [0xe8e0d0, 0x6a5a48]];
  if (k < 5 || k === 7) { const c = pastel[(i * 3 + 1) % pastel.length]; return xLady({ seed: i, drape: c[0], top: c[1], lite, brooch: r() < .5, age: r() < .2 ? 1 : 0 }); }
  if (k === 9) return i % 2 ? xFree({ seed: i, race: 'chinese', top: pick(r, [0x2a5a7a, 0x7a2a3a, 0x3a3a48]), lite, hairO: { len: 'bob', part: 'side', fringe: r() < .4 } })
    : xFree({ seed: i, race: 'indian', top: pick(r, [0xb0303a, 0x2a6a4a]), skirt: pick(r, [0xc8a030, 0x8a1a4a, 0x1a5a8a]), lite });
  if (k === 10) return i % 2 ? xMan({ seed: i, race: 'chinese', dress: 'shirt', top: pick(r, [0xe8e8e2, 0x8aa0b8, 0x2a3040]), hair: 'spiky', glasses: r() < .5, lite })
    : xMan({ seed: i, race: 'indian', dress: 'kurta', top: pick(r, [0xe8dcc0, 0x7a2a2a, 0x2a4a6a]), hair: 'curly', moustache: true, lite });
  const bm = [0x2f6a7a, 0x3a4a7a, 0xe8dcc0, 0x6a7a4a, 0xc8a040, 0x5a2a4a, 0x2a2a30, 0x8a3a3a], top = bm[(i * 5) % bm.length], old = r() < .3;
  if (r() < .65) return xMan({ seed: i, dress: 'baju', top, samp: pick(r, [0x2a1a2a, 0x1a2a3a, 0x3a2a1a, 0x5a1a2a]), hair: pick(r, ['crop', 'wavy', 'flatTop', 'buzz']), songkok: r() < .6, kopiah: false, grey: old, hc: old ? 0x7a7672 : undefined, moustache: old || r() < .3, beard: old && r() < .5, lite });
  return xMan({ seed: i, dress: 'batik', batik: pick(r, [['#2f4a8a', '#e8c060', '#f2f2f2'], ['#8a3a2a', '#f2d8a0', '#2a2a2a'], ['#1f6a5a', '#f2f2e0', '#e8a040'], ['#5a2a6a', '#e8c0f0', '#f2e060']]), hair: pick(r, ['crop', 'recede', 'wavy', 'spiky']), grey: old, glasses: r() < .3, moustache: r() < .4, lite });
}
// ---------- named extras ----------
function bride() { const skin = 0xd8a882, p = ladyDirector(0xf4ecdc, 0xf2e2c0, 0xf2e2c0, skin); detailFace(p, { skin, female: true, brow: 0x2a1a12, iris: 0x3a2214, lip: 0xc85a68 });
  const h = p.parts.head, G = K.mat(0xe0b850, { metalness: .85, roughness: .25 });
  const cr = K.mesh(new T.TorusGeometry(.15, .012, 10, 48), G, 0, .47, -.02); cr.rotation.x = PI / 2 - .25; h.add(cr); for (let i = 0; i < 7; i++) { const a = -PI * .45 + i / 6 * PI * .9; h.add(K.mesh(new T.ConeGeometry(.014, .05, 8), G, Math.sin(a) * .15, .5, -.02 + Math.cos(a) * .15 * .97)); }
  const veil = K.mesh(new T.LatheGeometry([[.02, .52], [.2, .47], [.3, .3], [.4, .02], [.46, -.25]].map(([x, y]) => new T.Vector2(x, y)), 64, PI * .62, PI * 1.76), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .35, roughness: .4, side: T.DoubleSide, depthWrite: false }), 0, 0, -.02); h.add(veil);
  p.add(K.mesh(new T.CylinderGeometry(.24, .24, .04, 56, 1, true), G, 0, .9, 0)).children.slice(-1)[0].scale.z = .62;
  p.name = 'Pengantin'; return shoulderFix(p); }
function groom() { const skin = 0xc08a62, p = xMan({ seed: 77, skin, dress: 'baju', top: 0xf2e2c0, samp: 0xd8b050, hair: 'crop', nose: 'button' }); const h = p.parts.head, G = K.mat(0xe0c070, { metalness: .6, roughness: .35 });
  const tk = K.mesh(new T.CylinderGeometry(.238, .246, .14, 64), G, 0, .44, -.005); tk.scale.z = .88; h.add(tk); const pk = K.mesh(new T.ConeGeometry(.09, .2, 4), G, .1, .55, -.02); pk.rotation.z = -.5; h.add(pk);
  p.name = 'Pengantin lelaki'; return p; }
function arifWife() { return xLady({ seed: 5, drape: 0x7a1a2c, top: 0x6e1626, brooch: true, lip: 0xb04a5a }); }
function manager() { const skin = 0xbf8a62, p = suitMan({ skin, hair: 0x2c2a28, suit: 0x23262e, tie: 0x2a4a6a, glasses: false, line: [54, 84, 136], recede: 6, top: .011, gloss: false });
  detailFace(p, { skin, brow: 0x24201c, iris: 0x2a1a10, nose: 'mancung' }); neatGlasses(p); p.add(box(.07, .022, .006, 0xd8b060, -.13, 1.32, .157));
  p.paleSkin = paleRig(p, skin, 0xc8c2b8); p.name = 'Pengurus'; return p; }
function cateringStaff(i) { const r = rng(40 + i);
  const p = i === 1 ? xLady({ seed: 41, drape: 0x161618, top: 0x1c1c20, lite: false }) : xMan({ seed: 42 + i, race: i === 2 ? 'indian' : 'malay', dress: 'shirt', top: 0x1a1a1e, bottom: 0x1a1a1e, hair: i === 2 ? 'curly' : 'buzz', moustache: i === 2, nose: 'button' });
  const ap = box(.34, .5, .012, 0x6a1a22, 0, 1.0, .165, { roughness: .9 }); p.add(ap);
  if (i === 0) { const c = K.mesh(new T.SphereGeometry(.255, 48, 16, 0, 2 * PI, 0, PI * .36), K.mat(0x1a1a1e, { roughness: .8 }), 0, .26, 0); c.scale.y = 1.1; p.parts.head.add(c); const b = K.mesh(new T.CylinderGeometry(.14, .14, .012, 32, 1, false, -PI / 2, PI), K.mat(0x1a1a1e), 0, .37, .2); b.rotation.x = .2; p.parts.head.add(b); }
  return p; }

// ---------- props ----------
function apronOn(p, col = 0x2c3648) { const g = new T.Group(), m = K.mat(col, { roughness: .9 }); p.add(g);
  g.add(K.mesh(new T.BoxGeometry(.3, .66, .012), m, 0, 1.02, .168)); g.add(K.mesh(new T.BoxGeometry(.16, .07, .014), K.mat(new T.Color(col).multiplyScalar(.8).getHex(), { roughness: .9 }), 0, .9, .176));
  for (const sx of [-1, 1]) { const s = K.mesh(new T.BoxGeometry(.018, .2, .01), m, sx * .1, 1.42, .14); s.rotation.set(-.35, 0, -sx * .25); g.add(s); const t = K.mesh(new T.BoxGeometry(.2, .018, .012), m, sx * .2, 1.0, .07); t.rotation.y = -sx * 1.1; g.add(t); }
  return g; }
function apronFolded(col = 0x2c3648) { const g = new T.Group(); g.add(box(.2, .035, .15, col, 0, 0, 0, { roughness: .9 })); g.add(box(.2, .012, .02, 0x3a4458, 0, .02, .06)); return g; }
function tray() { const g = new T.Group(); g.add(box(.5, .018, .34, 0xc8ccd2, 0, 0, 0, { metalness: .8, roughness: .3 }));
  [[-.15, .06, 0x6a2a14], [.02, -.06, 0xb03a1e], [.16, .07, 0x4a7a2a]].forEach(([x, z, c]) => { g.add(K.mesh(new T.CylinderGeometry(.075, .06, .05, 32), K.mat(0xf4f2ee, { roughness: .4 }), x, .034, z)); const f = K.mesh(new T.SphereGeometry(.066, 24, 12), K.mat(c, { roughness: .7 }), x, .05, z); f.scale.y = .32; g.add(f); });
  return g; }
function plasticPlate() { const g = new T.Group(); g.add(K.mesh(new T.CylinderGeometry(.13, .1, .022, 40), K.mat(0x9ac8a8, { roughness: .55 }), 0, .011, 0));
  const rice = K.mesh(new T.SphereGeometry(.075, 32, 16), K.mat(0xf4f0e6, { roughness: .95 }), -.02, .026, .01); rice.scale.y = .42; g.add(rice);
  for (let i = 0; i < 70; i++) { const a = i * 2.4, rr = .06 * Math.sqrt(i / 70); g.add(K.mesh(new T.SphereGeometry(.007, 6, 4), K.mat(0xfbf8f0, { roughness: .9 }), -.02 + Math.cos(a) * rr, .026 + .03 * (1 - rr / .07), .01 + Math.sin(a) * rr)); }
  const lauk = K.mesh(new T.SphereGeometry(.035, 20, 12), K.mat(0x7a2e14, { roughness: .6 }), .06, .024, -.03); lauk.scale.y = .5; g.add(lauk);
  const sp = K.mesh(new T.BoxGeometry(.012, .004, .14), K.mat(0xd0d4da, { metalness: .9, roughness: .2 }), .07, .03, .05); sp.rotation.y = -.5; g.add(sp); return g; }
function micH() { const g = new T.Group(); g.add(K.mesh(new T.CylinderGeometry(.016, .012, .19, 20), K.mat(0x141416, { roughness: .4, metalness: .4 }), 0, 0, 0)); g.add(K.mesh(new T.SphereGeometry(.026, 20, 14), K.mat(0x3a3a3e, { roughness: .5, metalness: .6 }), 0, .11, 0)); return g; }
/** the manager's tablet: a live canvas screen. mode 'load' | 'record' | 'poa'; draw(T0) each frame */
function landTablet(mode, o = {}) { const W = 720, H = 1000, c = document.createElement('canvas'); c.width = W; c.height = H; const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const g = new T.Group(); g.add(box(.21, .29, .012, 0x16181c, 0, 0, 0, { roughness: .3, metalness: .4 })); const s = new T.Mesh(new T.PlaneGeometry(.19, .264), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); s.position.z = .0065; g.add(s);
  const row = (x, y, k, v, col = '#1c2430', hl = 0) => { if (hl > 0) { x2.globalAlpha = hl; x2.fillStyle = 'rgba(226,58,48,.16)'; x2.fillRect(28, y - 48, W - 56, 74); x2.globalAlpha = 1; } x2.fillStyle = '#6a7482'; x2.font = '500 26px Inter, Arial'; x2.fillText(k, x, y - 14); x2.fillStyle = col; x2.font = '700 34px Inter, Arial'; x2.fillText(v, x, y + 22); };
  const x2 = c.getContext('2d');
  g.draw = T0 => { x2.clearRect(0, 0, W, H); x2.fillStyle = '#f4f6f8'; x2.fillRect(0, 0, W, H); x2.fillStyle = '#1d3a5a'; x2.fillRect(0, 0, W, 110);
    x2.fillStyle = '#fff'; x2.font = '800 34px Inter, Arial'; x2.fillText('Carian Hakmilik Tanah', 36, 68); x2.font = '500 22px Inter, Arial'; x2.fillStyle = 'rgba(255,255,255,.7)'; x2.fillText('Lot 2217 · Mukim Batu', 36, 98);
    if (mode === 'load') { const u = clamp((T0 - (o.t0 ?? 0)) / 1.2); x2.fillStyle = '#1c2430'; x2.font = '600 32px Inter, Arial'; x2.fillText(u < 1 ? 'Mencari rekod…' : 'Rekod dijumpai', 36, 220);
      x2.fillStyle = '#d8dee6'; x2.fillRect(36, 250, W - 72, 14); x2.fillStyle = '#2f7ad8'; x2.fillRect(36, 250, (W - 72) * u, 14); return void (tex.needsUpdate = true); }
    if (mode === 'record') { const hn = o.hlNew ? o.hlNew(T0) : 0, hs = o.hlStatus ? o.hlStatus(T0) : 0;
      row(40, 200, 'No. Hakmilik', 'GRN 48213'); row(40, 310, 'Kegunaan', 'Bangunan · Dewan serbaguna'); row(40, 420, 'Status', 'PINDAH MILIK SELESAI', '#d0342a', hs); row(40, 530, 'Tarikh pindah milik', 'Hari ini · 9:14 pagi', '#d0342a', hs);
      row(40, 650, 'Pemilik lama', 'IZZUDDIN BIN HAMZAH', '#6a7482'); x2.strokeStyle = '#6a7482'; x2.lineWidth = 3; x2.beginPath(); x2.moveTo(40, 662); x2.lineTo(440, 662); x2.stroke();
      row(40, 770, 'Pemilik berdaftar', 'ARIF BIN ROSLAN', '#d0342a', hn); return void (tex.needsUpdate = true); }
    if (mode === 'poa') { const sg = o.sign ? o.sign(T0) : 1; x2.fillStyle = '#1c2430'; x2.font = '700 28px Inter, Arial'; x2.fillText('Dokumen sokongan', 36, 170);
      x2.fillStyle = '#fffdf6'; x2.fillRect(50, 200, W - 100, 740); x2.strokeStyle = '#c8ccd2'; x2.lineWidth = 2; x2.strokeRect(50, 200, W - 100, 740);
      x2.fillStyle = '#1c2430'; x2.textAlign = 'center'; x2.font = '800 34px "Liberation Serif", serif'; x2.fillText('SURAT KUASA WAKIL', W / 2, 270); x2.textAlign = 'left';
      x2.font = '500 24px "Liberation Serif", serif'; ['Saya, IZZUDDIN BIN HAMZAH,', 'pemilik tanah Lot 2217, dengan ini', 'memberi kuasa kepada:'].forEach((s, i) => x2.fillText(s, 90, 340 + i * 38));
      x2.fillStyle = '#1c2430'; x2.fillRect(90, 460, 420, 34);                                               // the name: blacked out until the reveal
      x2.fillStyle = '#1c2430'; ['untuk menjual dan memindah milik', 'tanah tersebut bagi pihak saya.'].forEach((s, i) => x2.fillText(s, 90, 550 + i * 38));
      x2.fillText('Ditandatangani oleh penerima kuasa:', 90, 700); x2.strokeStyle = '#1a3a9a'; x2.lineWidth = 4; x2.beginPath();
      const n = Math.floor(60 * sg); for (let i = 0; i <= n; i++) { const t = i / 60, x = 120 + t * 330, y = 800 + Math.sin(t * 19) * 22 * (1 - t * .4) + Math.sin(t * 7) * 12; i ? x2.lineTo(x, y) : x2.moveTo(x, y); } x2.stroke();
      x2.strokeStyle = '#8a929c'; x2.lineWidth = 2; x2.beginPath(); x2.moveTo(110, 850); x2.lineTo(480, 850); x2.stroke(); return void (tex.needsUpdate = true); } };
  g.screen = s; return g; }

// ---------- the wedding hall ----------
function pelaminTex() { return canvasTex(1600, 900, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f6efe0'); gr.addColorStop(1, '#e8d8bc'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#c8a050'; g.lineWidth = 14; g.beginPath(); g.moveTo(140, h); g.lineTo(140, 380); g.quadraticCurveTo(w / 2, -40, w - 140, 380); g.lineTo(w - 140, h); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(180, h); g.lineTo(180, 400); g.quadraticCurveTo(w / 2, 10, w - 180, 400); g.lineTo(w - 180, h); g.stroke();
  g.fillStyle = '#b88a38'; g.textAlign = 'center'; g.font = 'italic 700 64px "Liberation Serif", serif'; g.fillText('Walimatul Urus', w / 2, 300); g.font = '700 92px "Liberation Serif", serif'; g.fillStyle = '#9a6a24'; g.fillText('Iffah  &  Aiman', w / 2, 420);
  g.globalAlpha = .18; for (let i = 0; i < 40; i++) { g.beginPath(); const x = (i * 97) % w, y = 480 + (i * 53) % 400; g.arc(x, y, 18, 0, 7); g.fillStyle = '#c8a050'; g.fill(); } g.globalAlpha = 1; }); }
function flowers(par, x, y, z, n, s = 1, seed = 1) { const r = rng(seed), cols = [0xf8f4ee, 0xf0c8d0, 0xe8a0b0, 0xfbe8c8]; for (let i = 0; i < n; i++) { const f = K.mesh(new T.SphereGeometry(.07 * s * (.7 + r() * .5), 14, 10), K.mat(pick(r, cols), { roughness: .8 }), x + (r() - .5) * .5 * s, y + (r() - .5) * .4 * s, z + (r() - .5) * .25 * s); par.add(f); }
  for (let i = 0; i < n / 2; i++) { const l = K.mesh(new T.SphereGeometry(.05 * s, 8, 6), K.mat(0x5a7a4a, { roughness: .8 }), x + (r() - .5) * .6 * s, y + (r() - .5) * .45 * s, z - .05); l.scale.set(1.4, .5, 1); par.add(l); } }
function throne(x, z) { const g = new T.Group(); g.position.set(x, .45, z); const G = K.mat(0xe0b850, { metalness: .8, roughness: .3 }), C = K.mat(0xf6f0e2, { roughness: .8 });
  g.add(K.mesh(new T.BoxGeometry(.6, .1, .55), C, 0, .45, 0)); g.add(K.mesh(new T.BoxGeometry(.64, .06, .58), G, 0, .38, 0)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(K.mesh(new T.CylinderGeometry(.025, .02, .38, 10), G, sx * .28, .19, sz * .24));
  const bk = K.mesh(new T.CylinderGeometry(.36, .36, .05, 40, 1, false, -PI / 2, PI), C, 0, .95, -.26); bk.rotation.x = PI / 2; bk.scale.set(1, 1, 1.4); g.add(bk); const bf = K.mesh(new T.TorusGeometry(.36, .025, 8, 40, PI), G, 0, .95, -.24); bf.scale.y = 1.4; g.add(bf);
  for (const sx of [-1, 1]) g.add(K.mesh(new T.BoxGeometry(.06, .3, .5), G, sx * .31, .6, 0)); return g; }
/** the hall: pelamin on the stage at z -7, VIP family table left of the aisle at VIP, round tables, buffet along the right wall,
 *  the kitchen door in the right wall at z 4.6. o.guests: false = no guests. Returns scene with .tables, .guests, .vip */
const VIP = [-2.5, -3.2], KDOOR = [8.82, 4.6], BUF = 7.7;
function kenduri(o = {}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x1a1210); scene.fog = new T.Fog(0x1a1210, 16, 36);
  scene.add(new T.HemisphereLight(0xfff0dc, 0x3a2420, 1.05)); scene.add(new T.AmbientLight(0xffecd8, .22));
  const d = new T.DirectionalLight(0xfff2e0, 1.4); d.position.set(3, 9, 6); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.radius = 5; d.shadow.bias = -.0005; d.shadow.normalBias = .03; Object.assign(d.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: .5, far: 40 }); scene.add(d, d.target);
  const fl = K.mesh(new T.PlaneGeometry(26, 26), new T.MeshStandardMaterial({ map: carpetTex(), roughness: .95 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  const WC = 0x6a5446; scene.add(box(26, 7, .3, WC, 0, 3.5, -8.2)); scene.add(box(.3, 7, 26, WC, -9, 3.5, 0)); scene.add(box(.3, 7, 26, WC, 9, 3.5, 0)); scene.add(box(26, 7, .3, WC, 0, 3.5, 9)); scene.add(box(26, .3, 26, 0x2a1e1a, 0, 6.6, 0));
  for (const sx of [-1, 1]) for (let z = -6; z <= 6; z += 3) { if (sx > 0 && Math.abs(z - 4.6) < 1.2) continue; scene.add(box(.06, 4.6, .7, 0x8a6a50, sx * 8.82, 2.6, z)); const sc = glowSprite(1.1, '255,210,150', .5); sc.position.set(sx * 8.7, 2.6, z + 1.5); scene.add(sc); }
  // stage + pelamin
  scene.add(box(8, .45, 2.8, 0x3a2420, 0, .225, -6.8)); scene.add(box(8.1, .04, 2.84, 0xd8b060, 0, .45, -6.8, { metalness: .7, roughness: .3 }));
  scene.add(box(4, .04, 1.4, 0xf2e8d4, 0, .47, -7.2, { roughness: .9 }));
  const pl = new T.Mesh(new T.PlaneGeometry(6, 3.4), new T.MeshStandardMaterial({ map: pelaminTex(), roughness: .8, emissive: 0xfff4e0, emissiveIntensity: .18, emissiveMap: null })); pl.position.set(0, 2.15, -8.0); scene.add(pl);
  scene.add(box(6.2, .12, .12, 0xd8b060, 0, 3.86, -7.98, { metalness: .8, roughness: .25 })); for (const sx of [-1, 1]) { scene.add(box(.12, 3.4, .12, 0xd8b060, sx * 3.06, 2.15, -7.98, { metalness: .8, roughness: .25 })); flowers(scene, sx * 2.9, .9, -7.6, 26, 1.6, 3 + sx); flowers(scene, sx * 2.6, 3.6, -7.8, 16, 1.2, 9 + sx); }
  flowers(scene, 0, 3.75, -7.8, 22, 1.4, 21);
  for (const sx of [-1, 1]) { const dr = box(.9, 4.6, .12, 0xf2e8d8, sx * 3.9, 2.6, -7.95, { roughness: .8 }); scene.add(dr); const lt = new T.PointLight(0xfff0d8, 6, 6, 1.5); lt.position.set(sx * 1.6, 2.6, -5.8); scene.add(lt); }
  scene.add(throne(-.42, -7.3), throne(.42, -7.3));
  for (const sx of [-1, 1]) { const st = new T.Group(); st.position.set(sx * 1.3, .47, -7.2); scene.add(st); st.add(cyl(.12, .16, .5, 0xe0b850, 0, .25, 0, 24, { metalness: .8, roughness: .3 })); for (let i = 0; i < 14; i++) { const a = i * 2.4, rr = .05 + .12 * ((i * 37) % 10) / 10, hh = .55 + (i % 4) * .08; st.add(cyl(.004, .004, hh, 0x2a6a3a, Math.cos(a) * rr * .3, .5 + hh / 2, Math.sin(a) * rr * .3, 4)); st.add(K.mesh(new T.SphereGeometry(.028, 10, 8), K.mat([0xf4ece0, 0xe85a6a, 0xd8b060][i % 3], { roughness: .5 }), Math.cos(a) * rr, .5 + hh, Math.sin(a) * rr)); } }   // bunga telur
  // tables: 16 round tables (a full hall); VIP is the family table
  const tables = [], tpos = [VIP, [2.5, -3.2], [-5.6, -3.4], [-5.8, .4], [-2.6, .6], [2.6, .6], [-5.6, 4.2], [5.2, 4.2], [-2.6, 4.4], [2.6, 4.4], [-5.6, 7.6], [-2.6, 7.8], [2.6, 7.8], [5.4, 7.6]];
  for (const [x, z] of tpos) { const t = new T.Group(); t.position.set(x, 0, z); scene.add(t); tables.push(t);
    t.add(K.mesh(new T.CylinderGeometry(1.02, 1.08, .82, 48, 1, true), new T.MeshStandardMaterial({ color: 0xf6f1e8, roughness: .8, side: T.DoubleSide }), 0, .41, 0)); t.add(K.mesh(new T.CylinderGeometry(1.02, 1.02, .03, 48), K.mat(0xfaf6ee, { roughness: .8 }), 0, .835, 0));
    t.add(K.mesh(new T.CylinderGeometry(.08, .1, .1, 16), K.mat(0xe0b850, { metalness: .8, roughness: .25 }), 0, .9, 0)); flowers(t, 0, 1.02, 0, 7, .5, x * 10 + z);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + .2; t.add(K.mesh(new T.CylinderGeometry(.035, .03, .12, 16), new T.MeshStandardMaterial({ color: 0xe8f0f8, transparent: true, opacity: .45, roughness: .05 }), Math.cos(a) * .72, .91, Math.sin(a) * .72));
      t.add(K.mesh(new T.CylinderGeometry(.14, .12, .02, 24), K.mat(0xffffff, { roughness: .4 }), Math.cos(a + .2) * .7, .86, Math.sin(a + .2) * .7)); const fd = K.mesh(new T.SphereGeometry(.07, 12, 8), K.mat([0xf4f0e6, 0x8a3a1a, 0xc8a050][i % 3], { roughness: .8 }), Math.cos(a + .2) * .7, .88, Math.sin(a + .2) * .7); fd.scale.y = .35; t.add(fd); } }
  // chandeliers
  for (const [x, z] of [[0, -3], [0, 3], [-5.4, 0], [5.4, 0], [0, 7.5]]) { const ch = new T.Group(); ch.position.set(x, 5.6, z); scene.add(ch); ch.add(cyl(.01, .01, 1.0, 0xd8b060, 0, .5, 0, 6));
    for (let k = 0; k < 3; k++) { const ring = K.mesh(new T.TorusGeometry(.55 - k * .15, .02, 8, 40), K.mat(0xd8b060, { metalness: .8, roughness: .2 }), 0, -k * .22, 0); ring.rotation.x = PI / 2; ch.add(ring);
      for (let i = 0; i < 12 - k * 3; i++) { const a = i / (12 - k * 3) * 2 * PI; ch.add(K.mesh(new T.OctahedronGeometry(.05, 0), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe0b0, emissiveIntensity: 1.2, roughness: 0, metalness: .2 }), Math.cos(a) * (.55 - k * .15), -k * .22 - .08, Math.sin(a) * (.55 - k * .15))); } }
    const gs2 = glowSprite(2.6, '255,220,170', .55); gs2.position.y = -.25; ch.add(gs2); const pt = new T.PointLight(0xffd8a8, 12, 11, 1.4); pt.position.set(x, 5.0, z); scene.add(pt); }
  // buffet along the right wall
  scene.add(box(.8, .78, 5.4, 0xf6f1e8, BUF, .39, -.9, { roughness: .8 })); scene.add(box(.84, .03, 5.44, 0xd8b060, BUF, .79, -.9, { metalness: .6, roughness: .3 }));
  for (let i = 0; i < 6; i++) { const z = -3.2 + i * .9; scene.add(box(.5, .09, .36, 0xc8ccd2, BUF, .85, z, { metalness: .85, roughness: .25 })); const lid = K.mesh(new T.SphereGeometry(.24, 24, 12, 0, 2 * PI, 0, PI / 2), K.mat(0xd8dce2, { metalness: .9, roughness: .2 }), BUF, .9, z); lid.scale.set(1, .45, .72); scene.add(lid); }
  // kitchen door (right wall): two swing doors with round windows, warm light behind
  const kd = new T.Group(); kd.position.set(KDOOR[0], 0, KDOOR[1]); kd.rotation.y = -PI / 2; scene.add(kd);
  for (const sx of [-1, 1]) { const dd = box(.72, 2.2, .06, 0x8a6a4a, sx * .37, 1.1, 0, { roughness: .6 }); kd.add(dd); const wn = K.mesh(new T.CircleGeometry(.12, 32), new T.MeshBasicMaterial({ color: 0xfff0d0 }), sx * .37, 1.55, .035); kd.add(wn); }
  kd.add(box(1.6, .12, .12, 0x5a4232, 0, 2.26, 0)); scene.kdoor = kd;
  // guests
  scene.tables = tables; scene.guests = []; scene.seats = [];
  if (o.guests !== false) { let gi = 0; tables.forEach((t, ti) => { if (ti === 0) return; const n = 7, skip = o.skip && o.skip[ti] || [];
    for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + .3 + ti, x = t.position.x + Math.cos(a) * 1.55, z = t.position.z + Math.sin(a) * 1.55, ry = Math.atan2(t.position.x - x, t.position.z - z);
      chair(scene, x, z, ry); if (skip.includes(i)) continue; const g = xGuest(gi++ + (o.seed || 0)); scene.add(g); seat6(g, x, z, ry); g.userData.seat = [x, z, ry]; g.userData.table = ti; scene.guests.push(g); } }); }
  // VIP table seats: angle -> position (Arif, Izzah, Arif's wife, Mak + family)
  scene.vip = a => [VIP[0] + Math.cos(a) * 1.55, VIP[1] + Math.sin(a) * 1.55, Math.atan2(-Math.cos(a), -Math.sin(a))];
  scene.vipChairs = VIPA.map(a => { const [x, z, ry] = scene.vip(a); return chair(scene, x, z, ry); });
  return scene; }
const VIPA = [.25, .82, 1.4, 2.05, 2.8, 3.6, 4.4, 5.3];         // seat angles at the family table: wife, Arif, Izzah, Mak, aunts and uncles
function chair(scene, x, z, ry) { const ch = new T.Group(); ch.position.set(x, 0, z); ch.rotation.y = ry; scene.add(ch); ch.add(box(.5, .47, .48, 0xf4efe6, 0, .235, -.02)); ch.add(box(.5, .84, .07, 0xf4efe6, 0, .88, -.27)); ch.add(box(.51, .1, .08, 0xd8b060, 0, .84, -.27)); return ch; }
/** the family at the VIP table (Mak optional): returns { arif, izzah, wife, mak, fam[] }, everyone seated */
function vipFamily(scene, o = {}) { const f = { fam: [] }, put = (p, a) => { const [x, z, ry] = scene.vip(a); scene.add(p); seat6(p, x, z, ry); p.userData.seat = [x, z, ry]; return p; };
  f.wife = put(arifWife(), VIPA[0]); f.arif = put(arif(1), VIPA[1]); f.izzah = put(izzah(1), VIPA[2]); if (o.mak !== false) f.mak = put(makMertua(1), VIPA[3]);
  [[2, { seed: 61, drape: 0x6a4a7a, top: 0x8a6a9a, age: 1 }], [3, null], [4, { seed: 63, drape: 0xd8c8a0, top: 0x9a8a60 }], [5, null]].forEach(([k, lo], j) => {
    const a = VIPA[4 + j]; f.fam.push(put(lo ? xLady(lo) : xMan({ seed: 64 + j, dress: 'baju', top: [0x2a4a3a, 0x3a3a5a][j % 2], samp: 0x1a1a2a, hair: j ? 'recede' : 'wavy', songkok: !j, grey: !!j, moustache: true }), a)); });
  return f; }
const seatAll = (list, T0) => list.forEach(p => { if (!p) return; const s = p.userData.seat; if (s) seat6(p, s[0], s[1], s[2], s[3] ?? .48); sitLife(p, T0, { look: .02 }); });

// ---------- the catering kitchen behind the hall ----------
const KD = [1.7, -3.0];                        // the swing door from the hall (back wall)
function tileTex(a, b, n = 8) { return canvasTex(256, 256, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.strokeStyle = b; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * w / n, 0); g.lineTo(i * w / n, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / n); g.lineTo(w, i * h / n); g.stroke(); } }, [4, 4]); }
function dapurK() {
  const scene = new T.Scene(); scene.background = new T.Color(0x0e1012); scene.fog = new T.Fog(0x0e1012, 9, 20);
  scene.add(new T.HemisphereLight(0xe8f0ff, 0x2a2a28, .75)); scene.add(new T.AmbientLight(0xf0f4ff, .15));
  const fl = K.mesh(new T.PlaneGeometry(10, 8), new T.MeshStandardMaterial({ map: tileTex('#8a8c88', '#6a6c68', 10), roughness: .7 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  const wt = new T.MeshStandardMaterial({ map: tileTex('#e8ece8', '#b8c0bc', 12), roughness: .5 }), wp = K.mat(0xa8b4a0, { roughness: .9 });
  const wall = (w, x, z, ry) => { const lo = K.mesh(new T.PlaneGeometry(w, 1.5), wt, x, .75, z); lo.rotation.y = ry; lo.receiveShadow = true; scene.add(lo); const hi = K.mesh(new T.PlaneGeometry(w, 1.6), wp, x, 2.3, z); hi.rotation.y = ry; hi.receiveShadow = true; scene.add(hi); };
  wall(10, 0, -3.05, 0); wall(8, -4.2, 0, PI / 2); wall(8, 4.2, 0, -PI / 2); scene.add(box(10, .1, 8, 0x8a8c88, 0, 3.1, 0));
  // fluorescent tubes
  for (const [x, z] of [[-1.6, -1], [1.6, -1], [0, 1.4]]) { scene.add(box(1.2, .05, .1, 0xffffff, x, 3.0, z, { emissive: 0xf4f8ff, emissiveIntensity: 2.2 })); const l = new T.PointLight(0xeef4ff, 7, 7, 1.4); l.position.set(x, 2.8, z); if (x === 0) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.002; } scene.add(l); }
  const key = new T.DirectionalLight(0xf0f4ff, .7); key.position.set(2, 5, 4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: .5, far: 15 }); key.shadow.bias = -.0006; key.shadow.normalBias = .02; scene.add(key, key.target);
  // swing door to the hall: warm light through it
  const dg = new T.Group(); dg.position.set(KD[0], 0, KD[1] + .04); scene.add(dg); scene.door = [];
  for (const sx of [-1, 1]) { const hinge = new T.Group(); hinge.position.set(sx * .74, 0, 0); dg.add(hinge); const dd = box(.72, 2.1, .05, 0x7a6a58, -sx * .37, 1.05, 0, { roughness: .6 }); hinge.add(dd); const wn = K.mesh(new T.CircleGeometry(.11, 32), new T.MeshBasicMaterial({ color: 0xffe6b8 }), -sx * .37, 1.5, .03); hinge.add(wn); scene.door.push({ hinge, sx }); }
  const glow = new T.Mesh(new T.PlaneGeometry(1.5, 2.15), new T.MeshBasicMaterial({ color: 0xffd8a0 })); glow.position.set(KD[0], 1.07, KD[1] - .02); scene.add(glow);
  const warm = new T.PointLight(0xffc888, 0, 5, 1.6); warm.position.set(KD[0], 1.6, KD[1] + .5); scene.add(warm);
  scene.openDoor = k => { scene.door.forEach(({ hinge, sx }) => hinge.rotation.y = sx * k * 1.25); warm.intensity = 4 * k; };
  // steel tables, pots on burners, sink, shelves, crates, chairs, basins
  const ST = { metalness: .8, roughness: .35 };
  scene.add(box(2.6, .06, .7, 0xc8ccd0, -2.4, .9, -2.6, ST)); for (const x of [-3.6, -1.2]) scene.add(box(.05, .9, .6, 0xa8acb0, x, .45, -2.6, ST));
  for (const [x, z, h] of [[-3.6, -.8, .5], [-3.6, .5, .5]]) { scene.add(box(.7, .3, .7, 0x3a3c40, x, .15, z, ST)); const pot = K.mesh(new T.CylinderGeometry(.32, .3, h, 40), K.mat(0xbcc2c8, ST), x, .3 + h / 2, z); scene.add(pot); scene.add(K.mesh(new T.CylinderGeometry(.33, .33, .03, 40), K.mat(0x9aa0a6, ST), x, .3 + h + .01, z)); steam(scene, x, .3 + h + .02, z, x + z); }
  scene.add(K.mesh(new T.CylinderGeometry(.15, .15, .55, 24), K.mat(0x9a3a2a, { roughness: .5, metalness: .3 }), -3.75, .275, 1.4));                     // gas tank
  scene.add(box(1.4, .06, .62, 0xc8ccd0, 3.8, .9, -.4, ST)); scene.add(box(.6, .25, .5, 0x9aa0a6, 3.8, .82, -.4, ST));                                  // sink
  for (let i = 0; i < 6; i++) { const ch = new T.Group(); ch.position.set(3.4, .03 + i * .09, 2.2); scene.add(ch); ch.add(box(.46, .04, .46, 0xb83a2a, 0, .42, 0, { roughness: .5 })); if (!i) for (const sx of [-1, 1]) for (const sz of [-1, 1]) ch.add(box(.04, .42, .04, 0xb83a2a, sx * .2, .21, sz * .2)); }
  for (let i = 0; i < 3; i++) scene.add(box(.42, .28, .32, [0x2a5aa0, 0x2a8a4a, 0xd8a020][i], 2.2 + i * .1, .14 + i * .28, -2.7, { roughness: .6 }));              // crates
  scene.add(K.mesh(new T.CylinderGeometry(.32, .26, .2, 32), K.mat(0x3a7ad0, { roughness: .5 }), 3.0, .1, 1.0)); scene.add(box(.55, .7, .4, 0xe8e0cc, -1.2, .35, 2.7, { roughness: 1 }));        // basin, rice sacks
  for (let i = 0; i < 12; i++) scene.add(K.mesh(new T.CylinderGeometry(.12, .1, .02, 24), K.mat(0x9ac8a8, { roughness: .55 }), -2.0 + (i % 2) * .02, .93 + i * .022, -2.55));                      // plastic plates stacked
  // Din's corner: a folding table and a plastic stool
  scene.add(box(.8, .04, .6, 0xf0f0ec, -.4, .72, .3, { roughness: .6 })); for (const sx of [-1, 1]) for (const sz of [-1, 1]) scene.add(cyl(.015, .015, .72, 0xa0a4a8, -.4 + sx * .36, .36, .3 + sz * .26, 8, ST));
  scene.stool = new T.Group(); scene.stool.position.set(-.4, 0, -.25); scene.add(scene.stool); scene.stool.add(K.mesh(new T.CylinderGeometry(.17, .2, .44, 24, 1, true), new T.MeshStandardMaterial({ color: 0xb83a2a, roughness: .5, side: T.DoubleSide }), 0, .22, 0)); scene.stool.add(K.mesh(new T.CylinderGeometry(.17, .17, .02, 24), K.mat(0xb83a2a, { roughness: .5 }), 0, .45, 0));
  scene.plate = plasticPlate(); scene.plate.position.set(-.42, .74, .2); scene.add(scene.plate); scene.cupK = K.mesh(new T.CylinderGeometry(.035, .03, .1, 20), K.mat(0x7ab0d8, { roughness: .5 }), -.12, .79, .3); scene.add(scene.cupK);
  return scene; }
const DINK = [-.4, -.25];                       // Din on the stool (faces +z)
// eyes back to their rest scale on every reset (blink() multiplies, shots widen them)
{ const _r2 = P.reset; P.reset = g => { _r2(g); (g.parts.eyes || []).forEach(e => { const b = e.userData.bs || (e.userData.bs = e.scale.clone()); e.scale.copy(b); }); }; }
// smirk on the detail faces: a small lift at one corner, not the old cartoon tilt (the lips ride with it)
{ const _sm = smirk; smirk = function (p, k, side = 1) { _sm(p, k, side); if (p.userData.detail) { const m = p.parts.mouth; m.rotation.z *= .3; m.position.x *= .35; } }; }

// ================= Menantu Yang Dihina — Episod 1: the hall =================
// Cold open by the buffet (Mak sends me to the kitchen), the title over the full hall, the pelamin, the apron, Mak on stage
// thanking Arif, Arif's question, the hall laughing, Izzah with her head down and red eyes. Every shot goes through the lens pass.
const DIN_H = [6.75, -1.3], MAK_H = [6.05, -.72], ARIF_UP = [-1.2, -1.7], STAGE_M = [1.5, -5.85];
const FACE = p => { p.parts.head.updateMatrixWorld(true); return p.parts.head.localToWorld(V3(0, .27, .05)); };
const bodyDir = (p, off = 0) => { const y = p.rotation.y + off; return [V3(Math.sin(y), 0, Math.cos(y)), V3(Math.cos(y), 0, -Math.sin(y))]; };
/** a close shot from in front of p (body facing + o.yaw): d0 -> d1 metres from the face, o.side across, o.up height, o.drop look below the eyes */
function closeCam(cam, p, k, o = {}) { const F = FACE(p), [f, r] = bodyDir(p, o.yaw || 0), d = lerp(o.d0 ?? 2.0, o.d1 ?? (o.d0 ?? 2.0) * .88, ease(k));
  cam6(cam, F.clone().addScaledVector(f, d).addScaledVector(r, o.side ?? .25).add(V3(0, o.up ?? -.08, 0)), F.clone().add(V3(0, -(o.drop ?? .14), 0)), F); }
/** over fg's shoulder onto bg */
function otsCam(cam, fg, bg, k, o = {}) { const A = FACE(fg), B = FACE(bg), dir = B.clone().sub(A).setY(0).normalize(), r = V3(dir.z, 0, -dir.x), back = lerp(o.b0 ?? 1.0, o.b1 ?? .85, ease(k));
  cam6(cam, A.clone().addScaledVector(dir, -back).addScaledVector(r, o.side ?? .55).add(V3(0, o.up ?? .02, 0)), B.clone().add(V3(0, -(o.drop ?? .15), 0)), B); }
/** turn a seated family member (and her chair) by dry */
function turnSeat(c, p, dry) { const s = p.userData.seat, i = [c.f.wife, c.f.arif, c.f.izzah, c.f.mak].indexOf(p); seat6(p, s[0], s[1], s[2] + dry); if (i >= 0) c.scene.vipChairs[i].rotation.y = s[2] + dry; }
/** stand up from the seat (userData.seat) to (x, z, ry): hips rise, legs straighten, a forward lean at mid-rise, a half step out and a turn */
function riseFrom(p, T0, u, x, z, ry) { const s = p.userData.seat, d = ((ry - s[2] + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI, uu = sstep(0, 1, u), uh = sstep(.1, .8, u), ut = sstep(.35, 1, u);
  P.reset(p); at(p, lerp(s[0], x, ut), lerp(s[1], z, ut), s[2] + d * ut, lerp(.48 - .825, 0, uh)); K.sit(p);
  ['legL', 'legR'].forEach(n => p.parts[n].rotation.x *= 1 - uh); ['kneeL', 'kneeR'].forEach(n => p.parts[n] && (p.parts[n].rotation.x *= 1 - uh));
  p.parts.armL.rotation.x = p.parts.armR.rotation.x = -.12 * (1 - uu); p.parts.torso.rotation.x += .38 * Math.sin(PI * uh); p.parts.head.rotation.x -= .25 * Math.sin(PI * uh);
  blink(p, T0, 3.6); }
const yawP = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
function hallSet(o = {}) { const scene = kenduri(o), c = { scene }; c.f = vipFamily(scene, { mak: o.mak !== false }); c.d = din(1); scene.add(c.d); if (o.apron) c.ap = apronOn(c.d);
  c.b = bride(); c.g = groom(); scene.add(c.b, c.g); c.b.userData.seat = [-.42, -7.3, 0, .93]; c.g.userData.seat = [.42, -7.3, 0, .93]; return c; }
/** everyone in their place; o.free: people the shot poses itself */
function hallPose(c, T0, o = {}) { const fr = o.free || [], f = c.f;
  seatAll(c.scene.guests.filter(p => !fr.includes(p)), T0); seatAll([f.wife, f.arif, f.izzah, f.mak, ...f.fam, c.b, c.g].filter(p => p && !fr.includes(p)), T0);
  if (!fr.includes(c.d)) { P.reset(c.d); at(c.d, DIN_H[0], DIN_H[1], yawP(DIN_H[0], DIN_H[1], 2, -2.4)); stand(c.d, T0, { sway: .4 }); } }
const lookStage = (list, k = .6) => list.forEach(p => p && lookAt(p, V3(STAGE_M[0], 2.0, STAGE_M[1]), k));
/** hold a prop in one hand at a world point, the prop oriented by rot */
function holdAt(p, arm, w, obj, rot) { reach(p, arm, w); obj.position.copy(w); if (rot) obj.rotation.set(...rot); }
/** a handheld mic at the mouth */
function micAt(p, mic, arm = 'armR') { p.parts.head.updateMatrixWorld(true); const m = p.parts.head.localToWorld(V3(arm === 'armR' ? .05 : -.05, .1, .34)), hnd = m.clone().add(V3(0, -.14, .02)); reach(p, arm, hnd); mic.position.copy(hnd).add(V3(0, .06, 0)); mic.lookAt(m); mic.rotateX(PI / 2); }
function clap(p, T0, ph = 0, k = 1) { const s = Math.abs(Math.sin(T0 * 7 + ph)) * .06 * k; reach(p, 'armL', front6(p, .3, 1.22, -.02 - s)); reach(p, 'armR', front6(p, .3, 1.22, .02 + s)); }
/** red, wet eyes (k 0..1) */
function redEyes(scene, p) { const fz = p.userData.faceZ, M = new T.MeshBasicMaterial({ color: 0xd04848, transparent: true, opacity: 0, depthWrite: false }), ms = [-1, 1].map(s => { const d = K.mesh(new T.SphereGeometry(.034, 24, 12), M, s * .086, .228, fz(s * .086, .228) - .006); d.scale.set(1.25, .45, .25); p.parts.head.add(d); return d; });
  const tl = tear6(scene, p, 1), tr = tear6(scene, p, -1); return (T0, k, tk = 0) => { M.opacity = .32 * k; tl(T0, tk); tr(T0 + 1.7, tk * .7); }; }

// 0. HOOK — "Mak mertua suruh aku makan kat dapur…" — by the buffet: Mak points me to the kitchen door
// 1. "Dalam dewan…" — the whole hall from the back: chandeliers, five hundred guests, the pelamin far away
// 2. "…milik aku sendiri." — me by the buffet, looking up at the chandeliers of my own hall
// 3. TITLE — "Menantu Yang Dihina. Episod satu." — wide across the hall from the side, the title over it
// 4. "Kenduri kahwin adik ipar aku." — the pelamin: Iffah and Aiman on the thrones, flowers, bunga telur
// 5. "Lima ratus tetamu." — high over the full hall
// 6. "Semua dapat meja…" — low along a table: guests eating, chatting
// 7. "…kecuali aku." — me alone by the buffet, nobody near
// 8. "Mak mertua hulur apron." — close: her hand holds out a folded apron; mine takes it
// 9. "Kau angkat lauk. Jangan duduk depan…" — Mak, close, cold
// 10. "…malu orang tengok." — me with the apron in my hands, looking down; she walks off
// 11. "Tapi itu… bukan yang paling sakit." — in the apron, carrying a tray of lauk between the tables; nobody looks up
// 12. "Atas pentas, mak pegang mikrofon." — Mak on the stage with the mic; the hall turns to her
// 13. "Terima kasih Arif…" — Mak, close, smiling into the mic
// 14. "…menantu mak… sebab tanggung dewan ni." — Arif rises at the family table and waves to the hall; they clap
// 15. "Arif." — close: chin up, the man of the day
// 16. "Biras aku." — past Arif's shoulder: far off by the buffet, me in the apron with the tray
// 17. "Dia pandang aku. Senyum." — Arif turns his head to me, and smiles
// 18. "Din, kerja apa sekarang?" — loud, to the whole hall, a hand out toward me
// 19. "Masih… jual nasi lemak?" — close on Arif: the eyebrows, the grin
// 20. "Satu dewan ketawa." — the tables laughing (no laugh track)
// 21. "Dan isteri aku…" — Izzah at the table, the only one not laughing
// 22. "Izzah… dia tunduk. Diam." — closer: her head goes down; her hands tighten in her lap
// 23. "Mata dia… merah." — very close: wet, red eyes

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

// ================= Menantu Yang Dihina — Episod 2 kit: a lived-in hall, Din's living room at night, Arif's =================
// From the references (see REFERENCES.md): chiffon wall and ceiling drapes with fairy lights, a red aisle runner with flower stands,
// bunga manggar at the entrance, covered chairs with sashes and bows, satin table toppers, bunga telur and door gifts at every place,
// speakers on tripods, drinks dispensers on the buffet, a flower-wall photo booth, guests filming on their phones.
// The living room: porcelain floor tiles, an L sofa with batik cushions, a TV cabinet with a khat frame, a wedding photo, a wall
// clock, a split aircond, a sliding glass door with a grille, the car under the porch light outside.

/** a covered banquet chair: spandex cover to the floor, a gold organza sash with a bow at the back */
function chair(scene, x, z, ry) { const ch = new T.Group(); ch.position.set(x, 0, z); ch.rotation.y = ry; scene.add(ch);
  const cv = K.mat(0xf6f1e8, { roughness: .82 }), sash = K.mat(0xd8b46a, { roughness: .45, metalness: .25 });
  { const sk = K.mesh(new T.CylinderGeometry(.27, .3, .47, 4, 1, false, PI / 4), cv, 0, .235, -.02); sk.scale.set(1, 1, .92); ch.add(sk); }
  ch.add(box(.5, .06, .48, 0xf9f5ee, 0, .45, -.02, { roughness: .8 }));
  const bk = K.mesh(new T.BoxGeometry(.48, .84, .08), cv, 0, .9, -.27); ch.add(bk);
  ch.add(box(.5, .09, .09, 0xd8b46a, 0, .78, -.27, { roughness: .45, metalness: .25 }));
  const bow = new T.Group(); bow.position.set(0, .78, -.33); ch.add(bow); for (const s of [-1, 1]) { const l = K.mesh(new T.SphereGeometry(.07, 12, 8), sash, s * .07, 0, 0); l.scale.set(1.2, .7, .35); bow.add(l);
    const tl = K.mesh(new T.BoxGeometry(.05, .3, .01), sash, s * .04, -.17, 0); tl.rotation.z = s * .15; bow.add(tl); } bow.add(K.mesh(new T.SphereGeometry(.03, 10, 8), sash));
  return ch; }

/** pleated chiffon: vertical folds with soft highlights */
function chiffonTex(base = '#f4ecdf', fold = '#d9cbb4') { return canvasTex(512, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0);
  for (let i = 0; i <= 16; i++) { gr.addColorStop(i / 16, i % 2 ? fold : base); } g.fillStyle = gr; g.fillRect(0, 0, w, h); }, [6, 1]); }
const _fairyGeo = new T.SphereGeometry(.018, 6, 4);
/** instanced fairy lights along a list of points */
function fairyLights(scene, pts, col = 0xffd890) { const m = new T.InstancedMesh(_fairyGeo, new T.MeshBasicMaterial({ color: col, toneMapped: false }), pts.length); const o = new T.Object3D();
  pts.forEach((p, i) => { o.position.copy(p); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); scene.add(m); return m; }
/** a hanging swag of fabric between a and b (catenary sag s), w wide; fairy lights along its centre */
function swag(scene, a, b, s, w, mat, lights) { const n = 24, pos = [], uv = [], idx = [], fl = [];
  const dir = b.clone().sub(a), side = V3(-dir.z, 0, dir.x).normalize().multiplyScalar(w / 2);
  for (let i = 0; i <= n; i++) { const u = i / n, p = a.clone().lerp(b, u); p.y -= s * 4 * u * (1 - u); for (const k of [-1, 1]) { const q = p.clone().addScaledVector(side, k).add(V3(0, -Math.abs(k) * .0, 0)); pos.push(q.x, q.y - .05 * Math.sin(PI * u) * (k + 1), q.z); uv.push(u * 4, k > 0 ? 1 : 0); }
    if (i % 2 === 0) fl.push(p.clone().add(V3(0, -.04, 0))); if (i < n) { const j = i * 2; idx.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); } }
  const gm = new T.BufferGeometry(); gm.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); gm.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); gm.setIndex(idx); gm.computeVertexNormals();
  const mesh = new T.Mesh(gm, mat); scene.add(mesh); if (lights) lights.push(...fl); return mesh; }
/** a tall gold flower stand with a ball of flowers and a little uplight glow */
function flowerStand(scene, x, z, seed) { const g = new T.Group(); g.position.set(x, 0, z); scene.add(g); const G = K.mat(0xdcb862, { metalness: .8, roughness: .28 });
  g.add(K.mesh(new T.CylinderGeometry(.16, .2, .04, 24), G, 0, .02, 0)); g.add(K.mesh(new T.CylinderGeometry(.018, .022, 1.25, 10), G, 0, .66, 0)); g.add(K.mesh(new T.CylinderGeometry(.14, .05, .1, 24), G, 0, 1.3, 0));
  flowers(g, 0, 1.46, 0, 18, .7, seed); const r = rng(seed); for (let i = 0; i < 5; i++) { const l = K.mesh(new T.SphereGeometry(.05, 8, 6), K.mat(0x4a6a3a, { roughness: .8 }), (r() - .5) * .3, 1.28 - r() * .25, (r() - .5) * .3); l.scale.set(.6, 1.6, .4); l.rotation.z = (r() - .5) * 1.4; g.add(l); }
  const up = glowSprite(.9, '255,190,150', .35); up.position.set(0, .15, 0); g.add(up); return g; }
/** bunga manggar: a pole with a fan of glossy tinsel-paper strands, gold, red and green */
function bungaManggar(scene, x, z, seed) { const g = new T.Group(); g.position.set(x, 0, z); scene.add(g); const r = rng(seed);
  g.add(cyl(.025, .03, 2.1, 0x8a6a3a, 0, 1.05, 0, 8)); g.add(cyl(.1, .12, .12, 0x2a1a12, 0, .06, 0, 16));
  const cols = [0xe8c050, 0xd8303a, 0x3a9a4a, 0xf2e2b0, 0xe8c050];
  for (let i = 0; i < 70; i++) { const a = r() * 2 * PI, t = .25 + r() * .75, len = .55 + r() * .35, m = new T.MeshStandardMaterial({ color: cols[i % cols.length], metalness: .55, roughness: .22, emissive: cols[i % cols.length], emissiveIntensity: .25 });
    const s = K.mesh(new T.BoxGeometry(.012, len, .004), m); const tip = V3(Math.cos(a) * .35 * t, 2.05 + .25 * t, Math.sin(a) * .35 * t);
    s.position.copy(V3(0, 2.0, 0).lerp(tip, .5)); s.lookAt(tip); s.rotateX(PI / 2); s.position.y -= len * .18 * t; s.rotation.z += (r() - .5) * .3; g.add(s); }
  return g; }
function easelSign(scene, x, z, ry) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const W = K.mat(0xc8a060, { metalness: .5, roughness: .4 });
  for (const s of [-1, 1]) { const l = K.mesh(new T.CylinderGeometry(.015, .015, 1.7, 8), W, s * .28, .85, .05); l.rotation.z = s * .1; g.add(l); } const bl = K.mesh(new T.CylinderGeometry(.015, .015, 1.6, 8), W, 0, .8, -.3); bl.rotation.x = .35; g.add(bl);
  const t = canvasTex(600, 840, (c, w, h) => { c.fillStyle = '#f8f2e6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c8a050'; c.lineWidth = 10; c.strokeRect(30, 30, w - 60, h - 60);
    c.fillStyle = '#9a7034'; c.textAlign = 'center'; c.font = 'italic 44px "Liberation Serif", serif'; c.fillText('Selamat Datang ke', w / 2, 200); c.font = '700 54px "Liberation Serif", serif'; c.fillText('Walimatul Urus', w / 2, 290);
    c.font = 'italic 700 78px "Liberation Serif", serif'; c.fillStyle = '#7a5020'; c.fillText('Iffah', w / 2, 430); c.font = '40px "Liberation Serif", serif'; c.fillText('&', w / 2, 500); c.font = 'italic 700 78px "Liberation Serif", serif'; c.fillText('Aiman', w / 2, 590);
    c.font = '30px "Liberation Serif", serif'; c.fillStyle = '#9a7034'; c.fillText('20 . 12 . 2026', w / 2, 690); c.globalAlpha = .35; c.fillStyle = '#e8a0b0'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(60 + (i % 7) * 80, i < 7 ? 70 : h - 70, 18, 0, 7); c.fill(); } });
  const bd = new T.Mesh(new T.BoxGeometry(.6, .84, .02), [K.mat(0xc8a060), K.mat(0xc8a060), K.mat(0xc8a060), K.mat(0xc8a060), new T.MeshStandardMaterial({ map: t, roughness: .7 }), K.mat(0xc8a060)]); bd.position.set(0, 1.3, .08); bd.rotation.x = -.1; g.add(bd);
  flowers(g, -.22, 1.68, .12, 8, .45, 77); return g; }
function speakerStand(scene, x, z, ry) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const B = K.mat(0x18181a, { roughness: .55, metalness: .3 });
  for (let i = 0; i < 3; i++) { const a = i / 3 * 2 * PI, l = K.mesh(new T.CylinderGeometry(.012, .012, .8, 6), B); l.position.set(Math.cos(a) * .2, .32, Math.sin(a) * .2); l.lookAt(V3(0, .7, 0).add(g.position).sub(g.position)); l.rotation.x += PI / 2 * 0; g.add(l); l.rotation.set(Math.sin(a) * .45, 0, -Math.cos(a) * .45); }
  g.add(K.mesh(new T.CylinderGeometry(.02, .02, 1.2, 8), B, 0, 1.0, 0)); const sp = K.mesh(new T.BoxGeometry(.36, .56, .32), B, 0, 1.85, 0); g.add(sp);
  g.add(K.mesh(new T.PlaneGeometry(.3, .48), new T.MeshStandardMaterial({ map: canvasTex(64, 96, (c, w, h) => { c.fillStyle = '#202024'; c.fillRect(0, 0, w, h); c.fillStyle = '#2c2c30'; for (let y = 2; y < h; y += 4) for (let x = 2; x < w; x += 4) c.fillRect(x, y, 2, 2); }), roughness: .9 }), 0, 1.85, .161));
  g.add(K.mesh(new T.PlaneGeometry(.05, .02), new T.MeshBasicMaterial({ color: 0x40ff60 }), .12, 1.6, .162)); return g; }
function micStand(scene, x, z) { const g = new T.Group(); g.position.set(x, 0, z); scene.add(g); const B = K.mat(0x1a1a1c, { roughness: .4, metalness: .5 });
  g.add(K.mesh(new T.CylinderGeometry(.13, .14, .02, 20), B, 0, .01, 0)); g.add(K.mesh(new T.CylinderGeometry(.01, .01, 1.42, 8), B, 0, .72, 0)); const mc = K.mesh(new T.CylinderGeometry(.016, .012, .17, 12), B, 0, 1.46, .05); mc.rotation.x = .8; g.add(mc);
  g.add(K.mesh(new T.SphereGeometry(.024, 12, 8), K.mat(0x3a3a3e, { metalness: .6, roughness: .5 }), 0, 1.51, .11)); return g; }
/** glass drinks dispenser with a tap: sirap bandung (pink) or oren */
function dispenser(scene, x, y, z, col) { const g = new T.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(K.mesh(new T.CylinderGeometry(.13, .13, .04, 24), K.mat(0xd8dce2, { metalness: .85, roughness: .25 }), 0, .02, 0));
  g.add(K.mesh(new T.CylinderGeometry(.12, .12, .4, 28), new T.MeshStandardMaterial({ color: 0xeef6ff, transparent: true, opacity: .28, roughness: .05 }), 0, .26, 0));
  g.add(K.mesh(new T.CylinderGeometry(.11, .11, .3, 24), new T.MeshStandardMaterial({ color: col, transparent: true, opacity: .82, roughness: .2 }), 0, .2, 0));
  g.add(K.mesh(new T.CylinderGeometry(.125, .125, .03, 24), K.mat(0xd8dce2, { metalness: .85, roughness: .25 }), 0, .47, 0)); g.add(box(.03, .03, .07, 0xc8ccd2, 0, .08, .14, { metalness: .8, roughness: .3 }));
  for (let i = 0; i < 3; i++) g.add(K.mesh(new T.SphereGeometry(.018, 8, 6), K.mat([0x7ac040, 0xf0c040, 0xe8e0c8][i], { roughness: .6 }), (i - 1) * .04, .3 + i * .03, .05)); return g; }
/** the flower-wall photo booth: a white panel covered in blooms, a neon-ish script "Iffah & Aiman" */
function photoBooth(scene, x, z, ry) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  g.add(box(2.4, 2.4, .12, 0xf4eee4, 0, 1.2, 0, { roughness: .85 })); const r = rng(41), cols = [0xf8f0f2, 0xf2c4cc, 0xe896a8, 0xfbe8c8, 0xffffff];
  const geo = new T.SphereGeometry(.07, 10, 8), im = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ roughness: .8 }), 420), o = new T.Object3D(), c = new T.Color();
  for (let i = 0; i < 420; i++) { o.position.set((r() - .5) * 2.3, .1 + r() * 2.25, .07 + r() * .05); const s = .6 + r() * .7; o.scale.set(s, s, s * .6); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.setHex(pick(r, cols))); } g.add(im);
  const nt = canvasTex(800, 220, (cx, w, h) => { cx.clearRect(0, 0, w, h); cx.textAlign = 'center'; cx.shadowColor = '#ffd8f0'; cx.shadowBlur = 24; cx.fillStyle = '#fff6fb'; cx.font = 'italic 700 120px "Liberation Serif", serif'; cx.fillText('Iffah & Aiman', w / 2, 150); });
  const ns = new T.Mesh(new T.PlaneGeometry(1.8, .5), new T.MeshBasicMaterial({ map: nt, transparent: true, toneMapped: false })); ns.position.set(0, 1.55, .2); g.add(ns);
  g.add(box(.9, .03, .5, 0xdcb862, 0, .01, .5, { metalness: .7, roughness: .3 })); return g; }
/** dress every table: a satin topper on the diagonal, a fan napkin, a door-gift box and a bunga telur at each place, a table number */
function dressTables(scene, topCol = 0xc88a96) { const tm = new T.MeshStandardMaterial({ color: topCol, roughness: .35, metalness: .15, side: T.DoubleSide });
  scene.tables.forEach((t, ti) => { const top = K.mesh(new T.BoxGeometry(1.5, .006, 1.5), tm, 0, .853, 0); top.rotation.y = PI / 4; t.add(top);
    for (const [sx, sz] of [[1.06, 0], [-1.06, 0], [0, 1.06], [0, -1.06]]) { const flap = K.mesh(new T.PlaneGeometry(.5, .28), tm, sx * .98, .72, sz * .98); flap.lookAt(V3(sx * 3, .72, sz * 3).add(t.position).sub(t.position)); flap.rotation.y = Math.atan2(sx, sz); t.add(flap); }
    const nb = canvasTex(160, 120, (c, w, h) => { c.fillStyle = '#f8f2e6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c8a050'; c.lineWidth = 5; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#8a6020'; c.textAlign = 'center'; c.font = '700 64px "Liberation Serif", serif'; c.fillText(ti === 0 ? 'VIP' : String(ti), w / 2, 84); });
    const card = new T.Mesh(new T.PlaneGeometry(.14, .1), new T.MeshStandardMaterial({ map: nb, roughness: .7, side: T.DoubleSide })); card.position.set(.18, 1.0, .1); t.add(card); t.add(K.mesh(new T.CylinderGeometry(.005, .005, .14, 6), K.mat(0xc8a050, { metalness: .8 }), .18, .92, .1));
    for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + .2 + .2, px = Math.cos(a) * .7, pz = Math.sin(a) * .7;
      const nap = K.mesh(new T.ConeGeometry(.05, .13, 4, 1, true), K.mat([0xd8b46a, 0xf4ecdf][i % 2], { roughness: .7, side: T.DoubleSide }), Math.cos(a) * .84, .925, Math.sin(a) * .84); t.add(nap);
      const gift = K.mesh(new T.BoxGeometry(.07, .06, .07), K.mat(0xf2e8d8, { roughness: .6 }), Math.cos(a + .32) * .82, .89, Math.sin(a + .32) * .82); t.add(gift); t.add(K.mesh(new T.BoxGeometry(.074, .012, .02), K.mat(0xd8b46a, { metalness: .4, roughness: .4 }), Math.cos(a + .32) * .82, .9, Math.sin(a + .32) * .82));
      const bt = new T.Group(); bt.position.set(Math.cos(a - .3) * .8, .86, Math.sin(a - .3) * .8); t.add(bt); bt.add(K.mesh(new T.CylinderGeometry(.025, .03, .05, 12), K.mat(0xe8d8b8, { roughness: .6 }), 0, .025, 0));
      bt.add(K.mesh(new T.CylinderGeometry(.003, .003, .2, 4), K.mat(0x3a7a3a), 0, .13, 0)); const egg = K.mesh(new T.SphereGeometry(.024, 12, 10), K.mat(0xf6f0e4, { roughness: .4 }), 0, .23, 0); egg.scale.y = 1.3; bt.add(egg); bt.add(K.mesh(new T.SphereGeometry(.03, 10, 8), K.mat(0xe85a7a, { roughness: .5 }), 0, .26, 0)); } }); }
/** the whole dressing of the Ep1 hall */
function hallDress(scene, o = {}) { const lights = [];
  const ch = new T.MeshStandardMaterial({ map: chiffonTex(), roughness: .9, side: T.DoubleSide, transparent: true, opacity: .96 });
  // walls: pleated chiffon panels above a dark wood dado, gold tie-backs
  const dado = K.mat(0x4a3428, { roughness: .6 }), trim = K.mat(0xc8a060, { metalness: .6, roughness: .35 });
  for (const sx of [-1, 1]) { scene.add(box(.06, 1.0, 17, 0x4a3428, sx * 8.83, .5, 0, { roughness: .6 })); scene.add(box(.08, .05, 17, 0xc8a060, sx * 8.82, 1.02, 0, { metalness: .6, roughness: .35 }));
    for (let z = -7.5; z <= 8; z += 1.5) { if (sx > 0 && Math.abs(z - KDOOR[1]) < 1.1) continue; const p = new T.Mesh(new T.PlaneGeometry(1.5, 4.2), ch); p.position.set(sx * 8.8, 3.25, z); p.rotation.y = -sx * PI / 2; scene.add(p);
      const tb = K.mesh(new T.TorusGeometry(.08, .015, 6, 16), trim, sx * 8.74, 2.6, z + .75); tb.rotation.y = PI / 2; scene.add(tb); } }
  scene.add(box(17, 1.0, .06, 0x4a3428, 0, .5, 8.83, { roughness: .6 }));
  for (let x = -8; x <= 8; x += 1.6) { if (Math.abs(x) < 1.3) continue; const p = new T.Mesh(new T.PlaneGeometry(1.6, 4.2), ch); p.position.set(x, 3.25, 8.8); p.rotation.y = PI; scene.add(p); }
  // ceiling: swags from a central ring out to the walls, fairy lights along them; a fairy-light curtain behind the pelamin
  const cm = new T.MeshStandardMaterial({ map: chiffonTex('#f8f2e8', '#e6dac6'), roughness: .9, side: T.DoubleSide, transparent: true, opacity: .9 });
  const C = V3(0, 6.3, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, e = V3(Math.cos(a) * 9, 5.6, Math.sin(a) * 9); e.x = clamp(e.x, -8.7, 8.7); e.z = clamp(e.z, -7.9, 8.7); swag(scene, C, e, .7, .9, cm, lights); }
  { const rg = K.mesh(new T.TorusGeometry(.6, .08, 8, 32), K.mat(0xd8b060, { metalness: .8, roughness: .3 }), 0, 6.28, 0); rg.rotation.x = PI / 2; scene.add(rg); }
  for (let x = -2.9; x <= 2.9; x += .12) for (let y = .6; y < 4.2; y += .16) lights.push(V3(x + Math.sin(y * 7 + x * 3) * .01, y, -8.03));
  fairyLights(scene, lights);
  // the aisle: a red runner with gold borders from the entrance to the stage, flower stands both sides
  const run = canvasTex(64, 512, (c, w, h) => { c.fillStyle = '#8a1622'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8b060'; c.fillRect(0, 0, 5, h); c.fillRect(w - 5, 0, 5, h); c.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < h; y += 8) c.fillRect(8, y, w - 16, 1); }, [1, 6]);
  const rn = new T.Mesh(new T.PlaneGeometry(1.4, 13.2), new T.MeshStandardMaterial({ map: run, roughness: .95 })); rn.rotation.x = -PI / 2; rn.position.set(0, .006, 1.85); rn.receiveShadow = true; scene.add(rn);
  for (let z = -4.6; z <= 8; z += 2.1) for (const sx of [-1, 1]) { if (o.clear && z > o.clear[0] && z < o.clear[1]) continue; flowerStand(scene, sx * 1.0, z, Math.round(z * 10 + sx * 5 + 50)); }
  // the entrance: an arch of flowers, bunga manggar both sides, the welcome easel, a guest-book table
  for (const sx of [-1, 1]) { bungaManggar(scene, sx * 1.35, 8.55, 11 + sx); bungaManggar(scene, sx * 1.75, 8.3, 17 + sx); }
  const arch = new T.Group(); arch.position.set(0, 0, 8.6); scene.add(arch); for (let i = 0; i <= 18; i++) { const a = PI * i / 18; flowers(arch, Math.cos(a) * 1.1, 1.0 + Math.sin(a) * 1.6, 0, 4, .55, 300 + i); }
  for (const sx of [-1, 1]) for (let y = .2; y < 1.0; y += .25) flowers(arch, sx * 1.1, y, 0, 3, .55, 400 + y * 10 + sx);
  easelSign(scene, 2.2, 8.2, PI + .3);
  scene.add(box(1.2, .76, .55, 0xf6f1e8, -2.4, .38, 8.3, { roughness: .8 })); scene.add(box(1.24, .03, .59, 0xd8b060, -2.4, .77, 8.3, { metalness: .6, roughness: .3 })); scene.add(box(.36, .02, .26, 0xf8f4ec, -2.5, .8, 8.25)); scene.add(box(.2, .1, .12, 0xf2e8d8, -2.05, .83, 8.3));
  // stage: speakers on tripods, the mic stand, a trough of flowers along the front edge, LED uplights on the drapes
  speakerStand(scene, -3.6, -5.6, .35); speakerStand(scene, 3.6, -5.6, -.35); micStand(scene, 2.6, -5.85);
  for (let x = -3.6; x <= 3.6; x += .6) flowers(scene, x, .55, -5.38, 5, .7, 500 + x * 10);
  for (const sx of [-1, 1]) for (let z = -6; z <= 6; z += 3) { const u = glowSprite(1.6, '255,170,190', .28); u.position.set(sx * 8.6, .9, z); scene.add(u); const u2 = glowSprite(2.6, '255,180,200', .12); u2.position.set(sx * 8.6, 2.2, z); scene.add(u2); }
  // buffet: dispensers, stacked plates, food tent cards; the photo booth on the left wall
  dispenser(scene, BUF, .8, 2.1, 0xe87a9a); dispenser(scene, BUF, .8, 2.45, 0xf0a030);
  for (let i = 0; i < 2; i++) for (let k = 0; k < 10; k++) scene.add(K.mesh(new T.CylinderGeometry(.13, .11, .012, 24), K.mat(0xffffff, { roughness: .35 }), BUF - .1, .81 + k * .014, -3.75 - i * .0));
  ['Nasi Minyak', 'Ayam Masak Merah', 'Daging Kurma', 'Dalca Sayur', 'Acar Buah', 'Pajeri Nenas'].forEach((s, i) => { const t = canvasTex(256, 96, (c, w, h) => { c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c8a050'; c.lineWidth = 4; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = '#6a4a20'; c.textAlign = 'center'; c.font = 'italic 700 34px "Liberation Serif", serif'; c.fillText(s, w / 2, 60); });
    const cd = new T.Mesh(new T.PlaneGeometry(.16, .06), new T.MeshStandardMaterial({ map: t, side: T.DoubleSide })); cd.position.set(BUF - .32, .86, -3.2 + i * .9); cd.rotation.set(0, -PI / 2, 0); cd.rotateX(-.3); scene.add(cd); });
  photoBooth(scene, -8.5, 5.6, PI / 2);
  dressTables(scene, o.topper ?? 0xc88a96);
  return scene; }
/** a guest holding a phone up to film (the arm that is easiest), screen glowing */
function filming(p, T0, arm = 'armR', ph) { const H = FACE(p), f = bodyDir(p)[0], hp = H.clone().addScaledVector(f, .3).add(V3(arm === 'armR' ? .02 : -.02, -.05, 0)); reach(p, arm, hp); if (ph) { ph.position.copy(hp).add(V3(0, .05, 0)); ph.lookAt(H.clone().addScaledVector(f, -2)); ph.rotateY(PI); } }
function phoneGlow() { const t = canvasTex(96, 192, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6a5a50'); g.addColorStop(1, '#2a2420'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#e83a3a'; c.beginPath(); c.arc(w / 2, h - 22, 10, 0, 7); c.fill(); });
  const g = phoneUp(t); g.scale.setScalar(1.1); return g; }

// ---------------- Din's living room at night ----------------
function tileTex(base = '#d8d2c8', line = '#b8b0a4') { return canvasTex(512, 512, (c, w, h) => { const r = rng(5); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = Math.floor((r() - .5) * 10); c.fillStyle = `rgb(${parseInt(base.slice(1, 3), 16) + v},${parseInt(base.slice(3, 5), 16) + v},${parseInt(base.slice(5, 7), 16) + v})`; c.fillRect(i * w / 2, j * h / 2, w / 2, h / 2);
    c.globalAlpha = .08; for (let k = 0; k < 6; k++) { c.strokeStyle = '#ffffff'; c.lineWidth = 2 + r() * 6; c.beginPath(); c.moveTo(i * w / 2 + r() * w / 2, j * h / 2); c.bezierCurveTo(i * w / 2 + r() * w / 2, j * h / 2 + h / 6, i * w / 2 + r() * w / 2, j * h / 2 + h / 3, i * w / 2 + r() * w / 2, (j + 1) * h / 2); c.stroke(); } c.globalAlpha = 1; }
  c.fillStyle = line; c.fillRect(0, 0, w, 3); c.fillRect(0, h / 2 - 1, w, 3); c.fillRect(0, 0, 3, h); c.fillRect(w / 2 - 1, 0, 3, h); }, [5, 5]); }
function batikCushion(col1, col2) { const t = canvasTex(128, 128, (c, w, h) => { c.fillStyle = col1; c.fillRect(0, 0, w, h); c.strokeStyle = col2; c.lineWidth = 3; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(16 + i * 32, 16 + j * 32, 10, 0, 7); c.stroke(); c.beginPath(); c.moveTo(16 + i * 32 - 12, 16 + j * 32); c.lineTo(16 + i * 32 + 12, 16 + j * 32); c.stroke(); } });
  const m = K.mesh(new T.BoxGeometry(.4, .4, .14), new T.MeshStandardMaterial({ map: t, roughness: .9 })); return m; }
function khatFrame() { const t = canvasTex(900, 300, (c, w, h) => { c.fillStyle = '#121010'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c8a050'; c.lineWidth = 8; c.strokeRect(16, 16, w - 32, h - 32); c.fillStyle = '#e0bc68'; c.textAlign = 'center'; c.direction = 'rtl'; c.font = '120px Amiri, "Amiri Quran", serif'; c.fillText('بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', w / 2, 190); });
  const g = new T.Group(); g.add(box(1.24, .44, .04, 0x2a1a10, 0, 0, 0, { roughness: .5 })); const p = new T.Mesh(new T.PlaneGeometry(1.16, .38), new T.MeshStandardMaterial({ map: t, roughness: .5 })); p.position.z = .022; g.add(p); return g; }
/** the wedding photo: Din and Izzah on their bersanding day, drawn in the series' simple style */
function weddingPhotoTex() { return canvasTex(400, 500, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f4e8d8'); g.addColorStop(1, '#d8c0a0'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.globalAlpha = .4; c.fillStyle = '#e8a0b0'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(30 + i * 32, 40 + (i % 3) * 18, 16, 0, 7); c.fill(); } c.globalAlpha = 1;
  const face = (x, y, skin) => { c.fillStyle = skin; c.beginPath(); c.arc(x, y, 52, 0, 7); c.fill(); c.fillStyle = '#141010'; c.beginPath(); c.arc(x - 17, y - 4, 6, 0, 7); c.arc(x + 17, y - 4, 6, 0, 7); c.fill(); c.strokeStyle = '#141010'; c.lineWidth = 4; c.beginPath(); c.arc(x, y + 14, 14, .2, PI - .2); c.stroke(); };
  c.fillStyle = '#f2e2c0'; c.fillRect(70, 300, 130, 200); c.fillStyle = '#f4ecdc'; c.fillRect(205, 300, 130, 200);
  face(135, 230, '#bd8a63'); c.fillStyle = '#141010'; c.fillRect(85, 160, 100, 34); c.fillStyle = '#d8b050'; c.fillRect(85, 186, 100, 8);
  c.fillStyle = '#f4ecdc'; c.beginPath(); c.arc(270, 228, 70, PI, 0); c.lineTo(340, 330); c.lineTo(200, 330); c.fill(); face(270, 236, '#e6bc98'); c.fillStyle = '#d8b050'; c.beginPath(); c.moveTo(240, 170); c.lineTo(270, 150); c.lineTo(300, 170); c.fill();
  c.fillStyle = '#7a5a3a'; c.textAlign = 'center'; c.font = 'italic 700 30px "Liberation Serif", serif'; c.fillText('Din & Izzah', w / 2, 470); }); }
function wallClock(hh = 11, mm = 47) { const g = new T.Group(); { const rm = K.mesh(new T.CylinderGeometry(.17, .17, .04, 40), K.mat(0x2a2a2c, { roughness: .4, metalness: .4 })); rm.rotation.x = PI / 2; g.add(rm); }
  const t = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#f6f4ee'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.fillStyle = '#222'; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; c.fillRect(128 + Math.sin(a) * 100 - 3, 128 - Math.cos(a) * 100 - 8, 6, 16); }
    const hand = (a, l, wd) => { c.lineWidth = wd; c.lineCap = 'round'; c.strokeStyle = '#1a1a1a'; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); c.stroke(); }; hand((hh % 12 + mm / 60) / 12 * 2 * PI, 58, 9); hand(mm / 60 * 2 * PI, 90, 6); });
  const f = new T.Mesh(new T.CircleGeometry(.15, 40), new T.MeshStandardMaterial({ map: t, roughness: .6 })); f.position.z = .021; g.add(f); return g; }
function splitAircond() { const g = new T.Group(); const b = K.mesh(new T.BoxGeometry(.9, .28, .22), K.mat(0xf4f4f2, { roughness: .4 })); g.add(b); g.add(box(.86, .02, .02, 0xd8d8d6, 0, -.1, .11)); g.add(K.mesh(new T.PlaneGeometry(.04, .012), new T.MeshBasicMaterial({ color: 0x40ff80, toneMapped: false }), .36, -.06, .111)); return g; }
/** the room. o.arif: Arif's flashier version (dark marble, leather, a big TV, his car outside under a brighter light) */
function homeNight(o = {}) { const A = !!o.arif;
  const scene = new T.Scene(); scene.background = new T.Color(0x07090e); scene.add(new T.HemisphereLight(0x9aaad0, 0x3a2a20, A ? .3 : .75)); scene.add(new T.AmbientLight(0x505868, A ? .15 : .35));
  const down = new T.SpotLight(0xffe2b8, A ? 3 : 22, 8, .9, .7, 1.4); down.position.set(-.3, 2.85, .2); down.target.position.set(-.3, 0, .2); down.castShadow = true; scene.add(down, down.target);
  const lamp = new T.PointLight(0xffc88a, A ? 3 : 12, 8, 1.5); lamp.position.set(-1.9, 1.3, -1.4); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); scene.add(lamp); scene.lamp = lamp;
  const cove = new T.RectAreaLight ? null : null;
  const tv = new T.PointLight(0x8ab0ff, A ? 3 : 0, 4, 1.5); tv.position.set(0, 1.1, -2.0); scene.add(tv); scene.tvLight = tv;
  const fl = new T.Mesh(new T.PlaneGeometry(8, 8), new T.MeshStandardMaterial({ map: A ? tileTex('#2a2a2e', '#1a1a1c') : tileTex(), roughness: A ? .18 : .35, metalness: A ? .3 : .05 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  const WC = A ? 0x3a3634 : 0xe8e0d2; scene.add(box(8, 2.9, .1, WC, 0, 1.45, -2.6, { roughness: .9 })); scene.add(box(.1, 2.9, 6, WC, -3.2, 1.45, .4, { roughness: .9 })); scene.add(box(8, .1, 6, A ? 0x1a1818 : 0xf2ece2, 0, 2.9, .4, { roughness: .9 }));
  scene.add(box(8, .1, .02, A ? 0x8a6a3a : 0xbfb4a2, 0, .05, -2.54)); scene.add(box(.02, .1, 6, A ? 0x8a6a3a : 0xbfb4a2, -3.14, .05, .4));
  // cove light along the ceiling edge
  const cl = glowSprite(5, A ? '255,200,140' : '255,214,160', .16); cl.position.set(0, 2.82, -2.45); cl.scale.set(7, .5, 1); scene.add(cl);
  // sofa (L) with cushions; coffee table with the phone, a mug of teh, the remote, tissues; rug
  const SM = K.mat(A ? 0x1c1a1a : 0x6a7486, { roughness: A ? .45 : .9 }); const sofa = new T.Group(); sofa.position.set(-.3, 0, .9); scene.add(sofa); scene.sofa = sofa;
  sofa.add(box(2.4, .42, .9, A ? 0x1c1a1a : 0x6a7486, 0, .21, 0, { roughness: A ? .45 : .9 })); sofa.add(box(2.4, .5, .22, A ? 0x1c1a1a : 0x6a7486, 0, .62, .38, { roughness: A ? .45 : .9 })); for (const s of [-1, 1]) sofa.add(box(.2, .6, .9, A ? 0x1c1a1a : 0x6a7486, s * 1.2, .3, 0, { roughness: A ? .45 : .9 }));
  for (let i = 0; i < 3; i++) sofa.add(box(.74, .12, .7, A ? 0x262222 : 0x76829a, -.78 + i * .78, .48, -.03, { roughness: A ? .4 : .95 }));
  const c1 = batikCushion(A ? '#5a1a1a' : '#b8742a', A ? '#d8b060' : '#3a2a1a'); c1.position.set(-.9, .66, .22); c1.rotation.set(-.25, .2, .1); sofa.add(c1); const c2 = batikCushion(A ? '#1a1a3a' : '#2a5a6a', '#e8d8b0'); c2.position.set(.85, .66, .22); c2.rotation.set(-.25, -.2, -.1); sofa.add(c2);
  const rug = new T.Mesh(new T.PlaneGeometry(2.6, 1.8), new T.MeshStandardMaterial({ map: canvasTex(256, 180, (c, w, h) => { c.fillStyle = A ? '#2a2020' : '#8a7a68'; c.fillRect(0, 0, w, h); c.strokeStyle = A ? '#8a6a3a' : '#c8b8a0'; c.lineWidth = 6; c.strokeRect(12, 12, w - 24, h - 24); c.globalAlpha = .25; for (let i = 0; i < 2000; i++) { c.fillStyle = Math.random() < .5 ? '#000' : '#fff'; c.fillRect(Math.random() * w, Math.random() * h, 1, 1); } }), roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(-.3, .004, -.25); rug.receiveShadow = true; scene.add(rug);
  const ct = new T.Group(); ct.position.set(-.3, 0, -.35); scene.add(ct); ct.add(box(1.1, .04, .6, A ? 0xe8e4de : 0x6a4a32, 0, .42, 0, { roughness: A ? .15 : .5, metalness: A ? .1 : 0 })); for (const sx of [-1, 1]) for (const sz of [-1, 1]) ct.add(box(.04, .4, .04, A ? 0xc8a060 : 0x4a3422, sx * .5, .2, sz * .25, { metalness: A ? .8 : 0, roughness: .3 }));
  ct.add(box(.24, .1, .12, 0xf4f2ee, .35, .49, -.12)); ct.add(box(.05, .02, .18, 0x1a1a1c, -.32, .45, .12)); scene.table = ct;
  const mug = new T.Group(); mug.position.set(.08, .44, .1); ct.add(mug); mug.add(K.mesh(new T.CylinderGeometry(.045, .04, .1, 20), K.mat(A ? 0x1a1a1a : 0xf4f0e8, { roughness: .35 }), 0, .05, 0)); mug.add(K.mesh(new T.CylinderGeometry(.04, .04, .01, 20), K.mat(0xb07040, { roughness: .2 }), 0, .09, 0));
  // TV cabinet + TV on the back wall, the khat frame above, the wedding photo and the clock on the left wall
  scene.add(box(2.2, .45, .42, A ? 0x141212 : 0x8a6a4a, 0, .225, -2.33, { roughness: A ? .2 : .55 })); scene.add(box(2.2, .02, .42, A ? 0xc8a060 : 0x6a4a32, 0, .46, -2.33, { metalness: A ? .8 : 0, roughness: .3 }));
  const tvs = A ? 1.8 : 1.3; const tvm = new T.Mesh(new T.BoxGeometry(tvs, tvs * .57, .05), [K.mat(0x0a0a0a), K.mat(0x0a0a0a), K.mat(0x0a0a0a), K.mat(0x0a0a0a), new T.MeshStandardMaterial({ color: A ? 0x3050a0 : 0x050608, emissive: A ? 0x2a4a9a : 0, emissiveIntensity: A ? .6 : 0, roughness: .1, metalness: .4 }), K.mat(0x0a0a0a)]); tvm.position.set(0, .5 + tvs * .3 + .05, -2.5); scene.add(tvm);
  if (!A) { const kf = khatFrame(); kf.position.set(0, 2.2, -2.53); scene.add(kf); plant(.85, .47, -2.33, .9); scene.add(box(.2, .26, .05, 0x2a2a2a, -.8, .6, -2.35)); }
  else { const art = new T.Mesh(new T.PlaneGeometry(1.6, .8), new T.MeshStandardMaterial({ map: canvasTex(320, 160, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#1a1a2a'); g.addColorStop(1, '#5a3a1a'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = '#d8b060'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(w * .7, h * .5, 20 + i * 18, 0, 7); c.stroke(); } }), roughness: .4 })); art.position.set(0, 2.25, -2.54); scene.add(art); }
  const ph = new T.Group(); ph.position.set(-3.13, 1.7, -.6); ph.rotation.y = PI / 2; scene.add(ph); ph.add(box(.5, .62, .04, A ? 0xc8a060 : 0x6a4428, 0, 0, 0, { roughness: .5, metalness: A ? .7 : 0 }));
  const pim = new T.Mesh(new T.PlaneGeometry(.42, .54), new T.MeshStandardMaterial({ map: A ? charPhoto('arifWife') : charPhoto('dinIzzah'), roughness: .5 })); pim.position.z = .021; ph.add(pim); scene.photo = ph;
  const clk = wallClock(); clk.position.set(-3.13, 2.3, .9); clk.rotation.y = PI / 2; scene.add(clk);
  const ac = splitAircond(); ac.position.set(-3.05, 2.45, -1.6); ac.rotation.y = PI / 2; scene.add(ac);
  if (!A) { const cal = wallCalendar(-3.13, 1.55, 1.9, PI / 2, '2026', 'DISEMBER'); scene.add(cal); }
  // side lamp
  scene.add(cyl(.12, .14, .5, A ? 0x1a1a1a : 0x8a6a4a, -1.9, .25, -1.4, 16)); scene.add(cyl(.03, .03, .4, 0xc8a060, -1.9, .7, -1.4, 8)); const sh = K.mesh(new T.CylinderGeometry(.14, .2, .26, 24, 1, true), new T.MeshStandardMaterial({ color: 0xf4e8d0, emissive: 0xffc890, emissiveIntensity: .9, side: T.DoubleSide, roughness: .9 }), -1.9, 1.0, -1.4); scene.add(sh);
  // ceiling fan, curtains and the sliding glass door with a grille on the right; outside: porch, the car, the gate, the street
  scene.add(ceilingFan(-.3, 2.85, -.1));
  const gx = 3.2;   scene.add(box(.06, 2.3, .06, 0x2a2a2a, gx, 1.15, -1.5)); scene.add(box(.06, 2.3, .06, 0x2a2a2a, gx, 1.15, 1.9)); scene.add(box(.06, .06, 3.46, 0x2a2a2a, gx, 2.3, .2)); scene.add(box(.06, .06, 3.46, 0x2a2a2a, gx, .03, .2));
  const glass = new T.Mesh(new T.PlaneGeometry(3.4, 2.26), new T.MeshStandardMaterial({ color: 0x9ab0c8, transparent: true, opacity: .14, roughness: .05, metalness: .5 })); glass.position.set(gx, 1.16, .2); glass.rotation.y = -PI / 2; scene.add(glass);
  const GR = K.mat(0x1c1c1e, { roughness: .5, metalness: .6 }); for (let z = -1.4; z <= 1.8; z += .2) scene.add(K.mesh(new T.BoxGeometry(.015, 2.26, .015), GR, gx + .1, 1.16, z)); for (let y = .3; y < 2.3; y += .5) scene.add(K.mesh(new T.BoxGeometry(.015, .015, 3.4), GR, gx + .1, y, .2));
  for (let z = -1.3; z <= 1.7; z += .4) { const s = K.mesh(new T.TorusGeometry(.08, .008, 6, 16), GR, gx + .1, 1.35, z); s.rotation.y = PI / 2; scene.add(s); }
  curtains(scene, gx - .15, 0, -1.25, .8, 2.6, -PI / 2, A ? 0x3a1a1a : 0xc8b89a); curtains(scene, gx - .15, 0, 1.65, .8, 2.6, -PI / 2, A ? 0x3a1a1a : 0xc8b89a);
  const out = new T.Group(); out.position.set(gx + 3.5, 0, .2); scene.add(out); out.add(box(6, .02, 8, 0x5a5a5c, 0, -.01, 0, { roughness: .9 }));
  const pl = new T.PointLight(0xffd8a0, A ? 6 : 4, 6, 1.6); pl.position.set(-1, 2.5, 0); out.add(pl); const plg = glowSprite(.6, '255,220,170', .8); plg.position.set(-1.4, 2.6, 0); out.add(plg);
  const car = A ? bmw5(0x0c0e12) : myvi(0xb8bcc2); car.position.set(.6, 0, .3); car.rotation.y = PI / 2; out.add(car);
  for (let z = -3.5; z <= 3.5; z += .22) out.add(box(.03, 1.4, .03, 0x2a2a2c, 2.6, .7, z, { metalness: .6 })); out.add(box(.06, .06, 7.2, 0x2a2a2c, 2.6, 1.42, 0)); out.add(box(.06, .06, 7.2, 0x2a2a2c, 2.6, .1, 0));
  const sl = glowSprite(1.4, '255,190,110', .7); sl.position.set(4.5, 4, -2.5); out.add(sl); const sl2 = new T.PointLight(0xffb060, 3, 9, 1.5); sl2.position.set(4.5, 3.8, -2.5); out.add(sl2);
  for (let i = 0; i < 4; i++) { const hb = box(3.5, 3, 3, 0x2a2a34, 7, 1.5, -6 + i * 4, { roughness: .9 }); out.add(hb); const w = K.mesh(new T.PlaneGeometry(.6, .5), new T.MeshBasicMaterial({ color: i % 2 ? 0xffd890 : 0x8a9ab8, toneMapped: false }), 5.24, 1.8, -6 + i * 4); w.rotation.y = -PI / 2; out.add(w); }
  scene.door = { x: gx }; homeTex(scene, A); return scene; }
/** a surat kuasa: a document with a crest, a title and a signature */
function suratKuasa() { const t = canvasTex(420, 594, (c, w, h) => { c.fillStyle = '#f8f5ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a2a4a'; c.textAlign = 'center'; c.font = '700 30px "Liberation Serif", serif'; c.fillText('SURAT KUASA WAKIL', w / 2, 90); c.font = '18px "Liberation Serif", serif'; c.fillText('(POWER OF ATTORNEY)', w / 2, 118);
  c.fillStyle = '#6a6a6a'; for (let i = 0; i < 14; i++) c.fillRect(50, 160 + i * 22, w - 100 - (i % 3) * 40, 6); c.strokeStyle = '#1a3a8a'; c.lineWidth = 3; c.beginPath(); c.moveTo(70, 520); c.bezierCurveTo(110, 480, 140, 560, 180, 505); c.bezierCurveTo(200, 490, 220, 530, 250, 510); c.stroke(); c.fillStyle = '#8a1a1a'; c.globalAlpha = .7; c.beginPath(); c.arc(330, 510, 34, 0, 7); c.fill(); });
  const g = new T.Group(); const p = new T.Mesh(new T.BoxGeometry(.21, .297, .002), [K.mat(0xf8f5ec), K.mat(0xf8f5ec), K.mat(0xf8f5ec), K.mat(0xf8f5ec), new T.MeshStandardMaterial({ map: t, roughness: .8 }), K.mat(0xf0ece2)]); g.add(p); return g; }
/** the bank's call / the transfer alert on Din's phone */
function bankCallTex(mode) { return canvasTex(360, 720, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0e1a2e'); g.addColorStop(1, '#05080e'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.textAlign = 'center';
  if (mode === 'call') { c.fillStyle = '#c8d4e8'; c.font = '500 22px Inter, Arial'; c.fillText('Panggilan masuk', w / 2, 120); c.fillStyle = '#ffffff'; c.font = '700 40px Inter, Arial'; c.fillText('Bank', w / 2, 200); c.font = '500 22px Inter, Arial'; c.fillStyle = '#8a9ab8'; c.fillText('Pegawai Akaun Korporat', w / 2, 240);
    c.fillStyle = '#2a3a5a'; c.beginPath(); c.arc(w / 2, 360, 64, 0, 7); c.fill(); c.fillStyle = '#c8d4e8'; c.font = '700 60px Inter, Arial'; c.fillText('B', w / 2, 382);
    c.fillStyle = '#e8403a'; c.beginPath(); c.arc(w * .28, 600, 38, 0, 7); c.fill(); c.fillStyle = '#3ac060'; c.beginPath(); c.arc(w * .72, 600, 38, 0, 7); c.fill(); }
  else { c.fillStyle = '#ffffff'; c.font = '700 26px Inter, Arial'; c.fillText('Akaun Syarikat', w / 2, 110); c.fillStyle = '#16202e'; c.fillRect(24, 170, w - 48, 300); c.fillStyle = '#e8403a'; c.font = '700 22px Inter, Arial'; c.fillText('PENGELUARAN', w / 2, 220);
    c.fillStyle = '#ffffff'; c.font = '800 31px Inter, Arial'; c.fillText('- RM 2,000,000.00', w / 2, 288); c.fillStyle = '#8a9ab8'; c.font = '500 20px Inter, Arial'; c.fillText('Kaedah: Surat Kuasa Wakil', w / 2, 350); c.fillText('23:41  ·  Hari ini', w / 2, 384); c.fillStyle = '#e8b040'; c.fillText('Penerima: A**F B** ****', w / 2, 430); } }); }

// ---------------------------------------------------------------- textures (studio3d/tex_recipe.js, MIT) ----------------------------------------------------------------
const texRep = (t, x, y) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(x, y); return c; };
/** swap a mesh's flat colour for a recipe texture (tint multiplies it) */
function texOn(o, t, sx, sy, tint = 0xffffff) { const m = o.material.clone(); m.map = texRep(t, sx, sy); m.color.setHex(tint); m.needsUpdate = true; o.material = m; }
function texWalk(scene, fn) { scene.traverse(o => { if (o.isMesh && !Array.isArray(o.material) && o.material.color) fn(o, o.material.color.getHex(), o.geometry.parameters || {}, o.geometry.type); }); }
/** the living rooms: plank floor (Din) or kept gloss tiles (Arif), wood furniture, plaster walls, pavers in the porch, painted house fronts across the street */
function homeTex(scene, A) { let hi = 0;
  texWalk(scene, (o, c, g, ty) => {
    if (ty === 'PlaneGeometry' && g.width === 8 && g.height === 8) { if (!A) texOn(o, PR.planksHD(), 4, 4, 0xf2e8de); }
    else if (ty === 'BoxGeometry' && c === 0x8a6a4a) texOn(o, PR.beamHD(), g.width / 3, Math.max(g.height, g.depth), 0xc8b0a0);
    else if (ty === 'BoxGeometry' && c === 0x6a4a32) texOn(o, PR.planksHD(), Math.max(g.width, .1) / 2, Math.max(g.depth, g.height) / 2, 0xa88a78);
    else if (ty === 'BoxGeometry' && c === 0xbfb4a2) texOn(o, PR.beamHD(), Math.max(g.width, g.depth) / 3, .1, 0xe0d0c0);
    else if (ty === 'BoxGeometry' && c === 0xe8e0d2) texOn(o, PR.plasterHD('w', '#ece4d6'), Math.max(g.width, g.depth) / 4, g.height / 4, 0xf4efe6);
    else if (ty === 'BoxGeometry' && c === 0x3a3634) texOn(o, PR.plasterHD('wa', '#4a4542'), Math.max(g.width, g.depth) / 4, g.height / 4, 0xffffff);
    else if (ty === 'BoxGeometry' && c === 0x2a2a34) { texOn(o, PR.facadeHD('h' + (hi % 3), 3.5, 3, { wall: ['#e8dcc6', '#cfd8cf', '#e6cfc0'][hi % 3], shutter: '#5a5f9a', door: hi % 2 === 0 }), 1, 1, 0x6a6e80); hi++; }
    else if (ty === 'BoxGeometry' && c === 0x5a5a5c) texOn(o, PR.cobbleHD(), 1.5, 2, 0x9a9a9e);
  }); }
/** the hall: walnut dado and pilasters, the stage deck in dark planks */
function hallTex(scene) {
  texWalk(scene, (o, c, g, ty) => {
    if (ty !== 'BoxGeometry') return;
    if (c === 0x4a3428) texOn(o, PR.beamHD(), Math.max(g.width, g.depth) / 3, 1, 0x6a5040);
    else if (c === 0x8a6a50) texOn(o, PR.beamHD(), .25, g.height / 1, 0xb09080);
    else if (c === 0x3a2420 && g.width === 8) texOn(o, PR.planksHD(), 4, 1.4, 0x5a4034);
  }); }
/** a framed photo of the cast: the real 3D characters posed in a little studio, rendered once to a texture (cached).
 *  'dinIzzah': our wedding photo (cream baju Melayu and songkok, Izzah in white, a flower wall); 'arifWife': Arif and his wife, dark and glossy */
const _photos = {};
function charPhoto(key) { if (_photos[key]) return _photos[key];
  const W = 480, H = 620, rt = new T.WebGLRenderTarget(W, H, { samples: 4 }); const sc = new T.Scene(), A = key === 'arifWife';
  sc.background = new T.Color(A ? 0x241618 : 0xf2e4d6); sc.add(new T.HemisphereLight(0xfff4e8, A ? 0x3a2020 : 0xb09080, 1.3)); const kl = new T.DirectionalLight(0xfff0e0, 2.2); kl.position.set(1.2, 2.4, 3); sc.add(kl);
  const wall = new T.Mesh(new T.PlaneGeometry(4, 3), new T.MeshStandardMaterial({ map: canvasTex(512, 384, (c, w, h) => { const r = rng(A ? 9 : 4); c.fillStyle = A ? '#2a1a1c' : '#f6ece2'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < (A ? 40 : 260); i++) { const x = r() * w, y = r() * h, rr = A ? 20 + r() * 50 : 10 + r() * 16; c.globalAlpha = A ? .12 : .85; c.fillStyle = A ? '#c8a060' : pick(r, ['#f4c8d0', '#fbe4e8', '#ffffff', '#e8a8b8', '#f0d8c8']); c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill(); } c.globalAlpha = 1; }), roughness: .9 }));
  wall.position.set(0, 1.4, -.6); sc.add(wall);
  const a = A ? arif(1) : din(1), b = A ? arifWife() : izzah(1); sc.add(a, b);
  if (!A) { a.traverse(o => { if (o.isMesh && o.material && o.material.color) { const h = o.material.color.getHex(); if (h === 0x6a7a88 || h === 0x7a8a98 || h === 0x5e6e7c) { o.material = o.material.clone(); o.material.color.setHex(h === 0x5e6e7c ? 0xd8c8a0 : 0xf2ead8); } if (h === 0x2a2c30) { o.material = o.material.clone(); o.material.color.setHex(0xc8a050); } } });
  }
  [[a, -.2, .12], [b, .2, -.12]].forEach(([p, x, ry]) => { P.reset(p); at(p, x, 0, ry); p.updateMatrixWorld(true); lookAt(p, V3(0, 1.5, 3), .7); P.brows(p, .1); });
  a.updateMatrixWorld(true); reach(a, 'armL', LW(b, -.12, 1.05, .1)); reach(b, 'armR', LW(a, .12, 1.05, .1));
  const cam = new T.PerspectiveCamera(26, W / H, .1, 20); cam.position.set(0, 1.4, 3.15); cam.lookAt(0, 1.27, 0);
  const prev = K.renderer.getRenderTarget(); K.renderer.setRenderTarget(rt); K.renderer.render(sc, cam); K.renderer.setRenderTarget(prev);
  return (_photos[key] = rt.texture); }

// ================= Menantu Yang Dihina — Episod 3: sets and props =================
// rainNight(): Mak's house from the street, a heavy night rain (the cold open and the ending): a single-storey Malaysian terrace front,
//   tiled roof, car porch, sliding grille gate on a low fence wall, the green wheelie bin, the longkang, a sodium street lamp, wet road
//   with puddles, Arif's black BMW at the kerb, Izzah's lit window with lace curtains.
// bankOut(): the branch at opening time, the shutter half up, me alone at the door. bankIn(): the counter, the queue display, the officer.
// makHouse(): Mak's house in the late afternoon: the dining table (lauk, tudung saji, jug of sirap), the almari hiasan, lace curtains, sun.
// Phone screens: the share-transfer photo, Izzah's midnight message. Props: the duffel bag, Arif's fake bank letter.
const RAIN_SPEED = 11;
/** rain streaks in a box around a centre: an InstancedMesh, positions are a pure function of T0 (frame-exact, no state) */
function rainSys(scene, cx, cz, w = 9, d = 9, h = 6, n = 2600, op = .33) {
  const geo = new T.BoxGeometry(.006, .38, .006), mat = new T.MeshBasicMaterial({ color: 0xc8d8ff, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, fog: false });
  const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; scene.add(m); const r = rng(77), P0 = [];
  for (let i = 0; i < n; i++) P0.push([r() * w - w / 2, r() * h, r() * d - d / 2, .8 + r() * .4]);
  const M4 = new T.Matrix4(), q = new T.Quaternion().setFromEuler(new T.Euler(0, 0, .08));
  // splash rings on the ground: tiny flattened tori that grow and fade
  const rg = new T.TorusGeometry(1, .08, 4, 16); rg.rotateX(PI / 2); const rmat = new T.MeshBasicMaterial({ color: 0xd8e4ff, transparent: true, opacity: .35, depthWrite: false, fog: false });
  const rings = new T.InstancedMesh(rg, rmat, 420); rings.frustumCulled = false; scene.add(rings); const R0 = []; for (let i = 0; i < 420; i++) R0.push([r() * w - w / 2, r() * d - d / 2, r()]);
  const S = new T.Vector3(), Pp = new T.Vector3();
  return { mesh: m, update(T0, o = {}) { const ox = o.cx ?? cx, oz = o.cz ?? cz, C = o.cam ? o.cam.position : null;
    for (let i = 0; i < n; i++) { const [x, y0, z, s] = P0[i]; const y = ((y0 - T0 * RAIN_SPEED * s) % h + h) % h; Pp.set(ox + x + y * .08, y, oz + z); S.set(1, s, 1); if (C && Pp.distanceToSquared(C) < 2.0) S.set(0, 0, 0); M4.compose(Pp, q, S); m.setMatrixAt(i, M4); }
    m.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 420; i++) { const [x, z, ph] = R0[i]; const u = ((T0 * 2.2 + ph) % 1); const sc = .015 + .07 * u; Pp.set(ox + x, (o.gy ?? .012), oz + z); S.set(sc, sc, sc); M4.compose(Pp, new T.Quaternion(), S); rings.setMatrixAt(i, M4); }
    rings.instanceMatrix.needsUpdate = true; rmat.opacity = .3; } };
}
/** a puddle: a flat glossy disc just above the ground (catches the lamps) */
function puddle(scene, x, z, rx, rz, rot = 0) { const m = new T.Mesh(new T.CircleGeometry(1, 40), new T.MeshStandardMaterial({ color: 0x0a0c10, roughness: .03, metalness: .9, envMapIntensity: 1.2 }));
  m.rotation.set(-PI / 2, 0, rot); m.scale.set(rx, rz, 1); m.position.set(x, .006, z); m.receiveShadow = true; scene.add(m); return m; }
/** the green council wheelie bin */
function wheelieBin(scene, x, z, ry = 0) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const G = K.mat(0x1f5a2e, { roughness: .55 });
  g.add(K.mesh(new T.BoxGeometry(.56, .9, .62), G, 0, .5, 0)); g.add(K.mesh(new T.BoxGeometry(.6, .05, .7), G, 0, .97, -.02)); for (const s of [-1, 1]) g.add(K.mesh(new T.CylinderGeometry(.09, .09, .05, 16), K.mat(0x141414), s * .26, .09, -.3)).rotation.z = PI / 2; return g; }
/** sliding grille gate segment and the low fence wall with grille on top */
function grilleRun(scene, x0, x1, z, h, col = 0x1c1c20, step = .12) { const G = K.mat(col, { roughness: .4, metalness: .7 }), g = new T.Group(); scene.add(g);
  for (let x = x0; x <= x1 + 1e-6; x += step) g.add(K.mesh(new T.BoxGeometry(.02, h, .02), G, x, h / 2, z));
  for (const y of [.04, h * .5, h - .02]) g.add(K.mesh(new T.BoxGeometry(x1 - x0 + .04, .04, .03), G, (x0 + x1) / 2, y, z));
  for (let x = x0 + .3; x < x1; x += .6) { const s = K.mesh(new T.TorusGeometry(.07, .008, 6, 18), G, x, h * .75, z); g.add(s); } return g; }
/** the duffel bag (beg baju): a soft cylinder with straps */
function duffel(col = 0x2a3448) { const g = new T.Group(); const b = K.mesh(new T.CapsuleGeometry(.13, .34, 6, 16), K.mat(col, { roughness: .85 })); b.rotation.z = PI / 2; b.scale.set(1, 1, .85); g.add(b);
  for (const s of [-1, 1]) { const st = K.mesh(new T.TorusGeometry(.09, .012, 6, 16, PI), K.mat(0x141414, { roughness: .6 }), s * .09, .12, 0); g.add(st); }
  g.add(K.mesh(new T.BoxGeometry(.5, .012, .012), K.mat(0xb0b0b4, { metalness: .8, roughness: .3 }), 0, .125, .08)); return g; }
/** street lamp: a pole with a sodium head, a point light and a glow */
function streetLamp(scene, x, z, col = 0xffa24a, pow = 9) { scene.add(cyl(.05, .07, 5.2, 0x3a3c40, x, 2.6, z, 10)); scene.add(box(.9, .08, .1, 0x3a3c40, x - .4, 5.15, z)); scene.add(box(.4, .1, .22, 0x2a2c30, x - .8, 5.08, z));
  const l = new T.SpotLight(col, pow * 6, 16, .9, .6, 1.3); l.position.set(x - .8, 5.0, z); l.target.position.set(x - 1.2, 0, z + .5); l.castShadow = true; l.shadow.mapSize.set(512, 512); scene.add(l, l.target);
  const gs = glowSprite(1.2, '255,180,100', .85); gs.position.set(x - .8, 4.98, z); scene.add(gs); return l; }
/** Mak's house at night, from the street, in the rain. o.day: false. Returns the scene with handles: rain, win (Izzah's window), door, gateX */
function rainNight(o = {}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x05070b); scene.fog = new T.FogExp2(0x0b1018, .045);
  scene.add(new T.HemisphereLight(0x5a6a90, 0x101010, .35)); scene.add(new T.AmbientLight(0x30384a, .25));
  const moon = new T.DirectionalLight(0x8aa0d8, .55); moon.position.set(-6, 9, 6); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); scene.add(moon);
  // the street (wet asphalt) and the porch tiles
  const road = new T.Mesh(new T.PlaneGeometry(30, 12), new T.MeshStandardMaterial({ color: 0x15171b, roughness: .22, metalness: .35 })); road.rotation.x = -PI / 2; road.position.set(0, 0, 5.4); road.receiveShadow = true; scene.add(road);
  const porchF = new T.Mesh(new T.PlaneGeometry(8, 4.6), new T.MeshStandardMaterial({ map: texRep(tileTex('#8a8278', '#6a645c'), 6, 3.5), roughness: .25, metalness: .1 })); porchF.rotation.x = -PI / 2; porchF.position.set(0, .01, -2.2); porchF.receiveShadow = true; scene.add(porchF);
  scene.add(box(30, .14, .3, 0x6a6a6c, 0, .07, -.15, { roughness: .9 }));            // kerb
  scene.add(box(30, .02, .5, 0x2a2a2c, 0, .005, .25, { roughness: .6 }));            // longkang grate strip
  // the house front: plaster walls, the roof, the porch columns, the door with its grille, two windows (Izzah's lit)
  const WALL = 0xe6dccb; // the front wall in four pieces around Izzah's window (x 1.25..2.75, y .95..2.15), a lit room behind it
  scene.add(box(5.25, 3.2, .2, WALL, -1.375, 1.6, -4.5, { roughness: .9 })); scene.add(box(1.25, 3.2, .2, WALL, 3.375, 1.6, -4.5, { roughness: .9 }));
  scene.add(box(1.5, .95, .2, WALL, 2.0, .475, -4.5, { roughness: .9 })); scene.add(box(1.5, 1.05, .2, WALL, 2.0, 2.675, -4.5, { roughness: .9 }));
  { const room = new T.Group(); room.position.set(2.0, 0, -5.8); scene.add(room); room.add(box(3, 3, .1, 0xe8d0b0, 0, 1.5, -1.2)); room.add(box(.1, 3, 2.4, 0xe0c8a8, -1.3, 1.5, 0)); room.add(box(.1, 3, 2.4, 0xe0c8a8, 1.3, 1.5, 0)); room.add(box(3, .05, 2.4, 0x8a6a4a, 0, 0, 0));
    room.add(box(1.4, .5, 1.9, 0xf2ece2, .4, .25, -.2)); room.add(box(.5, .9, .4, 0x6a4428, -.9, .45, -.9)); const rl = new T.PointLight(0xffc080, 4, 4, 1.5); rl.position.set(0, 2.2, .3); room.add(rl); scene.roomLight = rl; }
  for (const s of [-1, 1]) scene.add(box(.25, 3.2, 4.4, 0xd8ccb8, s * 4.1, 1.6, -2.3, { roughness: .9 }));        // party walls
  scene.add(box(8.6, .18, 4.8, 0xd8d0c4, 0, 3.0, -2.25, { roughness: .8 }));                                         // porch slab
  const roof = box(9.2, .1, 3.4, 0x8a3a24, 0, 3.9, -5.6, { roughness: .8 }); roof.rotation.x = -.45; scene.add(roof); scene.roof = roof;
  for (const x of [-2.6, 2.6]) scene.add(box(.28, 3.0, .28, 0xece4d6, x, 1.5, -.55, { roughness: .8 }));
  scene.add(box(.9, 2.1, .06, 0x6a4428, -.9, 1.05, -4.38)); scene.door = V3(-.9, 1.05, -4.2);
  { const GR = K.mat(0x1c1c20, { metalness: .7, roughness: .4 }); for (let x = -1.32; x <= -.48; x += .1) scene.add(K.mesh(new T.BoxGeometry(.015, 2.1, .015), GR, x, 1.05, -4.3)); }
  const doorL = new T.PointLight(0xffd8a0, 6, 6, 1.6); doorL.position.set(-.9, 2.75, -3.6); scene.add(doorL); const dg = glowSprite(.5, '255,220,170', .9); dg.position.set(-.9, 2.8, -4.25); scene.add(dg);
  const winMat = new T.MeshBasicMaterial({ color: 0xffc888, transparent: true, opacity: .16, depthWrite: false, toneMapped: false });
  const win = new T.Group(); win.position.set(2.0, 1.55, -4.38); scene.add(win); for (const [w, h, x, y] of [[1.56, .06, 0, .61], [1.56, .06, 0, -.61], [.06, 1.26, -.75, 0], [.06, 1.26, .75, 0], [.04, 1.2, 0, 0]]) win.add(box(w, h, .06, 0xf2ece2, x, y, 0)); const pane = new T.Mesh(new T.PlaneGeometry(1.36, 1.06), winMat); pane.position.z = .01; win.add(pane);
  const lace = new T.Mesh(new T.PlaneGeometry(1.36, 1.06), new T.MeshBasicMaterial({ map: canvasTex(256, 200, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = 'rgba(255,245,230,.75)'; c.lineWidth = 2; for (let x = 0; x < w; x += 14) { c.beginPath(); c.moveTo(x, 0); for (let y = 0; y < h; y += 10) c.lineTo(x + 3 * Math.sin(y * .2), y); c.stroke(); } for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(Math.random() * w, Math.random() * h * .4, 6, 0, 7); c.stroke(); } }), transparent: true, opacity: .28, toneMapped: false }));
  lace.position.z = .02; win.add(lace); const GRW = K.mat(0x1c1c20, { metalness: .7, roughness: .4 }); for (let x = -.6; x <= .6; x += .15) win.add(K.mesh(new T.BoxGeometry(.015, 1.1, .015), GRW, x, 0, .06));
  const wl = new T.PointLight(0xffc080, 3.5, 5, 1.6); wl.position.set(2.0, 1.6, -3.7); scene.add(wl); scene.win = win; scene.winLight = wl;
  { const w2 = new T.Group(); w2.position.set(-2.8, 1.55, -4.38); scene.add(w2); w2.add(box(1.2, 1.1, .05, 0xf2ece2, 0, 0, -.02)); const p2 = new T.Mesh(new T.PlaneGeometry(1.06, .96), new T.MeshStandardMaterial({ color: 0x1a2028, roughness: .1, metalness: .5 })); p2.position.z = .01; w2.add(p2); }
  // porch dressing: shoe rack with selipar, potted bougainvillea, a plastic chair, the aircond compressor, the house number, the letterbox
  scene.add(box(.9, .5, .3, 0x6a4a32, -2.3, .25, -4.2)); for (let i = 0; i < 4; i++) scene.add(box(.12, .02, .26, [0x2a4a8a, 0xc83a3a, 0x1a1a1a, 0x3a8a5a][i], -2.6 + i * .2, .52, -4.2));
  plant(3.4, 0, -4.0, 1.6, 0x2e5a2a); plant(3.0, 0, -.9, 1.3, 0x2e5a2a); { const bg = new T.Group(); bg.position.set(3.4, 1.1, -4.0); scene.add(bg); const r = rng(8); for (let i = 0; i < 26; i++) bg.add(K.mesh(new T.SphereGeometry(.05, 8, 6), K.mat(0xd8307a, { roughness: .8 }), (r() - .5) * .6, r() * .5, (r() - .5) * .4)); }
  scene.add(box(.7, .5, .3, 0xd8d8d4, 3.5, .3, -2.4, { roughness: .5 })); scene.add(box(.3, .2, .02, 0x1a4a8a, 3.0, 2.0, -.42)); scene.add(box(.32, .24, .18, 0xc83a3a, 2.9, 1.05, -.1));
  // Arif's BMW in the porch... no: at the kerb, and Mak's old Proton in the porch
  const car = bmw5(0x0c0e12); car.position.set(-4.6, 0, 2.1); car.rotation.y = 0; scene.add(car); scene.car = car; carLights(car, scene);
  const pc = myvi(0x8a1a1a); pc.position.set(-2.6, 0, -2.15); pc.rotation.y = PI / 2; scene.add(pc);
  // the fence wall and the sliding gate (gap at x -1.6..0.4 where the gate stands open)
  for (const [a, b] of [[-4, -1.6], [.4, 4]]) { scene.add(box(b - a, .55, .2, 0xd8ccb8, (a + b) / 2, .275, -.2, { roughness: .9 })); grilleRun(scene, a, b, -.2, 1.5).position.y = .55; }
  const gate = grilleRun(scene, .5, 2.5, .03, 1.9);   // slid open along the fence scene.gate = gate; scene.gateX = [-1.6, .4];
  wheelieBin(scene, 2.6, .25, .2);
  // the street lamp, the neighbours, the far houses' lights
  scene.lamp = streetLamp(scene, 1.6, 1.6);
  for (const s of [-1, 1]) { const nb = box(8, 3.2, .2, s < 0 ? 0xcfd8cf : 0xe6cfc0, s * 8.3, 1.6, -4.5, { roughness: .9 }); scene.add(nb); const nr = box(8.4, .1, 3.4, 0x7a3020, s * 8.3, 3.9, -5.6); nr.rotation.x = -.45; scene.add(nr);
    const nw = K.mesh(new T.PlaneGeometry(1.1, .9), new T.MeshBasicMaterial({ color: s < 0 ? 0x8a9ab8 : 0xffd890, toneMapped: false }), s * 8.3 + 1.5, 1.6, -4.38); scene.add(nw); }
  for (let i = 0; i < 6; i++) { const fh = box(5, 3.5, 3, 0x2a2e38, -12 + i * 5.2, 1.75, 12.5, { roughness: .9 }); scene.add(fh); const fw = K.mesh(new T.PlaneGeometry(.8, .6), new T.MeshBasicMaterial({ color: i % 2 ? 0xffd090 : 0x6a7a9a, toneMapped: false }), -12 + i * 5.2 + (i % 3 - 1), 1.9, 10.98); fw.rotation.y = PI; scene.add(fw); }
  // puddles on the road and in front of the gate
  [[-.5, 1.3, .9, .5], [1.8, 2.4, 1.3, .6], [-2.0, 3.6, 1.6, .7], [3.2, 1.2, .7, .4], [-.3, 4.6, 1.2, .5], [.6, .9, .5, .35]].forEach(([x, z, a, b], i) => puddle(scene, x, z, a, b, i * .7));
  { const f1 = new T.SpotLight(0xffd0a0, 30, 9, .7, .8, 1.5); f1.position.set(-.4, 2.9, -1.3); f1.target.position.set(-.4, 1.2, 1.1); scene.add(f1, f1.target);
    const f2 = new T.SpotLight(0x9ab4ff, 26, 12, .6, .8, 1.5); f2.position.set(1.8, 3.4, 4.6); f2.target.position.set(-.6, 1.4, -.8); scene.add(f2, f2.target); }
  scene.rain = rainSys(scene, 0, 1.5, 11, 10, 6, 3200, .3);
  rainTex(scene); return scene; }
/** recipe textures on the rain set: plaster walls, the tiled roof, the fence wall, wood shoe rack */
function rainTex(scene) { scene.traverse(o => { if (o.isMesh && o.geometry.parameters && o.geometry.type === 'BoxGeometry') { const p = o.geometry.parameters; if (Math.min(p.width, p.height, p.depth) < .035 && Math.max(p.width, p.height, p.depth) < 2.5) o.castShadow = false; } if (o.isMesh && o.geometry.type === 'TorusGeometry') o.castShadow = false; });
  texWalk(scene, (o, c, g, ty) => { if (ty !== 'BoxGeometry') return;
  if (c === 0xe6dccb || c === 0xd8ccb8 || c === 0xcfd8cf || c === 0xe6cfc0) texOn(o, PR.plasterHD('r' + c, '#' + new T.Color(c).getHexString()), Math.max(g.width, g.depth) / 3, g.height / 3, 0xd8d0c8);
  else if (c === 0x8a3a24 || c === 0x7a3020) texOn(o, PR.roofHD('#8a3a24'), g.width / 2, g.depth / 2, 0xb08070);
  else if (c === 0x6a4a32) texOn(o, PR.planksHD(), 1, 1, 0xa88a78);
  else if (c === 0x6a6a6c) texOn(o, PR.stoneHD(), g.width / 2, 1, 0x9a9a9e); }); }
// ---------- the bank ----------
const BANK = 'BANK NUSANTARA';
function bankLogo(w = 2.4, h = .5, dark = false) { return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: canvasTex(960, 200, (c, W, H) => { c.fillStyle = dark ? '#0e2a2e' : 'rgba(0,0,0,0)'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#d8b25a'; c.beginPath(); c.arc(90, 100, 62, 0, 7); c.fill(); c.fillStyle = dark ? '#0e2a2e' : '#0f3a40'; c.beginPath(); c.moveTo(90, 50); c.lineTo(130, 120); c.lineTo(50, 120); c.closePath(); c.fill();
  c.fillStyle = dark ? '#f4ecd8' : '#0f3a40'; c.font = '700 92px "Liberation Sans", sans-serif'; c.textBaseline = 'middle'; c.fillText(BANK, 180, 104); }), transparent: !dark, toneMapped: false })); }
function queueDisplay(num = '1001', ctr = '3') { return new T.Mesh(new T.PlaneGeometry(.9, .32), new T.MeshBasicMaterial({ map: canvasTex(360, 128, (c, w, h) => { c.fillStyle = '#060606'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff3a2a'; c.font = '700 70px "Liberation Mono", monospace'; c.textBaseline = 'middle'; c.fillText(num, 18, 66); c.fillStyle = '#ffb02a'; c.font = '700 40px "Liberation Sans", sans-serif'; c.fillText('→ ' + ctr, 232, 66); }), toneMapped: false })); }
function monitorTex(mode = 'tx') { return canvasTex(640, 400, (c, w, h) => { c.fillStyle = '#eef2f4'; c.fillRect(0, 0, w, h); c.fillStyle = '#0f3a40'; c.fillRect(0, 0, w, 54); c.fillStyle = '#fff'; c.font = '700 26px "Liberation Sans", sans-serif'; c.fillText(BANK + '  ·  REKOD TRANSAKSI', 18, 36);
  c.fillStyle = '#1a1a1a'; c.font = '20px "Liberation Sans", sans-serif'; c.fillText('Akaun: IZZ BINA SDN BHD  ·  5140 2210 7781', 18, 92);
  c.fillStyle = '#ffe2e0'; c.fillRect(12, 116, w - 24, 92); c.fillStyle = '#c81e1e'; c.font = '700 30px "Liberation Sans", sans-serif'; c.fillText('PINDAHAN KELUAR   - RM 2,000,000.00', 24, 154); c.fillStyle = '#1a1a1a'; c.font = '22px "Liberation Sans", sans-serif'; c.fillText('Penerima: ARIF HOLDINGS SDN BHD', 24, 190);
  c.font = '20px "Liberation Sans", sans-serif'; c.fillStyle = '#3a3a3a'; c.fillText('Kebenaran: SURAT KUASA WAKIL (P.O.A.)  ·  Pemegang: IZZAH', 18, 244); c.fillText('Status: SAH  ·  Diproses 21:47', 18, 276);
  if (mode === 'void') { c.fillStyle = '#1a8a3a'; c.font = '700 28px "Liberation Sans", sans-serif'; c.fillText('SURAT KUASA: DIBATALKAN', 18, 340); } }); }
function bankIn() {
  const scene = new T.Scene(); scene.background = new T.Color(0xe8e6e0); scene.add(new T.HemisphereLight(0xfaf6ee, 0x8a8478, 1.1)); scene.add(new T.AmbientLight(0xffffff, .25));
  const sun = new T.DirectionalLight(0xffe2b0, 2.2); sun.position.set(5, 5, 4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); scene.add(sun);
  const fl = new T.Mesh(new T.PlaneGeometry(14, 12), new T.MeshStandardMaterial({ map: texRep(tileTex('#d8d4cc', '#c4beb4'), 10, 8), roughness: .18, metalness: .05 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  scene.add(box(14, 3.4, .2, 0xeae6de, 0, 1.7, -3.6, { roughness: .9 })); scene.add(box(.2, 3.4, 12, 0xeae6de, -6, 1.7, 0, { roughness: .9 })); scene.add(box(14, .1, 12, 0xf4f2ee, 0, 3.4, 0));
  // the accent wall with the logo behind the counter
  scene.add(box(6, 1.6, .06, 0x0f3a40, 0, 2.5, -3.48, { roughness: .6 })); const lg = bankLogo(4.2, .88, true); lg.position.set(0, 2.5, -3.44); scene.add(lg);
  // ceiling panel lights
  for (let x = -4; x <= 4; x += 2) for (let z = -2.5; z <= 3.5; z += 2) { const p = K.mesh(new T.PlaneGeometry(1.1, .55), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), x, 3.34, z); p.rotation.x = PI / 2; scene.add(p); }
  const cl = new T.PointLight(0xfff4e4, 10, 10, 1.4); cl.position.set(0, 3.0, 0); scene.add(cl);
  // the counter: laminate front, granite top, glass partitions, monitors, the counter numbers
  scene.add(box(8, 1.05, .7, 0x8a6a4a, 0, .525, -1.6, { roughness: .45 })); scene.add(box(8.1, .05, .78, 0x2a2a2c, 0, 1.075, -1.6, { roughness: .2, metalness: .2 }));
  for (let i = -2; i <= 2; i++) { const g = new T.Mesh(new T.PlaneGeometry(1.4, .9), new T.MeshStandardMaterial({ color: 0xcfe0e8, transparent: true, opacity: .12, roughness: .03, metalness: .6 })); g.position.set(i * 1.6, 1.55, -1.5); scene.add(g);
    scene.add(box(.03, .9, .1, 0xc8c8cc, i * 1.6 + .8, 1.55, -1.5, { metalness: .8, roughness: .3 }));
    const nm = K.mesh(new T.PlaneGeometry(.22, .16), new T.MeshBasicMaterial({ map: canvasTex(110, 80, (c, w, h) => { c.fillStyle = '#0f3a40'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 54px "Liberation Sans", sans-serif'; c.textAlign = 'center'; c.fillText(String(i + 3), w / 2, 60); }), toneMapped: false }), i * 1.6 - .55, 2.08, -1.48); scene.add(nm);
    const mon = new T.Group(); mon.position.set(i * 1.6 + .3, 1.32, -1.85); mon.rotation.y = PI + .35; scene.add(mon); mon.add(box(.5, .32, .03, 0x141416, 0, 0, 0)); mon.add(box(.04, .2, .04, 0x2a2a2c, 0, -.2, .05));
    const scr = new T.Mesh(new T.PlaneGeometry(.47, .29), new T.MeshBasicMaterial({ map: monitorTex(), toneMapped: false })); scr.position.z = -.017; scr.rotation.y = PI; mon.add(scr); if (i === 0) { scene.mon = mon; scene.scr = scr; } }
  scene.add(box(8, .02, .01, 0xd8b25a, 0, 1.1, -1.24, { metalness: .9, roughness: .2 }));
  // the queue display, the ticket kiosk, the waiting chairs, brochures, plants, the ATM lobby glass
  const qd = queueDisplay(); qd.position.set(-2.6, 2.55, -3.45); scene.add(qd); scene.add(box(.45, 1.3, .35, 0xf2f2f0, -4.6, .65, 1.6, { roughness: .4 })); scene.add(box(.3, .22, .02, 0x0f3a40, -4.6, 1.15, 1.79));
  for (let r2 = 0; r2 < 2; r2++) for (let i = 0; i < 5; i++) { const x = -1.8 + i * .6, z = 1.6 + r2 * 1.1; scene.add(box(.5, .06, .45, 0x3a4a5a, x, .46, z, { roughness: .5 })); scene.add(box(.5, .45, .05, 0x3a4a5a, x, .7, z + .22, { roughness: .5 })); scene.add(box(.03, .44, .03, 0xb0b0b4, x, .22, z, { metalness: .8 })); }
  scene.add(box(.5, 1.5, .3, 0xd8d4cc, 4.6, .75, -3.2)); for (let i = 0; i < 6; i++) scene.add(box(.18, .26, .02, [0x0f3a40, 0xd8b25a, 0xc83a3a][i % 3], 4.45 + (i % 2) * .22, .5 + Math.floor(i / 2) * .4, -3.04));
  plant(-5.4, 0, -3.0, 2.2); plant(5.4, 0, 2.4, 2.0);
  scene.add(box(.06, 3.4, 4, 0x9ab0b8, 6, 1.7, 1.0, { roughness: .05, metalness: .5 }));
  bankTex(scene); return scene; }
function bankTex(scene) { texWalk(scene, (o, c, g, ty) => { if (ty !== 'BoxGeometry') return;
  if (c === 0x8a6a4a) texOn(o, PR.beamHD(), g.width / 2, 1, 0xd0b8a0); else if (c === 0xeae6de) texOn(o, PR.plasterHD('bk', '#ece8e0'), Math.max(g.width, g.depth) / 4, 1, 0xf6f2ea); }); }
/** the branch from the pavement at opening time: the shutter half up, the sign, the hours plaque; low morning sun */
function bankOut() {
  const scene = new T.Scene(); scene.background = new T.Color(0xa8c0d8); scene.fog = new T.Fog(0xc8d4dc, 14, 40); scene.add(new T.HemisphereLight(0xcfe0f0, 0x6a5a48, .9));
  const sun = new T.DirectionalLight(0xffcf90, 3.2); sun.position.set(-7, 3.2, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); scene.add(sun);
  const pave = new T.Mesh(new T.PlaneGeometry(30, 14), new T.MeshStandardMaterial({ map: texRep(PR.cobbleHD(), 10, 5), color: 0xb8b0a4, roughness: .8 })); pave.rotation.x = -PI / 2; pave.receiveShadow = true; scene.add(pave);
  scene.add(box(30, 5, .3, 0xeae6de, 0, 2.5, -2.2, { roughness: .9 })); scene.add(box(8, 1.0, .1, 0x0f3a40, 0, 3.7, -2.0)); const lg = bankLogo(6.2, 1.25, true); lg.position.set(0, 3.7, -1.94); scene.add(lg);
  const glass = new T.Mesh(new T.PlaneGeometry(6, 2.8), new T.MeshStandardMaterial({ color: 0x2a3a44, roughness: .04, metalness: .7 })); glass.position.set(0, 1.4, -2.03); scene.add(glass);
  const sh = new T.Mesh(new T.PlaneGeometry(6, 1.5), new T.MeshStandardMaterial({ map: canvasTex(64, 256, (c, w, h) => { for (let y = 0; y < h; y += 8) { c.fillStyle = y % 16 ? '#9a9ca0' : '#b8babe'; c.fillRect(0, y, w, 8); } }), roughness: .5, metalness: .6 })); sh.material.map.wrapS = sh.material.map.wrapT = T.RepeatWrapping; sh.material.map.repeat.set(8, 4); sh.position.set(0, 2.05, -2.0); scene.add(sh); scene.shutter = sh;
  const pl = K.mesh(new T.PlaneGeometry(.5, .36), new T.MeshStandardMaterial({ map: canvasTex(250, 180, (c, w, h) => { c.fillStyle = '#f4f0e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#0f3a40'; c.font = '700 26px "Liberation Sans", sans-serif'; c.fillText('WAKTU OPERASI', 18, 40); c.font = '22px "Liberation Sans", sans-serif'; c.fillText('Isnin–Jumaat', 18, 82); c.fillText('9.30 pagi – 4.30 ptg', 18, 116); }), roughness: .5 }), 3.4, 1.5, -2.03); scene.add(pl);
  scene.add(box(1.2, 2.4, .2, 0xd8d4cc, -4.6, 1.2, -2.0)); scene.add(box(.9, .6, .02, 0x1a1a1c, -4.6, 1.5, -1.89)); const atmS = K.mesh(new T.PlaneGeometry(.8, .5), new T.MeshBasicMaterial({ color: 0x2a6aa8, toneMapped: false }), -4.6, 1.5, -1.87); scene.add(atmS);
  plant(-3.2, 0, -1.6, 2.0); plant(3.2, 0, -1.6, 2.0); scene.add(box(30, .15, .4, 0x9a9a9a, 0, .075, 3.5));
  for (let i = 0; i < 3; i++) { const b = box(6, 5.5, 3, [0xe6cfc0, 0xcfd8cf, 0xd8d0e4][i], -10 + i * 10, 2.75, 12, { roughness: .9 }); scene.add(b); }
  return scene; }
// ---------- Mak's house, late afternoon ----------
function tudungSaji(col = 0xc83a3a) { const g = new T.Group(); const m = K.mesh(new T.SphereGeometry(.3, 24, 12, 0, PI * 2, 0, PI / 2), new T.MeshStandardMaterial({ map: canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#c83a3a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { c.fillStyle = ['#f2c83a', '#2a8a4a', '#2a5ac8', '#f4f0e6'][i % 4]; c.fillRect(0, i * 11, w, 4); } }), roughness: .8, side: T.DoubleSide })); m.scale.y = .7; g.add(m); g.add(K.mesh(new T.SphereGeometry(.03, 10, 8), K.mat(0xf2c83a), 0, .22, 0)); return g; }
function dish(col, r = .1, food = 0xc84a2a, h = .035) { const g = new T.Group(); g.add(K.mesh(new T.CylinderGeometry(r, r * .8, .03, 32), K.mat(0xf6f2ea, { roughness: .3 }), 0, .015, 0)); const f = K.mesh(new T.SphereGeometry(r * .78, 20, 10, 0, PI * 2, 0, PI / 2), K.mat(food, { roughness: .6 }), 0, .03, 0); f.scale.y = h / (r * .78) * 1.4; g.add(f); return g; }
function almariHiasan(scene, x, z, ry) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); g.add(box(1.6, 1.9, .45, 0x5a3a22, 0, .95, 0, { roughness: .45 }));
  const gl = new T.Mesh(new T.PlaneGeometry(1.4, 1.1), new T.MeshStandardMaterial({ color: 0xcfe0e8, transparent: true, opacity: .18, roughness: .03, metalness: .6 })); gl.position.set(0, 1.25, .231); g.add(gl);
  for (const y of [.85, 1.25, 1.62]) { g.add(box(1.4, .02, .4, 0xd8d4cc, 0, y, 0)); const r = rng(y * 10); for (let i = 0; i < 6; i++) { const pl = K.mesh(new T.CylinderGeometry(.08, .08, .012, 24), K.mat(pick(r, [0xf6f2ea, 0xe8d8b0, 0xd8e8f0]), { roughness: .2 }), -.55 + i * .22, y + .1, -.1); pl.rotation.x = PI / 2 - .2; g.add(pl);
    if (i % 2) g.add(K.mesh(new T.CylinderGeometry(.03, .025, .1, 12), K.mat(0xd8e8f0, { roughness: .05, metalness: .3, transparent: true, opacity: .6 }), -.45 + i * .22, y + .06, .08)); } }
  return g; }
function makHouse() {
  const scene = new T.Scene(); scene.background = new T.Color(0xd8c8a8); scene.add(new T.HemisphereLight(0xfff0dc, 0x6a5040, 1.15)); scene.add(new T.AmbientLight(0xfff0e0, .3)); { const fl = new T.DirectionalLight(0xffe4c8, 1.3); fl.position.set(-1, 2.2, 5); scene.add(fl); }
  const sun = new T.DirectionalLight(0xffb870, 3.4); sun.position.set(6, 2.6, 2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); scene.add(sun);
  const fl = new T.Mesh(new T.PlaneGeometry(10, 9), new T.MeshStandardMaterial({ map: texRep(tileTex('#e2d8c6', '#c8bca8'), 8, 7), roughness: .25, metalness: .05 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  const WC = 0xc8dcc4; scene.add(box(10, 3, .12, WC, 0, 1.5, -3.2, { roughness: .9 })); scene.add(box(.12, 3, 9, WC, -4.2, 1.5, 0, { roughness: .9 })); scene.add(box(10, .1, 9, 0xf4f0e6, 0, 3.0, 0));
  scene.add(box(10, .12, .02, 0x8a6a4a, 0, .06, -3.13));
  // window on the right wall with lace curtains, the low sun pouring in
  const wx = 4.2;
  for (const z of [-2.2, 2.2]) scene.add(box(.12, 3, 3.6, WC, wx, 1.5, z * 1.3, { roughness: .9 }));
  scene.add(box(.12, .9, 2.4, WC, wx, .45, 0, { roughness: .9 })); scene.add(box(.12, .5, 2.4, WC, wx, 2.75, 0, { roughness: .9 }));
  curtains(scene, wx - .1, 0, -.9, .7, 2.6, -PI / 2, 0xf6f0e2); curtains(scene, wx - .1, 0, .9, .7, 2.6, -PI / 2, 0xf6f0e2);
  const shaft = K.mesh(new T.PlaneGeometry(4, 1.6), new T.MeshBasicMaterial({ map: softTex('255,200,130'), transparent: true, opacity: .16, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }), 2.4, 1.6, 0); shaft.rotation.set(0, PI / 2, -.5); scene.add(shaft);
  // dining table (glass top on wood), six chairs, the lauk, the jug of sirap, the tudung saji, the rice pot
  const tb = new T.Group(); tb.position.set(0, 0, -.6); scene.add(tb); scene.table = tb;
  tb.add(box(1.8, .04, 1.0, 0x6a4a32, 0, .74, 0, { roughness: .4 })); const tg = new T.Mesh(new T.BoxGeometry(1.9, .015, 1.1), new T.MeshStandardMaterial({ color: 0xbfd8d0, transparent: true, opacity: .35, roughness: .02, metalness: .4 })); tg.position.y = .77; tb.add(tg);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) tb.add(box(.06, .72, .06, 0x6a4a32, sx * .82, .36, sz * .42));
  const CH = [[-.66, -.85, 0], [.0, -.85, 0], [.66, -.85, 0], [-.55, .85, PI], [.55, .85, PI], [-1.2, 0, PI / 2]];
  CH.forEach(([x, z, ry]) => { const c = new T.Group(); c.position.set(x, 0, z - .6); c.rotation.y = ry; scene.add(c); c.add(box(.44, .05, .44, 0x6a4a32, 0, .45, 0)); c.add(box(.44, .55, .05, 0x6a4a32, 0, .72, -.2)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) c.add(box(.04, .45, .04, 0x6a4a32, sx * .19, .225, sz * .19)); c.add(box(.4, .03, .4, 0xb8742a, 0, .485, 0)); });
  scene.seats = CH.map(([x, z, ry]) => [x, z - .6, ry]);
  const F = [[-.3, .22, 0xb8321a], [.05, .12, 0x4a8a2a], [.45, -.12, 0xd89a3a], [-.1, -.28, 0x8a3a1a], [.6, .2, 0xc8a050]]; F.forEach(([x, z, col], i) => { const d = dish(0, i === 4 ? .07 : .11, col); d.position.set(x, .78, z); tb.add(d); });
  const rice = K.mesh(new T.CylinderGeometry(.16, .14, .16, 28), K.mat(0xc8ccd2, { metalness: .8, roughness: .25 }), -.75, .86, .2); tb.add(rice); tb.add(K.mesh(new T.SphereGeometry(.15, 20, 10, 0, PI * 2, 0, PI / 2), K.mat(0xf8f6f0, { roughness: .9 }), -.75, .93, .2));
  const jug = K.mesh(new T.CylinderGeometry(.07, .08, .24, 24), new T.MeshStandardMaterial({ color: 0xe83a5a, transparent: true, opacity: .75, roughness: .05 }), .78, .9, -.25); tb.add(jug);
  for (let i = 0; i < 4; i++) tb.add(K.mesh(new T.CylinderGeometry(.035, .03, .1, 16), new T.MeshStandardMaterial({ color: 0xf0607a, transparent: true, opacity: .7, roughness: .05 }), -.5 + i * .35, .83, i % 2 ? .32 : -.32));
  const ts = tudungSaji(); ts.position.set(.3, .78, .3); ts.scale.setScalar(.6); tb.add(ts);
  // Arif's plate in front of his seat (seat 1, back to the wall): rice and ayam masak merah, a spoon and fork
  const ap = dish(0, .13, 0xf8f6f0, .02); ap.position.set(0, .78, -.3); tb.add(ap); tb.add(K.mesh(new T.SphereGeometry(.05, 12, 8), K.mat(0xb8321a), .04, .81, -.28)); scene.plate = ap;
  // the room: almari hiasan, sofa set with lace doilies, the khat, family photo, the clock, the fan, a plastic flower vase, a rug, the TV
  almariHiasan(scene, -2.6, -2.9, 0);
  const sf = new T.Group(); sf.position.set(-2.6, 0, 1.6); sf.rotation.y = PI / 2; scene.add(sf); sf.add(box(1.9, .42, .8, 0x6a3a22, 0, .21, 0)); sf.add(box(1.9, .5, .15, 0x6a3a22, 0, .62, -.33)); sf.add(box(1.8, .1, .66, 0xb08a3a, 0, .47, .03)); for (let i = 0; i < 3; i++) sf.add(K.mesh(new T.PlaneGeometry(.35, .25), new T.MeshStandardMaterial({ color: 0xf8f4ec, roughness: .9, side: T.DoubleSide }), -.6 + i * .6, .78, -.25));
  const kf = khatFrame(); kf.position.set(.4, 2.25, -3.13); kf.scale.setScalar(.8); scene.add(kf);
  const ph = new T.Group(); ph.position.set(-4.13, 1.7, -1.4); ph.rotation.y = PI / 2; scene.add(ph); ph.add(box(.5, .62, .04, 0xc8a050, 0, 0, 0, { metalness: .7, roughness: .4 })); const pim = new T.Mesh(new T.PlaneGeometry(.42, .54), new T.MeshStandardMaterial({ map: charPhoto('arifWife'), roughness: .5 })); pim.position.z = .021; ph.add(pim);
  const clk = wallClock(5, 40); clk.position.set(2.2, 2.3, -3.13); scene.add(clk); scene.add(ceilingFan(0, 2.95, -.4)); const cal = wallCalendar(3.2, 1.6, -3.13, 0, '2026', 'DISEMBER'); scene.add(cal);
  { const v = new T.Group(); v.position.set(-2.6, 1.9, -2.85); scene.add(v); v.add(K.mesh(new T.CylinderGeometry(.06, .08, .22, 16), K.mat(0xd8e8f0, { roughness: .1 }))); const r = rng(3); for (let i = 0; i < 9; i++) v.add(K.mesh(new T.SphereGeometry(.045, 10, 8), K.mat(pick(r, [0xe83a5a, 0xf2c83a, 0xf6f2ea, 0xd85aa8]), { roughness: .6 }), (r() - .5) * .25, .2 + r() * .18, (r() - .5) * .2)); }
  const rug = new T.Mesh(new T.PlaneGeometry(2.2, 1.6), new T.MeshStandardMaterial({ map: canvasTex(256, 180, (c, w, h) => { c.fillStyle = '#8a2a2a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8c060'; c.lineWidth = 6; c.strokeRect(14, 14, w - 28, h - 28); c.strokeRect(34, 34, w - 68, h - 68); c.fillStyle = '#e8c060'; c.beginPath(); c.arc(w / 2, h / 2, 26, 0, 7); c.fill(); }), roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(-2.4, .005, 1.6); scene.add(rug);
  scene.add(box(1.6, .45, .4, 0x6a3a22, -4.0, .225, 2.2)); const tv = new T.Mesh(new T.BoxGeometry(1.1, .65, .05), K.mat(0x0a0a0a, { roughness: .2 })); tv.position.set(-4.0, .9, 2.2); tv.rotation.y = PI / 2; scene.add(tv);
  makTex(scene); return scene; }
function makTex(scene) { texWalk(scene, (o, c, g, ty) => { if (ty !== 'BoxGeometry') return;
  if (c === 0x6a4a32 || c === 0x6a3a22 || c === 0x5a3a22) texOn(o, PR.beamHD(), Math.max(g.width, .2) / 1.5, Math.max(g.height, g.depth), 0xb89a80);
  else if (c === 0xc8dcc4) texOn(o, PR.plasterHD('mk', '#cfe0c8'), Math.max(g.width, g.depth) / 3, g.height / 3, 0xf0f4ea); }); }
// ---------- paper and screens ----------
function fakeLetter() { const t = canvasTex(420, 594, (c, w, h) => { c.fillStyle = '#f8f6f0'; c.fillRect(0, 0, w, h); c.fillStyle = '#0f3a40'; c.fillRect(0, 0, w, 64); c.fillStyle = '#d8b25a'; c.beginPath(); c.arc(40, 32, 20, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '700 26px "Liberation Sans", sans-serif'; c.fillText('BANK SEJAHTERA', 70, 42);
  c.fillStyle = '#1a1a1a'; c.font = '700 24px "Liberation Serif", serif'; c.textAlign = 'center'; c.fillText('NOTIS TUNTUTAN HUTANG', w / 2, 120); c.textAlign = 'left'; c.font = '17px "Liberation Serif", serif'; c.fillText('Kepada: Encik Izzuddin', 30, 168); c.fillText('Jumlah tertunggak:', 30, 200); c.font = '700 26px "Liberation Serif", serif'; c.fillStyle = '#b01e1e'; c.fillText('RM 850,000.00', 30, 236);
  c.fillStyle = '#5a5a5a'; for (let i = 0; i < 11; i++) c.fillRect(30, 270 + i * 22, i % 4 === 3 ? 230 : 350, 5); c.strokeStyle = '#b01e1e'; c.lineWidth = 4; c.save(); c.translate(300, 520); c.rotate(-.25); c.strokeRect(-80, -26, 160, 52); c.fillStyle = '#b01e1e'; c.font = '700 22px "Liberation Sans", sans-serif'; c.textAlign = 'center'; c.fillText('SEGERA', 0, 8); c.restore(); });
  const g = new T.Group(); const p = new T.Mesh(new T.PlaneGeometry(.21, .297), new T.MeshStandardMaterial({ map: t, roughness: .85, side: T.DoubleSide })); g.add(p); return g; }
function shareTex() { return canvasTex(360, 720, (c, w, h) => { c.fillStyle = '#0a0a0c'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4f2ec'; c.save(); c.translate(w / 2, h / 2); c.rotate(-.03); c.fillRect(-150, -230, 300, 440);
  c.fillStyle = '#1a1a1a'; c.textAlign = 'center'; c.font = '700 17px "Liberation Serif", serif'; c.fillText('SURAT PINDAH MILIK SAHAM', 0, -190); c.font = '12px "Liberation Serif", serif'; c.fillText('IZZ BINA SDN BHD', 0, -168);
  c.textAlign = 'left'; c.fillStyle = '#5a5a5a'; for (let i = 0; i < 6; i++) c.fillRect(-125, -140 + i * 16, i % 3 === 2 ? 160 : 250, 4);
  c.fillStyle = '#b01e1e'; c.font = '700 54px "Liberation Sans", sans-serif'; c.textAlign = 'center'; c.fillText('51%', 0, 20); c.fillStyle = '#1a1a1a'; c.font = '14px "Liberation Serif", serif'; c.fillText('saham dipindahkan kepada: ARIF', 0, 48);
  c.fillStyle = '#5a5a5a'; for (let i = 0; i < 4; i++) c.fillRect(-125, 72 + i * 16, 250, 4); c.strokeStyle = '#1a2a8a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-100, 180); c.bezierCurveTo(-80, 150, -60, 200, -40, 165); c.bezierCurveTo(-20, 140, 0, 190, 20, 170); c.stroke();
  c.fillStyle = '#1a1a1a'; c.font = '12px "Liberation Serif", serif'; c.textAlign = 'left'; c.fillText('Tandatangan: IZZAH (wakil)', -110, 200); c.restore();
  c.fillStyle = 'rgba(255,255,255,.9)'; c.font = '20px "Liberation Sans", sans-serif'; c.textAlign = 'left'; c.fillText('‹  Galeri', 16, 38); }); }
function izzahMsgTex(u = 1) { return canvasTex(360, 720, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1a1f24'); g.addColorStop(1, '#0d1114'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#202c33'; c.fillRect(0, 0, w, 84); c.fillStyle = '#d8b0a0'; c.beginPath(); c.arc(48, 46, 22, 0, 7); c.fill(); c.fillStyle = '#e9edef'; c.font = '700 22px "Liberation Sans", sans-serif'; c.fillText('Izzah ❤', 82, 44); c.fillStyle = '#8696a0'; c.font = '15px "Liberation Sans", sans-serif'; c.fillText('dalam talian', 82, 66);
  c.fillStyle = '#8696a0'; c.font = '14px "Liberation Sans", sans-serif'; c.textAlign = 'center'; c.fillText('12:04 PG', w / 2, 120); c.textAlign = 'left';
  const L = ['Abang…', 'maafkan Izzah 😢', 'Esok… Mak suruh Izzah', 'sign satu lagi.']; const n = Math.max(1, Math.round(u * 3));
  const B = [[L[0]], [L[1]], [L[2], L[3]]].slice(0, n); let y = 150; c.font = '20px "Liberation Sans", sans-serif';
  for (const lines of B) { const bw = Math.max(...lines.map(s => c.measureText(s).width)) + 30, bh = 18 + lines.length * 26; c.fillStyle = '#202c33'; c.beginPath(); c.roundRect(16, y, bw, bh, 12); c.fill(); c.fillStyle = '#e9edef'; lines.forEach((s, i) => c.fillText(s, 30, y + 32 + i * 26)); y += bh + 12; }
  c.fillStyle = '#202c33'; c.beginPath(); c.roundRect(12, h - 66, w - 24, 50, 25); c.fill(); c.fillStyle = '#8696a0'; c.font = '18px "Liberation Sans", sans-serif'; c.fillText('Taip mesej', 34, h - 35); }); }
/** a wet-look pass for a character in the rain: darker, glossier clothes */
function wetLook(p, k = 1) { p.traverse(o => { if (o.isMesh && o.material && o.material.color && !o.userData.wet) { o.material = o.material.clone(); o.material.color.multiplyScalar(1 - .25 * k); if ('roughness' in o.material) o.material.roughness = Math.max(.15, o.material.roughness * (1 - .55 * k)); o.userData.wet = 1; } }); }

/** Arif's black umbrella: canopy (8 ribs), shaft, crook handle; the group origin is the hand grip */
function umbrella() { const g = new T.Group();   // a wet black-navy canopy (clearcoat sheen so it reads solid against the night), ribs inside and out, a ferrule on top
  const c = K.mesh(new T.ConeGeometry(.62, .26, 8, 1, true), new T.MeshPhysicalMaterial({ color: 0x252f44, roughness: .3, metalness: .05, clearcoat: 1, clearcoatRoughness: .06, side: T.FrontSide }), 0, .92, 0); g.add(c);
  g.add(K.mesh(new T.ConeGeometry(.615, .255, 8, 1, true), new T.MeshStandardMaterial({ color: 0x46526e, roughness: .6, side: T.BackSide }), 0, .915, 0));
  const ap = V3(0, 1.05, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, rim = V3(Math.cos(a) * .62, .79, Math.sin(a) * .62);
    for (const [y0, rr, col] of [[.004, .0055, 0x5a606a], [-.012, .005, 0x8a8f98]]) { const p0 = ap.clone().add(V3(0, y0, 0)), p1 = rim.clone().add(V3(0, y0, 0)), L = p0.distanceTo(p1);
      const r = K.mesh(new T.CylinderGeometry(rr, rr, L, 5), K.mat(col, { metalness: .7, roughness: .35 }), 0, 0, 0); r.position.copy(p0).lerp(p1, .5); r.quaternion.setFromUnitVectors(V3(0, 1, 0), p1.clone().sub(p0).normalize()); g.add(r); }
    const st = K.mesh(new T.CylinderGeometry(.004, .004, .34, 5), K.mat(0x8a8f98, { metalness: .7, roughness: .35 }), 0, 0, 0), q0 = V3(0, .62, 0), q1 = rim.clone().multiplyScalar(.55).setY(.86);
    st.position.copy(q0).lerp(q1, .5); st.scale.y = q0.distanceTo(q1) / .34; st.quaternion.setFromUnitVectors(V3(0, 1, 0), q1.clone().sub(q0).normalize()); g.add(st); }
  g.add(cyl(.012, .006, .07, 0x9a9a9e, 0, 1.08, 0, 8));
  g.add(cyl(.008, .008, .95, 0x2a2a2c, 0, .5, 0, 8)); const h = K.mesh(new T.TorusGeometry(.04, .009, 6, 12, PI), K.mat(0x3a2418, { roughness: .5 }), .04, 0, 0); h.rotation.z = PI; g.add(h);
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; g.add(K.mesh(new T.SphereGeometry(.012, 6, 4), K.mat(0x9a9a9e, { metalness: .8 }), Math.cos(a) * .62, .79, Math.sin(a) * .62)); } return g; }
/** a water splash: droplets thrown up and out from a point, then falling; pure function of the time since the hit */
function splashSys(scene, n = 260) { const m = new T.InstancedMesh(new T.SphereGeometry(.018, 6, 4), new T.MeshBasicMaterial({ color: 0xb8c8e0, transparent: true, opacity: .7, depthWrite: false, fog: false }), n); m.frustumCulled = false; scene.add(m);
  const r = rng(31), V = []; for (let i = 0; i < n; i++) V.push([(r() - .2) * 3.2, 2 + r() * 3.2, (r() - .5) * 1.6 - 1.2 * r(), .6 + r() * 1.4]);
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), P0 = new T.Vector3(), S = new T.Vector3();
  return { mesh: m, update(T0, t0, at, dir = 1) { const t = T0 - t0; for (let i = 0; i < n; i++) { const [vx, vy, vz, s] = V[i]; if (t < 0 || t > 1.6) { S.set(0, 0, 0); } else { P0.set(at.x + vx * dir * t, Math.max(.01, at.y + vy * t - 4.9 * t * t), at.z + vz * t); S.set(s, s * (1 + 2 * Math.max(0, 1 - t * 2)), s); }
    M4.compose(P0, Q, S); m.setMatrixAt(i, M4); } m.instanceMatrix.needsUpdate = true; m.material.opacity = .75 * (1 - clamp((t - 1.0) / .6)); } };
}

/** the BMW's headlamps (+x is the car's front): two spot beams and two glows, off until car.lightsOn(k) */
function carLights(car, scene) { const L = [], G = []; for (const z of [-.66, .66]) { const l = new T.SpotLight(0xeaf4ff, 0, 18, .45, .5, 1.2); l.position.set(2.4, .8, z); const tg = new T.Object3D(); tg.position.set(9, 0, z * 1.5); car.add(l, tg); l.target = tg; L.push(l);
  const g = glowSprite(.7, '235,244,255', 0); g.position.set(2.46, .8, z); car.add(g); G.push(g); }
  const tl = []; for (const z of [-.7, .7]) { const g = glowSprite(.35, '255,40,30', 0); g.position.set(-2.42, .85, z); car.add(g); tl.push(g); }
  car.lightsOn = k => { L.forEach(l => l.intensity = 60 * k); G.forEach(g => g.material.opacity = .95 * k); tl.forEach(g => g.material.opacity = .8 * k); }; }

// ================= Menantu Yang Dihina — Episod 3: the cold open (rain), the title, that night, the bank =================
// Cinematic rules for this episode: every camera move glides (smootherstep blended with linear, no stops mid-shot), shallow
// focus on the speaker, one subject per shot, cuts in the voice pauses. The grade is done in final.sh (teal shadows, warm skin).
const SOFA_TOP = .55, CHAIR_TOP = .50;
const RN = { D: [-.6, 1.05], M: [-.6, -.72], A: [0.0, 1.5], MD: [-.9, -3.85], IW: [2.0, -4.95], CAR: [-4.6, 2.1] };
const smoo = k => k * k * k * (k * (k * 6 - 15) + 10);
const glideE = k => lerp(k, smoo(k), .6);
/** a gliding camera: position p0 -> p1 and look l0 -> l1 over the shot, focus on f (default the look point) */
function glide(cam, k, p0, p1, l0, l1, f) { const e = glideE(clamp(k)); const Pp = V3(...p0).lerp(V3(...p1), e), L = V3(...l0).lerp(V3(...(l1 || l0)), e); cam6(cam, Pp, L, f ? (f.isVector3 ? f : V3(...f)) : L); }
function setScreen(ph, tex) { const s = ph.children[1]; if (s.material.map !== tex) { s.material.map = tex; s.material.needsUpdate = true; } }
const yawTo2 = (p, x, z) => Math.atan2(x - p[0], z - p[1]);
/** the rain set with the whole cast; everyone hidden until posed */
function rainCast(o = {}) { const scene = rainNight(o), c = { scene }; c.d = din(1); wetLook(c.d, .9); c.m = makMertua(1); c.a = arif(1); c.z = izzah(1); c.umb = umbrella(); c.bag = duffel();
  scene.add(c.d, c.m, c.a, c.z, c.umb, c.bag); scene.car.lightsOn(0); [c.m, c.a, c.z, c.umb].forEach(p => p.visible = false); c.bag.position.set(-.2, .12, 1.55); c.bag.rotation.y = .5; return c; }
/** me outside the gate, soaked: shoulders down, the rain on my face, a small shiver */
function poseDin(c, T0, o = {}) { const d = c.d, p = o.at || RN.D; P.reset(d); at(d, p[0], p[1], o.ry ?? PI); stand(d, T0, { sway: .25 }); P.brows(d, o.brow ?? -.45);
  d.parts.head.rotation.x += o.down ?? .08; d.parts.torso.rotation.x += .05; d.position.x += Math.sin(T0 * 23) * .0015; if (o.look) lookAt(d, o.look, o.lk ?? .8); }
/** Arif dry under his umbrella beside me */
function poseArif(c, T0, o = {}) { const a = c.a, p = o.at || RN.A; a.visible = c.umb.visible = true; P.reset(a); at(a, p[0], p[1], o.ry ?? yawTo2(p, RN.D[0], RN.D[1])); stand(a, T0, { sway: .3, arms: true }); if (o.walk != null) walkBy(a, o.walk, .3, 1); smirk(a, o.smirk ?? .7); P.brows(a, .25);
  const gp = LW(a, .12, 1.12, .22); holdObj(a, 'armL', gp, c.umb); c.umb.rotation.set(0, 0, -.12); c.umb.position.copy(gp); reach(a, 'armR', LW(a, -.18, .95, .12)); if (o.look) lookAt(a, o.look, .8); }
function rainUpd(c, T0, cam) { c.scene.rain.update(T0, { cam }); if (cam) { if (!c.fill) { c.fill = new T.PointLight(0xd8e0ff, 1.6, 3.5, 2); c.scene.add(c.fill); } c.fill.position.copy(cam.position).add(V3(0, .35, 0)); } }
/** close shots: never nearer than a head-and-shoulders in 9:16 */
function closeCam3(cam, p, k, o = {}) { const d0 = Math.max((o.d0 ?? 2) * 1.6, 3.0), d1 = Math.max((o.d1 ?? (o.d0 ?? 2) * .88) * 1.6, 2.65); closeCam(cam, p, k, Object.assign({}, o, { d0, d1: Math.min(d1, d0), drop: Math.max(o.drop ?? .14, .26), side: (o.side ?? .25) * 1.5 })); }
const titleHTML = (T0, t0) => `<div style="position:absolute;top:17%;left:0;right:0;opacity:${sm(T0, t0, .6)}"><div style="font-size:.6em;letter-spacing:.34em;color:#f6f0e2">MENANTU</div><div style="font-size:1.45em;letter-spacing:.03em;color:#ffd24a;margin-top:.08em">YANG DIHINA</div><div style="font-size:.5em;letter-spacing:.32em;color:#ff5a4a;margin-top:.5em;opacity:${sm(T0, t0 + 1.4, .4)}">EPISOD 3</div></div>`;

// 0. "Malam tu, hujan lebat." — the hook: a crane down out of the rain past the street lamp onto me outside Mak's gate, the bag at my feet
// 1. "Mak campak beg baju aku, keluar pagar." — Mak at the gate swings my bag out; it arcs over the rain and lands in the puddle by my feet
// 2. "Hah! Rumah ini tak terima menantu penipu." — Mak under the porch light, finger out at me, the rain between us
// 3. "Keluar!" — me, close, soaked; the word hits and I flinch
// 4. "Dan sebelum aku keluar pagar tu… Arif bisik satu benda." — Arif comes up under his umbrella, dry, and leans to my ear
// 5. "Lagi teruk dari dua juta." — my face: a slow push in, the eyes widen
// 6. TITLE — "Menantu Yang Dihina. Episod 3." — the whole street in the rain: the house, the lamp, me small at the gate
// ---------- that night (Ep2's last scene): my living room, the bank's call still in my hand ----------
// 7. "Haihh… Malam tu, telefon dari bank masih di tangan aku." — the sofa, the phone in my hand, the screen still lit
// 8. "Dua juta ringgit lesap… guna surat kuasa yang Izzah serahkan pada Arif." — over my shoulder: the screen, RM2,000,000, then I look up at our wedding photo
// 9. "Aku tak tidur langsung." — the wall clock at 3:12, then down to me still on the sofa in the lamp's last light
// ---------- the bank ----------
function bankOfficer() { return xLady({ seed: 21, drape: 0x1a2a4a, top: 0x0f3a40, lip: 0xb0606a }); }
// 10. "Pagi esoknya, aku orang pertama tunggu depan bank." — the branch at 9:25, the shutter half up, me alone by the door in the low sun
// 11. "Duit tu masuk akaun Arif Holdings, tuan." — the officer behind counter 3, polite, apologetic, her screen turned to me
// 12. "Surat kuasa tu sah. Maaf, kami tak boleh halang." — her monitor, turned: PINDAHAN KELUAR RM2,000,000 · ARIF HOLDINGS · SAH
// 13. "Aku cakap satu ayat." — me at the counter, close, jaw set
// 14. "Batalkan surat kuasa tu. Sekarang." — low across the counter: I lean in, my palm flat on the granite

// ================= Episod 3: Mak's house, late afternoon =================
// The dining table by the window, the sun low and gold through the lace: Izzah, Arif (back to the wall, eating), Mak; me standing.
const MS = { Z: 0, A: 1, M: 2 }, MDIN = [1.25, .35];
function makCast() { const scene = makHouse(), c = { scene }; c.a = arif(1); c.m = makMertua(1); c.z = izzah(1); c.d = din(1); scene.add(c.a, c.m, c.z, c.d);
  c.spoon = new T.Group(); c.spoon.add(box(.012, .004, .13, 0xc8ccd2, 0, 0, 0, { metalness: .9, roughness: .25 })); c.spoon.add(K.mesh(new T.SphereGeometry(.018, 10, 6), K.mat(0xc8ccd2, { metalness: .9, roughness: .25 }), 0, 0, .07)); scene.add(c.spoon);
  c.letter = fakeLetter(); c.letter.visible = false; scene.add(c.letter); return c; }
const seatOf = (c, i) => c.scene.seats[i];
/** everyone at the table; o.eat: Arif eats (a spoonful every ~2.4 s); o.free: people the shot poses itself */
function poseTable(c, T0, o = {}) { const fr = o.free || [];
  [[c.z, MS.Z], [c.a, MS.A], [c.m, MS.M]].forEach(([p, i]) => { if (fr.includes(p)) return; const s = seatOf(c, i); seat6(p, s[0] + (p === c.m ? .05 : p === c.z ? -.05 : 0), s[1], s[2], CHAIR_TOP); sitLife(p, T0); });
  if (!fr.includes(c.z)) { P.brows(c.z, -.35); c.z.parts.head.rotation.x += .2; reach(c.z, 'armL', LW(c.z, .1, .78, .3)); reach(c.z, 'armR', LW(c.z, -.06, .78, .3)); }
  if (!fr.includes(c.m)) { reach(c.m, 'armL', LW(c.m, .08, .82, .28)); reach(c.m, 'armR', LW(c.m, -.12, .8, .3)); P.brows(c.m, .5); }
  if (!fr.includes(c.a)) { const a = c.a; smirk(a, .7); P.brows(a, .2); reach(a, 'armL', LW(a, .1, .8, .36));
    const cyc = o.eat ? (T0 * .42) % 1 : 0, up = o.eat ? Math.sin(PI * clamp(cyc / .5)) : 0, plate = V3(.0, .84, -.86), mouth = FACE(a).add(V3(0, -.12, .12)), hp = plate.clone().lerp(mouth, up);
    holdObj(a, 'armR', hp, c.spoon); c.spoon.rotation.set(-.3 - .8 * up, a.rotation.y, 0); if (o.eat) lookAt(a, plate.clone().lerp(V3(MDIN[0], 1.6, MDIN[1]), .4 + .6 * up), .6); }
  if (!fr.includes(c.d)) { P.reset(c.d); at(c.d, MDIN[0], MDIN[1], yawTo2(MDIN, 0, -1.45)); stand(c.d, T0, { sway: .3 }); P.brows(c.d, -.25); } }
const laughA = (a, T0, t0, t1, amt = 1) => { const u = (T0 > t0 && T0 < t1) ? Math.sin(PI * clamp((T0 - t0) / (t1 - t0))) : 0; if (u > 0) laugh(a, T0, 0, .6 * u * amt); };

// 15. "Petang tu, aku ke rumah Mak." — the dining room in gold light; I come in from the front door, the three of them at the table
// 16. "Arif tengah makan, sambil gelak." — Arif across the lauk: a spoonful of rice and ayam masak merah, and a laugh
// 17. "Dua juta… duit syarikat nasi lemak ke, Din?" — Arif leans back with the spoon, close, grinning up at me
// 18. "Alaaa… aku pinjam je." — he waves the spoon, lazy, like it's nothing
// 19. "Duit kau… duit keluarga jugak, kan Mak?" — he turns to Mak; she's already smiling
// 20. "Mak angguk." — Mak, close: two slow nods
// 21. "Berkira sangat! Arif dah banyak tolong keluarga ni. Kau?" — Mak turns on me, finger out
// 22. "Raya pun bawa nasi lemak bungkus." — Mak sneers; behind her, Arif snorts into his rice
// 23. "Dah la miskin… nak tuduh orang mencuri pula." — over my shoulder: Mak waves me off like a fly
// 24. "Izzah tanya perlahan." — Izzah, close, eyes down at her hands
// 25. "Arif… betul ke Abang Din berhutang?" — she turns to Arif; small voice
// 26. "Arif hulur sekeping surat." — he draws a folded letter from his shirt, opens it, slides it across to her
// 27. "Ini surat bank, Izzah. Tengok nama dia." — the letter in her hands: NOTIS TUNTUTAN HUTANG · Encik Izzuddin · RM850,000 · SEGERA
// 28. "Surat palsu." — me: I know that letter is fake
// 29. "Tapi Mak terus percaya." — Mak snatches the letter out of Izzah's hands
// 30. "Hah! Tengok Izzah, tengok. Laki kau ni penipu!" — Mak on her feet, the letter shaking in one hand, the other pointing at me
// 31. "Aku cakap… surat kuasa tu aku dah batalkan pagi tadi." — me, steady, to Arif
// 32. "Muka Arif berubah. Sekejap je." — Arif's grin drops; the spoon stops halfway
// 33. "Lepas tu… dia senyum." — slowly the grin comes back, wider
// 34. "Lambat, Din. Lambat." — very close, low, he leans in over the table

// ================= Episod 3: that night, in the rain (the cold open returns), and midnight =================
function poseMakDoor(c, T0, o = {}) { const m = c.m; m.visible = true; P.reset(m); at(m, (o.at || RN.MD)[0], (o.at || RN.MD)[1], o.ry ?? 0); stand(m, T0, { arms: true }); P.brows(m, o.brow ?? .8);
  if (!o.arms) { reach(m, 'armL', LW(m, .15, 1.08, .2)); reach(m, 'armR', LW(m, -.15, 1.07, .21)); } if (o.look) lookAt(m, o.look, .8); }
/** the car leaving: x along the road (+x) as a function of time; it hits the puddle by me at HIT */
const HIT = 167.75, carX = T0 => T0 < 165.5 ? RN.CAR[0] : RN.CAR[0] + 4 * Math.pow(T0 - 165.5, 2) * (T0 < HIT ? 1 : 0) + (T0 >= HIT ? 4 * Math.pow(HIT - 165.5, 2) + 18 * (T0 - HIT) : 0);

// 35. "Malam tu, Mak halau aku. Dalam hujan." — wide from across the road: Mak in the doorway, arm out; I walk out through the gate
// 36. "Izzah… masuk bilik. Sekarang." — Mak in the doorway turns her head to Izzah behind her, cold
// 37. "Dan Izzah masuk." — over my shoulder through the gate and the rain: she turns and goes in, head down
// 38. "Dia cuma tengok aku dari tingkap." — her window: the warm room, the lace, her face behind the glass; a slow push in through the rain
// 39. "Kat pagar… Arif bisik." — the cold open again: Arif under his umbrella steps up beside me and leans in
// 40. "Kau nak tahu kenapa lambat?" — Arif, very close, under the umbrella, the rain sheeting off its edge
// 41. "Semalam… Izzah sign satu lagi." — my face as it lands
// 42. "Dia tunjuk gambar." — Arif raises his phone to my face; its light on my wet skin
// 43. "Surat pindah saham. 51 peratus. Syarikat aku." — the screen, filling the frame: a photo of the share transfer, 51%, Izzah's signature
// 44. "Isnin ni… aku duduk kerusi kau." — Arif, close: then two pats on my cheek
// 45. "Arif masuk kereta." — he walks off to the BMW, umbrella over him, not looking back
// 46. "Lalu sebelah aku." — low behind me: the BMW's headlamps snap on, it pulls out
// 47. "Laju. Air lopak terpercik ke seluruh badan aku." — the car flashes past; the puddle goes up in a sheet over me
// 48. "Mak gelak dari pintu. Padan muka! Pengemis!" — Mak in the doorway, head back, laughing; then the word, spat
// 49. "Tengah malam… telefon aku bergetar." — the street empty; me on the fence wall under the lamp, the bag at my feet; the phone lights my face
// 50. "Mesej dari Izzah. Abang… maafkan Izzah." — the screen: her bubbles arrive one by one
// 51. "Esok… Mak suruh Izzah sign satu lagi." — Izzah at her dark window, the phone lighting her wet eyes
// 52. "Satu lagi? Syarikat aku dah hilang… Apa lagi yang tinggal?" — me, close, the rain; then the camera rises away and leaves me small under the lamp. BERSAMBUNG…

// ================= Menantu Yang Dihina — Episod 4: sets, cast and props =================
// ceoRoom(): Din's own company board room (IZZ BINA SDN BHD): the Driver Grab board room re-dressed: the IZZ BINA logo wall,
//   the agenda on the screen (pindahan saham, pelantikan CEO baharu), ARIF's new name plate at the head, a door on the right
//   wall into a corridor (the guards drag me out through it; Mak shouts from it).
// houseDay(): Mak's house from the street the morning after the rain: the gate shut with a chain and padlock, the road still wet.
// makDay(): Mak's dining room in the morning, the lauk cleared: the blue file, the three sheets, the lawyer's briefcase.
// makKitchen(o): the kitchen at the back: Kak Ira at the sink (o.night: midnight, moonlight and her phone only).
// lawyerOffice(): my lawyer's office: law books, the desk, the window.
// Paper and screens: the divorce + harta sepencarian form, the police report, call screens, Kak Ira's message.
const CO = 'IZZ BINA';
/** remove scene children whose position is within e of (x, ?, z) */
function dropAt(scene, x, z, e = .06, y) { scene.children.filter(m => Math.abs(m.position.x - x) < e && Math.abs(m.position.z - z) < e && (y == null || Math.abs(m.position.y - y) < e)).forEach(m => scene.remove(m)); }
function agendaTex() { return canvasTex(1280, 720, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#0e1c34'); gr.addColorStop(1, '#16304e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#d8b060'; g.beginPath(); g.moveTo(90, 150); g.lineTo(150, 80); g.lineTo(210, 150); g.closePath(); g.fill(); g.fillStyle = '#0e1c34'; g.fillRect(132, 112, 36, 38);
  g.fillStyle = '#f2ece0'; g.font = '800 64px Inter, Arial'; g.fillText('IZZ BINA SDN BHD', 240, 138); g.fillStyle = '#d8b060'; g.font = '600 34px Inter, Arial'; g.fillText('MESYUARAT LEMBAGA PENGARAH', 92, 250);
  g.fillStyle = '#c8d4e4'; g.font = '500 40px Inter, Arial'; ['1.  Pengesahan pindahan saham 51%', '2.  Pelantikan Ketua Pegawai Eksekutif baharu', '3.  Hal-hal lain'].forEach((s, i) => g.fillText(s, 110, 350 + i * 82));
  g.fillStyle = 'rgba(216,176,96,.6)'; g.fillRect(92, 280, w - 184, 3); }); }
function namePlate4(txt, sub) { const t = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#121418'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8b060'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#e8c878'; g.textAlign = 'center'; g.font = '800 54px Inter, Arial'; g.fillText(txt, w / 2, 66); g.font = '500 24px Inter, Arial'; g.fillStyle = '#c8ccd2'; g.fillText(sub, w / 2, 104); });
  const g = new T.Group(); const b = K.mesh(new T.BoxGeometry(.34, .09, .05), K.mat(0x121418, { roughness: .3, metalness: .4 })); b.rotation.x = -.35; g.add(b); const f = new T.Mesh(new T.PlaneGeometry(.33, .082), new T.MeshBasicMaterial({ map: t, toneMapped: false })); f.position.set(0, .009, .026); f.rotation.x = -.35; g.add(f); return g; }
function ceoRoom() {
  const scene = boardRoom3();
  dropAt(scene, -5.87, -.5, .05);                                                   // the old logo, ring and disc
  const logo = K.sign(CO, 2.4, .55, { bg: '#e2e0da', color: '#1c2a44', font: '800 110px Inter, Arial' }); logo.position.set(-5.88, 2.55, -.5); logo.rotation.y = PI / 2; scene.add(logo);
  const sub = K.sign('SDN BHD  ·  PEMBINAAN & HARTANAH', 2.4, .18, { bg: '#e2e0da', color: '#8a6a30', font: '600 40px Inter, Arial' }); sub.position.set(-5.88, 2.18, -.5); sub.rotation.y = PI / 2; scene.add(sub);
  const em = new T.Mesh(new T.ShapeGeometry(new T.Shape([new T.Vector2(-.32, 0), new T.Vector2(0, .34), new T.Vector2(.32, 0)])), K.mat(0xc8a040, { metalness: .8, roughness: .3, side: T.DoubleSide })); em.position.set(-5.87, 3.05, -.5); em.rotation.y = PI / 2; scene.add(em);
  scene.screen.material.map = agendaTex(); scene.screen.material.needsUpdate = true;
  const np = namePlate4('ARIF', 'KETUA PEGAWAI EKSEKUTIF'); np.position.set(0, .93, -2.32); scene.add(np); scene.plate = np;
  // the right wall with a door at z 2.0..3.2 into a corridor (x 6..8.4)
  dropAt(scene, 6, 1, .05, 2);
  const WC = 0xe2e0da; scene.add(box(.2, 4, 7, WC, 6, 2, -1.5)); scene.add(box(.2, 4, 3.8, WC, 6, 2, 5.1)); scene.add(box(.2, 1.6, 1.2, WC, 6, 3.2, 2.6));
  for (const z of [2.0, 3.2]) scene.add(box(.26, 2.4, .06, 0x3a2a1e, 6, 1.2, z)); scene.add(box(.26, .06, 1.26, 0x3a2a1e, 6, 2.4, 2.6));
  const leaf = new T.Group(); leaf.position.set(6.1, 0, 3.2); leaf.rotation.y = -2.0; scene.add(leaf); leaf.add(box(.05, 2.35, 1.16, 0x5a3a24, 0, 1.18, -.58)); leaf.add(box(.06, .04, .16, 0xc8ccd2, .03, 1.05, -1.0, { metalness: .9, roughness: .2 }));
  scene.add(box(.2, 4, 12, 0xd8d4cc, 8.5, 2, 1)); const cf = K.mesh(new T.PlaneGeometry(2.6, 12), K.mat(0x8a8478, { roughness: .9 })); cf.rotation.x = -PI / 2; cf.position.set(7.25, .006, 1); scene.add(cf);
  for (let i = 0; i < 3; i++) { scene.add(box(.4, .03, .4, 0xfff4e0, 7.2, 3.98, -1 + i * 2.5, { emissive: 0xfff0d8, emissiveIntensity: 1.1 })); const l = new T.PointLight(0xffeedc, 1.6, 4, 1.6); l.position.set(7.2, 3.5, -1 + i * 2.5); scene.add(l); }
  { const art = K.mesh(new T.PlaneGeometry(1.2, .8), new T.MeshStandardMaterial({ map: canvasTex(300, 200, (g, w, h) => { g.fillStyle = '#e8e0d0'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c2a44'; g.fillRect(20, 120, 50, 60); g.fillRect(80, 60, 40, 120); g.fillRect(130, 90, 60, 90); g.fillStyle = '#c8a040'; g.fillRect(200, 40, 34, 140); g.fillRect(240, 100, 40, 80); }) })); art.position.set(8.39, 1.8, 2.6); art.rotation.y = -PI / 2; scene.add(art); }
  plant(7.9, 0, 4.6, 1.5, 0x2e5a2a);
  // the carpet: a recipe texture so the floor is not flat grey
  scene.children.filter(o => o.isMesh && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width === 20).forEach(o => texOn(o, PR.stoneHD ? PR.stoneHD() : PR.plasterHD('cp', '#5a5f66'), 8, 8, 0x6a6e76));
  scene.door = V3(6, 0, 2.6); return scene; }
/** the board: seven directors in the side chairs (lite faces not needed: they are mid-ground) */
function seatBoard(scene) { const L = [scene.L[1], scene.L[2], scene.L[3], scene.R[0], scene.R[1], scene.R[2], scene.R[3]]; return L.map((ch, i) => seatIn(ch, director(i))); }

// ---------- Mak's house from the street, the morning after the rain ----------
function houseDay() {
  const scene = rainNight();
  scene.traverse(o => { if (o.isInstancedMesh) o.visible = false; });
  scene.background = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7fa8d8'); gr.addColorStop(.6, '#cfe0ee'); gr.addColorStop(1, '#eef0e8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new T.Fog(0xdfe8ee, 18, 60);
  scene.traverse(o => { if (o.isPointLight || o.isSpotLight) o.intensity *= .15; if (o.isHemisphereLight) { o.color.setHex(0xe8f0ff); o.groundColor.setHex(0x6a6050); o.intensity = 1.25; } if (o.isAmbientLight) o.intensity = .35;
    if (o.isDirectionalLight) { o.color.setHex(0xfff0dc); o.intensity = 2.8; o.position.set(7, 9, 9); } if (o.isSprite) o.visible = false; });
  // the far houses become day houses
  scene.children.filter(o => o.isMesh && Math.abs(o.position.z - 12.5) < .1).forEach(o => { o.material = o.material.clone(); o.material.color.setHex(0xd8ccb8); });
  // the gate slid shut, a chain and padlock at the post
  // the open sliding leaf is taken away; a shut leaf fills the gap in line with the fence grille, the same height as the wall + grille,
  // between two square gate posts, with the chain round the leaf's last bar and the post
  const gate = scene.children.find(o => o.isGroup && o.children.length > 4 && o.children.every(m => Math.abs(m.position.z - .03) < .02)); if (gate) scene.remove(gate);
  grilleRun(scene, -1.56, .36, -.2, 2.05); for (const x of [-1.64, .44]) scene.add(box(.13, 2.2, .13, 0xd8ccb8, x, 1.1, -.2, { roughness: .85 }));
  for (const x of [-1.64, .44]) scene.add(box(.16, .05, .16, 0xc8bca8, x, 2.22, -.2, { roughness: .85 }));
  const CH = K.mat(0xb8bcc2, { metalness: .9, roughness: .3 });
  for (let i = 0; i < 7; i++) { const l = K.mesh(new T.TorusGeometry(.022, .006, 6, 12), CH, .38, .88 + i * .035, -.17 + (i % 2) * .01); l.rotation.y = i % 2 ? PI / 2 : 0; scene.add(l); }
  const lock = new T.Group(); lock.position.set(.38, .84, -.15); scene.add(lock); lock.add(box(.07, .08, .03, 0xc8a040, 0, 0, 0, { metalness: .8, roughness: .3 })); const sh = K.mesh(new T.TorusGeometry(.024, .007, 8, 16, PI), CH, 0, .04, 0); lock.add(sh); scene.lock = lock;
  // the doorway: the front door open, the grille open; a warm hall behind
  dropAt(scene, -.9, -4.38, .05); scene.children.filter(o => o.isMesh && o.geometry.type === 'BoxGeometry' && Math.abs(o.position.z + 4.3) < .02 && o.geometry.parameters.height === 2.1).forEach(o => scene.remove(o));
  scene.add(box(.9, 2.1, .02, 0x3a2c22, -.9, 1.05, -4.395)); { const hl = new T.PointLight(0xffd8a8, 1.6, 3, 1.6); hl.position.set(-.9, 1.8, -3.9); scene.add(hl); }
  const dl = box(.06, 2.1, .9, 0x6a4428, -1.38, 1.05, -4.88); scene.add(dl);   // the door swung inward, into the hall
  // the lawyer's car at the kerb behind Arif's BMW
  const lc = myvi(0xe8e8ea, false); lc.position.set(3.2, 0, 2.2); scene.add(lc);
  return scene; }

// ---------- Mak's dining room, morning: the signing ----------
function blueFile() { const g = new T.Group(); const B = K.mat(0x1a3a8a, { roughness: .55 }); g.add(box(.25, .012, .33, 0x1a3a8a, 0, 0, 0, { roughness: .55 })); g.add(box(.012, .03, .33, 0x14306e, -.125, .01, 0)); g.add(box(.23, .012, .31, 0xf6f4ee, .006, .014, 0, { roughness: .9 })); return g; }
function formTex4(signed = 0, page = 1) { return canvasTex(420, 594, (c, w, h) => { c.fillStyle = '#f8f6f0'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1a1a'; c.textAlign = 'center';
  if (page === 3) { c.font = '700 26px "Liberation Serif", serif'; c.fillText('LAPORAN', w / 2, 70); c.font = '13px "Liberation Serif", serif'; c.fillText('(salinan pengadu)', w / 2, 92); c.textAlign = 'left'; c.fillStyle = '#6a6a6a'; for (let i = 0; i < 14; i++) c.fillRect(40, 130 + i * 22, i % 4 === 3 ? 200 : 340, 5); }
  else { c.font = '700 20px "Liberation Serif", serif'; c.fillText('BORANG TUNTUTAN PERCERAIAN', w / 2, 60); c.font = '700 16px "Liberation Serif", serif'; c.fillText('DAN TUNTUTAN HARTA SEPENCARIAN', w / 2, 84); c.fillRect(40, 100, w - 80, 2);
    c.textAlign = 'left'; c.font = '14px "Liberation Serif", serif'; c.fillText('Plaintif  :  NUR IZZAH', 40, 132); c.fillText('Defendan :  IZZUDDIN', 40, 154);
    c.font = '700 15px "Liberation Serif", serif'; c.fillText('Tuntutan:', 40, 192); c.font = '15px "Liberation Serif", serif';
    [['1.  Rumah kediaman', '50%'], ['2.  Kenderaan', '50%'], ['3.  Semua harta alih dan', ''], ['     tak alih Defendan', '50%']].forEach(([a, b], i) => { c.fillStyle = '#1a1a1a'; c.fillText(a, 50, 222 + i * 26); c.fillStyle = '#b01e1e'; c.font = '700 15px "Liberation Serif", serif'; c.fillText(b, 330, 222 + i * 26); c.font = '15px "Liberation Serif", serif'; });
    c.fillStyle = '#7a7a7a'; for (let i = 0; i < 7; i++) c.fillRect(40, 340 + i * 18, i % 3 === 2 ? 200 : 340, 4); }
  c.fillStyle = '#1a1a1a'; c.font = '13px "Liberation Serif", serif'; c.textAlign = 'left'; c.fillText('Tandatangan Plaintif:', 40, 510); c.fillRect(190, 512, 180, 1.5);
  if (signed) { c.strokeStyle = '#1a2a8a'; c.lineWidth = 2.5; c.beginPath(); const s = signed; c.moveTo(200, 505); c.bezierCurveTo(215, 478, 230 * s + 10 * (1 - s), 520, 250, 492); if (s > .5) c.bezierCurveTo(268, 470, 290, 515, 320, 495); c.stroke(); }
  c.font = '11px "Liberation Serif", serif'; c.fillStyle = '#6a6a6a'; c.fillText('Muka surat ' + page + ' / 3', w - 110, h - 24); }); }
function sheet4(tex, w = .21, h = .297) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, roughness: .9, side: T.DoubleSide })); m.rotation.x = -PI / 2; return m; }
function penProp(col = 0x1a1a2e) { const g = new T.Group(); g.add(K.mesh(new T.CylinderGeometry(.006, .005, .14, 12), K.mat(col, { metalness: .5, roughness: .3 }))); g.add(K.mesh(new T.CylinderGeometry(.0065, .0065, .02, 12), K.mat(0xd8b060, { metalness: .9, roughness: .2 }), 0, .05, 0)); return g; }
function briefcase() { const g = new T.Group(); g.add(box(.44, .32, .1, 0x2a1a10, 0, .16, 0, { roughness: .45 })); g.add(box(.14, .03, .03, 0x1a1a1a, 0, .34, 0)); for (const s of [-1, 1]) g.add(box(.03, .02, .11, 0xc8a040, s * .14, .26, 0, { metalness: .9, roughness: .2 })); return g; }
function makDay() {
  const scene = makHouse(); scene.background = new T.Color(0xe8e0cc);
  scene.traverse(o => { if (o.isDirectionalLight && o.castShadow) { o.color.setHex(0xfff2dc); o.intensity = 2.4; o.position.set(6, 4.5, 2.5); } });
  scene.table.children.slice(6).forEach(o => o.visible = false);               // the lauk cleared away
  const T0 = scene.table; scene.file = blueFile(); scene.file.position.set(.55, .785, -.05); scene.file.rotation.y = .2; T0.add(scene.file);
  scene.sheets = [1, 2, 3].map(i => { const s = sheet4(formTex4(0, i)); s.position.set(-.02 + i * .004, .79 + (4 - i) * .0015, -.22 - i * .006); s.rotation.z = PI + .03 * (i - 1); T0.add(s); return s; });
  scene.pen = penProp(); scene.add(scene.pen); scene.pen.position.set(-.2, .795, -.7); scene.pen.rotation.set(PI / 2, 0, .6);
  const bc = briefcase(); bc.position.set(.95, 0, .55); bc.rotation.y = -.3; scene.add(bc);
  for (const [x, z] of [[.35, -.95], [.6, -.2]]) { const wg = waterGlass(); wg.position.set(x, .785, z); scene.add(wg); }
  return scene; }

// ---------- the kitchen ----------
function makKitchen(o = {}) { const N = !!o.night;
  const scene = new T.Scene(); scene.background = new T.Color(N ? 0x05070c : 0xe0e4e0);
  scene.add(new T.HemisphereLight(N ? 0x30405a : 0xf6f2ea, N ? 0x080808 : 0x6a6050, N ? .25 : 1.0)); scene.add(new T.AmbientLight(N ? 0x202838 : 0xfff4e6, N ? .12 : .3));
  const sun = new T.DirectionalLight(N ? 0x8aa4e0 : 0xfff0d8, N ? .9 : 2.6); sun.position.set(-1.2, 3.2, -4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); scene.add(sun);
  const fl = new T.Mesh(new T.PlaneGeometry(6, 6), new T.MeshStandardMaterial({ map: texRep(tileTex('#d8d0c0', '#b8ae9c'), 7, 7), roughness: .3 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  const WALL = 0xeae6dc; scene.add(box(6, .9, .1, WALL, 0, 2.55, -1.65)); scene.add(box(1.8, 1.1, .1, WALL, -2.1, 1.55, -1.65)); scene.add(box(2.6, 1.1, .1, WALL, 1.7, 1.55, -1.65)); scene.add(box(6, 1.0, .1, WALL, 0, .5, -1.65));
  scene.add(box(.1, 3, 4, WALL, -2.4, 1.5, .3)); scene.add(box(.1, 3, 1.6, WALL, 2.4, 1.5, -.9)); scene.add(box(.1, 3, 1.4, WALL, 2.4, 1.5, 1.6)); scene.add(box(.1, .7, 1.0, WALL, 2.4, 2.65, .4)); scene.add(box(6, .1, 4, 0xf4f2ea, 0, 3.0, .3));
  // the doorway (x 2.4, z -.1..0.9) looks into the dining room: warm light beyond
  { const dr = K.mesh(new T.PlaneGeometry(1.0, 2.3), new T.MeshBasicMaterial({ color: N ? 0x1a140e : 0xf4dcb0, toneMapped: false }), 2.6, 1.15, .4); dr.rotation.y = -PI / 2; scene.add(dr); if (!N) { const l = new T.PointLight(0xffd8a8, 2.5, 3.5, 1.6); l.position.set(2.2, 1.8, .4); scene.add(l); } }
  // the window over the sink (x -.3..0.8, y 1.0..2.1) with a grille, the morning (or the moon) behind
  { const sky = K.mesh(new T.PlaneGeometry(1.1, 1.1), new T.MeshBasicMaterial({ map: canvasTex(64, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, N ? '#0c1426' : '#bcd8f0'); gr.addColorStop(1, N ? '#1a2238' : '#f0f4e8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), toneMapped: false }), .25, 1.55, -1.75); scene.add(sky);
    const G = K.mat(0x2a2a2e, { metalness: .6, roughness: .4 }); for (let x = -.25; x <= .76; x += .12) scene.add(K.mesh(new T.BoxGeometry(.014, 1.1, .014), G, x, 1.55, -1.62)); for (const y of [1.15, 1.95]) scene.add(K.mesh(new T.BoxGeometry(1.1, .014, .014), G, .25, y, -1.62));
    for (const x of [-.32, .82]) scene.add(box(.04, 1.14, .08, 0xf2f0ea, x, 1.55, -1.62)); }
  // tiles on the back wall over the counter (a border row), the counter, the sink, the stove, the cabinets
  { const tt = new T.Mesh(new T.PlaneGeometry(4.6, .5), new T.MeshStandardMaterial({ map: texRep(tileTex('#f2f2ee', '#c8c8c0'), 14, 1.5), roughness: .2 })); tt.position.set(-.1, 1.15, -1.595); scene.add(tt); scene.add(box(4.6, .05, .012, 0x2a6a8a, -.1, 1.42, -1.59)); }
  scene.add(box(4.6, .86, .6, 0x8a6a4a, -.1, .43, -1.3)); scene.add(box(4.66, .05, .64, 0x3a3a3c, -.1, .885, -1.3, { roughness: .25, metalness: .2 }));
  scene.add(box(.6, .02, .42, 0xc8ccd2, .25, .9, -1.32, { metalness: .9, roughness: .2 })); scene.add(cyl(.012, .012, .3, 0xc8ccd2, .25, 1.05, -1.52, 12)); { const sp = K.mesh(new T.CylinderGeometry(.01, .01, .16, 10), K.mat(0xc8ccd2, { metalness: .9, roughness: .2 }), .25, 1.19, -1.45); sp.rotation.x = PI / 2; scene.add(sp); }
  scene.add(box(.7, .08, .45, 0x1a1a1c, -1.4, .93, -1.3, { roughness: .3, metalness: .5 })); for (const x of [-1.58, -1.22]) { const b = K.mesh(new T.TorusGeometry(.08, .012, 8, 24), K.mat(0x3a3a3a, { metalness: .6 }), x, .975, -1.3); b.rotation.x = PI / 2; scene.add(b); }
  { const kt = new T.Group(); kt.position.set(-1.22, .98, -1.3); scene.add(kt); kt.add(K.mesh(new T.CylinderGeometry(.08, .1, .16, 24), K.mat(0xc8ccd2, { metalness: .9, roughness: .25 }), 0, .08, 0)); kt.add(K.mesh(new T.TorusGeometry(.06, .01, 8, 16, PI), K.mat(0x1a1a1a), 0, .19, 0)); }
  { const pot = K.mesh(new T.CylinderGeometry(.13, .12, .14, 24), K.mat(0x8a8e94, { metalness: .8, roughness: .3 }), -1.58, 1.04, -1.3); scene.add(pot); }
  scene.add(box(.32, .26, .32, 0xf2f0ea, 1.2, 1.04, -1.4)); scene.add(K.mesh(new T.CylinderGeometry(.12, .13, .02, 20), K.mat(0x3a3a3c), 1.2, 1.18, -1.4));            // rice cooker
  { const dr = new T.Group(); dr.position.set(.85, .91, -1.38); scene.add(dr); dr.add(box(.4, .02, .3, 0xd8dce0, 0, 0, 0, { metalness: .8 })); for (let i = 0; i < 5; i++) { const pl = K.mesh(new T.CylinderGeometry(.1, .1, .012, 24), K.mat([0xf6f4ee, 0x9ac8a8, 0xf6f4ee, 0xe8c070, 0xf6f4ee][i], { roughness: .4 }), -.14 + i * .07, .1, 0); pl.rotation.z = PI / 2; dr.add(pl); } }
  scene.add(box(3.2, .7, .35, 0x8a6a4a, -.6, 2.4, -1.42)); for (let i = 0; i < 4; i++) scene.add(box(.02, .66, .01, 0x5a4030, -2.0 + i * .8, 2.4, -1.24));
  scene.add(box(.7, 1.8, .66, 0xe8ecee, -2.0, .9, .3, { roughness: .3, metalness: .3 })); for (let i = 0; i < 5; i++) scene.add(box(.06, .06, .01, [0xd83a3a, 0xf2c83a, 0x3a8ad8, 0x3ab86a, 0xe87a3a][i], -1.66, 1.1 + i * .1, .1 + (i % 2) * .2));
  { const gas = cyl(.15, .15, .55, 0xc83a2a, -1.85, .275, -.6, 24); scene.add(gas); }
  scene.add(wallCalendar(1.6, 1.9, -1.59, 0, '2027', 'JANUARI'));
  scene.add(box(.8, .75, .8, 0x6a4a32, 1.4, .375, .9)); const lamp = new T.PointLight(N ? 0x9ab4ff : 0xfff4e6, N ? .0 : 1.2, 4, 1.6); lamp.position.set(0, 2.8, 0); scene.add(lamp);
  if (N) { const m = new T.PointLight(0x8aa4e0, 2.2, 3.5, 1.6); m.position.set(.25, 1.6, -1.1); scene.add(m); }
  texWalk(scene, (o, c, g, ty) => { if (ty !== 'BoxGeometry') return; if (c === 0x8a6a4a) texOn(o, PR.beamHD(), Math.max(g.width, .3) / 1.2, Math.max(g.height, .3), 0xc8a888); else if (c === WALL) texOn(o, PR.plasterHD('kt', '#ece8de'), Math.max(g.width, g.depth) / 3, g.height / 3, 0xf4f2ec); });
  return scene; }

// ---------- my lawyer's office ----------
function lawyerOffice() {
  const scene = new T.Scene(); scene.background = new T.Color(0xdde4ea); scene.add(new T.HemisphereLight(0xf2f6ff, 0x7a6a5a, 1.1));
  const sun = new T.DirectionalLight(0xfff0dc, 2.2); sun.position.set(4, 5, -3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); scene.add(sun);
  const fl = K.mesh(new T.PlaneGeometry(8, 8), K.mat(0x6a4a32, { roughness: .5 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl); texOn(fl, PR.planksHD(), 4, 4, 0xc8a888);
  scene.add(box(8, 3, .1, 0xe6e0d4, 0, 1.5, -2.2)); scene.add(box(.1, 3, 6, 0xe6e0d4, -3, 1.5, 0)); scene.add(box(8, .1, 6, 0xf4f2ea, 0, 3, 0));
  // the bookcase of law reports: spines in rows
  { const bc = new T.Group(); bc.position.set(-.6, 0, -2.0); scene.add(bc); bc.add(box(2.6, 2.4, .36, 0x4a2e1c, 0, 1.2, 0)); const r = rng(9);
    for (let s = 0; s < 5; s++) { bc.add(box(2.5, .03, .3, 0x3a2414, 0, .35 + s * .45, .04)); let x = -1.2; while (x < 1.15) { const w = .04 + r() * .04, hh = .3 + r() * .08; bc.add(box(w, hh, .24, pick(r, [0x7a1a1a, 0x1a2a5a, 0x2a4a2a, 0x6a4a1a, 0x1a1a1a, 0x8a6a2a]), x + w / 2, .37 + s * .45 + hh / 2, .06, { roughness: .7 })); x += w + .005; } } }
  // the window, the city
  { const sk = K.mesh(new T.PlaneGeometry(3, 2.2), new T.MeshBasicMaterial({ map: canvasTex(512, 380, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9cc4ea'); gr.addColorStop(1, '#e8eef2'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 22; i++) { const x = r() * w, bw = 20 + r() * 50, bh = 60 + r() * 220; g.fillStyle = `rgb(${130 + r() * 50},${150 + r() * 40},${170 + r() * 30})`; g.fillRect(x, h - bh, bw, bh); } }), toneMapped: false }), 2.2, 1.6, -2.14); scene.add(sk);
    for (const x of [.7, 2.2, 3.7]) scene.add(box(.06, 2.2, .08, 0x2a2e34, x, 1.6, -2.1)); }
  // the desk, the chair, the papers, the frame
  scene.add(box(1.8, .06, .85, 0x3a2418, .6, .76, -.6, { roughness: .3 })); scene.add(box(1.7, .7, .06, 0x2a1a10, .6, .38, -.98)); for (const x of [-.25, 1.45]) scene.add(box(.06, .73, .8, 0x2a1a10, x, .365, -.6));
  for (let i = 0; i < 3; i++) { const s = sheet4(formTex4(0, 1)); s.position.set(.2 + i * .25, .8 + i * .002, -.55); s.rotation.z = .1 * i; scene.add(s); }
  const lamp = new T.Group(); lamp.position.set(1.3, .79, -.85); scene.add(lamp); lamp.add(cyl(.07, .08, .02, 0x2a5a3a, 0, 0, 0, 20)); lamp.add(cyl(.008, .008, .35, 0xc8a040, 0, .18, 0, 8)); lamp.add(K.mesh(new T.CylinderGeometry(.06, .12, .1, 20, 1, true), K.mat(0x2a6a4a, { side: T.DoubleSide }), 0, .36, 0));
  { const fr = new T.Group(); fr.position.set(-2.94, 1.7, -.4); fr.rotation.y = PI / 2; scene.add(fr); fr.add(box(.6, .45, .03, 0xc8a050, 0, 0, 0, { metalness: .6 })); fr.add(K.mesh(new T.PlaneGeometry(.52, .37), new T.MeshStandardMaterial({ map: canvasTex(260, 185, (g, w, h) => { g.fillStyle = '#f6f2e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a2a4a'; g.textAlign = 'center'; g.font = '700 18px "Liberation Serif", serif'; g.fillText('PEGUAM BELA', w / 2, 60); g.fillText('DAN PEGUAM CARA', w / 2, 84); g.fillStyle = '#9a9a9a'; for (let i = 0; i < 3; i++) g.fillRect(50, 110 + i * 16, 160, 4); }) }), 0, 0, .02)); }
  const ch = officeChair(true); ch.position.set(.6, 0, -1.45); scene.add(ch); scene.chair = ch; { const f = new T.PointLight(0xfff0e0, 4, 4, 1.5); f.position.set(1.2, 1.9, .6); scene.add(f); const r = new T.PointLight(0xdfe8ff, 3, 3, 1.5); r.position.set(-.2, 2.2, -1.9); scene.add(r); }
  texWalk(scene, (o, c, g, ty) => { if (ty === 'BoxGeometry' && c === 0xe6e0d4) texOn(o, PR.plasterHD('lw', '#e8e2d6'), Math.max(g.width, g.depth) / 3, g.height / 3, 0xf4f0e8); });
  return scene; }
/** my lawyer: an Indian man in a charcoal suit, glasses, greying at the temples (my own design, not the Driver Grab lawyer) */
function lawyerDin() { const p = suitMan({ skin: 0x8a5a3a, hair: 0x2a2624, suit: 0x2e3034, tie: 0x6a1a2a, line: [60, 86, 134], recede: 6, glasses: true, moustache: 0x1a1612, s: [1.04, 1, 1.04] }); p.name = 'Peguam Din'; return shoulderFix ? shoulderFix(p) : p; }
/** Arif's lawyer: a younger Malay man, navy suit, slick side part, thin moustache */
function lawyerArif() { const p = suitMan({ skin: 0xc49068, hair: 0x100c0a, suit: 0x1a2240, tie: 0x8a6a2a, line: [54, 84, 134], gloss: 1, quiff: .01, glasses: true }); p.name = 'Peguam Arif'; return shoulderFix ? shoulderFix(p) : p; }
/** Kak Ira: Arif's wife, Mak's eldest (the maroon tudung from Episod 1's wedding) */
const kakIra = () => arifWife();

// ---------- paper and screens ----------
/** a blurred copy of a canvas texture (the intro's letter: nobody can read it yet) */
function blurTex(t, px = 7) { const src = t.image, cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height; const g = cv.getContext('2d'); g.filter = `blur(${px}px)`; g.drawImage(src, 0, 0); const n = new T.CanvasTexture(cv); n.colorSpace = t.colorSpace; n.anisotropy = t.anisotropy; return n; }
function policeTex(u = 1) { return canvasTex(420, 594, (c, w, h) => { c.fillStyle = '#f8f6ee'; c.fillRect(0, 0, w, h); c.fillStyle = '#0f2348'; c.fillRect(0, 0, w, 70); c.fillStyle = '#f2ece0'; c.textAlign = 'center'; c.font = '700 30px "Liberation Sans", sans-serif'; c.fillText('LAPORAN POLIS', w / 2, 46);
  c.textAlign = 'left'; c.fillStyle = '#1a1a1a'; c.font = '13px "Liberation Sans", sans-serif'; c.fillText('No. Repot :  BALAI/0142/27', 34, 98); c.fillRect(34, 108, w - 68, 1.5);
  const rows = [['Suspek', 'IZZUDDIN', '#1a1a1a'], ['Kesalahan', 'PECAH AMANAH JENAYAH', '#b01e1e'], ['Jumlah', 'RM 2,000,000', '#b01e1e'], ['Nama Pengadu', 'NUR IZZAH', '#b01e1e']];
  const n = Math.round(u * 4); rows.slice(0, n).forEach(([a, b, col], i) => { c.fillStyle = '#5a5a5a'; c.font = '14px "Liberation Sans", sans-serif'; c.fillText(a, 34, 150 + i * 62); c.fillStyle = col; c.font = '700 24px "Liberation Sans", sans-serif'; c.fillText(b, 34, 178 + i * 62); });
  c.fillStyle = '#9a9a9a'; for (let i = 0; i < 5; i++) c.fillRect(34, 410 + i * 16, i % 3 === 2 ? 180 : 340, 4);
  if (n >= 4) { c.fillStyle = '#1a1a1a'; c.font = '13px "Liberation Sans", sans-serif'; c.fillText('Tandatangan Pengadu:', 34, 530); c.strokeStyle = '#1a2a8a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(200, 525); c.bezierCurveTo(215, 498, 230, 540, 250, 512); c.bezierCurveTo(268, 490, 290, 535, 320, 515); c.stroke(); }
  c.font = '11px "Liberation Sans", sans-serif'; c.fillStyle = '#6a6a6a'; c.fillText('Muka surat 3 / 3', w - 110, h - 24); }); }
function policeFile() { const g = new T.Group(); g.add(box(.25, .012, .33, 0x8a7a5a, 0, 0, 0, { roughness: .8 })); const s = sheet4(policeTex(1)); s.position.set(.006, .008, 0); g.add(s); g.sheet = s; return g; }
function callTex4(mode = 'ring') { return canvasTex(360, 720, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a1a24'); g.addColorStop(1, '#0a080c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#d8b0a0'; c.beginPath(); c.arc(w / 2, 210, 70, 0, 7); c.fill(); c.fillStyle = '#f2ece4'; c.textAlign = 'center'; c.font = '700 34px "Liberation Sans", sans-serif'; c.fillText('Izzah ❤', w / 2, 330);
  c.fillStyle = mode === 'miss' ? '#ff6a5a' : '#b8c0c8'; c.font = '20px "Liberation Sans", sans-serif'; c.fillText(mode === 'ring' ? 'Memanggil…' : mode === 'miss' ? 'Tiada jawapan' : '00:04', w / 2, 366);
  c.fillStyle = mode === 'live' ? '#3a3a40' : '#e0443a'; c.beginPath(); c.arc(w / 2, 600, 38, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '700 30px "Liberation Sans", sans-serif'; c.fillText('✕', w / 2, 611); }); }
function iraMsgTex(u = 1) { return canvasTex(360, 720, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1a1f24'); g.addColorStop(1, '#0d1114'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#202c33'; c.fillRect(0, 0, w, 84); c.fillStyle = '#9a3a4a'; c.beginPath(); c.arc(48, 46, 22, 0, 7); c.fill(); c.fillStyle = '#e9edef'; c.font = '700 22px "Liberation Sans", sans-serif'; c.fillText('Kak Ira', 82, 44); c.fillStyle = '#8696a0'; c.font = '15px "Liberation Sans", sans-serif'; c.fillText('isteri Arif', 82, 66);
  c.fillStyle = '#8696a0'; c.font = '14px "Liberation Sans", sans-serif'; c.textAlign = 'center'; c.fillText('12:11 PG', w / 2, 120); c.textAlign = 'left';
  const B = [['Din…'], ['jangan pergi balai esok.'], ['Aku tahu apa', 'Arif buat.']].slice(0, Math.max(1, Math.round(u * 3))); let y = 150; c.font = '20px "Liberation Sans", sans-serif';
  for (const lines of B) { const bw = Math.max(...lines.map(s => c.measureText(s).width)) + 30, bh = 18 + lines.length * 26; c.fillStyle = '#202c33'; c.beginPath(); c.roundRect(16, y, bw, bh, 12); c.fill(); c.fillStyle = '#e9edef'; lines.forEach((s, i) => c.fillText(s, 30, y + 32 + i * 26)); y += bh + 12; }
  c.fillStyle = '#202c33'; c.beginPath(); c.roundRect(12, h - 66, w - 24, 50, 25); c.fill(); c.fillStyle = '#8696a0'; c.font = '18px "Liberation Sans", sans-serif'; c.fillText('Taip mesej', 34, h - 35); }); }
/** the company tower at sunset (the Driver Grab street) with the IZZ BINA sign over the entrance */
function towerIzz() { const scene = streetTower(); const sg = canvasTex(1024, 160, (g, w, h) => { g.fillStyle = '#d8b060'; g.font = '900 110px Inter, Arial'; g.textAlign = 'center'; g.fillText('IZZ BINA', w / 2, 120); });
  scene.traverse(o => { if (o.isMesh && o.material && o.material.map && o.material.map.image && o.material.map.image.width === 1024 && o.material.map.image.height === 160) { o.material = o.material.clone(); o.material.map = sg; } }); return scene; }

// ================= Menantu Yang Dihina — Episod 4: the cold open (Monday, the board room), the title, that midnight, the morning at Mak's =================
// Cinematic rules (as Ep3): gliding cameras, shallow focus on the speaker, one subject per shot, cuts in the voice pauses.
const titleHTML4 = (T0, t0) => `<div style="position:absolute;top:17%;left:0;right:0;opacity:${sm(T0, t0, .6)}"><div style="font-size:.6em;letter-spacing:.34em;color:#f6f0e2">MENANTU</div><div style="font-size:1.45em;letter-spacing:.03em;color:#ffd24a;margin-top:.08em">YANG DIHINA</div><div style="font-size:.5em;letter-spacing:.32em;color:#ff5a4a;margin-top:.5em;opacity:${sm(T0, t0 + 1.4, .4)}">EPISOD 4</div></div>`;
// board room places: Arif in the big chair (0, -3.15); Mak beside him; me at the foot of the table
const BR = { D: [0, 3.3], M: [1.08, -3.0], G1: [1.1, 3.6], G2: [-1.0, 3.6] };
/** the board room with the cast. o.swivel: the big chair's turn (PI = facing the window, 0 = facing the table) */
function boardCast(o = {}) { const scene = ceoRoom(), c = { scene }; c.ds = seatBoard(scene); c.a = arif(1); seatBoss(scene, c.a); scene.boss.top.rotation.y = o.swivel ?? PI;
  c.m = makMertua(1); c.d = din(1); scene.add(c.m, c.d); if (!o.mak) c.m.visible = false; c.file = policeFile(); scene.add(c.file); c.file.position.set(9, -9, 9);
  { const f = new T.PointLight(0xfff0e2, 3.2, 4.5, 1.5); f.position.set(.6, 1.95, -1.9); scene.add(f); const r = new T.PointLight(0xcfe0ff, 3, 3, 1.5); r.position.set(-.5, 2.3, -3.9); scene.add(r); }
  c.g = [guard(0), guard(1)]; c.g.forEach(g => { scene.add(g); g.visible = !!o.guards; }); return c; }
/** one frame of the board room: directors at the table watching `look`, Arif lounging in the big chair */
function poseBoard(c, T0, o = {}) { c.ds.forEach((d, i) => { atTable(d, T0, { look: .02 }); if (o.look) lookAt(d, o.look, .7 * smooth((T0 - (o.lookT ?? -9) - i * .1) / .4)); });
  const a = c.a; bossSit(a); life(a, T0, { look: .01 }); blink(a, T0, 4); smirk(a, o.smirk ?? .8); P.brows(a, .3); a.parts.torso.rotation.x -= .08;
  if (!o.armsFree) { armHands(a, c.scene); }
  if (c.m.visible && !o.makFree) { const m = c.m; P.reset(m); at(m, BR.M[0], BR.M[1], yawTo2(BR.M, 0, 1)); stand(m, T0, { arms: true }); P.brows(m, .55); smirk(m, .6); reach(m, 'armL', LW(m, .14, 1.05, .2)); reach(m, 'armR', LW(m, -.14, 1.04, .21)); }
  if (!o.dinFree) { const d = c.d; P.reset(d); at(d, BR.D[0], BR.D[1], PI); stand(d, T0, { sway: .25 }); P.brows(d, -.35); } }
const ARIFHEAD = () => V3(0, 1.4, -3.15);
/** a point in a character's head frame (+z is the way the face looks): used to place cameras that always see the face */
const headCam = (p, x, y, z) => { p.updateMatrixWorld(true); return p.parts.head.localToWorld(V3(x, y, z)); };

// 0. "Pagi Isnin. Bilik mesyuarat… syarikat aku sendiri." — the IZZ BINA wall, then the long table, the board seated, the big chair turned to the window
// 1. "Arif duduk atas kerusi aku." — the big chair at the head swings round: Arif, lounging, smirking
// 2. "Arahan pertama aku sebagai CEO… halau bekas bos ni keluar!" — Arif, close, the chuckle, then the finger down the table at me
// 3. "Tapi yang buat aku terduduk… satu nama dalam fail tu." — the file on the table under my hand; my fingers cover the last line
// 4. TITLE — "Menantu Yang Dihina. Episod 4." — the whole room from behind Arif's chair, me small at the far end, the screen behind me
// ---------- that midnight (Ep3's last scene): the fence wall outside Mak's gate in the rain ----------
// 5. "Tengah malam tu… aku telefon Izzah. Tak angkat." — over my shoulder: the call screen, Memanggil… then Tiada jawapan
// 6. "Kali kedua… Mak yang jawab." — behind me on the wall, the phone at my ear; up in Izzah's lit window a figure: Mak, with Izzah's phone
// 7. "Hmph! Jangan kacau anak aku lagi, pengemis! Esok dia bebas dari kau!" — inside Izzah's room: Mak, close, Izzah's phone at her ear
// ---------- the next morning at Mak's ----------
// 8. "Pagi esoknya, pagar rumah Mak… berkunci." — the chain and padlock; my hand on the grille; up to me at the shut gate, the house quiet
// the signing room: Izzah at the table (seat 1), Mak beside her (seat 0), Arif's lawyer across (seat 4), Arif standing behind Izzah
const SG = { A: [.5, -2.25] };
function signCast() { const scene = makDay(), c = { scene }; c.z = izzah(1); c.m = makMertua(1); c.a = arif(1); c.l = lawyerArif(); scene.add(c.z, c.m, c.a, c.l); c.tear = tears(scene, c.z.parts.head, 2, .012); return c; }
function poseSign(c, T0, o = {}) { const fr = o.free || [], S0 = c.scene.seats;
  if (!fr.includes(c.z)) { seat6(c.z, S0[1][0], S0[1][1], S0[1][2], CHAIR_TOP); sitLife(c.z, T0); P.brows(c.z, -.7); c.z.parts.head.rotation.x += .22; c.z.parts.eyes.forEach(e => e.scale.y *= .82); reach(c.z, 'armL', LW(c.z, .12, .8, .3)); reach(c.z, 'armR', LW(c.z, -.1, .8, .3)); }
  if (!fr.includes(c.m)) { seat6(c.m, S0[0][0] - .05, S0[0][1], S0[0][2] + .35, CHAIR_TOP); sitLife(c.m, T0); P.brows(c.m, .6); reach(c.m, 'armL', LW(c.m, .1, .82, .3)); reach(c.m, 'armR', LW(c.m, -.12, .82, .32)); lookAt(c.m, hd5(c.z), .6); }
  if (!fr.includes(c.l)) { seat6(c.l, S0[4][0], S0[4][1], S0[4][2], CHAIR_TOP); sitLife(c.l, T0); reach(c.l, 'armL', LW(c.l, .12, .82, .32)); reach(c.l, 'armR', LW(c.l, -.12, .82, .33)); lookAt(c.l, hd5(c.z), .5); }
  if (!fr.includes(c.a)) { const a = c.a; P.reset(a); at(a, SG.A[0], SG.A[1], yawTo2(SG.A, 0, -.8)); stand(a, T0, { arms: true }); smirk(a, .8); P.brows(a, .3); reach(a, 'armL', LW(a, .14, 1.02, .2)); reach(a, 'armR', LW(a, -.14, 1.0, .21)); lookAt(a, hd5(c.z), .6); }
  c.tear(T0, o.tear ?? .6); }
// 9. "Dalam rumah… Arif, seorang peguam, dan fail biru." — across the dining room: Arif standing, the lawyer with his briefcase, the blue file on the glass
// 10. "Izzah duduk. Mata merah." — Izzah, close, head down, the eyes wet
// 11. "Kak Ira, isteri Arif… diam di dapur. Tak berani pandang aku." — the kitchen: Kak Ira at the sink, a cup in her hands; she glances up at me, then down
// 12. "Mak tolak pen. Sign, Izzah. Cepat. Lepas ni hidup kau senang." — Mak slides the pen across the glass to Izzah's hand, and leans in

// ================= Episod 4: the signing at Mak's (Arif's mouth at the door), the three sheets, my lawyer =================
const HD = { M: [-1.25, -3.85], A: [-.45, -3.8], D: [-.15, .55] };
/** Mak's house from the street with the cast: me at the shut gate; Mak and Arif in the doorway (hidden until posed) */
function doorCast() { const scene = houseDay(), c = { scene }; c.d = din(1); c.m = makMertua(1); c.a = arif(1); scene.add(c.d, c.m, c.a); c.m.visible = c.a.visible = false; return c; }
function poseGateDin(c, T0, o = {}) { const d = c.d; P.reset(d); at(d, HD.D[0], HD.D[1], PI); stand(d, T0, { sway: .25 }); P.brows(d, o.brow ?? -.4); reach(d, 'armL', V3(.32, .98, -.1)); if (o.look) lookAt(d, o.look, .7); }
function poseDoor(p, at2, T0, o = {}) { p.visible = true; P.reset(p); at(p, at2[0], at2[1], yawTo2(at2, HD.D[0], HD.D[1])); stand(p, T0, { arms: !!o.arms, sway: .3 }); }
// 13. "Arif senyum. Borang cerai… dan harta sepencarian." — Arif behind Izzah, the smile; he leans over her shoulder and lays a finger on the sheets
// 14. "Separuh rumah, separuh kereta… separuh semua harta Din." — the form, from above: his finger walks down the claims, 50%… 50%… 50%
// 15. "Mak menjeling aku. Hah! Ish ish ish… pagi-pagi pengemis dah datang mengemis." — over my shoulder at the gate: Mak in the doorway, arms folded, the side-eye
// 16. "Arif gelak. Hahaha!" — Arif steps into the doorway beside Mak and laughs at me, head back
// 17. "Syarikat dah takde. Lepas ni rumah pun takde. Tidur bawah jambatan la, Din!" — Arif, close in the doorway, the finger at me
// 18. "Izzah pegang pen… tangan dia menggigil." — her hand over the signature line, the pen shaking
// 19. "Arif bisik. Kalau kau tak sign… polis kutip hutang Din. Kau nak laki kau masuk lokap?" — Arif bends to her ear from behind (a clear gap); she freezes
// 20. "Izzah pandang aku… lama." — she turns her head to the window, to me outside; she holds it
// 21. "Lepas tu… dia sign. Tiga helai. Tanpa baca." — over her shoulder: the pen on the line, one sheet, slid away; the second; the third
// 22. "Hiks… Izzah buat ni… sebab nak selamatkan Abang." — Izzah, very close, whispering it to the window, the tear running
// 23. "Aku telefon peguam aku." — me at the shut gate, the phone up to my ear, my back to the house
// my lawyer at his desk, the phone at his ear
function lawCast() { const scene = lawyerOffice(), c = { scene }; c.l = lawyerDin(); seatIn(scene.chair, c.l); c.ph = phone5(callTex4('live'), .15); scene.add(c.ph); return c; }
function poseLaw(c, T0) { const l = c.l; P.reset(l); K.sit(l); l.position.y = l.baseY; life(l, T0, { look: .01 }); blink(l, T0, 4); l.updateMatrixWorld(true); holdObj(l, 'armR', LW(l, .2, 1.55, .06), c.ph); c.ph.lookAt(LW(l, .9, 1.55, .06)); reach(l, 'armL', LW(l, .18, .98 - .265, .42)); }
// 24. "Jangan risau, Tuan. Tanpa sebab sah… mahkamah takkan luluskan cerai." — my lawyer, calm, at his desk among the law reports
// 25. "Aku tarik nafas lega. Haihhh…" — me at the gate: the eyes close, the shoulders drop
// 26. "Tapi Tuan… saham tu dah sah. Isnin ni, mesyuarat lembaga." — my lawyer leans forward, grave; a slow push in

// ================= Episod 4: Monday in the board room (the payoff), thrown out, and the midnight message =================
// 27. "Isnin." — the screen: MESYUARAT LEMBAGA PENGARAH; the chip ISNIN
// 28. "Mak berdiri sebelah Arif… bangga." — down the table: Arif in my chair, Mak at his shoulder, chin up, a hand on the chair
// 29. "Hahaha! Ni baru menantu! Sekejap je dah jadi bos besar." — Mak, close, laughing, proud
// 30. "Arif ketuk meja. Heh! Halau bos nasi lemak ni keluar!" — two knocks of his knuckles on the wood, then the order
// 31. "Dia campak satu fail depan aku." — low along the table: the file spins down the polished wood and stops at my hands
// 32. "Laporan polis. Atas nama aku. Pecah amanah… dua juta ringgit." — the report, from above: the lines come up as I read them
// 33. "Nama pengadu… Izzah." — the last line comes up: NUR IZZAH, and her signature; a push in onto the name
// 34. "Helai ketiga… yang dia sign tanpa baca." — back at Mak's table (a faded memory): the third sheet, LAPORAN at its head, under her pen
// 35. "Pengawal heret aku keluar." — two guards take my arms and walk me down the room to the door
// 36. "Mak jerit dari pintu. Hahaha! Lepas ni… kau tidur dalam lokap, pengemis!" — from the corridor: Mak in the doorway, shouting after me
// 37. "Esok, sepuluh pagi… aku kena ke balai." — outside my own tower at sunset, alone on the pavement; the sign IZZ BINA above me
// ---------- midnight: my house, dark; the message from Kak Ira ----------
// 38. "Tengah malam… mesej dari Kak Ira." — the sofa in the dark, the phone lights up in my hand
// 39. "Din… jangan pergi balai esok. Aku tahu apa Arif buat." — the screen: Kak Ira's bubbles arrive one by one
// 40. "Apa yang Kak Ira tahu… pasal suami dia sendiri?" — Mak's dark kitchen: Kak Ira, the phone at her chest; she looks back at the doorway. BERSAMBUNG…

// ================= Menantu Yang Dihina — Episod 5: sets and props =================
// New sets: the surau car park at subuh (dawn), the balai polis in the morning. Mak's dining room gets Izzah's bedroom door.
// Props: the pendrive, the SIM card, phone screens (Kak Ira's photo of Arif at the printer, Mak's and Arif's messages, the unanswered call).
// References: REFERENCES.md.

/** Kak Ira at subuh: the same face and build (arifWife's seed), a black tudung and a dark kurung, no brooch */
function iraBlack() { const p = xLady({ seed: 5, drape: 0x141418, top: 0x22222a, brooch: false, lip: 0xa84a58 }); p.name = 'Kak Ira'; return p; }

// ---------- text helpers for signs ----------
function signTex(w, h, bg, fg, lines, o = {}) { return canvasTex(w, h, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); if (o.border) { c.strokeStyle = o.border; c.lineWidth = H * .05; c.strokeRect(H * .04, H * .04, W - H * .08, H * .08 > 0 ? H - H * .08 : H); }
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; lines.forEach(([s, size, y, wt]) => { c.font = `${wt || 900} ${size * H}px Inter, "Liberation Sans", Arial`; c.fillText(s, (o.cx ?? .5) * W, y * H); }); }); }
function crestTex() { return canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2a6a'; c.beginPath(); c.arc(w / 2, h / 2, 120, 0, 7); c.fill(); c.strokeStyle = '#e8c040'; c.lineWidth = 12; c.beginPath(); c.arc(w / 2, h / 2, 104, 0, 7); c.stroke();
  c.fillStyle = '#e8c040'; c.beginPath(); c.moveTo(128, 52); c.lineTo(150, 118); c.lineTo(212, 122); c.lineTo(160, 160); c.lineTo(176, 214); c.lineTo(128, 182); c.lineTo(80, 214); c.lineTo(96, 160); c.lineTo(44, 122); c.lineTo(106, 118); c.closePath(); c.fill();
  c.fillStyle = '#1a2a6a'; c.beginPath(); c.arc(128, 142, 26, 0, 7); c.fill(); }); }
function jalurTex() { return canvasTex(256, 128, (c, w, h) => { for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#cc0001'; c.fillRect(0, i * h / 14, w, h / 14 + 1); } c.fillStyle = '#010066'; c.fillRect(0, 0, w * .5, h * 8 / 14);
  c.fillStyle = '#ffcc00'; c.beginPath(); c.arc(w * .2, h * .29, h * .2, 0, 7); c.fill(); c.fillStyle = '#010066'; c.beginPath(); c.arc(w * .235, h * .29, h * .17, 0, 7); c.fill(); c.fillStyle = '#ffcc00'; c.beginPath();
  for (let k = 0; k < 28; k++) { const a = k * PI / 14 - PI / 2, r = k % 2 ? h * .06 : h * .15; c.lineTo(w * .36 + Math.cos(a) * r, h * .29 + Math.sin(a) * r); } c.fill(); }); }
function flagPole(scene, x, z, tex, h = 6) { scene.add(cyl(.04, .05, h, 0xd8dce0, x, h / 2, z, 10, { metalness: .8, roughness: .3 })); const fl = new T.Mesh(new T.PlaneGeometry(1.2, .6, 12, 1), new T.MeshStandardMaterial({ map: tex, side: T.DoubleSide, roughness: .8 }));
  const p = fl.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + .6) / 1.2; p.setZ(i, Math.sin(u * 5) * .06 * u); } fl.geometry.computeVertexNormals(); fl.position.set(x + .62, h - .4, z); scene.add(fl); return fl; }
function skyDawn(w = 64, h = 256) { return canvasTex(w, h, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0e1a3a'); gr.addColorStop(.45, '#2a3a6a'); gr.addColorStop(.7, '#8a6a8a'); gr.addColorStop(.86, '#e89a6a'); gr.addColorStop(1, '#f4c890'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffffff'; const r = rng(3); for (let i = 0; i < 40; i++) { g.globalAlpha = .3 + r() * .6; g.fillRect(r() * W, r() * H * .4, 1, 1); } g.globalAlpha = 1; }); }
function treeBlob(scene, x, z, s = 1, col = 0x1e2a22) { const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); g.add(cyl(.09, .13, 2.2, 0x3a2e24, 0, 1.1, 0, 8));
  for (const [dx, dy, dz, r] of [[0, 2.6, 0, .9], [.5, 2.3, .2, .65], [-.5, 2.35, -.1, .7], [0, 3.1, .1, .6]]) g.add(K.mesh(new T.IcosahedronGeometry(r, 1), K.mat(col, { roughness: .95, flatShading: true }), dx, dy, dz)); return g; }
function palmTree(scene, x, z, s = 1) { const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); for (let i = 0; i < 8; i++) g.add(cyl(.12 - i * .006, .13 - i * .006, .6, 0x5a4a3a, Math.sin(i * .25) * .1, .3 + i * .6, 0, 8));
  for (let i = 0; i < 9; i++) { const f = K.mesh(new T.BoxGeometry(1.8, .02, .32), K.mat(0x1e3a24, { roughness: .9 }), 0, 0, 0); f.geometry.translate(.9, 0, 0); f.position.set(.1, 4.9, 0); f.rotation.set(0, i * PI * 2 / 9, -.35 - (i % 2) * .2); g.add(f); } return g; }

// ---------- the surau car park at subuh ----------
// references: a single-storey surau, white walls with green trim, a green pitched roof with a small dome and crescent finial,
// a lit veranda (fluorescent tubes), the shoe rack and sandals, the tiled ablution taps along the side, a green name board,
// sodium street lamps over a lined asphalt car park, a few cars, trees and palms against a deep-blue-to-orange dawn sky
function surauDawn() {
  const scene = new T.Scene(); scene.background = skyDawn(); scene.fog = new T.Fog(0x3a3a5a, 14, 46);
  scene.add(new T.HemisphereLight(0x6a7aaa, 0x2a2024, .55)); scene.add(new T.AmbientLight(0x30385a, .22));
  const moon = new T.DirectionalLight(0x9ab0e0, .8); moon.position.set(-6, 8, -4); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 }); scene.add(moon);
  const dawn = new T.DirectionalLight(0xffa870, .55); dawn.position.set(8, 1.5, -10); scene.add(dawn);
  // the asphalt and the bays (white lines), a kerb, a grass verge
  const asp = K.mesh(new T.PlaneGeometry(30, 24), new T.MeshStandardMaterial({ map: texRep(canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#2a2a2e'; c.fillRect(0, 0, w, h); const r = rng(8); for (let i = 0; i < 4000; i++) { c.fillStyle = r() < .5 ? '#34343a' : '#202024'; c.fillRect(r() * w, r() * h, 2, 2); } }), 8, 6), roughness: .85 }));
  asp.rotation.x = -PI / 2; asp.receiveShadow = true; scene.add(asp);
  for (let i = -3; i <= 4; i++) scene.add(box(.08, .005, 2.4, 0xe8e8e2, i * 2.5 - .8, .006, 1.2, { roughness: .7 }));
  scene.add(box(20, .005, .1, 0xe8e8e2, 1, .006, 2.45));
  scene.add(box(24, .15, .3, 0xb8b4aa, 0, .075, -4.2)); const gr = K.mesh(new T.PlaneGeometry(24, 3), K.mat(0x2a3a26, { roughness: 1 }), 0, .02, -5.8); gr.rotation.x = -PI / 2; scene.add(gr);
  // the surau: behind the car park (z -6..-11), facing +z
  const S = new T.Group(); S.position.set(-1.5, 0, -8.5); scene.add(S); scene.surau = S;
  const WH = 0xeeeae0, GRN = 0x1e6a46;
  S.add(box(9, .35, 5.4, 0xc8c4b8, 0, .175, 0)); S.add(box(8.6, 2.8, 4.6, WH, 0, 1.75, -.4, { roughness: .85 }));
  S.add(box(8.8, .22, .1, GRN, 0, 3.1, 1.9)); S.add(box(8.8, .12, .1, GRN, 0, .5, 1.93));
  // the veranda: a slab roof on columns, lit from under by tubes
  S.add(box(9.2, .16, 1.6, WH, 0, 3.0, 2.5)); for (const x of [-4.3, -2.1, 0, 2.1, 4.3]) S.add(box(.22, 2.65, .22, WH, x, 1.67, 3.15));
  for (const x of [-3, 0, 3]) { S.add(K.mesh(new T.BoxGeometry(1.1, .04, .08), new T.MeshBasicMaterial({ color: 0xeaf4ff, toneMapped: false }), x, 2.9, 2.5)); const l = new T.PointLight(0xdfeeff, 3.2, 6, 1.6); l.position.set(x, 2.7, 2.6); S.add(l); }
  // the pitched green roof, a small dome with a crescent finial over the entrance
  { const rf = new T.Mesh(new T.CylinderGeometry(.01, 3.3, 1.5, 4, 1), K.mat(GRN, { roughness: .55, flatShading: true })); rf.rotation.y = PI / 4; rf.scale.set(1.9, 1, 1.05); rf.position.set(0, 3.95, -.4); S.add(rf);
    const dm = K.mesh(new T.SphereGeometry(.7, 24, 12, 0, PI * 2, 0, PI / 2), K.mat(0x2a8a5a, { roughness: .35, metalness: .3 }), 0, 4.55, -.4); S.add(dm); S.add(cyl(.72, .72, .4, WH, 0, 4.4, -.4, 24));
    S.add(cyl(.025, .025, .5, 0xd8b040, 0, 5.4, -.4, 8, { metalness: .8 })); const cr = K.mesh(new T.TorusGeometry(.14, .03, 8, 24, PI * 1.5), K.mat(0xe8c040, { metalness: .8, roughness: .3 }), 0, 5.75, -.4); cr.rotation.z = -PI * .4; S.add(cr); }
  // doors and windows: tall arched-top windows (warm inside), double doors open onto the lit prayer hall
  const WIN = new T.MeshBasicMaterial({ color: 0xffe2b0, toneMapped: false });
  for (const x of [-3.4, -2.2, 2.2, 3.4]) { S.add(K.mesh(new T.PlaneGeometry(.7, 1.4), WIN, x, 1.75, 1.92)); S.add(K.mesh(new T.CircleGeometry(.35, 16, 0, PI), WIN, x, 2.45, 1.92)); S.add(box(.04, 1.4, .02, GRN, x, 1.75, 1.93)); }
  S.add(K.mesh(new T.PlaneGeometry(1.6, 2.2), WIN, 0, 1.45, 1.92)); S.add(box(.08, 2.2, .06, 0x6a4a2a, -.8, 1.45, 1.95)); S.add(box(.08, 2.2, .06, 0x6a4a2a, .8, 1.45, 1.95));
  { const l = new T.PointLight(0xffd8a0, 2.2, 5, 1.6); l.position.set(0, 1.6, 2.6); S.add(l); }
  // the name board over the door
  const nb = K.mesh(new T.PlaneGeometry(3.4, .6), new T.MeshStandardMaterial({ map: signTex(1024, 180, '#1e6a46', '#f6f0d8', [['SURAU AN-NUR', .5, .42], ['TAMAN SERI MELATI', .2, .82, 600]]), roughness: .5, emissive: 0x0a2a1a, emissiveIntensity: .4 }), 0, 3.42, 1.98); S.add(nb);
  // the shoe rack and sandals along the veranda edge
  { const rk = new T.Group(); rk.position.set(-2.8, 0, 2.9); S.add(rk); for (const y of [.35, .7]) rk.add(box(1.6, .03, .35, 0x6a4a2a, 0, y + .35, 0)); for (const x of [-.78, .78]) rk.add(box(.04, 1.1, .35, 0x6a4a2a, x, .9, 0));
    const r = rng(4); for (let i = 0; i < 7; i++) rk.add(box(.1, .025, .26, pick(r, [0x1a1a1a, 0x3a2a1a, 0x2a3a6a, 0x6a1a1a]), -.65 + i * .21, .73 + (i % 2) * .35, 0));
    for (let i = 0; i < 6; i++) S.add(box(.1, .02, .25, pick(r, [0x1a1a1a, 0x5a3a22, 0x2a2a6a]), -1.3 + i * .32 + r() * .1, .37, 3.05 + r() * .2)); }
  // the ablution place on the right side: a tiled trough, a row of taps, a low wall, a tube light
  { const A = new T.Group(); A.position.set(5.2, 0, .2); S.add(A); A.add(box(.5, .7, 3.2, 0xd8d8d4, 0, .35, 0)); A.add(box(.1, 1.4, 3.2, 0xe8eef0, .25, 1.05, 0));
    for (let i = 0; i < 6; i++) { A.add(cyl(.012, .012, .12, 0xc8ccd2, .18, 1.02, -1.3 + i * .52, 8, { metalness: .9 })); A.add(box(.08, .015, .015, 0xc8ccd2, .14, 1.07, -1.3 + i * .52, { metalness: .9 })); }
    A.add(K.mesh(new T.BoxGeometry(.04, .04, 1.1), new T.MeshBasicMaterial({ color: 0xeaf4ff, toneMapped: false }), .2, 2.1, 0)); const l = new T.PointLight(0xdfeeff, 1.6, 3.5, 1.6); l.position.set(0, 1.9, 0); A.add(l); }
  // a speaker horn on a short pole, a notice board, a donation box by the door
  S.add(cyl(.05, .05, 3, 0x8a8e94, 4.5, 4.4, -1.6, 8)); S.add(K.mesh(new T.CylinderGeometry(.18, .06, .3, 12, 1, true), K.mat(0xd8dce0, { side: T.DoubleSide, metalness: .5 }), 4.5, 5.6, -1.45));
  S.add(box(.9, .7, .05, 0x2a3a4a, 3.3, 1.6, 2.98)); S.add(box(.8, .6, .02, 0xd8c8a0, 3.3, 1.6, 3.01)); S.add(box(.3, .45, .25, 0x2a6a4a, 1.2, .6, 3.1));
  texWalk(S, (o, c, g, ty) => { if (ty === 'BoxGeometry' && c === WH && g.height > 2) texOn(o, PR.plasterHD('su', '#eeeae0'), Math.max(g.width, g.depth) / 3, g.height / 3, 0xf6f4ee); });
  // street lamps (sodium) along the car park, the fence and the trees, a palm by the gate
  streetLamp(scene, 7.5, 3.8, 0xffa24a, 10); streetLamp(scene, -6.5, 3.8, 0xffa24a, 10); streetLamp(scene, 1.9, 6.2, 0xffb060, 7);
  { const f = new T.PointLight(0xb8c8ff, 2.2, 6, 1.6); f.position.set(.2, 2.2, 6.2); scene.add(f); }
  for (let x = -12; x <= 12; x += 2.2) scene.add(box(.05, 1.2, .05, 0x2a2e32, x, .6, -4.6)); scene.add(box(24, .04, .04, 0x2a2e32, 0, 1.15, -4.6)); scene.add(box(24, .04, .04, 0x2a2e32, 0, .55, -4.6));
  treeBlob(scene, -8, -7, 1.2); treeBlob(scene, 7, -10, 1.4); treeBlob(scene, -11, -12, 1.6); palmTree(scene, 4.8, -5.2, .9); palmTree(scene, -5.5, -5.4, 1);
  // the houses across, dark, a few lit windows
  for (let i = 0; i < 6; i++) { const x = -14 + i * 5.5; scene.add(box(4.6, 3.2, 4, 0x3a3a44, x, 1.6, -17)); const rf = K.mesh(new T.ConeGeometry(3.4, 1.2, 4), K.mat(0x2a2024, { flatShading: true }), x, 3.8, -17); rf.rotation.y = PI / 4; rf.scale.set(1, 1, .85); scene.add(rf);
    if (i % 2) scene.add(K.mesh(new T.PlaneGeometry(.6, .6), new T.MeshBasicMaterial({ color: 0xffd8a0, toneMapped: false }), x + .8, 1.8, -14.99)); }
  // cars: my Myvi (grey) in bay 2, a white Myvi (Kak Ira's) in bay 4, a dark car at the end
  const c1 = myvi(0xa8acb2, false); c1.position.set(-1.9, 0, 1.2); c1.rotation.y = PI; scene.add(c1); scene.myCar = c1;
  const c2 = myvi(0xf2f2ee, false); c2.position.set(3.1, 0, 1.2); c2.rotation.y = PI; scene.add(c2); scene.iraCar = c2;
  const c3 = myvi(0x2a2e3a, false); c3.position.set(8.1, 0, 1.2); c3.rotation.y = PI; scene.add(c3);
  return scene; }

// ---------- the balai polis, 9:50 in the morning ----------
// references: a white two-storey station with a deep-blue fascia band and white BALAI POLIS letters, the PDRM crest, a blue
// lamp box reading POLIS, glass doors up a few steps with a steel rail, flagpoles (Jalur Gemilang, the police flag), a patrol car
// (white with the blue-and-red band), kerbs painted, a guard post and a boom gate, a low fence
function balaiDay() {
  const scene = new T.Scene(); scene.background = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6f9ed2'); gr.addColorStop(.6, '#c8dcee'); gr.addColorStop(1, '#eef0e6'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new T.Fog(0xdde6ee, 20, 60);
  scene.add(new T.HemisphereLight(0xe8f0ff, 0x6a6050, 1.2)); scene.add(new T.AmbientLight(0xfff4e6, .3));
  const sun = new T.DirectionalLight(0xfff0dc, 2.8); sun.position.set(6, 9, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 }); scene.add(sun);
  const asp = K.mesh(new T.PlaneGeometry(40, 30), new T.MeshStandardMaterial({ map: texRep(canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#5a5a5e'; c.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 4000; i++) { c.fillStyle = r() < .5 ? '#66666a' : '#4e4e52'; c.fillRect(r() * w, r() * h, 2, 2); } }), 10, 8), roughness: .85 }));
  asp.rotation.x = -PI / 2; asp.receiveShadow = true; scene.add(asp);
  // the forecourt paving in front of the building, the painted kerb (black-white)
  const pv = K.mesh(new T.PlaneGeometry(14, 4), new T.MeshStandardMaterial({ roughness: .7 }), 0, .012, -3.2); pv.rotation.x = -PI / 2; scene.add(pv); texOn(pv, PR.cobbleHD(), 5, 1.5, 0xd8d0c4);
  for (let i = 0; i < 28; i++) scene.add(box(.5, .14, .2, i % 2 ? 0x1a1a1a : 0xf2f2ee, -7 + i * .5 + .25, .07, -1.15));
  // the building: z -5.5 .. -10, facing +z
  const B = new T.Group(); B.position.set(0, 0, -7.5); scene.add(B); scene.balai = B;
  const WH = 0xf0eee8, NAVY = 0x16245a;
  B.add(box(14, 6.4, 4.5, WH, 0, 3.2, 0, { roughness: .8 })); B.add(box(14.4, .3, 4.9, 0xd8d6d0, 0, 6.5, 0));
  B.add(box(14.2, 1.1, .12, NAVY, 0, 5.55, 2.3)); B.add(box(14.2, .12, .14, 0xe8c040, 0, 4.95, 2.3));
  const sg = K.mesh(new T.PlaneGeometry(7.6, .8), new T.MeshStandardMaterial({ map: signTex(1400, 150, '#16245a', '#ffffff', [['BALAI POLIS SERI MELATI', .62, .54]]), roughness: .5, emissive: 0x0a1030, emissiveIntensity: .3 }), .8, 5.55, 2.37); B.add(sg);
  const cr = K.mesh(new T.CircleGeometry(.5, 32), new T.MeshStandardMaterial({ map: crestTex(), roughness: .4 }), -4.2, 5.55, 2.38); B.add(cr);
  // a blue band at ground floor height, the windows (dark glass, blinds), the entrance porch and glass doors up three steps
  B.add(box(14.2, .25, .1, NAVY, 0, 2.95, 2.29));
  const GL = K.mat(0x2a3a4a, { roughness: .08, metalness: .6 });
  for (const x of [-5.6, -4, 4, 5.6]) for (const y of [1.6, 4.1]) { B.add(box(1.2, 1.2, .06, 0x1a2230, x, y, 2.26, { roughness: .1, metalness: .5 })); for (let k = 0; k < 6; k++) B.add(box(1.1, .02, .02, 0xd8dce0, x, y - .5 + k * .2, 2.3)); }
  for (const x of [-1.6, 1.6, -.6, .6]) if (Math.abs(x) > 1) B.add(box(1.0, 1.2, .06, 0x1a2230, x * 1.5, 4.1, 2.26, { roughness: .1, metalness: .5 }));
  B.add(box(4.2, .2, 2.2, WH, 0, 3.4, 3.3)); for (const x of [-1.9, 1.9]) B.add(box(.3, 3.3, .3, WH, x, 1.65, 4.2));
  for (let i = 0; i < 3; i++) B.add(box(3.6, .16, .4, 0xc8c4bc, 0, .08 + i * .16, 3.9 - i * .35));
  B.add(box(4.0, .48, 1.15, 0xc8c4bc, 0, .24, 2.88));   // the porch slab at the top of the steps
  B.add(box(2.4, 2.4, .06, 0x1a2230, 0, 1.68, 2.3, { roughness: .05, metalness: .6 })); B.add(box(.05, 2.4, .08, 0xc8ccd2, 0, 1.68, 2.34, { metalness: .9 })); B.add(box(2.5, .08, .08, 0xc8ccd2, 0, 2.9, 2.34, { metalness: .9 }));
  scene.doorZ = -7.5 + 2.3;
  for (const s of [-1, 1]) { B.add(cyl(.025, .025, .9, 0xc8ccd2, s * 1.5, .95, 3.5, 8, { metalness: .9 })); B.add(cyl(.025, .025, .9, 0xc8ccd2, s * 1.5, .95, 4.1, 8, { metalness: .9 })); const rl = cyl(.025, .025, .7, 0xc8ccd2, s * 1.5, 1.4, 3.8, 8, { metalness: .9 }); rl.rotation.x = PI / 2; B.add(rl); }
  // the blue POLIS lamp box over the porch
  { const lb = new T.Group(); lb.position.set(0, 3.75, 4.3); B.add(lb); lb.add(box(1.3, .42, .3, 0x1a2a6a)); const f = K.mesh(new T.PlaneGeometry(1.2, .34), new T.MeshBasicMaterial({ map: signTex(512, 140, '#2a4ab8', '#ffffff', [['POLIS', .7, .55]]), toneMapped: false }), 0, 0, .16); lb.add(f); }
  // flagpoles: Jalur Gemilang and the police flag (blue with the crest)
  flagPole(scene, -6.2, -2.4, jalurTex(), 6.5); flagPole(scene, -4.9, -2.4, canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#16245a'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8c040'; c.beginPath(); c.arc(w / 2, h / 2, 40, 0, 7); c.fill(); c.fillStyle = '#c8202a'; c.fillRect(0, h - 14, w, 14); }), 6);
  // the guard post and boom gate at the right, a low fence with blue rails
  { const gp = new T.Group(); gp.position.set(7.8, 0, 1.5); scene.add(gp); gp.add(box(1.4, 2.5, 1.4, WH, 0, 1.25, 0)); gp.add(box(1.6, .15, 1.6, NAVY, 0, 2.55, 0)); gp.add(box(1.0, .8, .04, 0x1a2230, 0, 1.6, .71, { roughness: .1, metalness: .5 }));
    gp.add(box(.3, 1.0, .3, 0xd8d8d4, -1.0, .5, 1.0)); const bm = box(3.4, .08, .08, 0xf2f2ee, -2.7, .95, 1.0); gp.add(bm); for (let i = 0; i < 4; i++) gp.add(box(.35, .085, .085, 0xd82a2a, -1.5 - i * .8, .95, 1.0)); }
  for (let x = -12; x <= 5.5; x += 2) { scene.add(box(.08, 1.1, .08, 0xf0eee8, x, .55, 2.2)); } scene.add(box(17.6, .06, .06, NAVY, -3.2, 1.0, 2.2)); scene.add(box(17.6, .06, .06, NAVY, -3.2, .6, 2.2));
  // the patrol car (a white car with the blue band and POLIS), a second civilian car
  { const pc = bmw5(0xf4f4f2, true); pc.position.set(4.6, 0, -1.8); pc.rotation.y = -PI / 2; scene.add(pc); scene.patrol = pc;
    const band = new T.Mesh(new T.PlaneGeometry(3.6, .22), new T.MeshStandardMaterial({ map: canvasTex(512, 32, (c, w, h) => { c.fillStyle = '#16245a'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8202a'; c.fillRect(0, h * .7, w, h * .3); c.fillStyle = '#fff'; c.font = '900 22px Arial'; c.fillText('POLIS', w * .42, h * .62); }), roughness: .4 }));
    band.position.set(4.6, .72, -.85); scene.add(band); const lb = box(.9, .1, .22, 0x1a1a1a, 4.6, 1.52, -1.8); scene.add(lb); scene.add(box(.4, .09, .2, 0x2a4ad8, 4.4, 1.6, -1.8)); scene.add(box(.4, .09, .2, 0xd82a2a, 4.82, 1.6, -1.8)); }
  const mc = myvi(0xa8acb2, false); mc.position.set(-3.5, 0, 3.6); mc.rotation.y = -PI / 2 + .05; scene.add(mc); scene.myCar = mc;
  streetLamp(scene, -9, 3.6, 0xfff0d8, 0); treeBlob(scene, -10, -4, 1.4, 0x3a5a32); treeBlob(scene, 10.5, -5, 1.6, 0x3a5a32); palmTree(scene, 8.5, -4, 1.0);
  texWalk(B, (o, c, g, ty) => { if (ty === 'BoxGeometry' && c === WH && g.height > 3) texOn(o, PR.plasterHD('bp', '#f0eee8'), Math.max(g.width, g.depth) / 3, g.height / 3, 0xf8f6f0); });
  return scene; }

// ---------- Mak's dining room (day) with Izzah's bedroom door on the back wall ----------
const LW2 = (o, x, y, z) => { o.updateMatrixWorld(true); return o.localToWorld(V3(x, y, z)); };
function makDay5() { const scene = makDay(); scene.sheets.forEach(s => s.visible = false); scene.pen.visible = false; scene.file.visible = false;
  // Izzah's bedroom door on the left wall (x -4.14, z -.15), facing the dining room: frame, a hinged leaf (pivot at its edge), a handle; dark room behind
  const D = new T.Group(); D.position.set(-4.13, 0, -.15); D.rotation.y = PI / 2; scene.add(D);
  D.add(box(.06, 2.15, .14, 0x6a4a32, -.48, 1.075, 0)); D.add(box(.06, 2.15, .14, 0x6a4a32, .48, 1.075, 0)); D.add(box(1.02, .08, .14, 0x6a4a32, 0, 2.15, 0));
  D.add(K.mesh(new T.PlaneGeometry(.9, 2.1), new T.MeshBasicMaterial({ color: 0x2a1e18 }), 0, 1.05, .004));
  { const l = new T.PointLight(0xffd8b0, 0, 2.2, 1.6); l.position.set(0, 1.6, -.2); D.add(l); scene.doorLight = l; }
  const pv = new T.Group(); pv.position.set(.45, 0, .032); D.add(pv); const leaf = box(.9, 2.1, .04, 0x8a5a3a, -.45, 1.05, 0, { roughness: .5 }); pv.add(leaf); pv.add(cyl(.02, .02, .12, 0xd8b040, -.82, 1.0, .05, 8, { metalness: .9 }));
  texOn(leaf, PR.planksHD(), .6, 1.4, 0xd8b090); scene.door = pv;   // pv.rotation.y: 0 shut, +1.3 open into the dining room (hinge on the far side from the table)
  const ds = K.mesh(new T.PlaneGeometry(.22, .09), new T.MeshStandardMaterial({ map: signTex(256, 100, '#f6ece0', '#8a3a4a', [['IZZAH', .5, .55, 700]]) }), -.45, 1.6, .025); pv.add(ds);
  scene.doorAt = u => LW2(D, 0, 0, u);   // a point in front of the door, u metres into the room
  return scene; }

// ---------- props ----------
/** the pendrive: a small black body, a steel USB plug, a keyring loop */
function pendrive() { const g = new T.Group(); g.add(box(.045, .012, .018, 0x1a1a1c, 0, 0, 0, { roughness: .35 })); g.add(box(.016, .006, .013, 0xc8ccd2, .03, 0, 0, { metalness: .9, roughness: .2 }));
  g.add(box(.012, .013, .019, 0xc83a3a, -.02, 0, 0)); const r = K.mesh(new T.TorusGeometry(.006, .0015, 6, 12), K.mat(0xc8ccd2, { metalness: .9 }), -.03, 0, 0); r.rotation.y = PI / 2; g.add(r); return g; }
/** the SIM card: a white card with the gold contact pad; two halves so it can snap */
function simCard() { const g = new T.Group(), L = new T.Group(), R = new T.Group(); g.add(L, R); L.position.x = -.0001; R.position.x = .0001;
  L.add(box(.0075, .0008, .012, 0xf4f2ee, -.00375, 0, 0)); R.add(box(.0075, .0008, .012, 0xf4f2ee, .00375, 0, 0)); L.add(box(.004, .0009, .005, 0xd8b040, -.002, 0, .002, { metalness: .9 })); R.add(box(.003, .0009, .005, 0xd8b040, .0015, 0, .002, { metalness: .9 }));
  g.L = L; g.R = R; g.scale.setScalar(3.2); return g; }
/** a chat screen (WhatsApp-like, own design): name, subtitle, bubbles appear with u (0..1) */
function chatTex(name, sub, col, bubbles, u = 1, time = '9:50 PG', out = false) { return canvasTex(360, 720, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1a1f24'); g.addColorStop(1, '#0d1114'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#202c33'; c.fillRect(0, 0, w, 84); c.fillStyle = col; c.beginPath(); c.arc(48, 46, 22, 0, 7); c.fill(); c.fillStyle = '#e9edef'; c.font = '700 22px "Liberation Sans", sans-serif'; c.fillText(name, 82, 44); c.fillStyle = '#8696a0'; c.font = '15px "Liberation Sans", sans-serif'; c.fillText(sub, 82, 66);
  c.fillStyle = '#8696a0'; c.font = '14px "Liberation Sans", sans-serif'; c.textAlign = 'center'; c.fillText(time, w / 2, 120); c.textAlign = 'left';
  const B = bubbles.slice(0, Math.max(1, Math.round(u * bubbles.length))); let y = 150; c.font = '20px "Liberation Sans", sans-serif';
  for (const lines of B) { const bw = Math.max(...lines.map(s => c.measureText(s).width)) + 30, bh = 18 + lines.length * 26, x0 = out ? w - 16 - bw : 16; c.fillStyle = out ? '#005c4b' : '#202c33'; c.beginPath(); c.roundRect(x0, y, bw, bh, 12); c.fill(); c.fillStyle = '#e9edef'; lines.forEach((s, i) => c.fillText(s, x0 + 14, y + 32 + i * 26)); y += bh + 12; }
  c.fillStyle = '#202c33'; c.beginPath(); c.roundRect(12, h - 66, w - 24, 50, 25); c.fill(); c.fillStyle = '#8696a0'; c.font = '18px "Liberation Sans", sans-serif'; c.fillText('Taip mesej', 34, h - 35); }); }
const iraChatTex = () => chatTex('Din', 'dalam talian', '#3a6a8a', [['Din…'], ['jangan pergi balai esok.'], ['Aku tahu apa', 'Arif buat.'], ['Jumpa aku subuh.', 'Parking surau.']], 1, '12:11 PG', true);
const makMsgTex = u => chatTex('Mak', 'ibu mertua', '#6a3a7a', [['Jangan balik rumah', 'aku lagi.'], ['Baju kau…', 'aku dah bakar.']], u, '9:51 PG');
const arifMsgTex = u => chatTex('Arif', 'biras', '#8a1a2a', [['Reman empat hari, Din.'], ['Cukup masa aku jual', 'syarikat kau…', 'dan hilang.'], ['Kirim salam pada lokap.']], u, '9:53 PG');
/** the call screen with any name */
function callTo(name, mode = 'ring') { return canvasTex(360, 720, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#24182a'); g.addColorStop(1, '#0a080c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#9a3a4a'; c.beginPath(); c.arc(w / 2, 210, 70, 0, 7); c.fill(); c.fillStyle = '#f2ece4'; c.textAlign = 'center'; c.font = '700 34px "Liberation Sans", sans-serif'; c.fillText(name, w / 2, 330);
  c.fillStyle = mode === 'miss' ? '#ff6a5a' : '#b8c0c8'; c.font = '20px "Liberation Sans", sans-serif'; c.fillText(mode === 'ring' ? 'Memanggil…' : 'Tiada jawapan', w / 2, 366);
  c.fillStyle = '#e0443a'; c.beginPath(); c.arc(w / 2, 600, 38, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '700 30px "Liberation Sans", sans-serif'; c.fillText('✕', w / 2, 611); }); }
/** a gallery screen: deleting photos (u 0: the grid; 1: the grid empty, "Tiada foto") */
function galleryTex(u) { return canvasTex(360, 720, (c, w, h) => { c.fillStyle = '#0c0c0e'; c.fillRect(0, 0, w, h); c.fillStyle = '#e9edef'; c.font = '700 24px "Liberation Sans", sans-serif'; c.fillText('Galeri', 20, 50);
  const n = Math.round(6 * (1 - u)); for (let i = 0; i < n; i++) { const x = 14 + (i % 3) * 112, y = 80 + Math.floor(i / 3) * 112; c.fillStyle = ['#3a4a5a', '#5a4a3a', '#4a5a4a', '#3a3a4a', '#5a3a4a', '#4a4a3a'][i]; c.fillRect(x, y, 104, 104); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x + 24, y + 30, 56, 40); }
  if (u > .05 && u < .95) { c.fillStyle = 'rgba(20,20,24,.92)'; c.beginPath(); c.roundRect(40, 300, w - 80, 130, 16); c.fill(); c.fillStyle = '#e9edef'; c.textAlign = 'center'; c.font = '20px "Liberation Sans", sans-serif'; c.fillText('Padam 6 foto?', w / 2, 348); c.fillStyle = '#ff5a4a'; c.font = '700 22px "Liberation Sans", sans-serif'; c.fillText('PADAM', w / 2, 400); c.textAlign = 'left'; }
  if (u >= .95) { c.fillStyle = '#8696a0'; c.textAlign = 'center'; c.font = '20px "Liberation Sans", sans-serif'; c.fillText('Tiada foto', w / 2, 360); c.textAlign = 'left'; } }); }
/** Kak Ira's photo: Arif at the printer in his study, the fake bank letter coming out. Rendered from the real 3D cast (CLAUDE.md rule). */
let _printPhoto = null;
function printPhoto() { if (_printPhoto) return _printPhoto;
  const W = 360, H = 720, rt = new T.WebGLRenderTarget(W, H, { samples: 4 }); const sc = new T.Scene(); sc.background = new T.Color(0x1a1612);
  sc.add(new T.HemisphereLight(0xfff0dc, 0x3a2a20, .8)); const lamp = new T.PointLight(0xffd8a0, 6, 5, 1.6); lamp.position.set(.6, 1.7, .8); sc.add(lamp);
  const wall = K.mesh(new T.PlaneGeometry(4, 3), K.mat(0x4a3a30, { roughness: .9 }), 0, 1.4, -.7); sc.add(wall);
  sc.add(box(1.4, .05, .7, 0x3a2418, 0, .76, -.2)); const pr = new T.Group(); pr.position.set(.35, .79, -.25); sc.add(pr); pr.add(box(.46, .2, .36, 0xe8e8e4)); pr.add(box(.36, .02, .2, 0x2a2a2c, 0, .1, .08));
  const sh = fakeLetter(); sh.position.set(.35, .93, .0); sh.rotation.set(-.55, 0, 0); sh.scale.setScalar(.9); sc.add(sh);
  const a = arif(1); sc.add(a); P.reset(a); at(a, -.15, -.55, .35); a.updateMatrixWorld(true); reach(a, 'armL', V3(.3, .88, -.02)); reach(a, 'armR', LW(a, .1, .85, .3)); lookAt(a, V3(.35, .85, -.1), .8); smirk(a, .8);
  const cam = new T.PerspectiveCamera(40, W / H, .1, 20); cam.position.set(.9, 1.35, 1.6); cam.lookAt(.05, 1.0, -.3);
  const prev = K.renderer.getRenderTarget(); K.renderer.setRenderTarget(rt); K.renderer.render(sc, cam); K.renderer.setRenderTarget(prev);
  return (_printPhoto = rt.texture); }

// ================= Menantu Yang Dihina — Episod 5: the cold open (Mak's dining room, the flash-forward), the title, midnight, subuh at the surau =================
// Cinematic rules (as Ep3/Ep4): gliding cameras, shallow focus on the speaker, one subject per shot, cuts in the voice pauses.
const titleHTML5 = (T0, t0) => titleHTML4(T0, t0).replace('EPISOD 4', 'EPISOD 5');
// Mak's dining room: Mak at the head (seat 1, facing the room), Kak Ira at the end (seat 5, head down), Arif standing across the table
const MK = { A: [1.25, -1.0] };
function makCast(o = {}) { const scene = makDay5(), c = { scene }; c.m = makMertua(1); c.a = arif(1); c.i = iraBlack(); c.z = izzah(1); scene.add(c.m, c.a, c.i, c.z); c.z.visible = false;
  c.ph = phone5(o.tex === undefined ? iraChatTex() : o.tex, .22); scene.add(c.ph); c.tear = tears(scene, c.i.parts.head, 2, .012);
  { const f = new T.PointLight(0xfff0e0, 2.2, 4, 1.6); f.position.set(-.2, 1.9, .9); scene.add(f); } return c; }
/** one frame of the dining room. o.raise: Arif's phone up (0..1); o.free: characters posed by the shot itself */
function poseMak(c, T0, o = {}) { const fr = o.free || [], S0 = c.scene.seats;
  if (!fr.includes(c.m)) { const m = c.m; seat6(m, S0[1][0], S0[1][1], S0[1][2], CHAIR_TOP); sitLife(m, T0); P.brows(m, o.mBrow ?? .6); reach(m, 'armL', LW(m, .12, .82, .3)); reach(m, 'armR', LW(m, -.12, .82, .32)); lookAt(m, o.mLook || hd5(c.i), .6); }
  if (!fr.includes(c.i)) { const i = c.i; seat6(i, S0[5][0], S0[5][1], S0[5][2], CHAIR_TOP); sitLife(i, T0); P.brows(i, -.7); i.parts.head.rotation.x += o.iDown ?? .25; reach(i, 'armL', LW(i, .08, .6, .3)); reach(i, 'armR', LW(i, -.08, .6, .3)); }
  if (!fr.includes(c.a)) { const a = c.a, r = o.raise ?? 1; P.reset(a); at(a, MK.A[0], MK.A[1], yawTo2(MK.A, -1.2, -.75)); stand(a, T0, { sway: .3 }); smirk(a, o.smirk ?? .8); P.brows(a, .35); lookAt(a, o.aLook || hd5(c.i), .6);
    if (o.phone !== false) showPhone(a, c.ph, LW(a, .16, lerp(.95, 1.38, r), lerp(.22, .42, r)), o.phTo || hd5(c.i)); else c.ph.visible = false; }
  c.tear(T0, o.tear ?? .5); }
/** Mak's slap: the right hand up, then flat down on the glass at t1 */
function slapMak(m, T0, t0, t1) { const up = es(T0, t0, t1 - t0 - .06), dn = es(T0, t1 - .06, .07); const y = lerp(lerp(.82, 1.38, up), .8, dn);
  reach(m, 'armR', LW(m, -.2, y, lerp(.32, .52, up) - .08 * dn)); m.parts.torso.rotation.x += .12 * up; P.brows(m, .6 + .4 * up); m.parts.head.rotation.x -= .06 * up * (1 - dn) - .05 * dn; }
/** hold a phone in the right hand with its screen turned to `to`; the phone sits in front of the palm (never inside the hand) */
function showPhone(p, ph, w, to, off = .115) { holdObj(p, 'armR', w, ph); const d = to.clone().sub(ph.position).normalize(); ph.position.addScaledVector(d, off); ph.lookAt(to); }
const shake = (cam, T0, t, a = .012) => { const s = Math.exp(-Math.max(0, T0 - t) * 9) * (T0 > t ? 1 : 0); cam.position.x += Math.sin(T0 * 90) * a * s; cam.position.y += Math.cos(T0 * 77) * a * s; };

// 0. "Arif angkat telefon Kak Ira depan Mak." — Arif across the table lifts Kak Ira's phone, the chat lit on the screen; Mak and Kak Ira in the foreground blur
S(st => ({ caption: 'Arif angkat telefon Kak Ira…', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .7 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Arif angkat telefon Kak Ira…'], [1.5, 'Arif angkat telefon Kak Ira…<br>depan Mak.']]); poseMak(c, T0, { raise: es(T0, .15, .9), phTo: V3(-.9, 1.3, -.9) });
    const P0 = c.ph.position.clone(), F = FACE(c.a); glide(cam, k, [-.75, 1.42, -.55], [-.55, 1.42, -.35], P0.clone().lerp(F, .35).toArray(), P0.clone().lerp(F, .5).toArray(), P0); } };
} }));
// 1. "Isteri aku… jumpa pengemis tu subuh tadi." — Arif, close: the little chuckle, the phone held up like a trophy
S(st => ({ caption: '"Isteri aku…"', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Heh…"'], [3.0, '"Isteri aku…"'], [4.1, '"Isteri aku…<br>jumpa pengemis tu subuh tadi."']]); poseMak(c, T0, { aLook: hd5(c.m), phTo: V3(-.2, 1.2, -1.3) });
    const a = c.a; speak(a, T0, 2.6, 5.9); laughA(a, T0, 2.6, 3.05, .6); smirk(a, 1); P.brows(a, .5);
    closeCam3(cam, a, k, { d0: 1.5, d1: 1.3, side: 0, up: .02, drop: .1, yaw: .6 }); } };
} }));
// 2. "Mak tampar meja." — Mak at the head of the table: the hand up, then flat on the glass
S(st => ({ caption: 'Mak tampar meja.', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .6 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(36);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseMak(c, T0, { mBrow: .9 }); slapMak(c.m, T0, 6.45, 6.95);
    glide(cam, k, [-.2, 1.5, 1.45], [-.15, 1.45, 1.22], [0, .98, -1.2], [0, 1.0, -1.25], V3(0, 1.0, -1.3)); shake(cam, T0, 6.95, .02); } };
} }));
// 3. "Ira! Kau pun nak derhaka?!" — Mak, close, turned on Kak Ira
S(st => ({ caption: '"Ira!"', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Ira!"'], [9.0, '"Ira!<br>Kau pun nak derhaka?!"']]); poseMak(c, T0, { mBrow: 1 }); const m = c.m; speak(m, T0, 8.2, 10.2); m.parts.head.rotation.z += .03 * Math.sin(T0 * 4);
    reach(m, 'armR', LW(m, -.2, .86, .42)); closeCam3(cam, m, k, { d0: 1.45, d1: 1.25, side: -.2, up: -.02, drop: .08, yaw: -.5 }); } };
} }));
// 4. "Tapi Kak Ira simpan satu benda… yang Arif tak tahu." — Kak Ira, head down; her eyes lift to Arif for a moment, then down again; her hands close in her lap
S(st => ({ caption: 'Tapi Kak Ira simpan satu benda…', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3.2, bloom: .6 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Tapi Kak Ira simpan satu benda…'], [12.4, 'Tapi Kak Ira simpan satu benda…<br>yang Arif tak tahu.']]); const up = es(T0, 12.3, .5) * (1 - es(T0, 13.9, .5));
    poseMak(c, T0, { iDown: .25 - .3 * up, tear: .8 }); lookAt(c.i, hd5(c.a), .5 * up); P.brows(c.i, -.7 + .4 * up);
    closeCam3(cam, c.i, k, { d0: 1.2, d1: 1.0, side: .1, up: -.05, drop: .12, yaw: -.6 }); } };
} }));
// 5. TITLE — "Menantu Yang Dihina. Episod 5." — subuh: the surau car park, the lamps still on, the sky going orange behind the dome
S(st => ({ caption: '', noSafe: true, cine: { fstop: 3.2, bokehBoost: 2, bloom: 1.0 }, setup() { const scene = surauDawn(), cam = K.camera(40);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setCap(''); setT(titleHTML5(T0, 14.8), 1);
    glide(cam, k, [5.5, 4.2, 11.5], [4.6, 3.4, 10.2], [-1.2, 2.6, -8], [-1.4, 2.8, -8.5], V3(-1.5, 2.5, -8.5)); } };
} }));
// ---------- midnight: Mak's kitchen in the dark ----------
function kitCast() { const scene = makKitchen({ night: true }), c = { scene }; c.d = din(1); scene.add(c.d); c.ph = phone5(iraMsgTex(1), .6); scene.add(c.ph); return c; }
function poseKit(c, T0) { const d = c.d; P.reset(d); at(d, .25, -.45, 0); stand(d, T0, { sway: .2 }); P.brows(d, -.5); d.updateMatrixWorld(true); holdPhone(d, c.ph, .06, 1.08, .4); lookAt(d, c.ph.position, .9); }
// 6. "Tengah malam tadi… Kak Ira, isteri Arif, hantar mesej." — me in the dark kitchen, the moon at the window behind, the phone lighting my face
S(st => ({ caption: 'Tengah malam tadi…', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: 1.0 }, setup() { const c = kitCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Tengah malam tadi…'], [20.0, 'Kak Ira… isteri Arif…'], [21.5, 'Kak Ira… isteri Arif…<br>hantar mesej.']]); setScreen(c.ph, iraMsgTex(.34)); poseKit(c, T0);
    const F = FACE(c.d); glide(cam, k, [F.x + .55, F.y - .12, F.z + 1.9], [F.x + .35, F.y - .1, F.z + 1.45], F.clone().add(V3(0, -.2, 0)).toArray(), F.clone().add(V3(0, -.12, 0)).toArray(), F); } };
} }));
// 7. "Jangan pergi balai esok. Aku tahu apa Arif buat." — over my shoulder: the chat, one bubble after another
S(st => ({ caption: '"Jangan pergi balai esok."', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .9 }, setup() { const c = kitCast(), scene = c.scene, cam = K.camera(30), tx = [iraMsgTex(.34), iraMsgTex(.67), iraMsgTex(1)];
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Jangan pergi balai esok."'], [24.5, '"Jangan pergi balai esok.<br>Aku tahu apa Arif buat."']]); poseKit(c, T0); setScreen(c.ph, T0 < 22.85 ? tx[0] : T0 < 24.5 ? tx[1] : tx[2]);
    const H = c.ph.position.clone(), F = FACE(c.d); cam6(cam, H.clone().lerp(F, lerp(.64, .52, glideE(k))).add(V3(.1, .05, .03)), H, H); } };
} }));
// ---------- subuh: the surau car park ----------
const SU = { D: [-.3, 4.3], I: [.5, 4.3] };
function surauCast() { const scene = surauDawn(), c = { scene }; c.d = din(1); c.i = iraBlack(); scene.add(c.d, c.i); c.iph = phone5(printPhoto(), .35); scene.add(c.iph); c.iph.visible = false;
  { const kl = new T.PointLight(0xffc890, 5, 5, 1.5); kl.position.set(1.2, 2.3, 5.6); scene.add(kl); const fl = new T.PointLight(0xa8b8ff, 3.5, 5, 1.5); fl.position.set(-1.6, 1.9, 5.4); scene.add(fl); }
  c.pd = pendrive(); c.pd.scale.setScalar(1.4); scene.add(c.pd); c.pd.visible = false; c.tear = tears(scene, c.i.parts.head, 2, .012); return c; }
function poseSu(c, T0, o = {}) { const fr = o.free || [];
  if (!fr.includes(c.d)) { const d = c.d; P.reset(d); at(d, SU.D[0], SU.D[1], PI / 2 - .75); stand(d, T0, { sway: .25 }); P.brows(d, o.dBrow ?? -.35); lookAt(d, hd5(c.i), .45); }
  if (!fr.includes(c.i)) { const i = c.i; P.reset(i); at(i, SU.I[0], SU.I[1], -PI / 2 + .75); stand(i, T0, { sway: .2 }); P.brows(i, o.iBrow ?? -.5); lookAt(i, hd5(c.d), .4);
    if (!o.iArms) { reach(i, 'armL', LW(i, -.03, .98, .22)); reach(i, 'armR', LW(i, .03, .98, .22)); } }
  c.tear(T0, o.tear ?? 0); }
/** Kak Ira's whispering look: a glance over her shoulder now and then */
const glanceBack = (i, T0, t0) => { const g = es(T0, t0, .35) * (1 - es(T0, t0 + .9, .4)); i.parts.head.rotation.y -= .9 * g; };
// 8. "Subuh. Parking surau." — wide: the surau lit, the lamps, my car; me waiting alone under the lamp
S(st => ({ caption: 'Subuh.', noSafe: true, cine: { fstop: 2.6, bokehBoost: 2.4, bloom: 1.0 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(38);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Subuh.'], [27.4, 'Subuh.<br>Parking surau.']]); poseSu(c, T0, { free: [c.i] }); c.i.visible = false; lookAt(c.d, V3(4, 1.5, 6), .6);
    glide(cam, k, [1.6, 2.6, 9.6], [1.1, 1.9, 8.2], [-.6, 1.6, 1.0], [-.4, 1.4, 2.5], FACE(c.d)); } };
} }));
// 9. "Kak Ira datang… pakai tudung hitam, pandang belakang." — she comes across the car park from her car, quick, the black tudung, a look behind her
S(st => ({ caption: 'Kak Ira datang…', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .9 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Kak Ira datang…'], [30.2, 'Kak Ira datang…<br>pakai tudung hitam…'], [31.7, 'Pandang belakang.']]); poseSu(c, T0, { free: [c.i] });
    const i = c.i, u = es(T0, 28.5, 2.6), x = lerp(4.6, SU.I[0], u), z = lerp(5.2, SU.I[1], u); P.reset(i); at(i, x, z, lerp(-PI / 2 - .2, -PI / 2 + .75, es(T0, 30.9, .6))); stand(i, T0, { sway: .2 }); P.brows(i, -.55);
    walkBy(i, u * 4.2, .3, 1 - es(T0, 30.9, .4)); reach(i, 'armL', LW(i, -.03, .98, .22)); reach(i, 'armR', LW(i, .03, .98, .22)); glanceBack(i, T0, 31.8);
    const F = FACE(i); glide(cam, k, [-1.5, 1.62, 5.7], [-1.35, 1.6, 5.55], [x, 1.45, z], F.toArray(), F); } };
} }));
// 10. "Din," (psst) — Kak Ira, close, whispering, eyes darting to the surau door
S(st => ({ caption: '"Psst…"', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3.2, bloom: .8 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Psst…"'], [33.85, '"Din…"']]); poseSu(c, T0); speak(c.i, T0, 33.4, 35.0); glanceBack(c.i, T0, 34.4);
    closeCam3(cam, c.i, k, { d0: 1.2, d1: 1.05, side: .2, up: -.04, drop: .1 }); } };
} }));
// 11. "Surat bank hutang kau tu… palsu. Aku nampak Arif buat sendiri." — over my shoulder onto Kak Ira
S(st => ({ caption: '"Surat bank hutang kau tu…"', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: .8 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Surat bank hutang kau tu…"'], [37.0, '"Surat bank hutang kau tu…<br>palsu."'], [38.3, '"Aku nampak Arif…<br>buat sendiri."']]); poseSu(c, T0, { iBrow: -.7 }); speak(c.i, T0, 35.6, 39.9);
    closeCam3(cam, c.i, k, { d0: 1.35, d1: 1.15, side: .28, up: -.04, drop: .1 }); } };
} }));
// 12. "Dua juta tu… dia guna bayar hutang dia." — Kak Ira, close, the words hard to say
S(st => ({ caption: '"Dua juta tu…"', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3.2 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Dua juta tu…"'], [41.8, '"Dua juta tu…<br>dia guna bayar hutang dia."']]); poseSu(c, T0, { iBrow: -.8 }); speak(c.i, T0, 40.6, 43.0);
    closeCam3(cam, c.i, k, { d0: 1.1, d1: .95, side: .25, up: -.05, drop: .1 }); } };
} }));
// 13. "Aku tanya, 'Kenapa tak bagitahu Izzah?'" — me, close, confused
S(st => ({ caption: 'Aku tanya…', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3.2 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Aku tanya…'], [44.8, '"Kenapa tak bagitahu Izzah?"']]); poseSu(c, T0, { dBrow: -.7 }); c.d.parts.head.rotation.z += .06 * es(T0, 44.8, .5);
    closeCam3(cam, c.d, k, { d0: 1.2, d1: 1.05, side: -.2, up: -.04, drop: .1 }); } };
} }));
// 14. "Dia senyum pahit. Haih…" — Kak Ira: the bitter little smile, then the long breath out, the head drops
S(st => ({ caption: 'Dia senyum pahit.', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3.2, bloom: .7 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dia senyum pahit.'], [48.2, '"Haihh…"']]); poseSu(c, T0, { iBrow: -.9 }); const i = c.i; smirk(i, .45 * es(T0, 46.7, .5)); speak(i, T0, 48.2, 48.9);
    i.parts.head.rotation.x += .2 * es(T0, 48.2, .6); i.parts.torso.rotation.x += .05 * es(T0, 48.2, .6);
    closeCam3(cam, i, k, { d0: 1.05, d1: .92, side: .22, up: -.06, drop: .1 }); } };
} }));
// 15. "Izzah percaya Mak. Mak percaya Arif. Siapa nak percaya aku?" — wider two-shot, the surau lit behind us, then in on her
S(st => ({ caption: '"Izzah percaya Mak."', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .8 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Izzah percaya Mak."'], [50.6, '"Mak percaya Arif."'], [52.4, '"Siapa nak percaya aku?"']]); poseSu(c, T0, { iBrow: -.8, tear: .4 }); speak(c.i, T0, 49.1, 53.7);
    closeCam3(cam, c.i, k, { d0: 1.5, d1: 1.15, side: .12, up: -.03, drop: .1 }); } };
} }));
// 16. "Sepuluh tahun kahwin… dia tak pernah panggil nama aku. 'Perempuan tak guna' je." — Kak Ira, the tears come
S(st => ({ caption: '"Sepuluh tahun kahwin…"', noSafe: true, cine: { fstop: 1.2, bokehBoost: 3.4, bloom: .7 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Sepuluh tahun kahwin…"'], [55.9, '"Dia tak pernah…<br>panggil nama aku."'], [57.5, '"\'Perempuan tak guna\' je."']]); poseSu(c, T0, { iBrow: -1, tear: 1 }); speak(c.i, T0, 54.4, 59.0);
    c.i.parts.head.rotation.x += .08; closeCam3(cam, c.i, k, { d0: 1.05, d1: .88, side: .2, up: -.06, drop: .1 }); } };
} }));
// 17. "Pukul sepuluh kau masuk balai… kena reman." — over her shoulder onto me: the news lands
S(st => ({ caption: '"Pukul sepuluh…"', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Pukul sepuluh… kau masuk balai…"'], [61.5, '"Kena reman."']]); poseSu(c, T0, { dBrow: -.5 - .4 * es(T0, 61.6, .4) }); speak(c.i, T0, 59.5, 62.3);
    closeCam3(cam, c.d, k, { d0: 1.2, d1: 1.05, side: -.2, up: -.04, drop: .1 }); } };
} }));
// 18. "Masa kau dalam lokap… Arif jual saham syarikat kau." — Kak Ira, close, a look behind her first
S(st => ({ caption: '"Masa kau dalam lokap…"', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3.2 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Masa kau dalam lokap…"'], [64.3, '"Arif jual saham…<br>syarikat kau."']]); poseSu(c, T0, { iBrow: -.6 }); speak(c.i, T0, 62.6, 65.8); glanceBack(c.i, T0, 62.45);
    closeCam3(cam, c.i, k, { d0: 1.15, d1: 1.0, side: .2, up: -.05, drop: .1 }); } };
} }));
// 19. "Lepas tu dia lari." — me, close: the shock
S(st => ({ caption: '"Lepas tu dia lari."', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3.2 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseSu(c, T0, { dBrow: -.9 }); const d = c.d; d.parts.head.rotation.x -= .05 * es(T0, 66.6, .3); d.parts.eyes.forEach(e => e.scale.y *= 1 + .15 * es(T0, 66.6, .3));
    closeCam3(cam, d, k, { d0: 1.05, d1: .9, side: -.18, up: -.04, drop: .1 }); } };
} }));
// 20. "Dia tunjuk gambar dalam telefon. Arif… cetak surat palsu tu." — her phone held out to me; in on the photo: Arif at the printer, the letter coming out
S(st => ({ caption: 'Dia tunjuk gambar dalam telefon.', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .9 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dia tunjuk gambar dalam telefon.'], [70.3, 'Arif…'], [71.1, 'Arif… cetak surat palsu tu.']]); poseSu(c, T0, { iArms: true }); const i = c.i; c.iph.visible = true;
    i.updateMatrixWorld(true); const out = 1; showPhone(i, c.iph, LW(i, lerp(.1, .02, out), lerp(.98, 1.22, out), lerp(.22, .42, out)), FACE(c.d)); reach(i, 'armL', LW(i, -.06, .98, .2)); lookAt(i, c.iph.position, .4);
    lookAt(c.d, c.iph.position, .8); const H = c.iph.position.clone(), D = FACE(c.d), u = glideE(clamp((T0 - 68.2) / 3.2));
    const dr = H.clone().sub(D).setY(0).normalize(), rv = V3(dr.z, 0, -dr.x); cam6(cam, H.clone().lerp(D, lerp(.58, .4, u)).addScaledVector(rv, lerp(.26, .2, u)).add(V3(0, .1, 0)), H, H); } };
} }));
// 21. "Lepas tu dia salam aku. Cepat-cepat balik." — side-on: the handshake, quick; she turns and hurries back to her car
S(st => ({ caption: 'Lepas tu dia salam aku.', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .9 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Lepas tu dia salam aku.'], [74.6, 'Cepat-cepat balik.']]); const go = es(T0, 74.5, .5);
    poseSu(c, T0, { free: go > 0 ? [c.i] : [], iArms: true }); const d = c.d, i = c.i, M = V3((SU.D[0] + SU.I[0]) / 2, .98, SU.D[1] + .05), sh = es(T0, 72.9, .35) * (1 - es(T0, 74.2, .3)), bob = Math.sin(T0 * 9) * .012 * sh;
    reach(d, 'armR', V3(M.x - .035, lerp(.88, M.y, sh) + bob, M.z + .01 * sh)); d.parts.head.rotation.x += .06 * sh;
    if (go <= 0) { reach(i, 'armR', V3(M.x + .035, lerp(.88, M.y, sh) + bob, M.z - .0)); reach(i, 'armL', LW(i, -.06, .98, .2)); glanceBack(i, T0, 73.9); }
    else { const w = es(T0, 74.6, 1.4), x = lerp(SU.I[0], 2.6, w), z = lerp(SU.I[1], 4.9, w); P.reset(i); at(i, x, z, lerp(-PI / 2 + .75, PI / 2 + .3, es(T0, 74.5, .4))); stand(i, T0, { sway: .2 }); walkBy(i, w * 2.2, .32, 1); P.brows(i, -.5); reach(i, 'armL', LW(i, -.03, .98, .22)); reach(i, 'armR', LW(i, .03, .98, .22)); lookAt(d, hd5(i), .7); }
    const L = V3(.1, 1.2, 4.3).lerp(V3(1.0, 1.25, 4.6), es(T0, 74.6, 1.3)); cam6(cam, V3(lerp(.2, .9, es(T0, 74.6, 1.3)), 1.45, lerp(7.4, 7.6, glideE(k))), L, L); } };
} }));

// ================= Menantu Yang Dihina — Episod 5: the lawyer, then Mak's dining room (the humiliation) =================
// ---------- the lawyer's office ----------
function lawCast5() { const scene = lawyerOffice(), c = { scene }; c.l = lawyerDin(); seatIn(scene.chair, c.l); c.d = din(1); scene.add(c.d);
  // the front wall (the camera looks this way past me): plaster, the door, a certificate, a plant, a water dispenser
  const W = box(8, 3, .1, 0xe6e0d4, 0, 1.5, 2.4); scene.add(W); texOn(W, PR.plasterHD('lw2', '#e8e2d6'), 8 / 3, 1, 0xf4f0e8);
  scene.add(box(1.0, 2.15, .06, 0x5a3a22, -1.3, 1.075, 2.33)); scene.add(cyl(.02, .02, .12, 0xd8b040, -.92, 1.0, 2.28, 8, { metalness: .9 }));
  { const f = new T.Group(); f.position.set(.9, 1.7, 2.34); f.rotation.y = PI; scene.add(f); f.add(box(.6, .45, .03, 0xc8a050, 0, 0, 0, { metalness: .6 })); f.add(K.mesh(new T.PlaneGeometry(.52, .37), new T.MeshStandardMaterial({ map: signTex(512, 360, '#f6f0e0', '#2a2a2a', [['SIJIL AMALAN', .09, .3], ['PEGUAM BELA DAN PEGUAM CARA', .05, .5, 600], ['MALAYSIA', .06, .68]]) }), 0, 0, .018)); }
  { const p = new T.Group(); p.position.set(2.2, 0, 2.0); scene.add(p); p.add(cyl(.2, .16, .4, 0x8a5a3a, 0, .2, 0, 16)); for (let i = 0; i < 9; i++) { const l = K.mesh(new T.ConeGeometry(.08, .9, 6), K.mat(0x2a6a3a, { roughness: .8 }), Math.sin(i * 2.4) * .12, .8, Math.cos(i * 2.4) * .12); l.rotation.set(Math.cos(i * 2.4) * .4, 0, -Math.sin(i * 2.4) * .4); p.add(l); } }
  { const w = new T.Group(); w.position.set(-2.4, 0, 2.05); scene.add(w); w.add(box(.35, 1.0, .35, 0xe8eaec, 0, .5, 0)); w.add(cyl(.13, .13, .45, 0x9ac8e8, 0, 1.22, 0, 16, { transparent: true, opacity: .7, roughness: .1 })); }
  return c; }
function poseLaw5(c, T0, o = {}) { const l = c.l; P.reset(l); K.sit(l); l.position.y = l.baseY; life(l, T0, { look: .01 }); blink(l, T0, 4); P.brows(l, o.lBrow ?? .1); l.updateMatrixWorld(true);
  if (!o.lArms) { reach(l, 'armL', LW(l, .14, .82, .34)); reach(l, 'armR', LW(l, -.14, .82, .34)); } lookAt(l, hd5(c.d), .6);
  const d = c.d; P.reset(d); at(d, .15, .45, yawTo2([.15, .45], .6, -1.45)); stand(d, T0, { sway: .2 }); P.brows(d, o.dBrow ?? -.3); lookAt(d, hd5(l), .7); }
// 22. "Aku terus jumpa peguam." — the office, wide: the law reports, my lawyer at his desk, me standing in front of it
S(st => ({ caption: 'Aku terus jumpa peguam.', noSafe: true, cine: { fstop: 2.6, bokehBoost: 2.4, bloom: .7 }, setup() { const c = lawCast5(), scene = c.scene, cam = K.camera(38);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseLaw5(c, T0);
    glide(cam, k, [-1.6, 1.78, 2.05], [-1.4, 1.7, 1.8], [.35, 1.2, -.55], [.45, 1.2, -.7], V3(.5, 1.2, -1.0)); } };
} }));
// 23. "Dengan gambar ni, Tuan… laporan tu boleh runtuh." — my lawyer, close, a finger tapping the desk
S(st => ({ caption: '"Dengan gambar ni, Tuan…"', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = lawCast5(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Dengan gambar ni, Tuan…"'], [79.7, '"Laporan tu… boleh runtuh."']]); poseLaw5(c, T0, { lBrow: .4, lArms: true }); const l = c.l; speak(l, T0, 78.0, 81.1);
    const tp = Math.max(0, Math.sin(T0 * 7)) * .02 * es(T0, 79.8, .3); reach(l, 'armR', LW(l, -.1, .8 + tp, .4)); reach(l, 'armL', LW(l, .14, .82, .34));
    closeCam3(cam, l, k, { d0: 1.45, d1: 1.25, side: .32, up: -.02, drop: .1 }); } };
} }));
// 24. "Aku lega." — me, close, the breath out; the front wall and its door behind me
S(st => ({ caption: 'Aku lega.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = lawCast5(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseLaw5(c, T0, { dBrow: -.3 + .5 * es(T0, 82.1, .6) }); const d = c.d, r = es(T0, 82.1, .8); d.parts.torso.rotation.x -= .05 * r; d.parts.head.rotation.x -= .06 * r; smirk(d, .25 * r);
    const F = FACE(d); glide(cam, k, [1.15, 1.55, -.9], [1.0, 1.55, -.75], F.toArray(), F.toArray(), F); } };
} }));
// 25. "Tapi Kak Ira kena hantar gambar tu… hari ni." — my lawyer, one finger up
S(st => ({ caption: '"Tapi Kak Ira kena hantar gambar tu…"', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = lawCast5(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Tapi Kak Ira kena hantar gambar tu…"'], [86.4, '"Hari ni."']]); poseLaw5(c, T0, { lBrow: .6, lArms: true }); const l = c.l; speak(l, T0, 83.5, 87.2);
    const up = es(T0, 86.3, .4); reach(l, 'armR', LW(l, -.12, lerp(.82, 1.25, up), lerp(.34, .42, up))); reach(l, 'armL', LW(l, .14, .82, .34));
    closeCam3(cam, l, k, { d0: 1.3, d1: 1.1, side: .3, up: -.02, drop: .08 }); } };
} }));
// 26. "Aku telefon Kak Ira. Tak angkat." — at the office window, the phone at my ear… then the screen: Tiada jawapan
S(st => ({ caption: 'Aku telefon Kak Ira.', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .8 }, setup() { const c = lawCast5(), scene = c.scene, cam = K.camera(30), tx = [callTo('Kak Ira', 'ring'), callTo('Kak Ira', 'miss')], ph = phone5(tx[0], .3); scene.add(ph);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Aku telefon Kak Ira.'], [89.4, 'Tak angkat.']]); poseLaw5(c, T0); const d = c.d; P.reset(d); at(d, 2.4, -1.3, PI * .85); stand(d, T0, { sway: .2 }); P.brows(d, -.5 - .3 * es(T0, 89.4, .4));
    d.updateMatrixWorld(true); holdPhone(d, ph, .06, 1.08, .4); setScreen(ph, T0 > 89.3 ? tx[1] : tx[0]); lookAt(d, ph.position, .9);
    const H = ph.position.clone(), F = FACE(d); cam6(cam, H.clone().lerp(F, lerp(.62, .5, glideE(k))).add(V3(.12, .05, .0)), H, H); } };
} }));
// ---------- Mak's dining room ----------
// 27. "Rumah Mak. Arif dah tunggu… pegang telefon Kak Ira." — the room, wide; Arif standing with the phone, Mak at the head, Kak Ira small at the end
S(st => ({ caption: 'Rumah Mak.', noSafe: true, cine: { fstop: 2.6, bokehBoost: 2.4, bloom: .7 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(38);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Rumah Mak.'], [92.2, 'Arif dah tunggu…'], [93.5, 'Arif dah tunggu…<br>pegang telefon Kak Ira.']]); poseMak(c, T0, { raise: .35 + .4 * es(T0, 93.5, .8) });
    glide(cam, k, [.45, 1.85, 3.3], [.65, 1.7, 2.8], [.4, 1.05, -1.1], [.6, 1.15, -1.05], V3(1.1, 1.4, -1.0)); } };
} }));
// 28. "Isteri aku… jumpa pengemis subuh-subuh. Murah betul." — Arif, close, leaning toward his wife, the phone waggled at her
S(st => ({ caption: '"Heh…"', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Heh…"'], [95.8, '"Isteri aku…"'], [97.3, '"Isteri aku…<br>jumpa pengemis subuh-subuh."'], [99.0, '"Murah betul."']]); poseMak(c, T0, { raise: .8 + .05 * Math.sin(T0 * 5) });
    const a = c.a; speak(a, T0, 95.2, 100.1); laughA(a, T0, 95.2, 95.6, .6); smirk(a, 1); P.brows(a, .5 + .2 * es(T0, 99.0, .3)); a.parts.torso.rotation.x += .08 * es(T0, 98.8, .6);
    closeCam3(cam, a, k, { d0: 1.45, d1: 1.25, side: 0, up: .02, drop: .1, yaw: .6 }); } };
} }));
// 29. "Mak tampar meja." — from behind Kak Ira's shoulder: Mak's hand comes down on the glass
S(st => ({ caption: 'Mak tampar meja.', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .6 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseMak(c, T0, { mBrow: .9 }); slapMak(c.m, T0, 100.75, 101.3);
    glide(cam, k, [-.8, 1.45, .95], [-.7, 1.42, .8], [-.05, 1.02, -1.2], [0, 1.04, -1.25], V3(0, 1.0, -1.3)); shake(cam, T0, 101.3, .02); } };
} }));
// 30. "Aku besarkan kau, Ira… kau pilih pengemis?!" — Mak, close, finger at Kak Ira
S(st => ({ caption: '"Aku besarkan kau, Ira…"', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Aku besarkan kau, Ira…"'], [105.2, '"Kau pilih pengemis?!"']]); poseMak(c, T0, { mBrow: 1 }); const m = c.m; speak(m, T0, 103.0, 106.6);
    const pt = es(T0, 105.2, .3); reach(m, 'armR', LW(m, lerp(-.15, -.05, pt), lerp(.86, 1.12, pt), lerp(.4, .55, pt))); m.parts.head.rotation.z += .03 * Math.sin(T0 * 5);
    closeCam3(cam, m, k, { d0: 1.4, d1: 1.2, side: -.2, up: -.02, drop: .08, yaw: -.5 }); } };
} }));
// 31. "Arif tekan skrin." — over Arif's shoulder onto the phone: the gallery, the photos
S(st => ({ caption: 'Arif tekan skrin.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: .8 }, setup() { const c = makCast({ tex: galleryTex(0) }), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseMak(c, T0, { raise: .55 }); const a = c.a; a.updateMatrixWorld(true); showPhone(a, c.ph, LW(a, .1, 1.18, .36), FACE(a)); lookAt(a, c.ph.position, .8);
    const tap = es(T0, 107.35, .15) * (1 - es(T0, 107.6, .15)); reach(a, 'armL', LW(a, -.2, .95, .15).lerp(LW(a, .04, 1.0 + .04 * tap, .38), es(T0, 106.9, .4)));
    const H = c.ph.position.clone(), F = FACE(a), rt = LW(a, 1, 0, 0).sub(LW(a, 0, 0, 0)); cam6(cam, H.clone().lerp(F, lerp(.64, .54, glideE(k))).addScaledVector(rt, .1).add(V3(0, .05, 0)), H, H); } };
} }));
// 32. "Bukti? Dah padam. Macam hidup Din… kosong." — Arif, the phone turned to Kak Ira: the gallery emptying; the grin
S(st => ({ caption: '"Bukti?"', noSafe: true, cine: { fstop: 1.5, bokehBoost: 3 }, setup() { const c = makCast({ tex: galleryTex(0) }), scene = c.scene, cam = K.camera(32), tx = [0, .5, 1].map(galleryTex);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Bukti?"'], [109.9, '"Bukti? Dah padam."'], [110.9, '"Macam hidup Din…"'], [112.2, '"Kosong."']]); poseMak(c, T0, { raise: .85, phTo: hd5(c.i) }); setScreen(c.ph, T0 < 109.7 ? tx[0] : T0 < 110.5 ? tx[1] : tx[2]);
    const a = c.a; speak(a, T0, 108.6, 112.8); smirk(a, 1); P.brows(a, .55);
    closeCam3(cam, a, k, { d0: 1.7, d1: 1.45, side: .35, up: -.02, drop: .2, yaw: .15 }); } };
} }));
// 33. "Dia patahkan kad SIM." — close on Arif's hands: the SIM card bent in two
S(st => ({ caption: 'Dia patahkan kad SIM.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3.4, bloom: .6 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(30), sim = simCard(); sim.scale.setScalar(5); scene.add(sim);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseMak(c, T0, { phone: false }); const a = c.a; a.updateMatrixWorld(true); const M = LW(a, 0, 1.14, .36), sn = es(T0, 113.65, .12), r = LW(a, 1, 0, 0).sub(LW(a, 0, 0, 0));
    sim.position.copy(M); sim.rotation.set(PI / 2, a.rotation.y, 0); sim.L.rotation.z = .9 * sn; sim.R.rotation.z = -.9 * sn; sim.L.position.x = -.0001 - .003 * sn; sim.R.position.x = .0001 + .003 * sn;
    reach(a, 'armR', M.clone().addScaledVector(r, .11).add(V3(0, -.03, 0))); reach(a, 'armL', M.clone().addScaledVector(r, -.11).add(V3(0, -.03, 0))); lookAt(a, M, .8);
    const fw = LW(a, 0, 0, 1).sub(LW(a, 0, 0, 0)); cam6(cam, M.clone().addScaledVector(fw, lerp(1.3, 1.15, glideE(k))).add(V3(0, .3, 0)).addScaledVector(r, -.15), M, M); shake(cam, T0, 113.75, .006); } };
} }));
// 34. "Mulai hari ni… kau tak payah pegang telefon." — over Kak Ira's shoulder: Arif lets the two halves drop on the table in front of her
S(st => ({ caption: '"Mulai hari ni…"', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Mulai hari ni…"'], [116.2, '"Mulai hari ni…<br>kau tak payah pegang telefon."']]); poseMak(c, T0, { phone: false, aLook: hd5(c.i) }); const a = c.a; speak(a, T0, 115.1, 117.9); smirk(a, 1); P.brows(a, .45);
    const F = FACE(a), I = FACE(c.i), dir = F.clone().sub(I).setY(0).normalize(), r = V3(dir.z, 0, -dir.x), u = glideE(k);
    cam6(cam, I.clone().addScaledVector(dir, lerp(-.55, -.45, u)).addScaledVector(r, .32).add(V3(0, .14, 0)), F.clone().add(V3(0, -.1, 0)), F); } };
} }));
// 35. "Mak angguk. 'Bagus, Arif. Ajar sikit bini kau ni.'" — Mak, the slow nod, the pleased look up at Arif
S(st => ({ caption: 'Mak angguk.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Mak angguk.'], [120.1, '"Bagus, Arif."'], [121.2, '"Bagus, Arif.<br>Ajar sikit bini kau ni."']]); poseMak(c, T0, { phone: false, mLook: hd5(c.a), mBrow: .3 }); const m = c.m;
    m.parts.head.rotation.x += .16 * Math.max(0, Math.sin((T0 - 118.5) * 5)) * (T0 > 118.5 && T0 < 119.8 ? 1 : 0); smirk(m, .7); speak(m, T0, 120.0, 122.6);
    closeCam3(cam, m, k, { d0: 1.45, d1: 1.25, side: .25, up: -.02, drop: .08, yaw: .35 }); } };
} }));
// 36. "Mak gelak. 'Pengemis tu nak selamatkan kau? Dia sendiri nak masuk lokap!'" — Mak laughing, head back, then the jab at Kak Ira
S(st => ({ caption: 'Mak gelak.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Mak gelak.'], [124.0, '"Hahaha!"'], [124.95, '"Pengemis tu nak selamatkan kau?"'], [127.0, '"Dia sendiri…<br>nak masuk lokap!"']]); poseMak(c, T0, { phone: false, mBrow: .5 }); const m = c.m;
    laughA(m, T0, 123.95, 124.9, 1.1); m.parts.head.rotation.x -= .12 * Math.sin(PI * clamp((T0 - 123.95) / .95)) * (T0 > 123.95 && T0 < 124.9 ? 1 : 0); speak(m, T0, 124.9, 128.4); smirk(m, .8);
    const pt = es(T0, 127.0, .3); reach(m, 'armR', LW(m, lerp(-.12, -.02, pt), lerp(.82, 1.05, pt), lerp(.32, .52, pt)));
    closeCam3(cam, m, k, { d0: 1.35, d1: 1.15, side: -.15, up: -.02, drop: .08, yaw: -.4 }); } };
} }));
// 37. "Arif sengih. 'Lokap pun terlalu mewah untuk dia, Mak. Patutnya tidur dalam longkang.'" — Arif, the grin, the chuckle, to Mak
S(st => ({ caption: 'Arif sengih.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Arif sengih.'], [130.2, '"Hehe…"'], [130.85, '"Lokap pun terlalu mewah…<br>untuk dia, Mak."'], [133.2, '"Patutnya tidur…<br>dalam longkang."']]); poseMak(c, T0, { phone: false, aLook: hd5(c.m) }); const a = c.a;
    smirk(a, 1); laughA(a, T0, 130.2, 130.8, .8); speak(a, T0, 130.8, 134.9); P.brows(a, .5); reach(a, 'armR', LW(a, .2, .92, .12)); a.parts.torso.rotation.z += .04;
    closeCam3(cam, a, k, { d0: 1.45, d1: 1.25, side: 0, up: .02, drop: .1, yaw: .65 }); } };
} }));
// ---------- Izzah at her door ----------
const doorU = (scene, T0, t0, t1) => { const o = es(T0, t0, .7) * (1 - es(T0, t1, .35)); scene.door.rotation.y = 1.3 * o; scene.doorLight.intensity = 1.5 * o; return o; };
function poseIzz(c, T0, o = {}) { const z = c.z, sc = c.scene; z.visible = true; const P0 = sc.doorAt(o.u ?? .5); P.reset(z); at(z, P0.x, P0.z, o.ry ?? PI / 2); stand(z, T0, { sway: .2 }); P.brows(z, o.brow ?? -.6); reach(z, 'armL', LW(z, -.03, .98, .2)); reach(z, 'armR', LW(z, .03, .98, .2)); }
// 38. "Izzah keluar bilik. 'Kak… betul ke?'" — her door opens; Izzah in the doorway, looking at her sister
S(st => ({ caption: 'Izzah keluar bilik.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: .7 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Izzah keluar bilik.'], [137.5, '"Kak…"'], [138.6, '"Kak… betul ke?"']]); poseMak(c, T0, { phone: false }); const op = doorU(scene, T0, 135.4, 999), w = es(T0, 135.9, 1.0);
    poseIzz(c, T0, { u: lerp(-.1, .5, w) }); const z = c.z; if (w < 1) walkBy(z, w * .6, .25, 1 - w); reach(z, 'armL', LW(z, -.03, .98, .2)); reach(z, 'armR', LW(z, .03, .98, .2)); lookAt(z, hd5(c.i), .6 * es(T0, 136.8, .5)); speak(z, T0, 137.5, 139.4); z.visible = op > .15;
    const F = FACE(z); glide(cam, k, [-1.35, 1.55, 1.25], [-1.6, 1.55, 1.0], [-3.8, 1.35, -.15], F.toArray(), F); } };
} }));
// 39. "Mak jerkah. 'Masuk bilik! Jangan jadi bodoh macam kakak kau!'" — Mak, twisted round in her chair, the finger at the door
S(st => ({ caption: 'Mak jerkah.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Mak jerkah.'], [141.3, '"Masuk bilik!"'], [142.3, '"Jangan jadi bodoh…<br>macam kakak kau!"']]); poseMak(c, T0, { phone: false, mBrow: 1, mLook: V3(-3.7, 1.55, -.15) }); doorU(scene, T0, -9, 999); poseIzz(c, T0);
    const m = c.m; m.parts.torso.rotation.y -= .35; speak(m, T0, 140.2, 143.9); const pt = es(T0, 141.3, .25); reach(m, 'armR', LW(m, lerp(-.15, -.3, pt), lerp(.85, 1.15, pt), lerp(.35, .5, pt)));
    closeCam3(cam, m, k, { d0: 1.4, d1: 1.2, side: .15, up: -.02, drop: .08, yaw: -.25 }); } };
} }));
// 40. "Esok kau pergi mahkamah. Cerai dengan pengemis tu. Mak carikan laki kaya… macam Arif." — Mak, close; at "macam Arif" her eyes go to him, proud
S(st => ({ caption: '"Esok kau pergi mahkamah."', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Esok kau pergi mahkamah."'], [145.7, '"Cerai dengan pengemis tu."'], [147.4, '"Mak carikan laki kaya…"'], [149.0, '"Mak carikan laki kaya…<br>macam Arif."']]);
    const toA = es(T0, 148.9, .5); poseMak(c, T0, { phone: false, mBrow: .8 - .5 * toA, mLook: V3(-3.7, 1.55, -.15).lerp(hd5(c.a), toA) }); doorU(scene, T0, -9, 999); poseIzz(c, T0); const m = c.m; m.parts.torso.rotation.y -= .25 * (1 - toA); speak(m, T0, 144.4, 149.8); smirk(m, .8 * toA);
    closeCam3(cam, m, k, { d0: 1.35, d1: 1.15, side: -.1, up: -.02, drop: .08, yaw: lerp(-.25, .25, toA) }); } };
} }));
// 41. "Izzah… masuk bilik." — Izzah turns, head down, back into the dark; the door shuts
S(st => ({ caption: 'Izzah… masuk bilik.', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .6 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseMak(c, T0, { phone: false, mLook: V3(-3.7, 1.55, -.15) }); const w = es(T0, 150.4, 1.5), op = doorU(scene, T0, -9, 151.5);
    poseIzz(c, T0, { u: lerp(.5, -.25, w), ry: lerp(PI / 2, -PI / 2, es(T0, 150.3, .5)), brow: -.9 }); const z = c.z; z.parts.head.rotation.x += .25; walkBy(z, w * .8, .25, w > 0 && w < 1 ? 1 : 0); reach(z, 'armL', LW(z, -.03, .98, .2)); reach(z, 'armR', LW(z, .03, .98, .2)); const uu = lerp(.5, -.25, w); if (!z._dk) { z.traverse(m => { if (m.material && m.material.color) { m.material = m.material.clone(); m._c0 = m.material.color.clone(); } }); z._dk = 1; } const q = Math.min(1, Math.max(0, (.5 - w) / .38)), dk = .04 + .96 * q * q * (3 - 2 * q); z.traverse(m => { if (m._c0) m.material.color.copy(m._c0).multiplyScalar(dk); }); z.visible = uu > .12;
    glide(cam, k, [-.9, 1.55, 1.7], [-1.1, 1.55, 1.5], [-3.8, 1.2, -.15], [-3.9, 1.2, -.15], V3(-3.7, 1.3, -.15)); } };
} }));

// ================= Menantu Yang Dihina — Episod 5: 9:50, in front of the balai (the messages, the pendrive, the cliffhanger) =================
const BA = { D: [-.6, .6] };
function balaiCast() { const scene = balaiDay(), c = { scene }; c.d = din(1); scene.add(c.d); c.ph = phone5(makMsgTex(.5), .3); scene.add(c.ph); c.ph.visible = false;
  c.pd = pendrive(); c.pd.scale.setScalar(2.2); scene.add(c.pd); c.pd.visible = false; c.cop = polis(1); scene.add(c.cop); c.cop.visible = false;
  { const f = new T.PointLight(0xfff2e0, 2.2, 4, 1.6); f.position.set(.2, 2.0, 2.2); scene.add(f); } return c; }
function poseBa(c, T0, o = {}) { const d = c.d; P.reset(d); at(d, BA.D[0], BA.D[1], o.ry ?? PI + .35); stand(d, T0, { sway: .2 }); P.brows(d, o.brow ?? -.45); d.updateMatrixWorld(true);
  if (o.phone) { c.ph.visible = true; holdPhone(d, c.ph, .06, 1.08, .4); lookAt(d, c.ph.position, .9); } }
// 42. "Pukul sembilan lima puluh. Depan balai." — the station, wide, in the morning sun; me small at the fence, looking up at the doors
S(st => ({ caption: 'Pukul 9:50.', noSafe: true, cine: { fstop: 3.0, bokehBoost: 2, bloom: .8 }, setup() { const c = balaiCast(), scene = c.scene, cam = K.camera(56);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Pukul 9:50.'], [154.3, 'Pukul 9:50.<br>Depan balai.']]); poseBa(c, T0, { ry: PI }); lookAt(c.d, V3(0, 2.2, -5.2), .6);
    glide(cam, k, [.5, 1.45, 9.2], [.25, 1.65, 8.5], [.1, 2.55, -6], [0, 2.45, -6], V3(-.6, 1.5, .6)); } };
} }));
// 43. "Telefon bergetar. Mesej dari Mak." — me, the phone buzzing in my hand, I bring it up
S(st => ({ caption: 'Telefon bergetar.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: .7 }, setup() { const c = balaiCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Telefon bergetar.'], [157.0, 'Mesej dari Mak.']]); setScreen(c.ph, makMsgTex(0)); poseBa(c, T0, { phone: true }); const bz = T0 > 155.6 && T0 < 156.5 ? Math.sin(T0 * 120) * .004 : 0; c.ph.position.x += bz;
    closeCam3(cam, c.d, k, { d0: 1.35, d1: 1.15, side: .25, up: -.06, drop: .14 }); } };
} }));
// 44. "Jangan balik rumah aku lagi. Baju kau… aku dah bakar." — over my shoulder: Mak's message, one bubble, then the next
S(st => ({ caption: '"Jangan balik rumah aku lagi."', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .8 }, setup() { const c = balaiCast(), scene = c.scene, cam = K.camera(30), tx = [makMsgTex(.5), makMsgTex(1)];
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Jangan balik rumah aku lagi."'], [161.2, '"Baju kau…"'], [162.2, '"Baju kau…<br>aku dah bakar."']]); poseBa(c, T0, { phone: true }); setScreen(c.ph, T0 < 161.2 ? tx[0] : tx[1]);
    const H = c.ph.position.clone(), F = FACE(c.d); cam6(cam, H.clone().lerp(F, lerp(.64, .52, glideE(k))).add(V3(.1, .05, .02)), H, H); } };
} }));
// 45. "Aku seluk poket… ada sesuatu." — the phone away; my hand into my trouser pocket; the frown
S(st => ({ caption: 'Aku seluk poket…', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3 }, setup() { const c = balaiCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Aku seluk poket…'], [166.1, 'Ada sesuatu.']]); poseBa(c, T0, { brow: -.4 - .4 * es(T0, 166.2, .4) }); const d = c.d, inP = es(T0, 164.3, .6);
    reach(d, 'armR', LW(d, lerp(.24, .2, inP), lerp(.86, .8, inP), lerp(.02, .06, inP))); d.parts.head.rotation.x += .25 * es(T0, 166.0, .5); d.parts.head.rotation.y -= .2 * es(T0, 166.0, .5);
    closeCam3(cam, d, k, { d0: 1.7, d1: 1.45, side: .35, up: -.25, drop: .45 }); } };
} }));
// 46. "Pendrive." — my open palm: a small black pendrive with a red cap
S(st => ({ caption: 'Pendrive.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3.4, bloom: .7 }, setup() { const c = balaiCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseBa(c, T0, { brow: -.8 }); const d = c.d; d.updateMatrixWorld(true); const W = LW(d, .14, 1.18, .4); holdObj(d, 'armR', W, c.pd); c.pd.visible = true; c.pd.position.y += .13; c.pd.rotation.set(0, d.rotation.y + .6, .3); lookAt(d, c.pd.position, .9);
    const H = c.pd.position.clone(), F = FACE(d), rt = LW(d, 1, 0, 0).sub(LW(d, 0, 0, 0)), fw = LW(d, 0, 0, 1).sub(LW(d, 0, 0, 0)); cam6(cam, H.clone().addScaledVector(rt, .25).addScaledVector(fw, lerp(1.75, 1.55, glideE(k))).add(V3(0, .12, 0)), H.clone().lerp(F, .22), H); } };
} }));
// 47. "Masa salam subuh tadi… Kak Ira selit dalam tangan aku." — back at subuh, close on the handshake: the pendrive pressed into my palm
S(st => ({ caption: 'Masa salam subuh tadi…', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3.4, bloom: 1.0 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Masa salam subuh tadi…'], [172.1, 'Kak Ira selit…<br>dalam tangan aku.']]); poseSu(c, T0, { iArms: true }); const d = c.d, i = c.i, M = V3((SU.D[0] + SU.I[0]) / 2, .98, SU.D[1] + .05);
    reach(d, 'armR', V3(M.x - .035, M.y, M.z + .01)); reach(i, 'armR', V3(M.x + .035, M.y, M.z)); reach(i, 'armL', LW(i, -.24, .88, .04)); c.pd.visible = true; c.pd.scale.setScalar(3.0); const sl = es(T0, 172.4, .8);
    c.pd.position.set(M.x + lerp(.06, -.02, sl), M.y + .075, M.z + .03); c.pd.rotation.set(0, .3, 0);
    cam6(cam, M.clone().add(V3(.1, .8, 1.4 - .12 * glideE(k))), M.clone().add(V3(0, .02, 0)), M.clone().add(V3(0, .07, 0))); } };
} }));
// 48. "Satu lagi mesej. Dari Arif." — the pendrive in my fist, the phone up again: a message from Arif
S(st => ({ caption: 'Satu lagi mesej.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3 }, setup() { const c = balaiCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Satu lagi mesej.'], [176.4, 'Dari Arif.']]); setScreen(c.ph, arifMsgTex(0)); poseBa(c, T0, { phone: true, brow: -.6 });
    closeCam3(cam, c.d, k, { d0: 1.25, d1: 1.05, side: -.25, up: -.06, drop: .14 }); } };
} }));
// 49. (Arif's laugh) — at Mak's, Arif at the table typing, laughing at his own message
S(st => ({ caption: '"Hahaha!"', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = makCast({ tex: arifMsgTex(1) }), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseMak(c, T0, { raise: .5, phTo: V3(.7, 1.6, .9) }); const a = c.a; a.updateMatrixWorld(true); showPhone(a, c.ph, LW(a, .1, 1.12, .34), FACE(a)); lookAt(a, c.ph.position, .5);
    laughA(a, T0, 178.0, 179.15, 1.2); a.parts.head.rotation.x -= .1 * Math.sin(PI * clamp((T0 - 178.0) / 1.15)) * (T0 > 178 && T0 < 179.15 ? 1 : 0); smirk(a, 1);
    closeCam3(cam, a, k, { d0: 1.35, d1: 1.2, side: 0, up: .02, drop: .12, yaw: .6 }); } };
} }));
// 50. "Reman empat hari, Din. Cukup masa aku jual syarikat kau… dan hilang." — over my shoulder: Arif's message
S(st => ({ caption: '"Reman empat hari, Din."', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .8 }, setup() { const c = balaiCast(), scene = c.scene, cam = K.camera(30), tx = [1 / 3, 2 / 3].map(arifMsgTex);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Reman empat hari, Din."'], [181.5, '"Cukup masa aku jual syarikat kau…"'], [184.2, '"Dan hilang."']]); poseBa(c, T0, { phone: true, brow: -.8 }); setScreen(c.ph, T0 < 181.5 ? tx[0] : tx[1]);
    const H = c.ph.position.clone(), F = FACE(c.d); cam6(cam, H.clone().lerp(F, lerp(.62, .5, glideE(k))).add(V3(.1, .05, .02)), H, H); } };
} }));
// 51. "…dan hilang. Kirim salam pada lokap." — my face: the jaw sets; the phone lowered
S(st => ({ caption: '"Dan hilang."', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3.2 }, setup() { const c = balaiCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Dan hilang."'], [185.6, '"Kirim salam pada lokap."']]); setScreen(c.ph, arifMsgTex(1)); poseBa(c, T0, { phone: true, brow: -1 }); const d = c.d; d.parts.head.rotation.x -= .05 * es(T0, 185.8, .6);
    closeCam3(cam, d, k, { d0: 1.1, d1: .92, side: .2, up: -.03, drop: .1 }); } };
} }));
// 52. "Apa dalam pendrive tu… dan sempat ke aku buka… sebelum pintu lokap tertutup?" — behind me, the pendrive in my fist; the balai doors open and a policeman steps out, looking for me
S(st => ({ caption: 'Apa dalam pendrive tu…', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .8 }, setup() { const c = balaiCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Apa dalam pendrive tu…'], [189.9, 'Dan sempat ke aku buka…'], [191.6, 'Sebelum pintu lokap…<br>tertutup?']]); poseBa(c, T0, { ry: PI, brow: -.8 }); const d = c.d;
    d.updateMatrixWorld(true); holdObj(d, 'armR', LW(d, .34, .92, .02), c.pd); c.pd.visible = true; c.pd.scale.setScalar(3.0); c.pd.position.y += .11; lookAt(d, V3(0, 1.6, -5.0), .6);
    const p = c.cop, w = es(T0, 190.6, 1.8); p.visible = T0 > 190.4; P.reset(p); at(p, lerp(.0, -.2, w), lerp(-5.05, -4.55, w), .1, .48); stand(p, T0, { sway: .2 }); walkBy(p, w * .8, .25, w < 1 ? 1 : 0); lookAt(p, hd5(d), .7);
    glide(cam, k, [-1.45, 1.55, 3.5], [-1.3, 1.6, 3.1], [-.15, 1.15, -4.5], [-.2, 1.45, -4.3], V3(-.2, 1.9, -4.6)); } };
} }));
