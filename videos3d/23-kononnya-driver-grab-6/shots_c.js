// ---------- that afternoon: the ride ----------
/** me at the wheel of my old car, both hands on it; o.look */
function driveMe(scene, h, T0, o = {}) { carSit(h, -.38, .15); sitLife(h, T0, { look: .006 }); const w = scene.wheel; w.updateMatrixWorld(true); const s = Math.sin(T0 * .5) * .02;
  reach(h, 'armL', w.localToWorld(V3(-.15, .03 + s, 0))); reach(h, 'armR', w.localToWorld(V3(.15, .03 - s, 0))); lookAt(h, o.look || V3(-.38, 1.4, 6), o.lw ?? .7); }
function rideCar(o = {}) { const scene = carInside(o), c = { scene }; c.h = haziq(); scene.add(c.h); if (o.ts) { c.ts = tansri(); scene.add(c.ts); }
  c.tex = rideTex({ t0: o.t0 ?? 107.5, hl: o.hl, name: 'Hashim' }); c.ph = phone5(c.tex, .3); scene.phoneMount.add(c.ph); c.ph.rotation.set(0, 0, 0); c.ph.position.set(0, 0, 0); return c; }
// 43. "Petang tu… satu tempahan masuk." — my old car in the late sun; the phone on the dash lights up: a new booking
S(st => ({ caption: 'Petang tu… satu tempahan masuk.', noSafe: true, cine: { fstop: 1.3, flare: () => SC43.sun.position, flareGain: 1.0, streak: .5, bokehBoost: 2 }, setup() { const c = rideCar(), scene = c.scene, cam = K.camera(40); window.SC43 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.drive(T0); scene.bump(T0); c.tex.draw(T0); const ping = sm(T0, 107.6, .4);
    driveMe(scene, c.h, T0, { look: V3(-.38, 1.4, 6).lerp(c.ph.getWorldPosition(V3()), ping * .8) });
    const P0 = c.ph.getWorldPosition(V3()), H = hd5(c.h); cam6(cam, [lerp(-.56, -.6, ease(k)), 1.62, lerp(1.85, 1.7, ease(k))], H.clone().add(V3(-.2, .1, 0)).lerp(P0, ping * .4), H.clone().lerp(P0, ping * .7)); camAlive(cam, T0, .2); } };
} }));
// 44. "Penumpang…" — the screen, close: the passenger's name
S(st => ({ caption: 'Penumpang…', noSafe: true, cine: { fstop: 2.2, bloom: .7 }, setup() { const c = rideCar({ t0: 100, hl: T0 => sm(T0, 109.6, .4) }), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.drive(T0); scene.bump(T0); c.tex.draw(T0); driveMe(scene, c.h, T0, { look: c.ph.getWorldPosition(V3()) });
    c.ph.updateMatrixWorld(true); const F = c.ph.localToWorld(V3(0, -.02, 0)); cam6(cam, c.ph.localToWorld(V3(.01, -.005, lerp(.32, .26, ease(k)))), F, F); camAlive(cam, T0, .08); } };
} }));
// 45. "Ayah." — outside the tower, gold light down the street: my father waits alone at the kerb; my car pulls up in front of him
S(st => ({ caption: 'Ayah.', noSafe: true, cine: { fstop: 1.4, flare: () => SUN6, flareGain: 1.2, streak: .6, bokehBoost: 2.5 }, setup() { const scene = streetTower(), cam = K.camera(40); const ts = tansri(), car = myvi(); car.rotation.y = PI / 2; scene.add(ts, car);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const u = es(T0, 110.4, 1.25); car.position.set(lerp(-9, .4, u), 0, -1.35); car.wheels && car.wheels.forEach(w => w.rotation.z = -T0 * 8 * (1 - u));
    P.reset(ts); at(ts, 1.1, -3.6, 0, .16); stand(ts, T0, { arms: true, sway: .4 }); ts.updateMatrixWorld(true); reach(ts, 'armL', LW(ts, -.08, .98, -.24)); reach(ts, 'armR', LW(ts, .08, .98, -.24)); lookAt(ts, car.position.clone().add(V3(0, 1.2, 0)), .6);
    const L = V3(.9, 1.45, -3.3); cam6(cam, [lerp(2.5, 2.3, ease(k)), 1.05, lerp(.6, .3, ease(k))], L, hd5(ts)); camAlive(cam, T0, .25); } };
} }));
// 46. "Hantar ayah… jumpa mak kau." — in the back seat of my old car: Tan Sri Hashim, looking out at the late sun
S(st => ({ caption: '"Hantar ayah…<br>jumpa mak kau."', noSafe: true, cine: { fstop: 1.2, flare: () => SC46.sun.position, flareGain: .8, streak: .4, bokehBoost: 2 }, setup() { const c = rideCar({ ts: true, t0: 100 }), scene = c.scene, cam = K.camera(40); window.SC46 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.drive(T0); scene.bump(T0); c.tex.draw(T0); driveMe(scene, c.h, T0);
    const ts = c.ts; carSit(ts, 0, -.9); sitLife(ts, T0, { br: .3 }); hands6(ts, .4, .76, .17, T0); lookAt(ts, V3(-3, 1.3, -.5).lerp(V3(0, 1.45, .9), sm(T0, 111.9, .5)), .6); speak(ts, T0, 111.95, 113.75); P.brows(ts, -.2);
    const H = hd5(ts); cam6(cam, [lerp(.2, .16, ease(k)), 1.5, lerp(.82, .74, ease(k))], H.clone().add(V3(0, -.15, 0)), H); camAlive(cam, T0, .15); } };
} }));

