// ================= Kononnya Driver Grab — Episod 5: "Perangkap" =================
// Same afternoon as the end of Episod 4 (the board room at golden hour), then my bedroom that night, then Rina's house.
// Every shot films through the cinematic lens pass (cine.js): depth of field + bokeh, bloom, anamorphic streaks, lens flare.
/** walk along a polyline at speed v (m/s) starting at t0: position + facing; returns arc length walked */
function walkPath(p, T0, t0, pts, v = .8, amp = .34) {
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(d); L += d; }
  const s = clamp((T0 - t0) * v, 0, L), rmp = smooth((T0 - t0) / .45) * (1 - smooth((s - (L - .3)) / .3));
  let r = s, i = 0; while (i < segs.length - 1 && r > segs[i]) { r -= segs[i]; i++; }
  const a = pts[i], b = pts[i + 1], u = segs[i] ? r / segs[i] : 0, x = lerp(a[0], b[0], u), z = lerp(a[1], b[1], u);
  const ahead = (q) => { let rr = Math.min(L, s + q), j = 0; while (j < segs.length - 1 && rr > segs[j]) { rr -= segs[j]; j++; } const A = pts[j], Bq = pts[j + 1], uu = segs[j] ? rr / segs[j] : 0; return [lerp(A[0], Bq[0], uu), lerp(A[1], Bq[1], uu)]; };
  const [ax, az] = ahead(.35), yaw = Math.atan2(ax - x, az - z);
  P.reset(p); at(p, x, z, isFinite(yaw) && s < L - .05 ? yaw : p.rotation.y);
  walkBy(p, s, amp, rmp); life(p, T0, { look: .01, breath: 0 }); blink(p, T0);
  return { s, L, done: s >= L - .001 };
}
/** hook line at the top of the frame */
const hook5 = (top, big, o, col = '#ff5a4a') => `<div style="position:absolute;top:8%;left:0;right:0;opacity:${o}"><div style="font-size:.5em;letter-spacing:.2em;color:#f6f0e2">${top}</div><div style="font-size:1.2em;letter-spacing:.03em;color:${col};margin-top:.08em">${big}</div></div>`;
const hd5 = p => p.parts.head.getWorldPosition(V3(0, 0, 0)).add(V3(0, .15, 0));
/** the board-room pair at the window: me and my father, standing */
function pose5(c, T0, o = {}) {
  const h = c.h, ts = c.ts;
  if (!(o.skip || []).includes('h')) { P.reset(h); at(h, ...HZW, h.rotation.y); h.rotation.y = yawTo(h, ...(o.hFace || TSW)); stand(h, T0, { arms: !!o.hArms }); if (o.hLook) lookAt(h, o.hLook, o.hLw ?? .8); }
  if (!(o.skip || []).includes('ts')) { P.reset(ts); at(ts, ...(o.tsAt || TSW), ts.rotation.y); ts.rotation.y = yawTo(ts, ...(o.tsFace || HZW)); stand(ts, T0, { arms: !!o.tsArms, sway: .5 }); if (o.tsLook) lookAt(ts, o.tsLook, o.tsLw ?? .7); }
}
/** hands clasped behind the back */
function handsBehind(p) { reach(p, 'armL', LW(p, -.08, .98, -.24)); reach(p, 'armR', LW(p, .08, .98, -.24)); }
/** my father's hand on my shoulder (k 0..1) */
function shoulderHand(c, T0, k) { const ts = c.ts, h = c.h; h.updateMatrixWorld(true); const sh = LW(h, -.37, 1.41, -.05), rest = LW(ts, .3, .9, .1), e = ease(clamp(k));
  reach(ts, 'armR', rest.lerp(sh, e).add(V3(0, .12 * Math.sin(PI * e), 0))); }
/** a seated breath: chest rises, shoulders follow (amount a) */
function breathe(p, T0, a = 1, rate = 1.6) { const s = Math.sin(T0 * rate * PI) * .5 + .5; p.parts.torso.scale.set(1 + .012 * s * a, 1 + .01 * s * a, 1 + .025 * s * a); p.parts.head.rotation.x += .03 * s * a; }

// ---------- my room at night: shared layout ----------
const HZBED = [1.05, -.12];
function myRoom(o = {}) { const scene = nightRoom({ who: 'haziq', lamp: o.lamp }); const c = { scene };
  c.h = haziq(); scene.add(c.h); bedSit(c.h, ...HZBED);
  c.page = wasiatPage(); c.page.rotation.order = 'YXZ'; scene.add(c.page); c.env = oldEnvelope(); c.env.rotation.order = 'YXZ'; scene.add(c.env);
  c.page.position.set(.66, .612, -.5); c.page.rotation.set(-PI / 2, .35, 0); c.env.position.set(.7, .608, -.95); c.env.rotation.set(-PI / 2, -.2, 0);
  if (o.tex) { c.ph = phone5(o.tex, o.phLight ?? .35); c.ph.rotation.order = 'YXZ'; scene.add(c.ph); }
  return c; }
/** me on the bed edge; o.phone: the phone in my right hand at local spot; o.look: where I look */
function poseMe(c, T0, o = {}) { const h = c.h; bedSit(h, ...HZBED); life(h, T0, { look: .008 }); blink(h, T0, o.blink || 3.6); breathe(h, T0, o.br ?? .6);
  if (o.phone && c.ph) holdPhone(h, c.ph, ...(o.phone === true ? [.2, 1.06, .47] : o.phone)); else reach(h, 'armR', LW(h, .18, .99, .34));
  if (!o.skipL) reach(h, 'armL', o.lHand || LW(h, -.18, .99, .32));
  lookAt(h, o.look || (c.ph ? c.ph.position : LW(h, 0, 1.0, 1)), o.lw ?? .85); }
/** a red ring drawn around the date on the will (a thin plane laid just over the page) */
function dateRing(page) { const t = canvasTex(512, 128, (g, w, h) => { g.strokeStyle = '#e02a2a'; g.lineWidth = 9; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 12, h / 2 - 12, 0, 0, 2 * PI); g.stroke(); });
  const m = new T.Mesh(new T.PlaneGeometry(.125, .03), new T.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false })); m.position.set(-.027, -.114, .0025); page.add(m); return m; }

