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
