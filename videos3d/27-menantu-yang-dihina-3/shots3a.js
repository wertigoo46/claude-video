// ================= Menantu Yang Dihina — Episod 3: the cold open (rain), the title, that night, the bank =================
// Cinematic rules for this episode: every camera move glides (smootherstep blended with linear, no stops mid-shot), shallow
// focus on the speaker, one subject per shot, cuts in the voice pauses. The grade is done in final.sh (teal shadows, warm skin).
const SOFA_TOP = .55, CHAIR_TOP = .50;
const RN = { D: [-.6, 1.05], M: [-.6, -.72], A: [0.0, 1.5], MD: [-.9, -3.85], IW: [2.0, -4.95], CAR: [-4.6, 2.1] };
const smoo = k => k * k * k * (k * (k * 6 - 15) + 10);
const glideE = k => lerp(k, smoo(k), .6);
/** a gliding camera: position p0 -> p1 and look l0 -> l1 over the shot, focus on f (default the look point) */
function glide(cam, k, p0, p1, l0, l1, f) { const e = glideE(clamp(k)); const Pp = V3(...p0).lerp(V3(...p1), e), L = V3(...l0).lerp(V3(...(l1 || l0)), e); cam6(cam, Pp, L, f ? (f.isVector3 ? f : V3(...f)) : L); }
function setScreen(ph, tex) { const s = ph.children[1]; if (s.material.map !== tex) { s.material.map = tex; s.material.needsUpdate = true; } }
const yawTo2 = (p, x, z) => Math.atan2(x - p[0], z - p[1]);
/** the rain set with the whole cast; everyone hidden until posed */
function rainCast(o = {}) { const scene = rainNight(o), c = { scene }; c.d = din(1); wetLook(c.d, .9); c.m = makMertua(1); c.a = arif(1); c.z = izzah(1); c.umb = umbrella(); c.bag = duffel();
  scene.add(c.d, c.m, c.a, c.z, c.umb, c.bag); scene.car.lightsOn(0); [c.m, c.a, c.z, c.umb].forEach(p => p.visible = false); c.bag.position.set(-.2, .12, 1.55); c.bag.rotation.y = .5; return c; }
/** me outside the gate, soaked: shoulders down, the rain on my face, a small shiver */
function poseDin(c, T0, o = {}) { const d = c.d, p = o.at || RN.D; P.reset(d); at(d, p[0], p[1], o.ry ?? PI); stand(d, T0, { sway: .25 }); P.brows(d, o.brow ?? -.45);
  d.parts.head.rotation.x += o.down ?? .08; d.parts.torso.rotation.x += .05; d.position.x += Math.sin(T0 * 23) * .0015; if (o.look) lookAt(d, o.look, o.lk ?? .8); }
/** Arif dry under his umbrella beside me */
function poseArif(c, T0, o = {}) { const a = c.a, p = o.at || RN.A; a.visible = c.umb.visible = true; P.reset(a); at(a, p[0], p[1], o.ry ?? yawTo2(p, RN.D[0], RN.D[1])); stand(a, T0, { sway: .3, arms: true }); if (o.walk != null) walkBy(a, o.walk, .3, 1); smirk(a, o.smirk ?? .7); P.brows(a, .25);
  const gp = LW(a, .12, 1.12, .22); holdObj(a, 'armL', gp, c.umb); c.umb.rotation.set(0, 0, -.12); c.umb.position.copy(gp); reach(a, 'armR', LW(a, -.18, .95, .12)); if (o.look) lookAt(a, o.look, .8); }
function rainUpd(c, T0, cam) { c.scene.rain.update(T0, { cam }); if (cam) { if (!c.fill) { c.fill = new T.PointLight(0xd8e0ff, 1.6, 3.5, 2); c.scene.add(c.fill); } c.fill.position.copy(cam.position).add(V3(0, .35, 0)); } }
/** close shots: never nearer than a head-and-shoulders in 9:16 */
function closeCam3(cam, p, k, o = {}) { const d0 = Math.max((o.d0 ?? 2) * 1.6, 3.0), d1 = Math.max((o.d1 ?? (o.d0 ?? 2) * .88) * 1.6, 2.65); closeCam(cam, p, k, Object.assign({}, o, { d0, d1: Math.min(d1, d0), drop: Math.max(o.drop ?? .14, .26), side: (o.side ?? .25) * 1.5 })); }
const titleHTML = (T0, t0) => `<div style="position:absolute;top:17%;left:0;right:0;opacity:${sm(T0, t0, .6)}"><div style="font-size:.6em;letter-spacing:.34em;color:#f6f0e2">MENANTU</div><div style="font-size:1.45em;letter-spacing:.03em;color:#ffd24a;margin-top:.08em">YANG DIHINA</div><div style="font-size:.5em;letter-spacing:.32em;color:#ff5a4a;margin-top:.5em;opacity:${sm(T0, t0 + 1.4, .4)}">EPISOD 3</div></div>`;

