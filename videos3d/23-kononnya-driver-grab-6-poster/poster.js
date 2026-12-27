// ---------- IG story poster, Episod 6 (Penamat) — movie-poster layers (composited by moviepost.py) ----------
// shots 0–3: characters on a keyable green backdrop (lens pass off so the key stays clean); shot 4: the AGM hall plate
// (screen glowing with the transfers, truss lamps flaring; lens pass on)
function studio(o = {}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x00ff00);
  scene.add(new T.AmbientLight(0x6a7890, .32));
  const key = new T.DirectionalLight(0xffd8b0, 2.0 * (o.warm ?? 1)); key.position.set(3, 2.5, 4); scene.add(key);
  const rim = new T.DirectionalLight(o.rimL ?? 0x40c8ff, 2.6); rim.position.set(-4, 2.2, -2.5); scene.add(rim);
  const rim2 = new T.DirectionalLight(o.rimR ?? 0xffa040, 2.0); rim2.position.set(4, 1.5, -3); scene.add(rim2);
  return scene;
}
// 0. Tan Sri: looming behind everything, older, eyes down: the father who let it happen
S(st => ({ caption: '', cine: false, setup() {
  const scene = studio({ warm: .8 }), cam = K.camera(22), ts = tansri(); scene.add(ts); at(ts, 0, 0, 0);
  return { scene, camera: cam, update() {
    P.reset(ts); ts.updateMatrixWorld(true); reach(ts, 'armL', LW(ts, -.08, .98, .22)); reach(ts, 'armR', LW(ts, .08, .98, .24));
    P.brows(ts, -.55); ts.parts.head.rotation.set(.16, -.08, .02); ts.parts.eyes.forEach(e => e.scale.y = .55);
    camTo(cam, [-.05, 1.55, 3.4], [0, 1.5, 0]); } };
} }));
// 1. Firdaus: head down, hands behind him, police red and blue on either side of his face
S(st => ({ caption: '', cine: false, setup() {
  const scene = studio({ warm: .55, rimL: 0xff2a3a, rimR: 0x2a6aff }), cam = K.camera(24), f = firdaus(); scene.add(f); at(f, 0, 0, .35);
  const r = new T.PointLight(0xff2030, 2.2, 3, 1.4); r.position.set(-1.1, 1.8, .4); const b = new T.PointLight(0x2050ff, 2.4, 3, 1.4); b.position.set(1.1, 1.8, .4); scene.add(r, b);
  return { scene, camera: cam, update() {
    P.reset(f); f.updateMatrixWorld(true); reach(f, 'armL', LW(f, -.08, .98, -.24)); reach(f, 'armR', LW(f, .08, .98, -.24));
    P.brows(f, -.35); f.parts.head.rotation.set(.32, .1, -.04); f.parts.eyes.forEach(e => e.scale.y = .5);
    camTo(cam, [.2, 1.6, 3.9], [0, 1.45, 0]); } };
} }));
// 2. Rina: the hospital record held to her chest, the sad, kind face that carried the secret
S(st => ({ caption: '', cine: false, setup() {
  const scene = studio(), cam = K.camera(24), r = rina(), doc = new T.Group(); scene.add(r, doc); at(r, 0, 0, -.35);
  doc.add(K.mesh(new T.BoxGeometry(.26, .34, .012), K.mat(0xf2efe6, { roughness: .8 })), K.mesh(new T.BoxGeometry(.2, .03, .002), K.mat(0x2a5a9a), 0, .12, .007));
  for (let i = 0; i < 6; i++) doc.add(K.mesh(new T.BoxGeometry(.18, .008, .002), K.mat(0x9a9890), 0, .06 - i * .035, .007));
  return { scene, camera: cam, update() {
    P.reset(r); r.updateMatrixWorld(true); doc.position.copy(LW(r, 0, 1.12, .26)); doc.rotation.set(-.15, r.rotation.y, 0); doc.updateMatrixWorld(true);
    reach(r, 'armL', doc.localToWorld(V3(-.12, -.05, .01))); reach(r, 'armR', doc.localToWorld(V3(.12, -.02, .01)));
    P.brows(r, -.45); r.parts.head.rotation.set(.06, .1, .05);
    camTo(cam, [-.2, 1.55, 3.9], [0, 1.45, 0]); } };
} }));
// 3. Haziq, front and centre: Firdaus's BMW key held up beside his face, half a smile
S(st => ({ caption: '', cine: false, setup() {
  const scene = studio(), cam = K.camera(26), h = haziq(), key = new T.Group(), kk = bmwKey(2.3); key.add(kk); kk.position.set(0, .1, 0); scene.add(h, key); at(h, 0, 0, .25);
  return { scene, camera: cam, update() {
    P.reset(h); h.updateMatrixWorld(true); holdObj(h, 'armR', LW(h, .27, 1.5, .44), key, V3(0, .07, 0)); key.rotation.set(0, .3, 0);
    smirk(h, .7, 1); P.brows(h, -.15); h.parts.head.rotation.set(.02, .1, 0);
    camTo(cam, [.3, 1.42, 4.0], [.1, 1.32, .3]); } };
} }));
// 4. the plate: the AGM hall from the floor, the big screen with the transfers, truss lamps flaring
S(st => ({ caption: '', cine: { fstop: 1.4, flare: () => SCP.truss[4], flareGain: .8, streak: .5, bokehBoost: 3, focus: V3(0, 1.5, -4) }, setup() {
  const scene = agmHall({}), cam = K.camera(46); window.SCP = scene; scene.screen.draw('transfers', 90.9);
  return { scene, camera: cam, update() { camTo(cam, [0, 1.6, 1.5], [0, 2.4, -8]); } };
} }));
