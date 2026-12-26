// ================= Kononnya Driver Grab — Episod 6: "Penamat" =================
// Rina's kitchen the same night (she tells the truth), the memories in sepia (1993, 1994, the hospital in 2016), the AGM in the morning,
// the empty hall after, the afternoon ride, the cemetery at sunset. Every shot goes through the cinematic lens pass (cine.js).

// ---------- shared ----------
/** walk along a polyline at speed v (m/s) starting at t0: position + facing; returns arc length walked */
function walkPath(p, T0, t0, pts, v = .8, amp = .34, y = 0) {
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(d); L += d; }
  const s = clamp((T0 - t0) * v, 0, L), rmp = smooth((T0 - t0) / .45) * (1 - smooth((s - (L - .3)) / .3));
  let r = s, i = 0; while (i < segs.length - 1 && r > segs[i]) { r -= segs[i]; i++; }
  const a = pts[i], b = pts[i + 1], u = segs[i] ? r / segs[i] : 0, x = lerp(a[0], b[0], u), z = lerp(a[1], b[1], u);
  const ahead = (q) => { let rr = Math.min(L, s + q), j = 0; while (j < segs.length - 1 && rr > segs[j]) { rr -= segs[j]; j++; } const A = pts[j], Bq = pts[j + 1], uu = segs[j] ? rr / segs[j] : 0; return [lerp(A[0], Bq[0], uu), lerp(A[1], Bq[1], uu)]; };
  const [ax, az] = ahead(.35), yaw = Math.atan2(ax - x, az - z);
  P.reset(p); at(p, x, z, isFinite(yaw) && s < L - .05 ? yaw : p.rotation.y, y);
  walkBy(p, s, amp, rmp); life(p, T0, { look: .01, breath: 0 }); blink(p, T0);
  return { s, L, done: s >= L - .001 };
}
const hook5 = (top, big, o, col = '#ff5a4a') => `<div style="position:absolute;top:8%;left:0;right:0;opacity:${o}"><div style="font-size:.5em;letter-spacing:.2em;color:#f6f0e2">${top}</div><div style="font-size:1.2em;letter-spacing:.03em;color:${col};margin-top:.08em">${big}</div></div>`;
const chip6 = (txt, o, col = '#f6f0e2') => `<div style="position:absolute;top:9%;left:0;right:0;opacity:${o}"><span style="font-size:.42em;letter-spacing:.32em;color:${col};border-top:1px solid rgba(246,240,226,.5);border-bottom:1px solid rgba(246,240,226,.5);padding:.25em .8em">${txt}</span></div>`;
const hd5 = p => p.parts.head.getWorldPosition(V3(0, 0, 0)).add(V3(0, .15, 0));
function breathe(p, T0, a = 1, rate = 1.6) { const s = Math.sin(T0 * rate * PI) * .5 + .5; p.parts.torso.scale.set(1 + .012 * s * a, 1 + .01 * s * a, 1 + .025 * s * a); p.parts.head.rotation.x += .03 * s * a; }
/** camera: position, look, focus (all world). Sets the look the lens pass and camSafe read */
function cam6(cam, pos, look, focus) { const L = look.isVector3 ? look.clone() : V3(...look); cam.position.set(...(pos.isVector3 ? pos.toArray() : pos)); cam.lookAt(L); cam.userData.look = L; cam.userData.focusPt = focus ? (focus.isVector3 ? focus.clone() : V3(...focus)) : L.clone(); }
/** body frame: origin, forward, side (local +x) on the floor plane */
function fw6(p) { p.updateMatrixWorld(true); const c = p.localToWorld(V3(0, 0, 0)); return [c, p.localToWorld(V3(0, 0, 1)).sub(c).setY(0).normalize(), p.localToWorld(V3(1, 0, 0)).sub(c).setY(0).normalize()]; }
/** a world point d in front of p at height y, s to its local +x */
function front6(p, d, y, s = 0) { const [c, f, sd] = fw6(p); return c.clone().setY(y).addScaledVector(f, d).addScaledVector(sd, s); }
/** seated on a seat whose top is at height top (origin over the seat's centre) */
function seat6(p, x, z, ry, top = .48) { P.reset(p); at(p, x, z, ry, top - .825); K.sit(p); }
function sitLife(p, T0, o = {}) { life(p, T0, { look: o.look ?? .012 }); blink(p, T0, o.blink || 3.6); breathe(p, T0, o.br ?? .5); p.position.y = p.baseY; }
/** both hands resting at height y, d in front, w apart */
function hands6(p, d, y, w = .16, T0 = 0) { const j = Math.sin(T0 * .7) * .004; reach(p, 'armL', front6(p, d, y, -w + j)); reach(p, 'armR', front6(p, d, y, w - j)); }
/** the arm whose shoulder is nearer a world point */
const nearArm = (p, wp) => LW(p, -.34, 1.35, 0).distanceTo(wp) < LW(p, .34, 1.35, 0).distanceTo(wp) ? 'armL' : 'armR';
const other = a => a === 'armL' ? 'armR' : 'armL';
/** a soft tear: a glossy drop sliding down one cheek (k 0..1 shows it) */
function tear6(scene, p, side = 1) { const d = K.mesh(new T.SphereGeometry(.014, 12, 10), new T.MeshStandardMaterial({ color: 0xd8f0ff, emissive: 0x6aa0c8, emissiveIntensity: .5, roughness: 0, transparent: true, opacity: .85 })); d.scale.y = 1.4; scene.add(d);
  return (T0, k) => { const ph = (T0 * .22) % 1; p.parts.head.updateMatrixWorld(true); d.position.copy(p.parts.head.localToWorld(V3(side * .09, .19 - ph * .12, .235 + ph * .015))); d.visible = k > .05; d.scale.setScalar(k > .05 ? 1 : .001).setY(1.4 * (k > .05 ? 1 : .001)); }; }

