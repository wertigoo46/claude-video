// ---------- IG story poster: thank you for watching Kononnya Driver Grab to the end (100K views in all). Layers for tamatpost.py ----------
// shots 0–4: the whole cast on a keyable green backdrop (lens pass off so the key stays clean), all smiling for once;
// shot 5: the AGM hall plate, truss lamps flaring (lens pass on); shot 6: 100K in solid 3D gold (Abril Fatface outlines from glyphs.js,
// extruded and bevelled, polished metal lit by a studio environment) on the green backdrop
function studio(o = {}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x00ff00);
  scene.add(new T.AmbientLight(0x6a7890, .34));
  const key = new T.DirectionalLight(0xffd8b0, 2.1 * (o.warm ?? 1)); key.position.set(3, 2.5, 4); scene.add(key);
  const rim = new T.DirectionalLight(o.rimL ?? 0xffc070, 2.2); rim.position.set(-4, 2.2, -2.5); scene.add(rim);
  const rim2 = new T.DirectionalLight(o.rimR ?? 0xffa040, 2.0); rim2.position.set(4, 1.5, -3); scene.add(rim2);
  return scene;
}
/** an open, happy smile: a half disc in the mouth's colour where the mouth line was (none of these faces has one) */
function smileOn(p, k = 1) { const m = p.parts.mouth; m.visible = false; let s = m.userData.smile;
  if (!s) { s = new T.Mesh(new T.CircleGeometry(.5, 40, PI, PI), m.material); m.parent.add(s); m.userData.smile = s; }
  s.position.copy(m.position); s.position.z += .012; s.position.y += .012; s.rotation.set(0, 0, 0); s.scale.set(.1 * k, .07 * k, 1); s.visible = true; }
// 0. Tan Sri: the proud father, a warm smile
S(st => ({ caption: '', cine: false, setup() {
  const scene = studio(), cam = K.camera(24), ts = tansri(); scene.add(ts); at(ts, 0, 0, 0);
  return { scene, camera: cam, update() {
    P.reset(ts); ts.updateMatrixWorld(true); reach(ts, 'armL', LW(ts, -.08, .98, .22)); reach(ts, 'armR', LW(ts, .08, .98, .24));
    smileOn(ts, .8); P.brows(ts, -.1); ts.parts.head.rotation.set(-.04, -.1, .02);
    camTo(cam, [-.05, 1.55, 3.9], [0, 1.45, 0]); } };
} }));
// 1. Firdaus: arms folded, the smirk the viewers love to hate
S(st => ({ caption: '', cine: false, setup() {
  const scene = studio(), cam = K.camera(24), f = firdaus(); scene.add(f); at(f, 0, 0, .3);
  return { scene, camera: cam, update() {
    P.reset(f); f.updateMatrixWorld(true); reach(f, 'armL', LW(f, .14, 1.15, .22)); reach(f, 'armR', LW(f, -.14, 1.13, .23));
    smirk(f, .9); P.brows(f, .35); f.parts.head.rotation.set(-.08, .12, .04);
    camTo(cam, [.2, 1.55, 3.9], [0, 1.45, 0]); } };
} }));
// 2. Rina: the kind smile, hands together
S(st => ({ caption: '', cine: false, setup() {
  const scene = studio(), cam = K.camera(24), r = rina(); scene.add(r); at(r, 0, 0, -.3);
  return { scene, camera: cam, update() {
    P.reset(r); r.updateMatrixWorld(true); reach(r, 'armL', LW(r, -.03, 1.1, .24)); reach(r, 'armR', LW(r, .03, 1.08, .25));
    smileOn(r, .85); P.brows(r, -.15); r.parts.head.rotation.set(.02, .12, .05);
    camTo(cam, [-.2, 1.55, 3.9], [0, 1.45, 0]); } };
} }));
// 3. Aina: a big smile, a small wave
S(st => ({ caption: '', cine: false, setup() {
  const scene = studio(), cam = K.camera(24), a = aina(); scene.add(a); at(a, 0, 0, .25);
  return { scene, camera: cam, update() {
    P.reset(a); a.updateMatrixWorld(true); reach(a, 'armR', LW(a, .28, 1.5, .14)); reach(a, 'armL', LW(a, -.06, 1.05, .2));
    smileOn(a, .95); P.brows(a, -.1); a.parts.head.rotation.set(0, -.1, -.05);
    camTo(cam, [.1, 1.5, 4.3], [.05, 1.42, 0]); } };
} }));
// 4. Haziq, front and centre: hand on his chest, the thank-you smile
S(st => ({ caption: '', cine: false, setup() {
  const scene = studio(), cam = K.camera(26), h = haziq(); scene.add(h); at(h, 0, 0, .25);
  return { scene, camera: cam, update() {
    P.reset(h); h.updateMatrixWorld(true); reach(h, 'armR', LW(h, -.1, 1.3, .22)); reach(h, 'armL', LW(h, -.24, .84, .04));
    smileOn(h, 1); P.brows(h, -.2); h.parts.head.rotation.set(.06, .05, .03);
    camTo(cam, [.2, 1.42, 4.0], [.05, 1.32, .3]); } };
} }));
// 5. the plate: the AGM hall from the floor, the screen with the company title, truss lamps flaring
S(st => ({ caption: '', cine: { fstop: 1.4, flare: () => SCP.truss[4], flareGain: .8, streak: .5, bokehBoost: 3, focus: V3(0, 1.5, -4) }, setup() {
  const scene = agmHall({}), cam = K.camera(46); window.SCP = scene; scene.screen.draw('title', 1);
  return { scene, camera: cam, update() { camTo(cam, [0, 1.6, 1.5], [0, 2.4, -8]); } };
} }));

