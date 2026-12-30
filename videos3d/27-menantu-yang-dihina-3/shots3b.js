// ================= Episod 3: Mak's house, late afternoon =================
// The dining table by the window, the sun low and gold through the lace: Izzah, Arif (back to the wall, eating), Mak; me standing.
const MS = { Z: 0, A: 1, M: 2 }, MDIN = [1.25, .35];
function makCast() { const scene = makHouse(), c = { scene }; c.a = arif(1); c.m = makMertua(1); c.z = izzah(1); c.d = din(1); scene.add(c.a, c.m, c.z, c.d);
  c.spoon = new T.Group(); c.spoon.add(box(.012, .004, .13, 0xc8ccd2, 0, 0, 0, { metalness: .9, roughness: .25 })); c.spoon.add(K.mesh(new T.SphereGeometry(.018, 10, 6), K.mat(0xc8ccd2, { metalness: .9, roughness: .25 }), 0, 0, .07)); scene.add(c.spoon);
  c.letter = fakeLetter(); c.letter.visible = false; scene.add(c.letter); return c; }
const seatOf = (c, i) => c.scene.seats[i];
/** everyone at the table; o.eat: Arif eats (a spoonful every ~2.4 s); o.free: people the shot poses itself */
function poseTable(c, T0, o = {}) { const fr = o.free || [];
  [[c.z, MS.Z], [c.a, MS.A], [c.m, MS.M]].forEach(([p, i]) => { if (fr.includes(p)) return; const s = seatOf(c, i); seat6(p, s[0] + (p === c.m ? .05 : p === c.z ? -.05 : 0), s[1], s[2], CHAIR_TOP); sitLife(p, T0); });
  if (!fr.includes(c.z)) { P.brows(c.z, -.35); c.z.parts.head.rotation.x += .2; reach(c.z, 'armL', LW(c.z, .1, .78, .3)); reach(c.z, 'armR', LW(c.z, -.06, .78, .3)); }
  if (!fr.includes(c.m)) { reach(c.m, 'armL', LW(c.m, .08, .82, .28)); reach(c.m, 'armR', LW(c.m, -.12, .8, .3)); P.brows(c.m, .5); }
  if (!fr.includes(c.a)) { const a = c.a; smirk(a, .7); P.brows(a, .2); reach(a, 'armL', LW(a, .1, .8, .36));
    const cyc = o.eat ? (T0 * .42) % 1 : 0, up = o.eat ? Math.sin(PI * clamp(cyc / .5)) : 0, plate = V3(.0, .84, -.86), mouth = FACE(a).add(V3(0, -.12, .12)), hp = plate.clone().lerp(mouth, up);
    holdObj(a, 'armR', hp, c.spoon); c.spoon.rotation.set(-.3 - .8 * up, a.rotation.y, 0); if (o.eat) lookAt(a, plate.clone().lerp(V3(MDIN[0], 1.6, MDIN[1]), .4 + .6 * up), .6); }
  if (!fr.includes(c.d)) { P.reset(c.d); at(c.d, MDIN[0], MDIN[1], yawTo2(MDIN, 0, -1.45)); stand(c.d, T0, { sway: .3 }); P.brows(c.d, -.25); } }
const laughA = (a, T0, t0, t1, amt = 1) => { const u = (T0 > t0 && T0 < t1) ? Math.sin(PI * clamp((T0 - t0) / (t1 - t0))) : 0; if (u > 0) laugh(a, T0, 0, .6 * u * amt); };

