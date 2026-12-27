// 14. "Mak tunjuk muka aku." — side on, both of us: her finger a hand's width from my face
S(st => ({ caption: 'Mak tunjuk muka aku.', noSafe: true, cine: { fstop: 1.5, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(34), m = c.f.mak;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose2(c, T0); const u = es(T0, 36.6, .5); reach(m, 'armL', hd5(c.d).lerp(hd5(m), lerp(.75, .35, u)).add(V3(0, -.2, 0))); P.brows(m, .7); P.brows(c.d, -.3);
    closeCam(cam, c.d, k, { d0: 1.7, d1: 1.5, side: -.45, yaw: .7 }); camAlive(cam, T0, .15); } };
} }));
// 15. "Kenduri anak aku pun kau nak rosakkan. Memang menantu pembawa malu." — Mak, the guests behind her, a slow push
S(st => ({ caption: 'Kenduri anak aku pun<br>kau nak rosakkan.', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(34), m = c.f.mak;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Kenduri anak aku pun<br>kau nak rosakkan.'], [40.8, 'Memang menantu<br>pembawa malu.']]); pose2(c, T0); speak(m, T0, 38.5, 42.85); P.brows(m, .7);
    reach(m, 'armR', LW(m, .3, 1.15, .25).lerp(LW(m, .45, 1.35, .3), es(T0, 40.9, .4))); m.parts.head.rotation.z += .05 * Math.sin(T0 * 2.2);
    closeCam(cam, m, k, { d0: 1.9, d1: 1.45, side: .45, up: -.08, drop: .12 }); camAlive(cam, T0, .15); } };
} }));
// 16. "Aku suruh pengurus teruskan kenduri. Adik ipar aku tak salah." — I turn to the manager; he bows; up on the pelamin the bride and groom wait
S(st => ({ caption: 'Aku suruh pengurus<br>teruskan kenduri.', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(36), g = c.m;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Aku suruh pengurus<br>teruskan kenduri.'], [45.6, 'Adik ipar aku… tak salah.']]); pose2(c, T0, { dLook: g });
    lookAt(c.d, hd5(g), .9 * es(T0, 43.5, .4)); reach(c.d, 'armR', front6(c.d, .35, 1.1, .2).lerp(front6(c.d, .45, 1.15, .45), es(T0, 44.0, .4) * (1 - es(T0, 45.0, .5))));
    const bw = es(T0, 44.6, .4) * (1 - es(T0, 46.2, .6)); g.parts.torso.rotation.x += .32 * bw; g.parts.head.rotation.x += .25 * bw;
    lookAt(c.b, G2C, .5); lookAt(c.g, G2C, .5);
    closeCam(cam, c.d, k, { d0: 1.7, d1: 1.5, side: .3, yaw: .55 }); camAlive(cam, T0, .2); } };
} }));
// 17. "Mak terus sindir. Tengok… takut kantoi." — Mak, arms folded, smirking to the aunties at the family table
S(st => ({ caption: 'Mak terus sindir.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(34), m = c.f.mak;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Mak terus sindir.'], [48.9, 'Tengok…<br>takut kantoi.']]); pose2(c, T0); const aunt = c.f.fam[0];
    m.rotation.y += -.6 * es(T0, 47.6, .6); lookAt(m, hd5(aunt), .7 * es(T0, 47.6, .5)); smirk(m, .8); P.brows(m, .35); speak(m, T0, 49.0, 50.3);
    reach(m, 'armL', LW(m, .14, 1.12, .2)); reach(m, 'armR', LW(m, -.14, 1.1, .21)); lookAt(aunt, hd5(m), .6); smirk(aunt, .5);
    closeCam(cam, m, k, { d0: 1.6, d1: 1.45, side: .3, up: -.05, yaw: -.1 - .55 * es(T0, 47.6, .8) }); camAlive(cam, T0, .15); } };
} }));
// 18. "Arif tepuk bahu aku." — two shot: his hand comes down on my shoulder, twice
S(st => ({ caption: 'Arif tepuk bahu aku.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(34), a = c.f.arif;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const D = G2.D; P.reset(a); pose2(c, T0, { dLook: a });
    const ap = [D[0] - .62, D[1] + .42]; at(a, ap[0], ap[1], yawP(ap[0], ap[1], D[0], D[1])); stand(a, T0, { arms: true }); lookAt(a, hd5(c.d), .7); smirk(a, .8); P.brows(a, .3);
    const tap = Math.max(0, Math.sin((T0 - 51.0) * 9)) * (T0 > 51.0 && T0 < 52.2 ? 1 : 0); c.d.updateMatrixWorld(true); reach(a, 'armL', LW(c.d, .2, 1.5 + .06 * tap, 0)); P.brows(c.d, -.25);
    { const A = FACE(a), Dd = FACE(c.d), M = A.clone().lerp(Dd, .45), dir = Dd.clone().sub(A).setY(0).normalize(), r = V3(dir.z, 0, -dir.x).multiplyScalar(1); cam6(cam, M.clone().addScaledVector(r, lerp(2.0, 1.8, ease(k))).addScaledVector(dir, -.25).add(V3(0, -.08, 0)), M.clone().add(V3(0, -.16, 0)), A); }; camAlive(cam, T0, .15); } };
} }));
// 19. "Minggu depan, aku robohkan dewan ni. Buat parking, kereta aku banyak." — low and wide: Arif sweeps an arm at the chandeliers, his car key swinging
S(st => ({ caption: 'Minggu depan,<br>aku robohkan dewan ni.', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .8 }, setup() { const c = hall2({ key: true }), scene = c.scene, cam = K.camera(30), a = c.f.arif;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Minggu depan,<br>aku robohkan dewan ni.'], [54.7, 'Buat parking…<br>kereta aku banyak.']]); pose2(c, T0, { dLook: a }); speak(a, T0, 52.9, 56.9); smirk(a, .85);
    const sw = es(T0, 53.0, 1.2); const ang = lerp(-.6, .9, sw); reach(a, 'armR', LW(a, Math.sin(ang) * .55, 1.55 + .1 * Math.sin(sw * PI), Math.cos(ang) * .45));
    const kh = LW(a, -.2, 1.05 + .08 * es(T0, 55.4, .4), .3); reach(a, 'armL', kh); c.key.position.copy(kh).add(V3(0, -.07 + .01 * Math.sin(T0 * 6), 0)); c.key.rotation.set(0, a.rotation.y + Math.sin(T0 * 4) * .4, 0);
    lookAt(a, LW(a, Math.sin(ang) * 2, 3.2, 2), .5 * (1 - es(T0, 55.3, .5)));
    closeCam(cam, a, k, { d0: 2.5, d1: 2.25, side: .35, yaw: .35, up: -.42, drop: -.12 }); camAlive(cam, T0, .15); } };
} }));
// 20. "Tapi Mak cakap satu ayat… yang buat aku terdiam." — a slow push on me; the room goes quiet
S(st => ({ caption: 'Tapi Mak cakap satu ayat…<br>yang buat aku terdiam.', noSafe: true, cine: { fstop: 1.1, bokehBoost: 3.5 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose2(c, T0); P.brows(c.d, -.2);
    closeCam(cam, c.d, k, { d0: 1.75, d1: 1.4, side: .1, yaw: .55 }); camAlive(cam, T0, .08); } };
} }));
// Mak beside Izzah, holding her hands; both three-quarter to me
const MZP = [G2.Z[0] - .62, G2.Z[1] + .12];
function makZ(c, T0) { const m = c.f.mak, z = c.f.izzah; P.reset(m); const yi = yawP(MZP[0], MZP[1], G2.Z[0], G2.Z[1]), yd = yawP(MZP[0], MZP[1], G2.D[0], G2.D[1]);
  at(m, MZP[0], MZP[1], yi + Math.atan2(Math.sin(yd - yi), Math.cos(yd - yi)) * .45); stand(m, T0, { arms: true }); const zi = yawP(G2.Z[0], G2.Z[1], MZP[0], MZP[1]), zd = yawP(G2.Z[0], G2.Z[1], G2.D[0], G2.D[1]);
  z.rotation.y = zd + Math.atan2(Math.sin(zi - zd), Math.cos(zi - zd)) * .45; m.updateMatrixWorld(true); z.updateMatrixWorld(true);
  const H = LW(m, 0, 1.05, .3).lerp(LW(z, 0, 1.05, .3), .5); reach(m, 'armL', H.clone().add(V3(.03, .01, 0))); reach(m, 'armR', H.clone().add(V3(-.03, .02, 0))); reach(z, 'armL', H.clone().add(V3(-.02, -.02, 0))); reach(z, 'armR', H.clone().add(V3(.02, -.03, 0))); }
