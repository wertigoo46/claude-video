// ---------- TikTok cover, Episod 6 (Penamat): the AGM hall, front three-quarter on me as I hold Firdaus's BMW key out to him on its ring,
// half a smile; the police and Tan Sri soft behind; stage lights flare. The lawyer and the nearest officer step out of the lens ----------
S(st => ({ caption: '', noSafe: true, cine: { fstop: 1.2, flare: () => SCC.truss[5], flareGain: .8, streak: .5, bokehBoost: 3 }, setup() { const c = arrest6(), scene = c.scene, cam = K.camera(50); window.SCC = scene;
  return { scene, camera: cam, update(t, k) { const T0 = 90.9; scene.screen.draw('transfers', T0); poseF(c, T0, { fLook: c.key.position }); const h = c.h;
    h.updateMatrixWorld(true); holdObj(h, 'armR', LW(h, .14, 1.2, .5), c.key, V3(0, -.075, 0)); c.key.rotation.set(0, h.rotation.y + PI / 2, 0); c.ring.visible = false;
    smirk(h, .75, 1); P.brows(h, -.2); lookAt(h, hd5(c.f), .9); c.pol[1].visible = false; c.law.visible = false;
    const H = hd5(h), K0 = c.key.position.clone(); cam.userData.focusPt = K0.clone().lerp(H, .5); camTo(cam, [1.25, 1.6, -4.15], H.clone().lerp(K0, .42).add(V3(0, -.17, 0)).toArray()); } };
} }));
