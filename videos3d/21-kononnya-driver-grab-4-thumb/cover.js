// ---------- TikTok cover, Episod 4: Firdaus sprawled in my chair, shoes on my table, smirking;
// behind him I'm back at the head of the table with my mother's will in my hand ----------
S(st => ({ caption: '', setup() { const c = feetRoom({ aNear: true }), scene = c.scene, cam = K.camera(52); haziqFill(scene, HZ42[0], HZ42[1], 1.8);
  return { scene, camera: cam, update(t, k) { const T0 = 109.0;
    pose4(c, T0, { skip: ['h', 'a'], look: hzHead(c.h), lookW: .65, tsLook: hzHead(c.h), tsW: .5 }); feetPose(c, T0, 1, 1);
    hz42(c, T0, { page: true, face: V3(-1.55, 0, -1.3) }); lookAt(c.h, fHead(c), .85); P.brows(c.h, -.3);
    smirk(c.f, 1.0, -1); lookAt(c.f, cam.position, .6); P.brows(c.f, .35); c.f.parts.eyes.forEach(e => e.scale.y = .7); lookAt(c.a, hzHead(c.h), .6);
    c.a.visible = false; camTo(cam, [.95, 1.95, .1], [-1.3, .9, -1.92]); } };
} }));