function camMZ(cam, c, k, d0 = 2.0, d1 = 1.75, ang = 0) { const M = FACE(c.f.mak).lerp(FACE(c.f.izzah), .5), dir = V3(G2.D[0] - M.x, 0, G2.D[1] - M.z).normalize().applyAxisAngle(V3(0, 1, 0), ang); cam6(cam, M.clone().addScaledVector(dir, lerp(d0, d1, ease(k))).add(V3(0, -.08, 0)), M.clone().add(V3(0, -.15, 0)), M); }
// 21. "Izzah, kau ceraikan je dia. Mak carikan yang lebih baik… macam Arif." — Mak takes Izzah's hands; her eyes go to Arif
S(st => ({ caption: 'Izzah,<br>kau ceraikan je dia.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(34), m = c.f.mak, z = c.f.izzah, a = c.f.arif;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Izzah,<br>kau ceraikan je dia.'], [63.9, 'Mak carikan yang lebih baik…'], [65.2, 'Mak carikan yang lebih baik…<br>macam Arif.']]); pose2(c, T0);
    makZ(c, T0); P.brows(m, .3); speak(m, T0, 61.5, 66.1);
    const H = LW(z, 0, 1.08, .3); reach(m, 'armL', H.clone().add(V3(.04, 0, 0))); reach(m, 'armR', H.clone().add(V3(-.04, .02, 0))); reach(z, 'armL', H.clone().add(V3(-.02, -.02, 0))); reach(z, 'armR', H.clone().add(V3(.02, -.03, 0)));
    lookAt(m, hd5(c.d).lerp(hd5(a), es(T0, 65.0, .4)), .8); smirk(m, .4 * es(T0, 65.0, .4)); lookAt(z, V3(G2.D[0], .6, G2.D[1]), .5); z.parts.head.rotation.x += .15; z.parts.head.rotation.x += .2; P.brows(z, -.6); smirk(a, .9); lookAt(a, hd5(m), .6);
    camMZ(cam, c, k, 1.7, 1.5, -.25); camAlive(cam, T0, .15); } };
} }));
// 22. "Aku tunggu Izzah pertahankan aku." — over my shoulder onto Izzah and Mak, still holding hands
S(st => ({ caption: 'Aku tunggu Izzah<br>pertahankan aku.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(34), m = c.f.mak, z = c.f.izzah;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose2(c, T0, { dLook: z });
    makZ(c, T0); P.brows(m, .3);
    lookAt(m, hd5(c.d), .5); smirk(m, .5);
    lookAt(z, V3(G2.D[0], 1.0, G2.D[1]), .6); P.brows(z, -.6);
    otsCam(cam, c.d, z, k, { b0: 1.0, b1: .85, side: .55, drop: .2 }); camAlive(cam, T0, .12); } };
} }));
// 23. "Dia cuma cakap… Mak, janganlah cakap kuat-kuat. Orang dengar." — Izzah leans to Mak and whispers, eyes on the guests
S(st => ({ caption: 'Dia cuma cakap…', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(34), m = c.f.mak, z = c.f.izzah;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dia cuma cakap…'], [70.2, 'Mak…<br>janganlah cakap kuat-kuat.'], [72.7, 'Orang dengar.']]); pose2(c, T0);
    makZ(c, T0); P.brows(m, .3); lookAt(m, hd5(z), .6);
    z.parts.torso.rotation.z += -.08; speak(z, T0, 70.3, 73.5); P.brows(z, -.55);
    lookAt(z, hd5(m).lerp(V3(3, 1.2, 1), es(T0, 72.6, .3)), .35); 
    camMZ(cam, c, k, 2.35, 2.15, -.3); camAlive(cam, T0, .12); } };
} }));
// 24. "Kuat-kuat? Itu je?" — me: the disbelief, then my eyes go down to the apron
S(st => ({ caption: 'Kuat-kuat?', noSafe: true, cine: { fstop: 1.2, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Kuat-kuat?'], [75.5, 'Itu je?']]); pose2(c, T0, { dLook: c.f.izzah }); P.brows(c.d, .1 - .5 * es(T0, 75.6, .5));
    c.d.parts.head.rotation.x += .3 * es(T0, 75.9, .6); c.d.parts.head.rotation.z += .05 * Math.sin(T0 * 1.4);
    closeCam(cam, c.d, k, { d0: 1.35, d1: 1.15, side: .2, yaw: -.3, drop: .18 }); camAlive(cam, T0, .1); } };
} }));
// 25. "Aku tanya, surat kuasa tu mana?" — over Izzah's shoulder onto me
S(st => ({ caption: 'Aku tanya,<br>surat kuasa tu mana?', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(34), z = c.f.izzah;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose2(c, T0, { dLook: z }); speak(c.d, T0, 78.3, 79.1); lookAt(z, hd5(c.d), .4); P.brows(c.d, .1);
    otsCam(cam, z, c.d, k, { b0: 1.0, b1: .85, side: -.55, drop: .18 }); camAlive(cam, T0, .12); } };
} }));
// 26. "Izzah bagi Arif… simpan." — (her voice) Arif, close, pats the folded paper in his breast pocket and smiles
S(st => ({ caption: 'Izzah bagi Arif… simpan.', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3 }, setup() { const c = hall2({ doc: true }), scene = c.scene, cam = K.camera(34), z = c.f.izzah, a = c.f.arif;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose2(c, T0, { dLook: z }); speak(z, T0, 80.0, 81.3); z.parts.head.rotation.x += .25; P.brows(z, -.6);
    smirk(a, .95); lookAt(a, hd5(c.d), .7); const pt = es(T0, 80.6, .3); reach(a, 'armL', LW(a, -.08, 1.3 + .02 * Math.sin(T0 * 12) * pt, .2)); c.doc.position.copy(LW(a, -.09, 1.36, .17));
    closeCam(cam, a, k, { d0: 1.6, d1: 1.4, side: .3, up: -.2, drop: .3 }); camAlive(cam, T0, .12); } };
} }));
