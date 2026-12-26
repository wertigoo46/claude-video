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
function shoulderHand(c, T0, k) { const ts = c.ts, h = c.h; h.updateMatrixWorld(true); const sh = LW(h, .3, 1.43, .02), rest = LW(ts, .3, .9, .1), e = ease(clamp(k));
  reach(ts, 'armR', rest.lerp(sh, e).add(V3(0, .12 * Math.sin(PI * e), 0))); }
/** a seated breath: chest rises, shoulders follow (amount a) */
function breathe(p, T0, a = 1, rate = 1.6) { const s = Math.sin(T0 * rate * PI) * .5 + .5; p.parts.torso.scale.set(1 + .012 * s * a, 1 + .01 * s * a, 1 + .025 * s * a); p.parts.head.rotation.x += .03 * s * a; }

// ---------- my room at night: shared layout ----------
const HZBED = [1.05, -.12];
function myRoom(o = {}) { const scene = nightRoom({ who: 'haziq', lamp: o.lamp }); const c = { scene };
  c.h = haziq(); scene.add(c.h); bedSit(c.h, ...HZBED);
  c.page = wasiatPage(); c.page.rotation.order = 'YXZ'; scene.add(c.page); c.env = oldEnvelope(); c.env.rotation.order = 'YXZ'; scene.add(c.env);
  c.page.position.set(1.7, .612, -.55); c.page.rotation.set(-PI / 2, .35, 0); c.env.position.set(1.95, .608, -.15); c.env.rotation.set(-PI / 2, -.2, 0);
  if (o.tex) { c.ph = phone5(o.tex, o.phLight ?? 1.1); c.ph.rotation.order = 'YXZ'; scene.add(c.ph); }
  return c; }
/** me on the bed edge; o.phone: the phone in my right hand at local spot; o.look: where I look */
function poseMe(c, T0, o = {}) { const h = c.h; bedSit(h, ...HZBED); life(h, T0, { look: .008 }); blink(h, T0, o.blink || 3.6); breathe(h, T0, o.br ?? .6);
  if (o.phone && c.ph) holdPhone(h, c.ph, ...(o.phone === true ? [.08, 1.16, .34] : o.phone)); else reach(h, 'armR', LW(h, .16, .93, .32));
  if (!o.skipL) reach(h, 'armL', o.lHand || LW(h, -.16, .93, .3));
  lookAt(h, o.look || (c.ph ? c.ph.position : LW(h, 0, 1.0, 1)), o.lw ?? .85); }
/** a red ring drawn around the date on the will (a thin plane laid just over the page) */
function dateRing(page) { const t = canvasTex(512, 128, (g, w, h) => { g.strokeStyle = '#e02a2a'; g.lineWidth = 9; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 12, h / 2 - 12, 0, 0, 2 * PI); g.stroke(); });
  const m = new T.Mesh(new T.PlaneGeometry(.13, .032), new T.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false })); m.position.set(-.012, -.118, .0025); page.add(m); return m; }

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
    walkPath(c.f, T0, 8.55, [[3.3, 3.3], [3.42, 4.4], [3.0, 5.4], [1.0, 5.7]], .95); walkPath(c.a, T0, 8.85, [[3.38, 2.75], [3.42, 4.4], [3.1, 5.3], [1.4, 5.5]], .95); lookAt(c.a, hd5(c.f), .4);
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
    const ts = c.ts; pose5(c, T0, { tsFace: [-.2, -6], hFace: [-1.0, -6], tsArms: true, hLook: hd5(ts), hLw: .5 }); handsBehind(ts); lookAt(ts, V3(2, 2.2, -12), .5); speak(ts, T0, 18.51, 21.47);
    ts.rotation.y = lerp(yawTo(ts, ...HZW), yawTo(ts, -.2, -6), es(T0, 18.3, .9)); handsBehind(ts);
    K.dolly(cam, k, [-2.35, 1.35, -1.75], [-2.2, 1.38, -2.0], [-1.2, 1.7, -3.7]); camAlive(cam, T0, .35); } };
} }));
// 8. "Jadi semua ni…" — me, golden light across my face, putting it together
S(st => ({ caption: 'Jadi semua ni…', cine: { fstop: 1.0, flare: SUN5, flareGain: .7 }, setup() { const c = room5(), scene = c.scene, cam = K.camera(42);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose5(c, T0, { hFace: [-.6, -6], tsFace: [-.2, -6], tsArms: true }); handsBehind(c.ts);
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
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose5(c, T0, { hFace: [-.6, -6], tsFace: [-.2, -6], tsArms: true }); handsBehind(c.ts);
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