// 0. COLD OPEN — "Mak aku tandatangan wasiat ni…" — the will on my bed, lamp-lit; the lens drifts over my mother's signature and the date
S(st => ({ caption: 'Mak aku tandatangan wasiat ni…', cine: { fstop: 1.6, flareGain: .6 }, setup() { const c = myRoom(), scene = c.scene, cam = K.camera(30);
  c.page.position.set(1.45, .612, -.45); c.page.rotation.set(-PI / 2, .2, 0); const ring = dateRing(c.page);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setT(hook5('MAK AKU TANDATANGAN', 'WASIAT NI…', 1, '#ffd24a'), 1);
    poseMe(c, T0, { look: c.page.position }); c.page.updateMatrixWorld(true);
    const a = c.page.localToWorld(V3(.02, -.1, 0)), b = c.page.localToWorld(V3(.0, -.06, 0)), L = a.clone().lerp(b, ease(k));
    frameCam(cam, k, L.toArray(), [L.x - .25, L.y + .5, L.z + .42], .46, .38); camAlive(cam, T0, .25); } };
} }));
// 1. "…sehari selepas dia meninggal." — beside the will, my phone: her death certificate. The focus racks from the will's date to the phone's
S(st => ({ caption: 'sehari selepas dia meninggal.', cine: { fstop: 1.8, focus: null }, setup() { const tex = phoneUI('cert', { hl: T0 => sm(T0, 3.4, .7), zoom: () => [1.12, 0, 60] }); const c = myRoom(), scene = c.scene, cam = K.camera(32);
  c.page.position.set(1.45, .612, -.45); c.page.rotation.set(-PI / 2, .2, 0); const pf = phoneFlat(tex); pf.position.set(1.62, .605, -.2); pf.rotation.y = -.25; scene.add(pf);
  const ring = dateRing(c.page); const pl = new T.PointLight(0xbfd4ff, .5, .8, 1.6); pl.position.set(1.62, .7, -.2); scene.add(pl);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); setT(hook5('SEHARI SELEPAS…', 'DIA MENINGGAL.', 1), 1);
    poseMe(c, T0, { look: pf.position }); ring.material.opacity = .9 * sm(T0, 2.5, .5);
    c.page.updateMatrixWorld(true); const pd = c.page.localToWorld(V3(-.012, -.118, 0)), u = sm(T0, 3.05, .6);
    cam.userData.focusPt = pd.clone().lerp(pf.position, u);
    const L = pd.clone().lerp(pf.position, .5); frameCam(cam, k, L.toArray(), [L.x - .05, L.y + .62, L.z + .38], .62, .55); camAlive(cam, T0, .2); } };
} }));
// 2. TITLE — "Kononnya Driver Grab. Episod 5." — me at my bedroom window at night, the whole city out of focus behind the glass
S(st => ({ caption: 'Kononnya Driver Grab.', cine: { fstop: 1.2, bokehBoost: 3 }, setup() { const c = myRoom(), scene = c.scene, cam = K.camera(40); const rl = new T.PointLight(0xffc890, 1.4, 3, 1.6); rl.position.set(.6, 1.8, -1.2); scene.add(rl);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Kononnya Driver Grab.'], [7.6, 'Kononnya Driver Grab.<br>Episod 5.']]);
    const o = sm(T0, 6.0, .5);
    setT(`<div style="position:absolute;top:24%;left:0;right:0;opacity:${o}"><div style="font-size:.62em;letter-spacing:.32em;color:#f6f0e2">KONONNYA</div><div style="font-size:1.55em;letter-spacing:.03em;color:#ffd24a;margin-top:.1em">DRIVER GRAB</div><div style="font-size:.5em;letter-spacing:.3em;color:#ff5a4a;margin-top:.5em;opacity:${sm(T0, 7.7, .4)}">EPISOD 5</div></div>`, 1);
    const h = c.h; P.reset(h); at(h, -.5, -1.95, PI); stand(h, T0, { arms: true }); reach(h, 'armL', LW(h, -.1, .98, -.22)); reach(h, 'armR', LW(h, .1, .98, -.22)); lookAt(h, V3(-.9, 1.5, -12), .6);
    K.dolly(cam, k, [1.0, 1.55, 1.3], [.7, 1.55, .85], [-.5, 1.45, -2.4]); camAlive(cam, T0, .3); } };
} }));
// 3. "Lepas Firdaus keluar…" — the board room that afternoon: beyond the glass, Firdaus walks off with Aina; the door swings shut
S(st => ({ caption: 'Lepas Firdaus keluar…', noSafe: true, cine: { fstop: 1.0, flareGain: .5 }, setup() { const c = room5({ leaving: true }), scene = c.scene, cam = K.camera(36);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose5(c, T0, { hFace: [3.4, 4.2], tsFace: [3.4, 4.2] });
    scene.door.open(.9 * (1 - es(T0, 10.05, .8)));
    walkPath(c.f, T0, 8.55, [[3.42, 3.85], [3.35, 4.8], [2.6, 5.5], [.6, 5.8]], .95); walkPath(c.a, T0, 8.7, [[3.5, 3.3], [3.4, 4.6], [2.9, 5.35], [1.0, 5.6]], .95); lookAt(c.a, hd5(c.f), .4);
    cam.userData.focusPt = hd5(c.f);
    camTo(cam, [2.0, 1.62, 2.35], [lerp(3.3, 3.0, k), 1.45, 4.7]); camAlive(cam, T0, .4); } };
} }));
// 4. "Ayah kunci pintu." — close on my father's hand turning the thumb-lock on the glass door
S(st => ({ caption: 'Ayah kunci pintu.', cine: { fstop: 1.4 }, setup() { const c = room5(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.door.open(0); pose5(c, T0, { tsAt: [3.02, 3.66], tsFace: [3.02, 5], tsArms: true, skip: ['h'] }); c.h.visible = false;
    const ts = c.ts, lp = LW(scene.door, -.8, 1.32, -.13); reach(ts, 'armR', lp.clone().add(V3(.035, -.02, -.02))); reach(ts, 'armL', LW(ts, -.3, .9, .08)); lookAt(ts, lp, .7);
    scene.lockTurn(es(T0, 11.45, .45));
    cam.userData.focusPt = lp; frameCam(cam, k, lp.clone().add(V3(-.05, .12, 0)).toArray(), [lp.x + .75, lp.y - .1, lp.z + 1], .95, .85); camAlive(cam, T0, .25); } };
} }));
// 5. "Dia bisik satu ayat." — he comes back across the room to me at the window and leans in close
S(st => ({ caption: 'Dia bisik satu ayat.', cine: { fstop: 1.0, flare: SUN5, flareGain: .9 }, setup() { const c = room5(), scene = c.scene, cam = K.camera(36);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const ts = c.ts;
    pose5(c, T0, { hLook: hd5(ts), hLw: .7, skip: ['ts'] });
    const w = walkPath(ts, T0, 12.4, [[.9, -4.35], [-.2, -4.1], [TSW[0], TSW[1]]], .85, .3);
    if (w.done) { const y0 = ts.rotation.y; P.reset(ts); at(ts, ...TSW, y0); ts.rotation.y = lerp(y0, yawTo(ts, ...HZW), es(T0, 13.6, .5)); stand(ts, T0, { sway: .4 }); }
    const lean = es(T0, 13.7, .7); ts.rotation.x = .1 * lean; lookAt(ts, hd5(c.h), .7 * lean);
    camTo(cam, [lerp(-3.0, -2.85, k), 1.56, lerp(-2.3, -2.45, k)], [-1.2, 1.6, -3.8]); camAlive(cam, T0, .4); } };
} }));
// 6. "'Firdaus dah curi empat puluh juta… dari syarikat ni.'" — close: his mouth at my ear, my eyes go wide
S(st => ({ caption: '"Firdaus dah curi<br>empat puluh juta…', cine: { fstop: 1.1, flare: SUN5, flareGain: .8 }, setup() { const c = room5(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Firdaus dah curi<br>empat puluh juta…'], [16.6, '"Firdaus dah curi empat puluh juta…<br>dari syarikat ni."']]);
    const ts = c.ts, h = c.h; pose5(c, T0, { tsAt: [-1.0, -3.68] }); ts.rotation.x = .1; lookAt(ts, LW(h, .12, 1.66, 0), .8); speak(ts, T0, 14.97, 17.91); P.brows(ts, -.2);
    lookAt(h, V3(1, 1.6, -1), .5); const s = sm(T0, 15.6, .5); h.parts.eyes.forEach(e => e.scale.set(1 + .08 * s, 1 + .16 * s, 1)); P.brows(h, -.35 * s);
    const L = hd5(h).lerp(hd5(ts), .5); cam.userData.focusPt = hd5(h); camTo(cam, [L.x + .05, L.y + .02, lerp(-1.55, -1.75, k)], L.toArray()); camAlive(cam, T0, .35); } };
} }));
// 7. "'Ayah biar dia rasa menang… sampai dia sign sendiri.'" — he turns to the glass, hands behind his back: two silhouettes against the low sun
S(st => ({ caption: '"Ayah biar dia rasa menang…', cine: { fstop: .8, flare: SUN5, flareGain: 1.2, streak: .4 }, setup() { const c = room5(), scene = c.scene, cam = K.camera(46);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Ayah biar dia rasa menang…'], [20.2, '"Ayah biar dia rasa menang…<br>sampai dia sign sendiri."']]);
    const ts = c.ts; pose5(c, T0, { tsAt: [-.78, -3.62], tsFace: [-.2, -6], hFace: [-1.0, -6], tsArms: true, hLook: hd5(ts), hLw: .5 }); handsBehind(ts); lookAt(ts, V3(2, 2.2, -12), .5); speak(ts, T0, 18.51, 21.47);
    ts.rotation.y = lerp(yawTo(ts, ...HZW), yawTo(ts, -.2, -6), es(T0, 18.3, .9)); handsBehind(ts);
    K.dolly(cam, k, [-2.35, 1.35, -1.75], [-2.2, 1.38, -2.0], [-1.2, 1.7, -3.7]); camAlive(cam, T0, .35); } };
} }));
// 8. "Jadi semua ni…" — me, golden light across my face, putting it together
S(st => ({ caption: 'Jadi semua ni…', cine: { fstop: 1.0, flare: SUN5, flareGain: .7 }, setup() { const c = room5(), scene = c.scene, cam = K.camera(42);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose5(c, T0, { tsAt: [-.78, -3.62], hFace: [-.6, -6], tsFace: [-.2, -6], tsArms: true }); handsBehind(c.ts);
    const h = c.h; lookAt(h, V3(-1.6 + .4 * Math.sin(T0 * .8), 1.55, -6), .6); P.brows(h, -.2);
    const L = hd5(h); frameCam(cam, k, L.toArray(), [L.x + .45, L.y, L.z - 1.0], 1.15, 1.02); camAlive(cam, T0, .4); } };
} }));
// 9. "perangkap." — through the glass: Firdaus in the corridor, laughing with two staff, not knowing
S(st => ({ caption: 'perangkap.', cine: { fstop: 1.3 }, setup() { const c = room5({ leaving: true, staff: true }), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setT(hook5('', 'PERANGKAP.', 1), 1); scene.door.open(0); pose5(c, T0, {}); c.a.visible = false;
    const f = c.f; P.reset(f); at(f, 1.55, 5.75, PI - .3); stand(f, T0, { arms: true }); reach(f, 'armL', LW(f, -.3, .9, .1)); reach(f, 'armR', LW(f, .28, 1.06, .22)); laugh(f, T0, 0, .55); P.brows(f, .3);
    c.st.forEach((s, i) => { P.reset(s); at(s, s.position.x, s.position.z, s.rotation.y); stand(s, T0); laugh(s, T0, i * 1.7, .35); });
    cam.userData.focusPt = hd5(f); camTo(cam, [2.6, 1.6, 2.4], [lerp(1.6, 1.5, k), 1.6, 5.75]); camAlive(cam, T0, .3); } };
} }));
// 10. "Dan aku… umpannya." — me, very close; my eyes drop
S(st => ({ caption: 'Dan aku… umpannya.', cine: { fstop: 1.0, flare: SUN5, flareGain: .6 }, setup() { const c = room5(), scene = c.scene, cam = K.camera(42);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose5(c, T0, { tsAt: [-.78, -3.62], hFace: [-.6, -6], tsFace: [-.2, -6], tsArms: true }); handsBehind(c.ts);
    const h = c.h, d = es(T0, 25.4, .8); lookAt(h, V3(-1.2, 1.6 - 1.2 * d, -6), .6); P.brows(h, -.25 - .2 * d); h.parts.eyes.forEach(e => e.scale.y = 1 - .25 * d);
    const L = hd5(h).add(V3(0, -.03, 0)); frameCam(cam, k, L.toArray(), [L.x + .25, L.y + .02, L.z - 1.0], 1.0, .82); camAlive(cam, T0, .3); } };
} }));
// 11. "'Esok mesyuarat agung. Sampai masa tu… kau kena nampak kalah.'" — his hand on my shoulder; over my shoulder onto him
S(st => ({ caption: '"Esok mesyuarat agung.', cine: { fstop: 1.0, flare: SUN5, flareGain: .9 }, setup() { const c = room5(), scene = c.scene, cam = K.camera(36);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Esok mesyuarat agung.'], [29.1, '"Esok mesyuarat agung.<br>Sampai masa tu… kau kena nampak kalah."']]);
    const ts = c.ts, h = c.h; pose5(c, T0, { tsArms: true, hLook: hd5(ts), hLw: .8 }); lookAt(ts, hd5(h), .8); speak(ts, T0, 27.55, 31.87); P.brows(ts, -.15);
    shoulderHand(c, T0, es(T0, 27.3, .9)); reach(ts, 'armL', LW(ts, -.3, .9, .08));
    const L = hd5(ts).add(V3(0, -.05, 0)); frameCam(cam, k, L.toArray(), [h.position.x - .55, 1.72, h.position.z + .9], 1.75, 1.55); camAlive(cam, T0, .4); } };
} }));
// 12. "Heh… kalah? Itu aku pandai." — a small smile; I've had practice
S(st => ({ caption: 'Heh… kalah? Itu aku pandai.', cine: { fstop: 1.0, flare: SUN5, flareGain: .7 }, setup() { const c = room5(), scene = c.scene, cam = K.camera(42);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const ts = c.ts, h = c.h; pose5(c, T0, { tsArms: true, hLook: hd5(ts), hLw: .8 }); shoulderHand(c, T0, 1); reach(ts, 'armL', LW(ts, -.3, .9, .08)); lookAt(ts, hd5(h), .7);
    smirk(h, .7 * sm(T0, 32.6, .4), 1); speak(h, T0, 33.6, 34.83); P.brows(h, .1);
    const L = hd5(h); camTo(cam, [lerp(-.7, -.8, k), 1.66, lerp(-2.85, -3.0, k)], L.toArray()); camAlive(cam, T0, .35); } };
} }));

