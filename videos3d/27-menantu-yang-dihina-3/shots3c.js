// ================= Episod 3: that night, in the rain (the cold open returns), and midnight =================
function poseMakDoor(c, T0, o = {}) { const m = c.m; m.visible = true; P.reset(m); at(m, (o.at || RN.MD)[0], (o.at || RN.MD)[1], o.ry ?? 0); stand(m, T0, { arms: true }); P.brows(m, o.brow ?? .8);
  if (!o.arms) { reach(m, 'armL', LW(m, .15, 1.08, .2)); reach(m, 'armR', LW(m, -.15, 1.07, .21)); } if (o.look) lookAt(m, o.look, .8); }
/** the car leaving: x along the road (+x) as a function of time; it hits the puddle by me at HIT */
const HIT = 167.75, carX = T0 => T0 < 165.5 ? RN.CAR[0] : RN.CAR[0] + 4 * Math.pow(T0 - 165.5, 2) * (T0 < HIT ? 1 : 0) + (T0 >= HIT ? 4 * Math.pow(HIT - 165.5, 2) + 18 * (T0 - HIT) : 0);

// 35. "Malam tu, Mak halau aku. Dalam hujan." — wide from across the road: Mak in the doorway, arm out; I walk out through the gate
S(st => ({ caption: 'Malam tu…<br>Mak halau aku.', noSafe: true, cine: { fstop: 2.8, bokehBoost: 2.5, bloom: .9 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(36);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Malam tu…<br>Mak halau aku.'], [132.1, 'Dalam hujan.']]); c.bag.position.set(-.3, .12, 1.5);
    poseMakDoor(c, T0, { arms: true, look: hd5(c.d) }); reach(c.m, 'armR', LW(c.m, -.2, 1.45, .55)); reach(c.m, 'armL', LW(c.m, .15, 1.05, .2)); speak(c.m, T0, 99, 99);
    walkPath(c.d, T0, 129.2, [[-.7, -1.6], [-.6, -.2], [RN.D[0], RN.D[1]]], .75); P.brows(c.d, -.5); c.d.parts.head.rotation.x += .15;
    c.z.visible = true; P.reset(c.z); at(c.z, -.35, -4.0, -.2); stand(c.z, T0, { sway: .3 }); P.brows(c.z, -.6); lookAt(c.z, hd5(c.d), .6);
    glide(cam, k, [2.6, 1.6, 7.2], [2.0, 1.5, 6.3], [-.5, 1.4, -1.6], [-.55, 1.35, -1.2], V3(-.6, 1.3, .2)); rainUpd(c, T0, cam); } };
} }));
// 36. "Izzah… masuk bilik. Sekarang." — Mak in the doorway turns her head to Izzah behind her, cold
S(st => ({ caption: 'Izzah…', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: .6 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Izzah…'], [134.5, 'Masuk bilik.<br>Sekarang.']]); poseMakDoor(c, T0, { look: V3(-.3, 1.5, -4.0), brow: .95 }); c.m.rotation.y += -.25; speak(c.m, T0, 133.6, 136.4);
    c.z.visible = true; P.reset(c.z); at(c.z, -.3, -4.05, -.4); stand(c.z, T0, { sway: .3 }); P.brows(c.z, -.65); c.z.parts.head.rotation.x += .22; lookAt(c.z, hd5(c.m), .3);
    closeCam3(cam, c.m, k, { d0: 1.8, d1: 1.55, side: .5, up: -.05, yaw: -.2, drop: .12 }); rainUpd(c, T0, cam); } };
} }));
// 37. "Dan Izzah masuk." — over my shoulder through the gate and the rain: she turns and goes in, head down
S(st => ({ caption: 'Dan Izzah… masuk.', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .7 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; c.bag.position.set(-.3, .12, 1.5); poseDin(c, T0, { look: V3(-.4, 1.4, -4.0), down: 0 }); poseMakDoor(c, T0, { look: hd5(c.d), at: [-1.5, -3.95], ry: .35 });
    c.z.visible = true; const w = walkPath(c.z, T0, 137.1, [[-.2, -3.95], [-.4, -4.3], [-.8, -4.5], [-.9, -4.8]], .5); c.z.parts.head.rotation.x += .25; P.brows(c.z, -.7); if (w.s > .7) c.z.visible = false;
    const D = FACE(c.d); glide(cam, k, [D.x + .45, D.y + .05, D.z + .9], [D.x + .38, D.y + .02, D.z + .75], [-.6, 1.3, -4.0], [-.75, 1.3, -4.1], V3(-.6, 1.3, -4.0)); rainUpd(c, T0, cam); } };
} }));
// 38. "Dia cuma tengok aku dari tingkap." — her window: the warm room, the lace, her face behind the glass; a slow push in through the rain
S(st => ({ caption: 'Dia cuma tengok aku…<br>dari tingkap.', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .9 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const z = c.z; z.visible = true; P.reset(z); at(z, RN.IW[0], RN.IW[1], 0); stand(z, T0, { sway: .2, arms: true }); P.brows(z, -.7); lookAt(z, V3(RN.D[0], 1.5, RN.D[1]), .7);
    reach(z, 'armR', LW(z, .1, 1.45, .35)); reach(z, 'armL', LW(z, -.15, 1.0, .2));
    glide(cam, k, [.6, 1.55, 1.4], [1.2, 1.58, -2.0], [2.0, 1.55, -4.9], [2.0, 1.58, -4.9], V3(2.0, 1.62, -4.9)); rainUpd(c, T0, cam); } };
} }));
// 39. "Kat pagar… Arif bisik." — the cold open again: Arif under his umbrella steps up beside me and leans in
S(st => ({ caption: 'Kat pagar…<br>Arif bisik.', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .6 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; c.bag.position.set(-.3, .12, 1.5); poseDin(c, T0, { down: .12 });
    const u = es(T0, 142.4, 2.0), ap = [lerp(.6, RN.A[0], u), lerp(-1.0, RN.A[1], u)]; poseArif(c, T0, { at: ap, look: hd5(c.d), walk: u < .98 ? u * 2.5 : null });
    const lean = es(T0, 144.3, .8); c.a.parts.torso.rotation.x += .22 * lean; c.a.parts.head.rotation.z += -.15 * lean; c.a.rotation.y += .2 * lean;
    glide(cam, k, [-2.1, 1.5, -1.2], [-1.85, 1.52, -.95], [-.35, 1.5, 1.0], [-.38, 1.55, 1.15], V3(-.45, 1.65, 1.05)); rainUpd(c, T0, cam); } };
} }));
// 40. "Kau nak tahu kenapa lambat?" — Arif, very close, under the umbrella, the rain sheeting off its edge
S(st => ({ caption: 'Kau nak tahu…<br>kenapa lambat?', noSafe: true, cine: { fstop: 1.1, bokehBoost: 3.4, bloom: .6 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(28);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseDin(c, T0); poseArif(c, T0, { look: hd5(c.d), smirk: 1 }); c.a.parts.torso.rotation.x += .22; c.a.rotation.y += .2; speak(c.a, T0, 145.9, 148.1); P.brows(c.a, .5);
    closeCam3(cam, c.a, k, { d0: .9, d1: .75, side: .25, up: -.05, yaw: .25, drop: .08 }); rainUpd(c, T0, cam); } };
} }));
// 41. "Semalam… Izzah sign satu lagi." — my face as it lands
S(st => ({ caption: 'Semalam…', noSafe: true, cine: { fstop: 1.2, bokehBoost: 3.2, bloom: .5 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Semalam…'], [149.6, 'Izzah sign…<br>satu lagi.']]); poseDin(c, T0, { down: 0, brow: -.3 - .5 * es(T0, 149.8, .8) }); lookAt(c.d, hd5(c.a), .55 * es(T0, 149.8, .6));
    poseArif(c, T0, { look: hd5(c.d) }); c.a.parts.torso.rotation.x += .22; c.a.rotation.y += .2; speak(c.a, T0, 148.3, 151.4); c.d.parts.eyes.forEach(e => e.scale.y *= 1 + .3 * es(T0, 149.9, .5));
    closeCam3(cam, c.d, k, { d0: 1.0, d1: .8, side: -.2, up: -.04, drop: .1 }); rainUpd(c, T0, cam); } };
} }));
// 42. "Dia tunjuk gambar." — Arif raises his phone to my face; its light on my wet skin
S(st => ({ caption: 'Dia tunjuk gambar.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: .8 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(32), ph = phone5(shareTex(), .6); scene.add(ph);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseDin(c, T0, { down: 0, brow: -.6 }); poseArif(c, T0, { look: hd5(c.d), smirk: 1 }); const u = es(T0, 151.6, .9);
    c.a.updateMatrixWorld(true); holdPhone(c.a, ph, -.12 + .1 * u, lerp(1.0, 1.48, u), lerp(.3, .36, u), FACE(c.d)); lookAt(c.d, ph.position, .9 * u); ph.light.intensity = .3 + .5 * u;
    const M = FACE(c.d).lerp(FACE(c.a), .5); glide(cam, k, [M.x + .7, M.y - .1, M.z - 2.6], [M.x + .55, M.y - .08, M.z - 2.3], M.toArray(), M.clone().add(V3(0, -.05, 0)).toArray(), M); rainUpd(c, T0, cam); } };
} }));
// 43. "Surat pindah saham. 51 peratus. Syarikat aku." — the screen, filling the frame: a photo of the share transfer, 51%, Izzah's signature
S(st => ({ caption: 'Surat pindah saham.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: .7 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(28), ph = phone5(shareTex(), .6); scene.add(ph);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Surat pindah saham.'], [155.4, '51 peratus…'], [157.1, '51 peratus…<br>syarikat aku.']]); poseDin(c, T0); poseArif(c, T0, { look: hd5(c.d) });
    c.a.updateMatrixWorld(true); holdPhone(c.a, ph, -.02, 1.48, .36, FACE(c.d)); ph.updateMatrixWorld(true);
    const u = glideE(k), C = ph.localToWorld(V3(0, lerp(.02, .0, u), 0)), N = ph.localToWorld(V3(0, 0, 1)).sub(ph.getWorldPosition(V3())).normalize();
    cam6(cam, C.clone().addScaledVector(N, lerp(.3, .17, u)), C, C); rainUpd(c, T0, cam); } };
} }));
// 44. "Isnin ni… aku duduk kerusi kau." — Arif, close: then two pats on my cheek
S(st => ({ caption: 'Isnin ni…', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3.2, bloom: .6 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Isnin ni…'], [161.2, 'Aku duduk…<br>kerusi kau.']]); poseDin(c, T0, { brow: -.6, look: hd5(c.a), lk: .5 }); poseArif(c, T0, { look: hd5(c.d), smirk: 1.1 }); speak(c.a, T0, 159.6, 163.0); P.brows(c.a, .55);
    const pat = Math.max(0, Math.sin((T0 - 162.4) * 10)) * (T0 > 162.4 && T0 < 163.1 ? 1 : 0), reachU = es(T0, 162.0, .4); c.d.updateMatrixWorld(true); reach(c.a, 'armR', LW(c.a, -.18, .95, .12).lerp(LW(c.d, .28, 1.55, .1 - .03 * pat), reachU)); c.d.parts.head.rotation.z += -.04 * pat;
    { const A = FACE(c.a), M = A.clone().lerp(FACE(c.d), .45); glide(cam, k, [M.x + 1.1, M.y - .1, M.z - 2.6], [M.x + .95, M.y - .08, M.z - 2.35], M.toArray(), M.toArray(), A); } rainUpd(c, T0, cam); } };
} }));
// 45. "Arif masuk kereta." — he walks off to the BMW, umbrella over him, not looking back
S(st => ({ caption: 'Arif masuk kereta.', noSafe: true, cine: { fstop: 2.2, bokehBoost: 3, bloom: .7 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; c.bag.position.set(-.3, .12, 1.5); poseDin(c, T0, { down: .2 }); const a = c.a; a.visible = c.umb.visible = true;
    walkPath(a, T0, 163.3, [[RN.A[0], RN.A[1]], [-1.4, 1.95], [-3.4, 1.15]], .95); smirk(a, .8); const gp = LW(a, .12, 1.12, .22); holdObj(a, 'armL', gp, c.umb); c.umb.position.copy(gp); c.umb.rotation.set(0, 0, -.12);
    glide(cam, k, [2.4, 1.3, 4.3], [2.0, 1.3, 3.9], [-1.2, 1.2, 1.4], [-2.3, 1.2, 1.5], a.getWorldPosition(V3()).add(V3(0, 1.4, 0))); rainUpd(c, T0, cam); } };
} }));
// 46. "Lalu sebelah aku." — low behind me: the BMW's headlamps snap on, it pulls out
S(st => ({ caption: 'Lalu sebelah aku.', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: 1.2 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; c.bag.position.set(-.3, .12, 1.5); poseDin(c, T0, { look: V3(-4, 1, 2.1), lk: .5, down: .05 }); c.d.rotation.y += -.5;
    scene.car.lightsOn(es(T0, 165.2, .15)); scene.car.position.x = carX(T0);
    glide(cam, k, [.7, .9, 3.7], [.4, .92, 3.5], [-3.6, .9, 2.0], [-3.2, .9, 2.0], V3(-3.6, .9, 2.0)); rainUpd(c, T0, cam); } };
} }));
// 47. "Laju. Air lopak terpercik ke seluruh badan aku." — the car flashes past; the puddle goes up in a sheet over me
S(st => ({ caption: 'Laju.', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: 1.1 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(30), sp = splashSys(scene, 420);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Laju.'], [167.8, 'Air lopak terpercik…'], [169.4, 'Air lopak terpercik…<br>ke seluruh badan aku.']]); c.bag.position.set(-.3, .12, 1.5);
    const hit = es(T0, HIT + .05, .15), after = es(T0, HIT + .6, 1.4); poseDin(c, T0, { down: .1 + .2 * after, brow: -.7, ry: 1.2 }); const d = c.d;
    if (T0 > HIT) { reach(d, 'armR', LW(d, -.05, 1.55, .35).lerp(LW(d, .2, .9, .15), after)); reach(d, 'armL', LW(d, .1, 1.5, .38).lerp(LW(d, -.2, .9, .15), after)); d.parts.torso.rotation.x += .25 * hit * (1 - after * .6); d.parts.eyes.forEach(e => e.scale.y *= .3 + .7 * after); }
    scene.car.lightsOn(1); scene.car.position.x = carX(T0); sp.update(T0, HIT, V3(-.5, .05, 1.45), 1);
    glide(cam, k, [2.7, .75, .4], [2.45, .8, .45], [-.6, 1.25, 1.15], [-.6, 1.3, 1.1], V3(-.6, 1.4, 1.05)); rainUpd(c, T0, cam); } };
} }));
// 48. "Mak gelak dari pintu. Padan muka! Pengemis!" — Mak in the doorway, head back, laughing; then the word, spat
S(st => ({ caption: 'Mak gelak… dari pintu.', noSafe: true, cine: { fstop: 1.7, bokehBoost: 3, bloom: .7 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Mak gelak… dari pintu.'], [173.7, 'Padan muka!'], [175.6, 'Pengemis!']]); poseMakDoor(c, T0, { arms: true, look: V3(RN.D[0], 1.4, RN.D[1]), brow: .4 });
    const m = c.m; reach(m, 'armL', LW(m, .2, 1.0, .25)); reach(m, 'armR', LW(m, -.18, 1.08, .25).lerp(LW(m, -.2, 1.4, .55), es(T0, 175.6, .25)));
    if (T0 < 173.6) laugh(m, T0, 0, .85); else { speak(m, T0, 173.7, 176.9); smirk(m, .9); P.brows(m, .9); } m.parts.torso.rotation.x += T0 < 173.6 ? -.06 + .04 * Math.sin(T0 * 9) : 0;
    closeCam3(cam, m, k, { d0: 2.1, d1: 1.75, side: -.4, up: -.18, drop: .2 }); rainUpd(c, T0, cam); } };
} }));
// 49. "Tengah malam… telefon aku bergetar." — the street empty; me on the fence wall under the lamp, the bag at my feet; the phone lights my face
S(st => ({ caption: 'Tengah malam…', noSafe: true, cine: { fstop: 2.4, bokehBoost: 3, bloom: 1.0 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(36), ph = phone5(izzahMsgTex(.34), .45); scene.add(ph); scene.car.visible = false; scene.winLight.intensity = 1.2; scene.roomLight.intensity = 1.2;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Tengah malam…'], [178.6, 'Telefon aku… bergetar.']]); const d = c.d; seat6(d, 1.55, .05, -.15, .56); sitLife(d, T0); P.brows(d, -.6); c.bag.position.set(1.15, .12, .45);
    const buzz = T0 > 178.7 ? 1 : 0, pick = es(T0, 179.2, .8); d.updateMatrixWorld(true); const rest = LW(d, .12, .62, .28), hold = LW(d, .1, 1.0, .36); holdObj(d, 'armR', rest.clone().lerp(hold, pick).add(V3(Math.sin(T0 * 70) * .003 * buzz * (1 - pick), 0, 0)), ph);
    ph.lookAt(FACE(d)); if (pick < .5) ph.rotateX(-1.2 * (1 - pick * 2)); ph.light.intensity = buzz ? .45 : .02; lookAt(d, ph.position, .5 + .4 * pick);
    glide(cam, k, [-1.6, 2.6, 5.2], [-.9, 1.9, 4.2], [1.4, 1.1, .1], [1.5, 1.05, .1], V3(1.5, 1.1, .1)); rainUpd(c, T0, cam); } };
} }));
// 50. "Mesej dari Izzah. Abang… maafkan Izzah." — the screen: her bubbles arrive one by one
S(st => ({ caption: 'Mesej dari Izzah.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: .7 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(28), tx = [izzahMsgTex(.34), izzahMsgTex(.67)], ph = phone5(tx[0], .5); scene.add(ph); scene.car.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Mesej dari Izzah.'], [182.2, '"Abang…"'], [184.0, '"Abang… maafkan Izzah."']]); c.d.visible = false; ph.position.set(1.6, 1.05, .5); ph.lookAt(1.2, 1.25, 2.5); ph.rotateZ(.04 * Math.sin(T0 * .8)); setScreen(ph, T0 > 184.0 ? tx[1] : tx[0]); ph.updateMatrixWorld(true);
    const u = glideE(k), C = ph.localToWorld(V3(0, lerp(.03, .01, u), 0)), N = ph.localToWorld(V3(0, 0, 1)).sub(ph.getWorldPosition(V3())).normalize(); cam6(cam, C.clone().addScaledVector(N, lerp(.3, .2, u)).add(V3(.01, 0, 0)), C, C); rainUpd(c, T0, cam); } };
} }));
// 51. "Esok… Mak suruh Izzah sign satu lagi." — Izzah at her dark window, the phone lighting her wet eyes
S(st => ({ caption: '"Esok…"', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3.2, bloom: .8 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(30), ph = phone5(izzahMsgTex(1), .7); scene.add(ph); scene.winLight.intensity = .6; scene.roomLight.intensity = .3; scene.car.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Esok…"'], [188.3, '"Esok… Mak suruh Izzah<br>sign satu lagi."']]); const z = c.z; z.visible = true; seat6(z, 2.05, -5.55, -PI / 2 + .5, .5); sitLife(z, T0); P.brows(z, -.8);
    z.parts.head.rotation.x += .2; z.updateMatrixWorld(true); holdPhone(z, ph, .05, 1.0, .32); reach(z, 'armL', LW(z, -.05, 1.08, .3)); z.parts.eyes.forEach(e => e.scale.y *= .8);
    const F = FACE(z); glide(cam, k, [F.x - 1.25, F.y - .1, F.z + 1.0], [F.x - 1.05, F.y - .08, F.z + .82], F.toArray(), F.toArray(), F); rainUpd(c, T0, cam); } };
} }));
// 52. "Satu lagi? Syarikat aku dah hilang… Apa lagi yang tinggal?" — me, close, the rain; then the camera rises away and leaves me small under the lamp. BERSAMBUNG…
S(st => ({ caption: 'Satu lagi?', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: 1.0 }, setup() { const c = rainCast(), scene = c.scene, cam = K.camera(32), ph = phone5(izzahMsgTex(1), .4); scene.add(ph); scene.car.visible = false; scene.winLight.intensity = .5; scene.roomLight.intensity = .3;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Satu lagi?'], [195.5, 'Syarikat aku dah hilang…'], [198.0, 'Apa lagi… yang tinggal?'], [199.9, '']]); const d = c.d; seat6(d, 1.55, .05, -.15, .56); sitLife(d, T0); c.bag.position.set(1.15, .12, .45);
    P.brows(d, -.75); d.updateMatrixWorld(true); const low = es(T0, 195.0, 1.6); holdObj(d, 'armR', LW(d, .1, lerp(1.0, .66, low), lerp(.36, .3, low)), ph); ph.lookAt(FACE(d)); if (low > 0) ph.rotateX(-1.0 * low); d.parts.head.rotation.x += .2 * low - .1 * es(T0, 197.8, 1.2);
    setT(chip6('BERSAMBUNG…', sm(T0, 199.8, .6)), 1);
    const F = FACE(d), up = es(T0, 197.0, 4.2), near = F.clone().add(V3(-.35, -.05, 1.75 - .25 * clamp((T0 - 191.9) / 5))), far = V3(-1.2, 4.2, 6.2);
    cam6(cam, near.clone().lerp(far, up), F.clone().lerp(V3(1.0, .9, -.6), up), up > .3 ? V3(1.5, 1.0, .1) : F); rainUpd(c, T0, cam); } };
} }));