// ---------- the cemetery at sunset ----------
const TSK = [.78, -.62], HZS = [1.45, .35], HZK2 = [.86, .22];
function grave6() { const scene = cemetery(), c = { scene }; c.ts = tansri(); c.h = haziq(); scene.add(c.ts, c.h); return c; }
/** my father kneeling at her headstone (k: 0 standing .. 1 down) */
function kneelTS(c, T0, k, o = {}) { const ts = c.ts; P.reset(ts); at(ts, TSK[0], TSK[1], 0); { const u = o.turn || 0; ts.rotation.y = yawTo(ts, lerp(0, HZS[0], u), lerp(-.5, HZS[1], u)); } stand(ts, T0, { arms: true, sway: .25 * (1 - k) }); kneel(ts, k, .0);
  ts.updateMatrixWorld(true); if (o.hand) { const hs = V3(.1, .58, -.86), u = clamp(o.hand); reach(ts, 'armL', LW(ts, -.2, .95, .1).lerp(hs, ease(u))); } else reach(ts, 'armL', LW(ts, -.2, .95, .12)); reach(ts, 'armR', LW(ts, .2, .95, .12));
  lookAt(ts, o.look || V3(0, .4, -.85), .75); P.brows(ts, o.brow ?? -.35); }
// 47. "Atas kubur mak… dah ada bunga segar." — the cemetery in gold; kemboja trees, the sun low behind them; we walk in along the path
S(st => ({ caption: 'Atas kubur mak…<br>dah ada bunga segar.', noSafe: true, cine: { fstop: 1.6, flare: () => SC47.sunPt, flareGain: 1.3, streak: .6, bokehBoost: 2.5 }, setup() { const c = grave6(), scene = c.scene, cam = K.camera(42); window.SC47 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; walkPath(c.ts, T0, 114.0, [[1.6, 4.6], [1.6, 1.0], [TSK[0] + .25, TSK[1] + .3]], .78, .3); walkPath(c.h, T0, 114.35, [[1.65, 5.4], [1.62, 1.6], [HZS[0], HZS[1]]], .78, .3);
    lookAt(c.ts, V3(0, .3, 0), .5 * sm(T0, 116.0, .6)); const L = hd5(c.ts).lerp(hd5(c.h), .5).add(V3(-.6, -.4, -.6)); cam6(cam, [lerp(-1.9, -1.6, ease(k)), lerp(1.05, 1.2, ease(k)), lerp(5.2, 4.8, ease(k))], L, hd5(c.ts)); camAlive(cam, T0, .25); } };
} }));
// 48. "Dengan satu kad. Tulisan tangan Rina." — low over the grave: fresh petals, a bunch of flowers, a small card against the headstone
S(st => ({ caption: 'Dengan satu kad.<br>Tulisan tangan Rina.', noSafe: true, cine: { fstop: 1.4, flare: () => SC48.sunPt, flareGain: 1.0, streak: .5, bokehBoost: 3 }, setup() { const c = grave6(), scene = c.scene, cam = K.camera(36); window.SC48 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(c.ts); at(c.ts, TSK[0] + .25, TSK[1] + .3, yawTo(c.ts, 0, -.3)); stand(c.ts, T0, { arms: true, sway: .3 }); c.ts.updateMatrixWorld(true); reach(c.ts, 'armL', LW(c.ts, -.08, .98, -.24)); reach(c.ts, 'armR', LW(c.ts, .08, .98, -.24)); lookAt(c.ts, V3(-.08, .2, -.8), .8);
    P.reset(c.h); at(c.h, HZS[0], HZS[1], yawTo(c.h, 0, -.5)); stand(c.h, T0); lookAt(c.h, V3(-.08, .2, -.8), .7);
    scene.card.updateMatrixWorld(true); const C = scene.card.getWorldPosition(V3()); cam6(cam, [lerp(.15, .05, ease(k)), lerp(.62, .5, ease(k)), lerp(.75, .35, ease(k))], C.clone().add(V3(0, .02, .25)), C); camAlive(cam, T0, .12); } };
} }));
// 49. "Terima kasih sebab maafkan saya, kak." — the card, close enough to read
S(st => ({ caption: '"Terima kasih sebab maafkan saya, kak."', noSafe: true, cine: { fstop: 2.4, flare: () => SC49.sunPt, flareGain: .6, bokehBoost: 3 }, setup() { const c = grave6(), scene = c.scene, cam = K.camera(30); window.SC49 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; kneelTS(c, T0, 0); P.reset(c.h); at(c.h, HZS[0], HZS[1], yawTo(c.h, 0, -.5)); stand(c.h, T0);
    scene.card.updateMatrixWorld(true); const C = scene.card.localToWorld(V3(0, 0, 0)), N = scene.card.localToWorld(V3(0, 0, 1)).sub(C).normalize(); cam6(cam, C.clone().addScaledVector(N, lerp(.36, .28, ease(k))).add(V3(0, .01, 0)), C, C); camAlive(cam, T0, .06); } };
} }));
// 50. "Ayah melutut." — he goes down on his knees beside her
S(st => ({ caption: 'Ayah melutut.', noSafe: true, cine: { fstop: 1.6, flare: () => SC50.sunPt, flareGain: 1.2, streak: .6, bokehBoost: 2.5 }, setup() { const c = grave6(), scene = c.scene, cam = K.camera(40); window.SC50 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; kneelTS(c, T0, es(T0, 122.95, 1.2)); P.reset(c.h); at(c.h, HZS[0], HZS[1], yawTo(c.h, ...TSK)); stand(c.h, T0, { arms: true }); restArms(c.h, T0, .09); lookAt(c.h, hd5(c.ts), .7);
    const L = V3(.7, .95, -.45); cam6(cam, [lerp(-1.7, -1.5, ease(k)), 1.05, lerp(1.5, 1.3, ease(k))], L, hd5(c.ts)); camAlive(cam, T0, .2); } };
} }));
// 51. "Maafkan abang…" — close: his hand on her headstone
S(st => ({ caption: '"Maafkan abang…"', noSafe: true, cine: { fstop: 1.2, flare: () => SC51.sunPt, flareGain: 1.0, streak: .5, bokehBoost: 3 }, setup() { const c = grave6(), scene = c.scene, cam = K.camera(38); window.SC51 = scene; const tr = tear6(scene, c.ts, 1);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; kneelTS(c, T0, 1, { hand: sm(T0, 124.7, .9), brow: -.5 }); P.reset(c.h); at(c.h, HZS[0], HZS[1], yawTo(c.h, ...TSK)); stand(c.h, T0); speak(c.ts, T0, 125.1, 126.1); tr(T0, sm(T0, 125.4, .6));
    const H = hd5(c.ts); cam6(cam, [lerp(-.95, -.88, ease(k)), H.y + .02, lerp(-.15, -.3, ease(k))], H.clone().add(V3(-.05, -.18, -.05)), H); camAlive(cam, T0, .15); } };
} }));
// 52. "Lepas tu dia pandang aku." — over my shoulder: he looks up at me
S(st => ({ caption: 'Lepas tu dia pandang aku.', noSafe: true, cine: { fstop: 1.3, flare: () => SC52.sunPt, flareGain: .9, streak: .5, bokehBoost: 3 }, setup() { const c = grave6(), scene = c.scene, cam = K.camera(38); window.SC52 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const up = es(T0, 126.7, .8); kneelTS(c, T0, 1, { hand: 1 - up, turn: up * .55, look: V3(0, .4, -.85).lerp(hd5(c.h), up), brow: -.45 });
    P.reset(c.h); at(c.h, HZS[0], HZS[1], yawTo(c.h, ...TSK)); stand(c.h, T0, { arms: true }); restArms(c.h, T0, .09); lookAt(c.h, hd5(c.ts), .8);
    const Tq = hd5(c.ts); cam6(cam, [lerp(.25, .32, ease(k)), 1.35, lerp(1.0, .9, ease(k))], Tq.clone().add(V3(-.18, -.05, 0)), Tq); camAlive(cam, T0, .2); } };
} }));
// 53. "Maafkan ayah, Haziq." — him, from where I stand: looking up at me, crying
S(st => ({ caption: '"Maafkan ayah, Haziq."', noSafe: true, cine: { fstop: 1.2, flare: () => SC53.sunPt, flareGain: .9, streak: .5, bokehBoost: 3 }, setup() { const c = grave6(), scene = c.scene, cam = K.camera(38); window.SC53 = scene; const tr = tear6(scene, c.ts, -1), tr2 = tear6(scene, c.ts, 1);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; kneelTS(c, T0, 1, { hand: 0, turn: .55, look: hd5(c.h), brow: -.55 }); P.reset(c.h); at(c.h, HZS[0], HZS[1], yawTo(c.h, ...TSK)); stand(c.h, T0); speak(c.ts, T0, 128.45, 129.55); tr(T0, 1); tr2(T0, sm(T0, 128.8, .5));
    const Tq = hd5(c.ts); cam6(cam, [lerp(.2, .12, ease(k)), 1.72, lerp(1.0, .88, ease(k))], Tq.clone().add(V3(0, -.12, 0)), Tq); camAlive(cam, T0, .15); } };
} }));
// 54. "Malam tu… dia orang panggil aku driver grab." — I kneel beside him and put my hand on his shoulder; past us, the sun goes down behind the trees
S(st => ({ caption: 'Malam tu…<br>dia orang panggil aku driver grab.', noSafe: true, cine: { fstop: 1.8, flare: () => SC54.sunPt, flareGain: 1.4, streak: .7, bokehBoost: 2.5 }, setup() { const c = grave6(), scene = c.scene, cam = K.camera(42); window.SC54 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; kneelTS(c, T0, 1, { hand: .3, look: V3(0, .5, -.85), brow: -.3 }); const h = c.h, dn = es(T0, 130.1, 1.1);
    P.reset(h); at(h, lerp(HZS[0], HZK2[0], dn), lerp(HZS[1], HZK2[1], dn), 0); h.rotation.y = yawTo(h, 0, -.6); stand(h, T0, { arms: true }); kneel(h, dn, 0); h.updateMatrixWorld(true);
    c.ts.updateMatrixWorld(true); const sh = LW(c.ts, .37, 1.41, -.05).add(V3(0, -.4, 0)); { const na = nearArm(h, sh), sx = na === 'armR' ? 1 : -1; reach(h, na, LW(h, .2 * sx, .95, .12).lerp(sh, sm(T0, 130.9, .8))); reach(h, other(na), LW(h, -.2 * sx, .95, .12)); } lookAt(h, V3(0, .4, -.85), .6);
    const L = V3(-.8, 1.25, -2.2); cam6(cam, [lerp(3.6, 3.3, ease(k)), lerp(1.2, 1.3, ease(k)), lerp(2.5, 2.2, ease(k))], L, hd5(c.ts).lerp(hd5(h), .5)); camAlive(cam, T0, .2); } };
} }));