// ================= night: my room =================
const NOTIFS = [{ t: 37.0, from: 'Hafiz', text: 'Bro… kau viral 😳', col: '#3aa0e8', ch: 'H' }, { t: 37.9, from: 'Ain (Pejabat)', text: 'Haziq, ni kau ke?', col: '#e8b04a', ch: 'A' }, { t: 38.6, from: 'kakitularMY', text: 'Anak Tan Sri menyamar jadi driver…', col: '#ff4a5a', ch: 'K' }];
const VIEWS = T0 => Math.min(1e6, 312000 + 688000 * ease(clamp((T0 - 41.6) / 2.4)));
/** the camera sits over my right shoulder looking down into the phone */
function otsPhone(cam, c, k, d0 = .34, d1 = .26, side = 1) { const h = c.h; h.updateMatrixWorld(true); const sp = c.ph.position.clone(), eye = c.ph.localToWorld(V3(.012 * side, .02, 1));
  frameCam(cam, k, sp.toArray(), eye.toArray(), Math.min(.3, d0), Math.min(.3, d1)); cam.userData.focusPt = sp; }
// 13. "Tapi malam tu…" — my room at night: me on the edge of the bed, the city behind the glass, the lamp on
S(st => ({ caption: 'Tapi malam tu…', cine: { fstop: 1.1, flare: () => SC13.lamp, flareGain: .5 }, setup() { const c = myRoom(), scene = c.scene, cam = K.camera(40); window.SC13 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseMe(c, T0, { look: V3(-.6, 1.2, -6), lw: .5, br: 1 }); reach(c.h, 'armL', LW(c.h, -.19, .99, .32)); reach(c.h, 'armR', LW(c.h, .19, .99, .32));
    cam.userData.focusPt = hd5(c.h); K.dolly(cam, k, [-1.6, 1.25, 1.9], [-1.35, 1.22, 1.55], [.9, .95, -.3]); camAlive(cam, T0, .3); } };
} }));
// 14. "Telefon… bergetar." — the phone face-up on the duvet buzzes; the notifications stack up
S(st => ({ caption: 'Telefon… bergetar.', cine: { fstop: 1.6 }, setup() { const tex = phoneUI('lock', { time: '11:48', date: 'Khamis, 25 Disember', notifs: NOTIFS }); const c = myRoom(), scene = c.scene, cam = K.camera(36);
  const pf = phoneFlat(tex); pf.position.set(.72, .605, -.42); pf.rotation.y = .3; scene.add(pf); const pl = new T.PointLight(0xbfd4ff, .6, .9, 1.6); pl.position.set(.72, .72, -.42); scene.add(pl);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); poseMe(c, T0, { look: pf.position, lw: .4 }); c.h.visible = false;
    const bz = NOTIFS.some(n => T0 > n.t && T0 < n.t + .45) ? 1 : 0; pf.position.x = .72 + bz * .0025 * Math.sin(T0 * 190); pf.rotation.y = .3 + bz * .012 * Math.sin(T0 * 170); pl.intensity = .25 + .5 * sm(T0, 37.0, .25);
    cam.userData.focusPt = pf.position; frameCam(cam, k, [.72, .61, -.42], [.55, 1.2, .0], .5, .42); camAlive(cam, T0, .2); } };
} }));
// 15. "Video aku kena halau tadi…" — I pick it up; over my shoulder the clip plays: me carrying my box out of the lift
S(st => ({ caption: 'Video aku kena halau tadi…', cine: { fstop: 1.3 }, setup() { const tex = phoneUI('feed', { views: VIEWS, time: '11:49' }); const c = myRoom({ tex }), scene = c.scene, cam = K.camera(38);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); const u = 1, h = c.h;
    poseMe(c, T0, { phone: [.08 + .55 * (1 - u), 1.16 - .5 * (1 - u), .34 - .1 * (1 - u)], br: .5 }); if (u < .99) c.ph.lookAt(LW(h, .1, 2.6, .3).lerp(LW(h, 0, 1.62, .1), u)); P.brows(h, -.15);
    otsPhone(cam, c, k, .3, .25); camAlive(cam, T0, .15); } };
} }));
// 16. "…dah tular. Sejuta tontonan." — the counter runs up to 1,0J
S(st => ({ caption: 'dah tular. Sejuta tontonan.', cine: { fstop: 1.4 }, setup() { const tex = phoneUI('feed', { views: VIEWS, time: '11:49', pulse: 44.0 }); const c = myRoom({ tex }), scene = c.scene, cam = K.camera(36);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); poseMe(c, T0, { phone: true, br: .7 }); setT(hook5('', 'SEJUTA TONTONAN.', sm(T0, 43.2, .3)), 1);
    otsPhone(cam, c, k, .3, .21); camAlive(cam, T0, .15); } };
} }));
// 17. "'Anak Tan Sri menyamar… nak rampas syarikat ayah.'" — my face, lit cold by the screen
S(st => ({ caption: '"Anak Tan Sri menyamar…<br>nak rampas syarikat ayah."', cine: { fstop: 1.0, bokehBoost: 3 }, setup() { const tex = phoneUI('feed', { views: VIEWS, time: '11:50' }); const c = myRoom({ tex, phLight: .6 }), scene = c.scene, cam = K.camera(40);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); poseMe(c, T0, { phone: true, br: .8 }); const h = c.h; P.brows(h, -.3 * sm(T0, 45.5, .6)); h.parts.mouth.scale.y *= 1 + .5 * sm(T0, 46.5, .6);
    const L = hd5(h).add(V3(0, -.08, 0)); cam.userData.focusPt = L; frameCam(cam, k, L.toArray(), [L.x - .5, L.y - .1, L.z + 1], 1.15, 1.0); camAlive(cam, T0, .25); } };
} }));
// 18-21: the comments: "Bawah video tu… ada satu komen. Dari Firdaus. Satu gambar."
const CMT = { time: '11:52', scroll: T0 => 130 * ease(clamp((T0 - 49.3) / 1.1)) + 20 * ease(clamp((T0 - 52.3) / .9)), hl: T0 => sm(T0, 51.0, .4), img: T0 => sm(T0, 54.0, .45) };
S(st => ({ caption: 'Bawah video tu…', cine: { fstop: 1.5 }, setup() { const tex = phoneUI('comments', CMT); const c = myRoom({ tex }), scene = c.scene, cam = K.camera(36);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); poseMe(c, T0, { phone: true });
    otsPhone(cam, c, k, .32, .27); camAlive(cam, T0, .15); } };
} }));
S(st => ({ caption: 'Ada satu komen.', cine: { fstop: 1.5 }, setup() { const tex = phoneUI('comments', CMT); const c = myRoom({ tex }), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); poseMe(c, T0, { phone: true });
    otsPhone(cam, c, k, .24, .19); camAlive(cam, T0, .12); } };
} }));
S(st => ({ caption: 'Dari Firdaus.', cine: { fstop: 1.0, bokehBoost: 3 }, setup() { const tex = phoneUI('comments', CMT); const c = myRoom({ tex, phLight: .6 }), scene = c.scene, cam = K.camera(40);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); poseMe(c, T0, { phone: true }); const h = c.h; P.brows(h, -.45); smirk(h, 0, 1);
    const L = hd5(h).add(V3(0, -.06, 0)); cam.userData.focusPt = L; frameCam(cam, k, L.toArray(), [L.x + .25, L.y - .15, L.z + 1], 1.0, .88); camAlive(cam, T0, .2); } };
} }));
S(st => ({ caption: 'Satu gambar.', cine: { fstop: 1.5 }, setup() { const tex = phoneUI('comments', CMT); const c = myRoom({ tex }), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); poseMe(c, T0, { phone: true });
    otsPhone(cam, c, k, .22, .17); camAlive(cam, T0, .12); } };
} }));
// 22-23. "Sijil kematian mak aku. Dua puluh empat Disember…" — I open it: her death certificate fills the phone; the date
S(st => ({ caption: 'Sijil kematian… mak aku.', cine: { fstop: 1.5 }, setup() { const tex = phoneUI('cert', { time: '11:53', zoom: T0 => [1 + .06 * ease(clamp((T0 - 55.4) / 2.2)), 0, 0] }); const c = myRoom({ tex }), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); poseMe(c, T0, { phone: true });
    otsPhone(cam, c, k, .26, .2); camAlive(cam, T0, .12); } };
} }));
S(st => ({ caption: 'Dua puluh empat Disember…', cine: { fstop: 1.5 }, setup() { const tex = phoneUI('cert', { time: '11:53', zoom: T0 => { const u = ease(clamp((T0 - 57.7) / 1.0)); return [1.06 + .9 * u, 60 * u, 120 * u]; }, hl: T0 => sm(T0, 58.2, .6) }); const c = myRoom({ tex }), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); poseMe(c, T0, { phone: true }); setT(hook5('', '24 DISEMBER 2016', sm(T0, 58.2, .3), '#ffd24a'), 1);
    otsPhone(cam, c, k, .19, .16); camAlive(cam, T0, .1); } };
} }));
// 24. "…dua ribu enam belas." — my face: the date sinks in
S(st => ({ caption: '…dua ribu enam belas.', cine: { fstop: 1.0, bokehBoost: 3 }, setup() { const tex = phoneUI('cert', { time: '11:53', zoom: () => [1.96, 60, 120], hl: () => 1 }); const c = myRoom({ tex, phLight: .6 }), scene = c.scene, cam = K.camera(40);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); poseMe(c, T0, { phone: true, br: 1.2 }); const h = c.h, s = sm(T0, 60.0, .6); h.parts.eyes.forEach(e => e.scale.set(1 + .06 * s, 1 + .14 * s, 1)); P.brows(h, .25 * s);
    const L = hd5(h).add(V3(0, -.06, 0)); cam.userData.focusPt = L; frameCam(cam, k, L.toArray(), [L.x - .2, L.y - .12, L.z + 1], 1.05, .85); camAlive(cam, T0, .2); } };
} }));
// 25. "Wasiat aku…" — I turn to the will lying on the bed and pick it up with my left hand
S(st => ({ caption: 'Wasiat aku…', cine: { fstop: 1.2 }, setup() { const tex = phoneUI('cert', { time: '11:53', zoom: () => [1.96, 60, 120], hl: () => 1 }); const c = myRoom({ tex }), scene = c.scene, cam = K.camera(38);
  const p0 = V3(.66, .612, -.42), r0 = c.page.rotation.clone();
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); const h = c.h; poseMe(c, T0, { phone: [.2, 1.0, .38], skipL: true, look: c.page.position, lw: .8 });
    const u = es(T0, 62.0, 1.1), lift = LW(h, -.1, 1.1, .46); h.updateMatrixWorld(true);
    const grab = p0.clone().add(V3(-.07, .012, .05)), reachK = es(T0, 61.75, .5);
    if (u <= 0) { c.page.position.copy(p0); c.page.rotation.set(-PI / 2, .35, 0); reach(h, 'armL', LW(h, -.18, .99, .32).lerp(grab, reachK)); }
    else { const pp = p0.clone().lerp(lift, u); pp.y += .12 * Math.sin(PI * u); c.page.position.copy(pp); c.page.rotation.set(lerp(-PI / 2, -.35, u), lerp(.35, PI * .02, u), 0);
      c.page.updateMatrixWorld(true); reach(h, 'armL', c.page.localToWorld(V3(-.1, -.06, .004))); }
    cam.userData.focusPt = c.page.position.clone(); camTo(cam, [lerp(-.55, -.45, k), 1.3, 1.25], c.page.position.clone().lerp(hd5(h), .35).toArray()); camAlive(cam, T0, .25); } };
} }));
// 26. "…dua puluh lima Disember." — the date at the bottom of the page; a red ring closes round it
S(st => ({ caption: '…dua puluh lima Disember.', cine: { fstop: 1.4 }, setup() { const c = myRoom(), scene = c.scene, cam = K.camera(32); const ring = dateRing(c.page);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const h = c.h; poseMe(c, T0, { skipL: true, look: c.page.position }); h.updateMatrixWorld(true);
    c.page.position.copy(LW(h, -.07, 1.03, .62)); c.page.rotation.set(-.75, PI * .02, 0); c.page.updateMatrixWorld(true); reach(h, 'armL', c.page.localToWorld(V3(-.11, -.06, .004))); reach(h, 'armR', LW(h, .19, .99, .32));
    ring.material.opacity = .95 * sm(T0, 63.9, .4); setT(hook5('', '25 DISEMBER 2016', sm(T0, 63.9, .3), '#ffd24a'), 1);
    const d = c.page.localToWorld(V3(-.025, -.11, 0)); cam.userData.focusPt = d; frameCam(cam, k, d.toArray(), c.page.localToWorld(V3(.05, -.25, 1)).toArray(), .3, .24); camAlive(cam, T0, .12); } };
} }));
// 27. "'Hantu pun boleh sign ke… driver?'" — Firdaus in his penthouse, at the window, typing it with a smile
S(st => ({ caption: '"Hantu pun boleh sign ke… driver?"', cine: { fstop: 1.1, bokehBoost: 3 }, setup() { const tex = phoneUI('comments', { time: '11:51', scroll: () => 150, hl: () => 0, img: () => 1 }); const scene = nightRoom({ who: 'firdaus', lamp: 2.6 }), cam = K.camera(40);
  const f = firdaus(); scene.add(f); const ph = phone5(tex, .14); scene.add(ph);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); P.reset(f); at(f, -.55, -1.95, .3); stand(f, T0, { arms: true, sway: .5 });
    holdPhone(f, ph, .14, 1.15, .42); reach(f, 'armL', LW(f, -.3, .9, .08)); lookAt(f, ph.position, .8); smirk(f, .8 * sm(T0, 66.0, .5), 1); P.brows(f, .25); speak(f, T0, 65.91, 67.49);
    const L = hd5(f).add(V3(0, -.1, 0)); cam.userData.focusPt = L; frameCam(cam, k, L.toArray(), [L.x + .6, L.y - .05, L.z + 1], 1.45, 1.25); camAlive(cam, T0, .25); } };
} }));
// 28. "Dada aku sesak." — back in my room: the will in one hand, the phone face-down; I breathe hard
S(st => ({ caption: 'Dada aku sesak.', cine: { fstop: 1.0, flare: () => SC28.lamp, flareGain: .5 }, setup() { const c = myRoom(), scene = c.scene, cam = K.camera(40); window.SC28 = scene;
  const pf = phoneFlat(phoneUI('lock', {})); pf.position.set(.6, .6, -.35); pf.rotation.set(PI, .4, 0); scene.add(pf);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const h = c.h; poseMe(c, T0, { skipL: true, look: V3(0, .3, 1.2), lw: .6, br: 2.6, blink: 2.2 });
    h.updateMatrixWorld(true); c.page.position.copy(LW(h, -.22, .78, .36)); c.page.rotation.set(-1.2, .3, .1); c.page.updateMatrixWorld(true); reach(h, 'armL', c.page.localToWorld(V3(-.09, .1, .004)));
    reach(h, 'armR', LW(h, .05, 1.33, .16)); h.parts.head.rotation.x += .12;
    cam.userData.focusPt = hd5(h); K.dolly(cam, k, [.0, 1.15, 1.75], [.15, 1.15, 1.35], [1.0, 1.05, -.1]); camAlive(cam, T0, .35); } };
} }));
// 29-30. "Kalau tarikh tu betul… wasiat ni palsu." — the phone (24) sharp in front, the will (25) soft behind; then the focus pulls to the will
function rackSet(c, scene) { const tex = phoneUI('cert', { time: '11:54', zoom: () => [1.96, 60, 120], hl: () => 1 }); tex.draw(99);
  const pf = phoneFlat(tex); pf.position.set(.75, .607, .02); pf.rotation.y = -.15; scene.add(pf); c.page.position.set(1.32, .612, -.42); c.page.rotation.set(-PI / 2, .25, 0); const ring = dateRing(c.page); ring.material.opacity = .95;
  const pl = new T.PointLight(0xbfd4ff, .45, .8, 1.6); pl.position.set(.75, .7, .02); scene.add(pl); const wl = new T.PointLight(0xffc890, .9, 1.4, 1.6); wl.position.set(1.5, 1.05, -.2); scene.add(wl); return pf; }
