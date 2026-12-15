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