// ---------- the kitchen (tonight): Rina at the table, me across from her ----------
const RK = [.4, -1.07], HK = [-.35, .47];
function kit6(o = {}) { const scene = kitchen6(), c = { scene }; c.r = rina(); c.h = haziq(); scene.add(c.r, c.h);
  c.env = oldEnvelope(); c.env.rotation.order = 'YXZ'; scene.add(c.env); scene.back.open(o.door ?? .12); return c; }
function poseK(c, T0, o = {}) { const r = c.r, h = c.h;
  seat6(r, RK[0], RK[1], 0); sitLife(r, T0); P.brows(r, o.rBrow ?? -.25);
  if (o.rEnv !== false) { hands6(r, .4, .9, .1, T0); c.env.position.copy(front6(r, .44, .93)); c.env.rotation.set(-1.05, r.rotation.y, 0); }
  else { hands6(r, .42, .8, .17, T0); c.env.position.set(RK[0] - .05, .789, RK[1] + .62); c.env.rotation.set(-PI / 2, .3, 0); }
  if (o.rLook) lookAt(r, o.rLook, .8); else lookAt(r, hd5(h), .75);
  seat6(h, HK[0], HK[1], PI); sitLife(h, T0); hands6(h, .4, .8, .17, T0 + 1); lookAt(h, o.hLook || hd5(r), .8); P.brows(h, o.hBrow ?? 0);
}