S(st => ({ caption: 'Kalau tarikh tu betul…', cine: { fstop: 2.4, maxBlur: 22 }, setup() { const c = myRoom(), scene = c.scene, cam = K.camera(30); const pf = rackSet(c, scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; c.h.visible = false; c.page.updateMatrixWorld(true); const d = c.page.localToWorld(V3(-.025, -.11, 0));
    cam.userData.focusPt = pf.position.clone().lerp(d, .0); camTo(cam, [lerp(.5, .53, k), .72, lerp(.32, .28, k)], pf.position.clone().lerp(d, .6).toArray()); camAlive(cam, T0, .12); } };
} }));
S(st => ({ caption: '…wasiat ni palsu.', cine: { fstop: 2.4, maxBlur: 22 }, setup() { const c = myRoom(), scene = c.scene, cam = K.camera(30); const pf = rackSet(c, scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; c.h.visible = false; c.page.updateMatrixWorld(true); const d = c.page.localToWorld(V3(-.025, -.11, 0));
    cam.userData.focusPt = pf.position.clone().lerp(d, es(T0, 73.4, .8)); setT(hook5('', 'WASIAT NI PALSU.', sm(T0, 74.0, .3)), 1);
    camTo(cam, [lerp(.53, .56, k), .72, lerp(.28, .24, k)], pf.position.clone().lerp(d, .6 + .1 * k).toArray()); camAlive(cam, T0, .12); } };
} }));
// 31. "Dan aku…" — me, very close, in the dark; only the lamp behind
S(st => ({ caption: 'Dan aku…', cine: { fstop: .9, flare: () => SC31.lamp, flareGain: .6, bokehBoost: 3 }, setup() { const c = myRoom({ lamp: 2.4 }), scene = c.scene, cam = K.camera(40); window.SC31 = scene; const kl = new T.PointLight(0xffb070, 1.2, 2.5, 1.6); kl.position.set(1.0, 1.6, .9); scene.add(kl);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const h = c.h; poseMe(c, T0, { look: V3(-.4, .8, 1.5), lw: .6, br: 1.4 }); reach(h, 'armL', LW(h, -.19, .99, .32)); reach(h, 'armR', LW(h, .19, .99, .32)); P.brows(h, -.4);
    const L = hd5(h).add(V3(0, -.07, 0)); cam.userData.focusPt = L; frameCam(cam, k, L.toArray(), [L.x - .35, L.y, L.z + 1], 1.0, .85); camAlive(cam, T0, .2); } };
} }));
// 32. "…penipu." — the comments pour in: PENIPU, PENIPU
S(st => ({ caption: '…penipu.', cine: { fstop: 1.4 }, setup() { const tex = phoneUI('penipu', { time: '11:58', t0: 76.4 }); const c = myRoom({ tex }), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); poseMe(c, T0, { phone: true }); setT(hook5('', 'PENIPU.', sm(T0, 77.1, .25)), 1);
    otsPhone(cam, c, k, .22, .17); camAlive(cam, T0, .12); } };
} }));

