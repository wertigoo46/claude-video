// ================= Episod 1: the catering kitchen =================
// I eat with the caterers; the hall manager walks in, bows to me, calls me Tuan Izzuddin; "Hentikan kenduri ni."; his tablet:
// the land changed hands this morning, the new owner is Arif, signed with my power of attorney.
const MGR = [.5, .78], STAFF = [[-3.0, -.15, -PI / 2], [3.3, -.35, PI / 2]], STAFF_SIT = [-1.55, .55, .75];
function kitSet(o = {}) { const scene = dapurK(), c = { scene }; c.d = din(1); scene.add(c.d); if (o.apron !== false) c.ap = apronOn(c.d);
  c.s = [0, 1, 2].map(cateringStaff); c.s.forEach(p => scene.add(p)); if (o.mgr) { c.m = manager(); scene.add(c.m); } return c; }
function kitPose(c, T0, o = {}) { const fr = o.free || [];
  if (!fr.includes(c.d)) { seat6(c.d, DINK[0], DINK[1], 0, .46); sitLife(c.d, T0); hands6(c.d, .38, .78, .14, T0); }
  c.s.forEach((p, i) => { if (fr.includes(p)) return; if (i < 2) { P.reset(p); at(p, ...STAFF[i].slice(0, 2), STAFF[i][2]); stand(p, T0, { arms: true }); hands6(p, .45, .95, .16, T0 + i); p.parts.head.rotation.x += .25; }
    else { seat6(p, STAFF_SIT[0], STAFF_SIT[1], STAFF_SIT[2], .42); sitLife(p, T0); hands6(p, .3, .72, .12, T0); } });
  if (c.m && !fr.includes(c.m)) { P.reset(c.m); at(c.m, MGR[0], MGR[1], yawP(MGR[0], MGR[1], DINK[0], DINK[1])); stand(c.m, T0, { arms: true }); hands6(c.m, .15, 1.0, .12, T0); }
  c.scene.openDoor(o.door ?? 0); }
const DLOOK = c => hd5(c.d);

