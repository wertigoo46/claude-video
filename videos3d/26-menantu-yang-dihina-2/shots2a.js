// ================= Menantu Yang Dihina — Episod 2: the hall (after "Hentikan kenduri ni") =================
// The music has stopped. In the aisle by the family table: me (still in the apron), the manager with his tablet behind me,
// Mak and Arif facing me, Izzah between them. Every guest is turned toward us; some film on their phones. The hall is fully dressed
// (kit2.js hallDress). Then the night: my living room, the bank's call; last, Arif in his.
const G2 = { D: [.9, -1.3], M: [-.75, -1.75], A: [-.85, -.45], Z: [-.3, -2.75], G: [1.65, -.6] };
const G2C = V3(0, 1.5, -1.45);
function hall2(o = {}) { const c = hallSet({ apron: true }); hallDress(c.scene, { clear: [-3.3, 1.2] }); hallTex(c.scene); const scene = c.scene; c.b.userData.seat[3] = c.g.userData.seat[3] = .96;   // the throne cushion top is .95: sit on it
  c.m = manager(); scene.add(c.m); c.tb = landTablet('record'); scene.add(c.tb);
  // the guests nearest the aisle film on their phones
  const near = scene.guests.map(g => [g, Math.hypot(g.userData.seat[0] - G2C.x, g.userData.seat[1] - G2C.z)]).sort((a, b) => a[1] - b[1]);
  c.film = near.slice(2, 2 + (o.phones ?? 7)).filter((_, i) => i % 1 === 0).map(([g]) => { const ph = phoneGlow(); scene.add(ph); return [g, ph]; });
  if (o.key) { c.key = bmwKey(2.0); scene.add(c.key); }
  if (o.doc) { c.doc = new T.Group(); const pp = K.mesh(new T.BoxGeometry(.1, .14, .012), K.mat(0xf6f2e8, { roughness: .8 })); pp.rotation.z = .08; c.doc.add(pp); scene.add(c.doc); }
  return c; }
/** everyone in place. o.look: override who looks where */
function pose2(c, T0, o = {}) { const f = c.f, d = c.d, m = f.mak, a = f.arif, z = f.izzah, g = c.m;
  hallPose(c, T0, { free: [d, m, a, z] });
  const put = (p, xy, tgt) => { P.reset(p); at(p, xy[0], xy[1], yawP(xy[0], xy[1], tgt[0], tgt[1])); stand(p, T0, { arms: true, sway: .35 }); restArms(p, T0, .08); };
  put(d, G2.D, [-.6, -1.4]); put(m, G2.M, G2.D); put(a, G2.A, G2.D); put(z, G2.Z, G2.D); put(g, G2.G, [-.3, -1.2]);
  lookAt(d, hd5(o.dLook || m), .8); lookAt(m, hd5(d), .8); lookAt(a, hd5(d), .7); lookAt(z, V3(G2.D[0], 1.0, G2.D[1]), .7); lookAt(g, hd5(d), .6);
  P.brows(m, .55); P.brows(a, .25); P.brows(z, -.5); P.brows(d, -.1); smirk(a, .55);
  // the manager holds the tablet at his chest
  g.updateMatrixWorld(true); const tp = front6(g, .3, 1.12, 0); c.tb.position.copy(tp); c.tb.rotation.set(-.9, g.rotation.y, 0); reach(g, 'armL', front6(g, .28, 1.06, -.12)); reach(g, 'armR', front6(g, .28, 1.06, .12)); if (c.tb.draw) c.tb.draw(T0);
  // the hall watches
  c.scene.guests.forEach((p, i) => lookAt(p, G2C.clone().add(V3(Math.sin(i) * .3, 0, 0)), .65)); [f.wife, ...f.fam, c.b, c.g].forEach(p => p && lookAt(p, G2C, .6));
  c.film.forEach(([p, ph], i) => { const H = FACE(p), dir = G2C.clone().sub(H).setY(0).normalize(), hp = H.clone().addScaledVector(dir, .32).add(V3(0, -.04, 0)); reach(p, i % 2 ? 'armL' : 'armR', hp); ph.position.copy(hp).add(V3(0, .04, 0)); ph.lookAt(H); });
  if (c.doc) { c.doc.position.copy(LW(a, -.09, 1.33, .165)); c.doc.rotation.set(0, a.rotation.y, 0); }
}
const ear = (p, arm) => { p.parts.head.updateMatrixWorld(true); return p.parts.head.localToWorld(V3(arm === 'armL' ? -.27 : .27, .2, .02)); };

