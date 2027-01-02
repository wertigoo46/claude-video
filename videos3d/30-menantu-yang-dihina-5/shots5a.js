// ================= Menantu Yang Dihina — Episod 5: the cold open (Mak's dining room, the flash-forward), the title, midnight, subuh at the surau =================
// Cinematic rules (as Ep3/Ep4): gliding cameras, shallow focus on the speaker, one subject per shot, cuts in the voice pauses.
const titleHTML5 = (T0, t0) => titleHTML4(T0, t0).replace('EPISOD 4', 'EPISOD 5');
// Mak's dining room: Mak at the head (seat 1, facing the room), Kak Ira at the end (seat 5, head down), Arif standing across the table
const MK = { A: [1.25, -1.0] };
function makCast(o = {}) { const scene = makDay5(), c = { scene }; c.m = makMertua(1); c.a = arif(1); c.i = iraBlack(); c.z = izzah(1); scene.add(c.m, c.a, c.i, c.z); c.z.visible = false;
  c.ph = phone5(o.tex === undefined ? iraChatTex() : o.tex, .22); scene.add(c.ph); c.tear = tears(scene, c.i.parts.head, 2, .012);
  { const f = new T.PointLight(0xfff0e0, 2.2, 4, 1.6); f.position.set(-.2, 1.9, .9); scene.add(f); } return c; }
/** one frame of the dining room. o.raise: Arif's phone up (0..1); o.free: characters posed by the shot itself */
function poseMak(c, T0, o = {}) { const fr = o.free || [], S0 = c.scene.seats;
  if (!fr.includes(c.m)) { const m = c.m; seat6(m, S0[1][0], S0[1][1], S0[1][2], CHAIR_TOP); sitLife(m, T0); P.brows(m, o.mBrow ?? .6); reach(m, 'armL', LW(m, .12, .82, .3)); reach(m, 'armR', LW(m, -.12, .82, .32)); lookAt(m, o.mLook || hd5(c.i), .6); }
  if (!fr.includes(c.i)) { const i = c.i; seat6(i, S0[5][0], S0[5][1], S0[5][2], CHAIR_TOP); sitLife(i, T0); P.brows(i, -.7); i.parts.head.rotation.x += o.iDown ?? .25; reach(i, 'armL', LW(i, .08, .6, .3)); reach(i, 'armR', LW(i, -.08, .6, .3)); }
  if (!fr.includes(c.a)) { const a = c.a, r = o.raise ?? 1; P.reset(a); at(a, MK.A[0], MK.A[1], yawTo2(MK.A, -1.2, -.75)); stand(a, T0, { sway: .3 }); smirk(a, o.smirk ?? .8); P.brows(a, .35); lookAt(a, o.aLook || hd5(c.i), .6);
    if (o.phone !== false) showPhone(a, c.ph, LW(a, .16, lerp(.95, 1.38, r), lerp(.22, .42, r)), o.phTo || hd5(c.i)); else c.ph.visible = false; }
  c.tear(T0, o.tear ?? .5); }
/** Mak's slap: the right hand up, then flat down on the glass at t1 */
function slapMak(m, T0, t0, t1) { const up = es(T0, t0, t1 - t0 - .06), dn = es(T0, t1 - .06, .07); const y = lerp(lerp(.82, 1.38, up), .8, dn);
  reach(m, 'armR', LW(m, -.2, y, lerp(.32, .52, up) - .08 * dn)); m.parts.torso.rotation.x += .12 * up; P.brows(m, .6 + .4 * up); m.parts.head.rotation.x -= .06 * up * (1 - dn) - .05 * dn; }
/** hold a phone in the right hand with its screen turned to `to`; the phone sits in front of the palm (never inside the hand) */
function showPhone(p, ph, w, to, off = .115) { holdObj(p, 'armR', w, ph); const d = to.clone().sub(ph.position).normalize(); ph.position.addScaledVector(d, off); ph.lookAt(to); }
const shake = (cam, T0, t, a = .012) => { const s = Math.exp(-Math.max(0, T0 - t) * 9) * (T0 > t ? 1 : 0); cam.position.x += Math.sin(T0 * 90) * a * s; cam.position.y += Math.cos(T0 * 77) * a * s; };

