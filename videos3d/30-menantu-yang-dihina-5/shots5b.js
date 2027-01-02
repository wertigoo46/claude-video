// ================= Menantu Yang Dihina — Episod 5: the lawyer, then Mak's dining room (the humiliation) =================
// ---------- the lawyer's office ----------
function lawCast5() { const scene = lawyerOffice(), c = { scene }; c.l = lawyerDin(); seatIn(scene.chair, c.l); c.d = din(1); scene.add(c.d);
  // the front wall (the camera looks this way past me): plaster, the door, a certificate, a plant, a water dispenser
  const W = box(8, 3, .1, 0xe6e0d4, 0, 1.5, 2.4); scene.add(W); texOn(W, PR.plasterHD('lw2', '#e8e2d6'), 8 / 3, 1, 0xf4f0e8);
  scene.add(box(1.0, 2.15, .06, 0x5a3a22, -1.3, 1.075, 2.33)); scene.add(cyl(.02, .02, .12, 0xd8b040, -.92, 1.0, 2.28, 8, { metalness: .9 }));
  { const f = new T.Group(); f.position.set(.9, 1.7, 2.34); f.rotation.y = PI; scene.add(f); f.add(box(.6, .45, .03, 0xc8a050, 0, 0, 0, { metalness: .6 })); f.add(K.mesh(new T.PlaneGeometry(.52, .37), new T.MeshStandardMaterial({ map: signTex(512, 360, '#f6f0e0', '#2a2a2a', [['SIJIL AMALAN', .09, .3], ['PEGUAM BELA DAN PEGUAM CARA', .05, .5, 600], ['MALAYSIA', .06, .68]]) }), 0, 0, .018)); }
  { const p = new T.Group(); p.position.set(2.2, 0, 2.0); scene.add(p); p.add(cyl(.2, .16, .4, 0x8a5a3a, 0, .2, 0, 16)); for (let i = 0; i < 9; i++) { const l = K.mesh(new T.ConeGeometry(.08, .9, 6), K.mat(0x2a6a3a, { roughness: .8 }), Math.sin(i * 2.4) * .12, .8, Math.cos(i * 2.4) * .12); l.rotation.set(Math.cos(i * 2.4) * .4, 0, -Math.sin(i * 2.4) * .4); p.add(l); } }
  { const w = new T.Group(); w.position.set(-2.4, 0, 2.05); scene.add(w); w.add(box(.35, 1.0, .35, 0xe8eaec, 0, .5, 0)); w.add(cyl(.13, .13, .45, 0x9ac8e8, 0, 1.22, 0, 16, { transparent: true, opacity: .7, roughness: .1 })); }
  return c; }
function poseLaw5(c, T0, o = {}) { const l = c.l; P.reset(l); K.sit(l); l.position.y = l.baseY; life(l, T0, { look: .01 }); blink(l, T0, 4); P.brows(l, o.lBrow ?? .1); l.updateMatrixWorld(true);
  if (!o.lArms) { reach(l, 'armL', LW(l, .14, .82, .34)); reach(l, 'armR', LW(l, -.14, .82, .34)); } lookAt(l, hd5(c.d), .6);
  const d = c.d; P.reset(d); at(d, .15, .45, yawTo2([.15, .45], .6, -1.45)); stand(d, T0, { sway: .2 }); P.brows(d, o.dBrow ?? -.3); lookAt(d, hd5(l), .7); }
