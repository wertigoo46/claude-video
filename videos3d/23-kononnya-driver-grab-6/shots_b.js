// ---------- the AGM (morning): the ballroom, the board on the stage, the shareholders in rows ----------
const HZA = [-1.05, -4.63], LWA = [1.05, -4.63], FDP = [5.22, -7.7], RNS = [-4.9, -7.7];
const SEAT_F = 5, SEAT_TS = 4, DIRS = [0, 1, 2, 3, 6, 7, 8];
/** a closed folder lying flat: "REKOD HOSPITAL" */
function recordFolder() { const g = new T.Group(); g.add(K.mesh(new T.BoxGeometry(.24, .012, .32), K.mat(0x8a2a2a, { roughness: .7 }), 0, .006, 0));
  const lb = new T.Mesh(new T.PlaneGeometry(.18, .1), new T.MeshStandardMaterial({ map: canvasTex(360, 200, (g2, w, h) => { g2.fillStyle = '#f4efe4'; g2.fillRect(0, 0, w, h); g2.fillStyle = '#2a2a2a'; g2.textAlign = 'center'; g2.font = '800 40px Inter, Arial'; g2.fillText('REKOD HOSPITAL', w / 2, 70); g2.font = '600 30px Inter, Arial'; g2.fillStyle = '#8a2a2a'; g2.fillText('KELAHIRAN · 1994', w / 2, 120); g2.font = '500 24px Inter, Arial'; g2.fillStyle = '#555'; g2.fillText('Ibu: RINA', w / 2, 165); }), roughness: .85 }));
  lb.rotation.x = -PI / 2; lb.position.set(0, .0125, -.04); g.add(lb); return g; }
/** the appointment letter, flat on the table */
function letterCEO() { return new T.Mesh(new T.PlaneGeometry(.21, .28), new T.MeshStandardMaterial({ map: canvasTex(420, 560, (g, w, h) => { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a2a4a'; g.textAlign = 'center'; g.font = '900 26px Inter, Arial'; g.fillText('TERAJU HOLDINGS', w / 2, 60); g.font = '800 22px Inter, Arial'; g.fillText('SURAT LANTIKAN', w / 2, 110); g.font = '600 18px Inter, Arial'; g.fillText('Ketua Pegawai Eksekutif', w / 2, 138);
  g.textAlign = 'left'; g.fillStyle = '#444'; g.font = '500 15px Inter, Arial'; ['Saya, FIRDAUS HASHIM, menerima lantikan ini', 'dan mengaku bahawa akaun syarikat bagi', 'tahun 2024–2026 adalah benar dan lengkap.', '', 'Saya bertanggungjawab sepenuhnya ke atas', 'semua pindahan dana syarikat.'].forEach((l, i) => g.fillText(l, 40, 200 + i * 28));
  g.fillStyle = '#888'; g.fillRect(230, 470, 150, 2); g.font = '500 13px Inter, Arial'; g.fillText('Tandatangan', 260, 490); }), roughness: .9 })); }
/** a ring: gold band, one stone */
function ring6() { const g = new T.Group(); const b = K.mesh(new T.TorusGeometry(.012, .0028, 12, 36), K.mat(0xe8c060, { metalness: .95, roughness: .15 })); g.add(b); const d = K.mesh(new T.OctahedronGeometry(.006, 0), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xc8e0ff, emissiveIntensity: .8, roughness: 0, metalness: .1 }), 0, .015, 0); g.add(d); return g; }
/** the hall + its people. o.audience (default true), o.fAt: 'pod' | 'seat' | 'floor', o.police, o.aina */
function agm6(o = {}) { const scene = agmHall(o), c = { scene };
  c.h = haziq(); c.f = firdaus(); c.ts = tansri(); c.r = rina(); c.law = peguam(); scene.add(c.h, c.f, c.ts, c.r, c.law);
  seatIn(scene.seats[SEAT_TS], c.ts); c.ds = DIRS.map((si, i) => { const d = director(i); scene.add(d); seatIn(scene.seats[si], d); return d; });
  if (o.fAt === 'seat') seatIn(scene.seats[SEAT_F], c.f);
  const skip = new Set([seatIdx(scene, -1, 0, 0), seatIdx(scene, 1, 0, 0)]); (o.skip || []).forEach(s => skip.add(s));
  c.aud = o.audience === false ? [] : fillAudience(scene, 0, skip);
  if (o.police) { c.pol = [polis(0), polis(1), polis(2)]; scene.add(...c.pol); }
  if (o.aina) { c.a = aina(); scene.add(c.a); }
  c.letter = letterCEO(); c.letter.rotation.order = 'YXZ'; c.letter.rotation.set(-PI / 2, 0, 0); c.letter.position.set(.9, 1.388, -7.85); scene.add(c.letter);
  return c; }