// 0. HOOK — "Tanah tu memang patut jadi milik Arif." — Mak, close, her finger at me; the hall behind her
S(st => ({ caption: 'Tanah tu memang patut<br>jadi milik Arif.', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(36), m = c.f.mak;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setT(hook5('TANAH TU MEMANG PATUT', 'JADI MILIK ARIF', 1, '#ffd24a'), 1); pose2(c, T0);
    reach(m, 'armL', hd5(c.d).lerp(hd5(m), .6).add(V3(0, -.3, 0))); speak(m, T0, 0, 2.85); P.brows(m, .65);
    closeCam(cam, m, k, { d0: 1.75, d1: 1.5, side: -.5, up: -.06, drop: .16 }); camAlive(cam, T0, .2); } };
} }));
// 1. "Kau tu… menumpang je dalam keluarga ni." — over Mak's shoulder onto me in the apron, the manager behind me
S(st => ({ caption: 'Kau tu… menumpang je<br>dalam keluarga ni.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(34), m = c.f.mak;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose2(c, T0); speak(m, T0, 3.2, 6.1); reach(m, 'armL', hd5(c.d).lerp(hd5(m), .6).add(V3(0, -.15, 0))); P.brows(c.d, -.35);
    otsCam(cam, m, c.d, k, { b0: 1.0, b1: .85, side: .62, drop: .22 }); camAlive(cam, T0, .2); } };
} }));
// 2. "Depan semua orang." — high over the tables: every face turned to us, phones up
S(st => ({ caption: 'Depan semua orang.', noSafe: true, cine: { fstop: 2.6, bokehBoost: 2 }, setup() { const c = hall2({ phones: 10 }), scene = c.scene, cam = K.camera(40);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose2(c, T0);
    K.dolly(cam, k, [4.6, 3.4, 4.2], [4.2, 3.2, 3.6], [-.3, 1.1, -1.4]); cam.userData.look = V3(-.3, 1.1, -1.4); cam.userData.focusPt = V3(1.5, 1.2, .5); camAlive(cam, T0, .2); } };
} }));
// 3. TITLE — "Menantu Yang Dihina. Episod 2." — the whole dressed hall from the entrance, the aisle to the pelamin, us small in it
S(st => ({ caption: 'Menantu Yang Dihina.', noSafe: true, cine: { fstop: 2.2, bokehBoost: 2.5, bloom: .9 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(40);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Menantu Yang Dihina.'], [10.5, 'Menantu Yang Dihina.<br>Episod 2.']]); pose2(c, T0);
    setT(`<div style="position:absolute;top:18%;left:0;right:0;opacity:${sm(T0, 8.7, .5)}"><div style="font-size:.6em;letter-spacing:.34em;color:#f6f0e2">MENANTU</div><div style="font-size:1.45em;letter-spacing:.03em;color:#ffd24a;margin-top:.08em">YANG DIHINA</div><div style="font-size:.5em;letter-spacing:.32em;color:#ff5a4a;margin-top:.5em;opacity:${sm(T0, 10.5, .4)}">EPISOD 2</div></div>`, 1);
    K.dolly(cam, k, [0, 1.9, 8.1], [0, 1.85, 6.6], [0, 1.6, -5]); cam.userData.look = V3(0, 1.6, -5); cam.userData.focusPt = V3(0, 1.3, -1.3); camAlive(cam, T0, .2); } };
} }));
// 4. "Aku pandang Izzah." — me, close; my eyes go to her
S(st => ({ caption: 'Aku pandang Izzah.', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(36);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose2(c, T0, { dLook: c.f.izzah }); lookAt(c.d, hd5(c.f.mak).lerp(hd5(c.f.izzah), es(T0, 12.6, .6)), .85); P.brows(c.d, -.25);
    closeCam(cam, c.d, k, { d0: 1.35, d1: 1.2, side: -.2, yaw: -.45 }); camAlive(cam, T0, .15); } };
} }));
// 5. "Kenapa sayang sign?" — over my shoulder onto Izzah
S(st => ({ caption: 'Kenapa sayang sign?', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose2(c, T0, { dLook: c.f.izzah }); speak(c.d, T0, 14.4, 15.35); lookAt(c.f.izzah, hd5(c.d), .5);
    otsCam(cam, c.d, c.f.izzah, k, { b0: .9, b1: .75, side: .55, drop: .18 }); camAlive(cam, T0, .15); } };
} }));
// 6. "Dia tunduk." — Izzah, close: her head goes down; Mak's hand on her shoulder
S(st => ({ caption: 'Dia tunduk.', noSafe: true, cine: { fstop: 1.2, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(36), z = c.f.izzah;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose2(c, T0, { dLook: z }); const u = es(T0, 16.2, .8); z.parts.head.rotation.x += .38 * u; P.brows(z, -.6); z.parts.eyes.forEach(e => e.scale.y *= 1 - .4 * u);
    reach(c.f.mak, 'armR', LW(z, -.18, 1.38, 0)); reach(z, 'armL', LW(z, -.04, 1.05, .22)); reach(z, 'armR', LW(z, .04, 1.03, .23));
    closeCam(cam, z, k, { d0: 1.7, d1: 1.5, side: -.3, up: .02, drop: .2 }); camAlive(cam, T0, .12); } };
} }));
// 7. "Mak cakap… abang banyak hutang." — Izzah says it to the floor
S(st => ({ caption: 'Mak cakap…<br>abang banyak hutang.', noSafe: true, cine: { fstop: 1.2, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(34), z = c.f.izzah;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose2(c, T0, { dLook: z }); z.parts.head.rotation.x += .3; P.brows(z, -.6); speak(z, T0, 17.9, 20.1);
    reach(z, 'armL', LW(z, -.04, 1.05, .22)); reach(z, 'armR', LW(z, .04, 1.03, .23));
    closeCam(cam, z, k, { d0: 1.55, d1: 1.4, side: .3, up: -.05, drop: .2 }); camAlive(cam, T0, .12); } };
} }));
// 8. "Hutang?" — me: a fast push in
S(st => ({ caption: 'Hutang?', noSafe: true, cine: { fstop: 1.1, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose2(c, T0, { dLook: c.f.izzah }); P.brows(c.d, .15); c.d.parts.eyes.forEach(e => e.scale.y *= 1.12);
    closeCam(cam, c.d, ease(clamp(k * 1.4, 0, 1)), { d0: 1.85, d1: 1.45, side: .2, yaw: -.6, up: -.06 }); camAlive(cam, T0, .1); } };
} }));
// 9. "Aku tak pernah berhutang… satu sen pun." — side on: me, the manager and his tablet behind me, guests blurred
S(st => ({ caption: 'Aku tak pernah berhutang…<br>satu sen pun.', noSafe: true, cine: { fstop: 1.5, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose2(c, T0, { dLook: c.f.izzah }); P.brows(c.d, .05);
    closeCam(cam, c.d, k, { d0: 1.45, d1: 1.35, side: .15, yaw: -.95, up: -.1 }); camAlive(cam, T0, .15); } };
} }));
// 10. "Siapa yang bagitahu Mak?" — over my shoulder onto Mak; her eyes flick to Arif
S(st => ({ caption: 'Siapa yang bagitahu Mak?', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(34), m = c.f.mak;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose2(c, T0); lookAt(m, hd5(c.d).lerp(hd5(c.f.arif), es(T0, 25.2, .3) * (1 - es(T0, 25.7, .3))), .8);
    otsCam(cam, c.d, m, k, { b0: .95, b1: .8, side: .6, drop: .18 }); camAlive(cam, T0, .15); } };
} }));
// 11. "Arif senyum." — Arif close: the slow smile, a touch at his songkok
S(st => ({ caption: 'Arif senyum.', noSafe: true, cine: { fstop: 1.2, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(36), a = c.f.arif;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose2(c, T0); smirk(a, .3 + .7 * es(T0, 26.1, .8)); a.parts.head.rotation.z += .05; reach(a, 'armR', a.parts.head.localToWorld(V3(.2, .42, .05)).lerp(LW(a, .2, .95, .05), 1 - es(T0, 26.4, .5) * (1 - es(T0, 27.2, .4))));
    closeCam(cam, a, k, { d0: 1.4, d1: 1.2, side: .35, up: -.06 }); camAlive(cam, T0, .12); } };
} }));
// 12. "Aku yang selamatkan tanah tu, Din. Kalau tak… dah kena sita." — Arif, hand on his chest, over my shoulder
S(st => ({ caption: 'Aku yang selamatkan tanah tu, Din.', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(34), a = c.f.arif;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Aku yang selamatkan tanah tu, Din.'], [30.1, 'Kalau tak…<br>dah kena sita.']]); pose2(c, T0, { dLook: a }); smirk(a, .7); speak(a, T0, 28.0, 31.85);
    reach(a, 'armL', LW(a, .05, 1.3, .2)); a.parts.head.rotation.x -= .08;
    otsCam(cam, c.d, a, k, { b0: .95, b1: .8, side: -.6, drop: .16 }); camAlive(cam, T0, .15); } };
} }));
// 13. "Arif ketawa. Pengurus tu kau bayar berapa… nak berlakon?" — low: Arif laughs, his finger at the manager
S(st => ({ caption: 'Arif ketawa.', noSafe: true, cine: { fstop: 1.5, bokehBoost: 3 }, setup() { const c = hall2(), scene = c.scene, cam = K.camera(32), a = c.f.arif;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Arif ketawa.'], [33.9, 'Pengurus tu kau bayar berapa…<br>nak berlakon?']]); pose2(c, T0, { dLook: a });
    const lg = es(T0, 32.5, .3) * (1 - es(T0, 33.8, .3)); a.parts.head.rotation.x -= .25 * lg; a.parts.mouth.scale.y *= 1 + 2.2 * lg * (.6 + .4 * Math.abs(Math.sin(T0 * 14))); smirk(a, .8); speak(a, T0, 34.05, 35.95);
    lookAt(a, hd5(c.m), .6 * es(T0, 33.8, .4)); reach(a, 'armL', hd5(c.m).lerp(hd5(a), .62).add(V3(0, -.25, 0))); lookAt(c.m, hd5(a), .6); P.brows(c.m, -.4);
    closeCam(cam, a, k, { d0: 2.6, d1: 2.35, side: .15, yaw: .3, up: -.25, drop: .05 }); camAlive(cam, T0, .15); } };
} }));
