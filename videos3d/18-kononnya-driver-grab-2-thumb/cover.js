// ---------- TikTok cover, Episod 2: over Haziq's shoulder in the boss chair; Firdaus laughing, holding up the phone with
// the fake video; behind him, at the glass door, Pn. Rina smiles ----------
S(st => ({ caption: '', setup() {
  const scene = boardroom2('day'), cam = K.camera(44), h = haziq(); seatBoss(scene, h);
  const f = firdausAt(scene), tex = vidTex(), ph = phoneUp(tex); scene.add(ph); const rp = rinaAt(scene, 3.35, -.11);
  const fill = new T.PointLight(0xfff0e0, 5, 4.5, 1.5); fill.position.set(.3, 1.9, -2.3); scene.add(fill);
  const rim = new T.PointLight(0xffe2c0, 3, 3, 1.5); rim.position.set(2.6, 2.1, .6); scene.add(rim);
  return { scene, camera: cam, update(t, k) { const T0 = 74.0; tex.draw(T0);
    camTo(cam, [-1.05, 1.66, -2.74], [2.15, 1.55, -1.24]);
    bossSit(h); P.reset(h); deskHands(h, T0); P.brows(h, -.35);
    P.reset(f); life(f, T0, { look: 0 }); restArms(f, T0); laugh(f, 22.15, .3, .85); f.parts.eyes.forEach(e => e.scale.y = .5); P.brows(f, .12); f.parts.head.rotation.x += -.06;
    holdObj(f, 'armR', LW(f, .12, 1.36, .46), ph); ph.position.add(LW(f, 0, .06, .105).sub(LW(f, 0, 0, 0))); ph.rotation.set(-.08, f.rotation.y, 0);
    const r = rp(T0); lookAt(r, HZHEAD, .6); smirk(r, 1.0, 1); r.parts.eyes.forEach(e => e.scale.y = .72); P.brows(r, .2); } };
} }));
