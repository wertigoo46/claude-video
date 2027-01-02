// ---------- IG story poster, Menantu Yang Dihina: thank-you to the viewers ("ramai lagi geram dengan Izzah daripada Arif") ----------
// A warm, soft one-sheet, unlike the noir episode posters. shots 0-1: Izzah and Arif on a keyable green backdrop (lens pass off),
// warm window key, rose rim; shot 2: the plate, the signing room in daylight melted into bokeh.
function tstudio(o = {}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x00ff00);
  scene.add(new T.AmbientLight(0xfff0e0, o.amb ?? .45));
  const key = new T.DirectionalLight(0xffe2c0, o.key ?? 2.2); key.position.set(o.kx ?? -2.6, 2.6, 3.8); scene.add(key);
  const fill = new T.DirectionalLight(0xffd8e0, .7); fill.position.set(3, 1.5, 3); scene.add(fill);
  const rim = new T.DirectionalLight(0xff9aa8, o.rim ?? 1.8); rim.position.set(3.5, 2.6, -3); scene.add(rim);
  const rim2 = new T.DirectionalLight(0xffe0b0, 1.2); rim2.position.set(-3.5, 2.2, -3); scene.add(rim2);
  return scene;
}
// 0. Izzah: sheepish, brows up, a small awkward smile, hands together at her chest
S(st => ({ caption: '', cine: false, setup() {
  const scene = tstudio(), cam = K.camera(24), z = izzah(1); scene.add(z); at(z, 0, 0, 0);
  return { scene, camera: cam, update() {
    P.reset(z); z.updateMatrixWorld(true); reach(z, 'armL', LW(z, -.03, 1.15, .24)); reach(z, 'armR', LW(z, .03, 1.13, .25));
    P.brows(z, -.75); smirk(z, .35); z.parts.head.rotation.set(.06, -.12, .1);
    camTo(cam, [.05, 1.5, 4.0], [0, 1.4, 0]); } };
} }));
// 1. Arif: arms folded, relaxed, the smug side-glance (he got off lightly)
S(st => ({ caption: '', cine: false, setup() {
  const scene = tstudio({ key: 1.9, kx: 2.6 }), cam = K.camera(24), a = arif(1); scene.add(a); at(a, 0, 0, -.35);
  return { scene, camera: cam, update() {
    P.reset(a); stand(a, 1, { arms: true }); a.updateMatrixWorld(true); reach(a, 'armL', LW(a, .14, 1.16, .22)); reach(a, 'armR', LW(a, -.14, 1.14, .23));
    smirk(a, 1.0); P.brows(a, .35); a.parts.head.rotation.set(-.08, .35, .04);
    camTo(cam, [-.1, 1.6, 4.4], [0, 1.45, 0]); } };
} }));
// 2. the plate: the signing room in daylight, the cast cleared, focus close so it all melts into warm bokeh
S(st => ({ caption: '', noSafe: true, cine: { fstop: 1.2, bokehBoost: 3.2, bloom: 1.0, focus: () => V3(0, 1.3, 1.0) }, setup() { const c = signCast(), scene = c.scene, cam = K.camera(40);
  return { scene, camera: cam, update() { [c.z, c.m, c.a, c.l].forEach(p => p.visible = false); camTo(cam, [0, 1.45, 1.6], [0, 1.2, -2]); } };
} }));
