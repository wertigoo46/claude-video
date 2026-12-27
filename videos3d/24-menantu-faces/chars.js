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