/** the people of the hall, every frame. o: per-person overrides (functions) run after the default */
function poseA(c, T0, o = {}) {
  const sc = c.scene; audiencePose(c.aud, T0, o.audLook);
  // the board: seated at the table, hands on it
  const boardSit = (p, look) => { P.reset(p); K.sit(p); p.position.y = p.baseY; life(p, T0, { look: .012 }); blink(p, T0); hands6(p, .46, 1.40, .17, T0 + p.position.x); if (look) lookAt(p, look, .55); };
  c.ds.forEach((d, i) => boardSit(d, o.dLook || (o.fAt === 'seat' ? hd5(c.f) : V3(0, 1.4, -3))));
  boardSit(c.ts, o.tsLook || V3(0, 1.6, -3));
  if (o.fAt === 'seat') boardSit(c.f, o.fLook || V3(-1.05, 1.4, -4.6));
  else if (o.fAt === 'pod') { P.reset(c.f); at(c.f, FDP[0], FDP[1], Math.atan2(-.48, .88), .6); stand(c.f, T0, { arms: true }); c.f.updateMatrixWorld(true); reach(c.f, 'armL', LW(c.f, -.2, 1.12, .3)); reach(c.f, 'armR', LW(c.f, .2, 1.12, .32)); lookAt(c.f, o.fLook || V3(0, 1.4, -3), .6); }
  // Rina at the side of the stage, hands folded
  if (!o.rinaFree) { P.reset(c.r); at(c.r, RNS[0], RNS[1], .5, .6); stand(c.r, T0, { arms: true }); hands6(c.r, .3, 1.58, .095, T0); lookAt(c.r, o.rLook || hd5(c.f), .6); P.brows(c.r, -.2); }
  // me in the front row, the lawyer across the aisle
  seat6(c.h, HZA[0], HZA[1], PI, .495); sitLife(c.h, T0); hands6(c.h, .36, .685, .16, T0); lookAt(c.h, o.hLook || V3(1.5, 2.0, -8.5), .7);
  if (!o.lawFree) { seat6(c.law, LWA[0], LWA[1], PI, .495); sitLife(c.law, T0); hands6(c.law, .36, .685, .16, T0 + 3); lookAt(c.law, V3(0, 2.0, -8.5), .6); }
}
// 18. "Pagi mesyuarat agung… aku diam." — the ballroom full of shareholders; me in the front row, saying nothing
S(st => ({ caption: 'Pagi mesyuarat agung…<br>aku diam.', noSafe: true, cine: { fstop: 1.3, bokehBoost: 2.5, flare: () => SC18.truss[4], flareGain: .5, streak: .35 }, setup() { const c = agm6({ fAt: 'pod' }), scene = c.scene, cam = K.camera(40); window.SC18 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setT(chip6('MESYUARAT AGUNG TAHUNAN · TERAJU HOLDINGS', sm(T0, 52.95, .4) * (1 - sm(T0, 55.0, .4))), 1); scene.screen.draw('title', T0);
    poseA(c, T0, { fAt: 'pod', hLook: V3(3, 2.2, -8.6) }); const H = hd5(c.h);
    cam6(cam, [lerp(-.32, -.4, ease(k)), 1.32, lerp(-6.4, -6.2, ease(k))], H.clone().add(V3(.05, -.12, 0)), H); camAlive(cam, T0, .25); } };
} }));
// 19. "Firdaus main video aku." — Firdaus at the podium, clicker up; behind the board, the big screen plays my clip
S(st => ({ caption: 'Firdaus main video aku.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 2, flare: () => SC19.truss[7], flareGain: .5, streak: .35 }, setup() { const c = agm6({ fAt: 'pod' }), scene = c.scene, cam = K.camera(42); window.SC19 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const on = T0 > 56.35; scene.screen.draw(on ? 'video' : 'title', T0);
    poseA(c, T0, { fAt: 'pod', fLook: V3(0, 3.2, -10.4), audLook: V3(0, 3.2, -10.4), hLook: V3(0, 3.0, -10.4), dLook: V3(0, 3.2, -10.4) });
    const up = es(T0, 55.9, .5); c.f.updateMatrixWorld(true); reach(c.f, 'armR', LW(c.f, .25, 1.12, .32).lerp(LW(c.f, .42, 1.62, .42), up)); smirk(c.f, .4, 1);
    const L = V3(1.2, 2.9, -10.4); cam6(cam, [lerp(6.75, 6.55, ease(k)), 2.7, lerp(-6.35, -6.55, ease(k))], L, L.clone().lerp(hd5(c.f), .25)); camAlive(cam, T0, .2); } };
} }));
// 20. "Peguam dia jerit, 'Palsu!'" — his lawyer on his feet across the aisle, finger at me
S(st => ({ caption: 'Peguam dia jerit, "Palsu!"', noSafe: true, cine: { fstop: 1.2, bokehBoost: 2, flare: () => SC20.truss[2], flareGain: .4 }, setup() { const c = agm6({ fAt: 'pod' }), scene = c.scene, cam = K.camera(38); window.SC20 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.screen.draw('video', T0); const L = c.law;
    poseA(c, T0, { fAt: 'pod', lawFree: true, audLook: hd5(L), hLook: hd5(L) });
    P.reset(L); at(L, .95, -5.05, -PI / 2 - .25); stand(L, T0, { arms: true }); L.updateMatrixWorld(true); const pt = es(T0, 58.25, .35);
    reach(L, 'armR', LW(L, .25, 1.0, .1).lerp(LW(L, .3, 1.48, .6), pt)); reach(L, 'armL', LW(L, -.22, .95, .08)); lookAt(L, hd5(c.h), .9); P.brows(L, -.7); speak(L, T0, 58.0, 59.7); L.parts.mouth.scale.y *= 1 + .6 * win(T0, 59.0, 59.6, .1, .2);
    cam6(cam, [lerp(.05, -.08, ease(k)), 1.5, lerp(-6.55, -6.65, ease(k))], hd5(L).add(V3(-.25, -.2, 0)), hd5(L)); camAlive(cam, T0, .3); } };
} }));
// 21. "Tujuh tangan naik." — along the board table: seven hands go up, one after another
S(st => ({ caption: 'Tujuh tangan naik.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 2, flare: () => SC21.truss[1], flareGain: .5, streak: .3 }, setup() { const c = agm6({ fAt: 'pod' }), scene = c.scene, cam = K.camera(36); window.SC21 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.screen.draw('video', T0); poseA(c, T0, { fAt: 'pod', dLook: V3(3, 1.8, -5) });
    [...c.ds].sort((a, b) => b.parent.parent.position.x - a.parent.parent.position.x).forEach((d, i) => { const u = es(T0, 59.95 + i * .17, .4); if (u <= 0) return; d.updateMatrixWorld(true); const sx = d.parent.parent.position.x < 0 ? -1 : 1, arm = sx < 0 ? 'armL' : 'armR'; reach(d, arm, LW(d, .26 * sx, 1.35, .32).lerp(LW(d, .4 * sx, 1.9, .3), u)); });
    const L = V3(-1.5, 1.95, -8.6); cam6(cam, [lerp(4.75, 4.6, ease(k)), lerp(2.15, 2.25, ease(k)), lerp(-6.4, -6.55, ease(k))], L, V3(1.8, 2.0, -8.6)); camAlive(cam, T0, .2); } };
} }));
// 22. "Firdaus… CEO." — over the heads of the hall: the screen names him; he spreads his hands at the podium
S(st => ({ caption: 'Firdaus… CEO.', noSafe: true, cine: { fstop: 1.3, bokehBoost: 2.5, flare: () => SC22.truss[3], flareGain: .6, streak: .45 }, setup() { const c = agm6({ fAt: 'pod' }), scene = c.scene, cam = K.camera(44); window.SC22 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.screen.draw(T0 > 62.6 ? 'ceo' : 'video', T0); poseA(c, T0, { fAt: 'pod', audLook: V3(0, 3.2, -10.4) });
    const u = es(T0, 62.5, .6); c.f.updateMatrixWorld(true); reach(c.f, 'armL', LW(c.f, -.2, 1.12, .3).lerp(LW(c.f, -.55, 1.5, .25), u)); reach(c.f, 'armR', LW(c.f, .2, 1.12, .32).lerp(LW(c.f, .55, 1.5, .25), u)); smirk(c.f, .7 * u, 1);
    const L = V3(.3, 2.95, -10.4); cam6(cam, [lerp(.2, .1, ease(k)), 1.6, lerp(.3, -.5, ease(k))], L, L); camAlive(cam, T0, .2); } };
} }));
// 23. "Dia sign surat lantikan… sambil senyum kat aku." — at the board table: his pen on the letter, then his eyes up, at me, smiling
S(st => ({ caption: 'Dia sign surat lantikan…<br>sambil senyum kat aku.', noSafe: true, cine: { fstop: 1.3, bokehBoost: 2, flare: () => SC23.truss[5], flareGain: .5 }, setup() { const c = agm6({ fAt: 'seat' }), scene = c.scene, cam = K.camera(38); window.SC23 = scene;
  const pen = new T.Group(); pen.add(K.mesh(new T.CylinderGeometry(.006, .005, .14, 10), K.mat(0xc8a050, { metalness: .8, roughness: .25 }))); pen.children[0].rotation.x = PI / 2; scene.add(pen);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.screen.draw('ceo', T0); const up = es(T0, 65.3, .7);
    poseA(c, T0, { fAt: 'seat', fLook: c.letter.position.clone().lerp(hd5(c.h), up) }); const lp = c.letter.position.clone(); const w = (1 - up), wob = V3(Math.sin(T0 * 7) * .02 * w, 0, Math.cos(T0 * 9) * .006 * w);
    holdObj(c.f, 'armR', lp.clone().add(V3(.13, .035, .05)).add(wob), pen); pen.rotation.set(-.5, .3, .3); reach(c.f, 'armL', lp.clone().add(V3(-.21, .02, -.02))); smirk(c.f, .75 * up, 1); P.brows(c.f, .15 * up);
    const F = hd5(c.f), L = lp.clone().lerp(F, up); cam6(cam, [lerp(.25, .35, ease(k)), lerp(1.95, 2.1, up), lerp(-6.75, -6.65, ease(k))], L, L); camAlive(cam, T0, .2); } };
} }));
// 24. "Ayah tepuk tangan." — my father, in the chairman's chair, claps: slow, three times
S(st => ({ caption: 'Ayah tepuk tangan.', noSafe: true, cine: { fstop: 1.2, bokehBoost: 2, flare: () => SC24.truss[4], flareGain: .5 }, setup() { const c = agm6({ fAt: 'seat' }), scene = c.scene, cam = K.camera(38); window.SC24 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.screen.draw('ceo', T0); poseA(c, T0, { fAt: 'seat', tsLook: hd5(c.f), dLook: hd5(c.ts), fLook: hd5(c.ts) });
    const ts = c.ts; ts.updateMatrixWorld(true); const cl = Math.max(0, Math.sin((T0 - 67.7) * 2 * PI * .9)), c0 = LW(ts, 0, 1.3, .42); reach(ts, 'armL', c0.clone().add(LW(ts, -.095 - .1 * cl, 0, 0).sub(LW(ts, 0, 0, 0)))); reach(ts, 'armR', c0.clone().add(LW(ts, .095 + .1 * cl, 0, 0).sub(LW(ts, 0, 0, 0))));
    const H = hd5(ts); cam6(cam, [lerp(-.55, -.45, ease(k)), H.y - .02, lerp(-6.5, -6.75, ease(k))], H.clone().add(V3(0, -.22, 0)), H); camAlive(cam, T0, .2); } };
} }));
// 25. "Tahniah. Mulai saat ni… akaun syarikat tanggungjawab kau." — he leans to his microphone; beside him Firdaus is still smiling
S(st => ({ caption: '"Tahniah. Mulai saat ni…<br>akaun syarikat tanggungjawab kau."', noSafe: true, cine: { fstop: 1.4, bokehBoost: 2, flare: () => SC25.truss[4], flareGain: .5 }, setup() { const c = agm6({ fAt: 'seat' }), scene = c.scene, cam = K.camera(36); window.SC25 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.screen.draw('ceo', T0); poseA(c, T0, { fAt: 'seat', tsLook: hd5(c.f).lerp(V3(0, 1.6, -3), .3), fLook: hd5(c.ts) }); speak(c.ts, T0, 69.25, 72.9); smirk(c.f, .6, 1);
    const H = hd5(c.ts), F = hd5(c.f); cam6(cam, [lerp(-.45, -.3, ease(k)), 2.0, lerp(-6.35, -6.55, ease(k))], H.clone().lerp(F, .35).add(V3(0, -.15, 0)), H); camAlive(cam, T0, .2); } };
} }));
// 26. "Skrin menyala." — from the back of the hall: the screen flares white, the whole room lights up, then the bank records
S(st => ({ caption: 'Skrin menyala.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 2.5, flare: () => V3(0, 3.25, -10.3), flareGain: .9, streak: .6 }, setup() { const c = agm6({ fAt: 'seat' }), scene = c.scene, cam = K.camera(46); window.SC26 = scene; scene.screen.t0 = 73.75;
  const fl = new T.PointLight(0xdfe8ff, 0, 22, 1.2); fl.position.set(0, 3.2, -9.6); scene.add(fl);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const flash = win(T0, 73.45, 73.75, .08, .3); scene.screen.draw(T0 < 73.45 ? 'ceo' : 'transfers', T0); scene.screenMesh.material.color.setScalar(1.25 + 3 * flash); fl.intensity = 40 * flash + 8 * sm(T0, 73.7, .3);
    poseA(c, T0, { fAt: 'seat', audLook: V3(0, 3.2, -10.4), fLook: V3(0, 3.0, -10.4), tsLook: V3(-1.05, 1.4, -4.6) });
    cam6(cam, [lerp(.65, .5, ease(k)), 1.45, lerp(-.4, -1.1, ease(k))], V3(0, 2.7, -10.2), V3(0, 3.0, -10.2)); camAlive(cam, T0, .25); } };
} }));
// 27. "Empat puluh juta…" — the screen, close: five transfers, and the total
S(st => ({ caption: 'Empat puluh juta…', noSafe: true, cine: { fstop: 2.8, bloom: .8 }, setup() { const c = agm6({ fAt: 'seat' }), scene = c.scene, cam = K.camera(32); scene.screen.t0 = 73.75;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.screen.draw('transfers', T0); poseA(c, T0, { fAt: 'seat', fLook: V3(0, 3.0, -10.4) });
    const L = V3(lerp(-1.0, -1.15, ease(k)), lerp(2.25, 2.1, ease(k)), -10.38); cam6(cam, [lerp(-.95, -1.05, ease(k)), 3.35, lerp(-1.9, -2.6, ease(k))], L, L); camAlive(cam, T0, .1); } };
} }));
// 28. "…masuk syarikat Firdaus sendiri." — Firdaus turned to the screen behind him: the smile goes
S(st => ({ caption: 'masuk syarikat Firdaus sendiri.', noSafe: true, cine: { fstop: 1.1, bokehBoost: 2.5, flare: () => V3(-1.6, 2.2, -10.3), flareGain: .7, streak: .5 }, setup() { const c = agm6({ fAt: 'seat' }), scene = c.scene, cam = K.camera(38); scene.screen.t0 = 73.75;
  const rl = new T.PointLight(0xff5a4a, 3, 4, 1.6); rl.position.set(.9, 2.6, -9.6); scene.add(rl);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.screen.draw('transfers', T0); const turn = es(T0, 76.1, .7);
    poseA(c, T0, { fAt: 'seat', fLook: V3(-1.05, 1.4, -4.6).lerp(V3(.2, 2.6, -10.4), turn), tsLook: V3(-1.05, 1.4, -4.6) }); smirk(c.f, .55 * (1 - es(T0, 76.4, .6)), 1); P.brows(c.f, .5 * es(T0, 76.5, .5)); c.f.parts.mouth.scale.y *= 1 + .8 * es(T0, 76.8, .5);
    const F = hd5(c.f); cam6(cam, [lerp(1.25, 1.18, ease(k)), F.y - .05, lerp(-7.05, -7.3, ease(k))], F.clone().add(V3(-.05, -.1, 0)), F); camAlive(cam, T0, .25); } };
} }));
// 29. "Pintu terbuka." — the doors at the back of the hall swing in; the lobby light floods down the aisle; heads turn
S(st => ({ caption: 'Pintu terbuka.', noSafe: true, cine: { fstop: 3.2, maxBlur: 30, bokehBoost: 4, flare: () => SC29.lobbyLamps[6].position, flareGain: .45, streak: .7 }, setup() { const c = agm6({ fAt: 'seat', police: true, aina: true }), scene = c.scene, cam = K.camera(42); window.SC29 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.lobbyLife(T0); scene.screen.draw('transfers', T0); scene.openDoors(es(T0, 77.85, .9)); const tn = sm(T0, 78.1, .6);
    poseA(c, T0, { fAt: 'seat', audLook: tn > 0 ? V3(0, 1.6, 9.5) : undefined }); 
    c.pol.forEach((p, i) => { P.reset(p); at(p, POLX[i][0], POLX[i][1] + .2, PI); stand(p, T0); }); P.reset(c.a); at(c.a, 0, 11.1, PI); stand(c.a, T0);
    cam6(cam, [lerp(.45, .35, ease(k)), 1.45, lerp(-.6, .3, ease(k))], V3(0, 1.7, 9.5), V3(0, 1.6, 9.5)); camAlive(cam, T0, .3); } };
} }));
// 30. "Polis." — three police officers walk in, backlit by the lobby
S(st => ({ caption: 'Polis.', noSafe: true, cine: { fstop: 3.5, maxBlur: 30, bokehBoost: 4, flare: () => SC30.lobbyLamps[6].position, flareGain: .45, streak: .7 }, setup() { const c = agm6({ fAt: 'seat', police: true, aina: true, doors: 1 }), scene = c.scene, cam = K.camera(36); window.SC30 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.lobbyLife(T0); scene.screen.draw('transfers', T0); poseA(c, T0, { fAt: 'seat', audLook: V3(0, 1.6, 6) });
    c.pol.forEach((p, i) => { const [x, z] = POLX[i]; walkPath(p, T0, 78.2 + i * .06, [[x, z], [x * .9, z - 7.4]], 1.25, .36); P.brows(p, -.3); }); walkPath(c.a, T0, 78.3, [[0, 10.9], [0, 3.5]], 1.25, .32);
    cam6(cam, [lerp(-.15, -.1, ease(k)), 1.0, lerp(3.4, 3.1, ease(k))], V3(0, 1.75, 8.4), hd5(c.pol[1])); camAlive(cam, T0, .3); } };
} }));
// 31. "Dengan Aina." — Aina among them, a folder held to her chest, eyes straight ahead
S(st => ({ caption: 'Dengan Aina.', noSafe: true, cine: { fstop: 3.5, maxBlur: 30, bokehBoost: 4, flare: () => SC31.lobbyLamps[6].position, flareGain: .45, streak: .6 }, setup() { const c = agm6({ fAt: 'seat', police: true, aina: true, doors: 1 }), scene = c.scene, cam = K.camera(38); window.SC31 = scene;
  const fd = recordFolder(); fd.rotation.order = 'YXZ'; scene.add(fd);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.lobbyLife(T0); scene.screen.draw('transfers', T0); poseA(c, T0, { fAt: 'seat', audLook: hd5(c.a) });
    c.pol.forEach((p, i) => { const [x, z] = POLX[i]; walkPath(p, T0, 78.2 + i * .06, [[x, z], [x * .9, z - 9.4]], 1.25, .36); }); const w = walkPath(c.a, T0, 78.3, [[0, 10.9], [0, 1.5]], 1.25, .32);
    c.a.updateMatrixWorld(true); const cp = LW(c.a, 0, 1.18, .2); reach(c.a, 'armL', cp.clone().add(LW(c.a, -.09, 0, 0).sub(LW(c.a, 0, 0, 0)))); reach(c.a, 'armR', cp.clone().add(LW(c.a, .09, 0, 0).sub(LW(c.a, 0, 0, 0)))); fd.position.copy(cp).add(V3(0, .02, .03)); fd.rotation.set(PI / 2 - .2, 0, 0); P.brows(c.a, -.25);
    const A = hd5(c.a); cam6(cam, [A.x - .95, A.y - .15, A.z - 3.3], A.clone().add(V3(-.1, -.3, 0)), A); camAlive(cam, T0, .25); } };
} }));
// 32. "Rina letak rekod hospital atas meja." — on the stage: Rina sets the red folder down in front of Firdaus
S(st => ({ caption: 'Rina letak rekod hospital atas meja.', noSafe: true, cine: { fstop: 1.3, bokehBoost: 2, flare: () => SC32.truss[5], flareGain: .5 }, setup() { const c = agm6({ fAt: 'seat' }), scene = c.scene, cam = K.camera(38); window.SC32 = scene; scene.screen.t0 = 0;
  const fd = recordFolder(); fd.rotation.order = 'YXZ'; scene.add(fd); c.letter.position.x = 1.18;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.screen.draw('transfers', T0); poseA(c, T0, { fAt: 'seat', rinaFree: true, fLook: V3(.9, 1.4, -7.6).lerp(V3(.9, 2.4, -7.2), sm(T0, 82.9, .5)), tsLook: V3(.9, 2.3, -7.2) });
    const r = c.r; P.reset(r); at(r, .9, -7.28, PI, .6); stand(r, T0, { arms: true }); const put = es(T0, 81.6, 1.2), tgt = V3(.9, 1.40, -7.75);
    const hp = LW(r, 0, 1.12, .3).lerp(tgt.clone().add(V3(0, .03, 0)), put); reach(r, 'armL', hp.clone().add(V3(.22, .04, .1))); reach(r, 'armR', hp.clone().add(V3(-.22, .04, .1))); fd.position.copy(hp).add(V3(0, -.03, 0)); fd.rotation.set(0, PI, 0); lookAt(r, tgt, .8);
    cam6(cam, [lerp(2.35, 2.2, ease(k)), 2.75, lerp(-6.55, -6.75, ease(k))], tgt.clone().lerp(hd5(c.f), .3), tgt); camAlive(cam, T0, .2); } };
} }));
// shared for 33-35: Rina across the table from Firdaus, the folder between them
function faceOff(c, T0, fd) { poseA(c, T0, { fAt: 'seat', rinaFree: true, fLook: hd5(c.r), tsLook: hd5(c.r), dLook: hd5(c.r) }); const r = c.r; P.reset(r); at(r, .9, -7.28, PI, .6); stand(r, T0, { arms: true }); hands6(r, .3, 1.58, .095, T0); lookAt(r, hd5(c.f), .8); fd.position.set(.9, 1.388, -7.75); fd.rotation.set(0, PI, 0); }
// 33. "Firdaus pandang dia." — over Rina's shoulder: he looks up at her
S(st => ({ caption: 'Firdaus pandang dia.', noSafe: true, cine: { fstop: 1.2, bokehBoost: 2, flare: () => SC33.truss[4], flareGain: .5 }, setup() { const c = agm6({ fAt: 'seat' }), scene = c.scene, cam = K.camera(36); window.SC33 = scene; const fd = recordFolder(); scene.add(fd); c.letter.position.x = 1.18;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.screen.draw('transfers', T0); faceOff(c, T0, fd); P.brows(c.f, .35); const F = hd5(c.f), R = hd5(c.r);
    cam6(cam, [R.x + .8, R.y + .15, R.z + 1.25 + .1 * (1 - k)], F.clone().add(V3(0, -.1, 0)), F); camAlive(cam, T0, .2); } };
} }));
// 34. "Kau… mak aku?" — Firdaus, close
S(st => ({ caption: '"Kau… mak aku?"', noSafe: true, cine: { fstop: 1.1, bokehBoost: 2, flare: () => SC34.truss[4], flareGain: .4 }, setup() { const c = agm6({ fAt: 'seat' }), scene = c.scene, cam = K.camera(38); window.SC34 = scene; const fd = recordFolder(); scene.add(fd); c.letter.position.x = 1.18;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.screen.draw('transfers', T0); faceOff(c, T0, fd); P.brows(c.f, .55); speak(c.f, T0, 85.75, 87.15); c.f.parts.head.rotation.z += .05 * sm(T0, 86.2, .6);
    const F = hd5(c.f); cam6(cam, [F.x + .82, F.y + .02, F.z + lerp(1.5, 1.35, ease(k))], F.clone().add(V3(0, -.12, 0)), F); camAlive(cam, T0, .2); } };
} }));
// 35. "Mak tak nak kau jadi lebih teruk, nak." — Rina, close, crying without a sound
S(st => ({ caption: '"Mak tak nak kau jadi lebih teruk, nak."', noSafe: true, cine: { fstop: 1.1, bokehBoost: 2.5, flare: () => SC35.lobby, flareGain: .5 }, setup() { const c = agm6({ fAt: 'seat', doors: 1 }), scene = c.scene, cam = K.camera(38); window.SC35 = scene; const fd = recordFolder(); scene.add(fd); c.letter.position.x = 1.18; const tr = tear6(scene, c.r, 1);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.screen.draw('transfers', T0); faceOff(c, T0, fd); P.brows(c.r, -.55); speak(c.r, T0, 87.85, 89.4); tr(T0, 1);
    const R = hd5(c.r); cam6(cam, [lerp(.78, .75, ease(k)), R.y + .14, lerp(-9.0, -8.9, ease(k))], R.clone().add(V3(0, -.12, 0)), R); camAlive(cam, T0, .2); } };
} }));