// 22. "Aku terus jumpa peguam." — the office, wide: the law reports, my lawyer at his desk, me standing in front of it
S(st => ({ caption: 'Aku terus jumpa peguam.', noSafe: true, cine: { fstop: 2.6, bokehBoost: 2.4, bloom: .7 }, setup() { const c = lawCast5(), scene = c.scene, cam = K.camera(38);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseLaw5(c, T0);
    glide(cam, k, [-1.6, 1.78, 2.05], [-1.4, 1.7, 1.8], [.35, 1.2, -.55], [.45, 1.2, -.7], V3(.5, 1.2, -1.0)); } };
} }));
// 23. "Dengan gambar ni, Tuan… laporan tu boleh runtuh." — my lawyer, close, a finger tapping the desk
S(st => ({ caption: '"Dengan gambar ni, Tuan…"', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = lawCast5(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Dengan gambar ni, Tuan…"'], [79.7, '"Laporan tu… boleh runtuh."']]); poseLaw5(c, T0, { lBrow: .4, lArms: true }); const l = c.l; speak(l, T0, 78.0, 81.1);
    const tp = Math.max(0, Math.sin(T0 * 7)) * .02 * es(T0, 79.8, .3); reach(l, 'armR', LW(l, -.1, .8 + tp, .4)); reach(l, 'armL', LW(l, .14, .82, .34));
    closeCam3(cam, l, k, { d0: 1.45, d1: 1.25, side: .32, up: -.02, drop: .1 }); } };
} }));
// 24. "Aku lega." — me, close, the breath out; the front wall and its door behind me
S(st => ({ caption: 'Aku lega.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = lawCast5(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseLaw5(c, T0, { dBrow: -.3 + .5 * es(T0, 82.1, .6) }); const d = c.d, r = es(T0, 82.1, .8); d.parts.torso.rotation.x -= .05 * r; d.parts.head.rotation.x -= .06 * r; smirk(d, .25 * r);
    const F = FACE(d); glide(cam, k, [1.15, 1.55, -.9], [1.0, 1.55, -.75], F.toArray(), F.toArray(), F); } };
} }));
// 25. "Tapi Kak Ira kena hantar gambar tu… hari ni." — my lawyer, one finger up
S(st => ({ caption: '"Tapi Kak Ira kena hantar gambar tu…"', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = lawCast5(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Tapi Kak Ira kena hantar gambar tu…"'], [86.4, '"Hari ni."']]); poseLaw5(c, T0, { lBrow: .6, lArms: true }); const l = c.l; speak(l, T0, 83.5, 87.2);
    const up = es(T0, 86.3, .4); reach(l, 'armR', LW(l, -.12, lerp(.82, 1.25, up), lerp(.34, .42, up))); reach(l, 'armL', LW(l, .14, .82, .34));
    closeCam3(cam, l, k, { d0: 1.3, d1: 1.1, side: .3, up: -.02, drop: .08 }); } };
} }));
// 26. "Aku telefon Kak Ira. Tak angkat." — at the office window, the phone at my ear… then the screen: Tiada jawapan
S(st => ({ caption: 'Aku telefon Kak Ira.', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .8 }, setup() { const c = lawCast5(), scene = c.scene, cam = K.camera(30), tx = [callTo('Kak Ira', 'ring'), callTo('Kak Ira', 'miss')], ph = phone5(tx[0], .3); scene.add(ph);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Aku telefon Kak Ira.'], [89.4, 'Tak angkat.']]); poseLaw5(c, T0); const d = c.d; P.reset(d); at(d, 2.4, -1.3, PI * .85); stand(d, T0, { sway: .2 }); P.brows(d, -.5 - .3 * es(T0, 89.4, .4));
    d.updateMatrixWorld(true); holdPhone(d, ph, .06, 1.08, .4); setScreen(ph, T0 > 89.3 ? tx[1] : tx[0]); lookAt(d, ph.position, .9);
    const H = ph.position.clone(), F = FACE(d); cam6(cam, H.clone().lerp(F, lerp(.62, .5, glideE(k))).add(V3(.12, .05, .0)), H, H); } };
} }));
// ---------- Mak's dining room ----------
// 27. "Rumah Mak. Arif dah tunggu… pegang telefon Kak Ira." — the room, wide; Arif standing with the phone, Mak at the head, Kak Ira small at the end
S(st => ({ caption: 'Rumah Mak.', noSafe: true, cine: { fstop: 2.6, bokehBoost: 2.4, bloom: .7 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(38);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Rumah Mak.'], [92.2, 'Arif dah tunggu…'], [93.5, 'Arif dah tunggu…<br>pegang telefon Kak Ira.']]); poseMak(c, T0, { raise: .35 + .4 * es(T0, 93.5, .8) });
    glide(cam, k, [.45, 1.85, 3.3], [.65, 1.7, 2.8], [.4, 1.05, -1.1], [.6, 1.15, -1.05], V3(1.1, 1.4, -1.0)); } };
} }));
// 28. "Isteri aku… jumpa pengemis subuh-subuh. Murah betul." — Arif, close, leaning toward his wife, the phone waggled at her
S(st => ({ caption: '"Heh…"', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Heh…"'], [95.8, '"Isteri aku…"'], [97.3, '"Isteri aku…<br>jumpa pengemis subuh-subuh."'], [99.0, '"Murah betul."']]); poseMak(c, T0, { raise: .8 + .05 * Math.sin(T0 * 5) });
    const a = c.a; speak(a, T0, 95.2, 100.1); laughA(a, T0, 95.2, 95.6, .6); smirk(a, 1); P.brows(a, .5 + .2 * es(T0, 99.0, .3)); a.parts.torso.rotation.x += .08 * es(T0, 98.8, .6);
    closeCam3(cam, a, k, { d0: 1.45, d1: 1.25, side: 0, up: .02, drop: .1, yaw: .6 }); } };
} }));
// 29. "Mak tampar meja." — from behind Kak Ira's shoulder: Mak's hand comes down on the glass
S(st => ({ caption: 'Mak tampar meja.', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .6 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseMak(c, T0, { mBrow: .9 }); slapMak(c.m, T0, 100.75, 101.3);
    glide(cam, k, [-.8, 1.45, .95], [-.7, 1.42, .8], [-.05, 1.02, -1.2], [0, 1.04, -1.25], V3(0, 1.0, -1.3)); shake(cam, T0, 101.3, .02); } };
} }));
// 30. "Aku besarkan kau, Ira… kau pilih pengemis?!" — Mak, close, finger at Kak Ira
S(st => ({ caption: '"Aku besarkan kau, Ira…"', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Aku besarkan kau, Ira…"'], [105.2, '"Kau pilih pengemis?!"']]); poseMak(c, T0, { mBrow: 1 }); const m = c.m; speak(m, T0, 103.0, 106.6);
    const pt = es(T0, 105.2, .3); reach(m, 'armR', LW(m, lerp(-.15, -.05, pt), lerp(.86, 1.12, pt), lerp(.4, .55, pt))); m.parts.head.rotation.z += .03 * Math.sin(T0 * 5);
    closeCam3(cam, m, k, { d0: 1.4, d1: 1.2, side: -.2, up: -.02, drop: .08, yaw: -.5 }); } };
} }));
// 31. "Arif tekan skrin." — over Arif's shoulder onto the phone: the gallery, the photos
S(st => ({ caption: 'Arif tekan skrin.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: .8 }, setup() { const c = makCast({ tex: galleryTex(0) }), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseMak(c, T0, { raise: .55 }); const a = c.a; a.updateMatrixWorld(true); showPhone(a, c.ph, LW(a, .1, 1.18, .36), FACE(a)); lookAt(a, c.ph.position, .8);
    const tap = es(T0, 107.35, .15) * (1 - es(T0, 107.6, .15)); reach(a, 'armL', LW(a, -.2, .95, .15).lerp(LW(a, .04, 1.0 + .04 * tap, .38), es(T0, 106.9, .4)));
    const H = c.ph.position.clone(), F = FACE(a), rt = LW(a, 1, 0, 0).sub(LW(a, 0, 0, 0)); cam6(cam, H.clone().lerp(F, lerp(.64, .54, glideE(k))).addScaledVector(rt, .1).add(V3(0, .05, 0)), H, H); } };
} }));
// 32. "Bukti? Dah padam. Macam hidup Din… kosong." — Arif, the phone turned to Kak Ira: the gallery emptying; the grin
S(st => ({ caption: '"Bukti?"', noSafe: true, cine: { fstop: 1.5, bokehBoost: 3 }, setup() { const c = makCast({ tex: galleryTex(0) }), scene = c.scene, cam = K.camera(32), tx = [0, .5, 1].map(galleryTex);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Bukti?"'], [109.9, '"Bukti? Dah padam."'], [110.9, '"Macam hidup Din…"'], [112.2, '"Kosong."']]); poseMak(c, T0, { raise: .85, phTo: hd5(c.i) }); setScreen(c.ph, T0 < 109.7 ? tx[0] : T0 < 110.5 ? tx[1] : tx[2]);
    const a = c.a; speak(a, T0, 108.6, 112.8); smirk(a, 1); P.brows(a, .55);
    closeCam3(cam, a, k, { d0: 1.7, d1: 1.45, side: .35, up: -.02, drop: .2, yaw: .15 }); } };
} }));
// 33. "Dia patahkan kad SIM." — close on Arif's hands: the SIM card bent in two
S(st => ({ caption: 'Dia patahkan kad SIM.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3.4, bloom: .6 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(30), sim = simCard(); sim.scale.setScalar(5); scene.add(sim);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseMak(c, T0, { phone: false }); const a = c.a; a.updateMatrixWorld(true); const M = LW(a, 0, 1.14, .36), sn = es(T0, 113.65, .12), r = LW(a, 1, 0, 0).sub(LW(a, 0, 0, 0));
    sim.position.copy(M); sim.rotation.set(PI / 2, a.rotation.y, 0); sim.L.rotation.z = .9 * sn; sim.R.rotation.z = -.9 * sn; sim.L.position.x = -.0001 - .003 * sn; sim.R.position.x = .0001 + .003 * sn;
    reach(a, 'armR', M.clone().addScaledVector(r, .11).add(V3(0, -.03, 0))); reach(a, 'armL', M.clone().addScaledVector(r, -.11).add(V3(0, -.03, 0))); lookAt(a, M, .8);
    const fw = LW(a, 0, 0, 1).sub(LW(a, 0, 0, 0)); cam6(cam, M.clone().addScaledVector(fw, lerp(1.3, 1.15, glideE(k))).add(V3(0, .3, 0)).addScaledVector(r, -.15), M, M); shake(cam, T0, 113.75, .006); } };
} }));
// 34. "Mulai hari ni… kau tak payah pegang telefon." — over Kak Ira's shoulder: Arif lets the two halves drop on the table in front of her
S(st => ({ caption: '"Mulai hari ni…"', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Mulai hari ni…"'], [116.2, '"Mulai hari ni…<br>kau tak payah pegang telefon."']]); poseMak(c, T0, { phone: false, aLook: hd5(c.i) }); const a = c.a; speak(a, T0, 115.1, 117.9); smirk(a, 1); P.brows(a, .45);
    const F = FACE(a), I = FACE(c.i), dir = F.clone().sub(I).setY(0).normalize(), r = V3(dir.z, 0, -dir.x), u = glideE(k);
    cam6(cam, I.clone().addScaledVector(dir, lerp(-.55, -.45, u)).addScaledVector(r, .32).add(V3(0, .14, 0)), F.clone().add(V3(0, -.1, 0)), F); } };
} }));
// 35. "Mak angguk. 'Bagus, Arif. Ajar sikit bini kau ni.'" — Mak, the slow nod, the pleased look up at Arif
S(st => ({ caption: 'Mak angguk.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Mak angguk.'], [120.1, '"Bagus, Arif."'], [121.2, '"Bagus, Arif.<br>Ajar sikit bini kau ni."']]); poseMak(c, T0, { phone: false, mLook: hd5(c.a), mBrow: .3 }); const m = c.m;
    m.parts.head.rotation.x += .16 * Math.max(0, Math.sin((T0 - 118.5) * 5)) * (T0 > 118.5 && T0 < 119.8 ? 1 : 0); smirk(m, .7); speak(m, T0, 120.0, 122.6);
    closeCam3(cam, m, k, { d0: 1.45, d1: 1.25, side: .25, up: -.02, drop: .08, yaw: .35 }); } };
} }));
// 36. "Mak gelak. 'Pengemis tu nak selamatkan kau? Dia sendiri nak masuk lokap!'" — Mak laughing, head back, then the jab at Kak Ira
S(st => ({ caption: 'Mak gelak.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Mak gelak.'], [124.0, '"Hahaha!"'], [124.95, '"Pengemis tu nak selamatkan kau?"'], [127.0, '"Dia sendiri…<br>nak masuk lokap!"']]); poseMak(c, T0, { phone: false, mBrow: .5 }); const m = c.m;
    laughA(m, T0, 123.95, 124.9, 1.1); m.parts.head.rotation.x -= .12 * Math.sin(PI * clamp((T0 - 123.95) / .95)) * (T0 > 123.95 && T0 < 124.9 ? 1 : 0); speak(m, T0, 124.9, 128.4); smirk(m, .8);
    const pt = es(T0, 127.0, .3); reach(m, 'armR', LW(m, lerp(-.12, -.02, pt), lerp(.82, 1.05, pt), lerp(.32, .52, pt)));
    closeCam3(cam, m, k, { d0: 1.35, d1: 1.15, side: -.15, up: -.02, drop: .08, yaw: -.4 }); } };
} }));
// 37. "Arif sengih. 'Lokap pun terlalu mewah untuk dia, Mak. Patutnya tidur dalam longkang.'" — Arif, the grin, the chuckle, to Mak
S(st => ({ caption: 'Arif sengih.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Arif sengih.'], [130.2, '"Hehe…"'], [130.85, '"Lokap pun terlalu mewah…<br>untuk dia, Mak."'], [133.2, '"Patutnya tidur…<br>dalam longkang."']]); poseMak(c, T0, { phone: false, aLook: hd5(c.m) }); const a = c.a;
    smirk(a, 1); laughA(a, T0, 130.2, 130.8, .8); speak(a, T0, 130.8, 134.9); P.brows(a, .5); reach(a, 'armR', LW(a, .2, .92, .12)); a.parts.torso.rotation.z += .04;
    closeCam3(cam, a, k, { d0: 1.45, d1: 1.25, side: 0, up: .02, drop: .1, yaw: .65 }); } };
} }));
// ---------- Izzah at her door ----------
const doorU = (scene, T0, t0, t1) => { const o = es(T0, t0, .7) * (1 - es(T0, t1, .35)); scene.door.rotation.y = 1.3 * o; scene.doorLight.intensity = 1.5 * o; return o; };
function poseIzz(c, T0, o = {}) { const z = c.z, sc = c.scene; z.visible = true; const P0 = sc.doorAt(o.u ?? .5); P.reset(z); at(z, P0.x, P0.z, o.ry ?? PI / 2); stand(z, T0, { sway: .2 }); P.brows(z, o.brow ?? -.6); reach(z, 'armL', LW(z, -.03, .98, .2)); reach(z, 'armR', LW(z, .03, .98, .2)); }
// 38. "Izzah keluar bilik. 'Kak… betul ke?'" — her door opens; Izzah in the doorway, looking at her sister
S(st => ({ caption: 'Izzah keluar bilik.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: .7 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Izzah keluar bilik.'], [137.5, '"Kak…"'], [138.6, '"Kak… betul ke?"']]); poseMak(c, T0, { phone: false }); const op = doorU(scene, T0, 135.4, 999), w = es(T0, 135.9, 1.0);
    poseIzz(c, T0, { u: lerp(-.1, .5, w) }); const z = c.z; if (w < 1) walkBy(z, w * .6, .25, 1 - w); reach(z, 'armL', LW(z, -.03, .98, .2)); reach(z, 'armR', LW(z, .03, .98, .2)); lookAt(z, hd5(c.i), .6 * es(T0, 136.8, .5)); speak(z, T0, 137.5, 139.4); z.visible = op > .15;
    const F = FACE(z); glide(cam, k, [-1.35, 1.55, 1.25], [-1.6, 1.55, 1.0], [-3.8, 1.35, -.15], F.toArray(), F); } };
} }));
// 39. "Mak jerkah. 'Masuk bilik! Jangan jadi bodoh macam kakak kau!'" — Mak, twisted round in her chair, the finger at the door
S(st => ({ caption: 'Mak jerkah.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Mak jerkah.'], [141.3, '"Masuk bilik!"'], [142.3, '"Jangan jadi bodoh…<br>macam kakak kau!"']]); poseMak(c, T0, { phone: false, mBrow: 1, mLook: V3(-3.7, 1.55, -.15) }); doorU(scene, T0, -9, 999); poseIzz(c, T0);
    const m = c.m; m.parts.torso.rotation.y -= .35; speak(m, T0, 140.2, 143.9); const pt = es(T0, 141.3, .25); reach(m, 'armR', LW(m, lerp(-.15, -.3, pt), lerp(.85, 1.15, pt), lerp(.35, .5, pt)));
    closeCam3(cam, m, k, { d0: 1.4, d1: 1.2, side: .15, up: -.02, drop: .08, yaw: -.25 }); } };
} }));
// 40. "Esok kau pergi mahkamah. Cerai dengan pengemis tu. Mak carikan laki kaya… macam Arif." — Mak, close; at "macam Arif" her eyes go to him, proud
S(st => ({ caption: '"Esok kau pergi mahkamah."', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Esok kau pergi mahkamah."'], [145.7, '"Cerai dengan pengemis tu."'], [147.4, '"Mak carikan laki kaya…"'], [149.0, '"Mak carikan laki kaya…<br>macam Arif."']]);
    const toA = es(T0, 148.9, .5); poseMak(c, T0, { phone: false, mBrow: .8 - .5 * toA, mLook: V3(-3.7, 1.55, -.15).lerp(hd5(c.a), toA) }); doorU(scene, T0, -9, 999); poseIzz(c, T0); const m = c.m; m.parts.torso.rotation.y -= .25 * (1 - toA); speak(m, T0, 144.4, 149.8); smirk(m, .8 * toA);
    closeCam3(cam, m, k, { d0: 1.35, d1: 1.15, side: -.1, up: -.02, drop: .08, yaw: lerp(-.25, .25, toA) }); } };
} }));
// 41. "Izzah… masuk bilik." — Izzah turns, head down, back into the dark; the door shuts
S(st => ({ caption: 'Izzah… masuk bilik.', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .6 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseMak(c, T0, { phone: false, mLook: V3(-3.7, 1.55, -.15) }); const w = es(T0, 150.4, 1.5), op = doorU(scene, T0, -9, 151.5);
    poseIzz(c, T0, { u: lerp(.5, -.25, w), ry: lerp(PI / 2, -PI / 2, es(T0, 150.3, .5)), brow: -.9 }); const z = c.z; z.parts.head.rotation.x += .25; walkBy(z, w * .8, .25, w > 0 && w < 1 ? 1 : 0); reach(z, 'armL', LW(z, -.03, .98, .2)); reach(z, 'armR', LW(z, .03, .98, .2)); const uu = lerp(.5, -.25, w); if (!z._dk) { z.traverse(m => { if (m.material && m.material.color) { m.material = m.material.clone(); m._c0 = m.material.color.clone(); } }); z._dk = 1; } const q = Math.min(1, Math.max(0, (.5 - w) / .38)), dk = .04 + .96 * q * q * (3 - 2 * q); z.traverse(m => { if (m._c0) m.material.color.copy(m._c0).multiplyScalar(dk); }); z.visible = uu > .12;
    glide(cam, k, [-.9, 1.55, 1.7], [-1.1, 1.55, 1.5], [-3.8, 1.2, -.15], [-3.9, 1.2, -.15], V3(-3.7, 1.3, -.15)); } };
} }));
