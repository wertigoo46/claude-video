// ---------- TikTok cover, Menantu Yang Dihina Episod 3: layers composited by thumbpost.py ----------
// shots 0-2: the cast on a keyable green backdrop (lens pass off): cold rain light from above, a warm porch key, a crimson rim;
// shot 3: the plate, the rain street toward Mak's house with the cast cleared, deep bokeh; shot 4: 51% in solid 3D gold.
function tstudio(o = {}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x00ff00);
  scene.add(new T.AmbientLight(0x50607a, o.amb ?? .26));
  const key = new T.DirectionalLight(0xffc890, o.key ?? 2.3); key.position.set(o.kx ?? -3, 2.2, 3.6); scene.add(key);
  const top = new T.DirectionalLight(0x9fc4ff, o.top ?? 1.4); top.position.set(1, 6, 1); scene.add(top);
  const rim = new T.DirectionalLight(0xff3a48, o.rim ?? 2.4); rim.position.set(4, 2.6, -3); scene.add(rim);
  const bounce = new T.DirectionalLight(0x8fb0e0, o.bounce ?? 1.1); bounce.position.set(.5, -3, 4); scene.add(bounce);   // light thrown up off the wet road: it lights the umbrella's underside
  const rim2 = new T.DirectionalLight(0x6fa8ff, 1.6); rim2.position.set(-4, 2, -3); scene.add(rim2);
  return scene;
}
// 0. Arif: dry under his black umbrella, the smirk, his phone held up to us: the share transfer, 51%
S(st => ({ caption: '', cine: false, setup() {
  const scene = tstudio({ key: 1.7, amb: .18, kx: -3.4 }), cam = K.camera(26), a = arif(1), u = umbrella(), ph = phone5(shareTex(), .9); scene.add(a, u, ph); at(a, 0, 0, -.1);
  return { scene, camera: cam, update() {
    P.reset(a); a.updateMatrixWorld(true); const gp = LW(a, .14, 1.36, .2); holdObj(a, 'armL', gp, u); u.position.copy(gp); u.rotation.set(.14, 0, -.14);
    ph.scale.setScalar(1.8); holdPhone(a, ph, .34, 1.5, .36, V3(.1, 1.6, 5.4)); ph.light.intensity = .9;
    smirk(a, 1.1); P.brows(a, .55); a.parts.head.rotation.set(-.1, .14, .05);
    camTo(cam, [.1, 1.75, 5.4], [-.05, 1.72, 0]); } };
} }));
// 1. Mak: arms folded at her door, chin up, the sneer
S(st => ({ caption: '', cine: false, setup() {
  const scene = tstudio(), cam = K.camera(24), m = makMertua(1); scene.add(m); at(m, 0, 0, .35);
  return { scene, camera: cam, update() {
    P.reset(m); stand(m, 1, { arms: true }); m.updateMatrixWorld(true); reach(m, 'armL', LW(m, .14, 1.12, .2)); reach(m, 'armR', LW(m, -.14, 1.1, .21));
    P.brows(m, .75); smirk(m, .8); m.parts.head.rotation.set(-.14, -.15, .03);
    camTo(cam, [-.35, 1.5, 4.6], [-.2, 1.38, 0]); } };
} }));
// 2. Din: soaked, shoulders down, eyes to the ground
S(st => ({ caption: '', cine: false, setup() {
  const scene = tstudio({ key: 2.6, rim: 1.6, top: 2.0, kx: 1.5 }), cam = K.camera(24), d = din(1); wetLook(d, .9); scene.add(d); at(d, 0, 0, .25);
  return { scene, camera: cam, update() {
    P.reset(d); stand(d, 1, { sway: 0 }); P.brows(d, -.75); d.parts.head.rotation.set(.3, .15, -.04); d.parts.torso.rotation.x += .06; d.parts.eyes.forEach(e => e.scale.y = .55);
    camTo(cam, [.1, 1.5, 4.4], [0, 1.4, 0]); } };
} }));
// 3. the plate: the rain street toward Mak's house, the cast cleared; focus close so the lit window and the porch melt into bokeh
S(st => ({ caption: '', noSafe: true, cine: { fstop: 1.2, bokehBoost: 3.2, bloom: 1.0, focus: () => V3(-.2, 1.5, 1.8) }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(36);
  return { scene, camera: cam, update() { [c.d, c.m, c.a, c.z, c.umb, c.bag].forEach(p => p.visible = false); camTo(cam, [-.3, 1.45, 3.2], [.2, 1.7, -4.5]); scene.rain.update(140, { cam }); } };
} }));
// 4. 51% in solid gold: the Cinzel Decorative outlines (glyphs.js) extruded with a deep bevel, polished metal in a studio environment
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
