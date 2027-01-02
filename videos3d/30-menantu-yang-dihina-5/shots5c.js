// ================= Menantu Yang Dihina — Episod 5: 9:50, in front of the balai (the messages, the pendrive, the cliffhanger) =================
const BA = { D: [-.6, .6] };
function balaiCast() { const scene = balaiDay(), c = { scene }; c.d = din(1); scene.add(c.d); c.ph = phone5(makMsgTex(.5), .3); scene.add(c.ph); c.ph.visible = false;
  c.pd = pendrive(); c.pd.scale.setScalar(2.2); scene.add(c.pd); c.pd.visible = false; c.cop = polis(1); scene.add(c.cop); c.cop.visible = false;
  { const f = new T.PointLight(0xfff2e0, 2.2, 4, 1.6); f.position.set(.2, 2.0, 2.2); scene.add(f); } return c; }
function poseBa(c, T0, o = {}) { const d = c.d; P.reset(d); at(d, BA.D[0], BA.D[1], o.ry ?? PI + .35); stand(d, T0, { sway: .2 }); P.brows(d, o.brow ?? -.45); d.updateMatrixWorld(true);
  if (o.phone) { c.ph.visible = true; holdPhone(d, c.ph, .06, 1.08, .4); lookAt(d, c.ph.position, .9); } }