// ---------- the road home ----------
function roadSunset() { const scene = new T.Scene(); scene.fog = new T.Fog(0xf0b888, 30, 170); goldenSky(scene, 9); scene.sun.position.set(-160, 11, -4); scene.sun.scale.setScalar(2.2);
  scene.add(new T.HemisphereLight(0xffd8b0, 0x4a3a28, .8)); const sun = new T.DirectionalLight(0xffc080, 2.4); sun.position.set(-30, 5, -1); sun.target.position.set(0, 0, 0); scene.add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 12, bottom: -12, near: 1, far: 80 }); sun.shadow.bias = -.0008;
  const gt = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#8a8a4a'; g.fillRect(0, 0, w, h); const r = rng(8); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${90 + r() * 60},${100 + r() * 50},${40 + r() * 30},.5)`; g.fillRect(r() * w, r() * h, 2, 4); } }, [60, 60]);
  scene.add(K.mesh(new T.BoxGeometry(400, .04, 200), new T.MeshStandardMaterial({ map: gt, roughness: 1 }), -100, -.03, 0));
  scene.add(K.mesh(new T.BoxGeometry(400, .03, 6.5), K.mat(0x3a3a3e, { roughness: .85 }), -100, -.0, 0)); for (let x = -290; x < 90; x += 5) scene.add(K.mesh(new T.BoxGeometry(2.4, .01, .12), K.mat(0xe8e4d8), x, .02, 0)); for (const z of [-3.1, 3.1]) scene.add(K.mesh(new T.BoxGeometry(400, .012, .1), K.mat(0xe8e4d8), -100, .02, z));
  const r = rng(17); for (let x = -260; x < 40; x += 9 + r() * 5) for (const sz of [-1, 1]) { const tr = new T.Group(); tr.position.set(x, 0, sz * (7 + r() * 4)); scene.add(tr); tr.add(cyl(.16, .22, 3.4, 0x5a4030, 0, 1.7, 0, 8)); for (let i = 0; i < 4; i++) tr.add(K.mesh(new T.SphereGeometry(1.1 + r() * .5, 12, 10), K.mat([0x3a5a2a, 0x4a6a30, 0x2f4a24][i % 3], { roughness: .9 }), (r() - .5) * 1.2, 3.6 + r() * 1.0, (r() - .5) * 1.2)); }
  for (let x = -250; x < 40; x += 30) { scene.add(cyl(.09, .11, 8, 0x4a3a2a, x, 4, -5, 8)); scene.add(K.mesh(new T.BoxGeometry(.1, .1, 1.6), K.mat(0x3a2a1a), x, 7.6, -5)); }
  for (let i = 0; i < 6; i++) { const hl = K.mesh(new T.SphereGeometry(30 + i * 6, 24, 12), K.mat(0x8a7a7a, { roughness: 1 }), -230 + i * 10, -18, (i % 2 ? -1 : 1) * (60 + i * 12)); hl.scale.y = .5; scene.add(hl); }
  return scene; }