// 0. "Arif angkat telefon Kak Ira depan Mak." — Arif across the table lifts Kak Ira's phone, the chat lit on the screen; Mak and Kak Ira in the foreground blur
S(st => ({ caption: 'Arif angkat telefon Kak Ira…', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .7 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Arif angkat telefon Kak Ira…'], [1.5, 'Arif angkat telefon Kak Ira…<br>depan Mak.']]); poseMak(c, T0, { raise: es(T0, .15, .9), phTo: V3(-.9, 1.3, -.9) });
    const P0 = c.ph.position.clone(), F = FACE(c.a); glide(cam, k, [-.75, 1.42, -.55], [-.55, 1.42, -.35], P0.clone().lerp(F, .35).toArray(), P0.clone().lerp(F, .5).toArray(), P0); } };
} }));
// 1. "Isteri aku… jumpa pengemis tu subuh tadi." — Arif, close: the little chuckle, the phone held up like a trophy
S(st => ({ caption: '"Isteri aku…"', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Heh…"'], [3.0, '"Isteri aku…"'], [4.1, '"Isteri aku…<br>jumpa pengemis tu subuh tadi."']]); poseMak(c, T0, { aLook: hd5(c.m), phTo: V3(-.2, 1.2, -1.3) });
    const a = c.a; speak(a, T0, 2.6, 5.9); laughA(a, T0, 2.6, 3.05, .6); smirk(a, 1); P.brows(a, .5);
    closeCam3(cam, a, k, { d0: 1.5, d1: 1.3, side: 0, up: .02, drop: .1, yaw: .6 }); } };
} }));
// 2. "Mak tampar meja." — Mak at the head of the table: the hand up, then flat on the glass
S(st => ({ caption: 'Mak tampar meja.', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .6 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(36);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseMak(c, T0, { mBrow: .9 }); slapMak(c.m, T0, 6.45, 6.95);
    glide(cam, k, [-.2, 1.5, 1.45], [-.15, 1.45, 1.22], [0, .98, -1.2], [0, 1.0, -1.25], V3(0, 1.0, -1.3)); shake(cam, T0, 6.95, .02); } };
} }));
// 3. "Ira! Kau pun nak derhaka?!" — Mak, close, turned on Kak Ira
S(st => ({ caption: '"Ira!"', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Ira!"'], [9.0, '"Ira!<br>Kau pun nak derhaka?!"']]); poseMak(c, T0, { mBrow: 1 }); const m = c.m; speak(m, T0, 8.2, 10.2); m.parts.head.rotation.z += .03 * Math.sin(T0 * 4);
    reach(m, 'armR', LW(m, -.2, .86, .42)); closeCam3(cam, m, k, { d0: 1.45, d1: 1.25, side: -.2, up: -.02, drop: .08, yaw: -.5 }); } };
} }));
// 4. "Tapi Kak Ira simpan satu benda… yang Arif tak tahu." — Kak Ira, head down; her eyes lift to Arif for a moment, then down again; her hands close in her lap
S(st => ({ caption: 'Tapi Kak Ira simpan satu benda…', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3.2, bloom: .6 }, setup() { const c = makCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Tapi Kak Ira simpan satu benda…'], [12.4, 'Tapi Kak Ira simpan satu benda…<br>yang Arif tak tahu.']]); const up = es(T0, 12.3, .5) * (1 - es(T0, 13.9, .5));
    poseMak(c, T0, { iDown: .25 - .3 * up, tear: .8 }); lookAt(c.i, hd5(c.a), .5 * up); P.brows(c.i, -.7 + .4 * up);
    closeCam3(cam, c.i, k, { d0: 1.2, d1: 1.0, side: .1, up: -.05, drop: .12, yaw: -.6 }); } };
} }));
// 5. TITLE — "Menantu Yang Dihina. Episod 5." — subuh: the surau car park, the lamps still on, the sky going orange behind the dome
S(st => ({ caption: '', noSafe: true, cine: { fstop: 3.2, bokehBoost: 2, bloom: 1.0 }, setup() { const scene = surauDawn(), cam = K.camera(40);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setCap(''); setT(titleHTML5(T0, 14.8), 1);
    glide(cam, k, [5.5, 4.2, 11.5], [4.6, 3.4, 10.2], [-1.2, 2.6, -8], [-1.4, 2.8, -8.5], V3(-1.5, 2.5, -8.5)); } };
} }));
// ---------- midnight: Mak's kitchen in the dark ----------
function kitCast() { const scene = makKitchen({ night: true }), c = { scene }; c.d = din(1); scene.add(c.d); c.ph = phone5(iraMsgTex(1), .6); scene.add(c.ph); return c; }
function poseKit(c, T0) { const d = c.d; P.reset(d); at(d, .25, -.45, 0); stand(d, T0, { sway: .2 }); P.brows(d, -.5); d.updateMatrixWorld(true); holdPhone(d, c.ph, .06, 1.08, .4); lookAt(d, c.ph.position, .9); }
// 6. "Tengah malam tadi… Kak Ira, isteri Arif, hantar mesej." — me in the dark kitchen, the moon at the window behind, the phone lighting my face
S(st => ({ caption: 'Tengah malam tadi…', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: 1.0 }, setup() { const c = kitCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Tengah malam tadi…'], [20.0, 'Kak Ira… isteri Arif…'], [21.5, 'Kak Ira… isteri Arif…<br>hantar mesej.']]); setScreen(c.ph, iraMsgTex(.34)); poseKit(c, T0);
    const F = FACE(c.d); glide(cam, k, [F.x + .55, F.y - .12, F.z + 1.9], [F.x + .35, F.y - .1, F.z + 1.45], F.clone().add(V3(0, -.2, 0)).toArray(), F.clone().add(V3(0, -.12, 0)).toArray(), F); } };
} }));
// 7. "Jangan pergi balai esok. Aku tahu apa Arif buat." — over my shoulder: the chat, one bubble after another
S(st => ({ caption: '"Jangan pergi balai esok."', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .9 }, setup() { const c = kitCast(), scene = c.scene, cam = K.camera(30), tx = [iraMsgTex(.34), iraMsgTex(.67), iraMsgTex(1)];
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Jangan pergi balai esok."'], [24.5, '"Jangan pergi balai esok.<br>Aku tahu apa Arif buat."']]); poseKit(c, T0); setScreen(c.ph, T0 < 22.85 ? tx[0] : T0 < 24.5 ? tx[1] : tx[2]);
    const H = c.ph.position.clone(), F = FACE(c.d); cam6(cam, H.clone().lerp(F, lerp(.64, .52, glideE(k))).add(V3(.1, .05, .03)), H, H); } };
} }));
// ---------- subuh: the surau car park ----------
const SU = { D: [-.3, 4.3], I: [.5, 4.3] };
function surauCast() { const scene = surauDawn(), c = { scene }; c.d = din(1); c.i = iraBlack(); scene.add(c.d, c.i); c.iph = phone5(printPhoto(), .35); scene.add(c.iph); c.iph.visible = false;
  { const kl = new T.PointLight(0xffc890, 5, 5, 1.5); kl.position.set(1.2, 2.3, 5.6); scene.add(kl); const fl = new T.PointLight(0xa8b8ff, 3.5, 5, 1.5); fl.position.set(-1.6, 1.9, 5.4); scene.add(fl); }
  c.pd = pendrive(); c.pd.scale.setScalar(1.4); scene.add(c.pd); c.pd.visible = false; c.tear = tears(scene, c.i.parts.head, 2, .012); return c; }
