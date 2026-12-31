// ================= Episod 4: the signing at Mak's (Arif's mouth at the door), the three sheets, my lawyer =================
const HD = { M: [-1.25, -3.85], A: [-.45, -3.8], D: [-.15, .55] };
/** Mak's house from the street with the cast: me at the shut gate; Mak and Arif in the doorway (hidden until posed) */
function doorCast() { const scene = houseDay(), c = { scene }; c.d = din(1); c.m = makMertua(1); c.a = arif(1); scene.add(c.d, c.m, c.a); c.m.visible = c.a.visible = false; return c; }
function poseGateDin(c, T0, o = {}) { const d = c.d; P.reset(d); at(d, HD.D[0], HD.D[1], PI); stand(d, T0, { sway: .25 }); P.brows(d, o.brow ?? -.4); reach(d, 'armL', V3(.3, .98, .14)); if (o.look) lookAt(d, o.look, .7); }
function poseDoor(p, at2, T0, o = {}) { p.visible = true; P.reset(p); at(p, at2[0], at2[1], yawTo2(at2, HD.D[0], HD.D[1])); stand(p, T0, { arms: !!o.arms, sway: .3 }); }
// 13. "Arif senyum. Borang cerai… dan harta sepencarian." — Arif behind Izzah, the smile; he leans over her shoulder and lays a finger on the sheets
S(st => ({ caption: 'Arif senyum.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: .6 }, setup() { const c = signCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Arif senyum.'], [62.4, '"Borang cerai…"'], [63.9, '"Borang cerai…<br>dan harta sepencarian."']]); poseSign(c, T0, { free: [c.a] }); const a = c.a;
    P.reset(a); at(a, .52, -2.15, yawTo2([.52, -2.15], 0, -.8)); stand(a, T0, { arms: true }); smirk(a, 1); P.brows(a, .45); speak(a, T0, 62.4, 65.4); const ln = es(T0, 63.0, 1.0); a.parts.torso.rotation.x += .32 * ln;
    reach(a, 'armR', V3(lerp(.25, .1, ln), lerp(1.0, .81, ln), lerp(-1.95, -.86, ln))); reach(a, 'armL', LW(a, .15, 1.0, .2)); lookAt(a, ln > .5 ? V3(0, .8, -.85) : V3(.4, 1.3, 1.5), .7);
    closeCam3(cam, a, k, { d0: 1.7, d1: 1.45, side: .45, up: .02, drop: .14 }); } };
} }));
// 14. "Separuh rumah, separuh kereta… separuh semua harta Din." — the form, from above: his finger walks down the claims, 50%… 50%… 50%
S(st => ({ caption: '"Separuh rumah…"', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .5 }, setup() { const c = signCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Separuh rumah…"'], [67.3, '"Separuh rumah… separuh kereta…"'], [68.8, '"Separuh semua…<br>harta Din."']]); poseSign(c, T0, { free: [c.a] }); const a = c.a;
    P.reset(a); at(a, .52, -2.15, yawTo2([.52, -2.15], 0, -.8)); stand(a, T0, { arms: true }); a.parts.torso.rotation.x += .32; speak(a, T0, 65.9, 70.6); reach(a, 'armL', LW(a, .15, 1.0, .2));
    const row = T0 < 67.3 ? 0 : T0 < 68.8 ? 1 : 3; reach(a, 'armR', V3(-.06, .805, -.88 + row * .013 + .003 * Math.sin(T0 * 6)));
    const C = V3(-.03, .79, -.86); cam6(cam, V3(lerp(-.02, -.03, glideE(k)), lerp(1.36, 1.24, glideE(k)), lerp(-1.17, -1.12, glideE(k))), C, C); } };
} }));
// 15. "Mak menjeling aku. Hah! Ish ish ish… pagi-pagi pengemis dah datang mengemis." — over my shoulder at the gate: Mak in the doorway, arms folded, the side-eye
S(st => ({ caption: 'Mak menjeling aku.', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .7 }, setup() { const c = doorCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Mak menjeling aku.'], [72.5, '"Hah!"'], [73.4, '"Hah! Ish ish ish…"'], [74.9, '"Pagi-pagi pengemis…<br>dah datang mengemis."']]); poseGateDin(c, T0, { look: V3(HD.M[0], 1.55, HD.M[1]) });
    const m = c.m; poseDoor(m, HD.M, T0, { arms: true }); P.brows(m, .8); reach(m, 'armL', LW(m, .14, 1.08, .2)); reach(m, 'armR', LW(m, -.14, 1.06, .21)); speak(m, T0, 72.4, 77.0); m.parts.head.rotation.z += .08 * Math.sin(T0 * 2.2) * es(T0, 73.3, .3);
    const F = FACE(m), u = glideE(k); cam6(cam, V3(lerp(.55, .4, u), lerp(1.75, 1.72, u), lerp(1.3, .85, u)), F, F); } };
} }));
// 16. "Arif gelak. Hahaha!" — Arif steps into the doorway beside Mak and laughs at me, head back
S(st => ({ caption: 'Arif gelak.', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .7 }, setup() { const c = doorCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Arif gelak.'], [78.7, '"Hahaha!"']]); c.d.visible = false; const m = c.m; poseDoor(m, HD.M, T0, { arms: true }); smirk(m, .7); P.brows(m, .6); reach(m, 'armL', LW(m, .14, 1.08, .2)); reach(m, 'armR', LW(m, -.14, 1.06, .21));
    const a = c.a, u = es(T0, 77.2, 1.0); poseDoor(a, [lerp(-.5, HD.A[0], u), lerp(-4.3, HD.A[1], u)], T0, { arms: true }); laughA(a, T0, 78.6, 80.6, 1.2); laughA(m, T0, 79.0, 80.6, .5); reach(a, 'armL', LW(a, .14, 1.0, .2)); reach(a, 'armR', LW(a, -.18, 1.02, .18));
    glide(cam, k, [.9, 1.5, -.5], [.75, 1.5, -.85], [-.85, 1.4, -3.85], [-.85, 1.45, -3.85], V3(-.6, 1.55, -3.8)); } };
} }));
// 17. "Syarikat dah takde. Lepas ni rumah pun takde. Tidur bawah jambatan la, Din!" — Arif, close in the doorway, the finger at me
S(st => ({ caption: '"Syarikat dah takde."', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = doorCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Syarikat dah takde."'], [82.6, '"Lepas ni…<br>rumah pun takde."'], [84.6, '"Tidur bawah jambatan la…<br>Din!"']]); c.d.visible = false; const m = c.m; poseDoor(m, HD.M, T0, { arms: true }); reach(m, 'armL', LW(m, .14, 1.08, .2)); reach(m, 'armR', LW(m, -.14, 1.06, .21));
    const a = c.a; poseDoor(a, HD.A, T0, { arms: true }); speak(a, T0, 80.8, 86.6); smirk(a, 1); P.brows(a, .55); laughA(a, T0, 85.9, 86.7, .7); const pt = es(T0, 84.7, .3); reach(a, 'armR', LW(a, -.14, lerp(1.0, 1.38, pt), lerp(.2, .58, pt))); reach(a, 'armL', LW(a, .16, .98, .18));
    closeCam3(cam, a, k, { d0: 1.6, d1: 1.35, side: -.3, up: .0, drop: .12 }); } };
} }));
// 18. "Izzah pegang pen… tangan dia menggigil." — her hand over the signature line, the pen shaking
S(st => ({ caption: 'Izzah pegang pen…', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3.2, bloom: .5 }, setup() { const c = signCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Izzah pegang pen…'], [88.5, 'Tangan dia… menggigil.']]); poseSign(c, T0); const z = c.z, sh = .004 * Math.sin(T0 * 31) + .003 * Math.sin(T0 * 47) * es(T0, 88.4, .3);
    const tip = V3(-.01 + sh, .83, -.93); holdObj(z, 'armR', tip.clone().add(V3(-.03, .03, -.06)), scene.pen); scene.pen.rotation.set(-.5 + sh * 20, 0, .35);
    const C = V3(-.02, .82, -.93); glide(cam, k, [-.62, 1.2, -.35], [-.55, 1.15, -.45], C.toArray(), C.toArray(), C); } };
} }));
// 19. "Arif bisik. Kalau kau tak sign… polis kutip hutang Din. Kau nak laki kau masuk lokap?" — Arif bends to her ear from behind (a clear gap); she freezes
S(st => ({ caption: 'Arif bisik.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3, bloom: .5 }, setup() { const c = signCast(), scene = c.scene, cam = K.camera(38);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Arif bisik.'], [91.7, '"Kalau kau tak sign…"'], [93.3, '"Polis kutip hutang Din."'], [95.2, '"Kau nak laki kau…<br>masuk lokap?"']]); poseSign(c, T0, { free: [c.a] }); const a = c.a, z = c.z;
    P.reset(a); at(a, .46, -1.98, yawTo2([.46, -1.98], 0, -1.3)); stand(a, T0, { arms: true }); const ln = es(T0, 90.4, 1.0); a.parts.torso.rotation.x += .42 * ln; a.parts.head.rotation.z += .12 * ln; speak(a, T0, 91.7, 96.6); smirk(a, .7); P.brows(a, -.1);
    reach(a, 'armL', LW(a, .15, 1.0, .22)); reach(a, 'armR', LW(a, -.14, 1.0, .22)); z.parts.eyes.forEach(e => e.scale.y *= 1 + .3 * es(T0, 93.6, .5)); P.brows(z, -.9);
    const F = FACE(z); glide(cam, k, [F.x - .9, F.y - .02, F.z + 1.15], [F.x - .78, F.y, F.z + 1.0], F.clone().add(V3(.18, .08, -.15)).toArray(), F.clone().add(V3(.16, .08, -.15)).toArray(), F); } };
} }));
// 20. "Izzah pandang aku… lama." — she turns her head to the window, to me outside; she holds it
S(st => ({ caption: 'Izzah pandang aku…', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3.2, bloom: .7 }, setup() { const c = signCast(), scene = c.scene, cam = K.camera(36);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Izzah pandang aku…'], [98.8, 'Lama.']]); poseSign(c, T0, { tear: 1 }); const z = c.z; lookAt(z, V3(4.2, 1.5, -.6), .85 * es(T0, 97.2, 1.0)); z.parts.head.rotation.x -= .15 * es(T0, 97.2, 1.0);
    const F = FACE(z); glide(cam, k, [F.x + 1.1, F.y - .02, F.z + .9], [F.x + .95, F.y, F.z + .78], F.toArray(), F.toArray(), F); } };
} }));
// 21. "Lepas tu… dia sign. Tiga helai. Tanpa baca." — over her shoulder: the pen on the line, one sheet, slid away; the second; the third
S(st => ({ caption: 'Lepas tu… dia sign.', noSafe: true, cine: { fstop: 2.2, bokehBoost: 3, bloom: .5 }, setup() { const c = signCast(), scene = c.scene, cam = K.camera(32), TX = [1, 2, 3].map(p => [formTex4(0, p), formTex4(.6, p), formTex4(1, p)]);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Lepas tu… dia sign.'], [103.0, 'Tiga helai.'], [103.5, 'Tiga helai.<br>Tanpa baca.']]); poseSign(c, T0); const z = c.z;
    const T = [[100.9, 101.7, 102.1], [102.5, 103.1, 103.4], [103.8, 104.4, 99]]; let cur = 2;
    scene.sheets.forEach((s, i) => { const [a, b, off] = T[i], sg = clamp((T0 - a) / (b - a)); const tx = TX[i][sg <= 0 ? 0 : sg < 1 ? 1 : 2]; if (s.material.map !== tx) { s.material.map = tx; s.material.needsUpdate = true; }
      const away = es(T0, off, .4); s.position.x = -.02 + (i + 1) * .004 + .5 * away; s.position.z = -.22 - (i + 1) * .006 + .4 * away; s.position.y = .79 + (3 - i) * .0015 + .004 * away; if (T0 >= a - .3 && away < .5 && cur === 2) cur = i; });
    const [a, b] = T[cur], sg = clamp((T0 - a) / (b - a)), tip = V3(.0 - .07 * sg, .8 + .015 * Math.abs(Math.sin(sg * 9)), -.928 - .006 * Math.sin(sg * 12)); holdObj(z, 'armR', tip.clone().add(V3(-.03, .03, -.06)), scene.pen); scene.pen.rotation.set(-.5, 0, .35);
    const C = V3(-.03, .79, -.86); glide(cam, k, [-.3, 1.42, -1.25], [-.26, 1.36, -1.2], C.toArray(), C.toArray(), C); } };
} }));
// 22. "Hiks… Izzah buat ni… sebab nak selamatkan Abang." — Izzah, very close, whispering it to the window, the tear running
S(st => ({ caption: '"Hiks…"', noSafe: true, cine: { fstop: 1.2, bokehBoost: 3.2, bloom: .7 }, setup() { const c = signCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Hiks…"'], [106.1, '"Izzah buat ni…"'], [107.3, '"Izzah buat ni…<br>sebab nak selamatkan Abang."']]); poseSign(c, T0, { tear: 1 }); const z = c.z; speak(z, T0, 105.2, 109.6); lookAt(z, V3(4.2, 1.4, -.6), .5); z.parts.head.rotation.x += .1 * Math.sin(T0 * 7) * (T0 < 106 ? 1 : 0) * .3;
    closeCam3(cam, z, k, { d0: 1.0, d1: .82, side: -.4, up: -.04, drop: .1 }); } };
} }));
// 23. "Aku telefon peguam aku." — me at the shut gate, the phone up to my ear, my back to the house
S(st => ({ caption: 'Aku telefon peguam aku.', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .8 }, setup() { const c = doorCast(), scene = c.scene, cam = K.camera(34), ph = phone5(callTex4('live'), .2); scene.add(ph);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const d = c.d; P.reset(d); at(d, .4, 1.1, .3); stand(d, T0, { sway: .3 }); P.brows(d, -.2); d.updateMatrixWorld(true); const up = es(T0, 110.2, .6); holdObj(d, 'armR', LW(d, lerp(-.15, -.16, up), lerp(1.0, 1.6, up), lerp(.25, .03, up)), ph); ph.lookAt(LW(d, -.7, 1.6, 0));
    glide(cam, k, [2.4, 1.55, 3.4], [2.1, 1.55, 3.0], [.4, 1.5, 1.1], [.4, 1.55, 1.1], V3(.4, 1.55, 1.1)); } };
} }));
// my lawyer at his desk, the phone at his ear
function lawCast() { const scene = lawyerOffice(), c = { scene }; c.l = lawyerDin(); seatIn(scene.chair, c.l); c.ph = phone5(callTex4('live'), .15); scene.add(c.ph); return c; }
function poseLaw(c, T0) { const l = c.l; P.reset(l); K.sit(l); l.position.y = l.baseY; life(l, T0, { look: .01 }); blink(l, T0, 4); l.updateMatrixWorld(true); holdObj(l, 'armR', LW(l, -.17, 1.58, .04), c.ph); c.ph.lookAt(LW(l, -.8, 1.58, 0)); reach(l, 'armL', LW(l, .18, .98 - .265, .42)); }
// 24. "Jangan risau, Tuan. Tanpa sebab sah… mahkamah takkan luluskan cerai." — my lawyer, calm, at his desk among the law reports
S(st => ({ caption: '"Jangan risau, Tuan."', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .6 }, setup() { const c = lawCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Jangan risau, Tuan."'], [113.8, '"Tanpa sebab sah…<br>mahkamah takkan luluskan cerai."']]); poseLaw(c, T0); speak(c.l, T0, 112.4, 116.8); P.brows(c.l, .1);
    const F = FACE(c.l); glide(cam, k, [F.x + .7, F.y - .05, F.z + 2.7], [F.x + .6, F.y - .03, F.z + 2.35], F.toArray(), F.toArray(), F); } };
} }));
// 25. "Aku tarik nafas lega. Haihhh…" — me at the gate: the eyes close, the shoulders drop
S(st => ({ caption: 'Aku tarik nafas lega.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3, bloom: .8 }, setup() { const c = doorCast(), scene = c.scene, cam = K.camera(32), ph = phone5(callTex4('live'), .2); scene.add(ph);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Aku tarik nafas lega.'], [118.4, '"Haihhh…"']]); const d = c.d; P.reset(d); at(d, .4, 1.1, .3); stand(d, T0, { sway: .2 }); const rl = es(T0, 117.6, 1.6); P.brows(d, -.2 + .35 * rl);
    d.parts.torso.rotation.x += .06 * rl; d.parts.head.rotation.x += -.12 * es(T0, 117.4, .8) + .2 * rl; d.parts.eyes.forEach(e => e.scale.y *= 1 - .85 * es(T0, 118.2, .4) * (1 - es(T0, 120.0, .3)));
    d.updateMatrixWorld(true); holdObj(d, 'armR', LW(d, -.16, 1.6, .03), ph); ph.lookAt(LW(d, -.7, 1.6, 0));
    closeCam3(cam, d, k, { d0: 1.25, d1: 1.05, side: .3, up: -.04, drop: .1 }); } };
} }));
// 26. "Tapi Tuan… saham tu dah sah. Isnin ni, mesyuarat lembaga." — my lawyer leans forward, grave; a slow push in
S(st => ({ caption: '"Tapi Tuan…"', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3, bloom: .6 }, setup() { const c = lawCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Tapi Tuan…"'], [122.2, '"Saham tu… dah sah."'], [123.9, '"Isnin ni…<br>mesyuarat lembaga."']]); poseLaw(c, T0); const l = c.l; speak(l, T0, 120.6, 126.0); P.brows(l, -.45); l.parts.torso.rotation.x += .12 * es(T0, 120.8, 1.0);
    const F = FACE(l); glide(cam, k, [F.x - .6, F.y - .04, F.z + 2.4], [F.x - .5, F.y - .02, F.z + 2.0], F.toArray(), F.toArray(), F); } };
} }));