// ================= 2 a.m.: Aina =================
const AINA_N = [{ t: 80.6, from: 'Aina', text: 'Jangan datang esok…', col: '#d84a8a', ch: 'A' }];
const CHAT = { time: '2:01', msgs: [{ t: 83.5, text: 'Jangan datang esok. Dia dah sedia peguam… dan polis.', at: '2:01 pg' }, { t: 90.9, text: 'Aku minta maaf. Pasal cincin tu.', at: '2:03 pg' }], typing: [[82.6, 83.5], [89.3, 90.9]] };
// 33. "Pukul dua pagi… mesej masuk." — the lamp off now; the phone lights up on the duvet beside me
S(st => ({ caption: 'Pukul dua pagi… mesej masuk.', cine: { fstop: 1.8 }, setup() { const tex = phoneUI('lock', { time: '2:00', date: 'Jumaat, 26 Disember', notifs: AINA_N }); const c = myRoom({ lamp: .5 }), scene = c.scene, cam = K.camera(34);
  const pf = phoneFlat(tex); pf.position.set(.72, .605, -.4); pf.rotation.y = .25; scene.add(pf); const pl = new T.PointLight(0xbfd4ff, .6, 1.4, 1.6); pl.position.set(.72, .75, -.4); scene.add(pl);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const on = sm(T0, 80.6, .25); tex.draw(T0); pf.children.forEach(o => { if (o.material && o.material.map === tex) o.material.color.setScalar(.15 + .85 * on); }); pl.intensity = .05 + .6 * on;
    const bz = T0 > 80.6 && T0 < 81.05 ? 1 : 0; pf.position.x = .72 + bz * .0025 * Math.sin(T0 * 190);
    poseMe(c, T0, { look: V3(-.3, .9, 1.3), lw: .5, br: .8 }); reach(c.h, 'armL', LW(c.h, -.19, .99, .32)); reach(c.h, 'armR', LW(c.h, .19, .99, .32)); lookAt(c.h, pf.position, .7 * es(T0, 81.0, .6));
    cam.userData.focusPt = pf.position; camTo(cam, [lerp(.25, .3, k), .74, lerp(.05, -.02, k)], [.8, .6, -.45]); camAlive(cam, T0, .15); } };
} }));
// 34. "Aina." — her name on the screen
S(st => ({ caption: 'Aina.', cine: { fstop: 1.5 }, setup() { const tex = phoneUI('lock', { time: '2:00', date: 'Jumaat, 26 Disember', notifs: AINA_N }); const c = myRoom({ tex, lamp: .5 }), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); poseMe(c, T0, { phone: true }); setT('', 0);
    otsPhone(cam, c, k, .22, .18); camAlive(cam, T0, .1); } };
} }));
// 35. "'Jangan datang esok. Dia dah sedia peguam… dan polis.'" — the chat
S(st => ({ caption: '"Jangan datang esok.', cine: { fstop: 1.5 }, setup() { const tex = phoneUI('chat', CHAT); const c = myRoom({ tex, lamp: .5 }), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); poseMe(c, T0, { phone: true }); capAt(T0, [[0, '"Jangan datang esok.'], [84.6, '"Jangan datang esok.<br>Dia dah sedia peguam… dan polis."']]);
    otsPhone(cam, c, k, .28, .23); camAlive(cam, T0, .12); } };
} }));
// 36. "Polis?" — my face in the screen light
S(st => ({ caption: 'Polis?', cine: { fstop: 1.0, bokehBoost: 3 }, setup() { const tex = phoneUI('chat', CHAT); const c = myRoom({ tex, phLight: .6, lamp: .5 }), scene = c.scene, cam = K.camera(40);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); poseMe(c, T0, { phone: true, br: 1.2 }); const h = c.h, s = sm(T0, 88.0, .3); P.brows(h, .3 * s); h.parts.eyes.forEach(e => e.scale.set(1 + .06 * s, 1 + .12 * s, 1)); h.parts.mouth.scale.y *= 1 + 1.2 * s;
    const L = hd5(h).add(V3(0, -.06, 0)); cam.userData.focusPt = L; frameCam(cam, k, L.toArray(), [L.x + .3, L.y - .1, L.z + 1], 1.0, .86); camAlive(cam, T0, .2); } };
} }));
// 37. "Lepas tu satu lagi." — she's typing again
S(st => ({ caption: 'Lepas tu… satu lagi.', cine: { fstop: 1.5 }, setup() { const tex = phoneUI('chat', CHAT); const c = myRoom({ tex, lamp: .5 }), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); poseMe(c, T0, { phone: true });
    otsPhone(cam, c, k, .24, .2); camAlive(cam, T0, .1); } };
} }));
// 38. "'Aku minta maaf. Pasal cincin tu.'" — Aina on her bed, the phone in one hand, turning the ring on her finger
S(st => ({ caption: '"Aku minta maaf.<br>Pasal cincin tu."', cine: { fstop: 1.0, flare: () => SC38.lamp, flareGain: .5, bokehBoost: 3 }, setup() { const scene = nightRoom({ who: 'aina', lamp: 2.6 }), cam = K.camera(40); window.SC38 = scene;
  const a = aina(); scene.add(a); const ph = phone5(phoneUI('chat', { time: '2:03', msgs: [{ t: 0, text: 'Jangan datang esok. Dia dah sedia peguam… dan polis.' }, { t: 0, text: 'Aku minta maaf. Pasal cincin tu.' }] }), .3); scene.add(ph); ph.children[1].material.map.draw(99);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; bedSit(a, 1.15, -.1); a.rotation.y = -.25; life(a, T0, { look: .006 }); blink(a, T0, 4.2); breathe(a, T0, .6, 1.2);
    holdPhone(a, ph, .2, .99, .4, LW(a, 0, 1.6, .1)); a.updateMatrixWorld(true); const rh = LW(a, -.12, 1.02, .4); reach(a, 'armL', rh.clone().add(V3(.012 * Math.sin(T0 * 1.6), 0, 0)));
    a.ring.visible = true; lookAt(a, rh.clone().add(V3(-.05, -.02, 0)), .8); P.brows(a, .35); a.parts.head.rotation.z = .06;
    const L = hd5(a).add(V3(0, -.32, 0)); cam.userData.focusPt = L; frameCam(cam, k, L.toArray(), [L.x - .7, L.y - .05, L.z + 1], 2.0, 1.75); camAlive(cam, T0, .25); } };
} }));
// 39. "Hmm… kenapa baru sekarang, Aina?" — me, quietly
S(st => ({ caption: 'Hmm… kenapa baru sekarang, Aina?', cine: { fstop: 1.0, flare: () => SC39.lamp, flareGain: .4, bokehBoost: 3 }, setup() { const tex = phoneUI('chat', CHAT); const c = myRoom({ tex, lamp: 2.8 }), scene = c.scene, cam = K.camera(40); window.SC39 = scene; const kl = new T.PointLight(0xffb070, 1.0, 2.5, 1.6); kl.position.set(.2, 1.6, 1.0); scene.add(kl);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); const h = c.h, d = es(T0, 94.5, .9); poseMe(c, T0, { phone: [.2 + .02 * d, 1.06 - .05 * d, .47 - .02 * d], look: c.ph.position.clone().lerp(V3(-.8, 1.1, 2), d), br: .5 });
    speak(h, T0, 95.32, 96.84); P.brows(h, -.15);
    const L = hd5(h).add(V3(0, -.06, 0)); cam.userData.focusPt = L; frameCam(cam, k, L.toArray(), [L.x - .6, L.y - .05, L.z + 1], 1.15, 1.0); camAlive(cam, T0, .2); } };
} }));
// 40. "Cuma seorang je yang tahu jawapannya." — my eyes go to the old envelope on the bed; I pick it up
S(st => ({ caption: 'Cuma seorang je… yang tahu jawapannya.', cine: { fstop: 1.2, flare: () => SC40.lamp, flareGain: .4 }, setup() { const c = myRoom({ lamp: 1.6 }), scene = c.scene, cam = K.camera(38); window.SC40 = scene;
  const e0 = V3(.68, .608, -.35);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const h = c.h; poseMe(c, T0, { skipL: true, look: c.env.position, lw: .85 }); h.updateMatrixWorld(true);
    const reachK = es(T0, 98.0, .55), u = es(T0, 98.5, 1.0), lift = LW(h, -.08, 1.04, .5);
    if (u <= 0) { c.env.position.copy(e0); c.env.rotation.set(-PI / 2, -.2, 0); reach(h, 'armL', LW(h, -.18, .99, .32).lerp(e0.clone().add(V3(-.1, .015, .03)), reachK)); }
    else { const pp = e0.clone().lerp(lift, u); pp.y += .1 * Math.sin(PI * u); c.env.position.copy(pp); c.env.rotation.set(lerp(-PI / 2, -.55, u), lerp(-.2, 0, u), 0); c.env.updateMatrixWorld(true); reach(h, 'armL', c.env.localToWorld(V3(-.12, -.03, .006))); }
    cam.userData.focusPt = c.env.position.clone(); camTo(cam, [lerp(-.45, -.35, k), 1.25, 1.3], c.env.position.clone().lerp(hd5(h), .4).toArray()); camAlive(cam, T0, .25); } };
} }));
// 41. "Orang yang bagi aku sampul tu." — close: "Untuk anakku, Haziq. — Mak"
S(st => ({ caption: 'Orang yang bagi aku sampul tu.', cine: { fstop: 1.4 }, setup() { const c = myRoom({ lamp: 1.6 }), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const h = c.h; poseMe(c, T0, { skipL: true, look: c.env.position }); h.updateMatrixWorld(true);
    c.env.position.copy(LW(h, -.05, 1.07, .63)); c.env.rotation.set(-.6, 0, 0); c.env.updateMatrixWorld(true); reach(h, 'armL', c.env.localToWorld(V3(-.14, -.04, .006))); reach(h, 'armR', LW(h, .19, .99, .32));
    const L = c.env.position.clone(); cam.userData.focusPt = L; frameCam(cam, k, L.toArray(), c.env.localToWorld(V3(.05, -.2, 1)).toArray(), .42, .33); camAlive(cam, T0, .12); } };
} }));
// 42. "Rina." — memory: the lift, three days ago; through my eyes, Rina holds the envelope out to me
S(st => ({ caption: 'Rina.', noSafe: true, filter: 'saturate(.35) sepia(.35) contrast(1.05) brightness(1.04)', cine: { fstop: 1.1 }, setup() { const scene = liftSet(), cam = K.camera(42);
  const r = rina(), env = oldEnvelope(); env.rotation.order = 'YXZ'; scene.add(r, env);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(r); at(r, -.05, -1.0, .05); stand(r, T0, { arms: true }); r.updateMatrixWorld(true);
    const u = es(T0, 102.4, .9); env.position.copy(LW(r, 0, 1.08, .3 + .12 * u)); env.rotation.set(-.25, r.rotation.y, 0); env.updateMatrixWorld(true);
    reach(r, 'armL', env.localToWorld(V3(-.16, -.05, -.01))); reach(r, 'armR', env.localToWorld(V3(.16, -.05, -.01)));
    lookAt(r, V3(.12, 1.6, -.2), .7); smirk(r, .35, 1); P.brows(r, .2);
    cam.userData.focusPt = hd5(r).lerp(env.position, .4); camTo(cam, [lerp(.16, .12, k), 1.6, lerp(1.15, 1.0, k)], hd5(r).lerp(env.position, .55).toArray()); camAlive(cam, T0, .25); } };
} }));

