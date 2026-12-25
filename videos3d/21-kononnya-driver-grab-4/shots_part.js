// ================= Kononnya Driver Grab — Episod 4: "abang aku sendiri" =================
// Continues straight on from the last frame of Episod 3: the same board room, the same minute.
const FIR0 = [1.25, -2.8];                 // Firdaus where Ep3 left him, before he steps to the chair
const SEAT_YAW = PI / 2 + .25;             // Haziq's pushed-back chair
const TURN_H = 1.56;                       // chair top turn that faces Haziq
/** the board room this episode. o.fSeat: Firdaus sits in Haziq's chair (o.turn: chair top turn), o.aNear: Aina beside him,
 *  o.noRina, o.guards, o.box: the archive box on the table, o.feet: chair squared to the table for feet up */
function room4(o = {}) {
  const scene = boardRoom3(), c = { scene }; glassDoor(scene); drawTV(scene, 0, 'off');
  const ch = scene.L[0]; c.ch = ch;
  if (o.feet) { ch.position.set(-1.55, 0, -1.3); ch.rotation.y = PI / 2; } else { ch.position.set(CH0[0], 0, CH0[1]); ch.rotation.y = SEAT_YAW; }
  c.h = haziq(); scene.add(c.h); at(c.h, ...HZ4, 0); c.h.rotation.y = yawTo(c.h, 0, -3.15);
  c.ts = tansri(); seatBoss(scene, c.ts); scene.boss.top.rotation.y = PI + 2 * PI;
  c.ds = [scene.L[1], scene.L[2], scene.L[3], scene.R[0], scene.R[1], scene.R[2], scene.R[3]].map((chr, i) => seatIn(chr, director(i)));
  c.f = firdaus(); c.a = aina(); c.r = rina(); c.tb = tablet(); c.tb.rotation.order = 'YXZ'; scene.add(c.a, c.r, c.tb);
  if (o.fSeat) seatIn(ch, c.f, o.turn ?? 0); else { scene.add(c.f); at(c.f, ...FIR0, 0); c.f.rotation.y = yawTo(c.f, -1.85, -2.25); }
  if (o.aNear) at(c.a, ...AINA4, 0); else at(c.a, 1.98, -2.36, 0);
  c.a.rotation.y = o.aNear ? yawTo(c.a, -1.6, -1.3) : yawTo(c.a, -1.5, -2.2);
  at(c.r, ...RINA4, 0); c.r.rotation.y = yawTo(c.r, -1.4, -2.0); if (o.noRina) { c.r.visible = false; c.tb.visible = false; }
  if (o.box) { c.box = kotak(); boxContents(c.box); scene.add(c.box); c.box.position.set(-.55, .895, -2.15); c.box.rotation.y = 1.5; }
  if (o.guards) { c.g = [guard(0), guard(1)]; scene.add(...c.g); }
  haziqFill(scene, HZ4[0], HZ4[1], 1.8);
  const tf = new T.PointLight(0xfff0e0, 2.6, 3.4, 1.5); tf.position.set(.3, 1.95, -2.2); scene.add(tf);
  return c;
}
/** one frame of the cast. o: { look (directors watch), lookW, hLook, tsLook, fLook, aLook, rLook, skip: [...], fHand: 0..1 hand on Tan Sri's shoulder } */
function pose4(c, T0, o = {}) {
  const sk = o.skip || [];
  if (!sk.includes('ts')) { bossSit(c.ts); life(c.ts, T0, { look: .008 }); armHands(c.ts, c.scene); if (o.fHand > 0) reach(c.ts, 'armR', V3(.17, .77, -2.88)); blink(c.ts, T0, 4.6); if (o.tsLook) lookAt(c.ts, o.tsLook, o.tsW ?? .6); }
  c.ds.forEach((d, i) => { if (sk.includes('d')) return; atTable(d, T0, { look: .02 }); if (o.look) lookAt(d, o.look, (o.lookW ?? .6) * sm(T0, (o.lookT ?? -9) + i * .1, .4)); });
  if (!sk.includes('h')) { const h = c.h; P.reset(h); at(h, ...HZ4, h.rotation.y); h.rotation.y = yawTo(h, 0, -3.15) + (o.hYaw || 0); stand(h, T0); if (o.hLook) lookAt(h, o.hLook, o.hLw ?? .8); }
  if (!sk.includes('f')) { const f = c.f;
    if (f.parent === c.ch.top) { P.reset(f); K.sit(f); f.position.y = f.baseY; life(f, T0, { look: .012 }); seatArms(f, c.ch); blink(f, T0, 3.4); }
    else { P.reset(f); at(f, f.position.x, f.position.z, f.rotation.y); stand(f, T0, { arms: o.fHand > 0 }); if (o.fHand > 0) handOnShoulder(c, T0, o.fHand); }
    if (o.fLook) lookAt(f, o.fLook, o.fLw ?? .7); }
  if (!sk.includes('a')) { const a = c.a; P.reset(a); at(a, a.position.x, a.position.z, a.rotation.y); stand(a, T0); if (o.aLook) lookAt(a, o.aLook, .65); }
  if (!sk.includes('r') && c.r.visible) { const r = c.r; P.reset(r); at(r, r.position.x, r.position.z, r.rotation.y); stand(r, T0, { arms: true });
    holdObj(r, 'armL', LW(r, -.1, 1.0, .27), c.tb, LW(r, 0, .07, .1).sub(LW(r, 0, 0, 0))); c.tb.rotation.set(-.35, r.rotation.y, 0); reach(r, 'armR', LW(r, .08, .98, .29));
    if (o.rLook) lookAt(r, o.rLook, .7); }
}
/** seated in an office chair: forearms along the armrests (armrests are IK obstacles) */
function seatArms(p, ch, o = {}) { ch.updateMatrixWorld(true); const top = ch.top;
  if (o.skipL !== true) reach(p, 'armL', top.localToWorld(V3(-.36, .9, .12))); if (o.skipR !== true) reach(p, 'armR', top.localToWorld(V3(.36, .9, .12))); }
/** Firdaus's hand resting on Tan Sri's right shoulder (k 0..1 = reaching) */
function handOnShoulder(c, T0, k) { const f = c.f, ts = c.ts; ts.updateMatrixWorld(true);
  const sh = LW(ts, .37, 1.41, -.05), rest = LW(f, -.3, .88, .08); const e = ease(clamp(k)); reach(f, 'armL', rest.lerp(sh, e).add(V3(.06 * Math.sin(PI * e), .2 * Math.sin(PI * e), 0))); reach(f, 'armR', LW(f, .3, .88, .08)); }
/** world position and yaw of someone seated in a chair */
function seatWorld(ch) { ch.updateMatrixWorld(true); const yaw = ch.rotation.y + ch.top.rotation.y, p = ch.top.localToWorld(V3(0, -.265, .05)); return { p, yaw }; }
/** sit down into a chair: u 0 standing in front of it (facing away from its back), 1 seated (then parented to the chair) */
function sitDown(c, p, ch, T0, u) {
  const { p: sp, yaw } = seatWorld(ch), fw = V3(Math.sin(yaw), 0, Math.cos(yaw)), e = ease(clamp(u));
  if (u >= 1) { if (p.parent !== ch.top) { seatIn(ch, p, ch.top.rotation.y); } P.reset(p); K.sit(p); p.position.y = p.baseY; life(p, T0, { look: .01 }); seatArms(p, ch); blink(p, T0); return; }
  if (p.parent !== c.scene) c.scene.add(p);
  const st = sp.clone().addScaledVector(fw, .32).setY(0);
  P.reset(p); p.position.copy(st.lerp(sp, e)); p.position.y = lerp(0, -.265, e); p.baseY = p.position.y; p.rotation.y = yaw;
  p.parts.legL.rotation.x = p.parts.legR.rotation.x = lerp(0, -1.45, e); p.rotation.x = .18 * Math.sin(PI * e);
  life(p, T0, { look: .01 }); blink(p, T0);
  reach(p, 'armL', LW(p, -.3, .95, .12)); reach(p, 'armR', LW(p, .3, .95, .12));
}
/** walk along a polyline at speed v (m/s) starting at t0: position + facing; returns arc length walked */
function walkPath(p, T0, t0, pts, v = .8, amp = .34) {
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(d); L += d; }
  const s = clamp((T0 - t0) * v, 0, L), ramp = smooth((T0 - t0) / .45) * (1 - smooth((s - (L - .3)) / .3));
  let r = s, i = 0; while (i < segs.length - 1 && r > segs[i]) { r -= segs[i]; i++; }
  const a = pts[i], b = pts[i + 1], u = segs[i] ? r / segs[i] : 0, x = lerp(a[0], b[0], u), z = lerp(a[1], b[1], u);
  // facing: look a little ahead along the path for smooth turns
  const ahead = (q) => { let rr = Math.min(L, s + q), j = 0; while (j < segs.length - 1 && rr > segs[j]) { rr -= segs[j]; j++; } const A = pts[j], Bq = pts[j + 1], uu = segs[j] ? rr / segs[j] : 0; return [lerp(A[0], Bq[0], uu), lerp(A[1], Bq[1], uu)]; };
  const [ax, az] = ahead(.35), yaw = Math.atan2(ax - x, az - z);
  P.reset(p); at(p, x, z, isFinite(yaw) && s < L - .05 ? yaw : p.rotation.y);
  walkBy(p, s, amp, ramp); life(p, T0, { look: .01, breath: 0 }); blink(p, T0);
  return { s, L, done: s >= L - .001 };
}
const smoothYaw = (p, target, k) => { let d = target - p.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); p.rotation.y += d * clamp(k); };
/** a hook line at the top of the frame */
const hook4 = (top, big, o, col = '#ff5a4a') => `<div style="position:absolute;top:8%;left:0;right:0;opacity:${o}"><div style="font-size:.5em;letter-spacing:.2em;color:#f6f0e2">${top}</div><div style="font-size:1.2em;letter-spacing:.03em;color:${col};margin-top:.18em">${big}</div></div>`;