// 24. "Aku makan kat dapur. Dengan pekerja katering." — the kitchen: steel tables, pots steaming, me on a plastic stool
S(st => ({ caption: 'Aku makan kat dapur.<br>Dengan pekerja katering.', noSafe: true, cine: { fstop: 1.8, bokehBoost: 2 }, setup() { const c = kitSet(), scene = c.scene, cam = K.camera(40);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; kitPose(c, T0); c.d.parts.head.rotation.x += .3;
    cam6(cam, [lerp(2.0, 1.7, ease(k)), 1.8, lerp(3.6, 3.2, ease(k))], V3(-.5, .95, -.5), DLOOK(c)); camAlive(cam, T0, .2); } };
} }));
// 25. "Pinggan plastik. Nasi sejuk." — close: the plastic plate, cold rice, my spoon
S(st => ({ caption: 'Pinggan plastik.<br>Nasi sejuk.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = kitSet(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; kitPose(c, T0, { free: [c.d] }); seat6(c.d, DINK[0], DINK[1], 0, .46); sitLife(c.d, T0); c.d.parts.head.rotation.x += .4;
    const P0 = scene.plate.position.clone(); reach(c.d, 'armR', P0.clone().add(V3(.07, .04, .05 + .015 * Math.sin(T0 * 1.4)))); reach(c.d, 'armL', P0.clone().add(V3(-.2, .02, .08)));
    cam6(cam, [P0.x + .15, P0.y + lerp(.75, .62, ease(k)), P0.z + lerp(.95, .8, ease(k))], P0.clone().add(V3(0, .05, 0)), P0); camAlive(cam, T0, .08); } };
} }));
// 26. "Lepas tu… pengurus dewan masuk." — the swing door opens; the hall manager in a dark suit comes in; I look up
S(st => ({ caption: 'Lepas tu…<br>pengurus dewan masuk.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 2.5, bloom: .8 }, setup() { const c = kitSet({ mgr: true }), scene = c.scene, cam = K.camera(38);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const dr = es(T0, 73.6, .5) * (1 - es(T0, 75.0, .6)) * .9; kitPose(c, T0, { free: [c.m], door: dr });
    walkPath(c.m, T0, 73.8, [[KD[0], KD[1] - .5], [1.55, -1.6], [.95, .2], [MGR[0], MGR[1]]], .95); lookAt(c.d, hd5(c.m), .6 * sm(T0, 74.3, .6)); c.s.forEach(p => lookAt(p, hd5(c.m), .5 * sm(T0, 74.5, .8)));
    cam6(cam, [lerp(-1.4, -1.25, ease(k)), 1.5, lerp(2.6, 2.4, ease(k))], V3(.9, 1.3, -1.6), hd5(c.m)); camAlive(cam, T0, .2); } };
} }));
// 27. "Dia tunduk… pada aku." — in front of my little table he bows, low; the caterers stop
S(st => ({ caption: 'Dia tunduk…<br>pada aku.', noSafe: true, cine: { fstop: 1.5, bokehBoost: 2.5 }, setup() { const c = kitSet({ mgr: true }), scene = c.scene, cam = K.camera(36);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; kitPose(c, T0, { free: [c.m] }); const m = c.m; P.reset(m); at(m, MGR[0], MGR[1], yawP(MGR[0], MGR[1], DINK[0], DINK[1])); stand(m, T0, { arms: true }); hands6(m, .12, .92, .1, T0);
    const b = es(T0, 76.4, .7) * (1 - es(T0, 78.4, .6)); m.rotation.x = .12 * b; m.parts.head.rotation.x += .55 * b; lookAt(c.d, hd5(m), .7); P.brows(c.d, .2); c.s.forEach(p => lookAt(p, hd5(m), .6));
    cam6(cam, [lerp(2.4, 2.2, ease(k)), 1.45, lerp(.9, .75, ease(k))], V3(.05, 1.15, .25), V3(.1, 1.3, .3)); camAlive(cam, T0, .15); } };
} }));
// 28. "Tuan Izzuddin… dewan ni percuma, macam tuan pesan." — over my shoulder: the manager, polite, worried
S(st => ({ caption: '"Tuan Izzuddin…<br>dewan ni percuma, macam tuan pesan."', cine: { fstop: 1.2, bokehBoost: 3 }, setup() { const c = kitSet({ mgr: true }), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; kitPose(c, T0); const m = c.m; lookAt(m, DLOOK(c), .8); speak(m, T0, 79.3, 84.0); P.brows(m, .3); lookAt(c.d, hd5(m), .8);
    otsCam(cam, c.d, m, k, { b0: 1.0, b1: .9, side: -.55 }); camAlive(cam, T0, .12); } };
} }));
// 29. "Tapi… kenapa Encik Arif cakap dia yang bayar?" — the reverse: me, still holding the plastic spoon
S(st => ({ caption: '"Tapi… kenapa Encik Arif<br>cakap dia yang bayar?"', cine: { fstop: 1.2, bokehBoost: 3 }, setup() { const c = kitSet({ mgr: true }), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; kitPose(c, T0); const m = c.m; lookAt(m, DLOOK(c), .8); speak(m, T0, 85.1, 88.0); P.brows(m, .55); lookAt(c.d, hd5(m), .8); P.brows(c.d, -.3 * es(T0, 86.6, .6));
    otsCam(cam, m, c.d, k, { b0: 1.0, b1: .9, side: .55, drop: .2 }); camAlive(cam, T0, .12); } };
} }));
// 30. "Sebab dewan ni… atas tanah aku." — low and close on me: quiet, certain
S(st => ({ caption: 'Sebab dewan ni…<br>atas tanah aku.', cine: { fstop: 1.1, bokehBoost: 3 }, setup() { const c = kitSet({ mgr: true }), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; kitPose(c, T0); lookAt(c.d, hd5(c.m), .7); P.brows(c.d, -.45); c.d.parts.head.rotation.x -= .05;
    closeCam(cam, c.d, k, { d0: 2.1, d1: 1.75, side: .35, up: -.45, drop: .05 }); camAlive(cam, T0, .1); } };
} }));
// 31. "Aku cakap satu ayat je." — I stand; the apron comes off and goes on the table
S(st => ({ caption: 'Aku cakap satu ayat je.', noSafe: true, cine: { fstop: 1.5, bokehBoost: 2.5 }, setup() { const c = kitSet({ mgr: true }), scene = c.scene, cam = K.camera(36), fold = apronFolded(); scene.add(fold); fold.position.set(-.15, .755, .45); fold.rotation.y = .4;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; kitPose(c, T0, { free: [c.d] }); const d = c.d, off = T0 > 93.0; c.ap.visible = !off; fold.visible = off;
    P.reset(d); at(d, DINK[0], DINK[1] + .12, 0); stand(d, T0, { arms: true }); if (!off) { const u = es(T0, 92.2, .7); reach(d, 'armL', LW(d, -.12, 1.4 + .15 * u, .08)); reach(d, 'armR', LW(d, .12, 1.4 + .15 * u, .08)); } else restArms(d, T0, .08);
    lookAt(d, hd5(c.m), .7); P.brows(d, -.4); lookAt(c.m, hd5(d), .8);
    cam6(cam, [lerp(-2.2, -2.0, ease(k)), 1.6, lerp(2.4, 2.2, ease(k))], V3(-.1, 1.4, .2), hd5(d)); camAlive(cam, T0, .15); } };
} }));
// 32. "Hentikan kenduri ni." — close, standing: the one sentence
S(st => ({ caption: '"Hentikan kenduri ni."', cine: { fstop: 1.1, bokehBoost: 3 }, setup() { const c = kitSet({ mgr: true, apron: false }), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; kitPose(c, T0, { free: [c.d] }); const d = c.d; P.reset(d); at(d, DINK[0], DINK[1] + .12, 0); stand(d, T0, { sway: .2 });
    lookAt(d, hd5(c.m), .8); P.brows(d, -.6); speak(d, T0, 94.3, 95.4);
    closeCam(cam, d, k, { d0: 1.95, d1: 1.7, side: .4, up: -.2 }); camAlive(cam, T0, .08); } };
} }));
// 33. "Pengurus buka tablet dia." — the manager takes out his tablet and taps
S(st => ({ caption: 'Pengurus buka tablet dia.', cine: { fstop: 1.3, bokehBoost: 3 }, setup() { const c = kitSet({ mgr: true, apron: false }), scene = c.scene, cam = K.camera(34), tb = landTablet('load', { t0: 96.9 }); scene.add(tb);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; kitPose(c, T0, { free: [c.d] }); const d = c.d; P.reset(d); at(d, DINK[0], DINK[1] + .12, 0); stand(d, T0); lookAt(d, hd5(c.m), .7); P.brows(d, -.4);
    const m = c.m, u = es(T0, 96.1, .7); tb.position.copy(front6(m, .2 + .2 * u, .95 + .25 * u)); tb.rotation.set(0, 0, 0); tb.rotation.y = m.rotation.y + PI; tb.rotateX(.55 * u - .3); tb.updateMatrixWorld(true); tb.draw(T0);
    reach(m, 'armL', tb.localToWorld(V3(.1, -.06, 0))); reach(m, 'armR', tb.localToWorld(V3(-.04 + .02 * Math.sin(T0 * 9) * sm(T0, 96.9, .2), .02, .03))); lookAt(m, tb.position, .8);
    { const F = FACE(m), [f, r] = bodyDir(m); cam6(cam, F.clone().addScaledVector(f, 1.7).addScaledVector(r, -1.1).add(V3(0, -.15, 0)), tb.position.clone().lerp(F, .45), tb.position); } camAlive(cam, T0, .12); } };
} }));
// 34. "Muka dia… terus pucat." — his face, close: the colour drains out of it
S(st => ({ caption: 'Muka dia…<br>terus pucat.', cine: { fstop: 1.1, bokehBoost: 3 }, setup() { const c = kitSet({ mgr: true, apron: false }), scene = c.scene, cam = K.camera(28), tb = landTablet('record'); scene.add(tb); c.d.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; kitPose(c, T0, { free: [c.d] }); const m = c.m; tb.position.copy(front6(m, .4, 1.2)); tb.rotation.set(0, m.rotation.y + PI, 0); tb.rotateX(.25); tb.updateMatrixWorld(true); tb.draw(T0);
    reach(m, 'armL', tb.localToWorld(V3(.1, -.06, 0))); reach(m, 'armR', tb.localToWorld(V3(-.1, -.06, 0))); const pz = es(T0, 99.0, 1.6); m.paleSkin(.7 * pz); lookAt(m, tb.position.clone().lerp(DINK3(), es(T0, 100.3, .5)), .8);
    P.brows(m, -.25 - .45 * pz); m.parts.eyes.forEach(e => e.scale.multiplyScalar(1 + .14 * pz)); m.parts.mouth.scale.y *= 1 + 2.4 * pz;
    closeCam(cam, m, k, { d0: 1.85, d1: 1.6, side: -.45, up: -.15 }); camAlive(cam, T0, .08); } };
} }));
const DINK3 = () => V3(DINK[0], 1.85, DINK[1] + .12);
/** the tablet alone in his hands' place, screen to camera (shots 35–37) */
function tabShot(st, mode, opt, caption, capList) { return { caption, cine: { fstop: 2.0, bokehBoost: 3, bloom: .5 }, setup() { const c = kitSet({ mgr: true, apron: false }), scene = c.scene, cam = K.camera(34), tb = landTablet(mode, opt); scene.add(tb); c.m.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; if (capList) capAt(T0, capList); kitPose(c, T0, { free: [c.d] }); const d = c.d; P.reset(d); at(d, DINK[0], DINK[1] + .12, 0); stand(d, T0);
    tb.position.set(.25, 1.2, .45); tb.rotation.set(-.15, -.5, 0); tb.updateMatrixWorld(true); tb.draw(T0);
    const C = tb.localToWorld(V3(0, opt.y || 0, 0)), N = tb.localToWorld(V3(0, opt.y || 0, 1)).sub(C).normalize(); cam6(cam, C.clone().addScaledVector(N, lerp(opt.d0 || .36, opt.d1 || .3, ease(k))), C, C); camAlive(cam, T0, .05); } }; } }; }