// 15. "Petang tu, aku ke rumah Mak." — the dining room in gold light; I come in from the front door, the three of them at the table
S(st => ({ caption: 'Petang tu…<br>aku ke rumah Mak.', noSafe: true, cine: { fstop: 2.8, bokehBoost: 2.5, bloom: .9 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(36);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseTable(c, T0, { eat: true, free: [c.d] }); walkPath(c.d, T0, 60.0, [[3.5, 1.3], [2.3, .85], [MDIN[0], MDIN[1]]], .85); P.brows(c.d, -.3);
    lookAt(c.m, hd5(c.d), .5); lookAt(c.z, hd5(c.d), .4 * es(T0, 61.6, .8));
    glide(cam, k, [3.3, 1.9, 3.4], [2.7, 1.65, 2.6], [.2, 1.1, -.9], [.1, 1.0, -.9], V3(.2, 1.0, -1.2)); } };
} }));
// 16. "Arif tengah makan, sambil gelak." — Arif across the lauk: a spoonful of rice and ayam masak merah, and a laugh
S(st => ({ caption: 'Arif tengah makan…', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: .6 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Arif tengah makan…'], [65.7, 'Sambil gelak.']]); poseTable(c, T0, { eat: true }); laughA(c.a, T0, 65.6, 67.2, 1.2);
    glide(cam, k, [.55, 1.12, .25], [.35, 1.15, .0], [0, 1.15, -1.45], [0, 1.2, -1.45], FACE(c.a)); } };
} }));
// 17. "Dua juta… duit syarikat nasi lemak ke, Din?" — Arif leans back with the spoon, close, grinning up at me
S(st => ({ caption: 'Dua juta…', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dua juta…'], [68.7, 'Duit syarikat nasi lemak ke, Din?']]); poseTable(c, T0); const a = c.a; speak(a, T0, 67.1, 71.3); smirk(a, .9); P.brows(a, .45);
    a.parts.torso.rotation.x -= .1; lookAt(a, hd5(c.d), .85); laughA(a, T0, 70.2, 71.4, .8);
    closeCam3(cam, a, k, { d0: 1.45, d1: 1.22, side: .32, up: .02, drop: .1 }); } };
} }));
// 18. "Alaaa… aku pinjam je." — he waves the spoon, lazy, like it's nothing
S(st => ({ caption: 'Alaaa…<br>aku pinjam je.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseTable(c, T0); const a = c.a; speak(a, T0, 71.4, 74.2); smirk(a, 1); P.brows(a, .5); lookAt(a, hd5(c.d), .7);
    const wv = Math.sin(T0 * 5) * es(T0, 71.5, .4); holdObj(a, 'armR', LW(a, -.22 + .06 * wv, 1.15, .32), c.spoon); c.spoon.rotation.set(-.6, a.rotation.y + .5 * wv, .4); a.parts.head.rotation.z += .06 * Math.sin(T0 * 2.4);
    closeCam3(cam, a, k, { d0: 1.6, d1: 1.42, side: -.3, up: .0, drop: .12 }); } };
} }));
// 19. "Duit kau… duit keluarga jugak, kan Mak?" — he turns to Mak; she's already smiling
S(st => ({ caption: 'Duit kau…', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Duit kau…'], [75.7, 'Duit keluarga jugak…<br>kan Mak?']]); poseTable(c, T0); const a = c.a, m = c.m; speak(a, T0, 74.3, 77.2); smirk(a, .9);
    lookAt(a, hd5(c.d).lerp(hd5(m), es(T0, 75.6, .6)), .9); a.rotation.y += .25 * es(T0, 75.6, .6); a.updateMatrixWorld(true); reach(a, 'armR', LW(a, -.18, .8, .32)); lookAt(m, hd5(a), .7); smirk(m, .6);
    const M = FACE(a).lerp(FACE(m), .5); glide(cam, k, [M.x - .1, 1.12, .55], [M.x - .02, 1.14, .38], [M.x, 1.15, -1.45], [M.x, 1.17, -1.45], M); } };
} }));
// 20. "Mak angguk." — Mak, close: two slow nods
S(st => ({ caption: 'Mak angguk.', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseTable(c, T0); const m = c.m; lookAt(m, hd5(c.a), .5); smirk(m, .5); m.parts.head.rotation.x += .14 * Math.max(0, Math.sin((T0 - 77.5) * 4.2)) * (T0 > 77.5 && T0 < 79.0 ? 1 : 0);
    closeCam3(cam, m, k, { d0: 1.3, d1: 1.15, side: -.28, up: .02 }); } };
} }));
// 21. "Berkira sangat! Arif dah banyak tolong keluarga ni. Kau?" — Mak turns on me, finger out
S(st => ({ caption: 'Berkira sangat!', noSafe: true, cine: { fstop: 1.5, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Berkira sangat!'], [81.0, 'Arif dah banyak tolong keluarga ni.'], [83.4, 'Kau?']]); poseTable(c, T0, { free: [c.m] }); const m = c.m, s = seatOf(c, MS.M);
    seat6(m, s[0], s[1], s[2] + .25, CHAIR_TOP); sitLife(m, T0); speak(m, T0, 79.4, 84.3); P.brows(m, .9); lookAt(m, hd5(c.d), .9); reach(m, 'armL', LW(m, .14, .82, .28));
    const pt = es(T0, 83.3, .25); reach(m, 'armR', LW(m, -.1 + .05 * pt, 1.05 + .2 * pt, .35 + .2 * pt)); m.parts.head.rotation.z += .05 * Math.sin(T0 * 3.1);
    closeCam3(cam, m, k, { d0: 1.6, d1: 1.35, side: .35, up: .04, drop: .14 }); } };
} }));
// 22. "Raya pun bawa nasi lemak bungkus." — Mak sneers; behind her, Arif snorts into his rice
S(st => ({ caption: 'Raya pun…<br>bawa nasi lemak bungkus.', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseTable(c, T0); const m = c.m, a = c.a; speak(m, T0, 84.5, 87.9); smirk(m, .9); P.brows(m, .6); lookAt(m, hd5(c.d), .8); m.parts.head.rotation.x -= .08;
    lookAt(a, hd5(c.d), .6); laughA(a, T0, 86.6, 88.0, 1.3);
    const M = FACE(m).lerp(FACE(a), .35); glide(cam, k, [M.x + .55, 1.15, .45], [M.x + .35, 1.15, .25], [M.x - .05, 1.15, -1.45], [M.x - .05, 1.17, -1.45], FACE(m)); } };
} }));
// 23. "Dah la miskin… nak tuduh orang mencuri pula." — over my shoulder: Mak waves me off like a fly
S(st => ({ caption: 'Dah la miskin…', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dah la miskin…'], [89.6, 'Nak tuduh orang mencuri pula.']]); poseTable(c, T0); const m = c.m; speak(m, T0, 88.0, 91.6); P.brows(m, .8); lookAt(m, hd5(c.d), .85);
    const wv = Math.sin(T0 * 6) * es(T0, 89.4, .3) * (1 - es(T0, 91.0, .4)); reach(m, 'armR', LW(m, -.2 + .12 * wv, 1.05, .35)); lookAt(c.d, hd5(m), .8);
    otsCam(cam, c.d, m, k, { b0: 1.3, b1: 1.1, side: -.55, drop: .2 }); } };
} }));
// 24. "Izzah tanya perlahan." — Izzah, close, eyes down at her hands
S(st => ({ caption: 'Izzah tanya… perlahan.', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseTable(c, T0); const z = c.z; P.brows(z, -.55); lookAt(z, hd5(c.a), .45 * es(T0, 93.2, 1.0));
    closeCam3(cam, z, k, { d0: 1.25, d1: 1.08, side: .3, up: .02, drop: .12 }); } };
} }));
// 25. "Arif… betul ke Abang Din berhutang?" — she turns to Arif; small voice
S(st => ({ caption: 'Arif…', noSafe: true, cine: { fstop: 1.5, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Arif…'], [95.3, 'Betul ke…<br>Abang Din berhutang?']]); poseTable(c, T0); const z = c.z, a = c.a; speak(z, T0, 94.2, 97.8); z.parts.head.rotation.x -= .15; lookAt(z, hd5(a), .85); z.rotation.y += .3;
    lookAt(a, hd5(z), .7); smirk(a, .5); closeCam3(cam, z, k, { d0: 1.4, d1: 1.25, side: -.2, yaw: .35, drop: .14 }); } };
} }));
// 26. "Arif hulur sekeping surat." — he draws a folded letter from his shirt, opens it, slides it across to her
S(st => ({ caption: 'Arif hulur…<br>sekeping surat.', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseTable(c, T0); const a = c.a, z = c.z, L = c.letter; L.visible = true; smirk(a, .85); lookAt(a, hd5(z), .7); lookAt(z, L.position, .7);
    const u1 = es(T0, 98.3, 1.0), u2 = es(T0, 99.6, 1.4), P0 = LW(a, .08, 1.25, .16), P1 = LW(a, .06, 1.0, .4), P2 = V3(-.22, .79, -.76);
    const hp = u2 > 0 ? P1.clone().lerp(P2, u2).add(V3(0, .06 * Math.sin(PI * u2), 0)) : P0.clone().lerp(P1, u1); holdObj(a, 'armL', hp, L); L.position.copy(hp); L.rotation.set(-PI / 2 * (u1 * .5 + u2 * .5), a.rotation.y - .3 * u2, 0);
    glide(cam, k, [-.9, 1.25, .2], [-.75, 1.15, .05], [-.2, .95, -1.0], [-.35, .88, -.95], V3(-.3, .9, -.95)); } };
} }));
// 27. "Ini surat bank, Izzah. Tengok nama dia." — the letter in her hands: NOTIS TUNTUTAN HUTANG · Encik Izzuddin · RM850,000 · SEGERA
S(st => ({ caption: 'Ini surat bank, Izzah.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: .5 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Ini surat bank, Izzah.'], [103.6, 'Tengok nama dia.']]); poseTable(c, T0, { free: [c.z] }); const z = c.z, s = seatOf(c, MS.Z), L = c.letter; L.visible = true;
    seat6(z, s[0], s[1], s[2] + .15, CHAIR_TOP); sitLife(z, T0); P.brows(z, -.5); const hp = V3(-.5, .787, -.82); L.position.copy(hp); L.rotation.set(-PI / 2, 0, .12); reach(z, 'armL', V3(-.36, .8, -.84)); reach(z, 'armR', V3(-.64, .8, -.84)); lookAt(z, hp, .9); z.parts.head.rotation.x += .25;
    speak(c.a, T0, 102.0, 104.8); const C = hp.clone().add(V3(0, 0, -.03 + .07 * glideE(k)));
    cam6(cam, C.clone().add(V3(.02, lerp(.62, .5, glideE(k)), .14)), C, C); } };
} }));
// 28. "Surat palsu." — me: I know that letter is fake
S(st => ({ caption: 'Surat palsu.', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseTable(c, T0); c.letter.visible = false; const d = c.d; P.brows(d, .55); lookAt(d, hd5(c.a), .9); d.parts.eyes.forEach(e => e.scale.y *= .85);
    const F = FACE(d); glide(cam, k, [2.95, 1.62, -1.25], [2.72, 1.62, -1.02], F.toArray(), F.toArray(), F); } };
} }));
// 29. "Tapi Mak terus percaya." — Mak snatches the letter out of Izzah's hands
S(st => ({ caption: 'Tapi Mak… terus percaya.', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseTable(c, T0, { free: [c.m] }); const m = c.m, s = seatOf(c, MS.M), L = c.letter, z = c.z; L.visible = true;
    const g = es(T0, 107.2, .6), back = es(T0, 107.9, .7), lean = g * (1 - back);
    seat6(m, s[0], s[1], s[2] + .35 * lean, CHAIR_TOP); m.parts.torso.rotation.x += .35 * lean; m.rotation.y -= .5 * lean; sitLife(m, T0); P.brows(m, .7);
    const Lz = LW(z, 0, 1.0, .34), Lm = LW(m, .0, 1.15, .35), hp = back > 0 ? Lz.clone().lerp(Lm, back) : LW(m, -.1, 1.0, .35).lerp(Lz, g); reach(m, 'armR', hp); reach(m, 'armL', LW(m, .14, .85, .28));
    L.position.copy(back > 0 ? hp : Lz); L.lookAt(back > 0 ? FACE(m) : FACE(z)); lookAt(m, L.position, .9); lookAt(z, L.position, .6); reach(z, 'armL', Lz.clone().add(V3(.06, 0, 0)).lerp(LW(z, .1, .78, .3), back)); reach(z, 'armR', Lz.clone().add(V3(-.06, 0, 0)).lerp(LW(z, -.1, .78, .3), back));
    glide(cam, k, [.1, 1.5, .9], [.0, 1.45, .7], [0, 1.0, -1.3], [.1, 1.05, -1.3], V3(0, 1.05, -1.25)); } };
} }));
// 30. "Hah! Tengok Izzah, tengok. Laki kau ni penipu!" — Mak on her feet, the letter shaking in one hand, the other pointing at me
S(st => ({ caption: 'Hah!', noSafe: true, cine: { fstop: 1.5, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Hah!'], [110.4, 'Tengok Izzah, tengok.'], [112.3, 'Laki kau ni… penipu!']]); poseTable(c, T0, { free: [c.m] }); const m = c.m, s = seatOf(c, MS.M), L = c.letter; L.visible = true;
    P.reset(m); at(m, s[0] + .28, s[1] + .12, 0); stand(m, T0, { arms: true }); speak(m, T0, 109.6, 114.0); P.brows(m, .95); lookAt(m, hd5(c.z).lerp(hd5(c.d), es(T0, 112.2, .4)), .85); m.rotation.y += -.35 * (1 - es(T0, 112.2, .4)) + .1;
    const hp = LW(m, -.12, 1.42 + .03 * Math.sin(T0 * 14), .35); reach(m, 'armL', hp); L.position.copy(hp).add(V3(0, .1, 0)); L.lookAt(FACE(c.z)); L.rotateZ(.15 * Math.sin(T0 * 14));
    reach(m, 'armR', LW(m, .1, 1.35, .55).lerp(LW(m, -.05, 1.45, .6), es(T0, 112.2, .3)));
    closeCam3(cam, m, k, { d0: 1.9, d1: 1.6, side: .45, up: -.1, drop: .2 }); } };
} }));
// 31. "Aku cakap… surat kuasa tu aku dah batalkan pagi tadi." — me, steady, to Arif
S(st => ({ caption: 'Aku cakap…', noSafe: true, cine: { fstop: 1.5, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Aku cakap…'], [115.6, 'Surat kuasa tu…<br>aku dah batalkan pagi tadi.']]); poseTable(c, T0); const d = c.d; speak(d, T0, 115.6, 119.2); P.brows(d, .4); lookAt(d, hd5(c.a), .9);
    { const F = FACE(d); glide(cam, k, [2.5, 1.5, -.95], [2.32, 1.52, -.8], [F.x, F.y - .2, F.z], [F.x, F.y - .18, F.z], F); } } };
} }));
// 32. "Muka Arif berubah. Sekejap je." — Arif's grin drops; the spoon stops halfway
S(st => ({ caption: 'Muka Arif berubah.', noSafe: true, cine: { fstop: 1.2, bokehBoost: 3.2 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Muka Arif berubah.'], [120.9, 'Sekejap je.']]); poseTable(c, T0); const a = c.a; smirk(a, .8 * (1 - es(T0, 119.4, .3))); P.brows(a, .2 - .6 * es(T0, 119.4, .3)); lookAt(a, hd5(c.d), .9);
    a.parts.eyes.forEach(e => e.scale.y *= 1 + .2 * es(T0, 119.4, .3)); holdObj(a, 'armR', LW(a, .05, 1.08, .34), c.spoon); c.spoon.rotation.set(-.6, a.rotation.y, 0);
    closeCam3(cam, a, k, { d0: 1.05, d1: .9, side: .15, up: .0, drop: .1 }); } };
} }));
// 33. "Lepas tu… dia senyum." — slowly the grin comes back, wider
S(st => ({ caption: 'Lepas tu…<br>dia senyum.', noSafe: true, cine: { fstop: 1.2, bokehBoost: 3.2 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseTable(c, T0); const a = c.a; const u = es(T0, 123.3, 1.8); smirk(a, 1.1 * u); P.brows(a, -.3 + .8 * u); lookAt(a, hd5(c.d), .9); a.parts.head.rotation.x -= .06 * u;
    holdObj(a, 'armR', LW(a, .05, 1.08 - .2 * u, .34), c.spoon); c.spoon.rotation.set(-.6, a.rotation.y, 0);
    closeCam3(cam, a, k, { d0: .95, d1: .72, side: -.12, up: -.02, drop: .08 }); } };
} }));
// 34. "Lambat, Din. Lambat." — very close, low, he leans in over the table
S(st => ({ caption: 'Lambat, Din.', noSafe: true, cine: { fstop: 1.1, bokehBoost: 3.4 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(28);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Lambat, Din.'], [127.6, 'Lambat.']]); poseTable(c, T0); const a = c.a; smirk(a, 1.1); P.brows(a, .6); speak(a, T0, 125.8, 128.6); a.parts.torso.rotation.x += .18 * es(T0, 125.9, 1.2); lookAt(a, hd5(c.d), .95);
    closeCam3(cam, a, k, { d0: .85, d1: .7, side: .1, up: -.1, drop: .05 }); } };
} }));