// 0. COLD OPEN — "Lelaki yang hina aku depan semua orang…" — Firdaus beside my father's chair, smiling down at me
S(st => ({ caption: 'Lelaki yang hina aku<br>depan semua orang…', setup() { const c = room4(), scene = c.scene, cam = K.camera(38);
  const l = new T.PointLight(0xfff0e2, 3.2, 3.2, 1.5); l.position.set(.4, 1.95, -1.9); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t;
    setT(hook4('LELAKI YANG HINA AKU', 'DEPAN SEMUA ORANG…', 1, '#ffd24a'), 1);
    pose4(c, T0, { fLook: hzHead(c.h), look: TSHEAD(), lookW: .3, tsLook: V3(0, 1.0, -2.4) }); smirk(c.f, .6, -1); P.brows(c.f, .32); c.f.parts.head.rotation.x -= .05;
    frameCam(cam, k, [1.22, 1.72, -2.8], [-1.6, 1.72, -2.3], 2.45, 2.15); camAlive(cam, T0, .5); } };
} }));
// 1. "…rupanya abang aku sendiri." — me: it lands
S(st => ({ caption: 'Rupanya… abang aku sendiri.', setup() { const c = room4(), scene = c.scene, cam = K.camera(36);
  return { scene, camera: cam, update(t, k) { const T0 = st + t;
    setT(hook4('RUPANYA…', 'ABANG AKU SENDIRI.', 1), 1);
    pose4(c, T0, { hLook: V3(1.25, 1.6, -2.8), hLw: .7, look: TSHEAD(), lookW: .3 }); const s = sm(T0, 3.3, .5);
    c.h.parts.eyes.forEach(e => e.scale.set(1 + .1 * s, 1 + .18 * s, 1)); P.brows(c.h, -.4 * s); c.h.parts.mouth.scale.set(.85, 1 + .6 * s, 1);
    frameCam(cam, k, [-1.85, 1.74, -2.25], [-.6, 1.7, -1.2], 2.3, 2.0); camAlive(cam, T0, .7); } };
} }));
// 2. TITLE — "Kononnya Driver Grab. Episod 4." — the whole board room from high at the screen end
S(st => ({ caption: 'Kononnya Driver Grab.', setup() { const c = room4(), scene = c.scene, cam = K.camera(50);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Kononnya Driver Grab.'], [7.7, 'Kononnya Driver Grab.<br>Episod 4.']]);
    const o = sm(T0, 5.6, .5);
    setT(`<div style="position:absolute;top:24%;left:0;right:0;opacity:${o}"><div style="font-size:.62em;letter-spacing:.32em;color:#f6f0e2">KONONNYA</div><div style="font-size:1.55em;letter-spacing:.03em;color:#ffd24a;margin-top:.1em">DRIVER GRAB</div><div style="font-size:.5em;letter-spacing:.3em;color:#ff5a4a;margin-top:.5em;opacity:${sm(T0, 7.8, .4)}">EPISOD 4</div></div>`, 1);
    pose4(c, T0, { look: hzHead(c.h), lookW: .45, fLook: hzHead(c.h) });
    K.dolly(cam, k, [1.6, 3.1, 2.6], [1.35, 2.85, 2.1], [-.4, .95, -2.2]); camAlive(cam, T0, .4); } };
} }));
// 3. "'Apa ayah janji dengan dia?'" — over my father's shoulder, on me
S(st => ({ caption: '"Apa ayah janji dengan dia?"', setup() { const c = room4(), scene = c.scene, cam = K.camera(38);
  return { scene, camera: cam, update(t, k) { const T0 = st + t;
    pose4(c, T0, { hLook: TSHEAD(), hLw: .85, look: hzHead(c.h), lookW: .5, fLook: hzHead(c.h) }); speak(c.h, T0, 10.95, 12.35); P.brows(c.h, -.3); c.h.parts.head.rotation.x += .03 * sm(T0, 10.8, .4);
    gesture(c.h, 'armR', T0, [.24, .98, .24], .6, 11.0, 12.3);
    frameCam(cam, k, [-1.85, 1.7, -2.25], [.3, 1.8, -2.75], 2.15, 1.9); camAlive(cam, T0, .5); } };
} }));
// 4. "Ayah tak jawab." — my father: eyes on the folder, nothing
S(st => ({ caption: 'Ayah tak jawab.', setup() { const c = room4(), scene = c.scene, cam = K.camera(36), fd = sharesFolder(); scene.add(fd); tsLights(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t;
    pose4(c, T0, { look: hzHead(c.h), lookW: .4 }); readFolder(fd, c.ts); lookAt(c.ts, fd.position, .75); P.brows(c.ts, -.15);
    frameCam(cam, k, [0, 1.48, -3.1], [-.7, 1.6, -1.65], 2.2, 1.95); camAlive(cam, T0, .5); } };
} }));
// 5. "Firdaus yang jawab." — Firdaus lifts his chin, the smile first
S(st => ({ caption: 'Firdaus yang jawab.', setup() { const c = room4(), scene = c.scene, cam = K.camera(36); const l = new T.PointLight(0xfff0e2, 3, 3, 1.5); l.position.set(.6, 1.9, -1.9); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t;
    pose4(c, T0, { fLook: hzHead(c.h), look: V3(1.25, 1.6, -2.8), lookW: .5 }); smirk(c.f, .3 + .35 * sm(T0, 14.6, .5), -1); P.brows(c.f, .35); c.f.parts.head.rotation.x -= .07 * sm(T0, 14.7, .6);
    frameCam(cam, k, [1.25, 1.74, -2.8], [-.2, 1.7, -1.6], 2.2, 1.95); camAlive(cam, T0, .6); } };
} }));
// 6. "Dia peluk bahu ayah aku." — he steps to the tall chair and rests his hand on my father's shoulder
S(st => ({ caption: 'Dia peluk bahu ayah aku.', setup() { const c = room4(), scene = c.scene, cam = K.camera(42); tsLights(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t, f = c.f;
    const w = ease(clamp((T0 - 16.25) / 1.1)); P.reset(f);
    const x = lerp(FIR0[0], FIRH[0], w), z = lerp(FIR0[1], FIRH[1], w); at(f, x, z, 0); f.rotation.y = lerp(yawTo(f, -1.85, -2.25), yawTo(f, 0, -3.1) + .35, w);
    pose4(c, T0, { fHand: sm(T0, 17.1, .8), look: V3(.6, 1.6, -3.0), lookW: .5, tsLook: V3(0, 1.0, -2.4) });
    if (w < 1) { walkBy(f, w * .5, .25, Math.sin(PI * w)); handOnShoulder(c, T0, sm(T0, 17.1, .8)); }
    lookAt(f, T0 < 17.4 ? TSHEAD() : hzHead(c.h), .65); smirk(f, .55, -1);
    frameCam(cam, k, [.45, 1.5, -3.1], [-1.6, 1.75, -1.7], 3.3, 3.0); camAlive(cam, T0, .5); } };
} }));
// 7. "'Janji yang ayah buat… tiga puluh tahun lepas. Kan, ayah?'" — Firdaus, his hand on the shoulder, to me… then down to him
S(st => ({ caption: '"Janji yang ayah buat…', setup() { const c = room4(), scene = c.scene, cam = K.camera(38); tsLights(scene); at(c.f, ...FIRH, 0); c.f.rotation.y = yawTo(c.f, 0, -3.1) + .35;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Janji yang ayah buat…'], [20.2, '"Janji yang ayah buat…<br>tiga puluh tahun lepas.'], [22.6, '…Kan, ayah?"']]);
    const dn = sm(T0, 22.55, .5);
    pose4(c, T0, { fHand: 1, look: V3(.6, 1.6, -3.0), lookW: .55, tsLook: V3(0, 1.0, -2.4) });
    lookAt(c.f, hzHead(c.h).lerp(TSHEAD(), dn), .7); c.f.parts.head.rotation.x += .1 * dn; speak(c.f, T0, 19.0, 22.4); speak(c.f, T0, 22.75, 23.5); smirk(c.f, .5 + .2 * dn, -1); P.brows(c.f, .3);
    frameCam(cam, k, [.42, 1.55, -3.08], [-1.5, 1.72, -1.95], 2.85, 2.5); camAlive(cam, T0, .5); } };
} }));
// 8. "Ayah. Dia panggil ayah aku… ayah." — me; my jaw sets
S(st => ({ caption: 'Ayah.', setup() { const c = room4(), scene = c.scene, cam = K.camera(36); at(c.f, ...FIRH, 0); c.f.rotation.y = yawTo(c.f, 0, -3.1) + .35;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Ayah.'], [25.4, 'Dia panggil ayah aku… ayah.']]);
    pose4(c, T0, { fHand: 1, hLook: V3(.7, 1.55, -3.05), hLw: .8 }); const s = sm(T0, 24.3, .6);
    P.brows(c.h, .1 - .45 * s); c.h.parts.eyes.forEach(e => e.scale.y = 1 - .18 * s); c.h.parts.mouth.scale.set(1 - .25 * s, 1, 1);
    frameCam(cam, k, [-1.85, 1.74, -2.25], [-.4, 1.7, -1.35], 2.05, 1.8); camAlive(cam, T0, .7); } };
} }));
// 9. "Dan ayah aku… tak tolak tangan dia." — close on the hand on the shoulder; my father lets it stay, even leans to it
S(st => ({ caption: 'Dan ayah aku…', setup() { const c = room4(), scene = c.scene, cam = K.camera(36); tsLights(scene); at(c.f, ...FIRH, 0); c.f.rotation.y = yawTo(c.f, 0, -3.1) + .35;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dan ayah aku…'], [28.8, 'Dan ayah aku… tak tolak tangan dia.']]);
    pose4(c, T0, { fHand: 1, tsLook: V3(.6, 1.2, -2.6), tsW: .3 * sm(T0, 28.9, 1.0), fLook: hzHead(c.h) }); c.ts.parts.head.rotation.z -= .03 * sm(T0, 29.0, 1.2); smirk(c.f, .55, -1);
    smirk(c.ts, .12 * sm(T0, 29.6, .8), 1);
    frameCam(cam, k, [.25, 1.42, -3.05], [-.9, 1.6, -1.75], 1.7, 1.45); camAlive(cam, T0, .4); } };
} }));
// 10. "Firdaus jalan ke kerusi aku." — he strolls round, past me, close enough to touch, to my chair
const FPATH = [[-.75, -3.7], [-1.2, -3.0], [-1.1, -2.1], [-1.2, -1.55]];
S(st => ({ caption: 'Firdaus jalan ke kerusi aku.', setup() { const c = room4(), scene = c.scene, cam = K.camera(42);
  return { scene, camera: cam, update(t, k) { const T0 = st + t, f = c.f;
    pose4(c, T0, { skip: ['f'], look: V3(-1.27, 1.6, -2.3), lookW: .6, tsLook: V3(-1.0, 1.5, -2.6), tsW: .25 });
    walkPath(f, T0, 31.5, FPATH, .8); lookAt(f, hzHead(c.h), .5 * sm(T0, 32.4, .4) * (1 - sm(T0, 33.6, .4))); smirk(f, .5, -1);
    const fh = LW(f, 0, 1.6, 0); turnTo(c.h, fh, .9, .15); P.brows(c.h, -.25);
    frameCam(cam, k, [-1.45, 1.45, -2.35], [-2.6, 1.6, -.4], 3.4, 3.1); camAlive(cam, T0, .5); } };
} }));
// 11. "Duduk." — he turns, and lowers himself into it
S(st => ({ caption: 'Duduk.', setup() { const c = room4(), scene = c.scene, cam = K.camera(40);
  return { scene, camera: cam, update(t, k) { const T0 = st + t, f = c.f;
    pose4(c, T0, { skip: ['f'], look: V3(-1.4, 1.2, -1.35), lookW: .6, hLook: V3(-1.4, 1.2, -1.35), hLw: .6 });
    const tw = es(T0, 34.45, .45), u = clamp((T0 - 34.75) / .75);
    if (u <= 0) { const { p: sp, yaw } = seatWorld(c.ch), fw = V3(Math.sin(yaw), 0, Math.cos(yaw)), stp = sp.clone().addScaledVector(fw, .32);
      P.reset(f); if (f.parent !== scene) scene.add(f); at(f, lerp(-1.26, stp.x, tw), lerp(-1.55, stp.z, tw), 0); f.rotation.y = lerp(0, yaw, tw); walkBy(f, tw * .3, .2, Math.sin(PI * tw)); life(f, T0, { look: .01 }); restArms(f, T0); blink(f, T0); }
    else sitDown(c, f, c.ch, T0, u);
    smirk(f, .45, -1);
    frameCam(cam, k, [-1.45, 1.0, -1.35], [-.2, 1.25, -2.2], 3.0, 2.75); camAlive(cam, T0, .4); } };
} }));
// 12. "Pusing perlahan." — the chair turns, slowly, until he faces me
S(st => ({ caption: 'Pusing perlahan.', setup() { const c = room4({ fSeat: true }), scene = c.scene, cam = K.camera(40);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; c.ch.top.rotation.y = TURN_H * es(T0, 35.8, 2.0);
    pose4(c, T0, { fLook: hzHead(c.h), fLw: .5 * sm(T0, 36.6, .8), hLook: V3(-1.6, 1.25, -1.3), hLw: .7 }); smirk(c.f, .55, -1); P.brows(c.f, .3);
    frameCam(cam, k, [-1.62, 1.1, -1.3], [-.45, 1.3, -2.6], 2.2, 2.0); camAlive(cam, T0, .4); } };
} }));
// 13. "'Hmm… selesa rupanya.'" — leaning back in my chair, to me
S(st => ({ caption: '"Hmm… selesa rupanya."', setup() { const c = room4({ fSeat: true, turn: TURN_H }), scene = c.scene, cam = K.camera(38); const l = new T.PointLight(0xfff0e2, 3, 3, 1.5); l.position.set(-1.9, 1.8, -2.0); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t;
    pose4(c, T0, { fLook: hzHead(c.h), fLw: .55, hLook: V3(-1.6, 1.2, -1.3), hLw: .7 }); speak(c.f, T0, 38.4, 39.8); smirk(c.f, .65, -1); P.brows(c.f, .35); c.f.parts.head.rotation.x -= .06;
    c.f.parts.head.rotation.z += .05 * Math.sin(T0 * .8);
    frameCam(cam, k, [-1.58, 1.22, -1.35], [-1.2, 1.5, -2.4], 1.75, 1.55); camAlive(cam, T0, .5); } };
} }));
// 14. "Lepas tu dia tarik tangan Aina." — she has come round beside the chair; he takes her wrist and draws her in
S(st => ({ caption: 'Lepas tu dia tarik tangan Aina.', setup() { const c = room4({ fSeat: true, turn: TURN_H, aNear: true }), scene = c.scene, cam = K.camera(46);
  return { scene, camera: cam, update(t, k) { const T0 = st + t, a = c.a, f = c.f;
    const pull = es(T0, 40.9, .8); a.position.set(lerp(AINA4[0], AINA4[0] + .12, pull), 0, lerp(AINA4[1], AINA4[1] - .02, pull));
    pose4(c, T0, { aLook: LW(f, 0, 1.55, 0) }); f.updateMatrixWorld(true); a.updateMatrixWorld(true);
    const hand = V3(lerp(-2.12, -2.06, pull), lerp(.98, .89, pull), -1.42); reach(f, 'armR', LW(f, .36, .9, .12).lerp(hand.clone().add(V3(.04, .015, 0)), es(T0, 40.5, .45))); reach(a, 'armL', LW(a, -.22, .86, .1).lerp(hand.clone().add(V3(-.075, -.015, .02)), es(T0, 40.55, .45)));
    lookAt(f, LW(a, 0, 1.55, 0), .6 * sm(T0, 40.4, .4)); smirk(f, .55, -1); P.brows(a, -.15);
    frameCam(cam, k, [-1.95, 1.25, -1.5], [-1.98, 1.5, 0], 3.0, 2.7); camAlive(cam, T0, .4); } };
} }));
/** the meeting point of their hands (Firdaus's right, Aina's left: the ring hand) */
const HANDS = V3(-2.06, .89, -1.42);
function holdHands(c, T0) { const f = c.f, a = c.a; reach(f, 'armR', HANDS.clone().add(V3(.04, .015, 0))); reach(a, 'armL', HANDS.clone().add(V3(-.075, -.015, .02))); }
const AINA4P = () => [AINA4[0] + .12, AINA4[1] - .02];
const ainaAt = (c, back = 0) => { const p = AINA4P(); at(c.a, p[0] - back, p[1] - back * .3, 0); c.a.rotation.y = yawTo(c.a, -1.6, -1.3); };
// 15. "Sarung balik cincin tu kat jari dia." — close: the ring goes back on her finger
S(st => ({ caption: 'Sarung balik cincin tu kat jari dia.', setup() { const c = room4({ fSeat: true, turn: TURN_H, aNear: true }), scene = c.scene, cam = K.camera(34); ainaAt(c); c.a.rotation.y = yawTo(c.a, -1.6, -1.3);
  const rg = K.mesh(new T.TorusGeometry(.022, .006, 12, 32), K.mat(0xe0c070, { metalness: .95, roughness: .15 })); scene.add(rg); const sp = sparkle(scene);
  const l = new T.PointLight(0xfff2e0, 2.5, 1.6, 1.5); l.position.set(-1.7, 1.45, -1.9); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t, f = c.f, a = c.a;
    pose4(c, T0, { aLook: HANDS, fLook: HANDS }); holdHands(c, T0); a.updateMatrixWorld(true);
    const u = es(T0, 43.45, 1.05), bA = a.parts.armL.userData.bend ?? 0, hc = handAt(a, 'armL', bA), ah = a.parts.armL.localToWorld(V3(0, -.29 - .41 * Math.cos(bA) - .05 * Math.sin(bA), -.41 * Math.sin(bA) + .05 * Math.cos(bA))), dx = ah.clone().sub(hc).setY(0).normalize();
    reach(f, 'armR', hc.clone().addScaledVector(dx, -.03).add(V3(0, .172, 0)));   // his palm rests on the back of her hand; her ring finger stays in view
    rg.visible = false; a.ring.visible = T0 >= 44.45; sp(ah, sm(T0, 44.5, .25) * (1 - sm(T0, 45.1, .3)), T0);
    smirk(f, .5, -1);
    c.h.visible = false; { const lk = ah.clone().lerp(hc, .4).add(V3(0, .06, 0)); frameCam(cam, k, lk.toArray(), [lk.x + .2, lk.y + .14, lk.z - .9], 1.12, .98); } camAlive(cam, T0, .3); } };
} }));
// 16. "Aina… tunduk. Dan biarkan." — she lowers her eyes and lets him keep her hand
S(st => ({ caption: 'Aina…', setup() { const c = room4({ fSeat: true, turn: TURN_H, aNear: true }), scene = c.scene, cam = K.camera(38); ainaAt(c); c.a.rotation.y = yawTo(c.a, -1.6, -1.3);
  const l = new T.PointLight(0xfff0e2, 2.6, 2.6, 1.5); l.position.set(-1.3, 2.0, -1.9); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t, a = c.a; capAt(T0, [[0, 'Aina…'], [46.1, 'Aina… tunduk.'], [47.2, 'Aina… tunduk. Dan biarkan.']]);
    pose4(c, T0, { aLook: hzHead(c.h), fLook: LW(a, 0, 1.6, 0) }); holdHands(c, T0); const d = sm(T0, 45.9, .9);
    lookAt(a, hzHead(c.h).lerp(HANDS, d), .6); a.parts.head.rotation.x += .12 * d; a.parts.eyes.forEach(e => e.scale.y *= 1 - .45 * d); P.brows(a, .2 * d);
    frameCam(cam, k, [-2.43, 1.6, -1.82], [-1.4, 2.0, -1.6], 1.6, 1.4); camAlive(cam, T0, .5); } };
} }));
// guards' path: in through the glass door, round the screen wall, along the window side of the table to flank me
const GP0 = [[3.44, 5.2], [3.4, 3.3], [2.5, 2.0]], GP1 = [[3.44, 6.0], [3.4, 3.9], [2.9, 2.6]];
// 17. "Pintu terbuka." — the glass door swings in; two dark suits behind it
S(st => ({ caption: 'Pintu terbuka.', noSafe: true, setup() { const c = room4({ fSeat: true, turn: TURN_H, aNear: true, guards: true }), scene = c.scene, cam = K.camera(44); ainaAt(c);
  const bx = kotak(); scene.add(bx);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.door.open(es(T0, 49.55, 1.1));
    pose4(c, T0, { look: V3(3.4, 1.6, 4.2), lookW: .55, lookT: 49.6 }); holdHands(c, T0);
    const g0 = c.g[0], g1 = c.g[1]; P.reset(g0); at(g0, 3.44, lerp(5.6, 5.05, es(T0, 49.3, 1.6)), PI); walkBy(g0, es(T0, 49.3, 1.6) * .55, .3, sm(T0, 49.3, .3)); life(g0, T0, { look: .005 }); blink(g0, T0);
    holdObj(g0, 'armL', LW(g0, -.2, 1.05, .32), bx); reach(g0, 'armR', LW(g0, .2, 1.05, .32)); bx.rotation.set(0, g0.rotation.y, 0); bx.position.y -= .1;
    P.reset(g1); at(g1, 3.0, lerp(6.4, 5.9, es(T0, 49.5, 1.4)), PI); walkBy(g1, es(T0, 49.5, 1.4) * .5, .3, sm(T0, 49.5, .3)); life(g1, T0, { look: .005 }); restArms(g1, T0); blink(g1, T0);
    K.dolly(cam, k, [1.55, 1.6, 1.55], [1.68, 1.55, 1.88], [3.3, 1.3, 4.6]); camAlive(cam, T0, .4); } };
} }));
// 18. "Dua pengawal masuk." — they walk in, one carrying an empty archive box
S(st => ({ caption: 'Dua pengawal masuk.', setup() { const c = room4({ fSeat: true, turn: TURN_H, aNear: true, guards: true }), scene = c.scene, cam = K.camera(42); ainaAt(c); scene.door.open(1);
  const bx = kotak(); scene.add(bx);
  return { scene, camera: cam, update(t, k) { const T0 = st + t;
    pose4(c, T0, { look: V3(3.0, 1.6, 3.0), lookW: .55 }); holdHands(c, T0);
    const g0 = c.g[0], g1 = c.g[1]; walkPath(g0, T0, 50.6, GP0, .95, .3); holdObj(g0, 'armL', LW(g0, -.2, 1.05, .32), bx); reach(g0, 'armR', LW(g0, .2, 1.05, .32)); bx.rotation.set(0, g0.rotation.y, 0); bx.position.y -= .1;
    walkPath(g1, T0, 50.6, GP1, .95, .3); restArms(g1, T0); P.brows(g0, -.2); P.brows(g1, -.2);
    K.dolly(cam, k, [1.55, 1.05, .9], [1.65, 1.05, 1.2], [3.2, 1.55, 3.6]); camAlive(cam, T0, .4); } };
} }));
// the guards flank me for the rest of the board-room scene
const G0S = [-2.5, -3.0], G1S = [-3.1, -2.4];
function guardsStand(c, T0) { c.g.forEach((g, i) => { P.reset(g); at(g, ...(i ? G1S : G0S), 0); g.rotation.y = yawTo(g, -1.2, -2.0); stand(g, T0, { sway: .5 }); P.brows(g, -.2); }); }
/** Firdaus seated facing me, the name plate in his left hand; tossed into the box at tt (arc .55 s) */
function plateToss(c, np, T0, tt, bx) { const f = c.f; f.updateMatrixWorld(true);
  const wind = es(T0, tt - .5, .4), fl = es(T0, tt - .08, .16), up = LW(f, -.22, 1.12, .32), back = LW(f, -.3, 1.25, .12), fwd = LW(f, -.15, 1.15, .5);
  const hp = up.clone().lerp(back, wind * (1 - fl)).lerp(fwd, fl); reach(f, 'armL', hp);
  const inner = bx.localToWorld(V3(.02, .03, .0));
  if (T0 < tt) { holdObj(f, 'armL', hp, np); np.rotation.set(-.3, f.rotation.y + c.ch.top.rotation.y + PI / 2, 0); np.position.y += .03; return; }
  const u = clamp((T0 - tt) / .55), s0 = handAt(f, 'armL', f.parts.armL.userData.bend ?? 0);
  np.position.copy(s0.lerp(inner, u)); np.position.y += .42 * Math.sin(PI * u) * (1 - u * .3); np.rotation.set(-.3 + 2.2 * u, .5 + 1.4 * u, .4 * u);
  if (u >= 1) { np.rotation.set(-1.2, .9, .15); np.position.copy(inner).add(V3(0, .06, 0)); } }
