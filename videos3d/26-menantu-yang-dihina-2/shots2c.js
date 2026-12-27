// ================= the night =================
const SOFA_TOP = .55;   // the sofa cushion top (.42 base + .12 cushion): sit ON it, not in it
// 27. "Malam tu… bank telefon." — my living room, late: me alone on the sofa; the phone on the coffee table lights up and buzzes; I reach for it
S(st => ({ caption: 'Malam tu…<br>bank telefon.', noSafe: true, cine: { fstop: 2.0, bokehBoost: 2.5, bloom: .8 }, setup() { const scene = homeNight(), cam = K.camera(30), d = din(1), ph = phone5(bankCallTex('call'), .35); scene.add(d, ph);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; seat6(d, -.3, .85, PI, SOFA_TOP); sitLife(d, T0); P.brows(d, -.35); d.parts.head.rotation.x += .12;
    const ring = T0 > 82.9 ? 1 : 0, pick = es(T0, 83.4, .7), P0 = V3(-.12, .455, -.25).add(V3(Math.sin(T0 * 60) * .003 * ring * (1 - pick), 0, 0));
    if (pick < .02) { ph.position.copy(P0); ph.rotation.set(-PI / 2, 0, .3); } else { const hp = holdObj(d, 'armR', P0.clone().lerp(LW(d, .1, 1.0, .4), pick), ph); ph.rotation.set(lerp(-PI / 2, -.5, pick), PI, 0); }
    ph.light.intensity = ring ? .35 + .15 * Math.sin(T0 * 9) : .05; lookAt(d, P0.clone().lerp(LW(d, .1, 1.0, .4), pick), .9 * es(T0, 82.95, .3));
    K.dolly(cam, k, [2.4, 1.7, -2.6], [2.1, 1.6, -2.25], [-.3, .9, .3]); cam.userData.look = V3(-.3, .9, .3); cam.userData.focusPt = V3(-.25, .8, .2); camAlive(cam, T0, .12); } };
} }));
// 28. "Tuan… 2 juta ringgit baru dikeluarkan dari akaun syarikat." — over my shoulder: the screen, the number
S(st => ({ caption: 'Tuan…', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3, bloom: .9 }, setup() { const scene = homeNight(), cam = K.camera(30), d = din(1), call = bankCallTex('call'), alert = bankCallTex('alert'), ph = phone5(call, .4); scene.add(d, ph);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Tuan…'], [85.2, '2 juta ringgit…'], [86.3, '2 juta ringgit…<br>baru dikeluarkan dari akaun syarikat.']]); seat6(d, -.3, .85, PI, SOFA_TOP); sitLife(d, T0); P.brows(d, -.4);
    const scr = ph.children.find(m => m.material && m.material.map); if (scr) { const want = T0 > 85.2 ? alert : call; if (scr.material.map !== want) { scr.material.map = want; scr.material.needsUpdate = true; } }
    d.updateMatrixWorld(true); holdPhone(d, ph, .08, 1.08, .36); const H = ph.position.clone();
    const F = FACE(d), cp = H.clone().lerp(F, lerp(.62, .5, ease(k))).add(V3(.04, .03, 0)); cam6(cam, cp, H, H); camAlive(cam, T0, .08); } };
} }));
// 29. "Guna surat kuasa… yang isteri aku sendiri serahkan." — the phone goes down; I look at our wedding photo on the wall
S(st => ({ caption: 'Guna surat kuasa…', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3 }, setup() { const scene = homeNight(), cam = K.camera(32), d = din(1), ph = phone5(bankCallTex('alert'), .3); scene.add(d, ph);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Guna surat kuasa…'], [89.5, 'Guna surat kuasa…<br>yang isteri aku sendiri serahkan.']]); seat6(d, -.3, .85, PI, SOFA_TOP); sitLife(d, T0);
    d.updateMatrixWorld(true); const low = es(T0, 88.0, 1.0); holdObj(d, 'armR', LW(d, .12, lerp(1.0, .62, low), lerp(.38, .3, low)), ph); ph.rotation.set(-.5 - 1.0 * low, PI, 0);
    const PHOTO = V3(-3.13, 1.7, -.6); lookAt(d, PHOTO, .95 * es(T0, 88.6, .9)); d.rotation.y += -.35 * es(T0, 88.6, .9); P.brows(d, -.55 * es(T0, 89.2, .8)); d.parts.eyes.forEach(e => e.scale.y *= 1 - .2 * es(T0, 90.0, .6));
    K.dolly(cam, k, [1.25, 1.55, 2.25], [.95, 1.52, 2.0], [-3.13, 1.6, -.6]); cam.userData.look = V3(-3.13, 1.62, -.6); cam.userData.focusPt = V3(-3.13, 1.7, -.6); camAlive(cam, T0, .08); } };
} }));
// 30. "Berapa banyak lagi… yang Izzah dah bagi pada Arif… tanpa tanya aku." — Arif's house: the dark sofa, the TV's blue light, the surat kuasa in one hand, the phone in the other. He smiles. BERSAMBUNG…
S(st => ({ caption: 'Berapa banyak lagi…', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: .9 }, setup() { const scene = homeNight({ arif: true }), cam = K.camera(32), a = arif(1), doc = suratKuasa(), ph = phone5(bankCallTex('alert'), .35); scene.add(a, doc, ph);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Berapa banyak lagi…'], [93.9, 'Berapa banyak lagi…<br>yang Izzah dah bagi pada Arif…'], [95.6, 'Tanpa tanya aku.'], [96.9, '']]);
    seat6(a, -.3, .85, PI, SOFA_TOP); sitLife(a, T0); a.rotation.y += .12; a.updateMatrixWorld(true); smirk(a, .5 + .5 * es(T0, 93.0, 1.5)); P.brows(a, .25);
    holdPhone(a, ph, .1, 1.0, .38); const dh = LW(a, -.22, 1.0, .36); holdObj(a, 'armL', dh, doc); doc.rotation.set(-.35, PI + .15, .08);
    lookAt(a, doc.position.clone().lerp(LW(a, .3, 1.3, 2), es(T0, 95.6, .8)), .8); scene.tvLight.intensity = 3 + .8 * Math.sin(T0 * 3.1) * Math.sin(T0 * 1.3);
    setT(chip6('BERSAMBUNG…', sm(T0, 96.9, .6)), 1);
    closeCam(cam, a, k, { d0: 2.1, d1: 1.45, side: -.2, up: -.15, drop: .05 }); camAlive(cam, T0, .08); } };
} }));
