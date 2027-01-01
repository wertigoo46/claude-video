// ---------- IG story poster, Menantu Yang Dihina Episod 4: cinema one-sheet layers, composited by onesheet.py ----------
// shots 0-3: the cast on a keyable green backdrop (lens pass off so the key stays clean): a warm key, a cold top light, crimson rim;
// shot 4: the plate, Din's phone face up on the coffee table at night, Kak Ira's message on it (lens pass on)
function pstudio(o = {}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x00ff00);
  scene.add(new T.AmbientLight(0x50607a, o.amb ?? .26));
  const key = new T.DirectionalLight(0xffcf96, o.key ?? 2.3); key.position.set(o.kx ?? -3, 2.4, 3.6); scene.add(key);
  const top = new T.DirectionalLight(0x9fc4ff, o.top ?? 1.3); top.position.set(1, 6, 1); scene.add(top);
  const rim = new T.DirectionalLight(0xff3a48, o.rim ?? 2.4); rim.position.set(4, 2.6, -3); scene.add(rim);
  const rim2 = new T.DirectionalLight(0x6fa8ff, 1.5); rim2.position.set(-4, 2, -3); scene.add(rim2);
  return scene;
}
// 0. Arif, huge: the smirk, chin up, the police report held up beside his face (blurred: the name stays a secret)
S(st => ({ caption: '', cine: false, setup() {
  const scene = pstudio({ key: 2.0, amb: .14, kx: -3.4 }), cam = K.camera(26), a = arif(1), f = policeFile(); scene.add(a, f); at(a, 0, 0, 0);
  f.sheet.material.map = blurTex(policeTex(1), 6); f.sheet.material.needsUpdate = true;
  return { scene, camera: cam, update() {
    P.reset(a); a.updateMatrixWorld(true); const hp = LW(a, .44, 1.8, .34); holdObj(a, "armR", hp, f); f.position.copy(hp).add(V3(0, .12, .04)); f.rotation.set(PI / 2 - .08, PI, .1);
    smirk(a, 1.1); P.brows(a, .55); a.parts.head.rotation.set(-.1, .12, .05);
    camTo(cam, [.3, 1.75, 4.6], [.18, 1.75, 0]); } };
} }));
// 1. Mak: laughing, chin up
S(st => ({ caption: '', cine: false, setup() {
  const scene = pstudio(), cam = K.camera(24), m = makMertua(1); scene.add(m); at(m, 0, 0, .35);
  return { scene, camera: cam, update() {
    P.reset(m); stand(m, 1, { arms: true }); m.updateMatrixWorld(true); reach(m, 'armL', LW(m, .14, 1.12, .2)); reach(m, 'armR', LW(m, -.14, 1.1, .21));
    P.brows(m, .7); smirk(m, .8); laughA(m, 1.0, .4, 2.0, 1.2); m.parts.head.rotation.set(-.16, -.15, .03);
    camTo(cam, [-.35, 1.5, 4.6], [-.2, 1.38, 0]); } };
} }));
// 2. Izzah: hands together at her chest, eyes down
S(st => ({ caption: '', cine: false, setup() {
  const scene = pstudio({ rim: 1.8 }), cam = K.camera(24), z = izzah(1); scene.add(z); at(z, 0, 0, -.3);
  return { scene, camera: cam, update() {
    P.reset(z); z.updateMatrixWorld(true); reach(z, 'armL', LW(z, -.03, 1.15, .24)); reach(z, 'armR', LW(z, .03, 1.13, .25));
    P.brows(z, -.6); z.parts.head.rotation.set(.22, .2, .05); z.parts.eyes.forEach(e => e.scale.y = .6);
    camTo(cam, [.1, 1.55, 3.9], [0, 1.42, 0]); } };
} }));
// 3. me: the shock, eyes wide
S(st => ({ caption: '', cine: false, setup() {
  const scene = pstudio({ key: 2.5, kx: 1.5, top: 1.8, rim: 1.8 }), cam = K.camera(24), d = din(1); scene.add(d); at(d, 0, 0, -.12);
  return { scene, camera: cam, update() {
    P.reset(d); stand(d, 1, { sway: 0 }); P.brows(d, -.55); d.parts.head.rotation.set(.04, -.12, 0); d.parts.eyes.forEach(e => e.scale.set(1.2, 1.35, 1));
    camTo(cam, [.15, 1.55, 3.9], [0, 1.42, 0]); } };
} }));
// 4. the plate: Din's phone face up on the coffee table at night, Kak Ira's message glowing on it
S(st => ({ caption: '', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: 1.0, focus: () => window.PPH.position }, setup() { const scene = homeNight(), cam = K.camera(30), ph = phone5(iraMsgTex(1), .6); scene.add(ph); window.PPH = ph; scene.lamp.intensity = 1.2;
  return { scene, camera: cam, update() { const tp = V3(-.36, .452, -.4); ph.position.copy(tp); ph.rotation.set(-PI / 2, 0, .12);
    cam6(cam, tp.clone().add(V3(-.02, .36, .4)), tp.clone().add(V3(0, 0, -.05)), tp); } };
} }));
