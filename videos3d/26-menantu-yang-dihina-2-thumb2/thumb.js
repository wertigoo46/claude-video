// ---------- TikTok cover v2 (the exclusive one), Menantu Yang Dihina Episod 2: layers composited by thumb2post.py ----------
// shots 0-2: the cast on a keyable green backdrop (lens pass off), lit gold from the key side and crimson from behind;
// shot 3: the plate, the wedding hall toward the pelamin with the cast cleared, deep bokeh; shot 4: RM2 JUTA in solid 3D gold.
function tstudio(o = {}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x00ff00);
  scene.add(new T.AmbientLight(0x6a5a70, o.amb ?? .24));
  const key = new T.DirectionalLight(0xffcf96, o.key ?? 2.4); key.position.set(o.kx ?? -3, 2.4, 3.6); scene.add(key);
  const rim = new T.DirectionalLight(0xff3a48, o.rim ?? 2.6); rim.position.set(4, 2.6, -3); scene.add(rim);
  const rim2 = new T.DirectionalLight(0xffb060, 1.5); rim2.position.set(-4, 2, -3); scene.add(rim2);
  return scene;
}
// 0. Arif: the smirk, chin up, the surat kuasa held up beside his face
S(st => ({ caption: '', cine: false, setup() {
  const scene = tstudio({ key: 2.6, amb: .15, kx: -3.4 }), cam = K.camera(24), a = arif(1), doc = suratKuasa(); scene.add(a, doc); at(a, 0, 0, 0);
  return { scene, camera: cam, update() {
    P.reset(a); a.updateMatrixWorld(true); reach(a, 'armR', LW(a, .2, .9, .05));
    const dh = LW(a, -.27, 1.42, .32); holdObj(a, 'armL', dh, doc); doc.position.copy(dh).add(V3(0, .15, .02)); doc.rotation.set(-.05, .22, .1);
    smirk(a, 1); P.brows(a, .45); a.parts.head.rotation.set(-.1, .12, .05);
    camTo(cam, [.15, 1.55, 4.2], [-.1, 1.45, 0]); } };
} }));
// 1. Mak: arms folded, chin up, the sneer
S(st => ({ caption: '', cine: false, setup() {
  const scene = tstudio(), cam = K.camera(24), m = makMertua(1); scene.add(m); at(m, 0, 0, .35);
  return { scene, camera: cam, update() {
    P.reset(m); stand(m, 1, { arms: true }); m.updateMatrixWorld(true); reach(m, 'armL', LW(m, .14, 1.12, .2)); reach(m, 'armR', LW(m, -.14, 1.1, .21));
    P.brows(m, .6); smirk(m, .6); m.parts.head.rotation.set(-.12, -.15, .03);
    camTo(cam, [-.35, 1.5, 4.6], [-.2, 1.38, 0]); } };
} }));
// 2. Izzah: hands together at her chest, eyes down: she signed it
S(st => ({ caption: '', cine: false, setup() {
  const scene = tstudio({ rim: 2.0 }), cam = K.camera(24), z = izzah(1); scene.add(z); at(z, 0, 0, -.3);
  return { scene, camera: cam, update() {
    P.reset(z); z.updateMatrixWorld(true); reach(z, 'armL', LW(z, -.03, 1.15, .24)); reach(z, 'armR', LW(z, .03, 1.13, .25));
    P.brows(z, -.55); z.parts.head.rotation.set(.22, .2, .05); z.parts.eyes.forEach(e => e.scale.y = .6);
    camTo(cam, [.1, 1.55, 3.9], [0, 1.42, 0]); } };
} }));
// 3. the plate: the hall toward the pelamin, the cast cleared, focus close so the hall melts into bokeh
S(st => ({ caption: '', noSafe: true, cine: { fstop: 1.2, bokehBoost: 3, bloom: .6, focus: () => V3(.05, 1.5, 1.6) }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(36);
  return { scene, camera: cam, update() { const T0 = 26.6; pose2(c, T0); [c.f.arif, c.f.mak, c.f.izzah, c.d, c.m, c.tb].forEach(p => { if (p) p.visible = false; });
    camTo(cam, [.05, 1.45, 2.6], [0, 1.6, -4]); } };
} }));
// 4. RM2 JUTA in solid gold: the Cinzel Decorative outlines (glyphs.js) extruded with a deep bevel, polished metal in a studio environment
S(st => ({ caption: '', cine: false, setup() {
  const scene = new T.Scene(); scene.background = new T.Color(0x00ff00); const cam = K.camera(22);
  const env = new T.Scene(); env.background = new T.Color(0x1a1208);
  const panel = (w, h, c, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  panel(9, 3, 0xffdca0, 0, 5, 5); panel(4, 8, 0xfff0d0, -6, 1, 3); panel(3, 8, 0xffe8c8, 6, 0, 2); panel(10, 1.2, 0xffe0a0, 0, -3, 5); panel(6, 6, 0xffb060, 0, 2, -7);
  panel(12, 1.5, 0xffe4b0, 0, 7, -2); panel(3, 3, 0xffe8c0, 3, 3, 6); panel(14, .35, 0xffffff, 0, 1.2, 8); panel(14, .25, 0xfff4dc, 0, -1.0, 8);
  const pm = new T.PMREMGenerator(K.renderer); scene.environment = pm.fromScene(env, .03).texture;
  scene.add(new T.AmbientLight(0xffffff, .05)); const key = new T.SpotLight(0xfff0d8, 220, 20, .5, .5, 1.2); key.position.set(-2.5, 4, 7); scene.add(key);
  const rim = new T.DirectionalLight(0xffb050, 2.5); rim.position.set(3, 1.5, -2); scene.add(rim);
  const gold = new T.MeshPhysicalMaterial({ color: 0xffb845, metalness: 1, roughness: .09, clearcoat: .8, clearcoatRoughness: .06, envMapIntensity: 2.4 });
  const side = new T.MeshPhysicalMaterial({ color: 0xc88a30, metalness: 1, roughness: .26, envMapIntensity: 1.6 });
  const S_ = 1 / GLY.upm, grp = new T.Group();
  const area = pts => { let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p.x * q.y - q.x * p.y; } return a / 2; };
  const inside = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < (b.x - a.x) * (pt.y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; };
  for (const g of GLY.glyphs) { if (!g.c.length) continue;
    const paths = g.c.map(cmds => { const p = new T.Path(); for (const c of cmds) { const v = c.slice(1).map((n, i) => (n + (i % 2 ? 0 : g.x)) * S_);
      if (c[0] === 'M') p.moveTo(v[0], v[1]); else if (c[0] === 'L') p.lineTo(v[0], v[1]); else if (c[0] === 'Q') p.quadraticCurveTo(v[0], v[1], v[2], v[3]); else p.bezierCurveTo(v[0], v[1], v[2], v[3], v[4], v[5]); } return p; });
    const info = paths.map(p => { const pts = p.getPoints(8); return { p, pts, a: area(pts) }; });
    const big = Math.max(...info.map(i => Math.abs(i.a))), outerSign = Math.sign(info.find(i => Math.abs(i.a) === big).a);
    const outers = info.filter(i => Math.sign(i.a) === outerSign), holes = info.filter(i => Math.sign(i.a) !== outerSign);
    const shapes = outers.map(o => { const sh = new T.Shape(o.pts); holes.filter(h => inside(h.pts[0], o.pts)).forEach(h => sh.holes.push(new T.Path(h.pts))); return sh; });
    grp.add(new T.Mesh(new T.ExtrudeGeometry(shapes, { depth: .16, bevelEnabled: true, bevelThickness: .035, bevelSize: .018, bevelSegments: 6, curveSegments: 16 }), [gold, side]));
  }
  grp.position.set(-GLY.width * S_ / 2, -.34, 0); const pivot = new T.Group(); pivot.add(grp); scene.add(pivot); pivot.rotation.set(-.08, .18, 0);
  return { scene, camera: cam, update() { camTo(cam, [0, .05, 33], [0, 0, 0]); } };
} }));