// 42. "Pukul sembilan lima puluh. Depan balai." — the station, wide, in the morning sun; me small at the fence, looking up at the doors
S(st => ({ caption: 'Pukul 9:50.', noSafe: true, cine: { fstop: 3.0, bokehBoost: 2, bloom: .8 }, setup() { const c = balaiCast(), scene = c.scene, cam = K.camera(56);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Pukul 9:50.'], [154.3, 'Pukul 9:50.<br>Depan balai.']]); poseBa(c, T0, { ry: PI }); lookAt(c.d, V3(0, 2.2, -5.2), .6);
    glide(cam, k, [.5, 1.45, 9.2], [.25, 1.65, 8.5], [.1, 2.55, -6], [0, 2.45, -6], V3(-.6, 1.5, .6)); } };
} }));
// 43. "Telefon bergetar. Mesej dari Mak." — me, the phone buzzing in my hand, I bring it up
S(st => ({ caption: 'Telefon bergetar.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, bloom: .7 }, setup() { const c = balaiCast(), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Telefon bergetar.'], [157.0, 'Mesej dari Mak.']]); setScreen(c.ph, makMsgTex(0)); poseBa(c, T0, { phone: true }); const bz = T0 > 155.6 && T0 < 156.5 ? Math.sin(T0 * 120) * .004 : 0; c.ph.position.x += bz;
    closeCam3(cam, c.d, k, { d0: 1.35, d1: 1.15, side: .25, up: -.06, drop: .14 }); } };
} }));
// 44. "Jangan balik rumah aku lagi. Baju kau… aku dah bakar." — over my shoulder: Mak's message, one bubble, then the next
S(st => ({ caption: '"Jangan balik rumah aku lagi."', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .8 }, setup() { const c = balaiCast(), scene = c.scene, cam = K.camera(30), tx = [makMsgTex(.5), makMsgTex(1)];
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Jangan balik rumah aku lagi."'], [161.2, '"Baju kau…"'], [162.2, '"Baju kau…<br>aku dah bakar."']]); poseBa(c, T0, { phone: true }); setScreen(c.ph, T0 < 161.2 ? tx[0] : tx[1]);
    const H = c.ph.position.clone(), F = FACE(c.d); cam6(cam, H.clone().lerp(F, lerp(.64, .52, glideE(k))).add(V3(.1, .05, .02)), H, H); } };
} }));
// 45. "Aku seluk poket… ada sesuatu." — the phone away; my hand into my trouser pocket; the frown
S(st => ({ caption: 'Aku seluk poket…', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3 }, setup() { const c = balaiCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Aku seluk poket…'], [166.1, 'Ada sesuatu.']]); poseBa(c, T0, { brow: -.4 - .4 * es(T0, 166.2, .4) }); const d = c.d, inP = es(T0, 164.3, .6);
    reach(d, 'armR', LW(d, lerp(.24, .2, inP), lerp(.86, .8, inP), lerp(.02, .06, inP))); d.parts.head.rotation.x += .25 * es(T0, 166.0, .5); d.parts.head.rotation.y -= .2 * es(T0, 166.0, .5);
    closeCam3(cam, d, k, { d0: 1.7, d1: 1.45, side: .35, up: -.25, drop: .45 }); } };
} }));
// 46. "Pendrive." — my open palm: a small black pendrive with a red cap
S(st => ({ caption: 'Pendrive.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3.4, bloom: .7 }, setup() { const c = balaiCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseBa(c, T0, { brow: -.8 }); const d = c.d; d.updateMatrixWorld(true); const W = LW(d, .14, 1.18, .4); holdObj(d, 'armR', W, c.pd); c.pd.visible = true; c.pd.position.y += .13; c.pd.rotation.set(0, d.rotation.y + .6, .3); lookAt(d, c.pd.position, .9);
    const H = c.pd.position.clone(), F = FACE(d), rt = LW(d, 1, 0, 0).sub(LW(d, 0, 0, 0)), fw = LW(d, 0, 0, 1).sub(LW(d, 0, 0, 0)); cam6(cam, H.clone().addScaledVector(rt, .25).addScaledVector(fw, lerp(1.75, 1.55, glideE(k))).add(V3(0, .12, 0)), H.clone().lerp(F, .22), H); } };
} }));
// 47. "Masa salam subuh tadi… Kak Ira selit dalam tangan aku." — back at subuh, close on the handshake: the pendrive pressed into my palm
S(st => ({ caption: 'Masa salam subuh tadi…', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3.4, bloom: 1.0 }, setup() { const c = surauCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Masa salam subuh tadi…'], [172.1, 'Kak Ira selit…<br>dalam tangan aku.']]); poseSu(c, T0, { iArms: true }); const d = c.d, i = c.i, M = V3((SU.D[0] + SU.I[0]) / 2, .98, SU.D[1] + .05);
    reach(d, 'armR', V3(M.x - .035, M.y, M.z + .01)); reach(i, 'armR', V3(M.x + .035, M.y, M.z)); reach(i, 'armL', LW(i, -.24, .88, .04)); c.pd.visible = true; c.pd.scale.setScalar(3.0); const sl = es(T0, 172.4, .8);
    c.pd.position.set(M.x + lerp(.06, -.02, sl), M.y + .075, M.z + .03); c.pd.rotation.set(0, .3, 0);
    cam6(cam, M.clone().add(V3(.1, .8, 1.4 - .12 * glideE(k))), M.clone().add(V3(0, .02, 0)), M.clone().add(V3(0, .07, 0))); } };
} }));
// 48. "Satu lagi mesej. Dari Arif." — the pendrive in my fist, the phone up again: a message from Arif
S(st => ({ caption: 'Satu lagi mesej.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3 }, setup() { const c = balaiCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Satu lagi mesej.'], [176.4, 'Dari Arif.']]); setScreen(c.ph, arifMsgTex(0)); poseBa(c, T0, { phone: true, brow: -.6 });
    closeCam3(cam, c.d, k, { d0: 1.25, d1: 1.05, side: -.25, up: -.06, drop: .14 }); } };
} }));
// 49. (Arif's laugh) — at Mak's, Arif at the table typing, laughing at his own message
S(st => ({ caption: '"Hahaha!"', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3 }, setup() { const c = makCast({ tex: arifMsgTex(1) }), scene = c.scene, cam = K.camera(32);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; poseMak(c, T0, { raise: .5, phTo: V3(.7, 1.6, .9) }); const a = c.a; a.updateMatrixWorld(true); showPhone(a, c.ph, LW(a, .1, 1.12, .34), FACE(a)); lookAt(a, c.ph.position, .5);
    laughA(a, T0, 178.0, 179.15, 1.2); a.parts.head.rotation.x -= .1 * Math.sin(PI * clamp((T0 - 178.0) / 1.15)) * (T0 > 178 && T0 < 179.15 ? 1 : 0); smirk(a, 1);
    closeCam3(cam, a, k, { d0: 1.35, d1: 1.2, side: 0, up: .02, drop: .12, yaw: .6 }); } };
} }));
// 50. "Reman empat hari, Din. Cukup masa aku jual syarikat kau… dan hilang." — over my shoulder: Arif's message
S(st => ({ caption: '"Reman empat hari, Din."', noSafe: true, cine: { fstop: 1.8, bokehBoost: 3, bloom: .8 }, setup() { const c = balaiCast(), scene = c.scene, cam = K.camera(30), tx = [1 / 3, 2 / 3].map(arifMsgTex);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Reman empat hari, Din."'], [181.5, '"Cukup masa aku jual syarikat kau…"'], [184.2, '"Dan hilang."']]); poseBa(c, T0, { phone: true, brow: -.8 }); setScreen(c.ph, T0 < 181.5 ? tx[0] : tx[1]);
    const H = c.ph.position.clone(), F = FACE(c.d); cam6(cam, H.clone().lerp(F, lerp(.62, .5, glideE(k))).add(V3(.1, .05, .02)), H, H); } };
} }));
// 51. "…dan hilang. Kirim salam pada lokap." — my face: the jaw sets; the phone lowered
S(st => ({ caption: '"Dan hilang."', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3.2 }, setup() { const c = balaiCast(), scene = c.scene, cam = K.camera(30);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Dan hilang."'], [185.6, '"Kirim salam pada lokap."']]); setScreen(c.ph, arifMsgTex(1)); poseBa(c, T0, { phone: true, brow: -1 }); const d = c.d; d.parts.head.rotation.x -= .05 * es(T0, 185.8, .6);
    closeCam3(cam, d, k, { d0: 1.1, d1: .92, side: .2, up: -.03, drop: .1 }); } };
} }));
// 52. "Apa dalam pendrive tu… dan sempat ke aku buka… sebelum pintu lokap tertutup?" — behind me, the pendrive in my fist; the balai doors open and a policeman steps out, looking for me
S(st => ({ caption: 'Apa dalam pendrive tu…', noSafe: true, cine: { fstop: 2.0, bokehBoost: 3, bloom: .8 }, setup() { const c = balaiCast(), scene = c.scene, cam = K.camera(34);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Apa dalam pendrive tu…'], [189.9, 'Dan sempat ke aku buka…'], [191.6, 'Sebelum pintu lokap…<br>tertutup?']]); poseBa(c, T0, { ry: PI, brow: -.8 }); const d = c.d;
    d.updateMatrixWorld(true); holdObj(d, 'armR', LW(d, .34, .92, .02), c.pd); c.pd.visible = true; c.pd.scale.setScalar(3.0); c.pd.position.y += .11; lookAt(d, V3(0, 1.6, -5.0), .6);
    const p = c.cop, w = es(T0, 190.6, 1.8); p.visible = T0 > 190.4; P.reset(p); at(p, lerp(.0, -.2, w), lerp(-5.05, -4.55, w), .1, .48); stand(p, T0, { sway: .2 }); walkBy(p, w * .8, .25, w < 1 ? 1 : 0); lookAt(p, hd5(d), .7);
    glide(cam, k, [-1.45, 1.55, 3.5], [-1.3, 1.6, 3.1], [-.15, 1.15, -4.5], [-.2, 1.45, -4.3], V3(-.2, 1.9, -4.6)); } };
} }));