// 19. "Firdaus campak papan nama aku dalam kotak." — he weighs my name plate in his hand… and tosses it into the box
S(st => ({ caption: 'Firdaus campak papan nama aku<br>dalam kotak.', setup() { const c = room4({ fSeat: true, turn: TURN_H, aNear: true, guards: true, box: true }), scene = c.scene, cam = K.camera(42), np = namePlate(); scene.add(np); ainaAt(c, .14); scene.door.open(1);
  return { scene, camera: cam, update(t, k) { const T0 = st + t;
    pose4(c, T0, { look: c.box.position, lookW: .45, hLook: np.position, hLw: .6, aLook: LW(c.f, 0, 1.5, 0) }); guardsStand(c, T0);
    plateToss(c, np, T0, 53.7, c.box); lookAt(c.f, T0 < 53.4 ? np.position : c.box.position, .55); smirk(c.f, .55, -1); P.brows(c.f, .35);
    frameCam(cam, k, [-1.1, 1.2, -1.75], [-.45, 1.55, -3.2], 2.0, 1.8); camAlive(cam, T0, .4); } };
} }));
// 20. "Lepas tu… kunci BMW dia." — the BMW key drops in on top of my name
S(st => ({ caption: 'Lepas tu… kunci BMW dia.', setup() { const c = room4({ fSeat: true, turn: TURN_H, aNear: true, guards: true, box: true }), scene = c.scene, cam = K.camera(36), np = namePlate(), ky = bmwKey(1.6); scene.add(np, ky); ainaAt(c, .14); scene.door.open(1);
  np.position.copy(c.box.localToWorld(V3(.02, .09, 0))); np.rotation.set(-1.2, .9, .15);
  const l = new T.PointLight(0xfff2e0, 2.4, 2, 1.5); l.position.set(-.5, 1.7, -1.7); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t, f = c.f;
    pose4(c, T0, { look: c.box.position, lookW: .4 }); guardsStand(c, T0); f.updateMatrixWorld(true);
    const pk = es(T0, 55.6, .45), tt = 56.55; const pocket = LW(f, -.12, 1.2, .2), show = LW(f, -.2, 1.25, .42);
    if (T0 < tt) { const hp = pocket.clone().lerp(show, es(T0, 56.0, .4)); holdObj(f, 'armL', LW(f, -.32, .95, .12).lerp(hp, pk), ky); ky.rotation.set(0, 0, .3 + .25 * Math.sin(T0 * 6)); ky.position.y -= .06; }
    else { reach(f, 'armL', show); const u = clamp((T0 - tt) / .5), s0 = show.clone(), end = c.box.localToWorld(V3(-.06, .12, .04)); ky.position.copy(s0.lerp(end, u)); ky.position.y += .3 * Math.sin(PI * u); ky.rotation.set(1.3 * u, 2 * u, .3);
      if (u >= 1) { const b = Math.max(0, Math.sin((T0 - tt - .5) * 18)) * Math.exp(-(T0 - tt - .5) * 7) * .02; ky.position.y += b; ky.rotation.set(-PI / 2 + .15, .6, 0); } }
    frameCam(cam, k, [-.6, 1.0, -2.1], [-.75, 1.75, -1.2], 1.15, .95); camAlive(cam, T0, .3); } };
} }));
// 21. "'Kerja last kau, driver. Parking kan kereta abang.'" — to me, pointing with two fingers
S(st => ({ caption: '"Kerja last kau, driver.', setup() { const c = room4({ fSeat: true, turn: TURN_H, aNear: true, guards: true, box: true }), scene = c.scene, cam = K.camera(44); ainaAt(c, .14); scene.door.open(1);
  const l = new T.PointLight(0xfff0e2, 3, 3, 1.5); l.position.set(-1.9, 1.8, -2.1); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Kerja last kau, driver.'], [59.9, '"Parking kan kereta abang."']]);
    pose4(c, T0, { fLook: hzHead(c.h), fLw: .6, aLook: LW(c.f, 0, 1.5, 0) }); guardsStand(c, T0); speak(c.f, T0, 58.4, 59.5); speak(c.f, T0, 60.0, 61.2); smirk(c.f, .6, -1); P.brows(c.f, .38);
    const pt = es(T0, 59.95, .35) * (1 - es(T0, 61.1, .4)); reach(c.f, 'armL', LW(c.f, -.36, .9, .12).lerp(LW(c.f, -.12, 1.3, .55), pt));
    frameCam(cam, k, [-1.58, 1.22, -1.35], [-1.2, 1.5, -2.4], 1.85, 1.6); camAlive(cam, T0, .5); } };
} }));
// 22. "Satu bilik ketawa." — the whole table laughs, Aina too, down the table from the screen end
S(st => ({ caption: 'Satu bilik ketawa.', setup() { const c = room4({ fSeat: true, turn: TURN_H, aNear: true, guards: true, box: true }), scene = c.scene, cam = K.camera(46); ainaAt(c, .14); scene.door.open(1);
  return { scene, camera: cam, update(t, k) { const T0 = st + t;
    pose4(c, T0, { look: hzHead(c.h), lookW: .5 }); guardsStand(c, T0);
    c.ds.forEach((d, i) => { const a = sm(T0, 61.75 + i * .07, .3); if (a > 0) { laugh(d, T0, i * .9, .75 * a); d.parts.eyes.forEach(e => e.scale.y = 1 - .45 * a); } });
    laugh(c.f, T0, 2.1, .9 * sm(T0, 61.7, .25)); smirk(c.a, .5, 1); P.brows(c.h, -.3);
    K.dolly(cam, k, [.1, 2.05, 2.9], [.05, 2.0, 2.5], [-.5, 1.25, -1.6]); camAlive(cam, T0, .4); } };
} }));
// 23. "Ada staf yang rakam." — outside the glass a staffer holds a phone up: REC
S(st => ({ caption: 'Ada staf yang rakam.', setup() { const c = room4({ fSeat: true, turn: TURN_H, aNear: true, guards: true, box: true }), scene = c.scene, cam = K.camera(40); ainaAt(c, .14);
  const sf = staffer(0), s2 = staffer(1), ph = recPhone(); scene.add(sf, s2, ph); at(sf, 4.75, 5.05, 0); sf.rotation.y = yawTo(sf, -1.2, -2.0); at(s2, 5.35, 5.45, 0); s2.rotation.y = yawTo(s2, -1.2, -2.0);
  const l = new T.PointLight(0xffe8d0, 2.2, 2.4, 1.5); l.position.set(4.3, 2.1, 5.9); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; ph.rec(T0);
    pose4(c, T0, { look: hzHead(c.h), lookW: .4 }); guardsStand(c, T0); c.ds.forEach((d, i) => laugh(d, T0, i * .9, .45));
    P.reset(sf); at(sf, 4.75, 5.05, sf.rotation.y); stand(sf, T0, { arms: true }); const hp = LW(sf, .06, 1.62, .4); holdObj(sf, 'armR', hp, ph); reach(sf, 'armL', LW(sf, -.12, 1.5, .38));
    ph.rotation.set(0, sf.rotation.y + PI, 0); ph.rotateX(-.08); lookAt(sf, ph.position, .5); smirk(sf, .3, 1);
    P.reset(s2); at(s2, 5.35, 5.45, s2.rotation.y); stand(s2, T0); lookAt(s2, V3(-1.2, 1.5, -2.0), .5);
    sf.updateMatrixWorld(true); const back = LW(sf, .55, 1.95, -1.6); camTo(cam, back.toArray(), ph.position.clone().lerp(V3(-1.2, 1.4, -2.0), .08).toArray()); camAlive(cam, T0, .4); } };
} }));
/** Haziq stepping up to the box (u) and lifting it (v): box held in front of him */
const HZB = [-1.02, -2.2];
function liftBox(c, T0, u, v) { const h = c.h, b = c.box; P.reset(h);
  at(h, lerp(HZ4[0], HZB[0], ease(u)), lerp(HZ4[1], HZB[1], ease(u)), 0); h.rotation.y = lerp(yawTo(h, 0, -3.15), yawTo(h, b.position.x, b.position.z), ease(u));
  if (u < 1) walkBy(h, ease(u) * .75, .3, Math.sin(PI * u)); life(h, T0, { look: .01 }); blink(h, T0);
  if (v <= 0) { restArms(h, T0); return; }
  const rest = b.userData.rest || (b.userData.rest = b.position.clone()), held = LW(h, 0, 1.0, .36);
  const g = ease(clamp(v / .35)), lift = ease(clamp((v - .35) / .65));
  b.position.copy(rest.clone().lerp(held, lift)); b.rotation.y = lerp(1.5, h.rotation.y, lift); b.updateMatrixWorld(true);
  for (const [arm, sx] of [['armL', -1], ['armR', 1]]) { const side = b.localToWorld(V3(sx * .235, .15, .03)), r = LW(h, sx * .36, .95, .24); reach(h, arm, r.lerp(side, g)); } }
