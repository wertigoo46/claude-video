
// ================= Kononnya Driver Grab — Episod 1 shots =================
const at = (p, x, z, ry = 0, y = 0) => { p.position.set(x, y, z); p.rotation.y = ry; p.baseY = y; return p; };
const yawTo = (p, x, z) => Math.atan2(x - p.position.x, z - p.position.z);
const camTo = (cam, p, l) => { cam.position.set(...p); cam.lookAt(...l); };
function holdObj(p, arm, w, obj, off) { reach(p, arm, w); const hp = handAt(p, arm, p.parts[arm].userData.bend); obj.position.copy(hp); if (off) obj.position.add(off); return hp; }
const LW = (p, x, y, z) => { p.updateMatrixWorld(true); return p.localToWorld(V3(x, y, z)); };
/** standing guests at [x, z] spots, each turned toward (lx, lz) */
function standGuests(scene, spots, seed, lx = 0, lz = 0) { return spots.map(([x, z], i) => { const g = guest(seed + i); scene.add(g); at(g, x, z); g.rotation.y = yawTo(g, lx, lz); g.ry0 = g.rotation.y; return g; }); }
/** everyone round the tables, seated; ladies lose the standing kain (legs take its colour) */
function fillTables(scene, idx, n = 5, seed = 40) { const all = []; idx.forEach((ti, k) => all.push(...seatGuests(scene, scene.tables[ti], n, seed + k * 11))); all.forEach(g => { if (g.kain) g.kain.visible = false; }); return all; }
function seatedPose(g, T0, i, lk = 0, look) { P.reset(g); K.sit(g); g.position.y = g.baseY; const s = g.scale.x;
  const fw = V3(Math.sin(g.rotation.y), 0, Math.cos(g.rotation.y)), sd = V3(Math.cos(g.rotation.y), 0, -Math.sin(g.rotation.y));
  for (const [arm, sx] of [['armL', -1], ['armR', 1]]) reach(g, arm, g.position.clone().setY(.8 * s).addScaledVector(fw, .36 * s).addScaledVector(sd, sx * .16 * s));
  if (look !== undefined) g.parts.head.rotation.y = clamp(look - g.rotation.y, -1, 1) * .8;
  if (lk) laugh(g, T0, i * 1.7, lk); }
const sparkle = (scene) => { const s = glowSprite(.16, '255,255,255', 0); scene.add(s); return (pos, k, T0) => { s.position.copy(pos); s.material.opacity = k * (.6 + .4 * Math.sin(T0 * 14)); s.scale.setScalar(.1 + .08 * k * Math.abs(Math.sin(T0 * 7))); }; };
/** wet patch on Haziq's shirt (grows k 0..1) */
function wetRig(h) { const m = new T.MeshStandardMaterial({ color: 0x3e6a92, transparent: true, opacity: .55, roughness: .15, depthWrite: false }); const g = new T.Group(); h.add(g);
  const a = new T.Mesh(new T.CircleGeometry(.13, 28), m); a.position.set(-.02, 1.2, .158); g.add(a); const b2 = new T.Mesh(new T.CircleGeometry(.07, 20), m); b2.position.set(.08, 1.08, .158); g.add(b2);
  const dr = []; for (let i = 0; i < 3; i++) { const d = new T.Mesh(new T.PlaneGeometry(.025, .14), m); d.position.set(-.08 + i * .07, 1.02, .158); g.add(d); dr.push(d); }
  return k => { g.visible = k > .01; const s = Math.max(.01, k); a.scale.set(s, s * 1.15, 1); b2.scale.setScalar(Math.max(.01, k * 1.1 - .1)); dr.forEach((d, i) => { const q = clamp(k * 1.4 - .3 - i * .1); d.scale.set(1, Math.max(.01, q), 1); d.position.y = 1.08 - .07 * q; }); }; }
const incomingTex = () => screenTex((g, T0) => { bgGrad(g, '#1a2230', '#0a0e16'); statusBar(g, '10:52');
  g.fillStyle = 'rgba(255,255,255,.65)'; g.textAlign = 'center'; g.font = '500 34px Inter, Arial'; g.fillText('Panggilan masuk', SCW / 2, 210);
  g.fillStyle = '#fff'; g.font = '800 58px Inter, Arial'; g.fillText('Pn. Rina', SCW / 2, 300); g.font = '500 30px Inter, Arial'; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText('Setiausaha · Teraju Holdings', SCW / 2, 350);
  rr(g, SCW / 2 - 90, 420, 180, 180, 90, '#d8b060'); g.fillStyle = '#16120e'; g.font = '900 84px Inter, Arial'; g.fillText('TH', SCW / 2, 540);
  const p = .5 + .5 * Math.sin(T0 * 7); phoneIcon(g, 160, 960, 62, '#e8483a'); phoneIcon(g, 440, 960, 62 + 8 * p, '#2fbf5a'); g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '500 28px Inter, Arial'; g.fillText('Tolak', 160, 1060); g.fillText('Jawab', 440, 1060); g.textAlign = 'left'; });

