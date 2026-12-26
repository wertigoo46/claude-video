// ---------- TikTok cover, Episod 5: Rina's kitchen at night. I hold the old photo up to read it: its back faces you,
// "Firdaus. Dua tahun." in her handwriting. Behind me, backlit in the hall doorway, Rina. The pendant lamp flares between us ----------
S(st => ({ caption: '', noSafe: true, cine: { fstop: 1.0, flare: () => SCC.lamp, flareGain: .9, streak: .4, bokehBoost: 3 }, setup() { const scene = kitchen(), cam = K.camera(50); window.SCC = scene; scene.chairs[3].visible = false;
  const h = haziq(), r = rina(); scene.add(h, r); const kl = new T.PointLight(0xffd0a0, 1.2, 3, 1.6); kl.position.set(1.7, 1.9, 1.5); scene.add(kl);
  return { scene, camera: cam, update(t, k) { const T0 = 126.0, ph = scene.photo; ph.rotation.order = 'YXZ';
    P.reset(h); at(h, .6, 1.05, PI / 2 + .22); stand(h, T0, { arms: true }); h.updateMatrixWorld(true);
    ph.position.copy(LW(h, 0, .98, .44)); const c = LW(h, 0, 1.22, 0); ph.rotation.set(.28, Math.atan2(c.x - ph.position.x, c.z - ph.position.z), 0);
    ph.children[5].rotation.set(0, PI, 0); ph.updateMatrixWorld(true);
    reach(h, 'armL', ph.localToWorld(V3(.19, -.04, 0))); reach(h, 'armR', ph.localToWorld(V3(-.19, -.04, 0)));
    lookAt(h, ph.position, .8); P.brows(h, -.35); h.parts.eyes.forEach(e => e.scale.set(1.08, 1.2, 1)); h.parts.mouth.scale.y *= 2.2;
    P.reset(r); at(r, -2.85, -.12, PI / 2 + .15); stand(r, T0, { arms: true }); reach(r, 'armL', LW(r, -.1, .95, .2)); reach(r, 'armR', LW(r, .1, .95, .22)); lookAt(r, hd5(h), .7); smirk(r, .3, 1);
    cam.userData.focusPt = ph.position.clone().lerp(hd5(h), .4); camTo(cam, [2.65, 1.45, .9], [-1.5, 1.08, .92]); } };
} }));
