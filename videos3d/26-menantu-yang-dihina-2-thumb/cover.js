// ---------- TikTok cover, Menantu Yang Dihina Episod 2: Arif in front, smirking, the surat kuasa held up; Mak beside him
// arms folded, sneering; Izzah behind them, eyes down. Seen from where I stand (my shoulder dark at the left edge). ----------
S(st => ({ caption: '', noSafe: true, cine: { fstop: 1.4, bokehBoost: 2.5, focus: () => hd5(window.SCV.f.arif) }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(36), doc = suratKuasa(); scene.add(doc); window.SCV = c;
  return { scene, camera: cam, update(t, k) { const T0 = 26.6, f = c.f, a = f.arif, m = f.mak, z = f.izzah, d = c.d; pose2(c, T0);
    const CAM = V3(.05, 1.5, 2.35), put = (p, x, zz) => { P.reset(p); at(p, x, zz, yawP(x, zz, CAM.x, CAM.z)); stand(p, T0, { arms: true }); restArms(p, T0, .08); };
    put(a, .36, -.5); put(m, -.55, -1.0); put(z, -.08, -2.05); P.reset(d); at(d, -.75, .55, yawP(-.75, .55, .2, -.6)); stand(d, T0, { arms: true }); restArms(d, T0, .05);
    [a, m, z, d].forEach(p => p.updateMatrixWorld(true));
    // Arif: the smirk, chin up, the paper held up by his face toward me
    smirk(a, 1); P.brows(a, .45); lookAt(a, CAM, .9); a.parts.head.rotation.x -= .08; a.parts.head.rotation.z += .06;
    const dh = LW(a, -.26, 1.18, .34); holdObj(a, 'armL', dh, doc); doc.position.copy(dh).add(V3(0, .15, 0)); doc.lookAt(CAM); doc.rotateZ(.12);
    // Mak: arms folded, a sneer
    lookAt(m, CAM, .85); P.brows(m, .7); m.parts.mouth.scale.y *= 2.2; reach(m, 'armL', LW(m, .14, 1.12, .2)); reach(m, 'armR', LW(m, -.14, 1.1, .21)); m.parts.mouth.scale.y /= 1.6; smirk(m, .6);
    // Izzah: head down, hands together
    lookAt(z, V3(CAM.x, .6, CAM.z), .8); z.parts.head.rotation.x += .25; P.brows(z, -.7); reach(z, 'armL', LW(z, -.04, 1.02, .22)); reach(z, 'armR', LW(z, .04, 1.0, .23));
    lookAt(d, hd5(a), .8);
    const F = hd5(a); cam6(cam, CAM, F.clone().lerp(hd5(m), .45).add(V3(0, -.3, 0)), F); } };
} }));
