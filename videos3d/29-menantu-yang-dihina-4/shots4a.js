// ================= Menantu Yang Dihina — Episod 4: the cold open (Monday, the board room), the title, that midnight, the morning at Mak's =================
// Cinematic rules (as Ep3): gliding cameras, shallow focus on the speaker, one subject per shot, cuts in the voice pauses.
const titleHTML4 = (T0, t0) => `<div style="position:absolute;top:17%;left:0;right:0;opacity:${sm(T0, t0, .6)}"><div style="font-size:.6em;letter-spacing:.34em;color:#f6f0e2">MENANTU</div><div style="font-size:1.45em;letter-spacing:.03em;color:#ffd24a;margin-top:.08em">YANG DIHINA</div><div style="font-size:.5em;letter-spacing:.32em;color:#ff5a4a;margin-top:.5em;opacity:${sm(T0, t0 + 1.4, .4)}">EPISOD 4</div></div>`;
// board room places: Arif in the big chair (0, -3.15); Mak beside him; me at the foot of the table
const BR = { D: [0, 3.3], M: [1.08, -3.0], G1: [1.1, 3.6], G2: [-1.0, 3.6] };
/** the board room with the cast. o.swivel: the big chair's turn (PI = facing the window, 0 = facing the table) */
function boardCast(o = {}) { const scene = ceoRoom(), c = { scene }; c.ds = seatBoard(scene); c.a = arif(1); seatBoss(scene, c.a); scene.boss.top.rotation.y = o.swivel ?? PI;
  c.m = makMertua(1); c.d = din(1); scene.add(c.m, c.d); if (!o.mak) c.m.visible = false; c.file = policeFile(); scene.add(c.file); c.file.position.set(9, -9, 9);
  { const f = new T.PointLight(0xfff0e2, 3.2, 4.5, 1.5); f.position.set(.6, 1.95, -1.9); scene.add(f); const r = new T.PointLight(0xcfe0ff, 3, 3, 1.5); r.position.set(-.5, 2.3, -3.9); scene.add(r); }
  c.g = [guard(0), guard(1)]; c.g.forEach(g => { scene.add(g); g.visible = !!o.guards; }); return c; }
/** one frame of the board room: directors at the table watching `look`, Arif lounging in the big chair */
function poseBoard(c, T0, o = {}) { c.ds.forEach((d, i) => { atTable(d, T0, { look: .02 }); if (o.look) lookAt(d, o.look, .7 * smooth((T0 - (o.lookT ?? -9) - i * .1) / .4)); });
  const a = c.a; bossSit(a); life(a, T0, { look: .01 }); blink(a, T0, 4); smirk(a, o.smirk ?? .8); P.brows(a, .3); a.parts.torso.rotation.x -= .08;
  if (!o.armsFree) { armHands(a, c.scene); }
  if (c.m.visible && !o.makFree) { const m = c.m; P.reset(m); at(m, BR.M[0], BR.M[1], yawTo2(BR.M, 0, 1)); stand(m, T0, { arms: true }); P.brows(m, .55); smirk(m, .6); reach(m, 'armL', LW(m, .14, 1.05, .2)); reach(m, 'armR', LW(m, -.14, 1.04, .21)); }
  if (!o.dinFree) { const d = c.d; P.reset(d); at(d, BR.D[0], BR.D[1], PI); stand(d, T0, { sway: .25 }); P.brows(d, -.35); } }
const ARIFHEAD = () => V3(0, 1.4, -3.15);
/** a point in a character's head frame (+z is the way the face looks): used to place cameras that always see the face */
const headCam = (p, x, y, z) => { p.updateMatrixWorld(true); return p.parts.head.localToWorld(V3(x, y, z)); };