// ================= Rina's house =================
const DOORW = [-.15, .55];
// 43. "Aku pergi rumah dia… malam tu juga." — the terrace house: porch lamp on; I come through the gate and up to the door
S(st => ({ caption: 'Aku pergi rumah dia… malam tu juga.', cine: { fstop: 1.0, flare: () => SC43.lamp, flareGain: 1.0, streak: .4, bokehBoost: 3 }, setup() { const scene = rinaFront(), cam = K.camera(40); window.SC43 = scene;
  const h = haziq(); scene.add(h);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; walkPath(h, T0, 103.5, [[1.55, 5.4], [1.55, 3.4], [.25, 1.6], [DOORW[0], DOORW[1]]], .95, .34); h.position.y = .16 * smooth((1.95 - h.position.z) / .25); lookAt(h, V3(-.15, 1.5, -1), .3);
    cam.userData.focusPt = hd5(h); camTo(cam, [lerp(2.3, 2.1, k), 1.55, lerp(7.6, 7.2, k)], [lerp(.6, .1, k), 1.45, 1.0]); camAlive(cam, T0, .3); } };
} }));
// 44. "Pintu tak berkunci." — my hand on the door: it gives, and swings in; warm light spills out
S(st => ({ caption: 'Pintu… tak berkunci.', cine: { fstop: 1.2, flare: () => SC44.lamp, flareGain: .7 }, setup() { const scene = rinaFront(), cam = K.camera(38); window.SC44 = scene;
  const h = haziq(); scene.add(h);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const op = es(T0, 107.0, 1.3); scene.door.open(op * .75); scene.door.updateMatrixWorld(true);
    P.reset(h); at(h, DOORW[0] + .12, DOORW[1] + .12, PI + .1); h.position.y = .16; stand(h, T0, { arms: true }); const hp = scene.door.localToWorld(V3(.78, 1.0, .1)); reach(h, 'armL', hp.add(V3(0, 0, .04)).lerp(LW(h, -.25, .95, .2), smooth((op - .55) / .45))); reach(h, 'armR', LW(h, .22, .92, .1));
    lookAt(h, V3(-.2, 1.5, -1.5), .6); h.position.z -= .12 * op;
    cam.userData.focusPt = scene.door.localToWorld(V3(.8, 1.0, 0)); camTo(cam, [lerp(-1.4, -1.3, k), 1.45, lerp(1.4, 1.3, k)], [-.1, 1.15, -.1]); camAlive(cam, T0, .25); } };
} }));
const HZK = [-1.45, .2];
// 45. "Atas meja dapur…" — the kitchen, lit only by the lamp over the table; I come in from the hall
S(st => ({ caption: 'Atas meja dapur…', cine: { fstop: 1.0, flare: () => SC45.lamp, flareGain: .9, streak: .35 }, setup() { const scene = kitchen(), cam = K.camera(40); window.SC45 = scene;
  const h = haziq(); scene.add(h);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; walkPath(h, T0, 108.2, [[-3.6, .15], [-2.6, .15], [HZK[0], HZK[1]]], .8, .3); lookAt(h, V3(0, .8, -.3), .6 * es(T0, 109.0, .6));
    cam.userData.focusPt = hd5(h); camTo(cam, [lerp(1.9, 1.75, k), 1.5, lerp(1.9, 1.7, k)], [lerp(-1.6, -1.2, k), 1.15, -.1]); camAlive(cam, T0, .3); } };
} }));
// 46. "…dua cawan kopi." — the two cups, steam rising into the lamp light
S(st => ({ caption: '…dua cawan kopi.', noSafe: true, cine: { fstop: 1.6, flare: () => SC46.lamp, flareGain: .8, streak: .35 }, setup() { const scene = kitchen(), cam = K.camera(34); window.SC46 = scene;
  const h = haziq(); scene.add(h);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(h); at(h, HZK[0], HZK[1], yawTo(h, 0, -.3)); stand(h, T0); lookAt(h, V3(0, .8, -.3), .6);
    const c0 = scene.cups[0].position, c1 = scene.cups[1].position; cam.userData.focusPt = V3(c1.x, .84, c1.z).lerp(V3(c0.x, .84, c0.z), es(T0, 111.0, .8)); camTo(cam, [lerp(.86, .8, k), .98, lerp(-.06, -.1, k)], [c0.x + .1, .83, c0.z + .03]); camAlive(cam, T0, .15); } };
} }));
// 47. "Masih panas." — my hand comes close over one cup: the warmth
S(st => ({ caption: 'Masih… panas.', cine: { fstop: 1.4, flare: () => SC47.lamp, flareGain: .6 }, setup() { const scene = kitchen(), cam = K.camera(36); window.SC47 = scene;
  const h = haziq(); scene.add(h);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const cp = scene.cups[0].position; P.reset(h); { const yw = Math.atan2(cp.x + .55, cp.z - .25), fx = Math.sin(yw), fz = Math.cos(yw); at(h, cp.x - fx * .4 - fz * .17, cp.z - fz * .4 + fx * .17, yw); } stand(h, T0, { arms: true }); h.updateMatrixWorld(true);
    const u = es(T0, 112.4, .9); reach(h, 'armR', LW(h, .22, .9, .2).lerp(LW(h, .2, .99, .42), u)); reach(h, 'armL', LW(h, -.2, .9, .1)); lookAt(h, cp, .8); h.rotation.x = .06 * u;
    h.updateMatrixWorld(true); const hand = LW(h, .2, .99, .42), L = V3(cp.x, .86, cp.z).lerp(hand, .45); cam.userData.focusPt = L; camTo(cam, [cp.x + .85, 1.22, cp.z - .55], L.toArray()); camAlive(cam, T0, .15); } };
} }));
const HZP = [2.3, -.8];
// 48. "Kat dinding… satu gambar lama." — I turn: on the wall by the cabinet, an old framed photo; I walk to it
S(st => ({ caption: 'Kat dinding… satu gambar lama.', cine: { fstop: 1.0, flare: () => SC48.lamp, flareGain: .7 }, setup() { const scene = kitchen(), cam = K.camera(40); window.SC48 = scene;
  const h = haziq(); scene.add(h);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const w = walkPath(h, T0, 114.4, [[-.55, .25], [1.2, .1], [HZP[0], HZP[1]]], .85, .3);
    if (w.done) { P.reset(h); at(h, ...HZP, PI / 2); stand(h, T0); } lookAt(h, scene.photo.position, .7 * es(T0, 114.0, .6));
    cam.userData.focusPt = w.done ? scene.photo.position : hd5(h); camTo(cam, [lerp(-.4, -.25, k), 1.55, lerp(2.4, 2.25, k)], [lerp(1.0, 2.3, k), 1.35, lerp(-.2, -.7, k)]); camAlive(cam, T0, .3); } };
} }));
// 49. "Rina, muda… dukung seorang budak lelaki." — the photo itself: young Rina, holding a little boy
S(st => ({ caption: 'Rina, muda… dukung seorang budak lelaki.', cine: { fstop: 1.4 }, setup() { const scene = kitchen(), cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const P0 = scene.photo.position; cam.userData.focusPt = P0;
    camTo(cam, [P0.x - lerp(.72, .5, ease(k)), P0.y + .02, P0.z + lerp(.05, .0, k)], [P0.x, P0.y + lerp(.0, .04, k), P0.z]); camAlive(cam, T0, .1); } };
} }));
/** the photo in my hands: lifted off the wall at u, turned round at r (0 front to me, 1 back to me) */
function photoInHands(scene, h, T0, u, r) { const ph = scene.photo, home = scene.photoHome; h.updateMatrixWorld(true); ph.rotation.order = 'YXZ';
  const hold = LW(h, 0, 1.18, .47), p = home.p.clone().lerp(hold, ease(u)); ph.position.copy(p);
  const c = LW(h, 0, 1.22, 0), yFace = Math.atan2(c.x - p.x, c.z - p.z); ph.rotation.set(-.2 * ease(u) - PI * ease(r), lerp(home.r.y, yFace, ease(u)), 0);
  ph.updateMatrixWorld(true); if (u > 0) { reach(h, 'armL', ph.localToWorld(V3(.19, -.04, 0))); reach(h, 'armR', ph.localToWorld(V3(-.19, -.04, 0))); } }
