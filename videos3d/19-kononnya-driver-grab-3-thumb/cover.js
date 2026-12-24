// ---------- TikTok cover, Episod 3: the chairman faces us at last — my father, the share-transfer folder in his hands;
// Firdaus behind his chair, a hand on its back, smirking down at me ----------
S(st => ({ caption: '', setup() { const c = room({ stand: true, swivel: 0 }), scene = c.scene, cam = K.camera(40), fd = sharesFolder(); scene.add(fd); tsLights(scene);
  const rim = new T.PointLight(0xffd9a8, 3.5, 3, 1.5); rim.position.set(1.4, 2.3, -3.6); scene.add(rim);
  return { scene, camera: cam, update(t, k) { const T0 = 118.9; drawTV(scene, T0, 'cctv', 69.9);
    pose(c, T0, { stand: true, look: V3(0, 1.4, -3.1), lookW: .5, fLook: HZUP() }); const ts = c.ts; readFolder(fd, ts);
    lookAt(ts, cam.position, .5); P.brows(ts, -.3); smirk(c.f, 1.0, -1); c.h.visible = false; lookAt(c.f, cam.position, .7); P.brows(c.f, .35); c.f.parts.eyes.forEach(e => e.scale.y = .7);
    frameCam(cam, 1, [.42, 1.0, -3.05], [-.75, 1.5, -1.45], 4.1, 4.1); } };
} }));