// 24. "Aku angkat kotak tu." — I step to the table and pick it up
S(st => ({ caption: 'Aku angkat kotak tu.', setup() { const c = room4({ fSeat: true, turn: TURN_H, aNear: true, guards: true, box: true }), scene = c.scene, cam = K.camera(40), np = namePlate(), ky = bmwKey(1.6); c.box.add(np, ky); np.position.set(.02, .09, 0); np.rotation.set(-1.2, .65, .15); ky.position.set(-.06, .13, .04); ky.rotation.set(-PI / 2 + .15, .35, 0); ainaAt(c, .14);
  return { scene, camera: cam, update(t, k) { const T0 = st + t;
    pose4(c, T0, { skip: ['h'], look: hzHead(c.h), lookW: .45, fLook: hzHead(c.h), aLook: hzHead(c.h) }); guardsStand(c, T0); smirk(c.f, .55, -1);
    liftBox(c, T0, clamp((T0 - 65.3) / .7), clamp((T0 - 66.05) / .95)); lookAt(c.h, c.box.position, .5);
    frameCam(cam, k, [-1.0, 1.25, -2.2], [-.4, 1.4, -.9], 2.7, 2.45); camAlive(cam, T0, .4); } };
} }));
/** Haziq standing at HZB holding the box, turned to Firdaus */
function holdBox(c, T0, turn = 1) { const h = c.h, b = c.box; P.reset(h); at(h, ...HZB, 0); h.rotation.y = lerp(yawTo(h, -.55, -2.15), yawTo(h, -1.57, -1.31), turn); stand(h, T0, { arms: true, sway: .4 });
  b.position.copy(LW(h, 0, 1.0, .36)); b.rotation.set(0, h.rotation.y, 0); b.updateMatrixWorld(true);
  for (const [arm, sx] of [['armL', -1], ['armR', 1]]) reach(h, arm, b.localToWorld(V3(sx * .225, .14, 0))); }