// 0. "Pagi Isnin. Bilik mesyuarat… syarikat aku sendiri." — the IZZ BINA wall, then the long table, the board seated, the big chair turned to the window
S(st => ({ caption: 'Pagi Isnin.', noSafe: true, cine: { fstop: 2.8, bokehBoost: 2.5, bloom: .8 }, setup() { const c = boardCast({ swivel: 0 }), scene = c.scene, cam = K.camera(38);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Pagi Isnin.'], [1.5, 'Bilik mesyuarat…'], [3.0, 'Bilik mesyuarat…<br>syarikat aku sendiri.']]); poseBoard(c, T0, { look: ARIFHEAD() }); lookAt(c.d, V3(0, 1.3, -3.15), .8); P.brows(c.d, -.5);
    const u = glideE(k), F = FACE(c.d), A = F.clone().add(V3(.85, -.08, -1.25)), B = V3(1.15, 1.72, 3.6); cam6(cam, A.clone().lerp(B, u), F.clone().lerp(V3(0, 1.25, -2.9), smooth(u * 1.3)), u < .55 ? F : V3(0, 1.3, -3.0)); } };
} }));
// 1. "Arif duduk atas kerusi aku." — the big chair at the head swings round: Arif, lounging, smirking
S(st => ({ caption: 'Arif duduk…<br>atas kerusi aku.', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .6 }, setup() { const c = boardCast({ swivel: 0 }), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.boss.top.rotation.y = PI * lerp(.42, 1, es(T0, 5.2, 1.3)); poseBoard(c, T0, { look: ARIFHEAD(), dinFree: true }); c.d.visible = false;
    glide(cam, k, [.35, 1.32, -.55], [.25, 1.3, -.95], [0, 1.15, -3.15], [0, 1.2, -3.15], V3(0, 1.3, -3.0)); } };
} }));
// 2. "Arahan pertama aku sebagai CEO… halau bekas bos ni keluar!" — Arif, close, the chuckle, then the finger down the table at me
S(st => ({ caption: '"Heh… heh…"', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = boardCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Heh… heh…"'], [8.8, '"Arahan pertama aku…<br>sebagai CEO…"'], [11.7, '"Halau bekas bos ni…<br>keluar!"']]); poseBoard(c, T0, { armsFree: true });
    const a = c.a; speak(a, T0, 7.2, 13.5); laughA(a, T0, 7.3, 8.6, .8); smirk(a, 1); P.brows(a, .5 + .3 * es(T0, 11.6, .3)); lookAt(a, V3(BR.D[0], 1.6, BR.D[1]), .8);
    const pt = es(T0, 11.7, .35); reach(a, 'armR', LW(a, -.12, lerp(.95, 1.32, pt), lerp(.3, .62, pt))); reach(a, 'armL', LW(a, .2, .92, .3)); a.parts.torso.rotation.x += .1 * pt;
    closeCam3(cam, a, k, { d0: 1.55, d1: 1.3, side: .3, up: .02, drop: .1 }); } };
} }));
// 3. "Tapi yang buat aku terduduk… satu nama dalam fail tu." — the file on the table under my hand; my fingers cover the last line
S(st => ({ caption: 'Tapi yang buat aku terduduk…', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3.2, bloom: .7 }, setup() { const c = boardCast(), scene = c.scene, cam = K.camera(30);
  c.file.sheet.material.map = blurTex(policeTex(1), 7); c.file.sheet.material.needsUpdate = true;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Tapi yang buat aku terduduk…'], [17.3, 'Satu nama…<br>dalam fail tu.']]); poseBoard(c, T0, { dinFree: true }); const d = c.d;
    P.reset(d); at(d, BR.D[0], BR.D[1], PI); stand(d, T0, { sway: .1 }); P.brows(d, -.6); const lean = es(T0, 14.8, 1.5); d.parts.torso.rotation.x += .35 * lean; d.parts.head.rotation.x += .3;
    c.file.position.set(.05, .9, 2.55); c.file.rotation.y = PI + .08; reach(d, 'armR', V3(.02, .93, 2.42)); reach(d, 'armL', V3(-.32, .93, 2.75));
    const C = V3(.05, .91, 2.55); glide(cam, k, [.35, 1.55, 2.05], [.22, 1.38, 2.2], C.toArray(), V3(.04, .9, 2.5).toArray(), C); } };
} }));
// 4. TITLE — "Menantu Yang Dihina. Episod 4." — the whole room from behind Arif's chair, me small at the far end, the screen behind me
S(st => ({ caption: '', noSafe: true, cine: { fstop: 3.2, bokehBoost: 2, bloom: .9 }, setup() { const c = boardCast({ mak: false }), scene = c.scene, cam = K.camera(40);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setCap(''); poseBoard(c, T0, { look: V3(0, 1.6, 3.3) }); setT(titleHTML4(T0, 19.8), 1);
    glide(cam, k, [2.6, 3.7, -3.4], [2.3, 3.4, -2.9], [0, .7, 1.0], [0, .8, 1.4], V3(0, 1.0, 1.0)); } };
} }));
// ---------- that midnight (Ep3's last scene): the fence wall outside Mak's gate in the rain ----------
// 5. "Tengah malam tu… aku telefon Izzah. Tak angkat." — over my shoulder: the call screen, Memanggil… then Tiada jawapan
S(st => ({ caption: 'Tengah malam tu…', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .9 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(30), tx = [callTex4('ring'), callTex4('miss')], ph = phone5(tx[0], .5); scene.add(ph); scene.car.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setT('', 0); capAt(T0, [[0, 'Tengah malam tu…'], [24.6, 'Aku telefon Izzah.'], [26.2, 'Tak angkat.']]); const d = c.d; seat6(d, 1.55, .05, -.15, .56); sitLife(d, T0); P.brows(d, -.6); c.bag.position.set(1.15, .12, .45);
    d.updateMatrixWorld(true); holdPhone(d, ph, .08, 1.0, .36); setScreen(ph, T0 > 26.2 ? tx[1] : tx[0]); lookAt(d, ph.position, .9);
    const H = ph.position.clone(), F = FACE(d); cam6(cam, H.clone().lerp(F, lerp(.62, .5, glideE(k))).add(V3(.12, .05, -.02)), H, H); rainUpd(c, T0, cam); } };
} }));
// 6. "Kali kedua… Mak yang jawab." — behind me on the wall, the phone at my ear; up in Izzah's lit window a figure: Mak, with Izzah's phone
S(st => ({ caption: 'Kali kedua…', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .8 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(44), ph = phone5(callTex4('ring'), .6); scene.add(ph); scene.car.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Kali kedua…'], [29.0, 'Mak yang jawab.']]); c.d.visible = false;
    const m = c.m; m.visible = true; P.reset(m); at(m, 1.15, -5.7, .45); stand(m, T0, { arms: true }); P.brows(m, .7); m.updateMatrixWorld(true); const up = es(T0, 28.9, .7);
    holdObj(m, 'armR', LW(m, lerp(.16, .2, up), lerp(1.0, 1.55, up), lerp(.3, .06, up)), ph); if (up < .99) ph.lookAt(FACE(m)); else ph.lookAt(LW(m, .9, 1.55, .06)); reach(m, 'armL', LW(m, -.15, 1.0, .2)); lookAt(m, ph.position, .8 * (1 - up));
    if (T0 > 29.6) speak(m, T0, 29.7, 30.3); const F = FACE(m);
    glide(cam, k, [F.x + .72, F.y - .18, F.z + .98], [F.x + .64, F.y - .14, F.z + .88], F.clone().add(V3(0, -.25, 0)).toArray(), F.clone().add(V3(0, -.15, 0)).toArray(), F); rainUpd(c, T0, cam); } };
} }));
// 7. "Hmph! Jangan kacau anak aku lagi, pengemis! Esok dia bebas dari kau!" — inside Izzah's room: Mak, close, Izzah's phone at her ear
S(st => ({ caption: '"Hmph!"', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3, bloom: .7 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(44), ph = phone5(callTex4('live'), .3); scene.add(ph); scene.car.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Hmph!"'], [31.2, '"Jangan kacau anak aku lagi…<br>pengemis!"'], [34.6, '"Esok… dia bebas dari kau!"']]); c.d.visible = false;
    const m = c.m; m.visible = true; P.reset(m); at(m, 1.15, -5.7, .45); stand(m, T0, { arms: true }); P.brows(m, .9); speak(m, T0, 30.6, 36.2); m.updateMatrixWorld(true); holdObj(m, 'armR', LW(m, .2, 1.55, .06), ph); ph.lookAt(LW(m, .9, 1.55, .06)); reach(m, 'armL', LW(m, .18, 1.0, .18));
    m.parts.head.rotation.z += .04 * Math.sin(T0 * 3); const F = FACE(m);
    glide(cam, k, [F.x + .62, F.y - .06, F.z + 1.02], [F.x + .55, F.y - .04, F.z + .9], F.toArray(), F.toArray(), F); rainUpd(c, T0, cam); } };
} }));
// ---------- the next morning at Mak's ----------
// 8. "Pagi esoknya, pagar rumah Mak… berkunci." — the chain and padlock; my hand on the grille; up to me at the shut gate, the house quiet
S(st => ({ caption: 'Pagi esoknya…', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .8 }, setup() { const scene = houseDay(), cam = K.camera(34), d = din(1); scene.add(d);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Pagi esoknya…'], [38.2, 'Pagar rumah Mak…<br>berkunci.']]); P.reset(d); at(d, -.15, .55, PI); stand(d, T0, { sway: .2 }); P.brows(d, -.45); lookAt(d, V3(-.9, 1.6, -4.2), .6);
    const sh = Math.sin(T0 * 18) * .012 * es(T0, 38.3, .2) * (1 - es(T0, 39.4, .3)); reach(d, 'armL', V3(.32 + sh, .98, -.1)); scene.lock.rotation.z = sh * 6;
    const u = glideE(k); cam6(cam, V3(lerp(.95, 2.1, u), lerp(.95, 1.6, u), lerp(.75, 2.7, u)), V3(.38, .9, -.15).lerp(V3(-.4, 1.45, -1.6), u), u < .5 ? V3(.38, .86, -.15) : FACE(d)); } };
} }));
// the signing room: Izzah at the table (seat 1), Mak beside her (seat 0), Arif's lawyer across (seat 4), Arif standing behind Izzah
const SG = { A: [.5, -2.25] };
function signCast() { const scene = makDay(), c = { scene }; c.z = izzah(1); c.m = makMertua(1); c.a = arif(1); c.l = lawyerArif(); scene.add(c.z, c.m, c.a, c.l); c.tear = tears(scene, c.z.parts.head, 2, .012); return c; }
function poseSign(c, T0, o = {}) { const fr = o.free || [], S0 = c.scene.seats;
  if (!fr.includes(c.z)) { seat6(c.z, S0[1][0], S0[1][1], S0[1][2], CHAIR_TOP); sitLife(c.z, T0); P.brows(c.z, -.7); c.z.parts.head.rotation.x += .22; c.z.parts.eyes.forEach(e => e.scale.y *= .82); reach(c.z, 'armL', LW(c.z, .12, .8, .3)); reach(c.z, 'armR', LW(c.z, -.1, .8, .3)); }
  if (!fr.includes(c.m)) { seat6(c.m, S0[0][0] - .05, S0[0][1], S0[0][2] + .35, CHAIR_TOP); sitLife(c.m, T0); P.brows(c.m, .6); reach(c.m, 'armL', LW(c.m, .1, .82, .3)); reach(c.m, 'armR', LW(c.m, -.12, .82, .32)); lookAt(c.m, hd5(c.z), .6); }
  if (!fr.includes(c.l)) { seat6(c.l, S0[4][0], S0[4][1], S0[4][2], CHAIR_TOP); sitLife(c.l, T0); reach(c.l, 'armL', LW(c.l, .12, .82, .32)); reach(c.l, 'armR', LW(c.l, -.12, .82, .33)); lookAt(c.l, hd5(c.z), .5); }
  if (!fr.includes(c.a)) { const a = c.a; P.reset(a); at(a, SG.A[0], SG.A[1], yawTo2(SG.A, 0, -.8)); stand(a, T0, { arms: true }); smirk(a, .8); P.brows(a, .3); reach(a, 'armL', LW(a, .14, 1.02, .2)); reach(a, 'armR', LW(a, -.14, 1.0, .21)); lookAt(a, hd5(c.z), .6); }
  c.tear(T0, o.tear ?? .6); }
