// ---------- IG story poster, Menantu Yang Dihina Episod 3: cinema one-sheet layers, composited by onesheet.py ----------
// shots 0-3: the cast on a keyable green backdrop (lens pass off so the key stays clean): a warm key, cold rain light from above, crimson rim;
// shot 4: the plate, a phone face up on the wet road in the rain, Izzah's midnight message on it (lens pass on)
function pstudio(o = {}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x00ff00);
  scene.add(new T.AmbientLight(0x50607a, o.amb ?? .26));
  const key = new T.DirectionalLight(0xffcf96, o.key ?? 2.3); key.position.set(o.kx ?? -3, 2.4, 3.6); scene.add(key);
  const top = new T.DirectionalLight(0x9fc4ff, o.top ?? 1.3); top.position.set(1, 6, 1); scene.add(top);
  const rim = new T.DirectionalLight(0xff3a48, o.rim ?? 2.4); rim.position.set(4, 2.6, -3); scene.add(rim);
  const bounce = new T.DirectionalLight(0x8fb0e0, o.bounce ?? 1.1); bounce.position.set(.5, -3, 4); scene.add(bounce);   // light thrown up off the wet road: it lights the umbrella's underside
  const rim2 = new T.DirectionalLight(0x6fa8ff, 1.5); rim2.position.set(-4, 2, -3); scene.add(rim2);
  return scene;
}
// 0. Arif, huge, looming under his black umbrella: the smirk, chin up, the phone with the 51% share transfer held up beside his face
S(st => ({ caption: '', cine: false, setup() {
  const scene = pstudio({ key: 2.0, amb: .14, kx: -3.4 }), cam = K.camera(26), a = arif(1), u = umbrella(), ph = phone5(shareTex(), .9); scene.add(a, u, ph); at(a, 0, 0, 0);
  return { scene, camera: cam, update() {
    P.reset(a); a.updateMatrixWorld(true); const gp = LW(a, .14, 1.36, .2); holdObj(a, 'armL', gp, u); u.position.copy(gp); u.rotation.set(.14, 0, -.14);
    ph.scale.setScalar(1.8); holdPhone(a, ph, .4, 1.74, .34, V3(.25, 1.75, 4.6)); ph.light.intensity = .9;
    smirk(a, 1.1); P.brows(a, .5); a.parts.head.rotation.set(-.1, .12, .05);
    camTo(cam, [.3, 1.75, 4.6], [.18, 1.75, 0]); } };
} }));
// 1. Mak: arms folded, chin up, the sneer
S(st => ({ caption: '', cine: false, setup() {
  const scene = pstudio(), cam = K.camera(24), m = makMertua(1); scene.add(m); at(m, 0, 0, .35);
  return { scene, camera: cam, update() {
    P.reset(m); stand(m, 1, { arms: true }); m.updateMatrixWorld(true); reach(m, 'armL', LW(m, .14, 1.12, .2)); reach(m, 'armR', LW(m, -.14, 1.1, .21));
    P.brows(m, .6); smirk(m, .6); m.parts.head.rotation.set(-.12, -.15, .03);
    camTo(cam, [-.35, 1.5, 4.6], [-.2, 1.38, 0]); } };
} }));
// 2. Izzah: hands together at her chest, eyes down: she signed it
S(st => ({ caption: '', cine: false, setup() {
  const scene = pstudio({ rim: 1.8 }), cam = K.camera(24), z = izzah(1); scene.add(z); at(z, 0, 0, -.3);
  return { scene, camera: cam, update() {
    P.reset(z); z.updateMatrixWorld(true); reach(z, 'armL', LW(z, -.03, 1.15, .24)); reach(z, 'armR', LW(z, .03, 1.13, .25));
    P.brows(z, -.55); z.parts.head.rotation.set(.22, .2, .05); z.parts.eyes.forEach(e => e.scale.y = .6);
    camTo(cam, [.1, 1.55, 3.9], [0, 1.42, 0]); } };
} }));
// 3. me: soaked, eyes down, the rain on my face
S(st => ({ caption: '', cine: false, setup() {
  const scene = pstudio({ key: 2.6, kx: 1.5, top: 2.0, rim: 1.6 }), cam = K.camera(24), d = din(1); wetLook(d, .9); scene.add(d); at(d, 0, 0, -.12);
  return { scene, camera: cam, update() {
    P.reset(d); stand(d, 1, { sway: 0 }); P.brows(d, -.7); d.parts.head.rotation.set(.22, -.12, 0); d.parts.eyes.forEach(e => e.scale.y = .6);
    camTo(cam, [.15, 1.55, 3.9], [0, 1.42, 0]); } };
} }));
// 4. the plate: a phone face up on the wet road, the rain splashing round it, Izzah's message on the screen
S(st => ({ caption: '', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: 1.0, focus: () => window.PPH.position }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(30), ph = phone5(izzahMsgTex(1), .6); scene.add(ph); window.PPH = ph;
  return { scene, camera: cam, update() { [c.d, c.m, c.a, c.z, c.umb, c.bag].forEach(p => p.visible = false); const tp = V3(.5, .03, 2.7); ph.position.copy(tp); ph.rotation.set(-PI / 2, 0, .12);
    cam6(cam, tp.clone().add(V3(-.02, .36, .4)), tp.clone().add(V3(0, 0, -.05)), tp); scene.rain.update(140, { cam }); } };
} }));
