// ---------- IG story poster, Episod 3 — movie-poster layers (composited by moviepost.py) ----------
// shots 0–2: characters on a keyable green backdrop; shot 3: the board room, the chairman's tall chair facing us, empty
function studio() {
  const scene = new T.Scene(); scene.background = new T.Color(0x00ff00);
  scene.add(new T.AmbientLight(0x6a7890, .35));
  const key = new T.DirectionalLight(0xffe4cc, 2.0); key.position.set(3, 2.5, 4); scene.add(key);
  const rim = new T.DirectionalLight(0x40c8ff, 3.0); rim.position.set(-4, 2.2, -2.5); scene.add(rim);
  const rim2 = new T.DirectionalLight(0xffb040, 1.6); rim2.position.set(4, 1.5, -3); scene.add(rim2);
  return scene;
}
// 0. Tan Sri — my father: a cold, level stare over his glasses
S(st => ({ caption: '', setup() {
  const scene = studio(), cam = K.camera(22), ts = tansri(); scene.add(ts); at(ts, 0, 0, 0);
  return { scene, camera: cam, update() {
    P.reset(ts); P.brows(ts, .3); ts.parts.head.rotation.set(-.06, .1, 0); ts.parts.eyes.forEach(e => e.scale.y = .72); smirk(ts, .2, -1);
    camTo(cam, [.05, 1.62, 3.1], [0, 1.58, 0]); } };
} }));
// 1. Haziq: jaw set, hurt turned to resolve
S(st => ({ caption: '', setup() {
  const scene = studio(), cam = K.camera(24), h = haziq(); scene.add(h); at(h, 0, 0, .3);
  return { scene, camera: cam, update() {
    P.reset(h); P.brows(h, .45); h.parts.head.rotation.set(.08, -.18, 0); h.parts.eyes.forEach(e => e.scale.y = .78);
    camTo(cam, [.4, 1.52, 4.4], [.06, 1.36, 0]); } };
} }));
// 2. Firdaus: the smug half-smile of a man who was promised something
S(st => ({ caption: '', setup() {
  const scene = studio(), cam = K.camera(24), f = firdaus(); scene.add(f); at(f, 0, 0, -.4);
  return { scene, camera: cam, update() {
    P.reset(f); smirk(f, 1.0, -1); P.brows(f, .35); f.parts.head.rotation.set(-.1, .12, -.05); f.parts.eyes.forEach(e => e.scale.y = .62);
    camTo(cam, [-.2, 1.55, 3.9], [0, 1.5, 0]); } };
} }));
// 3. the plate: the board room, the tall chair turned toward us, empty, the city behind it
S(st => ({ caption: '', setup() {
  const scene = boardRoom3(), cam = K.camera(44); scene.boss.top.rotation.y = PI;
  return { scene, camera: cam, update() { camTo(cam, [0, 1.3, .6], [0, 1.55, -4.5]); } };
} }));