function boxStuff(c) { const np = namePlate(), ky = bmwKey(1.6); c.box.add(np, ky); np.position.set(.02, .09, 0); np.rotation.set(-1.2, .65, .15); ky.position.set(-.06, .13, .04); ky.rotation.set(-PI / 2 + .15, .35, 0); }
// 25. "Heh… aku senyum." — the box in my arms, I smile at him
S(st => ({ caption: 'Heh… aku senyum.', setup() { const c = room4({ fSeat: true, turn: TURN_H, aNear: true, guards: true, box: true }), scene = c.scene, cam = K.camera(36); boxStuff(c); ainaAt(c, .14); haziqFill(scene, HZB[0], HZB[1], 1.8);
  return { scene, camera: cam, update(t, k) { const T0 = st + t;
    pose4(c, T0, { skip: ['h'], fLook: hzHead(c.h) }); guardsStand(c, T0); holdBox(c, T0, es(T0, 67.3, .9)); lookAt(c.h, LW(c.f, 0, 1.5, 0), .7 * sm(T0, 67.3, .8));
    smirk(c.h, .35 * sm(T0, 67.7, .5), -1); P.brows(c.h, -.05);
    frameCam(cam, k, [-1.12, 1.7, -2.2], [-1.25, 1.75, -1.0], 1.75, 1.55); camAlive(cam, T0, .6); } };
} }));
// 26. "'Simpan sikit ketawa tu, bang. Nanti kau perlukan.'" — over his shoulder, me with the box
S(st => ({ caption: '"Simpan sikit ketawa tu, bang.', setup() { const c = room4({ fSeat: true, turn: TURN_H, aNear: true, guards: true, box: true }), scene = c.scene, cam = K.camera(44); boxStuff(c); ainaAt(c, .14); haziqFill(scene, HZB[0], HZB[1], 1.8);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Simpan sikit ketawa tu, bang.'], [71.6, '"Nanti kau perlukan."']]);
    pose4(c, T0, { skip: ['h'], fLook: hzHead(c.h), aLook: hzHead(c.h) }); guardsStand(c, T0); holdBox(c, T0, 1); lookAt(c.h, LW(c.f, 0, 1.45, 0), .75);
    speak(c.h, T0, 69.7, 71.1); speak(c.h, T0, 71.7, 72.6); smirk(c.h, .25, -1); P.brows(c.h, -.15); smirk(c.f, .3 * (1 - sm(T0, 71.9, .6)), -1); P.brows(c.f, .3 - .5 * sm(T0, 72.0, .6));
    camTo(cam, [lerp(-1.9, -1.96, k), 1.95, lerp(-.85, -.75, k)], hzHead(c.h).add(V3(0, -.12, 0)).toArray()); camAlive(cam, T0, .4); } };
} }));

// ================= the lift =================
const LH = [0, -1.0];                    // Haziq in the car, facing out (+z)
const LR = [.08, .5];                    // Rina in the lobby, at the doors
/** the lift with Haziq (holding the box unless o.noBox) and Rina */
function lift4(o = {}) { const scene = liftSet(), c = { scene };
  c.h = haziq(); scene.add(c.h); at(c.h, ...LH, 0); c.box = kotak(); boxContents(c.box); scene.add(c.box); boxStuff(c);
  c.r = rina(); scene.add(c.r); at(c.r, ...LR, PI); if (o.noRina) c.r.visible = false;
  c.env = oldEnvelope(); scene.add(c.env); c.env.visible = false; c.page = wasiatPage(); scene.add(c.page); c.page.visible = false;
  const f = new T.PointLight(0xfff0e2, 1.8, 2.2, 1.5); f.position.set(.35, 1.9, .2); scene.add(f);
  return c; }
function hzLift(c, T0, o = {}) { const h = c.h; P.reset(h); at(h, o.x ?? LH[0], o.z ?? LH[1], o.yaw ?? 0); stand(h, T0, { arms: true, sway: .4 });
  if (o.noBox) { c.box.position.set(.42, 0, -1.05); c.box.rotation.set(0, .3, 0); return; }
  const b = c.box; b.position.copy(LW(h, 0, 1.0, .36)); b.rotation.set(0, h.rotation.y, 0); b.updateMatrixWorld(true);
  for (const [arm, sx] of [['armL', -1], ['armR', 1]]) reach(h, arm, b.localToWorld(V3(sx * .225, .14, 0))); }
function rinaLift(c, T0, o = {}) { const r = c.r; P.reset(r); at(r, o.x ?? LR[0], o.z ?? LR[1], PI); stand(r, T0, { arms: true }); restArms(r, T0);
  const pant = o.pant ?? 0; r.position.y += Math.abs(Math.sin(T0 * 5.2)) * .01 * pant; r.parts.head.rotation.x += Math.sin(T0 * 5.2) * .02 * pant; }
// 27. "Pintu lif hampir tutup…" — from the lobby: me with the box; the doors slide in
S(st => ({ caption: 'Pintu lif hampir tutup…', setup() { const c = lift4({ noRina: true }), scene = c.scene, cam = K.camera(40);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.doors(1 - .8 * es(T0, 73.45, 2.0));
    hzLift(c, T0); lookAt(c.h, c.box.position, .35); P.brows(c.h, .05);
    camTo(cam, [lerp(.25, .12, k), 1.55, lerp(2.9, 2.55, ease(k))], [0, 1.42, -.6]); camAlive(cam, T0, .3); } };
} }));
// 28. "Satu tangan tahan." — inside: a hand pushes into the gap; the doors spring back
S(st => ({ caption: 'Satu tangan tahan.', setup() { const c = lift4(), scene = c.scene, cam = K.camera(42);
  return { scene, camera: cam, update(t, k) { const T0 = st + t, push = es(T0, 75.75, .3); scene.doors(.2 + .8 * es(T0, 76.05, .85));
    hzLift(c, T0); lookAt(c.h, V3(0, 1.1, .1), .6 * sm(T0, 75.9, .3)); rinaLift(c, T0, { pant: 1 });
    c.r.updateMatrixWorld(true); reach(c.r, 'armR', LW(c.r, .2, .9, .15).lerp(V3(-.12, 1.12, .0), push)); lookAt(c.r, V3(0, 1.6, -.75), .4);
    camTo(cam, [-.62, 1.35, lerp(-.6, -.5, k)], [.0, 1.12, .0]); camAlive(cam, T0, .4); } };
} }));
// 29. "Rina." — the doors open on her: out of breath, an old envelope in her hand
S(st => ({ caption: 'Rina.', setup() { const c = lift4(), scene = c.scene, cam = K.camera(46); scene.doors(1);
  return { scene, camera: cam, update(t, k) { const T0 = st + t;
    hzLift(c, T0); lookAt(c.h, LW(c.r, 0, 1.6, 0), .7); rinaLift(c, T0, { pant: 1 - sm(T0, 77.8, .8) }); lookAt(c.r, hzHead(c.h), .7);
    c.env.visible = true; holdObj(c.r, 'armL', LW(c.r, -.12, 1.05, .25), c.env); c.env.rotation.set(-.4, c.r.rotation.y, 0); P.brows(c.r, .25);
    frameCam(cam, k, [.08, 1.45, .5], [.4, 1.6, -.9], 1.6, 1.42); camAlive(cam, T0, .5); } };
} }));
// 30. "Dia selit satu sampul lama." — she slips it onto the box, under my thumb
S(st => ({ caption: 'Dia selit satu sampul lama.', setup() { const c = lift4(), scene = c.scene, cam = K.camera(44); scene.doors(1);
  const l = new T.PointLight(0xfff2e0, 2.2, 1.6, 1.5); l.position.set(.4, 1.6, -.1); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t;
    hzLift(c, T0); lookAt(c.h, c.box.position, .5 * sm(T0, 79.4, .5)); rinaLift(c, T0, { z: LR[1] - .08 * es(T0, 78.6, .6) }); lookAt(c.r, c.box.position, .5);
    c.env.visible = true; const u = es(T0, 78.75, 1.3), top = c.box.localToWorld(V3(-.04, .27, .02)), mid = LW(c.r, .23, 1.08, .3);
    if (u < 1) { holdObj(c.r, 'armR', mid.clone().lerp(top, u), c.env); c.env.rotation.set(lerp(-.4, -PI / 2, u), c.h.rotation.y + PI * (1 - u) * 0, 0); c.env.position.y += .015 * (1 - u); }
    else { reach(c.r, 'armR', top.clone().lerp(LW(c.r, .22, .86, .1), es(T0, 80.1, .6))); c.env.position.copy(top).add(V3(0, .006, 0)); c.env.rotation.set(-PI / 2, c.h.rotation.y, 0); }
    camTo(cam, [lerp(-.6, -.55, k), 1.95, .2], [.0, 1.2, -.62]); camAlive(cam, T0, .3); } };
} }));
// 31. "'Arwah Puan Sri pesan… bagi pada Tuan hari ni.'" — Rina, low voice, glancing down the corridor
S(st => ({ caption: '"Arwah Puan Sri pesan…', setup() { const c = lift4(), scene = c.scene, cam = K.camera(44); scene.doors(1);
  const l = new T.PointLight(0xfff0e2, 2.6, 2.2, 1.5); l.position.set(-.2, 2.0, -.3); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Arwah Puan Sri pesan…'], [83.0, '"Arwah Puan Sri pesan…<br>bagi pada Tuan hari ni.']]);
    hzLift(c, T0); c.env.visible = true; c.env.position.copy(c.box.localToWorld(V3(-.04, .276, .02))); c.env.rotation.set(-PI / 2, 0, 0);
    rinaLift(c, T0, { z: LR[1] - .08 }); speak(c.r, T0, 81.5, 84.9); const gl = win(T0, 82.2, 83.0, .25, .3); lookAt(c.r, hzHead(c.h).lerp(V3(2.5, 1.6, 1.4), gl), .7); P.brows(c.r, .2);
    frameCam(cam, k, [.08, 1.66, .42], [-.25, 1.65, -.6], 1.45, 1.32); camAlive(cam, T0, .5); } };
} }));
// 32. "'Bukan semalam. Bukan esok.'" — she steps back; the doors close on her face
S(st => ({ caption: '"Bukan semalam.', noSafe: true, setup() { const c = lift4(), scene = c.scene, cam = K.camera(48);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Bukan semalam.'], [86.3, '"Bukan semalam. Bukan esok."']]); scene.doors(1 - es(T0, 86.45, .9));
    hzLift(c, T0); lookAt(c.h, LW(c.r, 0, 1.6, 0), .6); c.env.visible = true; c.env.position.copy(c.box.localToWorld(V3(-.04, .276, .02))); c.env.rotation.set(-PI / 2, 0, 0);
    rinaLift(c, T0, { z: LR[1] - .08 + .38 * es(T0, 86.0, .9) }); speak(c.r, T0, 85.2, 87.1); lookAt(c.r, hzHead(c.h), .7); P.brows(c.r, .15);
    camTo(cam, [.55, 1.6, -1.3], [.0, 1.5, .5]); camAlive(cam, T0, .4); } };
} }));
/** Haziq in the lift holding the envelope / page in front of his chest with both hands; the box on the floor */
function readLift(c, T0, obj, o = {}) { const h = c.h; hzLift(c, T0, { noBox: true, x: o.x, z: o.z });
  const p = LW(h, 0, o.y ?? 1.2, o.d ?? .36); obj.visible = true; obj.position.copy(p); obj.rotation.set(0, h.rotation.y + PI, 0); obj.rotateX(-(o.tilt ?? .6)); obj.scale.setScalar(o.s ?? 1); obj.updateMatrixWorld(true);
  const w = o.w ?? .1, hy = o.hy ?? -.06; reach(h, 'armL', obj.localToWorld(V3(w, hy, -.01))); reach(h, 'armR', obj.localToWorld(V3(-w, hy, -.01))); lookAt(h, p, .8); if (o.pov) h.parts.head.visible = false; return p; }
