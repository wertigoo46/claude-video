// ---------- IG story poster, Episod 5 — movie-poster layers (composited by moviepost.py) ----------
// shots 0–2: characters on a keyable green backdrop (lens pass off so the key stays clean);
// shot 3: Rina's kitchen at night, two cups still steaming under the pendant lamp (lens pass on: bokeh + flare)
function studio(warm = 1) {
  const scene = new T.Scene(); scene.background = new T.Color(0x00ff00);
  scene.add(new T.AmbientLight(0x6a7890, .32));
  const key = new T.DirectionalLight(0xffd8b0, 2.0 * warm); key.position.set(3, 2.5, 4); scene.add(key);
  const rim = new T.DirectionalLight(0x40c8ff, 2.6); rim.position.set(-4, 2.2, -2.5); scene.add(rim);
  const rim2 = new T.DirectionalLight(0xffa040, 2.0); rim2.position.set(4, 1.5, -3); scene.add(rim2);
  return scene;
}
// 0. Rina: looming over everything, the calm, kind smile that now means something else
S(st => ({ caption: '', cine: false, setup() {
  const scene = studio(), cam = K.camera(22), r = rina(); scene.add(r); at(r, 0, 0, 0);
  const under = new T.PointLight(0xffb060, 1.4, 4, 1.5); under.position.set(0, .9, 1.2); scene.add(under);
  return { scene, camera: cam, update() {
    P.reset(r); reach(r, 'armL', LW(r, -.1, .95, .2)); reach(r, 'armR', LW(r, .1, .95, .22));
    smirk(r, .55, 1); P.brows(r, .1); r.parts.head.rotation.set(-.06, .12, -.03); r.parts.eyes.forEach(e => e.scale.y = .66);
    camTo(cam, [.05, 1.55, 3.3], [0, 1.45, 0]); } };
} }));
// 1. Firdaus: at her side, the smug one, smaller
S(st => ({ caption: '', cine: false, setup() {
  const scene = studio(), cam = K.camera(24), f = firdaus(); scene.add(f); at(f, 0, 0, -.4);
  return { scene, camera: cam, update() {
    P.reset(f); smirk(f, 1.0, -1); P.brows(f, .35); f.parts.head.rotation.set(-.1, -.25, .04); f.parts.eyes.forEach(e => e.scale.y = .62);
    camTo(cam, [-.25, 1.6, 3.9], [0, 1.5, 0]); } };
} }));
// 2. Haziq, front and centre, holding the old photo out: its back faces you, "Firdaus. Dua tahun."
S(st => ({ caption: '', cine: false, setup() {
  const scene = studio(), cam = K.camera(26), h = haziq(), ph = photoFrame(); scene.add(h, ph); at(h, 0, 0, .3); ph.rotation.order = 'YXZ';
  return { scene, camera: cam, update() {
    P.reset(h); h.updateMatrixWorld(true);
    ph.position.copy(LW(h, 0, 1.02, .44)); ph.rotation.set(.22, PI, 0); ph.children[5].rotation.set(0, PI, 0); ph.updateMatrixWorld(true);
    reach(h, 'armL', ph.localToWorld(V3(.19, -.04, 0))); reach(h, 'armR', ph.localToWorld(V3(-.19, -.04, 0)));
    P.brows(h, .5); h.parts.head.rotation.set(.04, .06, 0); h.parts.eyes.forEach(e => e.scale.set(1.05, 1.1, 1));
    camTo(cam, [.25, 1.38, 3.7], [.03, 1.25, .3]); } };
} }));
// 3. the plate: Rina's kitchen, two warm cups waiting on the table, the lamp flaring
S(st => ({ caption: '', cine: { fstop: 1.4, flare: () => SCP.lamp, flareGain: .8, streak: .45, bokehBoost: 3, focus: V3(0, .82, -.34) }, setup() {
  const scene = kitchen(), cam = K.camera(46); window.SCP = scene;
  return { scene, camera: cam, update() { camTo(cam, [0, 1.25, 1.4], [0, .95, -.6]); } };
} }));