// 0. HOOK — "Mak aku percayakan satu orang je…" — Rina under the lamp, the old envelope in her hands
S(st => ({ caption: 'Mak aku percayakan satu orang je…', cine: { fstop: 1.2, flare: () => SC0.lamp, flareGain: .8, streak: .4 }, setup() { const c = kit6(), scene = c.scene, cam = K.camera(36); window.SC0 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setT(hook5('MAK AKU PERCAYAKAN', 'SATU ORANG JE…', 1, '#ffd24a'), 1);
    poseK(c, T0, { rLook: c.env.position.clone().add(V3(0, .05, 0)) }); const H = hd5(c.r);
    frameCam(cam, k, [H.x, H.y - .12, H.z], [H.x - .32, H.y - .05, H.z + 1], 1.8, 1.55); cam.userData.focusPt = H.clone(); cam.userData.look = H.clone(); camAlive(cam, T0, .25); } };
} }));
// 1. "…perempuan yang rampas suami dia." — over my shoulder, slow push on her: the woman my mother should have hated
S(st => ({ caption: 'perempuan yang rampas suami dia.', noSafe: true, cine: { fstop: 1.1, flare: () => SC1.lamp, flareGain: .7, streak: .35 }, setup() { const c = kit6(), scene = c.scene, cam = K.camera(34); window.SC1 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setT(hook5('PEREMPUAN YANG', 'RAMPAS SUAMI DIA.', 1), 1);
    poseK(c, T0, { rLook: hd5(c.h), rBrow: -.35 }); const H = hd5(c.r), hh = hd5(c.h);
    cam6(cam, [lerp(hh.x + .68, hh.x + .6, ease(k)), hh.y + .16, lerp(hh.z + 1.05, hh.z + .85, ease(k))], H.clone().add(V3(.05, -.12, 0)), H); camAlive(cam, T0, .2); } };
} }));
// 2. TITLE — "Kononnya Driver Grab. Episod enam. Penamat." — the whole kitchen from the corner: the lamp, the two of us, the back door ajar
S(st => ({ caption: 'Kononnya Driver Grab.', cine: { fstop: 1.4, flare: () => SC2.lamp, flareGain: 1.0, streak: .45, bokehBoost: 2 }, setup() { const c = kit6({ door: .18 }), scene = c.scene, cam = K.camera(40); window.SC2 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Kononnya Driver Grab.'], [8.5, 'Kononnya Driver Grab.<br>Episod 6.'], [9.9, 'Episod 6.<br>Penamat.']]);
    setT(`<div style="position:absolute;top:22%;left:0;right:0;opacity:${sm(T0, 6.1, .5)}"><div style="font-size:.62em;letter-spacing:.32em;color:#f6f0e2">KONONNYA</div><div style="font-size:1.55em;letter-spacing:.03em;color:#ffd24a;margin-top:.1em">DRIVER GRAB</div><div style="font-size:.5em;letter-spacing:.3em;color:#ff5a4a;margin-top:.5em;opacity:${sm(T0, 8.6, .4)}">EPISOD 6</div><div style="font-size:.78em;letter-spacing:.28em;color:#f6f0e2;margin-top:.25em;opacity:${sm(T0, 9.95, .5)}">PENAMAT</div></div>`, 1);
    poseK(c, T0, { rEnv: false }); scene.back.open(.18 + .02 * Math.sin(T0 * .6));
    K.dolly(cam, k, [2.45, 1.85, 2.45], [2.2, 1.72, 2.1], [-.1, 1.0, -.5]); cam.userData.look = V3(-.1, 1.0, -.5); cam.userData.focusPt = V3(0, 1.0, -.3); camAlive(cam, T0, .3); } };
} }));

// ---------- 1993: the secret nikah (sepia) ----------
function nikah6(o = {}) { const scene = nikahRoom(), c = { scene }; c.ts = youngTS(); c.r = rina(); scene.add(c.ts, c.r);
  c.pen = new T.Group(); c.pen.add(K.mesh(new T.CylinderGeometry(.005, .004, .13, 10), K.mat(0x1a1a1c, { metalness: .5, roughness: .3 }))); c.pen.children[0].rotation.x = PI / 2; scene.add(c.pen); return c; }