// 6. 100K in solid gold: the Abril Fatface outlines (glyphs.js) extruded with a deep bevel, polished metal in a studio environment
S(st => ({ caption: '', cine: false, setup() {
  const scene = new T.Scene(); scene.background = new T.Color(0x00ff00), cam = K.camera(22);
  // the environment the metal reflects: a dark room with big warm softboxes and a cool strip, so the gold has highlights and depth
  const env = new T.Scene(); env.background = new T.Color(0x1a1208);
  const panel = (w, h, c, x, y, z, ry) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  panel(9, 3, 0xffdca0, 0, 5, 5); panel(4, 8, 0xfff0d0, -6, 1, 3); panel(3, 8, 0xffe8c8, 6, 0, 2); panel(10, 1.2, 0xffe0a0, 0, -3, 5); panel(6, 6, 0xffb060, 0, 2, -7); panel(12, 1.5, 0xffe4b0, 0, 7, -2); panel(3, 3, 0xffe8c0, 3, 3, 6); panel(14, .35, 0xffffff, 0, 1.2, 8); panel(14, .25, 0xfff4dc, 0, -1.0, 8);
  const pm = new T.PMREMGenerator(K.renderer); scene.environment = pm.fromScene(env, .03).texture;
  scene.add(new T.AmbientLight(0xffffff, .05)); const key = new T.SpotLight(0xfff0d8, 220, 20, .5, .5, 1.2); key.position.set(-2.5, 4, 7); scene.add(key);
  const rim = new T.DirectionalLight(0xffb050, 2.5); rim.position.set(3, 1.5, -2); scene.add(rim);
  const gold = new T.MeshPhysicalMaterial({ color: 0xffb845, metalness: 1, roughness: .09, clearcoat: .8, clearcoatRoughness: .06, envMapIntensity: 2.4 });
  const side = new T.MeshPhysicalMaterial({ color: 0xe0a040, metalness: 1, roughness: .26, envMapIntensity: 1.8 });
  const S_ = 1 / GLY.upm, grp = new T.Group(); scene.add(grp);
  const area = pts => { let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p.x * q.y - q.x * p.y; } return a / 2; };
  const inside = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < (b.x - a.x) * (pt.y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; };
  for (const g of GLY.glyphs) {
    const paths = g.c.map(cmds => { const p = new T.Path(); for (const c of cmds) { const v = c.slice(1).map((n, i) => (n + (i % 2 ? 0 : g.x)) * S_);
      if (c[0] === 'M') p.moveTo(v[0], v[1]); else if (c[0] === 'L') p.lineTo(v[0], v[1]); else if (c[0] === 'Q') p.quadraticCurveTo(v[0], v[1], v[2], v[3]); else p.bezierCurveTo(v[0], v[1], v[2], v[3], v[4], v[5]); } return p; });
    const info = paths.map(p => { const pts = p.getPoints(8); return { p, pts, a: area(pts) }; });
    const big = Math.max(...info.map(i => Math.abs(i.a))), outerSign = Math.sign(info.find(i => Math.abs(i.a) === big).a);
    const outers = info.filter(i => Math.sign(i.a) === outerSign), holes = info.filter(i => Math.sign(i.a) !== outerSign);
    const shapes = outers.map(o => { const sh = new T.Shape(o.pts); holes.filter(h => inside(h.pts[0], o.pts)).forEach(h => sh.holes.push(new T.Path(h.pts))); return sh; });
    const geo = new T.ExtrudeGeometry(shapes, { depth: .16, bevelEnabled: true, bevelThickness: .035, bevelSize: .018, bevelSegments: 6, curveSegments: 16 });
    grp.add(new T.Mesh(geo, [gold, side]));
  }
  grp.position.set(-GLY.width * S_ / 2, -.36, 0); const pivot = new T.Group(); scene.remove(grp); pivot.add(grp); scene.add(pivot); pivot.rotation.set(-.08, .22, .0);
  return { scene, camera: cam, update() { camTo(cam, [0, .1, 12.5], [0, 0, 0]); } };
} }));