// 9. "Dalam rumah… Arif, seorang peguam, dan fail biru." — across the dining room: Arif standing, the lawyer with his briefcase, the blue file on the glass
S(st => ({ caption: 'Dalam rumah…', noSafe: true, cine: { fstop: 2.2, bokehBoost: 3, bloom: .7 }, setup() { const c = signCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dalam rumah…'], [42.1, 'Arif…'], [43.2, 'Arif… seorang peguam…'], [44.9, 'Arif… seorang peguam…<br>dan fail biru.']]); poseSign(c, T0);
    const u = glideE(k), F1 = hd5(c.a).add(V3(0, -.1, 0)), F2 = hd5(c.l).add(V3(0, -.12, 0)), F3 = V3(.6, .8, -.65), L = u < .5 ? F1.clone().lerp(F2, smooth(u * 2)) : F2.clone().lerp(F3, smooth(u * 2 - 1));
    cam6(cam, V3(lerp(3.2, 2.9, u), lerp(1.7, 1.55, u), lerp(-1.5, -1.0, u)), L, L); } };
} }));
// 10. "Izzah duduk. Mata merah." — Izzah, close, head down, the eyes wet
S(st => ({ caption: 'Izzah duduk.', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3.2, bloom: .6 }, setup() { const c = signCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Izzah duduk.'], [47.9, 'Mata merah.']]); poseSign(c, T0, { tear: 1 }); c.z.parts.head.rotation.x += .06 * es(T0, 47.6, .8);
    closeCam3(cam, c.z, k, { d0: 1.15, d1: .95, side: .22, up: -.05, drop: .1 }); } };
} }));
// 11. "Kak Ira, isteri Arif… diam di dapur. Tak berani pandang aku." — the kitchen: Kak Ira at the sink, a cup in her hands; she glances up at me, then down
S(st => ({ caption: 'Kak Ira… isteri Arif.', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .7 }, setup() { const scene = makKitchen(), cam = K.camera(32), w = kakIra(), cup = K.mesh(new T.CylinderGeometry(.04, .035, .09, 20), K.mat(0xf6f2ea, { roughness: .3 })); scene.add(w, cup);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Kak Ira… isteri Arif.'], [51.5, 'Diam di dapur.'], [53.3, 'Tak berani…<br>pandang aku.']]);
    setT(chip6('KAK IRA  ·  ISTERI ARIF', sm(T0, 48.7, .5) * (1 - sm(T0, 53.0, .5))), 1);
    P.reset(w); at(w, .1, -.72, 1.25); stand(w, T0, { sway: .2 }); P.brows(w, -.45); w.parts.head.rotation.x += .18; w.updateMatrixWorld(true);
    const wash = Math.sin(T0 * 2.2) * .03; holdObj(w, 'armR', LW(w, -.06, .98 + wash, .36), cup); reach(w, 'armL', LW(w, .08, .97 - wash, .37)); cup.rotation.z = wash * 4;
    const g = es(T0, 53.4, .35) * (1 - es(T0, 54.2, .4)); lookAt(w, V3(2.3, 1.6, .6), .9 * g); w.parts.head.rotation.x -= .3 * g;
    glide(cam, k, [1.85, 1.55, .85], [1.6, 1.5, .55], FACE(w).toArray(), FACE(w).toArray(), FACE(w)); } };
} }));
// 12. "Mak tolak pen. Sign, Izzah. Cepat. Lepas ni hidup kau senang." — Mak slides the pen across the glass to Izzah's hand, and leans in
S(st => ({ caption: 'Mak tolak pen.', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .6 }, setup() { const c = signCast(), scene = c.scene, cam = K.camera(40);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Mak tolak pen.'], [56.6, '"Sign, Izzah."'], [58.0, '"Sign, Izzah. Cepat."'], [59.3, '"Lepas ni…<br>hidup kau senang."']]); poseSign(c, T0); const m = c.m, pen = scene.pen;
    const u = es(T0, 55.3, 1.0); pen.position.set(lerp(-.5, -.3, u), .795, lerp(-.78, -.86, u)); pen.rotation.set(PI / 2, 0, .6 - .3 * u); reach(m, 'armL', pen.position.clone().add(V3(-.05, .03, .02))); speak(m, T0, 56.6, 60.6); m.parts.torso.rotation.x += .1 * es(T0, 56.4, .5); lookAt(m, V3(-.35, 1.1, -.2), .6);
    const u2 = glideE(k), Fm = FACE(m); cam6(cam, V3(lerp(-.5, -.52, u2), 1.42, lerp(-.15, -.32, u2)), Fm.clone().lerp(pen.position, .3), Fm); } };
} }));