function poseN(c, T0, o = {}) { const ts = c.ts, r = c.r, cert = c.scene.cert;
  seat6(ts, -.4, -.13, PI, .485); sitLife(ts, T0); seat6(r, .4, -.13, PI, .485); sitLife(r, T0);
  const cp = cert.position.clone(), wr = o.write ?? 1, wob = V3(Math.sin(T0 * 7) * .012 * wr, 0, Math.cos(T0 * 9) * .006 * wr);
  const hp = holdObj(ts, 'armR', cp.clone().add(V3(-.09, .03, .12)).add(wob), c.pen); c.pen.rotation.set(-.5, 0, .5); reach(ts, 'armL', front6(ts, .42, .8, -.2));
  lookAt(ts, o.tsLook || cp, .8); hands6(r, .42, .8, .14, T0 + 2); lookAt(r, o.rLook || cp, .75); P.brows(r, .1); smirk(r, o.rSmile ?? .25, 1);
}
// 3. "Tiga puluh tahun lepas…" — the marriage certificate on a desk in 1993, a pen moving over it; a ring box beside it
S(st => ({ caption: 'Tiga puluh tahun lepas…', filter: SEPIA6, noSafe: true, cine: { fstop: 1.6, bloom: .8 }, setup() { const c = nikah6(), scene = c.scene, cam = K.camera(32); scene.cert.rotation.z = PI + .2;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setT(chip6('KUALA LUMPUR · 1993', sm(T0, 11.2, .5)), 1);
    poseN(c, T0); const cp = c.scene.cert.position.clone();
    cam6(cam, [lerp(-.3, -.36, ease(k)), lerp(1.9, 1.78, ease(k)), lerp(-1.22, -1.1, ease(k))], cp.clone().add(V3(.06, 0, -.02)), cp.clone().add(V3(.02, .03, .03))); camAlive(cam, T0, .15); } };
} }));
// 4. "…ayah kau nikah dengan mak cik. Senyap-senyap." — the two of them side by side at the desk; he signs, she smiles at him
S(st => ({ caption: 'ayah kau nikah dengan mak cik.<br>Senyap-senyap.', filter: SEPIA6, cine: { fstop: 1.4, bloom: .8 }, setup() { const c = nikah6(), scene = c.scene, cam = K.camera(38);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const lk = sm(T0, 14.6, .6); poseN(c, T0, { write: 1 - lk, rLook: c.scene.cert.position.clone().lerp(hd5(c.ts), lk), rSmile: .25 + .2 * lk });
    if (lk > 0) lookAt(c.ts, hd5(c.r), .6 * lk);
    const L = V3(0, 1.22, -.2); K.dolly(cam, k, [.25, 1.55, -2.45], [.15, 1.5, -2.2], L.toArray()); cam.userData.look = L; cam.userData.focusPt = hd5(c.r).lerp(hd5(c.ts), .4); camAlive(cam, T0, .2); } };
} }));
// 5. "Bila arwah tahu… ayah kau ceraikan mak cik." — 1994: my mother at her dresser, the certificate in her hands; she lowers it
S(st => ({ caption: 'Bila arwah tahu…<br>ayah kau ceraikan mak cik.', filter: SEPIA6, noSafe: true, cine: { fstop: 1.3, bloom: .9 }, setup() { const scene = puanSriRoom(), cam = K.camera(36); const ps = puanSri(); scene.add(ps);
  const cert = nikahCert(); cert.rotation.order = 'YXZ'; scene.add(cert); scene.drawer.position.z = -2.25;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(ps); at(ps, -1.0, -1.82, PI); stand(ps, T0, { arms: true });
    const low = es(T0, 18.3, 1.2); const c0 = front6(ps, .36, lerp(1.28, 1.02, low)); reach(ps, 'armL', c0.clone().add(V3(.09, 0, 0))); reach(ps, 'armR', c0.clone().add(V3(-.09, 0, 0)));
    cert.position.copy(c0).add(V3(0, .06, 0)); cert.rotation.set(.35 + .6 * low, PI, 0); lookAt(ps, lerp(0, 1, low) > .5 ? V3(-.6, .96, -2.8) : cert.position, .8); P.brows(ps, -.35 * low);
    cam6(cam, [lerp(.05, -.05, ease(k)), 1.62, lerp(-2.78, -2.7, ease(k))], hd5(ps).lerp(cert.position, .6), cert.position.clone().lerp(hd5(ps), .5 * low)); camAlive(cam, T0, .2); } };
} }));
// 6. "Tapi arwah… tak pernah benci mak cik." — back in the kitchen: Rina, close, the envelope held to her; her eyes fill
S(st => ({ caption: 'Tapi arwah…<br>tak pernah benci mak cik.', cine: { fstop: 1.1, flare: () => SC6.lamp, flareGain: .6, streak: .3 }, setup() { const c = kit6(), scene = c.scene, cam = K.camera(36); window.SC6 = scene; const tr = tear6(scene, c.r, -1);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseK(c, T0, { rBrow: -.45 }); speak(c.r, T0, 20.2, 23.7); tr(T0, sm(T0, 21.5, .8));
    const H = hd5(c.r); frameCam(cam, k, [H.x, H.y - .1, H.z], [H.x + .3, H.y - .02, H.z + 1], 1.65, 1.5); cam.userData.focusPt = H.clone(); cam.userData.look = H.clone(); camAlive(cam, T0, .2); } };
} }));
// 7. "Hah… kenapa?" — me, close: it makes no sense
S(st => ({ caption: 'Hah… kenapa?', cine: { fstop: 1.1, flare: () => SC7.lamp, flareGain: .6, streak: .3 }, setup() { const c = kit6(), scene = c.scene, cam = K.camera(38); window.SC7 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseK(c, T0, { hBrow: .45 * sm(T0, 24.6, .3) }); speak(c.h, T0, 24.95, 25.75); c.h.parts.head.rotation.z += .06 * sm(T0, 24.8, .4);
    const H = hd5(c.h); frameCam(cam, k, [H.x, H.y - .12, H.z], [H.x + .28, H.y - .04, H.z - 1], 1.75, 1.55); cam.userData.focusPt = H.clone(); cam.userData.look = H.clone(); camAlive(cam, T0, .25); } };
} }));

