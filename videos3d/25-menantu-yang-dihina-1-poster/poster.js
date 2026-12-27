// ---------- IG story poster, Menantu Yang Dihina (Episod 1, the new series): cinema one-sheet layers, composited by onesheet.py ----------
// shots 0–3: the cast on a keyable green backdrop (lens pass off so the key stays clean), lit gold from one side and crimson from behind;
// shot 4: the wedding hall plate, the small figure of me in the apron with the tray, seen from behind (lens pass on)
function pstudio(o = {}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x00ff00);
  scene.add(new T.AmbientLight(0x6a5a70, o.amb ?? .26));
  const key = new T.DirectionalLight(0xffcf96, o.key ?? 2.3); key.position.set(o.kx ?? -3, 2.4, 3.6); scene.add(key);
  const rim = new T.DirectionalLight(0xff3a48, o.rim ?? 2.4); rim.position.set(4, 2.6, -3); scene.add(rim);
  const rim2 = new T.DirectionalLight(0xffb060, 1.4); rim2.position.set(-4, 2, -3); scene.add(rim2);
  return scene;
}
// 0. Izzuddin, huge, looming over the poster: half his face in gold light, half in shadow, eyes on you. The quiet owner.
S(st => ({ caption: '', cine: false, setup() {
  const scene = pstudio({ key: 2.6, amb: .14, kx: -3.4 }), cam = K.camera(20), d = din(1); scene.add(d); at(d, 0, 0, 0);
  return { scene, camera: cam, update() {
    P.reset(d); d.updateMatrixWorld(true); reach(d, 'armL', LW(d, -.2, .9, .05)); reach(d, 'armR', LW(d, .2, .9, .05));
    P.brows(d, .18); d.parts.head.rotation.set(-.02, .1, 0);
    camTo(cam, [.25, 1.64, 2.5], [0, 1.6, 0]); } };
} }));
// 1. Mak: stern, finger pointing away (to the kitchen), chin up
S(st => ({ caption: '', cine: false, setup() {
  const scene = pstudio(), cam = K.camera(24), m = makMertua(1); scene.add(m); at(m, 0, 0, .35);
  return { scene, camera: cam, update() {
    P.reset(m); stand(m, 1, { arms: true }); m.updateMatrixWorld(true); reach(m, 'armL', front6(m, .3, 1.4, -.78));
    P.brows(m, .6); m.parts.head.rotation.set(-.1, -.15, .03); m.parts.mouth.scale.y *= 1.8;
    camTo(cam, [-.35, 1.5, 4.6], [-.2, 1.38, 0]); } };
} }));
// 2. Izzah: hands together at her chest, eyes down, the sad face
S(st => ({ caption: '', cine: false, setup() {
  const scene = pstudio({ rim: 1.8 }), cam = K.camera(24), z = izzah(1); scene.add(z); at(z, 0, 0, -.3);
  return { scene, camera: cam, update() {
    P.reset(z); z.updateMatrixWorld(true); reach(z, 'armL', LW(z, -.03, 1.15, .24)); reach(z, 'armR', LW(z, .03, 1.13, .25));
    P.brows(z, -.55); z.parts.head.rotation.set(.22, .2, .05); z.parts.eyes.forEach(e => e.scale.y = .6);
    camTo(cam, [.1, 1.55, 3.9], [0, 1.42, 0]); } };
} }));
// 3. Arif: the glass of rose syrup at his chest, the smug half smile
S(st => ({ caption: '', cine: false, setup() {
  const scene = pstudio(), cam = K.camera(24), a = arif(1), gl = K.mesh(new T.CylinderGeometry(.05, .042, .17, 24), new T.MeshStandardMaterial({ color: 0xe0485a, transparent: true, opacity: .88, roughness: .1 })); scene.add(a, gl); at(a, 0, 0, .1);
  return { scene, camera: cam, update() {
    P.reset(a); stand(a, 1, { arms: true }); a.updateMatrixWorld(true); const g = front6(a, .3, 1.12, .1); gl.position.copy(g); reach(a, 'armR', front6(a, .26, 1.06, .14));
    smirk(a, .9); P.brows(a, .3); a.parts.head.rotation.set(-.08, .18, .06);
    camTo(cam, [.15, 1.55, 3.9], [0, 1.42, 0]); } };
} }));
// 4. the hall plate: me in the apron with the tray, small, from behind, in the aisle; the hall glowing gold toward the pelamin
S(st => ({ caption: '', noSafe: true, cine: { fstop: 2.2, bokehBoost: 3, focus: () => hd5(SCV.d) }, setup() { const c = hallSet({ apron: true }), scene = c.scene, cam = K.camera(34), tr = tray(); scene.add(tr); window.SCV = c;
  return { scene, camera: cam, update(t, k) { const T0 = 30; hallPose(c, T0, { free: [c.d] });
    P.reset(c.d); at(c.d, 3.0, -1.2, Math.atan2(STAGE_M[0] - 3.0, STAGE_M[1] + 1.2)); stand(c.d, T0, { arms: true }); c.d.updateMatrixWorld(true);
    const hp = front6(c.d, .34, 1.08); tr.position.copy(hp); tr.rotation.set(0, c.d.rotation.y, 0);
    reach(c.d, 'armL', front6(c.d, .32, 1.06, -.2)); reach(c.d, 'armR', front6(c.d, .32, 1.06, .2));
    const F = hd5(c.d), back = V3(3.0 - STAGE_M[0], 0, -1.2 - STAGE_M[1]).normalize();
    const C = F.clone().addScaledVector(back, 5.4).add(V3(0, 1.15, 0)); if (!c.cleared) { c.cleared = 1; c.scene.updateMatrixWorld(true); const hide = []; c.scene.traverse(o => { if (o.isMesh && o.geometry) { o.geometry.computeBoundingSphere(); const w = o.localToWorld(o.geometry.boundingSphere.center.clone()); if (Math.hypot(w.x - C.x, w.z - C.z) < 5.05 && w.y < 2.4 && !c.d.getObjectById(o.id) && !tr.getObjectById(o.id)) hide.push(o); } }); hide.forEach(o => o.visible = false); }
    cam6(cam, C, F.clone().add(V3(0, -.1, 0)).addScaledVector(back, -2.5), F); } };
} }));
