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