// 35. "Tuan… tanah ni dah tukar nama. Pagi tadi." — the land record: TRANSFER COMPLETE, today, 9:14 in the morning
S(st => tabShot(st, 'record', { hlStatus: T0 => sm(T0, 102.4, .4), hlNew: () => 0, y: .02, d0: .4, d1: .34 }, '"Tuan… tanah ni dah tukar nama.<br>Pagi tadi."'));
// 36. "Pemilik baru… Arif." — the registered owner line lights up red: ARIF BIN ROSLAN
S(st => tabShot(st, 'record', { hlStatus: () => 1, hlNew: T0 => sm(T0, 107.4, .3), y: -.06, d0: .3, d1: .24 }, 'Pemilik baru…', [[0, 'Pemilik baru…'], [107.4, 'Pemilik baru…<br>Arif.']]));
// 37. "Yang sign… guna surat kuasa aku." — the scanned power of attorney: my name; the signature writes itself in
S(st => tabShot(st, 'poa', { sign: T0 => clamp((T0 - 109.2) / 1.4), y: -.02, d0: .38, d1: .3 }, 'Yang sign…<br>guna surat kuasa aku.'));
// 38. "Cuma seorang… pegang surat kuasa tu." — me, very still; slow push in
S(st => ({ caption: 'Cuma seorang…<br>pegang surat kuasa tu.', cine: { fstop: 1.05, bokehBoost: 3 }, setup() { const c = kitSet({ mgr: true, apron: false }), scene = c.scene, cam = K.camera(28);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; kitPose(c, T0, { free: [c.d] }); const d = c.d; P.reset(d); at(d, DINK[0], DINK[1] + .12, 0); stand(d, T0, { sway: .1 }); lookAt(d, V3(1.2, 1.5, 3), .4); P.brows(d, .25 + .2 * es(T0, 113.8, 1));
    closeCam(cam, d, k, { d0: 2.3, d1: 1.55, side: .15, up: -.12, drop: .06 }); camAlive(cam, T0, .05); } };
} }));
