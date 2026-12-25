// ---------- IG story poster, Episod 4 — movie-poster layers (composited by moviepost.py) ----------
// shots 0–2: characters on a keyable green backdrop; shot 3: the board room, my chair empty, my box of things on the table
function studio() {
  const scene = new T.Scene(); scene.background = new T.Color(0x00ff00);
  scene.add(new T.AmbientLight(0x6a7890, .35));
  const key = new T.DirectionalLight(0xffe4cc, 2.0); key.position.set(3, 2.5, 4); scene.add(key);
  const rim = new T.DirectionalLight(0x40c8ff, 3.0); rim.position.set(-4, 2.2, -2.5); scene.add(rim);
  const rim2 = new T.DirectionalLight(0xffb040, 1.6); rim2.position.set(4, 1.5, -3); scene.add(rim2);
  return scene;
}
// 0. Firdaus: looming, the smug half-smile of a man who thinks he has won
S(st => ({ caption: '', setup() {
  const scene = studio(), cam = K.camera(22), f = firdaus(); scene.add(f); at(f, 0, 0, 0);
  return { scene, camera: cam, update() {
    P.reset(f); smirk(f, 1.0, -1); P.brows(f, .35); f.parts.head.rotation.set(-.08, -.1, .04); f.parts.eyes.forEach(e => e.scale.y = .62);
    camTo(cam, [-.05, 1.62, 3.1], [0, 1.58, 0]); } };
} }));
// 1. Aina: cold, chin up, her ring catching the light
S(st => ({ caption: '', setup() {
  const scene = studio(), cam = K.camera(24), a = aina(); scene.add(a); at(a, 0, 0, -.4);
  return { scene, camera: cam, update() {
    P.reset(a); P.brows(a, .2); a.parts.head.rotation.set(-.12, -.22, 0); a.parts.eyes.forEach(e => e.scale.y = .7); smirk(a, .35, 1);
    camTo(cam, [.25, 1.5, 3.9], [0, 1.42, 0]); } };
} }));
// 2. Haziq, front and centre, holding my mother's will up in both hands
S(st => ({ caption: '', setup() {
  const scene = studio(), cam = K.camera(26), h = haziq(), pg = wasiatPage(); scene.add(h, pg); at(h, 0, 0, .3); pg.hl(3);
  return { scene, camera: cam, update() {
    P.reset(h); P.brows(h, .45); h.parts.head.rotation.set(.1, .08, 0); h.parts.eyes.forEach(e => e.scale.y = .78);
    pg.position.set(.02, 1.1, .3 + .33); pg.rotation.set(-.12, -.12, .05);
    reach(h, 'armL', V3(-.105, 1.07, .3 + .345)); reach(h, 'armR', V3(.125, 1.1, .3 + .335));
    camTo(cam, [.3, 1.42, 3.7], [.03, 1.28, .3]); } };
} }));
// 3. the plate: the board room down the long table, my chair at the head, empty
S(st => ({ caption: '', setup() {
  const c = room4(), scene = c.scene, cam = K.camera(44);
  scene.traverse(o => { if (o.parts) o.visible = false; });
  return { scene, camera: cam, update() { camTo(cam, [0, 1.65, 1.2], [0, 1.0, -3.1]); } };
} }));