const povCam = (cam, h, obj, k, up = 0, push = .03) => { obj.updateMatrixWorld(true); const tg = obj.localToWorld(V3(0, up, 0)), eye = LW(h, 0, 1.6, .1);
  cam.up.set(0, 1, 0); camTo(cam, eye.lerp(tg, push * ease(k) + .05).toArray(), tg.toArray()); };
const objCam = (cam, obj, d, k, up = 0, sx = 0) => { obj.updateMatrixWorld(true); const c0 = obj.localToWorld(V3(sx, up, 0)), n = obj.localToWorld(V3(sx, up, 1)).sub(c0).normalize(), u = obj.localToWorld(V3(0, 1, 0)).sub(obj.localToWorld(V3(0, 0, 0))).normalize();
  cam.up.copy(u); camTo(cam, c0.clone().addScaledVector(n, d).toArray(), c0.toArray()); };
// 33. "Mak aku." — her handwriting on the envelope: "Untuk anakku, Haziq. — Mak"
S(st => ({ caption: 'Mak aku.', setup() { const c = lift4({ noRina: true }), scene = c.scene, cam = K.camera(34); scene.doors(0);
  const l = new T.PointLight(0xfff2e0, 1.6, 1.4, 1.5); l.position.set(.1, 1.75, -.2); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t;
    readLift(c, T0, c.env, { w: .12, hy: -.07, s: 1.3, pov: true, d: .4 }); povCam(cam, c.h, c.env, k, .01, .15); camAlive(cam, T0, .15); } };
} }));
// 34. "Dalam sampul tu… wasiat." — a folded page slides out: WASIAT
S(st => ({ caption: 'Dalam sampul tu…', setup() { const c = lift4({ noRina: true }), scene = c.scene, cam = K.camera(36); scene.doors(0);
  const l = new T.PointLight(0xfff2e0, 1.6, 1.4, 1.5); l.position.set(.1, 1.75, -.2); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dalam sampul tu…'], [90.0, 'Dalam sampul tu… wasiat.']]);
    readLift(c, T0, c.env, { w: .12, hy: -.07, s: 1.3, y: 1.12, pov: true, d: .4 }); const u = es(T0, 89.75, 1.1); c.page.visible = true; c.page.position.copy(c.env.localToWorld(V3(0, -.03 + .2 * u, .004))); c.page.quaternion.copy(c.env.getWorldQuaternion(new T.Quaternion()));
    c.page.scale.set(1.3, 1.3 * lerp(.5, 1, u), 1.3); c.h.parts.eyes.forEach(e => e.scale.y *= 1 + .1 * u);
    cam.fov = 44; cam.updateProjectionMatrix(); povCam(cam, c.h, c.env, k, .2, .05); camAlive(cam, T0, .2); } };
} }));
/** the page alone in his hands, with highlight n; camera framed on the line (up = local y offset) */
function pageShot(st, cap, n, up, d0, d1, extra) { S(() => ({ caption: cap[0][1], setup() { const c = lift4({ noRina: true }), scene = c.scene, cam = K.camera(34); scene.doors(0);
  const l = new T.PointLight(0xfff2e0, 1.8, 1.4, 1.5); l.position.set(.1, 1.75, -.2); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, cap); readLift(c, T0, c.page, { w: .13, hy: -.17, s: 1.35, pov: true, d: .4 }); c.page.hl(typeof n === 'function' ? n(T0) : n);
    cam.fov = lerp(d0, d1, ease(k)) * 80; cam.updateProjectionMatrix(); povCam(cam, c.h, c.page, k, (typeof up === 'function' ? up(T0) : up) * 1.35, .1); camAlive(cam, T0, .12); } };
} })); }
// 35. "Lima puluh satu peratus saham… bukan milik ayah." — the lines, highlighted as I read them
pageShot(91.31, [[0, 'Lima puluh satu peratus saham…'], [92.9, 'Lima puluh satu peratus saham…<br>bukan milik ayah.']], T0 => T0 < 92.85 ? 1 : 2, T0 => lerp(.056, .0, es(T0, 92.7, .5)), .46, .42);
// 36. "Milik mak. Untuk aku…" — "Saya wariskan kepada anak saya, HAZIQ HASHIM"
pageShot(94.56, [[0, 'Milik mak.'], [96.1, 'Milik mak. Untuk aku…']], T0 => T0 < 96.05 ? 2 : 3, T0 => lerp(0, -.044, es(T0, 95.9, .5)), .43, .4);
// 37. "…bila umur aku tiga puluh." — "apabila dia genap umur 30 tahun"
pageShot(97.43, [[0, '…bila umur aku tiga puluh.']], 4, -.088, .42, .38);
// 38. "Hari ni… hari jadi aku." — I lift my wrist: the date on my watch, my face behind it
S(st => ({ caption: 'Hari ni…', noSafe: true, setup() { const c = lift4({ noRina: true }), scene = c.scene, cam = K.camera(46); scene.doors(0); dateWatch(c.h); haziqFill(scene, 0, -.75, 1.7);
  return { scene, camera: cam, update(t, k) { const T0 = st + t, h = c.h; capAt(T0, [[0, 'Hari ni…'], [100.5, 'Hari ni… hari jadi aku.']]);
    hzLift(c, T0, { noBox: true }); c.page.visible = true; c.page.hl(4); c.page.scale.setScalar(1.35); holdObj(h, 'armR', LW(h, .2, .98, .22), c.page); c.page.rotation.set(-1.25, h.rotation.y, 0);
    const lift = 1, wr = LW(h, -.24, .86, .1).lerp(LW(h, -.02, 1.36, .3), lift); reach(h, 'armL', wr);
    const up = sm(T0, 100.3, .9); h.updateMatrixWorld(true); const wp = h.watch.getWorldPosition(V3(0, 0, 0)); lookAt(h, wp.clone().lerp(V3(0, 1.62, 1.0), up * .6), .75);
    h.parts.eyes.forEach(e => e.scale.y *= 1 - .12 * up); P.brows(h, .3 * up); smirk(h, .18 * sm(T0, 101.0, .6), -1);
    const look = wp.clone().lerp(hzHead(h), ease(clamp((T0 - 100.1) / 1.1))), d = lerp(.45, .88, ease(clamp((T0 - 100.1) / 1.1)));
    camTo(cam, look.clone().add(V3(.25, .05, 1).normalize().multiplyScalar(d)).toArray(), look.toArray()); camAlive(cam, T0, .3); } };
} }));
// 39. "Aku tekan butang lif." — my finger on 38
S(st => ({ caption: 'Aku tekan butang lif.', setup() { const c = lift4({ noRina: true }), scene = c.scene, cam = K.camera(38); scene.doors(0);
  const l = new T.PointLight(0xfff2e0, 1.6, 1.4, 1.5); l.position.set(.35, 1.7, -.35); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t, h = c.h; hzLift(c, T0, { noBox: true, x: .12, z: -.45, yaw: .35 });
    c.page.visible = true; c.page.hl(4); holdObj(h, 'armL', LW(h, -.12, 1.0, .3), c.page); c.page.rotation.set(-1.1, h.rotation.y, 0);
    const btn = scene.btns[0].position.clone().add(V3(0, 0, -.03)), press = es(T0, 102.4, .45) * (1 - es(T0, 103.2, .5)); reach(h, 'armR', LW(h, .22, .9, .15).lerp(btn, press)); lookAt(h, btn, .8);
    scene.btns[0].material.emissiveIntensity = 1.4 * sm(T0, 102.8, .12);
    camTo(cam, [.0, 1.75, -1.2], [.6, 1.35, -.08]); camAlive(cam, T0, .25); } };
} }));
// 40. "Naik balik." — the floor display climbs: G… 12… 25… 38
S(st => ({ caption: 'Naik balik.', setup() { const c = lift4({ noRina: true }), scene = c.scene, cam = K.camera(46); scene.doors(0); scene.btns[0].material.emissiveIntensity = 1.4;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const fl = ['G', '3', '9', '16', '24', '31', '38'], i = Math.min(fl.length - 1, Math.floor(clamp((T0 - 104.2) / 1.05) * (fl.length - 1) + .001));
    scene.floor(fl[i], true); hzLift(c, T0, { noBox: true }); c.page.visible = true; c.page.hl(4); holdObj(c.h, 'armL', LW(c.h, -.12, 1.0, .3), c.page); c.page.rotation.set(-1.1, c.h.rotation.y, 0); restArms(c.h, T0);
    lookAt(c.h, V3(0, 2.3, .0), .7);
    camTo(cam, [-.6, 1.15, -.42], [0, 2.25, -.06]); camAlive(cam, T0, .25); } };
} }));

