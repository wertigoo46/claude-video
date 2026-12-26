// ---------- TikTok cover, Episod 6 (Penamat): the AGM hall, front three-quarter on me as I hold Firdaus's BMW key out to him on its ring,
// half a smile; the police and Tan Sri soft behind; stage lights flare. The lawyer and the nearest officer step out of the lens ----------
S(st => ({ caption: '', noSafe: true, cine: { fstop: 1.2, flare: () => SCC.truss[5], flareGain: .8, streak: .5, bokehBoost: 3 }, setup() { const c = arrest6(), scene = c.scene, cam = K.camera(50); window.SCC = scene;
  return { scene, camera: cam, update(t, k) { const T0 = 90.9; scene.screen.draw('transfers', T0); poseF(c, T0, { fLook: c.key.position }); const h = c.h;
    h.updateMatrixWorld(true); holdObj(h, 'armR', LW(h, -.05, 1.6, .46), c.key, V3(0, .07, 0)); c.keyK.position.set(0, .1, 0); c.key.rotation.set(0, Math.atan2(1.25 - c.key.position.x, -4.15 - c.key.position.z), 0); c.ring.visible = false;
    smirk(h, .75, 1); P.brows(h, -.2); lookAt(h, hd5(c.f), .9); c.pol[1].visible = false; c.law.visible = false;
    const H = hd5(h), K0 = c.key.position.clone(); cam.userData.focusPt = K0.clone().lerp(H, .5); camTo(cam, [1.25, 1.6, -4.15], H.clone().add(V3(.21, -.34, 0)).toArray()); } };
} }));