// 55. "Hari ni… aku memang driver." — my old car runs down a tree-lined road, straight into the setting sun
S(st => ({ caption: 'Hari ni…<br>aku memang driver.', noSafe: true, cine: { fstop: 2.0, flare: () => SC55.sun.position, flareGain: 1.5, streak: .8, bokehBoost: 2 }, setup() { const scene = roadSunset(), cam = K.camera(38); window.SC55 = scene; const car = myvi(); car.rotation.y = -PI / 2; scene.add(car);
  const tl = []; for (const s of [-1, 1]) { const m = new T.Mesh(new T.SphereGeometry(.05, 10, 8), HDR(0xff3020, 4)); scene.add(m); tl.push([m, s]); }
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const x = -(T0 - 133.2) * 7.5 - 2; car.position.set(x, .0 + Math.sin(T0 * 9) * .004, -1.55); car.wheels && car.wheels.forEach(w => w.rotation.z = T0 * 20);
    tl.forEach(([m, s]) => m.position.set(x + 1.98, .85, -1.55 + s * .62));
    cam6(cam, [x + lerp(7.0, 9.5, ease(k)), lerp(1.0, 1.4, ease(k)), lerp(-2.4, -2.1, ease(k))], V3(x - 6, 1.6, -1.2), V3(x, .9, -1.55)); camAlive(cam, T0, .3); } };
} }));
// 56. "Untuk ayah aku." — inside, from behind: him in the back seat, me at the wheel, the sun in the windscreen. TAMAT.
S(st => ({ caption: 'Untuk ayah aku.', noSafe: true, cine: { fstop: 1.6, flare: () => SC56.sun.position, flareGain: 1.4, streak: .7, bokehBoost: 2 }, setup() { const c = rideCar({ ts: true, t0: 100 }), scene = c.scene, cam = K.camera(44); window.SC56 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.drive(T0); scene.bump(T0); c.tex.draw(T0); driveMe(scene, c.h, T0);
    const ts = c.ts; carSit(ts, 0, -.9); sitLife(ts, T0, { br: .3 }); hands6(ts, .4, .76, .17, T0); lookAt(ts, V3(-3, 1.4, 2), .5); smirk(ts, .3, 1); P.brows(ts, .05);
    capAt(T0, [[0, 'Untuk ayah aku.'], [137.9, '']]);
    const o = sm(T0, 138.2, 1.0), fade = sm(T0, 140.4, 1.0);
    setT(`<div style="position:absolute;inset:0;background:rgba(0,0,0,${.35 * o + .65 * fade})"></div><div style="position:absolute;top:38%;left:0;right:0;opacity:${o * (1 - fade)}"><div style="font-size:1.6em;letter-spacing:.3em;color:#ffd24a">TAMAT</div><div style="font-size:.46em;letter-spacing:.3em;color:#f6f0e2;margin-top:.9em">KONONNYA DRIVER GRAB</div><div style="font-size:.36em;letter-spacing:.26em;color:#f6f0e2;opacity:.7;margin-top:.5em">TERIMA KASIH SEBAB IKUT SAMPAI HABIS</div></div>`, 1);
    cam6(cam, [lerp(.6, .55, ease(k)), 1.6, lerp(-1.35, -1.2, ease(k))], V3(-.3, 1.3, 3), hd5(ts)); camAlive(cam, T0, .15); } };
} }));