// 0. "Malam tu, hujan lebat." — the hook: a crane down out of the rain past the street lamp onto me outside Mak's gate, the bag at my feet
S(st => ({ caption: 'Malam tu… hujan lebat.', noSafe: true, cine: { fstop: 2.4, bokehBoost: 2.5, bloom: .9 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(36);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseDin(c, T0, { down: .18 }); c.m.visible = true; P.reset(c.m); at(c.m, RN.M[0], RN.M[1], 0); stand(c.m, T0, { arms: true }); reach(c.m, 'armL', LW(c.m, .14, 1.1, .22)); reach(c.m, 'armR', LW(c.m, -.14, 1.08, .23)); P.brows(c.m, .7);
    c.bag.position.set(9, -5, 9);
    glide(cam, k, [1.6, 4.6, 6.6], [.9, 1.9, 4.4], [-.4, 1.0, -.6], [-.6, 1.35, -.2], V3(-.6, 1.3, .9)); rainUpd(c, T0, cam); } };
} }));
// 1. "Mak campak beg baju aku, keluar pagar." — Mak at the gate swings my bag out; it arcs over the rain and lands in the puddle by my feet
S(st => ({ caption: 'Mak campak beg baju aku…', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .7 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(32), sp = splashSys(scene, 120);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Mak campak beg baju aku…'], [5.4, 'Mak campak beg baju aku…<br>keluar pagar.']]); poseDin(c, T0, { look: hd5(c.m) });
    const m = c.m; m.visible = true; P.reset(m); at(m, RN.M[0], RN.M[1], 0); stand(m, T0, { arms: true }); P.brows(m, .8); speak(m, T0, 99, 99);
    const sw = es(T0, 3.4, .9), rel = 4.35, A = LW(m, .05, 1.0 + .35 * sw, .3 - .25 * sw + .55 * es(T0, 4.1, .25)); m.parts.torso.rotation.x += -.15 * sw + .35 * es(T0, 4.1, .3);
    reach(m, 'armL', A.clone().add(V3(-.08, 0, 0))); reach(m, 'armR', A.clone().add(V3(.08, 0, 0)));
    if (T0 < rel) { c.bag.position.copy(A).add(V3(0, -.12, .05)); c.bag.rotation.set(0, 0, 0); } else { const u = clamp((T0 - rel) / .75), P0 = A.clone(), P1 = V3(-.3, .12, 1.5); c.bag.position.lerpVectors(P0, P1, u); c.bag.position.y = lerp(P0.y, P1.y, u) + 1.3 * Math.sin(PI * u); c.bag.rotation.set(u * 3.5, u * 1.2, u * 2); if (u >= 1) { c.bag.position.copy(P1); c.bag.rotation.set(0, .5, PI * .02); } }
    sp.update(T0, rel + .75, V3(-.3, .02, 1.55), 1);
    glide(cam, k, [1.9, 1.15, 3.6], [1.6, 1.25, 3.2], [-.6, 1.05, -.2], [-.5, .9, .6], V3(-.6, 1.3, -.6)); rainUpd(c, T0, cam); } };
} }));
// 2. "Hah! Rumah ini tak terima menantu penipu." — Mak under the porch light, finger out at me, the rain between us
S(st => ({ caption: 'Hah!', noSafe: true, cine: { fstop: 1.5, bokehBoost: 3, bloom: .6 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Hah!'], [8.3, 'Rumah ni tak terima…<br>menantu penipu!']]); poseDin(c, T0);
    const m = c.m; m.visible = true; P.reset(m); at(m, RN.M[0], RN.M[1], 0); stand(m, T0, { arms: true }); P.brows(m, .9); speak(m, T0, 7.4, 10.8); lookAt(m, hd5(c.d), .8);
    reach(m, 'armR', LW(m, -.12, 1.42, .55).add(V3(0, .02 * Math.sin(T0 * 7), 0))); reach(m, 'armL', LW(m, .2, .95, .1)); m.parts.head.rotation.z += .04 * Math.sin(T0 * 3);
    closeCam3(cam, m, k, { d0: 1.75, d1: 1.4, side: -.35, up: -.12, drop: .1 }); rainUpd(c, T0, cam); } };
} }));
// 3. "Keluar!" — me, close, soaked; the word hits and I flinch
S(st => ({ caption: 'Keluar!', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3, bloom: .5 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseDin(c, T0, { look: V3(RN.M[0], 1.55, RN.M[1]), down: -.02, brow: -.6 }); c.d.parts.head.rotation.x += .1 * es(T0, 11.0, .15) * (1 - es(T0, 11.5, .6));
    c.d.parts.eyes.forEach(e => e.scale.y *= 1 - .45 * es(T0, 11.0, .1) * (1 - es(T0, 11.35, .3)));
    closeCam3(cam, c.d, k, { d0: 1.25, d1: 1.05, side: .25, up: -.06 }); rainUpd(c, T0, cam); } };
} }));
// 4. "Dan sebelum aku keluar pagar tu… Arif bisik satu benda." — Arif comes up under his umbrella, dry, and leans to my ear
S(st => ({ caption: 'Dan sebelum aku keluar pagar tu…', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .6 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dan sebelum aku keluar pagar tu…'], [15.6, 'Arif bisik…<br>satu benda.']]); poseDin(c, T0, { down: .15 });
    const u = es(T0, 12.3, 2.6), ap = [lerp(.9, RN.A[0], u), lerp(-.3, RN.A[1], u)]; poseArif(c, T0, { at: ap, look: hd5(c.d), walk: u < .98 ? u * 2.2 : null });
    const lean = es(T0, 15.2, .8); c.a.parts.torso.rotation.x += .22 * lean; c.a.parts.head.rotation.z += -.15 * lean; c.a.rotation.y += .2 * lean; speak(c.a, T0, 16.2, 18.3);
    glide(cam, k, [-1.65, 1.5, -1.3], [-1.4, 1.52, -1.05], [-.35, 1.55, 1.15], [-.38, 1.58, 1.15], V3(-.45, 1.65, 1.05)); rainUpd(c, T0, cam); } };
} }));
// 5. "Lagi teruk dari dua juta." — my face: a slow push in, the eyes widen
S(st => ({ caption: 'Lagi teruk…<br>dari dua juta.', noSafe: true, cine: { fstop: 1.2, bokehBoost: 3.2, bloom: .5 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseDin(c, T0, { down: 0, brow: -.2 - .5 * es(T0, 19.4, 1.2) }); poseArif(c, T0, { look: hd5(c.d) }); c.a.parts.torso.rotation.x += .22; c.a.rotation.y += .2; speak(c.a, T0, 18.4, 20.4);
    c.d.parts.eyes.forEach(e => e.scale.y *= 1 + .25 * es(T0, 19.6, .8)); lookAt(c.d, hd5(c.a), .25 * es(T0, 20.5, .8));
    closeCam3(cam, c.d, k, { d0: 1.1, d1: .78, side: -.18, up: -.04, drop: .1 }); rainUpd(c, T0, cam); } };
} }));
// 6. TITLE — "Menantu Yang Dihina. Episod 3." — the whole street in the rain: the house, the lamp, me small at the gate
S(st => ({ caption: '', noSafe: true, cine: { fstop: 3.2, bokehBoost: 2, bloom: 1.0 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(40);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setCap(''); poseDin(c, T0, { down: .2 }); setT(titleHTML(T0, 22.7), 1); c.bag.position.set(-.3, .12, 1.5);
    glide(cam, k, [2.2, 2.0, 9.5], [1.4, 2.6, 8.2], [-.4, 1.6, -1.5], [-.5, 1.5, -1.4], V3(-.6, 1.2, 1.0)); rainUpd(c, T0, cam); } };
} }));
// ---------- that night (Ep2's last scene): my living room, the bank's call still in my hand ----------
// 7. "Haihh… Malam tu, telefon dari bank masih di tangan aku." — the sofa, the phone in my hand, the screen still lit
S(st => ({ caption: 'Haihh…', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .8 }, setup() { const scene = homeNight(), cam = K.camera(32), d = din(1), ph = phone5(bankCallTex('alert'), .35); scene.add(d, ph);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setT('', 0); capAt(T0, [[0, 'Haihh…'], [27.6, 'Malam tu…'], [29.3, 'Telefon dari bank…<br>masih di tangan aku.']]); seat6(d, -.3, .85, PI, SOFA_TOP); sitLife(d, T0); P.brows(d, -.5);
    d.parts.torso.rotation.x += .1 * (1 - es(T0, 26.0, 1.2)); d.parts.head.rotation.x += .18; d.updateMatrixWorld(true); holdObj(d, 'armR', LW(d, .12, .78, .34), ph); ph.rotation.set(-1.1, PI, 0); lookAt(d, ph.position, .9);
    glide(cam, k, [2.3, 1.55, -2.2], [1.7, 1.35, -1.6], [-.3, .9, .5], [-.3, .95, .55], V3(-.25, 1.0, .6)); } };
} }));
// 8. "Dua juta ringgit lesap… guna surat kuasa yang Izzah serahkan pada Arif." — over my shoulder: the screen, RM2,000,000, then I look up at our wedding photo
S(st => ({ caption: 'Dua juta ringgit… lesap.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3, bloom: .9 }, setup() { const scene = homeNight(), cam = K.camera(30), d = din(1), ph = phone5(bankCallTex('alert'), .4); scene.add(d, ph);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dua juta ringgit… lesap.'], [35.0, 'Guna surat kuasa…<br>yang Izzah serahkan pada Arif.']]); seat6(d, -.3, .85, PI, SOFA_TOP); sitLife(d, T0); P.brows(d, -.5);
    d.updateMatrixWorld(true); holdPhone(d, ph, .08, 1.06, .36); const H = ph.position.clone(), F = FACE(d), PHOTO = V3(-3.13, 1.7, -.6);
    const u = es(T0, 35.2, 1.6); if (u > 0) { lookAt(d, H.clone().lerp(PHOTO, u), .9); d.rotation.y += -.3 * u; }
    const cp = H.clone().lerp(F, lerp(.6, .45, glideE(k))).add(V3(.05, .04, 0)); cam6(cam, cp, H.clone().lerp(PHOTO, .6 * u), u > .5 ? PHOTO : H); } };
} }));
// 9. "Aku tak tidur langsung." — the wall clock at 3:12, then down to me still on the sofa in the lamp's last light
S(st => ({ caption: 'Aku tak tidur langsung.', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .7 }, setup() { const scene = homeNight(), cam = K.camera(34), d = din(1), clk = wallClock(3, 12); clk.position.set(-3.1, 2.3, .9); clk.rotation.y = PI / 2; scene.add(d, clk); scene.lamp.intensity = 6;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; seat6(d, -.3, .85, PI, SOFA_TOP); sitLife(d, T0); P.brows(d, -.55); d.parts.head.rotation.x += .25; reach(d, 'armR', LW(d, .1, .7, .3)); reach(d, 'armL', LW(d, -.1, .72, .3));
    glide(cam, k, [-1.85, 2.15, 1.35], [-2.35, 2.25, 1.05], [-3.1, 2.3, .9], [-3.1, 2.3, .9], V3(-3.1, 2.3, .9)); } };
} }));
// ---------- the bank ----------
function bankOfficer() { return xLady({ seed: 21, drape: 0x1a2a4a, top: 0x0f3a40, lip: 0xb0606a }); }
// 10. "Pagi esoknya, aku orang pertama tunggu depan bank." — the branch at 9:25, the shutter half up, me alone by the door in the low sun
S(st => ({ caption: 'Pagi esoknya…', noSafe: true, cine: { fstop: 2.6, bokehBoost: 2.5, bloom: .9 }, setup() { const scene = bankOut(), cam = K.camera(36), d = din(1); scene.add(d);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Pagi esoknya…'], [43.5, 'Aku orang pertama…<br>tunggu depan bank.']]); P.reset(d); at(d, .9, -1.2, .3); stand(d, T0, { arms: true }); P.brows(d, -.4);
    reach(d, 'armL', LW(d, .12, 1.0, .16)); reach(d, 'armR', LW(d, -.1, 1.0, .17)); lookAt(d, V3(-.2, 2.0, -2), .4 + .3 * Math.sin(T0 * .7));
    scene.shutter.position.y = 2.05 + .5 * es(T0, 45.0, 2.2);
    glide(cam, k, [-3.6, .7, 4.6], [-2.4, 1.3, 3.2], [.4, 1.6, -1.6], [.7, 1.5, -1.4], V3(.9, 1.4, -1.2)); } };
} }));
// 11. "Duit tu masuk akaun Arif Holdings, tuan." — the officer behind counter 3, polite, apologetic, her screen turned to me
S(st => ({ caption: 'Duit tu masuk akaun…<br>Arif Holdings, tuan.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3 }, setup() { const scene = bankIn(), cam = K.camera(34), o = bankOfficer(), d = din(1); scene.add(o, d);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(o); at(o, 0, -2.25, 0); stand(o, T0, { arms: true }); speak(o, T0, 47.2, 50.9); P.brows(o, -.15); reach(o, 'armR', V3(.25, 1.13, -1.75)); reach(o, 'armL', V3(-.2, 1.12, -1.8)); lookAt(o, V3(0, 1.62, -.9), .7);
    P.reset(d); at(d, .05, -.95, PI); stand(d, T0, { arms: true }); reach(d, 'armR', V3(.15, 1.12, -1.35)); reach(d, 'armL', V3(-.15, 1.12, -1.35));
    glide(cam, k, [-.55, 1.62, -.45], [-.45, 1.62, -.62], [0, 1.52, -2.25], [0, 1.55, -2.25], V3(0, 1.6, -2.25)); } };
} }));
// 12. "Surat kuasa tu sah. Maaf, kami tak boleh halang." — her monitor, turned: PINDAHAN KELUAR RM2,000,000 · ARIF HOLDINGS · SAH
S(st => ({ caption: 'Surat kuasa tu sah.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: .6 }, setup() { const scene = bankIn(), cam = K.camera(30), o = bankOfficer(); scene.add(o); scene.mon.rotation.y = PI - .12;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Surat kuasa tu sah.'], [52.4, 'Maaf…<br>kami tak boleh halang.']]); P.reset(o); at(o, 0, -2.25, 0); stand(o, T0, { arms: true }); speak(o, T0, 50.9, 54.9); reach(o, 'armR', V3(.25, 1.13, -1.75)); reach(o, 'armL', V3(-.2, 1.12, -1.8));
    scene.mon.updateMatrixWorld(true); const S0 = scene.mon.localToWorld(V3(-.12, .04, -.02)), S1 = scene.mon.localToWorld(V3(.1, -.06, -.02)), L = S0.clone().lerp(S1, glideE(k)), N = scene.mon.localToWorld(V3(0, 0, -1)).sub(scene.mon.getWorldPosition(V3())).normalize();
    cam6(cam, L.clone().addScaledVector(N, lerp(.85, .7, glideE(k))).add(V3(0, .02, 0)), L, L); } };
} }));
// 13. "Aku cakap satu ayat." — me at the counter, close, jaw set
S(st => ({ caption: 'Aku cakap satu ayat.', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3 }, setup() { const scene = bankIn(), cam = K.camera(34), o = bankOfficer(), d = din(1); scene.add(o, d);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(o); at(o, 0, -2.25, 0); stand(o, T0, { arms: true }); P.reset(d); at(d, .05, -.95, PI); stand(d, T0, { arms: true }); reach(d, 'armR', V3(.15, 1.12, -1.35)); reach(d, 'armL', V3(-.15, 1.12, -1.35)); P.brows(d, .45); lookAt(d, hd5(o), .8);
    glide(cam, k, [.9, 1.55, -2.45], [.8, 1.56, -2.3], FACE(d).toArray(), FACE(d).toArray(), FACE(d)); } };
} }));
// 14. "Batalkan surat kuasa tu. Sekarang." — low across the counter: I lean in, my palm flat on the granite
S(st => ({ caption: 'Batalkan surat kuasa tu.', noSafe: true, cine: { fstop: 1.5, bokehBoost: 3 }, setup() { const scene = bankIn(), cam = K.camera(30), o = bankOfficer(), d = din(1); scene.add(o, d);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Batalkan surat kuasa tu.'], [59.0, 'Sekarang.']]); P.reset(o); at(o, -.45, -2.3, .25); stand(o, T0, { arms: true }); lookAt(o, V3(0, 1.6, -.9), .7); P.brows(o, -.3);
    P.reset(d); at(d, .05, -.95, PI); stand(d, T0, { arms: true }); const ln = es(T0, 58.9, .35); d.parts.torso.rotation.x += .15 + .12 * ln; speak(d, T0, 57.0, 60.0); P.brows(d, .7); lookAt(d, hd5(o), .9);
    reach(d, 'armR', V3(.12, 1.11 + .04 * (1 - ln), -1.42 - .08 * ln)); reach(d, 'armL', V3(-.2, 1.12, -1.32));
    glide(cam, k, [.95, 1.36, -1.95], [.88, 1.38, -1.85], [.05, 1.5, -1.05], [.05, 1.55, -1.05], V3(.05, 1.65, -1.0)); } };
} }));