// ---------- 2016: the hospital (sepia) ----------
const PSB = [0, -1.86];
function hosp6(o = {}) { const scene = hospital(o), c = { scene }; c.ps = puanSri(); scene.add(c.ps); if (o.rina !== false) { c.r = rina(); scene.add(c.r); } if (o.ts) { c.ts = tansri(); scene.add(c.ts); } return c; }
function posePS(c, T0, o = {}) { const ps = c.ps; seat6(ps, PSB[0], PSB[1], 0, .76); sitLife(ps, T0, { br: .35 }); P.brows(ps, o.brow ?? -.1); if (o.eyes) eyesShut(ps, o.eyes);
  if (!o.skipHands) hands6(ps, .38, .99, .15, T0); if (o.look) lookAt(ps, o.look, .7); }
function standAt(p, T0, x, z, face, o = {}) { P.reset(p); at(p, x, z, 0); p.rotation.y = yawTo(p, ...face); stand(p, T0, { arms: !!o.arms, sway: .5 }); if (o.look) lookAt(p, o.look, o.lw ?? .75); }
// 8. "Sebelum meninggal… dia bagi mak cik sampul ni." — the hospital at night: my mother, propped up, holds out the envelope to Rina
S(st => ({ caption: 'Sebelum meninggal…<br>dia bagi mak cik sampul ni.', filter: SEPIA6, cine: { fstop: 1.3, flare: () => SC8.lamp, flareGain: .5, bloom: .9 }, setup() { const c = hosp6({ night: true }), scene = c.scene, cam = K.camera(38); window.SC8 = scene;
  const env = oldEnvelope(); env.rotation.order = 'YXZ'; scene.add(env);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const give = es(T0, 27.6, 1.4); scene.monitor(T0);
    posePS(c, T0, { skipHands: true, look: hd5(c.r) }); standAt(c.r, T0, -.95, -1.4, [0, -1.75], { arms: true, look: env.position });
    const ep = V3(-.4, 1.12, -1.62).lerp(V3(-.52, 1.12, -1.62), give); reach(c.ps, 'armL', ep.clone().add(V3(.06, 0, 0))); reach(c.ps, 'armR', front6(c.ps, .36, .99, .15));
    reach(c.r, 'armR', ep.clone().add(V3(-.07, 0, .02)).lerp(LW(c.r, .22, .92, .15), 1 - give)); reach(c.r, 'armL', LW(c.r, -.22, .92, .12)); speak(c.ps, T0, 28.2, 29.4);
    env.position.copy(ep).add(V3(0, .04, 0)); env.rotation.set(-.2, -PI / 2, 0);
    const L = V3(-.45, 1.32, -1.75); K.dolly(cam, k, [1.55, 1.65, 1.25], [1.35, 1.6, .95], L.toArray()); cam.userData.look = L; cam.userData.focusPt = ep; camAlive(cam, T0, .2); } };
} }));
// 9. "Bagi pada Haziq bila dia tiga puluh." — the envelope between their hands: "Untuk anakku, Haziq"
S(st => ({ caption: 'Bagi pada Haziq… bila dia tiga puluh.', filter: SEPIA6, noSafe: true, cine: { fstop: 1.8, flare: () => SC9.lamp, flareGain: .4, bloom: .9 }, setup() { const c = hosp6({ night: true }), scene = c.scene, cam = K.camera(30); window.SC9 = scene;
  const env = oldEnvelope(); env.rotation.order = 'YXZ'; scene.add(env);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.monitor(T0); posePS(c, T0, { skipHands: true, look: env.position }); standAt(c.r, T0, -.95, -1.4, [0, -1.75], { arms: true, look: env.position });
    const ep = V3(-.5, 1.12, -1.62); reach(c.ps, 'armL', ep.clone().add(V3(.13, 0, 0))); reach(c.ps, 'armR', front6(c.ps, .36, .99, .15)); reach(c.r, 'armR', ep.clone().add(V3(-.14, 0, .02))); reach(c.r, 'armL', LW(c.r, -.22, .92, .12));
    env.position.copy(ep).add(V3(0, .05, 0)); env.rotation.set(-1.05, .15, 0);
    env.updateMatrixWorld(true); const F = env.localToWorld(V3(0, 0, .002)); frameCam(cam, k, F.toArray(), env.localToWorld(V3(.02, .25, 1)).toArray(), .78, .66); cam.userData.focusPt = F; cam.userData.look = F; camAlive(cam, T0, .1); } };
} }));
// 10. "Dan Rina… selamatkan anak kau." — close on my mother: she holds Rina's hand and asks it of her
S(st => ({ caption: 'Dan Rina…<br>selamatkan anak kau.', filter: SEPIA6, noSafe: true, cine: { fstop: 1.2, flare: () => SC10.lamp, flareGain: .5, bloom: .9 }, setup() { const c = hosp6({ night: true }), scene = c.scene, cam = K.camera(36); window.SC10 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.monitor(T0); posePS(c, T0, { skipHands: true, look: hd5(c.r), brow: -.3 }); standAt(c.r, T0, -.9, -1.4, [0, -1.3], { arms: true, look: hd5(c.ps) }); P.brows(c.r, -.4);
    const hp = V3(-.48, 1.06, -1.66); reach(c.ps, 'armL', hp.clone().add(V3(.05, 0, 0))); reach(c.ps, 'armR', front6(c.ps, .36, .99, .12)); reach(c.r, 'armR', hp.clone().add(V3(-.04, .02, .02))); reach(c.r, 'armL', LW(c.r, -.22, .92, .12));
    speak(c.ps, T0, 32.6, 35.0); const H = hd5(c.ps); frameCam(cam, k, [H.x, H.y - .1, H.z], [H.x - .55, H.y, H.z + 1], 2.0, 1.8); cam.userData.focusPt = H.clone(); cam.userData.look = H.clone(); camAlive(cam, T0, .15); } };
} }));
// 11. "Mak meninggal dua puluh lima Disember. Pukul sembilan malam." — the wall: the calendar on the 25th, then up to the clock at nine
S(st => ({ caption: 'Mak meninggal 25 Disember.<br>Pukul sembilan malam.', filter: SEPIA6, noSafe: true, cine: { fstop: 1.6, bloom: .9 }, setup() { const c = hosp6({ night: true, rina: false }), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.monitor(T0); posePS(c, T0, { eyes: .12, brow: 0 }); scene.clock(20, 59 + sm(T0, 37.7, .25));
    const u = es(T0, 37.3, 1.0), L = V3(-2.94, 1.55, -.45).lerp(V3(-2.94, 2.2, -.9), u); cam6(cam, [-1.75 + .06 * k, lerp(1.45, 1.8, u), lerp(.35, .1, u)], L, L); camAlive(cam, T0, .15); } };
} }));
// 12. "Wasiat tu… sign pagi tu." — the same room that morning, sunlit: her hand signs the will on the bed table
S(st => ({ caption: 'Wasiat tu… sign pagi tu.', filter: SEPIA6, noSafe: true, cine: { fstop: 1.6, bloom: 1.0, flare: () => V3(4, 2.2, -.8), flareGain: .5 }, setup() { const c = hosp6({ rina: false }), scene = c.scene, cam = K.camera(34);
  const pg = wasiatPage(); pg.rotation.order = 'YXZ'; scene.add(pg); const pen = new T.Group(); pen.add(K.mesh(new T.CylinderGeometry(.005, .004, .13, 10), K.mat(0x1a1a1c, { metalness: .5, roughness: .3 }))); pen.children[0].rotation.x = PI / 2; scene.add(pen);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.monitor(T0); const pc = V3(-.02, 1.037, -1.38); pg.position.copy(pc); pg.rotation.set(-PI / 2, .15, 0); pg.hl(0);
    posePS(c, T0, { skipHands: true, look: pc }); const wob = V3(Math.sin(T0 * 6) * .02, 0, Math.cos(T0 * 8.5) * .006); holdObj(c.ps, 'armR', pc.clone().add(V3(.24, .05, .08)).add(wob), pen); pen.rotation.set(-.6, .2, .4); reach(c.ps, 'armL', pc.clone().add(V3(-.16, .02, .02)));
    frameCam(cam, k, [pc.x + .02, pc.y + .02, pc.z + .04], [pc.x - .05, pc.y + .85, pc.z + .32], .85, .74); cam.userData.focusPt = pc.clone().add(V3(.04, .02, .08)); cam.userData.look = pc.clone(); camAlive(cam, T0, .12); } };
} }));
// 13. "Yang palsu… sijil kematian Firdaus." — Firdaus at night, alone with a laptop: the 25 on her death certificate becomes a 24
function firdausDesk() { const scene = nightRoom({ who: 'firdaus' }); const desk = new T.Group(); desk.position.set(-1.2, 0, -1.5); scene.add(desk); const wd = K.mat(0x1a1412, { roughness: .4 });
  desk.add(K.mesh(new T.BoxGeometry(1.3, .04, .65), wd, 0, .74, 0)); for (const x of [-.6, .6]) desk.add(K.mesh(new T.BoxGeometry(.04, .72, .6), wd, x, .36, 0));
  const lap = new T.Group(); lap.position.set(0, .76, -.05); desk.add(lap); lap.add(K.mesh(new T.BoxGeometry(.34, .015, .24), K.mat(0x9aa0a8, { metalness: .8, roughness: .3 }), 0, .008, 0));
  const lid = new T.Group(); lid.position.set(0, .015, -.12); lid.rotation.x = -.25; lap.add(lid); lid.add(K.mesh(new T.BoxGeometry(.34, .23, .01), K.mat(0x9aa0a8, { metalness: .8, roughness: .3 }), 0, .115, -.005));
  const tex = editorTex(42.7); const scr = new T.Mesh(new T.PlaneGeometry(.31, .2), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.set(0, .118, .001); lid.add(scr); scene.lapTex = tex; scene.screen = scr;
  const gl = new T.PointLight(0x9ac0ff, 2.2, 2.2, 1.6); gl.position.set(0, .25, .25); lap.add(gl);
  desk.add(K.mesh(new T.CylinderGeometry(.04, .035, .1, 16), K.mat(0x2a2a2e), .45, .81, -.1)); desk.add(K.mesh(new T.BoxGeometry(.22, .01, .3), K.mat(0xf2ede2), -.42, .765, .05));
  const ch = officeChair(false); ch.position.set(0, 0, .62); ch.rotation.y = PI; desk.add(ch); scene.chair = ch; scene.desk = desk; return scene; }
S(st => ({ caption: 'Yang palsu…<br>sijil kematian Firdaus.', noSafe: true, cine: { fstop: 1.2, bokehBoost: 2.5 }, setup() { const scene = firdausDesk(), cam = K.camera(34); const f = firdaus(); seatIn(scene.chair, f); scene.chair.top.rotation.y = 0;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.lapTex.draw(T0); P.reset(f); K.sit(f); f.position.y = f.baseY; life(f, T0, { look: .006 }); blink(f, T0);
    scene.screen.updateMatrixWorld(true); const S0 = scene.screen.localToWorld(V3(0, 0, 0)); reach(f, 'armR', S0.clone().add(V3(-.15, -.11, .12))); reach(f, 'armL', S0.clone().add(V3(.15, -.11, .13))); lookAt(f, S0, .9); smirk(f, .5 * sm(T0, 43.2, .5), 1); P.brows(f, -.15);
    const u = es(T0, 43.0, 1.0), sh = LW(f, .55, 2.05, -.75); cam6(cam, sh.clone().lerp(S0.clone().add(V3(.3, .05, .35)), u * .0).add(V3(.05, 0, 0)), S0.clone().lerp(hd5(f), u * .55), S0.clone().lerp(hd5(f), u)); camAlive(cam, T0, .15); } };
} }));
// 14. "Saksi wasiat tu dua orang. Rina… dan ayah." — that morning: Rina on one side of the bed, my father on the other; the focus moves from her to him
S(st => ({ caption: 'Saksi wasiat tu dua orang.<br>Rina… dan ayah.', filter: SEPIA6, cine: { fstop: 1.2, bloom: 1.0, flare: () => V3(4, 2.2, -.8), flareGain: .5 }, setup() { const c = hosp6({ ts: true }), scene = c.scene, cam = K.camera(40);
  const pg = wasiatPage(); pg.rotation.order = 'YXZ'; scene.add(pg); pg.position.set(-.02, 1.037, -1.38); pg.rotation.set(-PI / 2, .15, 0);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.monitor(T0); const u = sm(T0, 47.3, .7), w = sm(T0, 46.3, .6);
    posePS(c, T0, { look: hd5(c.r).lerp(hd5(c.ts), u) }); standAt(c.r, T0, -.56, -.05, [0, -1.86], { look: pg.position.clone().lerp(hd5(c.ps), .5) }); standAt(c.ts, T0, .58, -.02, [0, -1.86], { look: pg.position });
    const L = hd5(c.r).lerp(hd5(c.ts), u).add(V3(0, -.15, 0)); cam6(cam, [lerp(-.72, -.66, ease(k)), 1.72, lerp(-2.45, -2.38, ease(k))], L); cam.userData.focusPt = hd5(c.r).lerp(hd5(c.ts), u).lerp(pg.position, (1 - w) * .4); camAlive(cam, T0, .2); } };
} }));