// ============ STINGER after TAMAT: the lockup, the same night ============
const VO7 = 142.5;   // the stinger's voice starts here (voice_lokap.wav)
/** Firdaus on the bench, the same night: elbows in, eyes on his empty hands (no watch, no ring of keys, nothing) */
function fLok(f, T0) { seat6(f, .15, -1.27, 0, .46); sitLife(f, T0, { br: .55, blink: 4.8, look: .004 }); f.updateMatrixWorld(true);
  const j = .012 * Math.sin(T0 * .45); reach(f, 'armL', front6(f, .3, .7 + j, -.1)); reach(f, 'armR', front6(f, .3, .7 - j, .1));
  lookAt(f, front6(f, .3, .66, 0), .95); f.parts.head.rotation.x += .22; P.brows(f, -.22); }
// 57. "Dan Firdaus… malam tu… dia tidur dalam lokap." — black, the cell door clangs; then through the bars: Firdaus alone on the concrete bench
S(st => ({ caption: '', noSafe: true, cine: { fstop: 3.2, maxBlur: 24, bokehBoost: 3, flare: () => SC57.tube, flareGain: .8, streak: .5 }, setup() { const scene = lokap(), cam = K.camera(40); window.SC57 = scene;
  const f = firdausLokap(); scene.add(f);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.flick(T0); fLok(f, T0);
    capAt(T0, [[0, ''], [VO7 - .05, 'Dan Firdaus…'], [VO7 + 2.0, 'malam tu…<br>dia tidur dalam lokap.']]);
    const blk = 1 - sm(T0, 141.95, .8), lo = sm(T0, 142.7, .7) * (1 - sm(T0, 146.6, .8));
    setT(`<div style="position:absolute;inset:0;background:rgba(0,0,0,${blk})"></div><div style="position:absolute;top:9%;left:0;right:0;opacity:${lo}"><div style="font-size:.34em;letter-spacing:.32em;color:#f6f0e2">LOKAP IPD DANG WANGI</div><div style="font-size:.26em;letter-spacing:.3em;color:#f6f0e2;opacity:.7;margin-top:.5em">MALAM YANG SAMA</div></div>`, 1);
    const H = hd5(f); cam6(cam, [lerp(.5, .42, ease(k)), lerp(1.3, 1.24, ease(k)), lerp(1.85, 1.5, ease(k))], H.clone().add(V3(0, -.12, 0)), H); camAlive(cam, T0, .12); } };
} }));
// 58. "Kali ini… tak ada siapa datang jamin dia." — the camera drifts off him, down the empty corridor; at its far end the duty-room door swings shut; dark
S(st => ({ caption: '', noSafe: true, cine: { fstop: 2.6, maxBlur: 24, bokehBoost: 3, flare: () => SC58.tube, flareGain: .7, streak: .5 }, setup() { const scene = lokap(), cam = K.camera(46); window.SC58 = scene;
  const f = firdausLokap(); scene.add(f);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.flick(T0); fLok(f, T0); scene.farDoor(es(T0, 150.9, .9));
    capAt(T0, [[0, 'Kali ini…'], [VO7 + 6.9, 'Kali ini…<br>tak ada siapa datang jamin dia.'], [151.7, '']]);
    const blk = sm(T0, 151.8, 1.0); setT(`<div style="position:absolute;inset:0;background:rgba(0,0,0,${blk})"></div>`, 1);
    const p = es(T0, 148.6, 2.4), H = hd5(f), D = V3(-6.9, 1.15, 1.95);
    cam6(cam, [lerp(-.15, -.75, p), lerp(1.35, 1.5, p), lerp(1.7, 2.4, p)], H.clone().add(V3(0, -.1, 0)).lerp(D, p), H.clone().lerp(D, p)); camAlive(cam, T0, .1); } };
} }));
