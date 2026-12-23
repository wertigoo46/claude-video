// ---------- TikTok cover, Episod 2: Haziq in the boss chair, smiling, the stamped file and the BMW key in front of him;
// Firdaus in the foreground, pale, sweating, head bowed, hands clasped ----------
S(st => ({ caption: '', setup() {
  const scene = boardroom2('day'), cam = K.camera(42), h = haziq(); seatBoss(scene, h);
  const f = firdaus(); scene.add(f); at(f, .84, -1.82); f.rotation.y = yawTo(f, -.35, .6);
  const pale = paleRig(f, 0xe6c2a0, 0xd8d8d0), sw = sweat(f);
  const fd = folder(); scene.add(fd); fd.position.set(.12, .896, -2.3); fd.rotation.y = PI - .25; fd.open(1); fd.stamp(1);
  const key = bmwKey(1.9); scene.add(key); key.position.set(-.3, .905, -2.25); key.rotation.set(-PI / 2, 0, .6);
  const fill = new T.PointLight(0xffe2b0, 5, 4, 1.6); fill.position.set(.2, 1.9, -1.3); scene.add(fill);
  return { scene, camera: cam, update(t, k) { const T0 = 60.5;
    camTo(cam, [-.02, 1.66, 1.25], [.42, 1.42, -2.3]);
    bossSit(h); P.reset(h); deskHands(h, T0, .2, -2.46); smirk(h, .85, 1); P.brows(h, .3); lookAt(h, cam.position, .45); h.parts.eyes.forEach(e => e.scale.y = .8);
    P.reset(f); pale(.8); P.brows(f, -.8); f.parts.head.rotation.x += .32; f.rotation.x = .05; f.parts.mouth.scale.set(.85, 1.6, 1); sw(T0, 50);
    reach(f, 'armL', LW(f, -.088, 1.0, .27)); reach(f, 'armR', LW(f, .088, 1.0, .27)); } };
} }));
