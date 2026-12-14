/* HIGH-POLY style patch: runs before the episode's shots. Raises segment counts, rounds box edges,
   turns off flat shading and sharpens shadows, without touching studio3d/kit.js. */
(() => {
  const T = THREE, V = new T.Vector3(), N = new T.Vector3();
  const up = (n, mul, min, keep = 4) => (n == null ? min : n <= keep ? n : Math.max(Math.round(n * mul), min));
  // rounded box (from three/examples RoundedBoxGeometry, simplified UVs kept from the box)
  const OBox = T.BoxGeometry;
  class RBox extends OBox {
    constructor(w, h, d, r) {
      const s = 5; super(1, 1, 1, s, s, s);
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
      return new RBox(w, h, d, Math.min(m * .14, .05));
    }
  };
  const OC = T.CylinderGeometry;
  T.CylinderGeometry = class extends OC { constructor(a, b, h, rs, hs, o, ts, tl) { super(a, b, h, up(rs, 4, 40), hs, o, ts, tl); } };
  const OCo = T.ConeGeometry;
  T.ConeGeometry = class extends OCo { constructor(r, h, rs, hs, o, ts, tl) { super(r, h, up(rs, 4, 40), hs, o, ts, tl); } };
  const OS = T.SphereGeometry;
  T.SphereGeometry = class extends OS { constructor(r, ws, hs, a, b, c, d) { super(r, up(ws, 3, 48, 2), up(hs, 3, 32, 1), a, b, c, d); } };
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
  // crisper shadows
  const R = T.WebGLRenderer.prototype, render = R.render;
  R.render = function (scene, cam) {
    if (!scene.__hp) {
      scene.__hp = 1;
      scene.traverse(o => { if (o.isLight && o.castShadow && o.shadow && o.shadow.mapSize.x < 4096) {
        o.shadow.mapSize.set(4096, 4096); if (o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } } });
    }
    return render.call(this, scene, cam);
  };
})();