// 50. "Belakang gambar tu… tulisan tangan." — I lift it off the nail and turn it over
S(st => ({ caption: 'Belakang gambar tu… tulisan tangan.', cine: { fstop: 1.1, flare: () => SC50.lamp, flareGain: .5 }, setup() { const scene = kitchen(), cam = K.camera(38); window.SC50 = scene;
  const h = haziq(); scene.add(h);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(h); at(h, ...HZP, PI / 2); stand(h, T0, { arms: true });
    const reachK = es(T0, 121.4, .6), u = es(T0, 122.0, 1.1), r = es(T0, 123.4, .9);
    if (u <= 0) { reach(h, 'armL', LW(h, -.2, .9, .1).lerp(scene.photo.localToWorld(V3(.19, -.04, .01)), reachK)); reach(h, 'armR', LW(h, .2, .9, .1).lerp(scene.photo.localToWorld(V3(-.19, -.04, .01)), reachK)); }
    photoInHands(scene, h, T0, u, r); lookAt(h, scene.photo.position, .8);
    cam.userData.focusPt = scene.photo.position; camTo(cam, [lerp(1.45, 1.55, k), 1.9, lerp(.35, .3, k)], [2.72, 1.3, -.8]); camAlive(cam, T0, .25); } };
} }));
// 51. "'Firdaus. Dua tahun.'" — the back of the photo, in my hands
S(st => ({ caption: '"Firdaus. Dua tahun."', cine: { fstop: 1.4 }, setup() { const scene = kitchen(), cam = K.camera(34);
  const h = haziq(); scene.add(h);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(h); at(h, ...HZP, PI / 2); stand(h, T0, { arms: true }); photoInHands(scene, h, T0, 1, 1); lookAt(h, scene.photo.position, .8);
    setT(hook5('DUA TAHUN.', 'FIRDAUS.', sm(T0, 125.1, .35)), 1);
    h.visible = false; const ph = scene.photo, L = ph.position.clone(); cam.userData.focusPt = L; frameCam(cam, k, L.toArray(), ph.localToWorld(V3(.02, -.03, -1)).toArray(), .52, .44); camAlive(cam, T0, .12); } };
} }));
// 52. "Belakang aku… suara dia." — I freeze; behind me, in the hall doorway, Rina. The focus pulls from me to her
S(st => ({ caption: 'Belakang aku… suara dia.', noSafe: true, cine: { fstop: 1.3, flare: () => SC52.hallLamp, flareGain: .6 }, setup() { const scene = kitchen(), cam = K.camera(44); window.SC52 = scene;
  const h = haziq(), r = rina(); scene.add(h, r);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(h); at(h, ...HZP, PI / 2); stand(h, T0, { arms: true, sway: .2 }); photoInHands(scene, h, T0, 1, 1); lookAt(h, scene.photo.position.clone().lerp(V3(-3, 1.5, .2), .45 * es(T0, 129.0, .7)), .8);
    P.reset(r); at(r, -2.9, .02, PI / 2); stand(r, T0, { arms: true }); reach(r, 'armL', LW(r, -.1, .95, .2)); reach(r, 'armR', LW(r, .1, .95, .22)); lookAt(r, hd5(h), .7);
    cam.userData.focusPt = hd5(h).lerp(hd5(r), es(T0, 129.6, .9)); camTo(cam, [lerp(-3.85, -3.8, k), 1.62, .5], [2.3, 1.35, -.85]); camAlive(cam, T0, .2); } };
} }));
// 53. "'Haziq… mak cik boleh terangkan.'" — Rina in the doorway, the hall light behind her
S(st => ({ caption: '"Haziq… mak cik boleh terangkan."', cine: { fstop: 1.0, flare: () => SC53.hallLamp, flareGain: .9, streak: .4 }, setup() { const scene = kitchen(), cam = K.camera(38); window.SC53 = scene;
  const h = haziq(), r = rina(); scene.add(h, r); const kl = new T.PointLight(0xffc890, .8, 3, 1.6); kl.position.set(-1.8, 1.6, .9); scene.add(kl);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(h); at(h, ...HZP, -PI / 2 - .2); stand(h, T0, { arms: true }); h.visible = false;
    const w = es(T0, 131.6, 1.6); P.reset(r); at(r, -2.95 + .35 * w, .15, PI / 2); if (w > 0 && w < 1) walkBy(r, .35 * w, .25, smooth(w * 3) * smooth((1 - w) * 3)); stand(r, T0, { arms: true, sway: .3 }); reach(r, 'armL', LW(r, -.1, .95, .2)); reach(r, 'armR', LW(r, .1, .95, .22));
    lookAt(r, V3(2.3, 1.62, -.75), .7); speak(r, T0, 131.78, 134.04); P.brows(r, .25);
    const L = hd5(r).add(V3(0, -.1, 0)); cam.userData.focusPt = L; camTo(cam, [lerp(-.9, -1.1, k), 1.55, lerp(-.35, -.3, k)], L.toArray()); camAlive(cam, T0, .25); } };
} }));
// 54. "Jadi sampul tu…" — the envelope, out of my jacket, in the warm light
S(st => ({ caption: 'Jadi sampul tu…', cine: { fstop: 1.3, flare: () => SC54.lamp, flareGain: .6 }, setup() { const scene = kitchen(), cam = K.camera(36); window.SC54 = scene;
  const h = haziq(), env = oldEnvelope(); env.rotation.order = 'YXZ'; scene.add(h, env);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(h); at(h, .9, -.05, -PI / 2 - .5); stand(h, T0, { arms: true }); h.updateMatrixWorld(true);
    env.position.copy(LW(h, 0, 1.1, .4)); env.rotation.set(-.45, h.rotation.y, 0); env.updateMatrixWorld(true); reach(h, 'armL', env.localToWorld(V3(-.14, -.05, -.006))); lookAt(h, env.position, .85);
    const L = env.position.clone(); cam.userData.focusPt = L; frameCam(cam, k, L.toArray(), env.localToWorld(V3(.4, -.1, 1)).toArray(), 1.0, .85); camAlive(cam, T0, .15); } };
} }));
// 55. "…hadiah dari arwah mak?" — close on her handwriting
S(st => ({ caption: '…hadiah dari arwah mak?', cine: { fstop: 1.5 }, setup() { const scene = kitchen(), cam = K.camera(34);
  const h = haziq(), env = oldEnvelope(); env.rotation.order = 'YXZ'; scene.add(h, env);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(h); at(h, .9, -.05, -PI / 2 - .5); stand(h, T0, { arms: true }); h.updateMatrixWorld(true);
    env.position.copy(LW(h, 0, 1.1, .4)); env.rotation.set(-.45, h.rotation.y, 0); env.updateMatrixWorld(true); reach(h, 'armL', env.localToWorld(V3(-.14, -.05, -.006)));
    const L = env.position.clone(); cam.userData.focusPt = L; frameCam(cam, k, L.toArray(), env.localToWorld(V3(.15, -.15, 1)).toArray(), .55, .45); camAlive(cam, T0, .1); } };
} }));
// 56. "Atau umpan… dari mak Firdaus sendiri?" — Rina, close; a small smile that could mean anything. BERSAMBUNG
S(st => ({ caption: 'Atau umpan…<br>dari mak Firdaus sendiri?', cine: { fstop: .9, flare: () => SC56.hallLamp, flareGain: .8, streak: .4 }, setup() { const scene = kitchen(), cam = K.camera(38); window.SC56 = scene;
  const r = rina(); scene.add(r); const kl = new T.PointLight(0xffc890, .8, 3, 1.6); kl.position.set(-1.8, 1.6, .9); scene.add(kl);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(r); at(r, -2.6, .15, PI / 2); stand(r, T0, { arms: true, sway: .3 }); reach(r, 'armL', LW(r, -.1, .95, .2)); reach(r, 'armR', LW(r, .1, .95, .22));
    lookAt(r, V3(2.3, 1.62, -.75), .7); smirk(r, .45 * sm(T0, 140.0, .8), 1); P.brows(r, .1 - .25 * sm(T0, 140.2, .8));
    const o = sm(T0, 141.6, .5); setT(`<div style="position:absolute;top:40%;left:0;right:0;opacity:${o}"><div style="font-size:1.1em;letter-spacing:.18em;color:#f6f0e2">BERSAMBUNG…</div><div style="font-size:.42em;letter-spacing:.3em;color:#ffd24a;margin-top:.7em">EPISOD 6 · PENAMAT</div></div>`, 1);
    const L = hd5(r).add(V3(0, -.12, 0)); cam.userData.focusPt = L; frameCam(cam, k, L.toArray(), [L.x + 1, L.y, L.z - .25], 1.6, 1.3); camAlive(cam, T0, .2); } };
} }));