function poseSu(c, T0, o = {}) { const fr = o.free || [];
  if (!fr.includes(c.d)) { const d = c.d; P.reset(d); at(d, SU.D[0], SU.D[1], PI / 2 - .75); stand(d, T0, { sway: .25 }); P.brows(d, o.dBrow ?? -.35); lookAt(d, hd5(c.i), .45); }
  if (!fr.includes(c.i)) { const i = c.i; P.reset(i); at(i, SU.I[0], SU.I[1], -PI / 2 + .75); stand(i, T0, { sway: .2 }); P.brows(i, o.iBrow ?? -.5); lookAt(i, hd5(c.d), .4);
    if (!o.iArms) { reach(i, 'armL', LW(i, -.03, .98, .22)); reach(i, 'armR', LW(i, .03, .98, .22)); } }
  c.tear(T0, o.tear ?? 0); }
/** Kak Ira's whispering look: a glance over her shoulder now and then */
const glanceBack = (i, T0, t0) => { const g = es(T0, t0, .35) * (1 - es(T0, t0 + .9, .4)); i.parts.head.rotation.y -= .9 * g; };
// 8. "Subuh. Parking surau." — wide: the surau lit, the lamps, my car; me waiting alone under the lamp
S(st => ({ caption: 'Subuh.', noSafe: true, cine: { fstop: 2.6, bokehBoost: 2.4, bloom: 1.0 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(38);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Subuh.'], [27.4, 'Subuh.<br>Parking surau.']]); poseSu(c, T0, { free: [c.i] }); c.i.visible = false; lookAt(c.d, V3(4, 1.5, 6), .6);
    glide(cam, k, [1.6, 2.6, 9.6], [1.1, 1.9, 8.2], [-.6, 1.6, 1.0], [-.4, 1.4, 2.5], FACE(c.d)); } };
} }));
// 9. "Kak Ira datang… pakai tudung hitam, pandang belakang." — she comes across the car park from her car, quick, the black tudung, a look behind her
S(st => ({ caption: 'Kak Ira datang…', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .9 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Kak Ira datang…'], [30.2, 'Kak Ira datang…<br>pakai tudung hitam…'], [31.7, 'Pandang belakang.']]); poseSu(c, T0, { free: [c.i] });
    const i = c.i, u = es(T0, 28.5, 2.6), x = lerp(4.6, SU.I[0], u), z = lerp(5.2, SU.I[1], u); P.reset(i); at(i, x, z, lerp(-PI / 2 - .2, -PI / 2 + .75, es(T0, 30.9, .6))); stand(i, T0, { sway: .2 }); P.brows(i, -.55);
    walkBy(i, u * 4.2, .3, 1 - es(T0, 30.9, .4)); reach(i, 'armL', LW(i, -.03, .98, .22)); reach(i, 'armR', LW(i, .03, .98, .22)); glanceBack(i, T0, 31.8);
    const F = FACE(i); glide(cam, k, [-1.5, 1.62, 5.7], [-1.35, 1.6, 5.55], [x, 1.45, z], F.toArray(), F); } };
} }));
// 10. "Din," (psst) — Kak Ira, close, whispering, eyes darting to the surau door
S(st => ({ caption: '"Psst…"', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3.2, bloom: .8 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Psst…"'], [33.85, '"Din…"']]); poseSu(c, T0); speak(c.i, T0, 33.4, 35.0); glanceBack(c.i, T0, 34.4);
    closeCam3(cam, c.i, k, { d0: 1.2, d1: 1.05, side: .2, up: -.04, drop: .1 }); } };
} }));
// 11. "Surat bank hutang kau tu… palsu. Aku nampak Arif buat sendiri." — over my shoulder onto Kak Ira
S(st => ({ caption: '"Surat bank hutang kau tu…"', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: .8 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Surat bank hutang kau tu…"'], [37.0, '"Surat bank hutang kau tu…<br>palsu."'], [38.3, '"Aku nampak Arif…<br>buat sendiri."']]); poseSu(c, T0, { iBrow: -.7 }); speak(c.i, T0, 35.6, 39.9);
    closeCam3(cam, c.i, k, { d0: 1.35, d1: 1.15, side: .28, up: -.04, drop: .1 }); } };
} }));
// 12. "Dua juta tu… dia guna bayar hutang dia." — Kak Ira, close, the words hard to say
S(st => ({ caption: '"Dua juta tu…"', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3.2 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Dua juta tu…"'], [41.8, '"Dua juta tu…<br>dia guna bayar hutang dia."']]); poseSu(c, T0, { iBrow: -.8 }); speak(c.i, T0, 40.6, 43.0);
    closeCam3(cam, c.i, k, { d0: 1.1, d1: .95, side: .25, up: -.05, drop: .1 }); } };
} }));
// 13. "Aku tanya, 'Kenapa tak bagitahu Izzah?'" — me, close, confused
S(st => ({ caption: 'Aku tanya…', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3.2 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Aku tanya…'], [44.8, '"Kenapa tak bagitahu Izzah?"']]); poseSu(c, T0, { dBrow: -.7 }); c.d.parts.head.rotation.z += .06 * es(T0, 44.8, .5);
    closeCam3(cam, c.d, k, { d0: 1.2, d1: 1.05, side: -.2, up: -.04, drop: .1 }); } };
} }));
// 14. "Dia senyum pahit. Haih…" — Kak Ira: the bitter little smile, then the long breath out, the head drops
S(st => ({ caption: 'Dia senyum pahit.', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3.2, bloom: .7 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dia senyum pahit.'], [48.2, '"Haihh…"']]); poseSu(c, T0, { iBrow: -.9 }); const i = c.i; smirk(i, .45 * es(T0, 46.7, .5)); speak(i, T0, 48.2, 48.9);
    i.parts.head.rotation.x += .2 * es(T0, 48.2, .6); i.parts.torso.rotation.x += .05 * es(T0, 48.2, .6);
    closeCam3(cam, i, k, { d0: 1.05, d1: .92, side: .22, up: -.06, drop: .1 }); } };
} }));
// 15. "Izzah percaya Mak. Mak percaya Arif. Siapa nak percaya aku?" — wider two-shot, the surau lit behind us, then in on her
S(st => ({ caption: '"Izzah percaya Mak."', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .8 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Izzah percaya Mak."'], [50.6, '"Mak percaya Arif."'], [52.4, '"Siapa nak percaya aku?"']]); poseSu(c, T0, { iBrow: -.8, tear: .4 }); speak(c.i, T0, 49.1, 53.7);
    closeCam3(cam, c.i, k, { d0: 1.5, d1: 1.15, side: .12, up: -.03, drop: .1 }); } };
} }));
// 16. "Sepuluh tahun kahwin… dia tak pernah panggil nama aku. 'Perempuan tak guna' je." — Kak Ira, the tears come
S(st => ({ caption: '"Sepuluh tahun kahwin…"', noSafe: true, cine: { fstop: 1.2, bokehBoost: 3.4, bloom: .7 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Sepuluh tahun kahwin…"'], [55.9, '"Dia tak pernah…<br>panggil nama aku."'], [57.5, '"\'Perempuan tak guna\' je."']]); poseSu(c, T0, { iBrow: -1, tear: 1 }); speak(c.i, T0, 54.4, 59.0);
    c.i.parts.head.rotation.x += .08; closeCam3(cam, c.i, k, { d0: 1.05, d1: .88, side: .2, up: -.06, drop: .1 }); } };
} }));
// 17. "Pukul sepuluh kau masuk balai… kena reman." — over her shoulder onto me: the news lands
S(st => ({ caption: '"Pukul sepuluh…"', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Pukul sepuluh… kau masuk balai…"'], [61.5, '"Kena reman."']]); poseSu(c, T0, { dBrow: -.5 - .4 * es(T0, 61.6, .4) }); speak(c.i, T0, 59.5, 62.3);
    closeCam3(cam, c.d, k, { d0: 1.2, d1: 1.05, side: -.2, up: -.04, drop: .1 }); } };
} }));
// 18. "Masa kau dalam lokap… Arif jual saham syarikat kau." — Kak Ira, close, a look behind her first
S(st => ({ caption: '"Masa kau dalam lokap…"', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3.2 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Masa kau dalam lokap…"'], [64.3, '"Arif jual saham…<br>syarikat kau."']]); poseSu(c, T0, { iBrow: -.6 }); speak(c.i, T0, 62.6, 65.8); glanceBack(c.i, T0, 62.45);
    closeCam3(cam, c.i, k, { d0: 1.15, d1: 1.0, side: .2, up: -.05, drop: .1 }); } };
} }));
// 19. "Lepas tu dia lari." — me, close: the shock
S(st => ({ caption: '"Lepas tu dia lari."', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3.2 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseSu(c, T0, { dBrow: -.9 }); const d = c.d; d.parts.head.rotation.x -= .05 * es(T0, 66.6, .3); d.parts.eyes.forEach(e => e.scale.y *= 1 + .15 * es(T0, 66.6, .3));
    closeCam3(cam, d, k, { d0: 1.05, d1: .9, side: -.18, up: -.04, drop: .1 }); } };
} }));
// 20. "Dia tunjuk gambar dalam telefon. Arif… cetak surat palsu tu." — her phone held out to me; in on the photo: Arif at the printer, the letter coming out
S(st => ({ caption: 'Dia tunjuk gambar dalam telefon.', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .9 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dia tunjuk gambar dalam telefon.'], [70.3, 'Arif…'], [71.1, 'Arif… cetak surat palsu tu.']]); poseSu(c, T0, { iArms: true }); const i = c.i; c.iph.visible = true;
    i.updateMatrixWorld(true); const out = 1; showPhone(i, c.iph, LW(i, lerp(.1, .02, out), lerp(.98, 1.22, out), lerp(.22, .42, out)), FACE(c.d)); reach(i, 'armL', LW(i, -.06, .98, .2)); lookAt(i, c.iph.position, .4);
    lookAt(c.d, c.iph.position, .8); const H = c.iph.position.clone(), D = FACE(c.d), u = glideE(clamp((T0 - 68.2) / 3.2));
    const dr = H.clone().sub(D).setY(0).normalize(), rv = V3(dr.z, 0, -dr.x); cam6(cam, H.clone().lerp(D, lerp(.58, .4, u)).addScaledVector(rv, lerp(.26, .2, u)).add(V3(0, .1, 0)), H, H); } };
} }));
// 21. "Lepas tu dia salam aku. Cepat-cepat balik." — side-on: the handshake, quick; she turns and hurries back to her car
S(st => ({ caption: 'Lepas tu dia salam aku.', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .9 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Lepas tu dia salam aku.'], [74.6, 'Cepat-cepat balik.']]); const go = es(T0, 74.5, .5);
    poseSu(c, T0, { free: go > 0 ? [c.i] : [], iArms: true }); const d = c.d, i = c.i, M = V3((SU.D[0] + SU.I[0]) / 2, .98, SU.D[1] + .05), sh = es(T0, 72.9, .35) * (1 - es(T0, 74.2, .3)), bob = Math.sin(T0 * 9) * .012 * sh;
    reach(d, 'armR', V3(M.x - .035, lerp(.88, M.y, sh) + bob, M.z + .01 * sh)); d.parts.head.rotation.x += .06 * sh;
    if (go <= 0) { reach(i, 'armR', V3(M.x + .035, lerp(.88, M.y, sh) + bob, M.z - .0)); reach(i, 'armL', LW(i, -.06, .98, .2)); glanceBack(i, T0, 73.9); }
    else { const w = es(T0, 74.6, 1.4), x = lerp(SU.I[0], 2.6, w), z = lerp(SU.I[1], 4.9, w); P.reset(i); at(i, x, z, lerp(-PI / 2 + .75, PI / 2 + .3, es(T0, 74.5, .4))); stand(i, T0, { sway: .2 }); walkBy(i, w * 2.2, .32, 1); P.brows(i, -.5); reach(i, 'armL', LW(i, -.03, .98, .22)); reach(i, 'armR', LW(i, .03, .98, .22)); lookAt(d, hd5(i), .7); }
    const L = V3(.1, 1.2, 4.3).lerp(V3(1.0, 1.25, 4.6), es(T0, 74.6, 1.3)); cam6(cam, V3(lerp(.2, .9, es(T0, 74.6, 1.3)), 1.45, lerp(7.4, 7.6, glideE(k))), L, L); } };
} }));
