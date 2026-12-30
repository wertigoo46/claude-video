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