// ---------- the kitchen again ----------
// 15. "Cawan kedua tu?" — the two cups on her table, steam still rising from both
S(st => ({ caption: 'Cawan kedua tu?', noSafe: true, cine: { fstop: 1.6, flare: () => SC15.lamp, flareGain: .8, streak: .35 }, setup() { const c = kit6(), scene = c.scene, cam = K.camera(34); window.SC15 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseK(c, T0, { rEnv: false }); const c0 = scene.cups[0].position, c1 = scene.cups[1].position;
    cam6(cam, [lerp(.95, .88, k), .99, lerp(-.02, -.08, k)], [c0.x + .1, .83, c0.z + .03], V3(c0.x, .84, c0.z).lerp(V3(c1.x, .84, c1.z), es(T0, 49.1, .6))); camAlive(cam, T0, .15); } };
} }));
// 16. "Ayah kau baru keluar…" — Rina looks past me, toward the back door
S(st => ({ caption: '"Ayah kau baru keluar…"', cine: { fstop: 1.1, flare: () => SC16.lamp, flareGain: .6, streak: .3 }, setup() { const c = kit6({ door: .25 }), scene = c.scene, cam = K.camera(36); window.SC16 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const u = es(T0, 50.15, .6); poseK(c, T0, { rEnv: false, rLook: hd5(c.h).lerp(V3(3, 1.4, 1.7), u), hLook: hd5(c.r).lerp(V3(3, 1.2, 1.7), sm(T0, 51.0, .5)) }); speak(c.r, T0, 50.2, 51.4);
    const H = hd5(c.r); frameCam(cam, k, [H.x + .05, H.y - .12, H.z], [H.x + .5, H.y - .02, H.z + 1], 1.65, 1.5); cam.userData.focusPt = H.clone(); cam.userData.look = H.clone(); camAlive(cam, T0, .2); } };
} }));
// 17. "…pintu belakang." — the back door, ajar and still swinging; out in the dark yard, a car's tail lights pull away
S(st => ({ caption: '"…pintu belakang."', noSafe: true, cine: { fstop: 1.0, bokehBoost: 3, flare: () => SC17.yardLamp, flareGain: .8, streak: .5 }, setup() { const c = kit6(), scene = c.scene, cam = K.camera(38); window.SC17 = scene; scene.tailT0 = 51.5;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseK(c, T0, { rEnv: false, rLook: V3(3, 1.4, 1.7), hLook: V3(3, 1.2, 1.7) }); scene.back.open(.98 - .1 * Math.sin((T0 - 51.6) * 2.2) * Math.exp(-(T0 - 51.6) * .8)); scene.tail(T0);
    cam6(cam, [lerp(1.0, 1.25, ease(k)), 1.35, lerp(1.55, 1.65, ease(k))], [4.2, 1.0, 1.6], V3(3.05, 1.1, 1.7)); camAlive(cam, T0, .25); } };
} }));
