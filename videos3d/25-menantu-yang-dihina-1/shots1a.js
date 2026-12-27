// ================= Menantu Yang Dihina — Episod 1: the hall =================
// Cold open by the buffet (Mak sends me to the kitchen), the title over the full hall, the pelamin, the apron, Mak on stage
// thanking Arif, Arif's question, the hall laughing, Izzah with her head down and red eyes. Every shot goes through the lens pass.
const DIN_H = [6.75, -1.3], MAK_H = [6.05, -.72], ARIF_UP = [-1.2, -1.7], STAGE_M = [1.5, -5.85];
const FACE = p => { p.parts.head.updateMatrixWorld(true); return p.parts.head.localToWorld(V3(0, .27, .05)); };
const bodyDir = (p, off = 0) => { const y = p.rotation.y + off; return [V3(Math.sin(y), 0, Math.cos(y)), V3(Math.cos(y), 0, -Math.sin(y))]; };
/** a close shot from in front of p (body facing + o.yaw): d0 -> d1 metres from the face, o.side across, o.up height, o.drop look below the eyes */
function closeCam(cam, p, k, o = {}) { const F = FACE(p), [f, r] = bodyDir(p, o.yaw || 0), d = lerp(o.d0 ?? 2.0, o.d1 ?? (o.d0 ?? 2.0) * .88, ease(k));
  cam6(cam, F.clone().addScaledVector(f, d).addScaledVector(r, o.side ?? .25).add(V3(0, o.up ?? -.08, 0)), F.clone().add(V3(0, -(o.drop ?? .14), 0)), F); }
/** over fg's shoulder onto bg */
function otsCam(cam, fg, bg, k, o = {}) { const A = FACE(fg), B = FACE(bg), dir = B.clone().sub(A).setY(0).normalize(), r = V3(dir.z, 0, -dir.x), back = lerp(o.b0 ?? 1.0, o.b1 ?? .85, ease(k));
  cam6(cam, A.clone().addScaledVector(dir, -back).addScaledVector(r, o.side ?? .55).add(V3(0, o.up ?? .02, 0)), B.clone().add(V3(0, -(o.drop ?? .15), 0)), B); }
