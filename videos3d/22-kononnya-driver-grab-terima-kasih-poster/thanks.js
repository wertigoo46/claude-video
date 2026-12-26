// ---------- IG story poster: thank-you + "only 2 episodes left" — layers composited by thankspost.py ----------
// shots 0–1: characters on a keyable green backdrop (lens pass off); shot 2: the board room at sunset, the sun flaring over the city
function studio() {
  const scene = new T.Scene(); scene.background = new T.Color(0x00ff00);
  scene.add(new T.AmbientLight(0x6a7890, .32));
  const key = new T.DirectionalLight(0xffd8b0, 2.0); key.position.set(3, 2.5, 4); scene.add(key);
  const rim = new T.DirectionalLight(0xff5030, 2.8); rim.position.set(-4, 2.2, -2.5); scene.add(rim);
  const rim2 = new T.DirectionalLight(0xffa040, 2.0); rim2.position.set(4, 1.5, -3); scene.add(rim2);
  return scene;
}
// 0. Firdaus: the one everybody loves to hate — chin up, hands behind his back, that smirk
S(st => ({ caption: '', cine: false, setup() {
  const scene = studio(), cam = K.camera(24), f = firdaus(); scene.add(f); at(f, 0, 0, 0);
  return { scene, camera: cam, update() {
    P.reset(f); handsBehind(f); smirk(f, 1.1, -1); P.brows(f, .4); f.parts.head.rotation.set(-.14, -.12, .05); f.parts.eyes.forEach(e => e.scale.y = .58);
    camTo(cam, [-.1, 1.35, 4.4], [0, 1.32, 0]); } };
} }));
// 1. Haziq: calm, quietly sure — it isn't over
S(st => ({ caption: '', cine: false, setup() {
  const scene = studio(), cam = K.camera(26), h = haziq(); scene.add(h); at(h, 0, 0, 0);
  return { scene, camera: cam, update() {
    P.reset(h); reach(h, 'armL', LW(h, -.2, .9, .12)); reach(h, 'armR', LW(h, .2, .9, .12));
    P.brows(h, -.2); smirk(h, .35, 1); h.parts.head.rotation.set(.02, .22, 0); h.parts.eyes.forEach(e => e.scale.y = .8);
    camTo(cam, [.3, 1.4, 3.6], [0, 1.3, 0]); } };
} }));
// 2. the plate: the board room at sunset, the sun flaring over the city through the glass
S(st => ({ caption: '', cine: { fstop: 1.4, flare: SUN5, flareGain: .9, streak: .5, bokehBoost: 3, focus: V3(0, 1.2, -1.5) }, setup() {
  const c = room5(), scene = c.scene, cam = K.camera(46); scene.traverse(o => { if (o.parts) o.visible = false; });
  return { scene, camera: cam, update() { camTo(cam, [-.6, 1.55, 1.6], [.9, 1.75, -6]); } };
} }));