// 0. COLD OPEN — "Malam tu… diorang panggil aku driver Grab." — the ballroom laughs at him; he just stands there
S(st => ({ caption: 'Malam tu…', setup() {
  const scene = dewan(), cam = K.camera(40), h = haziq(), f = firdaus(), a = aina(); scene.add(h, f, a); at(h, 0, 3);
  at(f, .95, 1.75); f.rotation.y = yawTo(f, 0, 3); at(a, 1.75, 1.35); a.rotation.y = yawTo(a, 0, 3);
  const gs = standGuests(scene, [[-1.0, 1.6], [-1.8, 1.0], [-.3, .9], [2.5, .7], [-2.6, .3]], 60, 0, 3), seated = fillTables(scene, [0, 1, 3, 4], 5, 80);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Malam tu…'], [2.9, 'Malam tu… diorang panggil aku<br>driver Grab.']]);
    setT(`<div style="position:absolute;top:10%;left:0;right:0"><div style="font-size:.5em;letter-spacing:.2em;color:#f6f0e2">MALAM TU… DIORANG PANGGIL AKU</div><div style="font-size:1.4em;letter-spacing:.04em;color:#ffd24a;margin-top:.2em">“DRIVER GRAB”</div></div>`, 1 - smooth((t - 5.4) / .4));
    P.reset(h); P.idle(h, T0, .02); h.parts.head.rotation.y = 0; P.brows(h, -.15);
    [f, a, ...gs].forEach((g, i) => { P.reset(g); laugh(g, T0, i * 1.3, .9); });
    reach(f, 'armR', V3(0, 1.45, 4.2)); reach(gs[0], 'armR', V3(0, 1.4, 4)); reach(gs[3], 'armL', V3(0, 1.4, 4));
    seated.forEach((g, i) => seatedPose(g, T0, i, .8, yawTo(g, 0, 3)));
    K.dolly(cam, k, [.35, 1.62, 6.6], [.25, 1.6, 5.9], [0, 1.45, 2.4]); } };
} }));
// 1. "Diorang tak tahu… gaji diorang, aku yang bayar." — close on him; a small smile
S(st => ({ caption: 'Diorang tak tahu…', setup() {
  const scene = dewan(), cam = K.camera(30), h = haziq(), f = firdaus(); scene.add(h, f); at(h, 0, 3); at(f, 1.1, 1.2); f.rotation.y = yawTo(f, 0, 3);
  const gs = standGuests(scene, [[-1.2, 1.0], [-.5, .4], [1.9, .3]], 60, 0, 3);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Diorang tak tahu…'], [8.55, 'Diorang tak tahu…<br>gaji diorang, aku yang bayar.']]);
    P.reset(h); P.idle(h, T0, .01); h.parts.head.rotation.y = -.04; const sm = smooth((T0 - 10.7) / .5); smirk(h, .55 * sm, 1); P.brows(h, .15 * sm);
    [f, ...gs].forEach((g, i) => { P.reset(g); laugh(g, T0, i * 1.1, .8); });
    if (T0 > 8.7) setT(chip('GAJI DIORANG… AKU YANG BAYAR', smooth((T0 - 8.75) / .3), 13, '#ffd24a'), 1);
    K.dolly(cam, k, [.15, 1.72, 5.6], [.1, 1.72, 5.1], [0, 1.6, 3]); } };
} }));
// 2. TITLE — the hotel at night
S(st => ({ caption: 'Kononnya Driver Grab.', setup() {
  const scene = hotelLuar(), cam = K.camera(44), b = bmw5(); scene.add(b); b.position.set(5.2, 0, -3.3); b.rotation.y = -PI / 2;
  const w = bmw5(0xf2f2f4, true); scene.add(w); w.position.set(12, 0, 4.2); w.rotation.y = PI;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Kononnya Driver Grab.'], [17.1, 'Kononnya Driver Grab.<br>Episod 1.']]);
    const o = smooth((T0 - 13.8) / .5);
    setT(`<div style="position:absolute;top:30%;left:0;right:0;opacity:${o}"><div style="font-size:.62em;letter-spacing:.32em;color:#f6f0e2">KONONNYA</div><div style="font-size:1.55em;letter-spacing:.03em;color:#ffd24a;margin-top:.1em">DRIVER GRAB</div><div style="font-size:.5em;letter-spacing:.3em;color:#ff5a4a;margin-top:.5em;opacity:${smooth((T0 - 17.1) / .4)}">EPISOD 1</div></div>`, 1 - smooth((t - 7.5) / .4));
    K.dolly(cam, k, [1.5, 7.5, 17], [.8, 4.2, 12], [0, 3.6, -6]); } };
} }));
// 3. "Reunion kelas. Sepuluh tahun. Aku datang… naik Myvi lama." — the old silver Myvi pulls up under the canopy, past the BMW
S(st => ({ caption: 'Reunion kelas. Sepuluh tahun.', setup() {
  const scene = hotelLuar(), cam = K.camera(42), m = myvi(), b = bmw5(); scene.add(m, b); b.position.set(4.4, 0, -3.3); b.rotation.y = -PI / 2;
  const w = bmw5(0xf2f2f4, true); scene.add(w); w.position.set(12, 0, 4.2); w.rotation.y = PI;
  const gs = standGuests(scene, [[-1.2, -5.2], [-.5, -5.5]], 120, 0, -2); gs.forEach(g => g.rotation.y = -.6);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Reunion kelas. Sepuluh tahun.'], [25.2, 'Aku datang… naik Myvi lama.']]);
    const u = clamp((T0 - 21.2) / 6.2), e = 1 - Math.pow(1 - u, 2.2), x = lerp(-15, -.6, e); m.position.set(x, 0, -3.2); m.rotation.y = PI / 2;
    const v = (1 - u) * 2.2 * 6.2 / 6.2; m.children[0].wheels.forEach(wh => wh.rotation.z -= v * .06 * (u < 1 ? 1 : 0));
    gs.forEach((g, i) => { P.reset(g); P.idle(g, T0 + i, .1); g.parts.head.rotation.y = clamp(yawTo(g, x, -3.2) - g.rotation.y, -1, 1) * .7; });
    if (T0 > 23.4 && T0 < 25.2) setT(chip('REUNION · 10 TAHUN', smooth((T0 - 23.45) / .3) * (1 - smooth((T0 - 24.9) / .3)), 13, '#d8b060'), 1);
    if (T0 > 27.8) setT(nameTag('MYVI LAMA', smooth((T0 - 27.85) / .3), 50, 30), 1);
    const lx = lerp(-6, -.6, smooth(u)); camTo(cam, [lerp(3.2, 2.8, k), 1.7, lerp(6.4, 6.0, k)], [lx, .9, -3.3]); } };
} }));
// 4. "Firdaus terus jerit, 'Eh, Haziq! Masih bawak Grab ke?'" — on the stage, mic in hand, pointing at the door
S(st => ({ caption: 'Firdaus terus jerit,', setup() {
  const scene = dewan(), cam = K.camera(38), f = firdaus(), a = aina(); scene.add(f, a); at(f, .9, -6.25, 0, .45); at(a, 2.0, -5.0); a.rotation.y = -.3;
  const mic = new T.Group(); scene.add(mic); mic.add(cyl(.022, .016, .2, 0x1a1a1e, 0, .1, 0, 16)); mic.add(K.mesh(new T.SphereGeometry(.04, 20, 14), K.mat(0x8a8e94, { metalness: .8, roughness: .35 }), 0, .21, 0));
  const seated = fillTables(scene, [8, 9], 5, 140);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Firdaus terus jerit,'], [31.6, '"Eh, Haziq!<br>Masih bawak Grab ke?"']]);
    P.reset(f); const talking = T0 > 31.7 && T0 < 35.2; if (talking) mouthOf(f, T0); else f.parts.mouth.scale.set(1.2, 1.8, 1);
    smirk(f, .6, -1); P.brows(f, .25); f.parts.head.rotation.x = -.05;
    const mp = LW(f, -.12, 1.42, .34); holdObj(f, 'armL', mp, mic); mic.rotation.set(.35, 0, -.15);
    const pr = T0 > 31.9 ? smooth((T0 - 31.9) / .35) : 0; reach(f, 'armR', LW(f, lerp(.42, .55, pr), lerp(.95, 1.62, pr), lerp(.12, 1.2, pr)));
    P.reset(a); laugh(a, T0, .5, smooth((T0 - 33.6) / .3) * .7);
    seated.forEach((g, i) => seatedPose(g, T0, i, T0 > 33.8 ? .7 : 0, 0));
    if (T0 > 29.8) setT(nameTag('FIRDAUS · KETUA KELAS', smooth((T0 - 29.85) / .3), 50, 20), 1);
    K.dolly(cam, k, [1.55, 1.85, -2.6], [1.4, 1.88, -3.1], [.9, 1.85, -6.2]); } };
} }));
// 5. "Satu dewan… ketawa." — the whole ballroom turns and laughs at the man by the door
S(st => ({ caption: 'Satu dewan… ketawa.', setup() {
  const scene = dewan(), cam = K.camera(48), h = haziq(); scene.add(h); at(h, 0, 7.6, PI);
  const seated = fillTables(scene, [0, 1, 2, 3, 4, 5, 6, 7], 5, 200), gs = standGuests(scene, [[-1.4, 2.2], [1.2, 1.6], [-.4, 0], [2.0, 3.6], [-2.2, 4.4]], 230, 0, 7.6);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(h); h.parts.head.rotation.x = .08;
    seated.forEach((g, i) => seatedPose(g, T0, i, .95, yawTo(g, 0, 7.6))); gs.forEach((g, i) => { P.reset(g); laugh(g, T0, i * 2, 1); });
    reach(gs[0], 'armR', V3(0, 1.5, 9)); reach(gs[1], 'armL', V3(0, 1.5, 9));
    K.dolly(cam, k, [0, 4.2, -5.2], [0, 3.7, -3.6], [0, 1.1, 7.2]); } };
} }));
// 6. "Tapi yang paling sakit… bukan dia." — his eyes slide away from the stage
S(st => ({ caption: 'Tapi yang paling sakit…', setup() {
  const scene = dewan(), cam = K.camera(32), h = haziq(); scene.add(h); at(h, 0, 7.6, PI);
  const gs = standGuests(scene, [[-1.6, 4.6], [1.4, 4.2]], 260, 0, 7.6);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Tapi yang paling sakit…'], [43.3, 'Tapi yang paling sakit…<br>bukan dia.']]);
    P.reset(h); P.idle(h, T0, 0); h.parts.head.rotation.y = -.28 * smooth((T0 - 43.4) / .6); P.brows(h, -.35);
    h.parts.eyes.forEach(e => { e.position.x += 0; }); gs.forEach((g, i) => { P.reset(g); laugh(g, T0, i, .5); });
    K.dolly(cam, k, [-.3, 1.72, 5.0], [-.25, 1.72, 5.45], [0, 1.62, 7.6]); } };
} }));
// 7. "Aina. Bekas kekasih aku. Sekarang… tunang Firdaus." — she turns; Firdaus steps in beside her; the ring
S(st => ({ caption: 'Aina.', setup() {
  const scene = dewan(), cam = K.camera(34), a = aina(), f = firdaus(); scene.add(a, f); at(a, -1.0, 2.0, PI); at(f, .6, 2.6);
  const sp = sparkle(scene), seated = fillTables(scene, [0, 1], 5, 300);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Aina.'], [46.7, 'Aina. Bekas kekasih aku.'], [49.4, 'Sekarang… tunang Firdaus.']]);
    P.reset(a); a.rotation.y = lerp(PI + .3, .25, smooth((T0 - 44.8) / 1.0)); a.parts.head.rotation.y = -.2 * (1 - smooth((T0 - 45.3) / .8)); smirk(a, .25 * smooth((T0 - 47) / .6), 1); a.parts.head.rotation.x = -.06;
    const fw = smooth((T0 - 49.6) / 1.1); P.reset(f); at(f, lerp(.6, -.25, fw), lerp(2.6, 2.15, fw)); f.rotation.y = lerp(-1.2, .15, fw); if (fw > 0 && fw < 1) K.walk(f, T0 * 7, .35); smirk(f, .5 * fw, -1);
    const rg = smooth((T0 - 50.7) / .5); if (rg > 0) { reach(a, 'armL', LW(a, lerp(-.36, -.12, rg), lerp(.75, 1.2, rg), lerp(.05, .3, rg))); a.updateMatrixWorld(true); const rp = new T.Vector3(); a.ring.getWorldPosition(rp); sp(rp, rg, T0); } else sp(V3(0, -5, 0), 0, T0);
    seated.forEach((g, i) => seatedPose(g, T0, i, 0, yawTo(g, -1, 2)));
    if (T0 > 45.0) setT(nameTag('AINA', smooth((T0 - 45.05) / .3), 30, 24) + (T0 > 50.8 ? chip('TUNANG FIRDAUS', smooth((T0 - 50.85) / .3), 13, '#ff5a4a') : T0 > 46.9 ? chip('BEKAS KEKASIH', smooth((T0 - 46.95) / .3) * (1 - smooth((T0 - 49.3) / .3)), 13, '#f2c66a') : ''), 1);
    K.dolly(cam, k, [-.55, 1.72, 6.0], [-.6, 1.7, 5.2], [-.6, 1.5, 2.1]); } };
} }));
// 8. "Dia pandang jam murah aku…" — the cheap plastic watch
S(st => ({ caption: 'Dia pandang jam murah aku…', setup() {
  const scene = dewan(), cam = K.camera(26), h = haziq(); scene.add(h); at(h, 0, 6, PI);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(h); h.parts.armL.rotation.x = -.35; h.parts.armL.rotation.z = -.08;
    h.updateMatrixWorld(true); const wp = new T.Vector3(); h.watch.getWorldPosition(wp);
    const c = V3(wp.x + lerp(.85, .72, k), wp.y + .3, wp.z - lerp(.75, .62, k)); cam.position.copy(c); cam.lookAt(wp.x, wp.y - .01, wp.z); } };
} }));
// 9. "…dan senyum. Sinis." — Aina, close: the slow sly smile
S(st => ({ caption: '…dan senyum.', setup() {
  const scene = dewan(), cam = K.camera(28), a = aina(); scene.add(a); at(a, 0, 0, .15);
  const gs = standGuests(scene, [[1.2, -1.6], [-1.4, -2.2]], 330, 0, 2);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '…dan senyum.'], [58.2, '…dan senyum. Sinis.']]);
    P.reset(a); const s1 = smooth((T0 - 56.4) / .6), s2 = smooth((T0 - 58.3) / .4); smirk(a, .45 * s1 + .55 * s2, 1); a.parts.head.rotation.set(-.05 - .06 * s2, .05, .06 * s2); a.parts.eyes.forEach(e => e.position.y = .25 - .012 * (1 - s1));
    gs.forEach((g, i) => { P.reset(g); P.idle(g, T0 + i, .2); });
    K.dolly(cam, k, [.1, 1.8, 2.45], [.06, 1.78, 2.05], [0, 1.72, 0]); } };
} }));
// 10. "Firdaus campak kunci BMW dia. 'Nah. Tolong parkingkan. Nanti aku tip.'" — the toss, the catch
S(st => ({ caption: 'Firdaus campak kunci BMW dia.', setup() {
  const scene = dewan(), cam = K.camera(40), h = haziq(), f = firdaus(), a = aina(); scene.add(h, f, a); at(h, -.85, 1, PI / 2); at(f, .85, 1, -PI / 2); at(a, 1.45, -.15, -PI / 2 - .5);
  const key = bmwKey(); scene.add(key); const gs = standGuests(scene, [[2.4, -.6], [-.4, -1.2], [2.6, 1.6]], 360, 0, 1);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Firdaus campak kunci BMW dia.'], [63.3, '"Nah. Tolong parkingkan."'], [66.4, '"Nah. Tolong parkingkan.<br>Nanti aku tip."']]);
    P.reset(h); P.reset(f); P.reset(a); smirk(f, .7, -1); P.brows(f, .2); laugh(a, T0, 1, T0 > 64 ? .45 : .15);
    gs.forEach((g, i) => { P.reset(g); laugh(g, T0, i * 2, T0 > 66.6 ? .8 : .2); });
    // Firdaus: show the key, wind back, underhand toss (release 61.72)
    const u1 = smooth((T0 - 61.1) / .3), u2 = smooth((T0 - 61.45) / .27);
    const fl = V3(lerp(lerp(.3, .32, u1), .22, u2), lerp(lerp(1.15, .9, u1), 1.3, u2), lerp(lerp(.3, -.12, u1), .5, u2));
    const rel = 61.72, catchT = 62.3, hp = LW(h, .2, 1.22, .42);
    if (T0 < rel) { holdObj(f, 'armR', LW(f, fl.x, fl.y, fl.z), key, V3(0, .05, 0)); key.rotation.set(-.3, -PI / 2, .2 + u2 * 1.2); }
    else { reach(f, 'armR', LW(f, .2, lerp(1.3, 1.0, smooth((T0 - rel) / .6)), lerp(.5, .3, smooth((T0 - rel) / .6)))); }
    const fr = LW(f, .22, 1.3, .5);
    if (T0 >= rel && T0 < catchT) { const q = (T0 - rel) / (catchT - rel); key.position.lerpVectors(fr, hp, q); key.position.y += Math.sin(PI * q) * .38; key.rotation.set(q * 7, q * 4, q * 2); }
    const cr = smooth((T0 - 61.95) / .3); if (T0 > 61.95) { const hh = holdObj(h, 'armR', LW(h, .2, lerp(.95, 1.18, cr), lerp(.2, .38, cr)), new T.Object3D()); if (T0 >= catchT) { key.position.copy(hh).add(V3(.06, .02, 0)); key.rotation.set(-.4, PI / 2, -.3); } }
    if (T0 > 63.4 && T0 < 67.8) mouthOf(f, T0); if (T0 > 64.7) reach(f, 'armL', LW(f, -.5, 1.35, .45));
    h.parts.head.rotation.x = .05; P.brows(h, -.1);
    K.dolly(cam, k, [2.35, 1.8, 2.3], [2.15, 1.78, 2.05], [-.3, 1.3, .9]); } };
} }));
// 11. "Aku ambil kunci tu." — the key in his hand: the roundel
S(st => ({ caption: 'Aku ambil kunci tu.', setup() {
  const scene = dewan(), cam = K.camera(28), h = haziq(), key = bmwKey(); scene.add(h, key); at(h, 0, 4, 0);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(h); const hp = holdObj(h, 'armR', LW(h, .1, 1.2, .4), key, V3(-.02, .08, .07)); key.rotation.set(-.15, -.25, .12);
    camTo(cam, [hp.x - .02 + .1 * k, hp.y + .14, hp.z + lerp(.75, .55, k)], [hp.x - .02, hp.y + .07, hp.z]); } };
} }));
// 12. "Aku tak marah. Sebab aku tahu satu benda… yang diorang tak tahu." — he walks out, calm; they are still laughing
S(st => ({ caption: 'Aku tak marah.', setup() {
  const scene = dewan(), cam = K.camera(38), h = haziq(), key = bmwKey(); scene.add(h, key);
  const seated = fillTables(scene, [0, 1, 3, 4, 6, 7], 5, 400), gs = standGuests(scene, [[-1.0, .4], [.9, -.3], [1.8, 1.2]], 430, 0, 5);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Aku tak marah.'], [73.0, 'Aku tak marah.<br>Sebab aku tahu satu benda…'], [76.6, '…yang diorang tak tahu.']]);
    const z = lerp(1.8, 6.0, t / 7.7); P.reset(h); at(h, 0, z, 0); K.walk(h, T0 * 5.6, .3); holdObj(h, 'armR', LW(h, .3, .85, .12), key, V3(0, .02, .05)); key.rotation.set(0, 0, .2);
    smirk(h, .45 * smooth((T0 - 76.7) / .6), 1); h.parts.head.rotation.y = 0;
    seated.forEach((g, i) => seatedPose(g, T0, i, .6, yawTo(g, 0, z))); gs.forEach((g, i) => { P.reset(g); laugh(g, T0, i * 1.5, .8); g.rotation.y = yawTo(g, 0, z); });
    camTo(cam, [.35, 1.7, z + 2.9], [0, 1.55, z]); } };
} }));
// 13. "Kat parking, telefon aku berbunyi." — over his shoulder: the phone lights up; the BMW waits nose-in
S(st => ({ caption: 'Kat parking, telefon aku berbunyi.', setup() {
  const scene = hotelLuar(), cam = K.camera(42), h = haziq(), b = bmw5(), m = myvi(); scene.add(h, b, m); b.position.set(9.4, 0, 4.0); b.rotation.y = 0; m.position.set(14.6, 0, 4.2); m.rotation.y = 0;
  const w = bmw5(0xf2f2f4, true); scene.add(w); w.position.set(4.2, 0, 4.2); w.rotation.y = PI;
  at(h, 9.1, 7.5, PI); const tex = incomingTex(), ph = heldPhone(scene, h, tex);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(h); h.parts.head.rotation.x = .28;
    const r = T0 > 80.7; ph(T0, LW(h, 0, 1.78, .2), r ? 1 : 0, V3(0, 1.15, .45)); if (!r) tex.draw(0); ph.glow.intensity = r ? 1.6 : .2;
    if (!r) { const g = tex.image.getContext('2d'); g.fillStyle = '#05060a'; g.fillRect(0, 0, SCW, SCH); tex.needsUpdate = true; }
    camTo(cam, [lerp(8.1, 8.15, k), lerp(2.4, 2.35, k), lerp(8.2, 8.1, k)], [9.1, 1.15, 7.05]); } };
} }));
// 14. "'Tuan Haziq… lembaga pengarah tunggu keputusan tuan. Calon pengurus besar baru… Encik Firdaus.'" — on the phone, by the BMW
S(st => ({ caption: '"Tuan Haziq…"', setup() {
  const scene = hotelLuar(), cam = K.camera(36), h = haziq(), b = bmw5(), key = bmwKey(); scene.add(h, b, key); b.position.set(9.4, 0, 4.0); b.rotation.y = 0;
  at(h, 9.0, 7.0, .35);
  const ph = new T.Group(); scene.add(ph); ph.add(box(.076, .152, .011, 0x111116, 0, 0, 0, { metalness: .5, roughness: .35 }));
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Tuan Haziq… lembaga pengarah<br>tunggu keputusan tuan."'], [86.9, '"Calon pengurus besar baru…<br>Encik Firdaus."']]);
    P.reset(h); h.parts.head.rotation.y = -.15; const hp = holdObj(h, 'armR', LW(h, .2, 1.56, .1), new T.Object3D());
    ph.position.copy(hp).add(LW(h, .25, 1.66, .06).sub(LW(h, .2, 1.56, .1))); ph.rotation.set(0, h.rotation.y + PI / 2 - .75, 0); ph.rotateZ(-.2);
    holdObj(h, 'armL', LW(h, -.2, .98, .3), key, V3(0, .02, .05)); key.rotation.set(0, h.rotation.y, .2);
    smirk(h, .5 * smooth((T0 - 89.7) / .6), 1); P.brows(h, .1 * smooth((T0 - 87.2) / .5));
    if (T0 > 87.0) setT(chip('CALON PENGURUS BESAR: FIRDAUS', smooth((T0 - 87.05) / .3), 13, '#ffd24a'), 1);
    K.dolly(cam, k, [10.3, 1.75, 9.4], [10.1, 1.72, 8.95], [9.05, 1.5, 7.0]); } };
} }));
// 15. "Heh. Aku pandang kunci BMW dalam tangan aku." — the key in front of the car; he presses it, the BMW blinks
S(st => ({ caption: 'Heh.', setup() {
  const scene = hotelLuar(), cam = K.camera(40), h = haziq(), b = bmw5(), key = bmwKey(); scene.add(h, b, key); b.position.set(9.4, 0, 4.0); b.rotation.y = 0;
  at(h, 9.0, 7.6, PI + .1); const fl = [new T.PointLight(0xffb040, 0, 4, 1.5), new T.PointLight(0xffb040, 0, 4, 1.5)]; fl.forEach((l, i) => { l.position.set(9.4 + (i ? .8 : -.8), .9, 6.95); scene.add(l); });
  const ind = [-1, 1].map(sx => { const m = box(.06, .05, .2, 0xff9a20, 9.4 + sx * .85, .74, 6.86, { emissive: 0xff8a10, emissiveIntensity: 0 }); scene.add(m); return m; });
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Heh.'], [92.5, 'Heh. Aku pandang kunci BMW<br>dalam tangan aku.']]);
    P.reset(h); h.parts.head.rotation.x = .2; const hp = holdObj(h, 'armR', LW(h, .15, 1.5, .5), key, V3(0, .07, .04)); key.rotation.set(-.6, h.rotation.y + PI, -.1);
    const bl = (T0 > 94.0 && T0 < 94.25) || (T0 > 94.45 && T0 < 94.7) ? 1 : 0; fl.forEach(l => l.intensity = 9 * bl); ind.forEach(m => m.material.emissiveIntensity = 3 * bl);
    h.updateMatrixWorld(true); camTo(cam, [lerp(8.5, 8.55, k), 1.98, lerp(8.25, 8.12, k)], [8.9, 1.42, 6.6]); } };
} }));
// 16. "Masuk balik dalam dewan… Firdaus tumpahkan air atas baju aku. 'Alamak. Sorry… driver.'"
S(st => ({ caption: 'Masuk balik dalam dewan…', setup() {
  const scene = dewan(), cam = K.camera(40), h = haziq(), f = firdaus(), a = aina(); scene.add(h, f, a); at(h, -.5, 1, PI / 2); at(f, .52, 1, -PI / 2); at(a, 1.35, .35, -PI / 2 - .4);
  const gl = waterGlass(); scene.add(gl); const wet = wetRig(h);
  const stream = K.mesh(new T.CylinderGeometry(.012, .02, 1, 12), new T.MeshStandardMaterial({ color: 0xcfe6f8, transparent: true, opacity: .6, roughness: .05 })); scene.add(stream);
  const drops = []; for (let i = 0; i < 8; i++) { const d = glowSprite(.04, '220,240,255', 0); scene.add(d); drops.push(d); }
  const gs = standGuests(scene, [[2.2, -.6], [-.6, -1.0], [2.4, 1.8]], 470, 0, 1);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Masuk balik dalam dewan…'], [97.4, 'Firdaus tumpahkan air atas baju aku.'], [100.3, '"Alamak."'], [101.8, '"Alamak. Sorry… driver."']]);
    P.reset(h); P.reset(f); P.reset(a); P.brows(h, -.1);
    const up = smooth((T0 - 97.5) / .5), tilt = smooth((T0 - 98.2) / .35) * (1 - smooth((T0 - 99.5) / .4));
    const hp = holdObj(f, 'armR', LW(f, lerp(.3, .2, up), lerp(1.05, 1.42, up), lerp(.32, .52, up)), gl, V3(0, .02, 0)); gl.rotation.set(0, 0, 0); gl.rotation.z = tilt * 1.9;
    gl.water.scale.y = Math.max(.02, 1 - smooth((T0 - 98.3) / 1.1)); gl.water.position.y = .065 * gl.water.scale.y;
    const rim = V3(gl.position.x - Math.sin(gl.rotation.z) * .15, gl.position.y + Math.cos(gl.rotation.z) * .15, gl.position.z), shirt = LW(h, 0, 1.22, .17);
    const pour = tilt > .55 && T0 < 99.55; stream.visible = pour; if (pour) { const d = shirt.clone().sub(rim), L = d.length(); stream.position.copy(rim).addScaledVector(d, .5); stream.scale.set(1, L, 1); stream.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); }
    drops.forEach((d, i) => { const ph = ((T0 * 2.2 + i / 8) % 1); const on = T0 > 98.5 && T0 < 100.6; d.position.copy(shirt).add(V3(.03 * Math.sin(i * 3), -ph * 1.1, .03 * Math.cos(i))); d.material.opacity = on ? .8 * (1 - ph) : 0; });
    wet(smooth((T0 - 98.45) / 1.2));
    if (T0 > 100.4 && T0 < 103.4) mouthOf(f, T0); smirk(f, T0 < 100.4 ? .3 : .8, -1); P.brows(f, T0 > 100.4 && T0 < 101.8 ? -.4 : .2);
    laugh(a, T0, 1, T0 > 101 ? .55 : .1); gs.forEach((g, i) => { P.reset(g); laugh(g, T0, i * 2, T0 > 98.6 ? .8 : .1); });
    K.dolly(cam, k, [1.75, 1.75, 2.6], [1.6, 1.72, 2.35], [-.45, 1.3, .9]); } };
} }));
// 17. "Aina gelak… paling kuat." — she laughs the loudest
S(st => ({ caption: 'Aina gelak…', setup() {
  const scene = dewan(), cam = K.camera(30), a = aina(); scene.add(a); at(a, 0, 0, .2);
  const gs = standGuests(scene, [[1.1, -1.3], [-1.2, -1.8], [.2, -2.6]], 500, 0, 1);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Aina gelak…'], [105.7, 'Aina gelak… paling kuat.']]);
    P.reset(a); const L = .6 + .4 * smooth((T0 - 105.8) / .4); laugh(a, T0, 0, L); a.parts.mouth.scale.set(1.15, Math.min(a.parts.mouth.scale.y, 2.6), 1); a.parts.eyes.forEach(e => e.scale.y = .35);
    reach(a, 'armR', LW(a, .16, 1.42, .4)); reach(a, 'armL', LW(a, -.2, .95, .25));
    gs.forEach((g, i) => { P.reset(g); laugh(g, T0, i * 2, .7); });
    K.dolly(cam, k, [.25, 1.82, 2.9], [.18, 1.8, 2.5], [0, 1.66, 0]); } };
} }));
// 18. "Aku dekatkan muka… dan bisik satu ayat kat telinga dia." — close two-shot; nobody hears it
S(st => ({ caption: 'Aku dekatkan muka…', setup() {
  const scene = dewan(), cam = K.camera(32), h = haziq(), f = firdaus(); scene.add(h, f); at(f, .3, 0, -PI / 2); const wet = wetRig(h); wet(1);
  const gs = standGuests(scene, [[-1.6, -1.6], [1.8, -1.9]], 540, 0, 0);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Aku dekatkan muka…'], [111.2, 'Aku dekatkan muka… dan bisik<br>satu ayat kat telinga dia.']]);
    const s = smooth((T0 - 109.4) / 1.3); P.reset(h); P.reset(f); at(h, lerp(-.1, .3, s), lerp(1.05, .58, s), PI); h.rotation.y = lerp(PI - .7, PI, s); if (s > 0 && s < 1) K.walk(h, T0 * 6, .25);
    const w = T0 > 111.6 && T0 < 113.7 ? 1 : 0; h.parts.mouth.scale.set(1, 1 + w * 1.8 * Math.abs(Math.sin(T0 * 11)), 1); h.parts.head.rotation.set(.04 * s, 0, 0);
    smirk(f, .6 * (1 - smooth((T0 - 113.4) / .5)), -1); f.parts.head.rotation.y = .12 * s; P.brows(f, .2 - .6 * smooth((T0 - 113.5) / .4));
    gs.forEach((g, i) => { P.reset(g); P.idle(g, T0 + i, .15); });
    K.dolly(cam, k, [-2.3, 1.78, 1.55], [-2.05, 1.77, 1.3], [.3, 1.62, .3]); } };
} }));
// 19. "Muka dia… terus pucat." — the colour drains out of Firdaus
S(st => ({ caption: 'Muka dia…', setup() {
  const scene = dewan(), cam = K.camera(28), f = firdaus(); scene.add(f); at(f, 0, 0, .08); const pale = paleRig(f, 0xe6c2a0, 0xd6d6cc);
  const gs = standGuests(scene, [[1.3, -1.8], [-1.5, -2.2]], 560, 0, 1);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Muka dia…'], [116.7, 'Muka dia… terus pucat.']]);
    P.reset(f); const p = smooth((T0 - 116.8) / .9); pale(p); P.brows(f, -.85 * smooth((T0 - 115.6) / .5)); f.parts.eyes.forEach(e => e.scale.set(1 + .25 * p, 1 + .35 * p, 1)); f.parts.mouth.scale.set(.8, 1 + 3.5 * p, 1);
    f.parts.head.rotation.x = .04 * p; f.position.x = Math.sin(T0 * 37) * .003 * p;
    gs.forEach((g, i) => { P.reset(g); P.idle(g, T0 + i, .2); });
    K.dolly(cam, k, [.08, 1.75, 3.0], [.05, 1.74, 2.5], [0, 1.66, 0]); } };
} }));
// 20. "Esok pagi, Firdaus masuk bilik mesyuarat… nak jumpa bos baru." — the boardroom, 9:00
S(st => ({ caption: 'Esok pagi, Firdaus masuk bilik mesyuarat…', setup() {
  const scene = boardroom(), cam = K.camera(42), f = firdaus(); scene.add(f);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Esok pagi, Firdaus masuk bilik mesyuarat…'], [121.4, '…nak jumpa bos baru.']]);
    const u = smooth((T0 - 118.9) / 3.6); P.reset(f); at(f, 2.15, lerp(5.2, 1.3, u), PI); if (u > 0 && u < 1) K.walk(f, T0 * 6.5, .4); P.idle(f, T0, .05); smirk(f, .35, -1);
    f.parts.head.rotation.y = 0;
    setT(chip('ESOK PAGI · 9:00', smooth((t - .35) / .3) * (1 - smooth((t - 4.6) / .3)), 13, '#d8b060'), 1);
    K.dolly(cam, k, [2.4, 1.95, -2.4], [2.3, 1.9, -2.0], [2.1, 1.4, 2.8]); } };
} }));
// 21. "Kerusi bos membelakangkan dia." — the tall chair faces the window
S(st => ({ caption: 'Kerusi bos membelakangkan dia.', setup() {
  const scene = boardroom(), cam = K.camera(38), f = firdaus(); scene.add(f); at(f, 1.6, 1.0, PI + .5);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(f); P.idle(f, T0, 0); f.rotation.y = yawTo(f, 0, -3.15);
    K.dolly(cam, k, [2.65, 1.85, 2.5], [2.45, 1.8, 2.1], [0, 1.3, -3.15]); } };
} }));
// 22. "Atas meja tu… ada kunci BMW dia." — on the glossy table: his BMW key
S(st => ({ caption: 'Atas meja tu…', setup() {
  const scene = boardroom(), cam = K.camera(32), key = bmwKey(1.9); scene.add(key); key.position.set(.1, .905, -2.25); key.rotation.set(-PI / 2, 0, .35);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Atas meja tu…'], [129.0, 'Atas meja tu… ada kunci BMW dia.']]);
    K.dolly(cam, k, [.45, 1.2, -1.55], [.3, 1.1, -1.8], [.1, .91, -2.25]); } };
} }));
// 23. the look on his face
S(st => ({ caption: 'Atas meja tu… ada kunci BMW dia.', setup() {
  const scene = boardroom(), cam = K.camera(30), f = firdaus(); scene.add(f); at(f, 2.0, 1.2); f.rotation.y = yawTo(f, 0, -3.15); const pale = paleRig(f, 0xe6c2a0, 0xd6d6cc);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(f); pale(.35); P.brows(f, -.9); f.parts.eyes.forEach(e => e.scale.set(1.25, 1.4, 1)); f.parts.mouth.scale.set(.8, 3.6, 1); f.parts.head.rotation.x = -.04;
    K.dolly(cam, k, [1.45, 1.74, -.55], [1.55, 1.74, -.25], [2.0, 1.68, 1.2]); } };
} }));
// 24. "Dan kerusi tu… mula berpusing." — the chair turns: on the armrest, a hand… and a cheap black watch. Cut.
S(st => ({ caption: 'Dan kerusi tu…', setup() {
  const scene = boardroom(), cam = K.camera(36), h = haziq(), boss = scene.boss; boss.top.add(h); h.position.set(0, -.265, .02); h.baseY = -.265; h.rotation.y = 0; const fill = new T.PointLight(0xfff0e0, 6, 4, 1.5); fill.position.set(.3, 1.6, -1.6); scene.add(fill);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dan kerusi tu…'], [134.0, 'Dan kerusi tu… mula berpusing.'], [135.95, '']]);
    const r = smooth((T0 - 134.1) / 1.45); boss.top.rotation.y = -2.65 * r; smirk(h, .7, 1); P.brows(h, .2);
    P.reset(h); K.sit(h); h.position.y = -.265; boss.updateMatrixWorld(true);
    reach(h, 'armL', boss.top.localToWorld(V3(-.4, .9, .28))); reach(h, 'armR', boss.top.localToWorld(V3(.4, .9, .28)));
    const blk = smooth((T0 - 135.9) / .08); document.getElementById('c').style.filter = `brightness(${1 - blk})`;
    if (T0 > 136.3) setT(`<div style="position:absolute;top:44%;left:0;right:0;opacity:${smooth((T0 - 136.3) / .5)}"><div style="font-size:.62em;letter-spacing:.4em;color:#f6f0e2">BERSAMBUNG…</div></div>`, 1);
    K.dolly(cam, k, [.45, 1.62, 1.5], [.4, 1.6, 1.0], [0, 1.3, -3.15]); } };
} }));