/** turn a seated family member (and her chair) by dry */
function turnSeat(c, p, dry) { const s = p.userData.seat, i = [c.f.wife, c.f.arif, c.f.izzah, c.f.mak].indexOf(p); seat6(p, s[0], s[1], s[2] + dry); if (i >= 0) c.scene.vipChairs[i].rotation.y = s[2] + dry; }
/** stand up from the seat (userData.seat) to (x, z, ry): hips rise, legs straighten, a forward lean at mid-rise, a half step out and a turn */
function riseFrom(p, T0, u, x, z, ry) { const s = p.userData.seat, d = ((ry - s[2] + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI, uu = sstep(0, 1, u), uh = sstep(.1, .8, u), ut = sstep(.35, 1, u);
  P.reset(p); at(p, lerp(s[0], x, ut), lerp(s[1], z, ut), s[2] + d * ut, lerp(.48 - .825, 0, uh)); K.sit(p);
  ['legL', 'legR'].forEach(n => p.parts[n].rotation.x *= 1 - uh); ['kneeL', 'kneeR'].forEach(n => p.parts[n] && (p.parts[n].rotation.x *= 1 - uh));
  p.parts.armL.rotation.x = p.parts.armR.rotation.x = -.12 * (1 - uu); p.parts.torso.rotation.x += .38 * Math.sin(PI * uh); p.parts.head.rotation.x -= .25 * Math.sin(PI * uh);
  blink(p, T0, 3.6); }
const yawP = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
function hallSet(o = {}) { const scene = kenduri(o), c = { scene }; c.f = vipFamily(scene, { mak: o.mak !== false }); c.d = din(1); scene.add(c.d); if (o.apron) c.ap = apronOn(c.d);
  c.b = bride(); c.g = groom(); scene.add(c.b, c.g); c.b.userData.seat = [-.42, -7.3, 0, .93]; c.g.userData.seat = [.42, -7.3, 0, .93]; return c; }
/** everyone in their place; o.free: people the shot poses itself */
function hallPose(c, T0, o = {}) { const fr = o.free || [], f = c.f;
  seatAll(c.scene.guests.filter(p => !fr.includes(p)), T0); seatAll([f.wife, f.arif, f.izzah, f.mak, ...f.fam, c.b, c.g].filter(p => p && !fr.includes(p)), T0);
  if (!fr.includes(c.d)) { P.reset(c.d); at(c.d, DIN_H[0], DIN_H[1], yawP(DIN_H[0], DIN_H[1], 2, -2.4)); stand(c.d, T0, { sway: .4 }); } }
const lookStage = (list, k = .6) => list.forEach(p => p && lookAt(p, V3(STAGE_M[0], 2.0, STAGE_M[1]), k));
/** hold a prop in one hand at a world point, the prop oriented by rot */
function holdAt(p, arm, w, obj, rot) { reach(p, arm, w); obj.position.copy(w); if (rot) obj.rotation.set(...rot); }
/** a handheld mic at the mouth */
function micAt(p, mic, arm = 'armR') { p.parts.head.updateMatrixWorld(true); const m = p.parts.head.localToWorld(V3(arm === 'armR' ? .05 : -.05, .1, .34)), hnd = m.clone().add(V3(0, -.14, .02)); reach(p, arm, hnd); mic.position.copy(hnd).add(V3(0, .06, 0)); mic.lookAt(m); mic.rotateX(PI / 2); }
function clap(p, T0, ph = 0, k = 1) { const s = Math.abs(Math.sin(T0 * 7 + ph)) * .06 * k; reach(p, 'armL', front6(p, .3, 1.22, -.02 - s)); reach(p, 'armR', front6(p, .3, 1.22, .02 + s)); }
/** red, wet eyes (k 0..1) */
function redEyes(scene, p) { const fz = p.userData.faceZ, M = new T.MeshBasicMaterial({ color: 0xd04848, transparent: true, opacity: 0, depthWrite: false }), ms = [-1, 1].map(s => { const d = K.mesh(new T.SphereGeometry(.034, 24, 12), M, s * .086, .228, fz(s * .086, .228) - .006); d.scale.set(1.25, .45, .25); p.parts.head.add(d); return d; });
  const tl = tear6(scene, p, 1), tr = tear6(scene, p, -1); return (T0, k, tk = 0) => { M.opacity = .32 * k; tl(T0, tk); tr(T0 + 1.7, tk * .7); }; }

// 0. HOOK — "Mak mertua suruh aku makan kat dapur…" — by the buffet: Mak points me to the kitchen door
S(st => ({ caption: 'Mak mertua suruh aku<br>makan kat dapur…', cine: { fstop: 1.3, bokehBoost: 2 }, setup() { const c = hallSet(), scene = c.scene, cam = K.camera(36), m = c.f.mak;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setT(hook5('MAK MERTUA SURUH AKU', 'MAKAN KAT DAPUR…', 1, '#ffd24a'), 1); hallPose(c, T0, { free: [m] });
    P.reset(m); at(m, MAK_H[0], MAK_H[1], yawP(MAK_H[0], MAK_H[1], DIN_H[0], DIN_H[1])); stand(m, T0, { arms: true, sway: .3 }); restArms(m, T0, .08);
    const kd = V3(KDOOR[0], 1.45, KDOOR[1]), sh = LW(m, .25, 1.42, 0), pt = sh.clone().add(kd.clone().sub(sh).normalize().multiplyScalar(.62)); reach(m, nearArm(m, kd), pt);
    lookAt(m, hd5(c.d), .8); P.brows(m, -.5); speak(m, T0, 0, 2.4); lookAt(c.d, hd5(m), .7); P.brows(c.d, .15);
    otsCam(cam, c.d, m, k, { b0: 1.7, b1: 1.45, side: 1.05 }); camAlive(cam, T0, .2); } };
} }));
// 1. "Dalam dewan…" — the whole hall from the back: chandeliers, five hundred guests, the pelamin far away
S(st => ({ caption: 'Dalam dewan…', noSafe: true, cine: { fstop: 2.0, bokehBoost: 2.5, bloom: .8 }, setup() { const c = hallSet(), scene = c.scene, cam = K.camera(40);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setT(hook5('DALAM DEWAN…', '', 1), 1); hallPose(c, T0);
    cam6(cam, [lerp(-.6, -.2, ease(k)), lerp(3.6, 3.3, ease(k)), lerp(8.4, 7.6, ease(k))], V3(0, 1.2, -4.5), V3(0, 1.3, -3)); camAlive(cam, T0, .2); } };
} }));
// 2. "…milik aku sendiri." — me by the buffet, looking up at the chandeliers of my own hall
S(st => ({ caption: 'milik aku sendiri.', cine: { fstop: 1.2, bokehBoost: 2.5, bloom: .8 }, setup() { const c = hallSet(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setT(hook5('MILIK AKU SENDIRI.', '', 1, '#ffd24a'), 1); hallPose(c, T0);
    lookAt(c.d, V3(3, 5.2, -2), .5 + .2 * sm(T0, 5.0, 1)); closeCam(cam, c.d, k, { d0: 2.5, d1: 2.15, side: .35, up: -.35, drop: .05 }); camAlive(cam, T0, .2); } };
} }));
// 3. TITLE — "Menantu Yang Dihina. Episod satu." — wide across the hall from the side, the title over it
S(st => ({ caption: 'Menantu Yang Dihina.', noSafe: true, cine: { fstop: 1.8, bokehBoost: 2.5, bloom: .9 }, setup() { const c = hallSet(), scene = c.scene, cam = K.camera(42);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Menantu Yang Dihina.'], [9.3, 'Menantu Yang Dihina.<br>Episod satu.']]); hallPose(c, T0);
    setT(`<div style="position:absolute;top:20%;left:0;right:0;opacity:${sm(T0, 7.4, .5)}"><div style="font-size:.6em;letter-spacing:.34em;color:#f6f0e2">MENANTU</div><div style="font-size:1.45em;letter-spacing:.03em;color:#ffd24a;margin-top:.08em">YANG DIHINA</div><div style="font-size:.5em;letter-spacing:.32em;color:#ff5a4a;margin-top:.5em;opacity:${sm(T0, 9.4, .4)}">EPISOD 1</div></div>`, 1);
    K.dolly(cam, k, [-7.4, 2.7, 6.6], [-7.0, 2.4, 5.8], [0, 1.1, -3.2]); cam.userData.look = V3(0, 1.1, -3.2); cam.userData.focusPt = V3(-2.5, 1.2, -1.5); camAlive(cam, T0, .25); } };
} }));
// 4. "Kenduri kahwin adik ipar aku." — the pelamin: Iffah and Aiman on the thrones, flowers, bunga telur
S(st => ({ caption: 'Kenduri kahwin adik ipar aku.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 2.5, bloom: .8 }, setup() { const c = hallSet(), scene = c.scene, cam = K.camera(36);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0); lookAt(c.b, V3(0, 1.4, 0), .3); lookAt(c.g, V3(0, 1.4, 0), .3);
    cam6(cam, [lerp(.25, .1, ease(k)), lerp(1.75, 1.7, ease(k)), lerp(-2.6, -3.5, ease(k))], V3(0, 1.75, -7.4), V3(0, 1.7, -7.3)); camAlive(cam, T0, .15); } };
} }));
// 5. "Lima ratus tetamu." — high over the full hall
S(st => ({ caption: 'Lima ratus tetamu.', noSafe: true, cine: { fstop: 2.4, bokehBoost: 2, bloom: .8 }, setup() { const c = hallSet(), scene = c.scene, cam = K.camera(44);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0);
    cam6(cam, [lerp(6.2, 5.4, ease(k)), lerp(5.3, 5.0, ease(k)), lerp(8.2, 7.8, ease(k))], V3(-.8, .6, -1.2), V3(-.5, .8, 0)); camAlive(cam, T0, .2); } };
} }));
// 6. "Semua dapat meja…" — low along a table: guests eating, chatting
S(st => ({ caption: 'Semua dapat meja…', noSafe: true, cine: { fstop: 1.4, bokehBoost: 2.5 }, setup() { const c = hallSet(), scene = c.scene, cam = K.camera(38), tb = scene.tables[6].position;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0); scene.guests.filter(g => g.userData.table === 6).forEach((g, i) => { speak(g, T0 + i * 3.1, 0, 999); });
    cam6(cam, [lerp(tb.x + 1.6, tb.x + .6, ease(k)), 1.3, tb.z + 2.4], V3(tb.x - .2, 1.05, tb.z), V3(tb.x, 1.1, tb.z + .9)); camAlive(cam, T0, .15); } };
} }));
// 7. "…kecuali aku." — me alone by the buffet, nobody near
S(st => ({ caption: 'kecuali aku.', cine: { fstop: 1.4, bokehBoost: 2 }, setup() { const c = hallSet(), scene = c.scene, cam = K.camera(36);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0); lookAt(c.d, V3(-2.5, 1.2, -3.2), .5); P.brows(c.d, .2);
    const H = hd5(c.d); cam6(cam, [lerp(3.4, 3.7, ease(k)), 1.55, lerp(.9, .6, ease(k))], H.clone().add(V3(-.3, -.45, 0)), H); camAlive(cam, T0, .2); } };
} }));
// 8. "Mak mertua hulur apron." — close: her hand holds out a folded apron; mine takes it
S(st => ({ caption: 'Mak mertua hulur apron.', cine: { fstop: 1.3, bokehBoost: 2.5 }, setup() { const c = hallSet(), scene = c.scene, cam = K.camera(34), m = c.f.mak, ap = apronFolded(); scene.add(ap);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0, { free: [m] }); P.reset(m); at(m, MAK_H[0], MAK_H[1], yawP(MAK_H[0], MAK_H[1], DIN_H[0], DIN_H[1])); stand(m, T0, { arms: true }); restArms(m, T0, .08);
    const mid = V3((MAK_H[0] + DIN_H[0]) / 2, 1.1, (MAK_H[1] + DIN_H[1]) / 2), u = es(T0, 20.2, .7), hp = LW(m, .12, 1.05, .25).lerp(mid, u); holdAt(m, 'armR', hp, ap, [0, yawP(MAK_H[0], MAK_H[1], DIN_H[0], DIN_H[1]), 0]);
    const g = es(T0, 20.9, .6); if (g > 0) reach(c.d, 'armL', LW(c.d, -.1, 1.0, .25).lerp(mid.clone().add(V3(.03, -.03, 0)), g)); lookAt(m, hd5(c.d), .7); lookAt(c.d, mid, .6); P.brows(m, -.45);
    { const dv = V3(DIN_H[0] - MAK_H[0], 0, DIN_H[1] - MAK_H[1]).normalize(), pr = V3(-dv.z, 0, dv.x); cam6(cam, mid.clone().addScaledVector(pr, lerp(1.9, 1.6, ease(k))).add(V3(0, .45, 0)), mid.clone().add(V3(0, .12, 0)), mid); } camAlive(cam, T0, .15); } };
} }));
// 9. "Kau angkat lauk. Jangan duduk depan…" — Mak, close, cold
S(st => ({ caption: '"Kau angkat lauk.<br>Jangan duduk depan…"', cine: { fstop: 1.2, bokehBoost: 2.5 }, setup() { const c = hallSet(), scene = c.scene, cam = K.camera(32), m = c.f.mak;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0, { free: [m] }); P.reset(m); at(m, MAK_H[0], MAK_H[1], yawP(MAK_H[0], MAK_H[1], DIN_H[0], DIN_H[1])); stand(m, T0, { sway: .3 });
    lookAt(m, hd5(c.d), .8); P.brows(m, -.6); speak(m, T0, 22.2, 25.0); m.parts.head.rotation.z += .04;
    otsCam(cam, c.d, m, k, { b0: 1.5, b1: 1.3, side: -1.0 }); camAlive(cam, T0, .15); } };
} }));
// 10. "…malu orang tengok." — me with the apron in my hands, looking down; she walks off
S(st => ({ caption: '"malu orang tengok."', cine: { fstop: 1.2, bokehBoost: 2.5 }, setup() { const c = hallSet(), scene = c.scene, cam = K.camera(34), m = c.f.mak, ap = apronFolded(); scene.add(ap);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0, { free: [m, c.d] });
    if (T0 < 26.5) { P.reset(m); at(m, MAK_H[0], MAK_H[1], yawP(MAK_H[0], MAK_H[1], DIN_H[0], DIN_H[1])); stand(m, T0); lookAt(m, hd5(c.d), .8); P.brows(m, -.55); speak(m, T0, 25.3, 26.4); } else walkPath(m, T0, 26.5, [[MAK_H[0], MAK_H[1]], [4.6, -1.8], [2.6, -2.6]], .9);
    P.reset(c.d); at(c.d, DIN_H[0], DIN_H[1], yawP(DIN_H[0], DIN_H[1], MAK_H[0], MAK_H[1])); stand(c.d, T0, { arms: true, sway: .3 }); const hp = front6(c.d, .3, 1.02); reach(c.d, 'armL', hp.clone().add(V3(0, 0, 0)).add(front6(c.d, 0, 0, -.09).sub(front6(c.d, 0, 0)))); reach(c.d, 'armR', hp.clone().add(front6(c.d, 0, 0, .09).sub(front6(c.d, 0, 0))));
    ap.position.copy(hp); ap.rotation.set(0, c.d.rotation.y, 0); c.d.parts.head.rotation.x += .38 * es(T0, 25.6, .8); P.brows(c.d, .35);
    otsCam(cam, m, c.d, k, { b0: 1.6, b1: 1.4, side: 1.0, drop: .3 }); camAlive(cam, T0, .15); } };
} }));
// 11. "Tapi itu… bukan yang paling sakit." — in the apron, carrying a tray of lauk between the tables; nobody looks up
S(st => ({ caption: 'Tapi itu…<br>bukan yang paling sakit.', cine: { fstop: 1.4, bokehBoost: 2.5 }, setup() { const c = hallSet({ apron: true }), scene = c.scene, cam = K.camera(38), tr = tray(); scene.add(tr);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0, { free: [c.d] });
    walkPath(c.d, T0, 27.9, [[6.6, -.2], [4.2, -1.2], [1.2, -1.4]], .62, .26); const hp = front6(c.d, .34, 1.08); tr.position.copy(hp); tr.rotation.set(0, c.d.rotation.y, 0);
    reach(c.d, 'armL', hp.clone().add(front6(c.d, 0, 0, -.2).sub(front6(c.d, 0, 0)))); reach(c.d, 'armR', hp.clone().add(front6(c.d, 0, 0, .2).sub(front6(c.d, 0, 0)))); P.brows(c.d, .25);
    closeCam(cam, c.d, k, { d0: 3.0, d1: 3.0, side: .7, up: -.25, drop: .45 }); camAlive(cam, T0, .2); } };
} }));
// 12. "Atas pentas, mak pegang mikrofon." — Mak on the stage with the mic; the hall turns to her
S(st => ({ caption: 'Atas pentas,<br>mak pegang mikrofon.', noSafe: true, cine: { fstop: 1.8, bokehBoost: 2.5, bloom: .8 }, setup() { const c = hallSet({ apron: true }), scene = c.scene, cam = K.camera(36), m = c.f.mak, mic = micH(); scene.add(mic);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0, { free: [m] }); lookStage(scene.guests, .5 * sm(T0, 31.8, 1)); lookStage([c.f.arif, c.f.izzah, c.f.wife, ...c.f.fam], .6);
    P.reset(m); at(m, STAGE_M[0], STAGE_M[1], -.15, .45); stand(m, T0, { arms: true }); restArms(m, T0, .08); micAt(m, mic); lookAt(m, V3(0, 1.4, 2), .5);
    cam6(cam, [lerp(-1.4, -1.1, ease(k)), 1.75, lerp(1.4, .6, ease(k))], V3(1.2, 1.9, -5.6), hd5(m)); camAlive(cam, T0, .2); } };
} }));
// 13. "Terima kasih Arif…" — Mak, close, smiling into the mic
S(st => ({ caption: '"Terima kasih Arif…"', cine: { fstop: 1.2, bokehBoost: 3, bloom: .8 }, setup() { const c = hallSet({ apron: true }), scene = c.scene, cam = K.camera(32), m = c.f.mak, mic = micH(); scene.add(mic);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0, { free: [m] }); P.reset(m); at(m, STAGE_M[0], STAGE_M[1], -.15, .45); stand(m, T0, { arms: true }); restArms(m, T0, .08); micAt(m, mic);
    lookAt(m, V3(ARIF_UP[0], 1.6, ARIF_UP[1]), .7); P.brows(m, .3); speak(m, T0, 35.4, 37.0); smirk(m, .4);
    closeCam(cam, m, k, { d0: 2.2, d1: 1.9, side: -.45, up: -.3 }); camAlive(cam, T0, .15); } };
} }));
// 14. "…menantu mak… sebab tanggung dewan ni." — Arif rises at the family table and waves to the hall; they clap
S(st => ({ caption: '"menantu mak…<br>sebab tanggung dewan ni."', cine: { fstop: 1.5, bokehBoost: 2.5 }, setup() { const c = hallSet({ apron: true }), scene = c.scene, cam = K.camera(38), a = c.f.arif;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0, { free: [a, c.f.mak] }); const up = es(T0, 37.05, 1.0);
    if (up < 1) riseFrom(a, T0, up, ARIF_UP[0], ARIF_UP[1], yawP(ARIF_UP[0], ARIF_UP[1], 3, .5)); else { P.reset(a); at(a, ARIF_UP[0], ARIF_UP[1], yawP(ARIF_UP[0], ARIF_UP[1], 3, .5)); stand(a, T0, { arms: true }); restArms(a, T0, .08); a.parts.armR.rotation.z = lerp(.08, 2.5, es(T0, 38.0, .5)) + .15 * Math.sin(T0 * 6) * sm(T0, 38.4, .3); smirk(a, .6); lookAt(a, V3(4, 1.6, 2), .5); }
    c.f.fam.concat([c.f.wife]).forEach((p, i) => clap(p, T0, i, sm(T0, 38.2, .4))); c.f.mak && (c.f.mak.visible = false);
    cam6(cam, [lerp(1.5, 1.2, ease(k)), 1.5, lerp(1.4, 1.0, ease(k))], V3(-1.3, 1.45, -2.0), hd5(a)); camAlive(cam, T0, .2); } };
} }));
// 15. "Arif." — close: chin up, the man of the day
S(st => ({ caption: 'Arif.', cine: { fstop: 1.2, bokehBoost: 3 }, setup() { const c = hallSet({ apron: true, mak: false }), scene = c.scene, cam = K.camera(30), a = c.f.arif;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0, { free: [a] }); P.reset(a); at(a, ARIF_UP[0], ARIF_UP[1], yawP(ARIF_UP[0], ARIF_UP[1], 3, .5)); stand(a, T0); a.parts.head.rotation.x -= .12; smirk(a, .7); lookAt(a, V3(4, 1.7, 2), .5);
    closeCam(cam, a, k, { d0: 2.3, d1: 2.0, side: .5, up: -.4 }); camAlive(cam, T0, .12); } };
} }));
// 16. "Biras aku." — past Arif's shoulder: far off by the buffet, me in the apron with the tray
S(st => ({ caption: 'Biras aku.', cine: { fstop: 1.2, bokehBoost: 3, focus: () => hd5(SC16.d) }, setup() { const c = hallSet({ apron: true, mak: false }), scene = c.scene, cam = K.camera(34), a = c.f.arif, tr = tray(); scene.add(tr); window.SC16 = c;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0, { free: [a] }); P.reset(a); at(a, ARIF_UP[0], ARIF_UP[1], yawP(ARIF_UP[0], ARIF_UP[1], 3, .5)); stand(a, T0); lookAt(a, V3(4, 1.7, 2), .4);
    const hp = front6(c.d, .34, 1.08); tr.position.copy(hp); tr.rotation.set(0, c.d.rotation.y, 0); reach(c.d, 'armL', hp.clone().add(front6(c.d, 0, 0, -.2).sub(front6(c.d, 0, 0)))); reach(c.d, 'armR', hp.clone().add(front6(c.d, 0, 0, .2).sub(front6(c.d, 0, 0))));
    otsCam(cam, a, c.d, k, { b0: 1.1, b1: .95, side: -.6, drop: .3 }); camAlive(cam, T0, .12); } };
} }));
// 17. "Dia pandang aku. Senyum." — Arif turns his head to me, and smiles
S(st => ({ caption: 'Dia pandang aku. Senyum.', cine: { fstop: 1.2, bokehBoost: 3 }, setup() { const c = hallSet({ apron: true, mak: false }), scene = c.scene, cam = K.camera(30), a = c.f.arif;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0, { free: [a] }); P.reset(a); at(a, ARIF_UP[0], ARIF_UP[1], yawP(ARIF_UP[0], ARIF_UP[1], 3, .5)); stand(a, T0);
    const tw = es(T0, 43.9, .9); lookAt(a, V3(4, 1.7, 2).lerp(hd5(c.d), tw), .7); smirk(a, .2 + .8 * es(T0, 45.4, .5)); P.brows(a, .25 * es(T0, 45.4, .5));
    closeCam(cam, a, k, { d0: 2.1, d1: 1.9, side: .9, yaw: .3 }); camAlive(cam, T0, .12); } };
} }));
// 18. "Din, kerja apa sekarang?" — loud, to the whole hall, a hand out toward me
S(st => ({ caption: '"Din, kerja apa sekarang?"', cine: { fstop: 1.4, bokehBoost: 2.5 }, setup() { const c = hallSet({ apron: true, mak: false }), scene = c.scene, cam = K.camera(36), a = c.f.arif;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0, { free: [a] }); P.reset(a); at(a, ARIF_UP[0], ARIF_UP[1], yawP(ARIF_UP[0], ARIF_UP[1], DIN_H[0], DIN_H[1])); stand(a, T0, { arms: true }); restArms(a, T0, .08);
    const D = hd5(c.d), sh = LW(a, .25, 1.4, 0), pt = sh.clone().add(D.clone().sub(sh).normalize().multiplyScalar(.6)); reach(a, nearArm(a, D), pt.lerp(LW(a, .2, .9, .1), 1 - es(T0, 47.2, .5)));
    lookAt(a, D, .8); speak(a, T0, 47.1, 50.3); smirk(a, .6); P.brows(a, .4); lookAt(c.d, hd5(a), .6); scene.guests.forEach(g => lookAt(g, hd5(a), .4 * sm(T0, 47.6, 1)));
    const H = hd5(a); cam6(cam, [lerp(H.x + 2.4, H.x + 2.1, ease(k)), 1.55, lerp(H.z + 1.4, H.z + 1.2, ease(k))], H.clone().add(V3(.3, -.3, 0)), H); camAlive(cam, T0, .2); } };
} }));
// 19. "Masih… jual nasi lemak?" — close on Arif: the eyebrows, the grin
S(st => ({ caption: '"Masih…<br>jual nasi lemak?"', cine: { fstop: 1.2, bokehBoost: 3 }, setup() { const c = hallSet({ apron: true, mak: false }), scene = c.scene, cam = K.camera(30), a = c.f.arif;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0, { free: [a] }); P.reset(a); at(a, ARIF_UP[0], ARIF_UP[1], yawP(ARIF_UP[0], ARIF_UP[1], DIN_H[0], DIN_H[1])); stand(a, T0);
    lookAt(a, hd5(c.d), .8); speak(a, T0, 50.5, 52.8); smirk(a, .8); P.brows(a, .55); a.parts.head.rotation.z -= .06;
    closeCam(cam, a, k, { d0: 2.0, d1: 1.75, side: .3 }); camAlive(cam, T0, .12); } };
} }));
// 20. "Satu dewan ketawa." — the tables laughing (no laugh track)
S(st => ({ caption: 'Satu dewan ketawa.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 2.5 }, setup() { const c = hallSet({ apron: true, mak: false }), scene = c.scene, cam = K.camera(40), a = c.f.arif;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0, { free: [a] }); P.reset(a); at(a, ARIF_UP[0], ARIF_UP[1], yawP(ARIF_UP[0], ARIF_UP[1], DIN_H[0], DIN_H[1])); stand(a, T0); laugh(a, T0, 0, .7);
    const u = sm(T0, 53.4, .4); scene.guests.concat(c.f.fam, [c.f.wife]).forEach((g, i) => { if (i % 5 !== 3) laugh(g, T0, i * 1.3, u * (.6 + .4 * ((i * 7) % 3) / 2)); });
    cam6(cam, [lerp(3.4, 3.1, ease(k)), 1.35, lerp(2.6, 2.3, ease(k))], V3(-1.4, 1.0, -1.6), V3(-1.2, 1.2, -1.6)); camAlive(cam, T0, .2); } };
} }));
// 21. "Dan isteri aku…" — Izzah at the table, the only one not laughing
S(st => ({ caption: 'Dan isteri aku…', cine: { fstop: 1.3, bokehBoost: 3 }, setup() { const c = hallSet({ apron: true, mak: false }), scene = c.scene, cam = K.camera(34), z = c.f.izzah;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0, { free: [z] }); turnSeat(c, z, -2.2); sitLife(z, T0, { look: .004 }); hands6(z, .3, .72, .08, T0); P.brows(z, -.3);
    c.f.fam.concat([c.f.wife]).forEach((g, i) => laugh(g, T0, i * 1.7, .5)); closeCam(cam, z, k, { d0: 2.6, d1: 2.25, side: .3, up: -.25, drop: .25 }); camAlive(cam, T0, .15); } };
} }));
// 22. "Izzah… dia tunduk. Diam." — closer: her head goes down; her hands tighten in her lap
S(st => ({ caption: 'Izzah…<br>dia tunduk. Diam.', cine: { fstop: 1.2, bokehBoost: 3 }, setup() { const c = hallSet({ apron: true, mak: false }), scene = c.scene, cam = K.camera(30), z = c.f.izzah;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0, { free: [z] }); turnSeat(c, z, -2.2); sitLife(z, T0, { look: .002, br: .3 }); hands6(z, .3, .72, .05, T0);
    z.parts.head.rotation.x += .42 * es(T0, 58.6, 1.1); P.brows(z, -.45); closeCam(cam, z, k, { d0: 2.0, d1: 1.75, side: .2, up: -.3, drop: .15 }); camAlive(cam, T0, .1); } };
} }));
// 23. "Mata dia… merah." — very close: wet, red eyes
S(st => ({ caption: 'Mata dia… merah.', cine: { fstop: 1.1, bokehBoost: 3 }, setup() { const c = hallSet({ apron: true, mak: false }), scene = c.scene, cam = K.camera(26), z = c.f.izzah, re = redEyes(scene, z);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0, { free: [z] }); turnSeat(c, z, -2.2); sitLife(z, T0, { look: .002, br: .3 }); hands6(z, .3, .72, .05, T0);
    z.parts.head.rotation.x += .3; P.brows(z, -.5); re(T0, .4 + .6 * es(T0, 62.6, 1.2), es(T0, 63.6, .6));
    closeCam(cam, z, k, { d0: 1.7, d1: 1.45, side: .05, up: -.2, drop: .02 }); camAlive(cam, T0, .08); } };
} }));
