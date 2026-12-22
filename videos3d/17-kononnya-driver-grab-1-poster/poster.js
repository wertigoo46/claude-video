// ---------- IG story poster, Episod 1 — movie-poster layers (composited by moviepost.py) ----------
// shots 0–2: characters on a keyable green backdrop with cinematic orange key / teal rim light; shot 3: the car park plate
function studio() {
  const scene = new T.Scene(); scene.background = new T.Color(0x00ff00);
  scene.add(new T.AmbientLight(0x6a7890, .35));
  const key = new T.DirectionalLight(0xffe4cc, 2.0); key.position.set(3, 2.5, 4); scene.add(key);
  const rim = new T.DirectionalLight(0x40c8ff, 3.2); rim.position.set(-4, 2.2, -2.5); scene.add(rim);
  const rim2 = new T.DirectionalLight(0xff8a40, 1.6); rim2.position.set(4, 1.5, -3); scene.add(rim2);
  return scene;
}
// 0. Haziq, the hero: 3/4 face, calm smirk, the BMW key raised beside his cheek
S(st => ({ caption: '', setup() {
  const scene = studio(), cam = K.camera(24), h = haziq(), key = bmwKey(2.0); scene.add(h, key); at(h, 0, 0, .38);
  return { scene, camera: cam, update() {
    P.reset(h); smirk(h, 1.0, 1); P.brows(h, .3); h.parts.head.rotation.set(.04, -.22, .03); h.parts.eyes.forEach(e => e.scale.y = .72);
    holdObj(h, 'armR', LW(h, .26, 1.55, .3), key, V3(0, .09, .03)); key.rotation.set(-.05, h.rotation.y - .1, -.15);
    camTo(cam, [.55, 1.62, 4.1], [.08, 1.5, 0]); } };
} }));
// 1. Firdaus: smug, chin up, laughing down at someone
S(st => ({ caption: '', setup() {
  const scene = studio(), cam = K.camera(24), f = firdaus(); scene.add(f); at(f, 0, 0, .45);
  return { scene, camera: cam, update() {
    P.reset(f); smirk(f, .9, -1); P.brows(f, .35); f.parts.head.rotation.set(-.14, .05, -.04); f.parts.eyes.forEach(e => e.scale.y = .6);
    camTo(cam, [.2, 1.55, 3.9], [0, 1.55, 0]); } };
} }));
// 2. Aina: the arrogant beauty, looking down her nose
S(st => ({ caption: '', setup() {
  const scene = studio(), cam = K.camera(24), a = aina(); scene.add(a); at(a, 0, 0, -.45);
  return { scene, camera: cam, update() {
    P.reset(a); smirk(a, .6, 1); a.parts.head.rotation.set(-.12, -.08, .06); a.parts.eyes.forEach(e => e.scale.y = .62);
    camTo(cam, [-.2, 1.5, 3.8], [0, 1.47, 0]); } };
} }));
// 3. the plate: hotel car park at night — the old Myvi and the black BMW side by side, headlights on, low angle
S(st => ({ caption: '', setup() {
  const scene = hotelLuar(), cam = K.camera(42), b = bmw5(), m = myvi(); scene.add(b, m);
  b.position.set(11.6, 0, 3.4); b.rotation.y = -.42; m.position.set(8.2, 0, 4.3); m.rotation.y = .38;
  [-1, 1].forEach(sx => { const l = new T.PointLight(0xfff0d0, 6, 5, 1.5); l.position.set(sx * .75, .75, 3.2); b.add(l); });
  const back = new T.PointLight(0xff9a40, 30, 18, 1.6); back.position.set(10, 4.5, -1); scene.add(back);
  return { scene, camera: cam, update() { camTo(cam, [10.0, .8, 14.6], [9.95, 1.75, 4.5]); } };
} }));