// ================= back in the board room =================
const HZ42 = [-1.05, -2.45];               // Haziq at the head of the table, by my father
const PAGE_T = V3(-.66, .905, -2.5);        // where the wasiat lies on the table
/** Firdaus in "my" chair, swung to the table, feet up on it (u 1) or down (u 0); Aina's hand on his shoulder (ah 0..1) */
function feetPose(c, T0, u, ah = 0) { const f = c.f, ch = c.ch, a = c.a; ch.top.rotation.x = 0;
  const ue = ease(clamp(u)); ch.top.rotation.z = 0;
  for (const s of ['legL', 'legR']) { const L = f.parts[s]; L.rotation.x = lerp(-1.45, -1.86, ue); L.rotation.z = (s === 'legL' ? 1 : -1) * .04 * ue; L.userData.bend = lerp(L.userData.bend ?? 1.45, .06, ue); }
  f.position.y = f.baseY + .02 * ue;
  if (!a.visible) return; f.updateMatrixWorld(true); const sh = f.parts.armR.getWorldPosition(V3(0, 0, 0)).add(V3(0, .04, 0));
  P.reset(a); at(a, -2.1, -1.72, 0); const ry = yawTo(a, sh.x, sh.z); at(a, -2.1 - .19 * Math.cos(ry), -1.72 + .19 * Math.sin(ry), ry); stand(a, T0, { arms: true }); restArms(a, T0);
  if (ah > 0) { a.updateMatrixWorld(true); reach(a, 'armR', LW(a, .2, .88, .08).lerp(sh, ease(ah))); } }
function feetRoom(o = {}) { const c = room4(Object.assign({ fSeat: true, feet: true, turn: 0 }, o)); c.page = wasiatPage(); c.scene.add(c.page); c.page.visible = false; return c; }
/** Haziq standing at HZ42 facing my father; the page in his left hand (if hp) */
function hz42(c, T0, o = {}) { const h = c.h; P.reset(h); at(h, ...HZ42, 0); h.rotation.y = o.face ? yawTo(h, o.face.x, o.face.z) : yawTo(h, 0, -3.15) + (o.yaw ?? 0); stand(h, T0, { arms: !!o.page, sway: .35 });
  if (o.page) { c.page.visible = true; holdObj(h, 'armL', LW(h, -.24, .92, .1), c.page); c.page.rotation.set(0, h.rotation.y + PI / 2, 0); c.page.rotateX(-PI / 2 + .1); } }
const tsHead = c => c.ts.parts.head.getWorldPosition(V3(0, 0, 0)).add(V3(0, .15, 0));
const fHead = c => c.f.parts.head.getWorldPosition(V3(0, 0, 0)).add(V3(0, .15, 0));
// 41. "Firdaus tengah letak kaki atas meja." — leaning back in my chair, shoes on the table, Aina's hand on his shoulder
S(st => ({ caption: 'Firdaus tengah letak kaki<br>atas meja.', setup() { const c = feetRoom({ aNear: true }), scene = c.scene, cam = K.camera(44);
  const l = new T.PointLight(0xfff0e2, 2.6, 3, 1.5); l.position.set(-.9, 1.9, -1.0); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose4(c, T0, { skip: ['h', 'a'], look: fHead(c), lookW: .35, lookT: 105.6 }); c.h.visible = false;
    feetPose(c, T0, 1, 1); laugh(c.f, T0, 0, .45 * win(T0, 106.4, 107.9, .3, .4)); smirk(c.f, .6, -1); lookAt(c.f, LW(c.a, 0, 1.6, 0), .5); lookAt(c.a, fHead(c), .6); smirk(c.a, .4, 1);
    c.ds.forEach((d, i) => { if (i < 3) smirk(d, .35, 1); });
    K.dolly(cam, k, [.3, 2.3, .05], [.12, 2.15, -.18], [-1.1, 1.02, -1.3]); camAlive(cam, T0, .4); } };
} }));
// 42. "'Turunkan kaki kau. Itu meja aku.'" — I'm back. From behind his shoes: me at the head of the table
S(st => ({ caption: '"Turunkan kaki kau.', setup() { const c = feetRoom({ aNear: true }), scene = c.scene, cam = K.camera(44); haziqFill(scene, HZ42[0], HZ42[1], 1.8);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Turunkan kaki kau.'], [110.3, '"Turunkan kaki kau. Itu meja aku."']]);
    pose4(c, T0, { skip: ['h', 'a'], look: hzHead(c.h), lookW: .65, lookT: 108.4, tsLook: hzHead(c.h), tsW: .5 }); feetPose(c, T0, 1, 1 - .2 * sm(T0, 109.2, .5));
    hz42(c, T0, { page: true, face: V3(-1.55, 0, -1.3) }); c.h.position.z += .12 * (1 - es(T0, 108.34, .6)); lookAt(c.h, fHead(c), .85); speak(c.h, T0, 108.6, 109.8); speak(c.h, T0, 110.35, 111.3); P.brows(c.h, -.3);
    lookAt(c.f, hzHead(c.h), .7); smirk(c.f, .5 * (1 - sm(T0, 110.6, .5)), -1); lookAt(c.a, hzHead(c.h), .6);
    frameCam(cam, k, [-1.05, 1.55, -2.45], [-1.4, 1.78, -1.0], 2.1, 1.85); camAlive(cam, T0, .5); } };
} }));
/** Haziq laying the page on the table in front of my father (u 0..1) */
function layPage(c, T0, u) { const h = c.h, pg = c.page; hz42(c, T0, { yaw: .1 }); pg.visible = true; h.updateMatrixWorld(true);
  const held = LW(h, -.15, 1.05, .32), land = PAGE_T.clone().add(V3(0, .004, 0)), ue = ease(clamp(u)), p = held.clone().lerp(land, ue); p.y += .08 * Math.sin(PI * ue) * (1 - ue);
  const hand = p.clone().add(V3(-.06, .02, .02)); reach(h, 'armL', u < 1.25 ? hand : LW(h, -.22, .86, .1)); if (u >= 1) reach(h, 'armL', hand.lerp(LW(h, -.22, .86, .1), ease(clamp((u - 1) / .6))));
  pg.position.copy(p); pg.rotation.set(-PI / 2 + (1 - ue) * 1.1, 0, 0); pg.rotation.order = 'YXZ'; pg.rotation.y = -.15; }
