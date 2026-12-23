// ---------- IG story poster, Episod 2 — movie-poster layers (composited by moviepost.py) ----------
// shots 0–2: characters on a keyable green backdrop with orange key / teal rim; shot 3: the boardroom at night, police lights on the glass
function studio() {
  const scene = new T.Scene(); scene.background = new T.Color(0x00ff00);
  scene.add(new T.AmbientLight(0x6a7890, .35));
  const key = new T.DirectionalLight(0xffe4cc, 2.0); key.position.set(3, 2.5, 4); scene.add(key);
  const rim = new T.DirectionalLight(0x40c8ff, 3.0); rim.position.set(-4, 2.2, -2.5); scene.add(rim);
  const rim2 = new T.DirectionalLight(0xff3a3a, 1.8); rim2.position.set(4, 1.5, -3); scene.add(rim2);
  return scene;
}
// 0. Haziq: calm smirk, the phone lit up beside his face — "LAPORAN POLIS"
S(st => ({ caption: '', setup() {
  const scene = studio(), cam = K.camera(24), h = haziq(), tex = callTex('LAPORAN POLIS', 'Atas nama: Haziq', '#e23b3b'), ph = phoneFlat(tex); scene.add(h, ph); at(h, 0, 0, .38);
  const glow = new T.PointLight(0xbcd0ff, .6, .7, 2); scene.add(glow);
  return { scene, camera: cam, update() {
    P.reset(h); smirk(h, 1.0, 1); P.brows(h, .3); h.parts.head.rotation.set(.04, -.22, .03); h.parts.eyes.forEach(e => e.scale.y = .72); tex.draw(5);
    const hp = holdObj(h, 'armR', LW(h, .3, 1.46, .34), new T.Object3D()); ph.rotation.order = 'YXZ'; ph.rotation.set(PI / 2 - .12, h.rotation.y - .25, .1);
    ph.position.copy(hp).add(V3(0, .085, 0).applyEuler(new T.Euler(0, 0, .1))).add(V3(0, 0, .055)); glow.position.copy(ph.position).add(V3(-.1, 0, .15));
    camTo(cam, [.5, 1.5, 5.3], [.08, 1.32, 0]); } };
} }));
// 1. Firdaus: drained white, sweating, eyes wide
S(st => ({ caption: '', setup() {
  const scene = studio(), cam = K.camera(24), f = firdaus(); scene.add(f); at(f, 0, 0, .45); const pale = paleRig(f, 0xe6c2a0, 0xd8d8d0), sw = sweat(f);
  return { scene, camera: cam, update() {
    P.reset(f); pale(.85); P.brows(f, -.8); f.parts.head.rotation.set(.1, .05, -.06); f.parts.eyes.forEach(e => e.scale.set(1.18, 1.3, 1)); f.parts.mouth.scale.set(.85, 2.2, 1); sw(10, 0);
    camTo(cam, [.2, 1.55, 3.9], [0, 1.55, 0]); } };
} }));
// 2. Aina: cold half-smile, chin up — she has her own plan now
S(st => ({ caption: '', setup() {
  const scene = studio(), cam = K.camera(24), a = aina(); scene.add(a); at(a, 0, 0, -.45);
  return { scene, camera: cam, update() {
    P.reset(a); smirk(a, .85, 1); P.brows(a, .35); a.parts.head.rotation.set(-.12, -.08, .06); a.parts.eyes.forEach(e => e.scale.y = .6);
    camTo(cam, [-.2, 1.5, 3.8], [0, 1.47, 0]); } };
} }));
// 3. the plate: the boardroom at night — desk lamp, the stamped file, the empty boss chair, red and blue sweeping the glass
S(st => ({ caption: '', setup() {
  const scene = boardroom2('night'), cam = K.camera(44); policeLights(scene); scene.boss.position.z = -3.1; scene.boss.top.rotation.y = PI - .25;
  scene.children.filter(o => o.isPointLight && o.position.z === -6.2).forEach(o => o.intensity = 7);
  const fd = folder(); scene.add(fd); fd.position.set(.15, .896, -2.15); fd.rotation.y = PI - .3; fd.open(1); fd.stamp(1);
  return { scene, camera: cam, update() {
    camTo(cam, [.1, 1.25, 1.2], [0, 1.6, -4.5]); } };
} }));
