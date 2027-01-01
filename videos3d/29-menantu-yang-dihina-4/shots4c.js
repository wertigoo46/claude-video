// ================= Episod 4: Monday in the board room (the payoff), thrown out, and the midnight message =================
// 27. "Isnin." — the screen: MESYUARAT LEMBAGA PENGARAH; the chip ISNIN
S(st => ({ caption: 'Isnin.', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .8 }, setup() { const c = boardCast({ mak: true }), scene = c.scene, cam = K.camera(50);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setT(chip6('ISNIN  ·  9:00 PAGI', sm(T0, 126.4, .3)), 1); poseBoard(c, T0); c.d.visible = false;
    const C = V3(0, 2.05, 3.74); glide(cam, k, [.2, 1.95, -1.4], [.12, 1.98, -1.05], C.toArray(), C.toArray(), C); } };
} }));
// 28. "Mak berdiri sebelah Arif… bangga." — down the table: Arif in my chair, Mak at his shoulder, chin up, a hand on the chair
S(st => ({ caption: 'Mak berdiri sebelah Arif…', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .6 }, setup() { const c = boardCast({ mak: true }), scene = c.scene, cam = K.camera(40);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setT('', 0); capAt(T0, [[0, 'Mak berdiri sebelah Arif…'], [129.5, 'Bangga.']]); poseBoard(c, T0, { look: ARIFHEAD() }); const m = c.m; m.parts.head.rotation.x -= .12 * es(T0, 129.4, .8); smirk(m, .9); reach(m, 'armR', V3(.56, 1.62, -3.42));
    glide(cam, k, [.62, 1.62, .45], [.6, 1.6, .15], [.54, 1.42, -3.1], [.54, 1.46, -3.1], V3(.6, 1.5, -3.05)); } };
} }));
// 29. "Hahaha! Ni baru menantu! Sekejap je dah jadi bos besar." — Mak, close, laughing, proud
S(st => ({ caption: '"Ni baru menantu!"', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = boardCast({ mak: true }), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Ni baru menantu!"'], [133.6, '"Sekejap je…<br>dah jadi bos besar."']]); poseBoard(c, T0, { makFree: true }); c.d.visible = false; const m = c.m;
    P.reset(m); at(m, BR.M[0], BR.M[1], yawTo2(BR.M, 0, 2)); stand(m, T0, { arms: true }); P.brows(m, .5); smirk(m, 1); speak(m, T0, 131.4, 135.4); reach(m, 'armR', V3(.56, 1.62, -3.42)); reach(m, 'armL', LW(m, .16, 1.0, .18));
    closeCam3(cam, m, k, { d0: 1.5, d1: 1.28, side: -.35, up: .0, drop: .12 }); } };
} }));
// 30. "Arif ketuk meja. Heh! Halau bos nasi lemak ni keluar!" — two knocks of his knuckles on the wood, then the order
S(st => ({ caption: 'Arif ketuk meja.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3 }, setup() { const c = boardCast({ mak: true }), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Arif ketuk meja.'], [137.5, '"Heh!"'], [138.3, '"Halau bos nasi lemak ni…<br>keluar!"']]); poseBoard(c, T0, { armsFree: true }); const a = c.a;
    const kn = Math.max(0, Math.sin(PI * clamp((T0 - 136.2) / .25)), Math.sin(PI * clamp((T0 - 136.55) / .25))); reach(a, 'armR', V3(-.18, .95 + .1 * kn, -2.5)); reach(a, 'armL', LW(a, .22, .92, .3)); a.parts.torso.rotation.x += .12;
    speak(a, T0, 137.5, 140.4); smirk(a, 1); P.brows(a, .6); lookAt(a, V3(BR.D[0], 1.6, BR.D[1]), .8);
    glide(cam, k, [-1.2, 1.55, -.65], [-1.1, 1.55, -.9], [-.05, 1.3, -2.95], [-.05, 1.32, -2.95], V3(-.05, 1.35, -2.95)); } };
} }));
// 31. "Dia campak satu fail depan aku." — low along the table: the file spins down the polished wood and stops at my hands
S(st => ({ caption: 'Dia campak satu fail…<br>depan aku.', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .6 }, setup() { const c = boardCast({ mak: true }), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseBoard(c, T0, { look: V3(0, .9, 1.0), lookT: 140.9 }); const u = clamp((T0 - 140.9) / 1.1), e = 1 - (1 - u) ** 2.4;
    c.file.position.set(.05 * Math.sin(u * 3), .9, lerp(-2.2, 2.55, e)); c.file.rotation.y = PI + 3.2 * e + .08; reach(c.d, 'armR', V3(.12, .93, 2.7)); reach(c.d, 'armL', V3(-.2, .93, 2.75));
    const fp = c.file.position.clone(), u2 = glideE(k); cam6(cam, V3(lerp(.6, .5, u2), lerp(1.45, 1.4, u2), lerp(3.35, 3.25, u2)), fp.clone().lerp(V3(0, .9, 2.0), .3), fp); } };
} }));
// 32. "Laporan polis. Atas nama aku. Pecah amanah… dua juta ringgit." — the report, from above: the lines come up as I read them
S(st => ({ caption: 'Laporan polis.', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .6 }, setup() { const c = boardCast({ mak: true }), scene = c.scene, cam = K.camera(30), TX = [0, .25, .5, .75].map(u => policeTex(u));
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Laporan polis.'], [144.4, 'Atas nama aku.'], [145.8, 'Pecah amanah…'], [147.1, 'Pecah amanah…<br>dua juta ringgit.']]); poseBoard(c, T0);
    const n = T0 < 144.4 ? 0 : T0 < 145.8 ? 1 : T0 < 147.1 ? 2 : 3; if (c.file.sheet.material.map !== TX[n]) { c.file.sheet.material.map = TX[n]; c.file.sheet.material.needsUpdate = true; }
    c.file.position.set(0, .9, 2.55); c.file.rotation.y = 0; c.file.updateMatrixWorld(true); const C = c.file.localToWorld(V3(0, .01, lerp(.0, -.03, glideE(k))));
    cam6(cam, C.clone().add(V3(0, lerp(.62, .5, glideE(k)), lerp(.22, .16, glideE(k)))), C, C); } };
} }));
// 33. "Nama pengadu… Izzah." — the last line comes up: NUR IZZAH, and her signature; a push in onto the name
S(st => ({ caption: 'Nama pengadu…', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .7 }, setup() { const c = boardCast({ mak: true }), scene = c.scene, cam = K.camera(30), TX = [policeTex(.75), policeTex(1)];
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Nama pengadu…'], [150.2, 'Izzah.']]); poseBoard(c, T0); const tx = TX[T0 < 150.2 ? 0 : 1]; if (c.file.sheet.material.map !== tx) { c.file.sheet.material.map = tx; c.file.sheet.material.needsUpdate = true; }
    c.file.position.set(0, .9, 2.55); c.file.rotation.y = 0; c.file.updateMatrixWorld(true); const C = c.file.localToWorld(V3(-.06, .01, -.03)), u = glideE(k);
    cam6(cam, C.clone().add(V3(0, lerp(.42, .26, u), lerp(.14, .08, u))), C, C); } };
} }));
// 34. "Helai ketiga… yang dia sign tanpa baca." — back at Mak's table (a faded memory): the third sheet, LAPORAN at its head, under her pen
S(st => ({ caption: 'Helai ketiga…', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .9 }, setup() { const c = signCast(), scene = c.scene, cam = K.camera(30), TX = [formTex4(0, 3), formTex4(.6, 3), formTex4(1, 3)];
  scene.sheets.forEach((s, i) => { if (i < 2) s.visible = false; });
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Helai ketiga…'], [152.9, 'Yang dia sign…<br>tanpa baca.']]); setT('<div style="position:absolute;inset:0;background:radial-gradient(ellipse at center, rgba(60,44,30,.12) 40%, rgba(20,14,8,.6) 100%)"></div>', 1); poseSign(c, T0); const z = c.z, s = scene.sheets[2];
    const sg = clamp((T0 - 153.1) / .8), tx = TX[sg <= 0 ? 0 : sg < 1 ? 1 : 2]; if (s.material.map !== tx) { s.material.map = tx; s.material.needsUpdate = true; }
    const tip = V3(.0 - .07 * sg, .8 + .015 * Math.abs(Math.sin(sg * 9)), -.928); holdObj(z, 'armR', tip.clone().add(V3(-.03, .03, -.06)), scene.pen); scene.pen.rotation.set(-.5, 0, .35);
    const C = V3(-.01, .79, -.82), u = glideE(k); cam6(cam, V3(lerp(.48, .44, u), lerp(1.45, 1.4, u), lerp(-1.3, -1.25, u)), C, C); } };
} }));
// 35. "Pengawal heret aku keluar." — two guards take my arms and walk me down the room to the door
S(st => ({ caption: 'Pengawal heret aku keluar.', noSafe: true, cine: { fstop: 2.4, bokehBoost: 3, bloom: .6 }, setup() { const c = boardCast({ mak: true, guards: true }), scene = c.scene, cam = K.camera(40);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setT('', 0); poseBoard(c, T0, { dinFree: true, look: hd5(c.d) }); const d = c.d, u = es(T0, 155.2, 2.4), p = [lerp(0, 2.7, u), lerp(3.3, 3.4, u)], ry = lerp(PI, PI / 2, es(T0, 155.0, .5));
    P.reset(d); at(d, p[0], p[1], ry); stand(d, T0, { sway: .2 }); walkBy(d, u * 3.2, .25, 1); P.brows(d, -.5); d.parts.torso.rotation.x -= .08; lookAt(d, V3(0, 1.4, -3.1), .6); reach(d, 'armL', LW(d, .2, .85, -.06)); reach(d, 'armR', LW(d, -.2, .85, -.06));
    c.g.forEach((g, i) => { const s = i ? -1 : 1; d.updateMatrixWorld(true); const gp = LW(d, s * .27, 0, s * .58); P.reset(g); at(g, gp.x, gp.z, d.rotation.y); stand(g, T0, { sway: .1 }); walkBy(g, u * 3.2 + i * .5, .25, 1); reach(g, s > 0 ? 'armR' : 'armL', LW(d, s * .25, 1.2, s * .08)); restArms(g, T0); });
    const hx = hd5(d); cam6(cam, V3(lerp(.6, 1.9, glideE(k)), 2.45, .15), V3(hx.x, 1.15, 3.35), hx); } };
} }));
// 36. "Mak jerit dari pintu. Hahaha! Lepas ni… kau tidur dalam lokap, pengemis!" — from the corridor: Mak in the doorway, shouting after me
S(st => ({ caption: 'Mak jerit dari pintu…', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .6 }, setup() { const c = boardCast({ mak: true }), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Mak jerit dari pintu…'], [158.6, '"Hahaha!"'], [159.95, '"Lepas ni…"'], [161.3, '"Lepas ni… kau tidur dalam lokap…<br>pengemis!"']]); poseBoard(c, T0, { makFree: true }); c.d.visible = false; const m = c.m;
    P.reset(m); at(m, 5.72, 2.6, PI / 2 + .35); stand(m, T0, { arms: true }); P.brows(m, .85); laughA(m, T0, 158.55, 159.9, 1); speak(m, T0, 159.95, 163.6); const pt = es(T0, 161.3, .3); reach(m, 'armR', LW(m, .3, lerp(.95, 1.18, pt), lerp(.15, .22, pt))); reach(m, 'armL', LW(m, .18, 1.0, .1));
    const F = FACE(m); glide(cam, k, [7.65, 1.5, 1.3], [7.45, 1.52, 1.55], F.toArray(), F.toArray(), F); } };
} }));
// 37. "Esok, sepuluh pagi… aku kena ke balai." — outside my own tower at sunset, alone on the pavement; the sign IZZ BINA above me
S(st => ({ caption: 'Esok, sepuluh pagi…', noSafe: true, cine: { fstop: 1.8, flare: () => SUN6, flareGain: 1.0, streak: .5, bokehBoost: 2.5 }, setup() { const scene = towerIzz(), cam = K.camera(40), d = din(1); scene.add(d);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Esok, sepuluh pagi…'], [166.0, 'Aku kena… ke balai.']]); P.reset(d); at(d, 1.1, -2.6, -.4); stand(d, T0, { sway: .3 }); P.brows(d, -.6); d.parts.head.rotation.x += .15; restArms(d, T0);
    const L = V3(.9, 1.6, -3.5); cam6(cam, [lerp(2.9, 2.6, ease(k)), 1.0, lerp(1.2, .8, ease(k))], L.clone().add(V3(0, .8 * (1 - ease(k)), 0)), hd5(d)); } };
} }));
// ---------- midnight: my house, dark; the message from Kak Ira ----------
// 38. "Tengah malam… mesej dari Kak Ira." — the sofa in the dark, the phone lights up in my hand
S(st => ({ caption: 'Tengah malam…', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .9 }, setup() { const scene = homeNight(), cam = K.camera(32), d = din(1), ph = phone5(iraMsgTex(.34), .02); scene.add(d, ph); scene.lamp.intensity = 1.2;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Tengah malam…'], [169.0, 'Mesej dari… Kak Ira.']]); seat6(d, -.3, .85, PI, SOFA_TOP); sitLife(d, T0); P.brows(d, -.5); d.parts.head.rotation.x += .1;
    d.updateMatrixWorld(true); const pick = es(T0, 168.4, .7); holdObj(d, 'armR', LW(d, .12, .78, .34).lerp(LW(d, .08, 1.04, .36), pick), ph); ph.lookAt(FACE(d)); if (pick < 1) ph.rotateX(-1.1 * (1 - pick)); ph.light.intensity = T0 > 168.2 ? .45 : .02; lookAt(d, ph.position, .4 + .5 * pick);
    glide(cam, k, [1.6, 1.3, -1.6], [1.25, 1.25, -1.25], [-.3, 1.0, .55], [-.3, 1.05, .6], V3(-.28, 1.15, .65)); } };
} }));
// 39. "Din… jangan pergi balai esok. Aku tahu apa Arif buat." — the screen: Kak Ira's bubbles arrive one by one
S(st => ({ caption: '"Din…"', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: .7 }, setup() { const scene = homeNight(), cam = K.camera(28), tx = [iraMsgTex(.34), iraMsgTex(.67), iraMsgTex(1)], ph = phone5(tx[0], .5); scene.add(ph); scene.lamp.intensity = 1.2;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Din…"'], [171.8, '"Jangan pergi balai esok."'], [173.4, '"Aku tahu…<br>apa Arif buat."']]); ph.position.set(-.3, 1.05, .5); ph.lookAt(.2, 1.25, -1.5); ph.rotateZ(.04 * Math.sin(T0 * .8)); setScreen(ph, tx[T0 < 171.8 ? 0 : T0 < 173.4 ? 1 : 2]); ph.updateMatrixWorld(true);
    const u = glideE(k), C = ph.localToWorld(V3(0, lerp(.03, .01, u), 0)), N = ph.localToWorld(V3(0, 0, 1)).sub(ph.getWorldPosition(V3())).normalize(); cam6(cam, C.clone().addScaledVector(N, lerp(.3, .2, u)).add(V3(.01, 0, 0)), C, C); } };
} }));
// 40. "Apa yang Kak Ira tahu… pasal suami dia sendiri?" — Mak's dark kitchen: Kak Ira, the phone at her chest; she looks back at the doorway. BERSAMBUNG…
S(st => ({ caption: 'Apa yang Kak Ira tahu…', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3.2, bloom: .9 }, setup() { const scene = makKitchen({ night: true }), cam = K.camera(32), w = kakIra(), ph = phone5(iraMsgTex(1), 1.6); scene.add(w, ph); const fl = new T.PointLight(0xbfd4ff, 1.4, 2.5, 1.6); scene.add(fl);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Apa yang Kak Ira tahu…'], [177.0, 'Pasal suami… dia sendiri?'], [178.6, '']]); P.reset(w); at(w, .2, -.75, .9); stand(w, T0, { sway: .2 }); P.brows(w, -.7); w.updateMatrixWorld(true);
    holdPhone(w, ph, .04, 1.12, .3); fl.position.copy(LW(w, 0, 1.45, .55)); reach(w, 'armL', LW(w, -.04, 1.1, .3)); const back = es(T0, 176.4, .8); lookAt(w, V3(2.4, 1.6, .4).lerp(ph.position, 1 - back), .9); w.parts.eyes.forEach(e => e.scale.y *= 1 + .2 * back);
    setT(chip6('BERSAMBUNG…', sm(T0, 178.8, .6)), 1);
    const F = FACE(w); glide(cam, k, [F.x + 1.7, F.y - .2, F.z + 1.55], [F.x + 1.45, F.y - .15, F.z + 1.3], F.clone().add(V3(0, -.22, 0)).toArray(), F.clone().add(V3(0, -.18, 0)).toArray(), F); } };
} }));