// 43. "Aku letak wasiat depan ayah." — the page slides onto the table under his nose
S(st => ({ caption: 'Aku letak wasiat depan ayah.', noSafe: true, setup() { const c = feetRoom({ aNear: true }), scene = c.scene, cam = K.camera(40); haziqFill(scene, HZ42[0], HZ42[1], 1.8);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose4(c, T0, { skip: ['h', 'a'], look: PAGE_T, lookW: .45, lookT: 112.5, tsLook: PAGE_T, tsW: .7 }); feetPose(c, T0, 1, .8); lookAt(c.f, PAGE_T, .5);
    page(c.page, 4); layPage(c, T0, (T0 - 112.2) / 1.1); lookAt(c.h, tsHead(c), .7); P.brows(c.h, -.2);
    frameCam(cam, k, [-.66, .98, -2.5], [-.3, 1.5, -1.9], 1.25, 1.05); camAlive(cam, T0, .3); } };
} }));
function page(p, n) { p.hl && p.hl(n); }
// 44. "'Ayah boleh pilih anak… tapi ayah tak boleh pilih pemilik.'" — low, me over the table, my father's eyes on the page
S(st => ({ caption: '"Ayah boleh pilih anak…', setup() { const c = feetRoom({ aNear: true }), scene = c.scene, cam = K.camera(60); haziqFill(scene, HZ42[0], HZ42[1], 1.8);
  const l = new T.PointLight(0xfff0e2, 2.8, 3, 1.5); l.position.set(-.5, 1.9, -1.9); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Ayah boleh pilih anak…'], [115.9, '"Ayah boleh pilih anak…<br>tapi ayah tak boleh pilih pemilik."']]);
    pose4(c, T0, { skip: ['h', 'a'], look: hzHead(c.h), lookW: .6, tsLook: PAGE_T, tsW: .75 }); feetPose(c, T0, 1, .8); page(c.page, 4); layPage(c, T0, 2);
    lookAt(c.h, tsHead(c), .8); speak(c.h, T0, 114.1, 115.4); speak(c.h, T0, 115.95, 117.5); P.brows(c.h, -.35); lookAt(c.f, hzHead(c.h), .6);
    camTo(cam, [lerp(-.28, -.36, k), 1.8, lerp(-3.48, -3.36, k)], hzHead(c.h).add(V3(0, -.14, 0)).toArray()); camAlive(cam, T0, .5); } };
} }));
// 45. "Muka Firdaus… pucat." — the colour drains out of him; his feet slide off the table
S(st => ({ caption: 'Muka Firdaus…', setup() { const c = feetRoom({ aNear: true }), scene = c.scene, cam = K.camera(40), pale = paleRig(c.f, 0xe6c2a0, 0xd8d8d0), sw = sweat(c.f);
  const l = new T.PointLight(0xe8f0ff, 2.8, 3, 1.5); l.position.set(-.8, 1.9, -1.0); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Muka Firdaus…'], [120.3, 'Muka Firdaus… pucat.']]);
    pose4(c, T0, { skip: ['h', 'a'], look: fHead(c), lookW: .6, lookT: 119.6 }); hz42(c, T0); page(c.page, 4); layPage(c, T0, 2); lookAt(c.h, fHead(c), .7);
    const p = smooth((T0 - 119.0) / 1.5); feetPose(c, T0, 1 - es(T0, 118.6, .85), .8); pale(p); sw(T0, 120.0); P.brows(c.f, -.6 * p); c.f.parts.eyes.forEach(e => e.scale.set(1.1, 1 + .2 * p, 1)); c.f.parts.mouth.scale.set(.8, 1 + 1.1 * p, 1);
    lookAt(c.f, PAGE_T.clone().lerp(hzHead(c.h), sm(T0, 119.6, .6)), .7); lookAt(c.a, fHead(c), .5);
    frameCam(cam, k, [-1.5, 1.2, -1.3], [-.4, 1.45, -1.0], 2.2, 1.85); camAlive(cam, T0, .6); } };
} }));
// 46. "Aina tarik tangan dia. Sekali lagi." — her hand leaves his shoulder; she steps away from him
S(st => ({ caption: 'Aina tarik tangan dia.', setup() { const c = feetRoom({ aNear: true }), scene = c.scene, cam = K.camera(42), pale = paleRig(c.f, 0xe6c2a0, 0xd8d8d0); pale(1);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Aina tarik tangan dia.'], [123.2, 'Aina tarik tangan dia. Sekali lagi.']]);
    pose4(c, T0, { skip: ['h', 'a'], look: LW(c.a, 0, 1.55, 0), lookW: .4, lookT: 122.0 }); hz42(c, T0); page(c.page, 4); layPage(c, T0, 2); feetPose(c, T0, 0, 1 - es(T0, 121.65, .7));
    const back = es(T0, 122.5, .9); c.a.position.x -= .22 * back; c.a.position.z -= .12 * back; if (back > 0 && back < 1) walkBy(c.a, back * .25, .25, Math.sin(PI * back));
    lookAt(c.a, fHead(c).lerp(hzHead(c.h), sm(T0, 123.0, .6)), .65); P.brows(c.a, .25); lookAt(c.f, LW(c.a, 0, 1.55, 0), .7); P.brows(c.f, -.5);
    frameCam(cam, k, [-1.72, 1.3, -1.6], [-.6, 1.55, -1.0], 2.1, 1.85); camAlive(cam, T0, .5); } };
} }));
// my father holding the page up to read it
function tsReads(c, T0) { c.page.visible = true; c.page.scale.setScalar(1); readFolder(c.page, c.ts, 1.12, .38); c.page.rotation.set(-.45, 0, 0); c.page.rotateY(PI); }
// 47. "Aku tunggu ayah mengamuk." — he reads it. His brows come down
S(st => ({ caption: 'Aku tunggu ayah mengamuk.', setup() { const c = feetRoom({ aNear: true }), scene = c.scene, cam = K.camera(38), pale = paleRig(c.f, 0xe6c2a0, 0xd8d8d0); pale(1); at(c.a, -2.05, -2.05, 0);
  const l = new T.PointLight(0xfff0e2, 2.6, 2.6, 1.5); l.position.set(.4, 1.9, -2.3); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose4(c, T0, { skip: ['h', 'a'], look: tsHead(c), lookW: .6 }); hz42(c, T0); feetPose(c, T0, 0, 0); c.a.visible = true; P.reset(c.a); at(c.a, -2.05, -2.05, yawTo(c.a, 0, -3.1)); stand(c.a, T0);
    page(c.page, 4); tsReads(c, T0); lookAt(c.ts, c.page.position, .8); P.brows(c.ts, -.45 * sm(T0, 125.0, .8)); lookAt(c.h, tsHead(c), .8); lookAt(c.f, tsHead(c), .6);
    frameCam(cam, k, [0, 1.36, -3.1], [-.75, 1.5, -1.6], 1.9, 1.6); camAlive(cam, T0, .4); } };
} }));
// 48. "Tapi dia senyum. Hmm…" — he lowers the page. And smiles
S(st => ({ caption: 'Tapi…', setup() { const c = feetRoom({ aNear: true }), scene = c.scene, cam = K.camera(44), pale = paleRig(c.f, 0xe6c2a0, 0xd8d8d0); pale(1);
  const l = new T.PointLight(0xfff0e2, 2.8, 2.4, 1.5); l.position.set(-.3, 1.85, -2.2); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Tapi…'], [128.6, 'Tapi dia senyum.'], [129.6, 'Tapi dia senyum. Hmm…']]);
    pose4(c, T0, { skip: ['h', 'a'] }); hz42(c, T0); feetPose(c, T0, 0, 0); c.a.visible = false; page(c.page, 4); tsReads(c, T0); const dn = es(T0, 127.6, .9); c.page.position.y -= .2 * dn; c.page.position.z -= .05 * dn;
    lookAt(c.ts, c.page.position.clone().lerp(hzHead(c.h), dn), .8); P.brows(c.ts, -.45 + .7 * sm(T0, 128.5, .6)); smirk(c.ts, .85 * sm(T0, 128.6, .6), 1);
    frameCam(cam, k, [0, 1.42, -3.1], [-.5, 1.48, -1.9], 1.6, 1.4); camAlive(cam, T0, .35); } };
} }));
// 49. "'Selamat hari jadi, Haziq. Akhirnya… kau buka juga sampul tu.'" — over my shoulder, my father speaking up to me
S(st => ({ caption: '"Selamat hari jadi, Haziq.', setup() { const c = feetRoom({ aNear: true }), scene = c.scene, cam = K.camera(42), pale = paleRig(c.f, 0xe6c2a0, 0xd8d8d0); pale(1);
  const l = new T.PointLight(0xfff0e2, 2.8, 2.4, 1.5); l.position.set(-.3, 1.85, -2.2); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Selamat hari jadi, Haziq.'], [133.1, '"Selamat hari jadi, Haziq.<br>Akhirnya…'], [134.4, '"Akhirnya… kau buka juga sampul tu."']]);
    pose4(c, T0, { skip: ['h', 'a'], look: tsHead(c), lookW: .55 }); hz42(c, T0); feetPose(c, T0, 0, 0); c.a.visible = false; page(c.page, 4); tsReads(c, T0); c.page.position.y -= .2; c.page.position.z -= .05;
    lookAt(c.ts, hzHead(c.h), .85); speak(c.ts, T0, 131.2, 132.5); speak(c.ts, T0, 133.1, 133.9); speak(c.ts, T0, 134.4, 136.0); smirk(c.ts, .45, 1); P.brows(c.ts, .2); lookAt(c.h, tsHead(c), .85);
    lookAt(c.f, tsHead(c), .6);
    frameCam(cam, k, [0, 1.4, -3.1], [-1.2, 1.85, -1.75], 2.4, 2.1); camAlive(cam, T0, .4); } };
} }));
// 50. "Ayah dah tahu… dari awal." — me. It lands
S(st => ({ caption: 'Ayah dah tahu…', setup() { const c = feetRoom({ aNear: true }), scene = c.scene, cam = K.camera(60), pale = paleRig(c.f, 0xe6c2a0, 0xd8d8d0); pale(1); haziqFill(scene, HZ42[0], HZ42[1], 1.8);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Ayah dah tahu…'], [138.7, 'Ayah dah tahu… dari awal.']]);
    pose4(c, T0, { skip: ['h', 'a'] }); hz42(c, T0); feetPose(c, T0, 0, 0); c.a.visible = false; page(c.page, 4); tsReads(c, T0); c.page.position.y -= .2; c.page.position.z -= .05; smirk(c.ts, .4, 1);
    lookAt(c.h, tsHead(c), .85); const s = sm(T0, 137.0, .5); c.h.parts.eyes.forEach(e => e.scale.set(1 + .1 * s, 1 + .22 * s, 1)); P.brows(c.h, .5 * s); c.h.parts.mouth.scale.set(.85, 1 + .5 * sm(T0, 138.8, .5), 1);
    camTo(cam, [lerp(-.26, -.38, k), 1.82, lerp(-3.5, -3.3, k)], hzHead(c.h).add(V3(0, -.12, 0)).toArray()); camAlive(cam, T0, .4); } };
} }));
// 51. "Jadi selama ni… dia uji aku?" — wide: the three of us; Rina at the door, not surprised at all
S(st => ({ caption: 'Jadi selama ni…', setup() { const c = feetRoom({ aNear: true }), scene = c.scene, cam = K.camera(46), pale = paleRig(c.f, 0xe6c2a0, 0xd8d8d0); pale(1);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Jadi selama ni…'], [141.8, 'Jadi selama ni… dia uji aku?']]);
    pose4(c, T0, { skip: ['h', 'a'], look: hzHead(c.h), lookW: .5, rLook: hzHead(c.h) }); hz42(c, T0); feetPose(c, T0, 0, 0); P.reset(c.a); at(c.a, -2.05, -2.05, yawTo(c.a, 0, -3.1)); stand(c.a, T0); lookAt(c.a, hzHead(c.h), .5);
    page(c.page, 4); tsReads(c, T0); c.page.position.y -= .2; c.page.position.z -= .05; smirk(c.ts, .4, 1); lookAt(c.ts, hzHead(c.h), .7);
    lookAt(c.h, tsHead(c).lerp(fHead(c), sm(T0, 141.6, .8)), .6); smirk(c.r, .3 * sm(T0, 141.0, .6), 1); lookAt(c.f, tsHead(c), .6); P.brows(c.f, -.5);
    K.dolly(cam, k, [-.15, 2.35, .6], [-.25, 2.2, .2], [-.6, 1.25, -2.4]); camAlive(cam, T0, .4); } };
} }));
// 52. "Atau dia sedang pasang perangkap… untuk Firdaus?" — my father's eyes slide to Firdaus. Push in. Black. BERSAMBUNG…
S(st => ({ caption: 'Atau dia sedang pasang perangkap…', setup() { const c = feetRoom({ aNear: true }), scene = c.scene, cam = K.camera(38), pale = paleRig(c.f, 0xe6c2a0, 0xd8d8d0); pale(1);
  const l = new T.PointLight(0xfff0e2, 2.6, 2.4, 1.5); l.position.set(-.3, 1.85, -2.2); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Atau dia sedang pasang perangkap…'], [146.8, 'Atau dia sedang pasang perangkap…<br>untuk Firdaus?'], [148.3, '']]);
    pose4(c, T0, { skip: ['h', 'a'] }); hz42(c, T0); feetPose(c, T0, 0, 0); c.a.visible = false; page(c.page, 4); tsReads(c, T0); c.page.position.y -= .2; c.page.position.z -= .05;
    const sl = sm(T0, 145.2, 1.0); lookAt(c.ts, hzHead(c.h).lerp(fHead(c), sl), .85); c.ts.parts.eyes.forEach(e => e.scale.y = 1 - .25 * sl); smirk(c.ts, .45 * (1 - .4 * sl), 1); P.brows(c.ts, -.2 * sl);
    frameCam(cam, k, [0, 1.42, -3.1], [-.55, 1.5, -1.6], 2.1, 1.05); camAlive(cam, T0, .3);
    const fb = smooth((T0 - 147.7) / .6); document.getElementById('c').style.filter = fb > 0 ? `brightness(${1 - fb})` : '';
    if (T0 > 148.3) setT(`<div style="position:absolute;top:44%;left:0;right:0;opacity:${smooth((T0 - 148.3) / .5)}"><div style="font-size:.62em;letter-spacing:.4em;color:#f6f0e2">BERSAMBUNG…</div></div>`, 1); } };
} }));