// ---------- in front of the stage: the arrest ----------
const FDF = [1.0, -6.05], HZF = [-.15, -5.95], TSF = [-1.1, -6.25], AIF = [-.8, -5.3];
function arrest6(o = {}) { const c = agm6({ fAt: 'floor', police: true, aina: true, doors: 1 }); c.keyK = bmwKey(2.3); c.key = new T.Group(); c.key.rotation.order = 'YXZ'; c.keyK.position.set(0, -.1, 0); c.key.add(c.keyK); { const lp = K.mesh(new T.TorusGeometry(.022, .004, 8, 24), K.mat(0xc8ccd2, { metalness: .9, roughness: .25 }), 0, -.005, 0); c.key.add(lp); } c.scene.add(c.key); c.ring = ring6(); c.ring.scale.setScalar(2.2); c.scene.add(c.ring); return c; }
const POLX = [[-.92, 10.4], [.92, 10.4], [0, 11.95]];
function poseF(c, T0, o = {}) { const { h, f, ts, a, pol } = c;
  poseA(c, T0, { fAt: 'floor', audLook: hd5(f), hLook: hd5(f) }); c.letter.visible = false;
  P.reset(h); at(h, HZF[0], HZF[1], yawTo(h, ...FDF)); h.rotation.y = yawTo(h, FDF[0], FDF[1]); stand(h, T0, { arms: true }); restArms(h, T0, .09); lookAt(h, o.hLook || hd5(f), .8);
  P.reset(f); at(f, FDF[0], FDF[1], 0); f.rotation.y = yawTo(f, HZF[0], HZF[1]); stand(f, T0, { arms: true }); f.updateMatrixWorld(true); reach(f, 'armL', LW(f, -.08, .98, -.24)); reach(f, 'armR', LW(f, .08, .98, -.24)); lookAt(f, o.fLook || hd5(h), .8);
  const p0 = pol[0]; P.reset(p0); at(p0, FDF[0] + .45, FDF[1] - .55, 0); p0.rotation.y = yawTo(p0, FDF[0], FDF[1]); stand(p0, T0, { arms: true }); reach(p0, 'armL', LW(f, -.53, 1.08, -.03)); reach(p0, 'armR', LW(f, -.16, 1.3, -.3)); lookAt(p0, hd5(f), .5);
  const p1 = pol[1]; P.reset(p1); at(p1, FDF[0] + 1.05, FDF[1] + .15, 0); p1.rotation.y = yawTo(p1, FDF[0], FDF[1]); stand(p1, T0); lookAt(p1, hd5(f), .5);
  const p2 = pol[2]; P.reset(p2); at(p2, 2.3, -5.6, 0); p2.rotation.y = yawTo(p2, 0, -6); stand(p2, T0); lookAt(p2, hd5(h), .4);
  P.reset(ts); ts.parent !== c.scene && c.scene.attach(ts); at(ts, TSF[0], TSF[1], 0); ts.rotation.y = yawTo(ts, (FDF[0] + HZF[0]) / 2, -6.0); stand(ts, T0, { arms: true, sway: .4 }); ts.updateMatrixWorld(true); reach(ts, 'armL', LW(ts, -.08, .98, -.24)); reach(ts, 'armR', LW(ts, .08, .98, -.24)); lookAt(ts, o.tsLook || hd5(f), .6);
  P.reset(a); at(a, AIF[0], AIF[1], 0); a.rotation.y = yawTo(a, ...TSF); stand(a, T0, { arms: !!o.aArms }); lookAt(a, o.aLook || hd5(f), .6);
  P.reset(c.r); at(c.r, -1.6, -6.75 + .0, 0); c.r.rotation.y = yawTo(c.r, ...FDF); stand(c.r, T0, { arms: true }); hands6(c.r, .3, 1.0, .095, T0); lookAt(c.r, hd5(f), .6); P.brows(c.r, -.4);
}
// 36. "Aku hulur kunci BMW." — in front of the stage: I hold his BMW key out to him, between two police officers
S(st => ({ caption: 'Aku hulur kunci BMW.', noSafe: true, cine: { fstop: 1.4, bokehBoost: 2, flare: () => SC36.truss[6], flareGain: .5 }, setup() { const c = arrest6(), scene = c.scene, cam = K.camera(38); window.SC36 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.screen.draw('transfers', T0); poseF(c, T0, { fLook: c.key.position }); const h = c.h, u = es(T0, 89.85, .8);
    h.updateMatrixWorld(true); const kp = LW(h, .22, .95, .18).lerp(LW(h, .14, 1.2, .5), u); holdObj(h, 'armR', kp, c.key, V3(0, -.075, .0)); c.key.rotation.set(0, h.rotation.y + PI / 2, .1 * Math.sin(T0 * 3)); c.ring.visible = false;
    const M = c.key.position.clone(); cam6(cam, [lerp(.5, .4, ease(k)), 1.55, lerp(-2.6, -2.9, ease(k))], M.clone().add(V3(0, .35, 0)), M); camAlive(cam, T0, .2); } };
} }));
// 37. "Nak aku hantar, bang?" — me, over his shoulder: half a smile
S(st => ({ caption: '"Nak aku hantar, bang?"', noSafe: true, cine: { fstop: 1.2, bokehBoost: 2, flare: () => SC37.truss[3], flareGain: .5 }, setup() { const c = arrest6(), scene = c.scene, cam = K.camera(38); window.SC37 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.screen.draw('transfers', T0); poseF(c, T0); const h = c.h; h.updateMatrixWorld(true); holdObj(h, 'armR', LW(h, .14, 1.2, .5), c.key, V3(0, -.075, .0)); c.key.rotation.set(0, h.rotation.y + PI / 2, .1 * Math.sin(T0 * 3)); c.ring.visible = false;
    speak(h, T0, 92.15, 93.55); smirk(h, .55, 1); P.brows(h, .1); const H = hd5(h), F = hd5(c.f), d = H.clone().sub(F).setY(0).normalize();
    cam6(cam, [lerp(2.05, 1.95, ease(k)), 1.85, lerp(-5.3, -5.4, ease(k))], H.clone().add(V3(0, -.12, 0)), H); camAlive(cam, T0, .2); } };
} }));
// 38. "Aku kan driver grab." — Firdaus, close; the officer's hand closes on his arm and turns him away
S(st => ({ caption: '"Aku kan driver grab."', noSafe: true, cine: { fstop: 1.2, bokehBoost: 2, flare: () => SC38.truss[5], flareGain: .5 }, setup() { const c = arrest6(), scene = c.scene, cam = K.camera(38); window.SC38 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.screen.draw('transfers', T0); poseF(c, T0); const h = c.h; h.updateMatrixWorld(true); holdObj(h, 'armR', LW(h, .14, 1.2, .5), c.key, V3(0, -.075, 0)); c.key.rotation.set(0, h.rotation.y + PI / 2, 0); c.ring.visible = false;
    const f = c.f; P.brows(f, -.5); f.parts.head.rotation.x += .12 * es(T0, 94.6, .5); const H = hd5(h), F = hd5(f), d = F.clone().sub(H).setY(0).normalize();
    cam6(cam, [lerp(-.6, -.52, ease(k)), 1.9, lerp(-6.75, -6.68, ease(k))], F.clone().add(V3(0, -.12, 0)), F); camAlive(cam, T0, .2); } };
} }));
// 39. "Aina hulur cincin." — Aina opens her hand to my father: the ring Firdaus gave her
S(st => ({ caption: 'Aina hulur cincin.', noSafe: true, cine: { fstop: 1.6, bokehBoost: 2.5, flare: () => SC39.truss[4], flareGain: .5 }, setup() { const c = arrest6(), scene = c.scene, cam = K.camera(34); window.SC39 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.screen.draw('transfers', T0); poseF(c, T0, { aArms: true, aLook: hd5(c.ts), tsLook: hd5(c.a), hLook: hd5(c.a) }); c.key.visible = false;
    const a = c.a, u = es(T0, 95.35, .8); a.updateMatrixWorld(true); const hp = LW(a, .2, .92, .15).lerp(LW(a, .1, 1.18, .48), u); reach(a, 'armR', hp); reach(a, 'armL', LW(a, -.2, .92, .1)); a.ring.visible = false; c.ring.position.copy(handAt(a, 'armR', a.parts.armR.userData.bend)).add(V3(0, .09, 0)); c.ring.rotation.set(PI / 2 - .4, 0, 0);
    const R = c.ring.position.clone(); cam6(cam, [lerp(-2.75, -2.55, ease(k)), 1.45, lerp(-5.7, -5.8, ease(k))], R.clone().lerp(hd5(c.a), .3), R); camAlive(cam, T0, .15); } };
} }));
// 40. "Jual. Bayar balik syarikat." — Aina, close, steady
S(st => ({ caption: '"Jual. Bayar balik syarikat."', noSafe: true, cine: { fstop: 1.2, bokehBoost: 2.5, flare: () => SC40.lobby, flareGain: .6, streak: .4 }, setup() { const c = arrest6(), scene = c.scene, cam = K.camera(38); window.SC40 = scene;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.screen.draw('transfers', T0); poseF(c, T0, { aArms: true, aLook: hd5(c.ts), tsLook: hd5(c.a), hLook: hd5(c.a) }); c.key.visible = false;
    const a = c.a; a.updateMatrixWorld(true); reach(a, 'armR', LW(a, .1, 1.18, .48)); reach(a, 'armL', LW(a, -.2, .92, .1)); a.ring.visible = false; c.ring.position.copy(handAt(a, 'armR', a.parts.armR.userData.bend)).add(V3(0, .09, 0)); c.ring.rotation.set(PI / 2 - .4, 0, 0);
    speak(a, T0, 97.1, 98.95); P.brows(a, -.15); const A = hd5(a), d = hd5(c.ts).sub(A).setY(0).normalize(); cam6(cam, A.clone().addScaledVector(d, lerp(2.0, 1.8, ease(k))).add(V3(d.z * .9, -.05, -d.x * .9)), A.clone().add(V3(0, -.12, 0)), A); camAlive(cam, T0, .2); } };
} }));

