// ---------- IG story poster, Menantu Yang Dihina Episod 2: cinema one-sheet layers, composited by onesheet.py ----------
// shots 0–3: the cast on a keyable green backdrop (lens pass off so the key stays clean), lit gold from one side and crimson from behind;
// shot 4: the plate, my phone face up on the coffee table at night, the bank alert glowing: - RM 2,000,000.00 (lens pass on)
function pstudio(o = {}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x00ff00);
  scene.add(new T.AmbientLight(0x6a5a70, o.amb ?? .26));
  const key = new T.DirectionalLight(0xffcf96, o.key ?? 2.3); key.position.set(o.kx ?? -3, 2.4, 3.6); scene.add(key);
  const rim = new T.DirectionalLight(0xff3a48, o.rim ?? 2.4); rim.position.set(4, 2.6, -3); scene.add(rim);
  const rim2 = new T.DirectionalLight(0xffb060, 1.4); rim2.position.set(-4, 2, -3); scene.add(rim2);
  return scene;
}
// 0. Arif, huge, looming: the smirk, chin up, the surat kuasa held up beside his face. Half in gold light, half in shadow.
S(st => ({ caption: '', cine: false, setup() {
  const scene = pstudio({ key: 2.5, amb: .14, kx: -3.4 }), cam = K.camera(24), a = arif(1), doc = suratKuasa(); scene.add(a, doc); at(a, 0, 0, 0);
  return { scene, camera: cam, update() {
    P.reset(a); a.updateMatrixWorld(true); reach(a, 'armR', LW(a, .2, .9, .05));
    const dh = LW(a, -.27, 1.42, .32); holdObj(a, 'armL', dh, doc); doc.position.copy(dh).add(V3(0, .15, .02)); doc.rotation.set(-.05, .22, .1);
    smirk(a, 1); P.brows(a, .45); a.parts.head.rotation.set(-.1, .12, .05);
    camTo(cam, [.15, 1.6, 3.4], [-.12, 1.58, 0]); } };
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
// 3. me: the quiet stare, straight at you
S(st => ({ caption: '', cine: false, setup() {
  const scene = pstudio(), cam = K.camera(24), d = din(1); scene.add(d); at(d, 0, 0, -.12);
  return { scene, camera: cam, update() {
    P.reset(d); d.updateMatrixWorld(true); reach(d, 'armL', LW(d, -.2, .9, .05)); reach(d, 'armR', LW(d, .2, .9, .05));
    P.brows(d, .1); d.parts.head.rotation.set(-.03, -.12, 0);
    camTo(cam, [.15, 1.55, 3.9], [0, 1.42, 0]); } };
} }));
// 4. the plate: my phone alone on the coffee table at night (the mug, remote and tissues cleared), the alert on the screen
S(st => ({ caption: '', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: .9, focus: () => window.PPH.position }, setup() { const scene = homeNight(), cam = K.camera(30), ph = phone5(bankCallTex('alert'), .5); scene.add(ph); window.PPH = ph;
  return { scene, camera: cam, update() { scene.table.children.forEach(q => { if (q.position.y >= .435) q.visible = false; }); scene.updateMatrixWorld(true); const tp = V3(-.42, .45, -.38); ph.position.copy(tp); ph.rotation.set(-PI / 2, 0, .12);
    cam6(cam, tp.clone().add(V3(-.02, .36, .4)), tp.clone().add(V3(0, 0, -.05)), tp); } };
} }));
