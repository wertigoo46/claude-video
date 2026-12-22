// ================= Kononnya Driver Grab — Episod 2 shots =================
const FZ = [1.3, -1.85];                       // where Firdaus stands, at the head of the table, facing Haziq
const HZHEAD = V3(0, 1.48, -2.8), HZCHEST = V3(0, 1.18, -2.76);
const FLASH = 'sepia(.55) saturate(.8) contrast(1.08) brightness(.9)';
const hook = (top, big, o, col = '#ffd24a') => `<div style="position:absolute;top:9%;left:0;right:0;opacity:${o}"><div style="font-size:.5em;letter-spacing:.22em;color:#f6f0e2">${top}</div><div style="font-size:1.25em;letter-spacing:.03em;color:${col};margin-top:.18em">${big}</div></div>`;
/** Haziq in the boss chair, hands resting on the table (both hands on the wood, a little apart) */
function deskHands(h, T0, dx = .2, z = -2.44) { reach(h, 'armL', V3(-dx + Math.sin(T0 * .8) * .006, .983, z)); reach(h, 'armR', V3(dx + Math.sin(T0 * .7 + 1) * .006, .983, z + Math.sin(T0 * .6) * .005)); }
/** hands resting on the boss chair's armrests (armrests become IK obstacles so the forearm lies along them, never through) */
function armHands(h, scene) { scene.boss.updateMatrixWorld(true); const top = scene.boss.top;
  h.ikSolids = scene.ikSolids.concat(top.children.filter(m => m.userData.solid).map(m => new T.Box3().setFromObject(m)));
  reach(h, 'armL', top.localToWorld(V3(-.53, .94, .16))); reach(h, 'armR', top.localToWorld(V3(.53, .94, .16))); }
function firdausAt(scene, x = FZ[0], z = FZ[1]) { const f = firdaus(); scene.add(f); at(f, x, z); f.rotation.y = yawTo(f, 0, -2.9); f.ry0 = f.rotation.y; return f; }
function sweat(p) { const d = K.mesh(new T.SphereGeometry(.014, 16, 12), new T.MeshStandardMaterial({ color: 0xcfe8ff, roughness: .02, metalness: .2, transparent: true, opacity: .85 }), .16, .36, .17); d.scale.set(.8, 1.3, .8); p.parts.head.add(d); d.visible = false;
  return (T0, a) => { const u = clamp((T0 - a) / 1.6); d.visible = T0 > a; d.position.set(.16 - .015 * u, .36 - .2 * u, .17 + .045 * u); }; }
function policeLights(scene) { const r = new T.PointLight(0xff2a2a, 0, 14, 1.2), b = new T.PointLight(0x2a5aff, 0, 14, 1.2); r.position.set(-2.5, 2.2, -6.2); b.position.set(2.5, 2.2, -6.2); scene.add(r, b);
  return (T0, k) => { const s = Math.sin(T0 * 9.4); r.intensity = k * 9 * Math.max(0, s); b.intensity = k * 9 * Math.max(0, -s); }; }