// ---------- the empty hall, later ----------
// after the AGM: Tan Sri beside the chairman's chair (not behind it), his right hand on its backrest; Haziq across from him, both behind the board
const TSE = [1.0, -8.8], HZE = [-.85, -9.35];
function emptyStage(scene) { const s5 = scene.seats[SEAT_F]; s5.position.x += .6; s5.position.z -= .55; s5.rotation.y = -.5; }
function poseTS42(ts, h, big, T0, pat) { P.reset(ts); at(ts, TSE[0], TSE[1], 0, .6); ts.rotation.y = yawTo(ts, .1, -7.3); stand(ts, T0, { arms: true, sway: .3 }); ts.updateMatrixWorld(true); big.updateMatrixWorld(true);
  const bk = big.top.localToWorld(V3(.34, .95, -.26)).add(V3(0, .1 + .025 * Math.max(0, Math.sin((T0 - 103.3) * 9)) * pat * (T0 < 104.6 ? 1 : 0), 0)); reach(ts, 'armL', bk); reach(ts, 'armR', LW(ts, .1, .98, -.24)); }
// 41. "Kenapa ayah biar orang hina aku?" — the hall emptied, chairs left askew; on the stage, my father and me by the chairman's chair
S(st => ({ caption: '"Kenapa ayah biar orang hina aku?"', noSafe: true, cine: { fstop: 1.6, bokehBoost: 3, flare: () => SC41.truss[4], flareGain: .7, streak: .5 }, setup() { const c = agm6({ audience: false, fAt: 'floor' }), scene = c.scene, cam = K.camera(40); window.SC41 = scene;
  scene.children.filter(o => o.isPointLight).forEach(l => l.intensity *= .35); c.ds.forEach(d => d.visible = false); c.f.visible = c.r.visible = c.law.visible = false; c.letter.visible = false; scene.screen.draw('title', 0); scene.screenMesh.material.color.setScalar(.5);
  const r = rng(5); scene.rowSeats.forEach((s0, i) => { const ch = scene.children.find(o => o.isGroup && Math.abs(o.position.x - s0.x) < .01 && Math.abs(o.position.z - s0.z) < .01); if (ch) { ch.rotation.y = (r() - .5) * .5; ch.position.x += (r() - .5) * .1; } });
  const big = scene.seats[SEAT_TS]; const ts = c.ts; scene.attach(ts); emptyStage(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const h = c.h;
    poseTS42(ts, h, big, T0, 0); P.reset(h); at(h, HZE[0], HZE[1], 0, .6); h.rotation.y = yawTo(h, TSE[0], TSE[1]); stand(h, T0, { arms: true }); restArms(h, T0, .09); lookAt(h, hd5(ts), .8); speak(h, T0, 99.65, 101.15); P.brows(h, -.25); lookAt(ts, hd5(h), .6);
    cam6(cam, [lerp(-1.6, -1.3, ease(k)), lerp(1.6, 1.75, ease(k)), lerp(-1.8, -2.6, ease(k))], V3(0, 1.9, -8.4), hd5(h)); camAlive(cam, T0, .25); } };
} }));
// 42. "Sebab orang yang duduk kerusi ni… kena tahu rasa jadi kecil." — his hand on the chair; he turns it toward me
S(st => ({ caption: '"Sebab orang yang duduk kerusi ni…<br>kena tahu rasa jadi kecil."', noSafe: true, cine: { fstop: 1.2, bokehBoost: 3, flare: () => SC42.truss[3], flareGain: .6, streak: .4 }, setup() { const c = agm6({ audience: false, fAt: 'floor' }), scene = c.scene, cam = K.camera(36); window.SC42 = scene;
  scene.children.filter(o => o.isPointLight).forEach(l => l.intensity *= .35); c.ds.forEach(d => d.visible = false); c.f.visible = c.r.visible = c.law.visible = false; c.letter.visible = false; scene.screen.draw('title', 0); scene.screenMesh.material.color.setScalar(.5);
  const big = scene.seats[SEAT_TS]; const ts = c.ts; scene.attach(ts); emptyStage(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const h = c.h; const turn = es(T0, 103.3, .6);
    poseTS42(ts, h, big, T0, turn); P.reset(h); at(h, HZE[0], HZE[1], 0, .6); h.rotation.y = yawTo(h, TSE[0], TSE[1]); stand(h, T0, { arms: true }); restArms(h, T0, .09); lookAt(h, hd5(ts), .8); P.brows(h, -.1 + .2 * turn);
    lookAt(ts, V3(.1, 1.35, -8.75).lerp(V3(-.7, 1.65, -8.3), sm(T0, 104.9, .7)), .7); speak(ts, T0, 102.3, 106.25); const H = hd5(ts), Hz = hd5(h);
    cam6(cam, [lerp(1.0, .9, ease(k)), 1.8, lerp(-6.2, -6.42, ease(k))], H.clone().lerp(V3(.2, 1.45, -8.95), .3), H); camAlive(cam, T0, .2); } };
} }));
