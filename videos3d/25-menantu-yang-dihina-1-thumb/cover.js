// ---------- TikTok cover, Menantu Yang Dihina Episod 1: in the apron with a tray of lauk, eyes down; behind me Mak points to the kitchen ----------
S(st => ({ caption: '', noSafe: true, cine: { fstop: 1.25, bokehBoost: 2.5, focus: () => hd5(SCV.d) }, setup() { const c = hallSet({ apron: true }), scene = c.scene, cam = K.camera(38), m = c.f.mak, tr = tray(); scene.add(tr); window.SCV = c;
  return { scene, camera: cam, update(t, k) { const T0 = 20.4; hallPose(c, T0, { free: [c.d, m] });
    const D0 = [5.5, -.55], dir = V3(.77, 0, -.64), sd = V3(.64, 0, .77);
    P.reset(c.d); at(c.d, D0[0], D0[1], Math.atan2(dir.x, dir.z)); stand(c.d, T0, { arms: true }); c.d.updateMatrixWorld(true);
    const hp = front6(c.d, .34, 1.08); tr.position.copy(hp); tr.rotation.set(0, c.d.rotation.y, 0);
    reach(c.d, 'armL', front6(c.d, .32, 1.06, -.2)); reach(c.d, 'armR', front6(c.d, .32, 1.06, .2));
    c.d.parts.head.rotation.x += .22; c.d.parts.head.rotation.y -= .12; P.brows(c.d, -.5);
    const M0 = V3(D0[0], 0, D0[1]).addScaledVector(dir, -1.05).addScaledVector(sd, -.85);
    P.reset(m); at(m, M0.x, M0.z, yawP(M0.x, M0.z, D0[0], D0[1])); stand(m, T0, { arms: true }); restArms(m, T0, .08);
    const kd = M0.clone().addScaledVector(sd, -1.3).addScaledVector(dir, 1.6).setY(1.6), sh = LW(m, .25, 1.42, 0), pt = sh.clone().add(kd.clone().sub(sh).normalize().multiplyScalar(.62)); reach(m, nearArm(m, kd), pt);
    lookAt(m, hd5(c.d), .8); P.brows(m, .55); m.parts.mouth.scale.y *= 2.4;
    const F = hd5(c.d); cam6(cam, F.clone().addScaledVector(dir, 3.5).addScaledVector(sd, .05).add(V3(0, -.35, 0)), F.clone().add(V3(0, -.62, 0)).addScaledVector(sd, -.5), F); } };
} }));