// 0. COLD OPEN — "Pagi tu… Firdaus tunduk depan aku. Minta maaf." — behind the boss chair: Firdaus bows, hands clasped
S(st => ({ caption: 'Pagi tu…', setup() {
  const scene = boardroom2('day'), cam = K.camera(42), h = haziq(); seatBoss(scene, h); const f = firdausAt(scene, 1.0, -1.7);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Pagi tu… Firdaus tunduk depan aku.'], [3.85, 'Pagi tu… Firdaus tunduk depan aku.<br>Minta maaf.']]);
    setT(hook('PAGI TU…', 'DIA TUNDUK.', 1 - smooth((t - 5.0) / .3)) + (T0 > 3.9 ? `<div style="position:absolute;top:21%;left:0;right:0;opacity:${smooth((T0 - 3.95) / .3)};font-size:.55em;letter-spacing:.3em;color:#ff6a5a">MINTA MAAF</div>` : ''), 1);
    bossSit(h); life(h, T0, { look: .01 }); deskHands(h, T0); smirk(h, .25, 1); blink(h, T0);
    const bow = ease((T0 - .4) / 1.6); P.reset(f); life(f, T0, { look: 0 }); f.rotation.x = .07 * bow; f.parts.head.rotation.x += .5 * bow; P.brows(f, -.55 * bow);
    reach(f, 'armL', LW(f, -.088, 1.0, .27)); reach(f, 'armR', LW(f, .088, 1.0, .27)); blink(f, T0, 2.6);
    K.dolly(cam, k, [-.95, 1.38, -2.5], [-.8, 1.4, -2.42], [.9, 1.42, -1.72]); camAlive(cam, T0); } };
} }));
// 1. "Malam tu… dia cuba hancurkan hidup aku." — night car park: Firdaus on the phone by his BMW, lit by the screen, smiling
S(st => ({ caption: 'Malam tu…', setup() {
  const scene = hotelLuar(), cam = K.camera(40), f = firdaus(), b = bmw5(); scene.add(f, b); b.position.set(9.6, 0, 3.7); b.rotation.y = -.25; at(f, 10.9, 7.4, -.55); f.userData.hrPad = .07;
  const ph = new T.Group(); scene.add(ph); ph.add(box(.076, .152, .011, 0x111116, 0, 0, 0, { metalness: .5, roughness: .35 }));
  const glow = new T.Object3D(); const key = new T.PointLight(0xffb070, 4, 6, 1.6); key.position.set(12.2, 2.4, 8.6); scene.add(key);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Malam tu…'], [7.3, 'Malam tu… dia cuba hancurkan<br>hidup aku.']]);
    setT(hook('MALAM TU…', 'DIA CUBA HANCURKAN AKU.', smooth((T0 - 7.35) / .3), '#ff5a4a'), 1);
    P.reset(f); life(f, T0, { look: .02 }); restArms(f, T0); f.parts.armL.rotation.z = -.09; const hp = holdObj(f, 'armR', LW(f, .22, 1.6, .06), new T.Object3D());
    ph.position.copy(hp).add(LW(f, .05, .1, -.04).sub(LW(f, 0, 0, 0))); ph.rotation.set(0, f.rotation.y + PI / 2 - .6, 0); ph.rotateZ(-.15); glow.position.copy(ph.position).add(LW(f, -.2, -.05, .28).sub(LW(f, 0, 0, 0)));
    smirk(f, .45 + .4 * smooth((T0 - 7.6) / .6), -1); P.brows(f, .3); f.parts.head.rotation.y += -.12; blink(f, T0);
    K.dolly(cam, k, [12.35, 1.45, 9.85], [12.15, 1.48, 9.55], [10.85, 1.45, 7.35]); camAlive(cam, T0); } };
} }));
// 2. TITLE — "Kononnya Driver Grab. Episod dua." — the boardroom, the tall chair still facing the window
S(st => ({ caption: 'Kononnya Driver Grab.', setup() {
  const scene = boardroom2('day'), cam = K.camera(44), h = haziq(); seatBoss(scene, h); scene.boss.position.z = -3.3; scene.boss.top.rotation.y = 0; const f = firdausAt(scene, 1.25, -1.55);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Kononnya Driver Grab.'], [12.9, 'Kononnya Driver Grab.<br>Episod 2.']]);
    const o = smooth((T0 - 10.4) / .5);
    setT(`<div style="position:absolute;top:30%;left:0;right:0;opacity:${o}"><div style="font-size:.62em;letter-spacing:.32em;color:#f6f0e2">KONONNYA</div><div style="font-size:1.55em;letter-spacing:.03em;color:#ffd24a;margin-top:.1em">DRIVER GRAB</div><div style="font-size:.5em;letter-spacing:.3em;color:#ff5a4a;margin-top:.5em;opacity:${smooth((T0 - 13.0) / .4)}">EPISOD 2</div></div>`, 1 - smooth((t - 3.9) / .3));
    bossSit(h); armHands(h, scene); P.reset(f); life(f, T0); restArms(f, T0); f.rotation.y = yawTo(f, 0, -2.95); smirk(f, .35, -1); blink(f, T0);
    K.dolly(cam, k, [2.9, 2.3, 3.6], [2.4, 2.05, 2.4], [0, 1.2, -3.0]); camAlive(cam, T0, .6); } };
} }));
// 3. "…kerusi tu berpusing." — the chair turns round: Haziq, calm, hands on the armrests
S(st => ({ caption: '…kerusi tu berpusing.', setup() {
  const scene = boardroom2('day'), cam = K.camera(36), h = haziq(); seatBoss(scene, h); scene.boss.position.z = -3.3; const f = firdausAt(scene); const fill = new T.PointLight(0xfff0e0, 5, 4, 1.5); fill.position.set(.4, 1.7, -1.5); scene.add(fill);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const r = ease((T0 - 14.25) / 1.45); scene.boss.top.rotation.y = PI * r;
    bossSit(h); life(h, T0, { look: .0 }); armHands(h, scene);
    smirk(h, .55 * smooth((T0 - 15.3) / .4), 1); P.brows(h, .15); blink(h, T0);
    P.reset(f); life(f, T0, { look: 0 }); restArms(f, T0); f.rotation.y = yawTo(f, 0, -2.95);
    K.dolly(cam, k, [-.95, 1.52, -.75], [-.85, 1.5, -.95], [0, 1.28, -2.95]); camAlive(cam, T0); } };
} }));
// 4. "Firdaus nampak aku… dan dia gelak." — surprise, then the laugh starts
S(st => ({ caption: 'Firdaus nampak aku…', setup() {
  const scene = boardroom2('day'), cam = K.camera(32), f = firdausAt(scene); scene.boss.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Firdaus nampak aku…'], [18.2, 'Firdaus nampak aku…<br>dan dia gelak.']]);
    P.reset(f); life(f, T0, { look: .01 }); restArms(f, T0); const sur = win(T0, 16.4, 18.3, .2, .5), lg = smooth((T0 - 18.75) / .35);
    f.parts.eyes.forEach(e => e.scale.set(1 + .2 * sur, 1 + .3 * sur, 1)); P.brows(f, -.5 * sur + .3 * lg); f.parts.head.rotation.x += -.06 * sur;
    if (lg > 0) { laugh(f, T0, .3, .75 * lg); f.parts.eyes.forEach(e => e.scale.y = 1 - .5 * lg); } else blink(f, T0);
    if (lg > 0) { reach(f, 'armL', LW(f, lerp(-.37, -.24, smooth((lg - .5) / .5)), lerp(.82, 1.0, lg), lerp(.06, .3, Math.min(1, lg * 1.6)))); }
    K.dolly(cam, k, [-.15, 1.5, -3.25], [-.05, 1.52, -3.05], [1.15, 1.55, -1.85]); camAlive(cam, T0); } };
} }));
// 5. "Hahaha! Driver? Kau salah bilik ni, bro. Keluar." — he points at Haziq, then jerks a thumb at the door
S(st => ({ caption: '"Hahaha! Driver?"', setup() {
  const scene = boardroom2('day'), cam = K.camera(40), h = haziq(); seatBoss(scene, h); const f = firdausAt(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Hahaha! Driver?"'], [21.4, '"Hahaha! Driver?<br>Kau salah bilik ni, bro."'], [23.45, '"Keluar."']]);
    bossSit(h); life(h, T0, { look: .01 }); deskHands(h, T0); smirk(h, .2, 1); blink(h, T0);
    P.reset(f); life(f, T0, { look: 0 }); restArms(f, T0); const lg = 1 - smooth((T0 - 19.85) / .2);
    if (lg > 0) laugh(f, T0, .3, .85 * lg); speak(f, T0, 19.9, 23.95); smirk(f, .55 * (1 - lg), -1); P.brows(f, .3); f.parts.eyes.forEach(e => e.scale.y = 1 - .4 * lg); if (lg <= 0) blink(f, T0);
    const sh = LW(f, .34, 1.38, 0), dir = HZCHEST.clone().sub(sh).normalize();
    const pt = smooth((T0 - 19.95) / .3) * (1 - smooth((T0 - 22.8) / .35)), th = smooth((T0 - 23.3) / .25) * (1 - smooth((T0 - 24.0) / .3));
    let tg = LW(f, .4, .86, .04).lerp(sh.clone().addScaledVector(dir, .56), pt); if (th > 0) tg.lerp(LW(f, .46, 1.5, .22), th); reach(f, 'armR', tg);
    if (T0 > 20.2 && T0 < 23.3) reach(f, 'armL', LW(f, -.3, .92, .16 + .02 * Math.sin(T0 * 2)));
    f.rotation.y = f.ry0 + .08 * th; f.parts.head.rotation.y += -.25 * th;
    K.dolly(cam, k, [-1.25, 1.52, -2.75], [-1.1, 1.52, -2.68], [.7, 1.38, -1.98]); camAlive(cam, T0); } };
} }));
// 6. "Aku tolak kunci BMW tu ke depan dia. 'Kereta kau.'" — low on the table: his hand slides the key across
S(st => ({ caption: 'Aku tolak kunci BMW tu ke depan dia.', setup() {
  const scene = boardroom2('day'), cam = K.camera(32), h = haziq(); seatBoss(scene, h); const key = bmwKey(1.9); scene.add(key); const f = firdausAt(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Aku tolak kunci BMW tu ke depan dia.'], [27.15, '"Kereta kau."']]);
    bossSit(h); life(h, T0, { look: .01 }); const u = ease((T0 - 25.25) / 1.35), K0 = V3(.2, .905, -2.36), K1 = V3(.46, .905, -2.2), kp = K0.clone().lerp(K1, u);
    key.position.copy(kp); key.rotation.set(-PI / 2, 0, .35 - .3 * u);
    const dir = K1.clone().sub(K0).normalize(), push = smooth((T0 - 24.9) / .3) * (1 - smooth((T0 - 26.75) / .4));
    const rest = V3(.2, .983, -2.46), on = kp.clone().addScaledVector(dir, -.075).setY(.985); reach(h, 'armR', rest.lerp(on, push)); reach(h, 'armL', V3(-.2, .983, -2.46));
    speak(h, T0, 27.1, 28.8); smirk(h, .3, 1); h.parts.head.rotation.x += .12 * (1 - smooth((T0 - 26.9) / .4)); blink(h, T0);
    P.reset(f); life(f, T0); restArms(f, T0); f.parts.head.rotation.x += .25 * smooth((T0 - 25.6) / .5);
    K.dolly(cam, k, [.95, 1.42, -1.05], [.9, 1.38, -1.2], [.12, 1.12, -2.6]); camAlive(cam, T0, .5); } };
} }));
// 7. "Dah aku parkingkan." — close on Haziq, quiet, a small smile
S(st => ({ caption: '"Dah aku parkingkan."', setup() {
  const scene = boardroom2('day'), cam = K.camera(28), h = haziq(); seatBoss(scene, h); const key = bmwKey(1.9); scene.add(key); key.position.set(.46, .905, -2.2); key.rotation.set(-PI / 2, 0, .05);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; bossSit(h); life(h, T0, { look: .01 }); deskHands(h, T0, .19);
    speak(h, T0, 29.3, 30.45); smirk(h, .2 + .5 * smooth((T0 - 30.4) / .4), 1); P.brows(h, .12); blink(h, T0); h.parts.head.rotation.y += .12;
    K.dolly(cam, k, [.68, 1.55, -1.15], [.6, 1.53, -1.35], [0, 1.38, -2.9]); camAlive(cam, T0); } };
} }));
// 8. "Pintu terbuka. Setiausaha aku masuk." — the glass door swings in; Pn. Rina walks in with her tablet; Firdaus turns
S(st => ({ caption: 'Pintu terbuka.', setup() {
  const scene = boardroom2('day'), cam = K.camera(50), f = firdausAt(scene), r = rina(), tb = tablet(); scene.add(r, tb);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Pintu terbuka.'], [32.9, 'Pintu terbuka.<br>Setiausaha aku masuk.']]);
    const dk = ease((T0 - 31.35) / .9); scene.door.rotation.y = 1.25 * dk;
    const wk = clamp((T0 - 31.55) / 2.7), e = ease(wk), z = lerp(5.3, 1.1, e), x = lerp(1.72, 1.55, e); P.reset(r); at(r, x, z, PI); life(r, T0, { look: 0 }); walkBy(r, (5.3 - z), .32, wk > 0 && wk < 1 ? 1 : 0);
    restArms(r, T0); holdObj(r, 'armL', LW(r, -.1, 1.0, .27), tb, LW(r, 0, 0, .03).sub(LW(r, 0, 0, 0))); tb.rotation.set(-.35, r.rotation.y, 0);
    if (T0 < 31.9) reach(r, 'armR', LW(r, .25, 1.05, .45)); blink(r, T0);
    P.reset(f); life(f, T0, { look: 0 }); restArms(f, T0); const turn = ease((T0 - 31.7) / .6); f.rotation.y = lerp(f.ry0, f.ry0 + 2.4, turn * .45); lookAt(f, LW(r, 0, 1.6, 0), turn * .6); blink(f, T0);
    K.dolly(cam, k, [1.65, 1.65, -3.55], [1.62, 1.64, -3.4], [1.12, 1.4, 1.45]); camAlive(cam, T0); } };
} }));
// 9. "'Selamat pagi… Tuan Haziq.'" — Rina greets him with a small nod
S(st => ({ caption: '"Selamat pagi…"', setup() {
  const scene = boardroom2('day'), cam = K.camera(30), r = rina(), tb = tablet(); scene.add(r, tb); at(r, 1.55, 1.1); r.rotation.y = yawTo(r, 0, -2.9);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Selamat pagi…"'], [36.2, '"Selamat pagi… Tuan Haziq."']]);
    P.reset(r); life(r, T0, { look: 0 }); restArms(r, T0); holdObj(r, 'armL', LW(r, -.1, 1.0, .27), tb, LW(r, 0, 0, .03).sub(LW(r, 0, 0, 0))); tb.rotation.set(-.35, r.rotation.y, 0);
    reach(r, 'armR', LW(r, .08, .98, .29)); speak(r, T0, 34.95, 36.9); const nod = win(T0, 36.25, 36.95, .2, .35); r.parts.head.rotation.x += .2 * nod; blink(r, T0); r.parts.mouth.scale.x *= 1.15;
    K.dolly(cam, k, [.35, 1.6, -.65], [.45, 1.6, -.45], [1.55, 1.48, 1.1]); camAlive(cam, T0); } };
} }));
// 10. "Senyap." — high and wide: nobody moves; only Firdaus' head turns back, slowly, to the chair
S(st => ({ caption: 'Senyap.', setup() {
  const scene = boardroom2('day'), cam = K.camera(48), h = haziq(); seatBoss(scene, h); const f = firdausAt(scene), r = rina(), tb = tablet(); scene.add(r, tb); at(r, 1.55, 1.1); r.rotation.y = yawTo(r, 0, -2.9);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; bossSit(h); life(h, T0, { look: 0 }); deskHands(h, T0); smirk(h, .3, 1); blink(h, T0);
    P.reset(r); life(r, T0, { look: 0 }); restArms(r, T0); holdObj(r, 'armL', LW(r, -.1, 1.0, .27), tb, LW(r, 0, 0, .03).sub(LW(r, 0, 0, 0))); tb.rotation.set(-.35, r.rotation.y, 0); reach(r, 'armR', LW(r, .08, .98, .29)); blink(r, T0);
    P.reset(f); life(f, T0, { look: 0, breath: .3 }); restArms(f, T0); const bk = ease((T0 - 37.6) / 1.3); f.rotation.y = f.ry0 + .55 * (1 - bk); lookAt(f, LW(r, 0, 1.6, 0), .5 * (1 - bk));
    K.dolly(cam, k, [-1.4, 3.65, -4.7], [-1.3, 3.55, -4.55], [.85, .85, -.9]); } };
} }));
// 11. "Muka Firdaus… terus putih." — the colour drains out of him
S(st => ({ caption: 'Muka Firdaus…', setup() {
  const scene = boardroom2('day'), cam = K.camera(30), f = firdausAt(scene), pale = paleRig(f, 0xe6c2a0, 0xd8d8d0), sw = sweat(f); scene.boss.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Muka Firdaus…'], [40.9, 'Muka Firdaus… terus putih.']]);
    P.reset(f); life(f, T0, { look: 0, breath: .4 }); restArms(f, T0); const p = ease((T0 - 40.4) / 1.4); pale(p); P.brows(f, -.8 * smooth((T0 - 39.6) / .5));
    f.parts.eyes.forEach(e => e.scale.set(1 + .22 * p, 1 + .32 * p, 1)); f.parts.mouth.scale.set(.85, 1 + 2.6 * p, 1); f.parts.head.rotation.x += .03 * p; f.position.x += Math.sin(T0 * 31) * .0025 * p; sw(T0, 41.0);
    K.dolly(cam, k, [-.1, 1.6, -3.2], [.15, 1.62, -2.85], [1.15, 1.64, -1.85]); camAlive(cam, T0, .7); } };
} }));
// 12. "'Ziq… kita kawan, kan? Semalam tu… aku gurau je.'" — the forced grin, open hands, a nervous laugh
S(st => ({ caption: '"Ziq… kita kawan, kan?"', setup() {
  const scene = boardroom2('day'), cam = K.camera(44), h = haziq(); seatBoss(scene, h); const f = firdausAt(scene), pale = paleRig(f, 0xe6c2a0, 0xd8d8d0), sw = sweat(f);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Ziq… kita kawan, kan?"'], [45.3, '"Semalam tu… aku gurau je."']]);
    bossSit(h); life(h, T0, { look: 0 }); deskHands(h, T0); blink(h, T0);
    P.reset(f); life(f, T0, { look: .01 }); pale(.75); P.brows(f, -.6); const step = ease((T0 - 43.3) / .9); at(f, lerp(FZ[0], 1.25, step), lerp(FZ[1], -2.3, step)); f.rotation.y = yawTo(f, 0, -2.9); walkBy(f, step * .3, .3, step > 0 && step < 1 ? 1 : 0);
    const hu = smooth((T0 - 42.8) / .45), wob = Math.sin(T0 * 3.1) * .02;
    reach(f, 'armL', LW(f, lerp(-.33, -.31, hu), lerp(.86, 1.24 + wob, hu), lerp(.06, .36, hu))); reach(f, 'armR', LW(f, lerp(.33, .31, hu), lerp(.86, 1.25 - wob, hu), lerp(.06, .37, hu)));
    speak(f, T0, 42.9, 47.35); f.parts.mouth.scale.x *= 1.35; const nl = win(T0, 46.3, 47.3, .15, .2); if (nl > 0) laugh(f, T0, 1, .3 * nl); f.parts.head.rotation.z += -.08; blink(f, T0, 2.2); sw(T0, 43.5);
    K.dolly(cam, k, [-1.25, 1.55, -2.72], [-1.12, 1.55, -2.66], [.62, 1.4, -2.25]); camAlive(cam, T0); } };
} }));
// 13. "Aku buka fail dia. Hmm." — he opens the folder on the table
S(st => ({ caption: 'Aku buka fail dia.', setup() {
  const scene = boardroom2('day'), cam = K.camera(32), h = haziq(); seatBoss(scene, h); const fd = folder(); scene.add(fd); fd.position.set(.1, .896, -2.36); fd.rotation.y = PI;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Aku buka fail dia.'], [50.2, 'Aku buka fail dia. Hmm.']]);
    bossSit(h); life(h, T0, { look: 0 }); const o = clamp((T0 - 48.3) / .95), oe = o < .55 ? ease(o / .55) * .55 : .55 + (1 - Math.pow(1 - (o - .55) / .45, 2)) * .45; fd.open(oe); fd.updateMatrixWorld(true);
    const edge = fd.hinge.localToWorld(V3(.06, .012, fd.D - .02)), grab = smooth((T0 - 48.0) / .3) * (1 - smooth((T0 - 48.45) / .3));
    reach(h, 'armR', V3(.21, .983, -2.5).lerp(edge.clone().add(V3(0, .07, -.03)), grab)); reach(h, 'armL', V3(-.21, .983, -2.5));
    h.parts.head.rotation.x += .32; const hm = win(T0, 50.3, 51.0, .1, .15); h.parts.mouth.scale.set(.9, 1 + .4 * hm, 1); h.parts.head.rotation.z += .06 * hm; P.brows(h, .1 + .2 * hm); blink(h, T0);
    K.dolly(cam, k, [.42, 1.9, -1.15], [.36, 1.85, -1.3], [0, 1.1, -2.6]); camAlive(cam, T0, .6); } };
} }));
// 14. "'Calon pengurus besar.'" — the page: his photo, the job
S(st => ({ caption: '"Calon pengurus besar."', setup() {
  const scene = boardroom2('day'), cam = K.camera(34), h = haziq(); seatBoss(scene, h); const fd = folder(); scene.add(fd); fd.position.set(.1, .896, -2.36); fd.rotation.y = PI; fd.open(1);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; bossSit(h); life(h, T0, { look: 0 }); h.parts.head.rotation.x += .35;
    reach(h, 'armL', V3(-.24, .983, -2.56)); reach(h, 'armR', V3(.34, .983, -2.58)); speak(h, T0, 51.6, 53.45);
    K.dolly(cam, k, [.2, 1.36, -2.5], [.17, 1.28, -2.46], [.1, .9, -2.3]); camAlive(cam, T0, .4); } };
} }));
// 15. "Dia telan air liur." — the gulp
S(st => ({ caption: 'Dia telan air liur.', setup() {
  const scene = boardroom2('day'), cam = K.camera(28), f = firdausAt(scene, 1.25, -2.3), pale = paleRig(f, 0xe6c2a0, 0xd8d8d0), sw = sweat(f); scene.boss.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(f); life(f, T0, { look: 0, breath: .3 }); restArms(f, T0); pale(.7); P.brows(f, -.7);
    const g = win(T0, 54.55, 54.9, .12, .2); f.parts.head.rotation.x += .12 * g; f.parts.mouth.scale.set(.8, 1, 1); f.parts.eyes.forEach(e => e.scale.set(1.15, 1.25 - .5 * g, 1)); sw(T0, 53.6);
    K.dolly(cam, k, [-.15, 1.62, -3.15], [-.08, 1.62, -3.02], [1.25, 1.64, -2.3]); camAlive(cam, T0, .6); } };
} }));
// 16. "'Aku luluskan.'" — the stamp comes down: LULUS
S(st => ({ caption: '"Aku luluskan."', setup() {
  const scene = boardroom2('day'), cam = K.camera(32), h = haziq(); seatBoss(scene, h); const fd = folder(); scene.add(fd); fd.position.set(.1, .896, -2.36); fd.rotation.y = PI; fd.open(1); const sp = rubberStamp(); scene.add(sp);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; bossSit(h); life(h, T0, { look: 0 });
    const S0 = V3(.42, .896, -2.3), hit = V3(.15, .905, -2.46), up = hit.clone().add(V3(.02, .2, .02));
    const a = ease((T0 - 55.7) / .4), b = clamp((T0 - 56.25) / .17), c = ease((T0 - 56.6) / .35);
    let pos = S0.clone().lerp(up, a); if (T0 > 56.25) pos = up.clone().lerp(hit, b * b); if (T0 > 56.6) pos = hit.clone().lerp(up.clone().add(V3(.03, -.05, 0)), c);
    sp.position.copy(pos); sp.rotation.set(0, .2, 0); reach(h, 'armR', pos.clone().add(V3(0, .19, 0))); reach(h, 'armL', V3(-.24, .983, -2.5)); fd.stamp(smooth((T0 - 56.42) / .06));
    speak(h, T0, 55.95, 56.75); smirk(h, .35, 1); h.parts.head.rotation.x += .2; P.brows(h, .2); blink(h, T0);
    const jolt = Math.exp(-Math.max(0, T0 - 56.42) * 18) * (T0 > 56.42 ? 1 : 0);
    K.dolly(cam, k, [.5, 1.55, -1.3], [.45, 1.52, -1.42], [0, 1.08, -2.55]); cam.position.y += jolt * .012; camAlive(cam, T0, .5); } };
} }));
// 17. "'Ha?'" — Firdaus, lost
S(st => ({ caption: '"Ha?"', setup() {
  const scene = boardroom2('day'), cam = K.camera(30), f = firdausAt(scene, 1.25, -2.3), pale = paleRig(f, 0xe6c2a0, 0xd8d8d0); scene.boss.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(f); life(f, T0, { look: 0 }); restArms(f, T0); pale(.5); const q = smooth((T0 - 57.2) / .25);
    P.brows(f, -.7 * q); f.parts.head.rotation.z += .14 * q; f.parts.head.rotation.x += -.05 * q; speak(f, T0, 57.25, 57.9); f.parts.eyes.forEach(e => e.scale.set(1.1, 1.2, 1)); blink(f, T0, 3);
    K.dolly(cam, k, [-.12, 1.6, -3.1], [-.08, 1.6, -3.02], [1.25, 1.62, -2.3]); camAlive(cam, T0, .6); } };
} }));
// 18. "'Ya. Aku luluskan.'" — a nod; he slides the stamped folder over
S(st => ({ caption: '"Ya."', setup() {
  const scene = boardroom2('day'), cam = K.camera(30), h = haziq(); seatBoss(scene, h); const fd = folder(); scene.add(fd); fd.open(1); fd.stamp(1);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Ya."'], [59.9, '"Ya. Aku luluskan."']]);
    bossSit(h); life(h, T0, { look: 0 }); const nod = win(T0, 58.75, 59.25, .15, .25); h.parts.head.rotation.x += .18 * nod;
    const u = ease((T0 - 60.2) / .9), F0 = V3(.1, .896, -2.36), F1 = V3(.34, .896, -2.2); fd.position.copy(F0.clone().lerp(F1, u)); fd.rotation.y = PI - .5 * u;
    const pp = win(T0, 60.0, 61.15, .25, .3); fd.updateMatrixWorld(true);
    reach(h, 'armR', V3(.21, .983, -2.47).lerp(V3(-.06, .045, .16).applyMatrix4(fd.matrixWorld).setY(.985), pp)); reach(h, 'armL', V3(-.21, .983, -2.47).lerp(V3(.1, .045, .16).applyMatrix4(fd.matrixWorld).setY(.985), pp * .0));
    speak(h, T0, 58.7, 61.2); smirk(h, .4, 1); P.brows(h, .1); blink(h, T0);
    K.dolly(cam, k, [.62, 1.6, -1.2], [.55, 1.58, -1.38], [.05, 1.28, -2.75]); camAlive(cam, T0); } };
} }));
// 19. "Sebab aku nak dia rasa selamat… dulu." — Firdaus walks out, relieved, folder under his arm; Haziq watches him go
S(st => ({ caption: 'Sebab aku nak dia rasa selamat…', setup() {
  const scene = boardroom2('day'), cam = K.camera(36), h = haziq(); seatBoss(scene, h); const f = firdaus(), fd = folder(); scene.add(f, fd); fd.open(0); fd.stamp(1); scene.door.rotation.y = 1.1;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Sebab aku nak dia rasa selamat…'], [64.35, 'Sebab aku nak dia rasa selamat… dulu.']]);
    bossSit(h); life(h, T0, { look: 0 }); deskHands(h, T0); smirk(h, .3 + .55 * smooth((T0 - 64.4) / .6), 1); blink(h, T0); h.parts.head.rotation.y += .25;
    const wk = clamp((T0 - 61.85) / 3.9), e = ease(wk); const p0 = V3(1.25, 0, -2.3), p1 = V3(1.35, 0, -.4), p2 = V3(1.68, 0, 3.9);
    const pos = e < .25 ? p0.clone().lerp(p1, e / .25) : p1.clone().lerp(p2, (e - .25) / .75); P.reset(f); at(f, pos.x, pos.z); f.rotation.y = e < .06 ? lerp(yawTo(f, 0, -2.9), yawTo(f, 1.68, 3.9), e / .06) : yawTo(f, 1.68, 3.9);
    life(f, T0, { look: 0 }); const dist = (e < .25 ? p0.distanceTo(p1) * e / .25 : p0.distanceTo(p1) + p1.distanceTo(p2) * (e - .25) / .75); walkBy(f, dist, .36, wk > 0 && wk < 1 ? 1 : 0);
    holdObj(f, 'armL', LW(f, -.31, 1.0, .1), fd, LW(f, -.08, -.02, 0).sub(LW(f, 0, 0, 0))); fd.rotation.set(0, f.rotation.y, PI / 2 - .12); smirk(f, .6, -1);
    K.dolly(cam, k, [.62, 1.5, -3.45], [.66, 1.5, -3.3], [1.4, 1.25, 1.2]); camAlive(cam, T0); } };
} }));
// 20. FLASHBACK — "Ingat ayat aku bisik kat Aina semalam? Ni dia." — the ballroom: he leans to her ear
S(st => ({ caption: 'Ingat ayat yang aku bisik kat Aina semalam?', filter: FLASH, setup() {
  const scene = dewan(), cam = K.camera(32), h = haziq(), a = aina(); scene.add(h, a); at(a, .3, 0, -PI / 2 + .25); const wet = wetRig(h); wet(1);
  const gs = standGuests(scene, [[-1.7, -1.7], [1.9, -2.0], [-.4, -2.6]], 540, 0, 0);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Ingat ayat yang aku bisik<br>kat Aina semalam?'], [69.7, 'Ni dia.']]);
    if (T0 < 68.0) setT(chip('SEMALAM…', smooth((t - .2) / .3) * (1 - smooth((T0 - 67.7) / .3)), 13, '#d8b060'), 1);
    const s = ease((T0 - 66.3) / 1.6); P.reset(h); at(h, lerp(-.7, -.22, s), lerp(.65, .2, s)); h.rotation.y = yawTo(h, .3, 0); life(h, T0, { look: 0 }); restArms(h, T0); walkBy(h, s * .66, .3, s > 0 && s < 1 ? 1 : 0); wet(1);
    h.parts.head.rotation.z += -.14 * s; h.parts.head.rotation.x += .06 * s; const wsp = T0 > 69.9 ? 1 : 0; h.parts.mouth.scale.set(1, 1 + wsp * 1.4 * Math.abs(Math.sin(T0 * 12)), 1); blink(h, T0);
    P.reset(a); life(a, T0, { look: 0 }); restArms(a, T0, .12); const lg = 1 - smooth((T0 - 67.3) / .5); if (lg > 0) laugh(a, T0, 0, .55 * lg); smirk(a, .3 * lg, 1); a.parts.head.rotation.y += .2 * s; blink(a, T0);
    gs.forEach((g, i) => { P.reset(g); life(g, T0 + i); restArms(g, T0); laugh(g, T0, i, .3); });
    K.dolly(cam, k, [-2.35, 1.75, 2.75], [-2.15, 1.74, 2.45], [.05, 1.52, .1]); camAlive(cam, T0); } };
} }));
// 21. "'Cincin kat jari kau…'" — her ring
S(st => ({ caption: '"Cincin kat jari kau…"', filter: FLASH, setup() {
  const scene = dewan(), cam = K.camera(30), a = aina(); scene.add(a); at(a, .3, 0, -PI / 2 + .25); const sp = sparkle(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(a); life(a, T0, { look: 0 }); restArms(a, T0, .12); smirk(a, .25, 1); blink(a, T0);
    const hp = holdObj(a, 'armL', LW(a, -.13, 1.18, .33), new T.Object3D()); sp(hp.clone().add(LW(a, .0, .03, .07).sub(LW(a, 0, 0, 0))), smooth((T0 - 71.25) / .3), T0);
    const tc = LW(a, 0, 1.2, 0), dir = hp.clone().sub(tc).setY(0).normalize(), side = V3(-dir.z, 0, dir.x), dd = lerp(1.35, 1.1, k);
    cam.position.copy(hp).addScaledVector(dir, dd).addScaledVector(side, .2).add(V3(0, .16, 0)); cam.lookAt(hp.clone().add(V3(0, .16, 0))); camAlive(cam, T0, .4); } };
} }));
// 22. "'BMW tunang kau…'" — the BMW in the night car park
S(st => ({ caption: '"BMW tunang kau…"', filter: FLASH, setup() {
  const scene = hotelLuar(), cam = K.camera(36), b = bmw5(); scene.add(b); b.position.set(10, 0, 4); b.rotation.y = -.35;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; K.dolly(cam, k, [11.9, 1.05, 9.6], [11.55, .98, 8.95], [10.05, .82, 6.6]); camAlive(cam, T0, .5); } };
} }));
// 23. "'Semua dibeli dengan duit syarikat aku.'" — the company statement on his desk, the lines circled in red
S(st => ({ caption: '"Semua dibeli dengan duit<br>syarikat aku."', setup() {
  const scene = boardroom2('day'), cam = K.camera(34), h = haziq(); seatBoss(scene, h);
  const sh = K.mesh(new T.PlaneGeometry(.3, .4), new T.MeshStandardMaterial({ map: ledgerTex(), roughness: .9 }), .06, .897, -2.34); sh.rotation.x = -PI / 2; sh.rotation.z = PI; scene.add(sh);
  const s2 = K.mesh(new T.PlaneGeometry(.3, .4), K.mat(0xf6f4ee), .3, .8965, -2.3); s2.rotation.x = -PI / 2; s2.rotation.z = PI + .2; scene.add(s2);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; bossSit(h); life(h, T0, { look: 0 }); h.parts.head.rotation.x += .35;
    const rows = [-.06, .12, .31, .46]; const step = clamp(Math.floor((T0 - 76.0) / .75), 0, 3), sl = ease(((T0 - 76.0) % .75) / .3), y0 = rows[Math.max(0, step - 1)], y1 = rows[step];
    const ry = T0 < 76 ? rows[0] : lerp(y0, y1, step === 0 ? 1 : sl); reach(h, 'armR', V3(.27, .985, -2.34 - (ry - .2) * .4 + .06)); reach(h, 'armL', V3(-.22, .983, -2.5));
    K.dolly(cam, k, [.42, 1.42, -2.52], [.38, 1.36, -2.48], [.05, .9, -2.3]); camAlive(cam, T0, .4); } };
} }));
// 24. "Tapi tu… bukan yang paling teruk." — late afternoon: the chair faces the window, the sky goes orange
S(st => ({ caption: 'Tapi tu…', setup() {
  const scene = boardroom2('dusk'), cam = K.camera(40), h = haziq(); seatBoss(scene, h); scene.boss.position.z = -3.3; scene.boss.top.rotation.y = .15; const sun = new T.PointLight(0xff9a50, 7, 3.5, 1.6); sun.position.set(.7, 1.7, -4.3); scene.add(sun);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Tapi tu…'], [80.9, 'Tapi tu… bukan yang paling teruk.']]);
    bossSit(h); life(h, T0, { look: 0 }); armHands(h, scene);
    h.parts.head.rotation.y += -.1; P.brows(h, -.15); blink(h, T0);
    K.dolly(cam, k, [.75, 1.5, -4.55], [.62, 1.48, -4.42], [0, 1.4, -3.0]); camAlive(cam, T0); } };
} }));
// 25. "Petang tu, Aina masuk bilik aku. Sorang." — the door; Aina, alone; the chair swings round to her
S(st => ({ caption: 'Petang tu, Aina masuk bilik aku.', setup() {
  const scene = boardroom2('dusk'), cam = K.camera(38), h = haziq(); seatBoss(scene, h); scene.boss.position.z = -3.3; const a = aina(); scene.add(a);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Petang tu, Aina masuk bilik aku.'], [85.8, 'Petang tu, Aina masuk bilik aku.<br>Sorang.']]);
    if (T0 > 83.0) setT(chip('PETANG · 5:40', smooth((T0 - 83.05) / .3) * (1 - smooth((T0 - 85.6) / .3)), 13, '#e8a060'), 1);
    const dk = ease((T0 - 83.6) / .8) * (1 - ease((T0 - 85.7) / .8)); scene.door.rotation.y = 1.2 * dk;
    const wk = clamp((T0 - 83.9) / 2.4), e = ease(wk), z = lerp(5.4, 3.75, e), x = lerp(1.72, 1.75, e); P.reset(a); at(a, x, z, PI); a.rotation.y = lerp(PI, yawTo(a, 0, -2.9), smooth((T0 - 85.9) / .6)); life(a, T0, { look: 0 }); restArms(a, T0, .12); walkBy(a, 5.4 - z, .22, wk > 0 && wk < 1 ? 1 : 0); blink(a, T0);
    if (T0 < 84.3) reach(a, 'armR', LW(a, .25, 1.05, .45));
    bossSit(h); life(h, T0, { look: 0 }); const tr = ease((T0 - 84.6) / 1.4); scene.boss.top.rotation.y = lerp(.35, PI - .25, tr); armHands(h, scene); blink(h, T0);
    K.dolly(cam, k, [-1.05, 1.6, -4.35], [-.98, 1.6, -4.2], [1.45, 1.3, 2.6]); camAlive(cam, T0); } };
} }));
// 26. "Bukan nak minta maaf." — Aina, close: chin up, cold
S(st => ({ caption: 'Bukan nak minta maaf.', setup() {
  const scene = boardroom2('dusk'), cam = K.camera(28), a = aina(); scene.add(a); at(a, 1.75, 3.75); a.rotation.y = yawTo(a, 0, -2.9);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(a); life(a, T0, { look: 0 }); restArms(a, T0, .12); a.parts.head.rotation.x += -.1; a.parts.eyes.forEach(e => e.scale.y = .72); P.brows(a, .25); blink(a, T0, 4);
    K.dolly(cam, k, [1.25, 1.62, 1.85], [1.3, 1.62, 2.0], [1.75, 1.55, 3.75]); camAlive(cam, T0, .6); } };
} }));
// 27. "Dia senyum…" — the slow smile
S(st => ({ caption: 'Dia senyum…', setup() {
  const scene = boardroom2('dusk'), cam = K.camera(26), a = aina(); scene.add(a); at(a, 1.75, 3.75); a.rotation.y = yawTo(a, 0, -2.9);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(a); life(a, T0, { look: 0 }); restArms(a, T0, .12); const s = ease((T0 - 89.2) / .7); smirk(a, .85 * s, 1); a.parts.head.rotation.x += -.08 - .05 * s; a.parts.head.rotation.z += .06 * s; P.brows(a, .2); blink(a, T0, 5);
    K.dolly(cam, k, [1.36, 1.62, 2.2], [1.4, 1.62, 2.38], [1.75, 1.56, 3.75]); camAlive(cam, T0, .5); } };
} }));
// 28. "…dan kunci pintu." — without looking, her hand finds the lock behind her and turns it. Click.
S(st => ({ caption: '…dan kunci pintu.', setup() {
  const scene = boardroom2('dusk'), cam = K.camera(36), a = aina(); scene.add(a); at(a, 1.58, 3.86); a.rotation.y = yawTo(a, 0, -2.9);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(a); life(a, T0, { look: 0 }); restArms(a, T0, .12); smirk(a, .7, 1); blink(a, T0);
    scene.updateMatrixWorld(true); const lp = scene.lock.getWorldPosition(new T.Vector3()), g = ease((T0 - 90.6) / .45), tw = ease((T0 - 91.15) / .22);
    scene.lock.rotation.z = -PI / 2 * tw; reach(a, 'armL', LW(a, -.3, .86, -.02).lerp(lp.clone().add(V3(0, .0, -.075)), g));
    K.dolly(cam, k, [3.75, 1.35, 3.72], [3.62, 1.33, 3.76], [1.8, 1.08, 4.08]); camAlive(cam, T0, .4); } };
} }));
// 29. "'Kalau kau bongkar Firdaus… aku jerit.'" — at the desk, one hand on the wood, a finger at him
S(st => ({ caption: '"Kalau kau bongkar Firdaus…"', setup() {
  const scene = boardroom2('dusk'), cam = K.camera(32), h = haziq(); seatBoss(scene, h); const a = aina(); scene.add(a);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Kalau kau bongkar Firdaus…"'], [94.7, '"Kalau kau bongkar Firdaus…<br>aku jerit."']]);
    bossSit(h); life(h, T0, { look: 0 }); deskHands(h, T0); P.brows(h, -.1); blink(h, T0); lookAt(h, V3(1.2, 1.62, -2.25), .55);
    const wk = clamp((T0 - 92.2) / .85), e = ease(wk); P.reset(a); at(a, lerp(1.4, 1.2, e), lerp(-1.6, -2.25, e)); a.rotation.y = yawTo(a, 0, -2.9); life(a, T0, { look: 0 }); restArms(a, T0, .12); walkBy(a, e * .68, .22, wk < 1 ? 1 : 0);
    const h1 = smooth((T0 - 93.0) / .25), h2 = smooth((T0 - 93.2) / .28); reach(a, 'armR', LW(a, .36, .72, .04).lerp(LW(a, .38, 1.13, .04), h1).lerp(LW(a, .34, .981 - a.position.y, .42).setY(.981), h2));
    const pt = smooth((T0 - 94.6) / .3), sh = LW(a, -.34, 1.38, 0), dir = HZHEAD.clone().sub(sh).normalize(); reach(a, 'armL', LW(a, -.32, .88, .04).lerp(sh.clone().addScaledVector(dir, .5), pt));
    speak(a, T0, 92.55, 95.35); a.parts.mouth.scale.y = Math.min(a.parts.mouth.scale.y, 2.2); smirk(a, .35, 1); P.brows(a, .45); a.parts.eyes.forEach(e => e.scale.y *= .78); blink(a, T0, 4.5);
    K.dolly(cam, k, [-.6, 1.6, -2.0], [-.5, 1.6, -2.08], [1.12, 1.45, -2.25]); camAlive(cam, T0, .6); } };
} }));
// 30. "Malam tu, telefon aku berbunyi lagi." — night; the desk lamp; the phone on the table lights up and buzzes; he picks it up
S(st => ({ caption: 'Malam tu,', setup() {
  const scene = boardroom2('night'), cam = K.camera(36), h = haziq(); seatBoss(scene, h); const tex = callTex('Pn. Rina', 'Setiausaha · Teraju Holdings'), ph = phoneFlat(tex); scene.add(ph);
  const glow = new T.PointLight(0xaac4ff, 0, 1.4, 1.5); scene.add(glow);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Malam tu,'], [98.9, 'Malam tu, telefon aku berbunyi lagi.']]);
    const ring = T0 > 99.0, pick = ease((T0 - 99.85) / .55); tex.draw(T0); if (!ring) { const g = tex.image.getContext('2d'); g.fillStyle = '#05060a'; g.fillRect(0, 0, SCW, SCH); tex.needsUpdate = true; }
    const base = V3(.3, .896, -2.3), held = V3(.24, 1.12, -2.55); const pp = base.clone().lerp(held, pick); if (ring && pick < .05) pp.x += Math.sin(T0 * 90) * .002;
    ph.position.copy(pp); ph.rotation.set(-1.2 * pick, -.3, 0); glow.intensity = ring ? 1.5 : 0; glow.position.copy(ph.position).add(V3(0, .12, .05));
    bossSit(h); life(h, T0, { look: 0 }); const g1 = smooth((T0 - 99.55) / .35); reach(h, 'armR', V3(.2, .983, -2.47).lerp(pp.clone().add(V3(0, .08, -.02)), g1)); reach(h, 'armL', V3(-.2, .983, -2.47));
    h.parts.head.rotation.x += .1 + .2 * smooth((T0 - 99.1) / .4) * (1 - pick); P.brows(h, -.1); blink(h, T0);
    K.dolly(cam, k, [1.55, 1.55, -1.25], [1.42, 1.52, -1.45], [.05, 1.15, -2.7]); camAlive(cam, T0); } };
} }));
// 31. "'Tuan Haziq… ada laporan polis. Atas nama Tuan.'" — the phone at his ear; red and blue start to sweep the glass
S(st => ({ caption: '"Tuan Haziq…"', setup() {
  const scene = boardroom2('night'), cam = K.camera(34), h = haziq(); seatBoss(scene, h); h.userData.hrPad = .07; const pl = policeLights(scene);
  const ph = new T.Group(); scene.add(ph); ph.add(box(.076, .152, .011, 0x111116, 0, 0, 0, { metalness: .5, roughness: .35 }));
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Tuan Haziq…"'], [102.3, '"Tuan Haziq… ada laporan polis."'], [104.25, '"Ada laporan polis.<br>Atas nama Tuan."']]);
    if (T0 > 102.4) setT(chip('LAPORAN POLIS · ATAS NAMA: HAZIQ', smooth((T0 - 102.45) / .3), 13, '#ff5a4a'), 1);
    pl(T0, smooth((T0 - 102.5) / 1.2)); bossSit(h); life(h, T0, { look: 0 }); const hp = holdObj(h, 'armR', LW(h, .21, 1.6, .08), new T.Object3D());
    ph.position.copy(hp).add(LW(h, .05, .1, -.04).sub(LW(h, 0, 0, 0))); ph.rotation.set(0, PI / 2 - .6, 0); ph.rotateZ(-.15); reach(h, 'armL', V3(-.2, .983, -2.47));
    P.brows(h, -.15 - .5 * smooth((T0 - 102.6) / .5)); h.parts.eyes.forEach(e => e.scale.y = 1 - .25 * smooth((T0 - 104.4) / .5)); blink(h, T0, 4);
    K.dolly(cam, k, [.78, 1.55, -1.25], [.7, 1.53, -1.42], [.02, 1.42, -2.9]); camAlive(cam, T0); } };
} }));
// 32. "Laporan apa? Dan siapa… yang sebenarnya buat?" — push in on his eyes; the lights sweep; cut to black
S(st => ({ caption: 'Laporan apa?', setup() {
  const scene = boardroom2('night'), cam = K.camera(28), h = haziq(); seatBoss(scene, h); h.userData.hrPad = .07; const pl = policeLights(scene);
  const ph = new T.Group(); scene.add(ph); ph.add(box(.076, .152, .011, 0x111116, 0, 0, 0, { metalness: .5, roughness: .35 }));
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Laporan apa?'], [107.6, 'Laporan apa?<br>Dan siapa… yang sebenarnya buat?'], [110.45, '']]);
    pl(T0, 1); bossSit(h); life(h, T0, { look: 0 }); const dn = ease((T0 - 106.3) / 1.2);
    const hp = holdObj(h, 'armR', LW(h, .21, 1.6, .08).lerp(V3(.22, .983, -2.47), dn), new T.Object3D()); ph.position.copy(hp).add(LW(h, .05, .1 * (1 - dn) + .01, -.04).sub(LW(h, 0, 0, 0))); ph.rotation.set(-PI / 2 * dn, PI / 2 * (1 - dn) - .6, 0);
    reach(h, 'armL', V3(-.2, .983, -2.47)); P.brows(h, -.55); h.parts.eyes.forEach(e => e.scale.y = .72); h.parts.head.rotation.y += -.08 * smooth((T0 - 108.4) / 1.0); blink(h, T0, 5);
    const blk = smooth((T0 - 110.35) / .08); document.getElementById('c').style.filter = `brightness(${1 - blk})`;
    if (T0 > 110.8) setT(`<div style="position:absolute;top:44%;left:0;right:0;opacity:${smooth((T0 - 110.8) / .5)}"><div style="font-size:.62em;letter-spacing:.4em;color:#f6f0e2">BERSAMBUNG…</div></div>`, 1);
    camTo(cam, [lerp(.55, .2, ease(t / 4.6)), lerp(1.53, 1.5, ease(t / 4.6)), lerp(-1.35, -1.9, ease(t / 4.6))], [0, 1.46, -2.9]); camAlive(cam, T0, .7); } };
} }));
