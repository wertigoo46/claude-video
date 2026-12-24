// ================= Kononnya Driver Grab — Episod 3: the board meeting. Seven hands, a camera nobody remembered, and the chairman =================
const FIR = [1.0, -3.0], AIN = [1.55, -2.82], RIN = [-.95, -3.05];
const HZ = [-1.2, -1.3];                                   // where Haziq stands once he is up (his chair is pushed back)
const hook = (top, big, o, col = '#ffd24a') => `<div style="position:absolute;top:9%;left:0;right:0;opacity:${o}"><div style="font-size:.5em;letter-spacing:.22em;color:#f6f0e2">${top}</div><div style="font-size:1.25em;letter-spacing:.03em;color:${col};margin-top:.18em">${big}</div></div>`;
const head = p => LW(p, 0, 1.74, 0);
const SWIVEL = 4.08;  // 0 faces the table, PI the window (how he sits through the meeting), SWIVEL toward Rina                                       // the chairman turns his chair away (toward Rina and the window)

/** hands resting on the boss chair's armrests (armrests become IK obstacles so the forearm lies along them, never through) */
function armHands(h, scene) { scene.boss.updateMatrixWorld(true); const top = scene.boss.top;
  h.ikSolids = scene.ikSolids.concat(top.children.filter(m => m.userData.solid).map(m => new T.Box3().setFromObject(m)));
  reach(h, 'armL', top.localToWorld(V3(-.53, .94, .16))); reach(h, 'armR', top.localToWorld(V3(.53, .94, .16))); }
function sweat(p) { const d = K.mesh(new T.SphereGeometry(.014, 16, 12), new T.MeshStandardMaterial({ color: 0xcfe8ff, roughness: .02, metalness: .2, transparent: true, opacity: .85 }), .16, .36, .17); d.scale.set(.8, 1.3, .8); p.parts.head.add(d); d.visible = false;
  return (T0, a) => { const u = clamp((T0 - a) / 1.6); d.visible = T0 > a; d.position.set(.16 - .015 * u, .36 - .2 * u, .17 + .045 * u); }; }
/** an upright phone; the screen faces the phone's +z */
function phoneUp(tex) { const g = new T.Group(); g.rotation.order = 'YXZ'; g.add(box(.076, .152, .011, 0x111116, 0, 0, 0, { metalness: .5, roughness: .35 }));
  if (tex) { const s = new T.Mesh(new T.PlaneGeometry(.068, .136), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); s.position.z = .0058; g.add(s); } return g; }
/** camera framed by distance: it sits on the line from look toward dirPt, d0 -> d1 metres away over the shot */
function frameCam(cam, k, look, dirPt, d0, d1, lk1) { const L = V3(...look), D = V3(...dirPt).sub(L).normalize(), d = lerp(d0, d1, ease(k));
  const L2 = lk1 ? L.clone().lerp(V3(...lk1), ease(k)) : L; cam.position.copy(L2.clone().addScaledVector(D, d)); cam.lookAt(L2); }
// ---------- props ----------
/** Haziq's name plate on the table; stamp(k) slams a red DIGANTUNG across it */
function namePlate() {
  const g = new T.Group(); let sk = 0;
  const tex = canvasTex(640, 190, () => {}); const c = tex.image;
  const draw = () => { const x = c.getContext('2d'); const gr = x.createLinearGradient(0, 0, 0, 190); gr.addColorStop(0, '#1c2433'); gr.addColorStop(1, '#0e131c'); x.fillStyle = gr; x.fillRect(0, 0, 640, 190);
    x.strokeStyle = '#c8a24a'; x.lineWidth = 6; x.strokeRect(10, 10, 620, 170); x.fillStyle = '#f2f4fa'; x.font = '800 62px Inter, Arial'; x.textAlign = 'center'; x.fillText('HAZIQ HASHIM', 320, 92);
    x.fillStyle = '#c8a24a'; x.font = '600 30px Inter, Arial'; x.fillText('KETUA PEGAWAI EKSEKUTIF', 320, 146);
    if (sk > 0) { x.save(); x.translate(320, 98); x.rotate(-.12); x.scale(1 + 1.2 * (1 - sk), 1 + 1.2 * (1 - sk)); x.globalAlpha = Math.min(1, sk * 1.6);
      x.strokeStyle = '#e8302a'; x.lineWidth = 10; x.strokeRect(-250, -62, 500, 124); x.fillStyle = '#e8302a'; x.font = '900 92px Inter, Arial'; x.fillText('DIGANTUNG', 0, 34); x.restore(); }
    x.textAlign = 'left'; tex.needsUpdate = true; };
  draw();
  const body = box(.36, .1, .03, 0x14181f, 0, .05, 0, { roughness: .35, metalness: .3 }); body.rotation.x = -.32; g.add(body);
  const face = new T.Mesh(new T.PlaneGeometry(.34, .1), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.set(0, .052, .017); face.rotation.x = -.32; g.add(face);
  g.add(box(.36, .012, .09, 0x14181f, 0, .006, -.02));
  g.stamp = k => { if (Math.abs(k - sk) > .004) { sk = k; draw(); } };
  return g;
}
/** the folder: PERJANJIAN PINDAH MILIK SAHAM, his name on the cover, the buyer blacked out */
function sharesTex() { return canvasTex(720, 960, (g, w, h) => { g.fillStyle = '#f6f2e8'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1c2a44'; g.font = '800 36px Inter, Arial'; g.fillText('TERAJU HOLDINGS', 50, 86); g.fillStyle = '#c8a24a'; g.fillRect(50, 104, 620, 6);
  g.fillStyle = '#9a1e2e'; g.font = '900 50px Inter, Arial'; g.fillText('PERJANJIAN', 50, 200); g.fillText('PINDAH MILIK SAHAM', 50, 262);
  g.fillStyle = '#8a8a8a'; g.font = '600 28px Inter, Arial'; g.fillText('Pemilik saham', 50, 360); g.fillStyle = '#111'; g.font = '800 46px Inter, Arial'; g.fillText('HAZIQ HASHIM', 50, 414);
  g.fillStyle = '#8a8a8a'; g.font = '600 28px Inter, Arial'; g.fillText('Bilangan saham', 50, 480); g.fillStyle = '#111'; g.font = '800 40px Inter, Arial'; g.fillText('51%', 50, 528);
  g.fillStyle = '#8a8a8a'; g.font = '600 28px Inter, Arial'; g.fillText('Penerima', 50, 596); g.fillStyle = '#111'; g.fillRect(50, 612, 420, 52);
  g.fillStyle = '#c8c8c4'; for (let i = 0; i < 4; i++) g.fillRect(50, 712 + i * 32, 520 + (i % 2) * 60, 12);
  g.fillStyle = '#8a8a8a'; g.font = '500 24px Inter, Arial'; g.fillText('Diluluskan oleh Pengerusi', 50, 900); g.fillStyle = '#1a1a1a'; g.fillRect(380, 892, 260, 2); }); }
function sharesFolder() { const g = new T.Group(); g.add(box(.24, .012, .32, 0x1c2a44, 0, 0, 0, { roughness: .6 }));
  const pg = new T.Mesh(new T.PlaneGeometry(.22, .293), new T.MeshStandardMaterial({ map: sharesTex(), roughness: .85 })); pg.rotation.x = -PI / 2; pg.position.y = .0065; g.add(pg); return g; }
/** Haziq's phone: cast to the board-room screen; the play button turns to pause when he taps */
const castTex = () => screenTex((g, T0) => { g.fillStyle = '#0c0e14'; g.fillRect(0, 0, SCW, SCH); statusBar(g, '9:24');
  g.fillStyle = '#fff'; g.font = '800 38px Inter, Arial'; g.fillText('Strim ke skrin', 40, 160); g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '500 26px Inter, Arial'; g.fillText('BILIK LEMBAGA · TERAJU', 40, 200);
  rr(g, 40, 260, SCW - 80, 300, 26, '#2a3326'); g.fillStyle = 'rgba(230,236,220,.4)'; for (const [x, y, r] of [[150, 360, 46], [430, 380, 50]]) { g.beginPath(); g.ellipse(x, y, r, r * .55, 0, 0, 2 * PI); g.fill(); }
  g.fillStyle = '#f2f2f2'; g.font = '600 24px "DejaVu Sans Mono", monospace'; g.fillText('CAM 07 · DEWAN', 60, 300);
  g.fillStyle = '#fff'; g.font = '700 30px Inter, Arial'; g.fillText('CCTV_DEWAN_CAM07.mp4', 40, 620); g.fillStyle = 'rgba(255,255,255,.5)'; g.font = '500 24px Inter, Arial'; g.fillText('22 Dis 2026 · 23:52 · 1:12', 40, 660);
  const on = T0 > 67.62, pr = clamp((T0 - 67.62) / 6) * .3; const cx = SCW / 2, cy = 860; g.fillStyle = on ? '#2a3a6a' : '#3d6bff'; g.beginPath(); g.arc(cx, cy, 92 * (1 + .12 * win(T0, 67.5, 67.85, .05, .15)), 0, 2 * PI); g.fill();
  g.fillStyle = '#fff'; if (!on) { g.beginPath(); g.moveTo(cx - 28, cy - 42); g.lineTo(cx + 44, cy); g.lineTo(cx - 28, cy + 42); g.fill(); } else { g.fillRect(cx - 30, cy - 38, 20, 76); g.fillRect(cx + 10, cy - 38, 20, 76); }
  g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(40, 1040, SCW - 80, 6); g.fillStyle = '#fff'; g.fillRect(40, 1040, (SCW - 80) * pr, 6); });
/** a ceiling CCTV camera on a wall bracket; the red light blinks */
function cctvCam() { const g = new T.Group(), W = K.mat(0xe6e6e2, { roughness: .45 }), D = K.mat(0x14161a, { roughness: .2, metalness: .5 });
  g.add(K.mesh(new T.BoxGeometry(.06, .16, .16), W, 0, 0, 0)); const arm = K.mesh(new T.CylinderGeometry(.02, .02, .36, 16), W, .18, 0, 0); arm.rotation.z = PI / 2; g.add(arm);
  const hs = new T.Group(); hs.position.set(.38, -.02, 0); hs.rotation.z = -.42; g.add(hs);
  hs.add(K.mesh(new T.CapsuleGeometry(.075, .26, 8, 24).rotateZ(PI / 2), W, .1, 0, 0)); const sh = K.mesh(new T.BoxGeometry(.36, .012, .18), W, .12, .085, 0); hs.add(sh);
  const lens = K.mesh(new T.CylinderGeometry(.052, .052, .03, 32), D, .37, 0, 0); lens.rotation.z = PI / 2; hs.add(lens);
  const gl = K.mesh(new T.SphereGeometry(.036, 24, 16), new T.MeshStandardMaterial({ color: 0x0a0c12, roughness: .02, metalness: .3 }), .382, 0, 0); gl.scale.x = .5; hs.add(gl);
  const led = K.mesh(new T.SphereGeometry(.012, 12, 8), new T.MeshBasicMaterial({ color: 0xff2a1a }), .3, .05, .06); hs.add(led); g.led = led; return g; }

// ---------- the room and everyone in it ----------
/** builds the board room and the cast. o.stand: Haziq is up (his chair pushed back) */
function room(o = {}) {
  const scene = boardRoom3(), c = { scene };
  c.h = haziq();
  if (o.stand) { scene.add(c.h); scene.L[0].position.x = -1.62; scene.L[0].rotation.y += .25; } else seatIn(scene.L[0], c.h);
  c.ts = tansri(); seatBoss(scene, c.ts);
  c.ds = [scene.L[1], scene.L[2], scene.L[3], scene.R[0], scene.R[1], scene.R[2], scene.R[3]].map((ch, i) => seatIn(ch, director(i)));
  c.f = firdaus(); c.a = aina(); c.r = rina(); c.tb = tablet(); c.tb.rotation.order = 'YXZ'; scene.add(c.f, c.a, c.r, c.tb);
  at(c.f, ...FIR); c.f.ry0 = yawTo(c.f, -1.2, -1.1);
  at(c.a, ...AIN); c.a.ry0 = yawTo(c.a, -1.0, -.6);
  at(c.r, ...RIN); c.r.ry0 = yawTo(c.r, .2, -1.6);
  scene.boss.top.rotation.y = PI + (o.swivel ?? PI);
  return c;
}
/** one frame of everyone. o: { look: world point the directors watch, hLook, fLook, aLook, rLook, skip: [names] } */
function pose(c, T0, o = {}) {
  const sk = o.skip || [];
  if (!sk.includes('h')) { if (o.stand) { P.reset(c.h); at(c.h, ...HZ, PI / 2); life(c.h, T0, { look: .01 }); restArms(c.h, T0); blink(c.h, T0); } else atTable(c.h, T0, { look: .01 }); if (o.hLook) lookAt(c.h, o.hLook, o.hLw ?? .8); }
  if (!sk.includes('ts')) { bossSit(c.ts); life(c.ts, T0, { look: .01 }); armHands(c.ts, c.scene); blink(c.ts, T0, 4.5); if (o.tsLook) lookAt(c.ts, o.tsLook, .6); }
  c.ds.forEach((d, i) => { if (sk.includes('d' + i)) return; atTable(d, T0, { look: .025 }); if (o.look) lookAt(d, o.look, (o.lookW ?? .75) * smooth((T0 - (o.lookT ?? -9) - i * .09) / .35)); });
  for (const [p, key] of [[c.f, 'f'], [c.a, 'a']]) { if (sk.includes(key)) continue; P.reset(p); at(p, p.position.x, p.position.z, p.ry0); life(p, T0, { look: .02 }); restArms(p, T0); blink(p, T0); }
  if (o.fLook && !sk.includes('f')) lookAt(c.f, o.fLook, .7); if (o.aLook && !sk.includes('a')) lookAt(c.a, o.aLook, .7);
  if (!sk.includes('r')) { const r = c.r; P.reset(r); at(r, r.position.x, r.position.z, r.ry0); life(r, T0, { look: .01 }); restArms(r, T0);
    holdObj(r, 'armL', LW(r, -.1, 1.0, .27), c.tb, LW(r, 0, .07, .1).sub(LW(r, 0, 0, 0))); c.tb.rotation.set(-.35, r.rotation.y, 0); if (!sk.includes('rR')) reach(r, 'armR', LW(r, .08, .98, .29)); blink(r, T0, 3.9);
    if (o.rLook) lookAt(r, o.rLook, .7); }
}
/** Haziq's hands rest on the table but his body leans in a little when he speaks */
const HZHEAD = () => V3(-1.2, 1.48, -1.3), HZUP = () => V3(-1.2, 1.745, -1.3);

// 0. COLD OPEN — "Pukul sembilan pagi… aku digantung. Dari syarikat aku sendiri." — his name plate; a red stamp: DIGANTUNG
S(st => ({ caption: 'Pukul sembilan pagi…', setup() {
  const c = room(), scene = c.scene, cam = K.camera(38), np = namePlate(); scene.add(np); np.position.set(-.7, .895, -1.3); np.rotation.y = PI / 2; haziqFill(scene, -1.2, -1.3);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Pukul sembilan pagi…'], [1.75, 'Pukul sembilan pagi…<br>aku digantung.'], [3.05, 'Dari syarikat aku sendiri.']]);
    setT(hook('PUKUL 9 PAGI…', T0 > 2.5 ? 'AKU DIGANTUNG.' : '', 1 - smooth((t - 5.9) / .3), '#ff5a4a'), 1);
    np.stamp(ease((T0 - 2.52) / .16));
    pose(c, T0, { look: HZHEAD(), lookW: .5 }); P.brows(c.h, -.15); c.h.parts.head.rotation.x += .06;
    frameCam(cam, k, [-1.05, lerp(1.08, 1.36, ease((T0 - 3.0) / 2.8)), -1.3], [.4, 1.1, -1.05], 1.55, 1.3); camAlive(cam, T0, .5); } };
} }));
/** a soft fill on Haziq's face wherever he is */
function haziqFill(scene, x, z, y = 1.65) { const f = new T.PointLight(0xfff0e2, 3.2, 3.2, 1.5); f.position.set(x + .9, y + .2, z + .25); scene.add(f); const r = new T.PointLight(0xdfe8ff, 2.4, 2, 1.4); r.position.set(x - .35, y + .55, z - .45); scene.add(r); }
// 1. TITLE — "Kononnya Driver Grab. Episod tiga." — the whole board room, high from the far end
S(st => ({ caption: 'Kononnya Driver Grab.', setup() { const c = room(), scene = c.scene, cam = K.camera(50);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Kononnya Driver Grab.'], [10.7, 'Kononnya Driver Grab.<br>Episod 3.']]);
    const o = smooth((T0 - 6.9) / .5);
    setT(`<div style="position:absolute;top:24%;left:0;right:0;opacity:${o}"><div style="font-size:.62em;letter-spacing:.32em;color:#f6f0e2">KONONNYA</div><div style="font-size:1.55em;letter-spacing:.03em;color:#ffd24a;margin-top:.1em">DRIVER GRAB</div><div style="font-size:.5em;letter-spacing:.3em;color:#ff5a4a;margin-top:.5em;opacity:${smooth((T0 - 10.8) / .4)}">EPISOD 3</div></div>`, 1);
    pose(c, T0, { look: V3(0, 1.5, -3.1), lookW: .4 });
    K.dolly(cam, k, [1.7, 3.1, 3.4], [1.45, 2.85, 2.9], [-.2, .95, -1.6]); camAlive(cam, T0, .5); } };
} }));
// 2. "Rina tak kerja untuk Firdaus. Aku silap." — Pn. Rina beside the chairman's chair, tablet to her chest, watching me
S(st => ({ caption: 'Rina tak kerja untuk Firdaus.', setup() { const c = room(), scene = c.scene, cam = K.camera(40); const l = new T.PointLight(0xfff0e2, 3, 3, 1.5); l.position.set(-.3, 1.9, -2.2); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Rina tak kerja untuk Firdaus.'], [15.2, 'Rina tak kerja untuk Firdaus.<br>Aku silap.']]);
    pose(c, T0, { rLook: HZHEAD(), look: V3(0, 1.5, -3.1), lookW: .3 }); smirk(c.r, .1, 1);
    frameCam(cam, k, [-.95, 1.62, -3.05], [-.1, 1.65, -1.6], 1.75, 1.5); camAlive(cam, T0); } };
} }));
// 3. "Firdaus… pun cuma orang suruhan." — from behind the tall chair: Firdaus bends to it, listens, nods. We never see who sits there.
S(st => ({ caption: 'Firdaus…', setup() { const c = room(), scene = c.scene, cam = K.camera(48); const l = new T.PointLight(0xfff0e2, 3, 3.5, 1.5); l.position.set(1.3, 2.0, -3.9); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Firdaus…'], [18.9, 'Firdaus… pun cuma orang suruhan.']]);
    pose(c, T0, { look: V3(0, 1.5, -3.1), lookW: .3, rLook: V3(0, 1.5, -3.1) });
    const f = c.f, b = ease((T0 - 17.2) / .7) * (1 - ease((T0 - 20.4) / .6)); f.rotation.y = lerp(f.ry0, yawTo(f, 0, -3.15), b); lookAt(f, V3(0, 1.45, -3.1), .8 * b); f.parts.head.rotation.x += .1 * b + .12 * win(T0, 19.6, 20.2, .12, .15) * Math.max(0, Math.sin((T0 - 19.6) * 10));
    f.position.y -= .04 * b; reach(f, 'armR', LW(f, .12, .95, .3)); reach(f, 'armL', LW(f, -.12, .95, .3));
    K.dolly(cam, k, [1.75, 1.62, -1.45], [1.65, 1.6, -1.65], [.5, 1.4, -3.05]); camAlive(cam, T0); } };
} }));
// 4. "Bilik lembaga pengarah." — straight down over the table: eight chairs, eight people, one screen
S(st => ({ caption: 'Bilik lembaga pengarah.', setup() { const c = room(), scene = c.scene, cam = K.camera(66);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; pose(c, T0, { look: V3(0, 1.5, -3.1), lookW: .3 });
    const a = -.25 + .18 * k; cam.up.set(Math.sin(a), 0, -Math.cos(a)); camTo(cam, [0, 3.88, -.4 + .3 * k], [0, 0, -.4 + .3 * k]); } };
} }));
// 5. "Skrin menyala. 'Aku bunuh kau, Firdaus.'" — the far screen flashes on: the fake clip, the line, everyone turns to it
S(st => ({ caption: 'Skrin menyala.', setup() { const c = room(), scene = c.scene, cam = K.camera(42);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Skrin menyala.'], [25.85, '"Aku bunuh kau, Firdaus."']]);
    const on = T0 > 24.35; drawTV(scene, T0, on ? 'fake' : 'agenda', 25.95);
    pose(c, T0, { look: V3(0, 2.0, 3.78), lookW: .9, lookT: 24.35 });
    K.dolly(cam, k, [-.35, 1.72, -1.6], [-.2, 1.78, -.6], [0, 1.95, 3.74]); camAlive(cam, T0, .5); } };
} }));
/** draw the far screen: 'agenda' | 'fake' | 'cctv' | 'off' (with a white flash on the switch) */
function drawTV(scene, T0, mode, sub) { const g = scene.tv.image.getContext('2d');
  if (mode === 'fake') tvFake(g, T0, 25.9, sub); else if (mode === 'cctv') tvCCTV(g, T0, 68.8, sub); else if (mode === 'agenda') tvAgenda(g, T0); else { g.fillStyle = '#05060a'; g.fillRect(0, 0, TVW, TVH); }
  scene.tv.needsUpdate = true; scene.tvGlow.color.set(mode === 'fake' ? 0xffb27a : mode === 'cctv' ? 0xb8d8a8 : 0x9ab4ff); scene.tvGlow.intensity = mode === 'off' ? 0 : 1.6; }
// 6. "Semua mata pada aku." — down the table: one by one every director turns to me
S(st => ({ caption: 'Semua mata pada aku.', setup() { const c = room(), scene = c.scene, cam = K.camera(44); haziqFill(scene, -1.2, -1.3);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; drawTV(scene, T0, 'fake', 25.95);
    pose(c, T0, { look: HZHEAD(), lookW: .95, lookT: 29.4, fLook: HZHEAD(), aLook: HZHEAD() }); P.brows(c.h, -.1);
    frameCam(cam, k, [-1.15, 1.38, -1.3], [.4, 1.62, 2.2], 3.2, 2.85); camAlive(cam, T0); } };
} }));
// 7. "'Undi,' kata pengerusi." — behind the chairman's chair: his hand taps the table once; the directors sit up
S(st => ({ caption: '"Undi," kata pengerusi.', setup() { const c = room(), scene = c.scene, cam = K.camera(56);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; drawTV(scene, T0, 'fake', 25.95);
    pose(c, T0, { look: V3(0, 1.5, -3.1), lookW: .85 });
    const lift = win(T0, 31.9, 34.6, .35, .45); if (lift > 0) { c.scene.boss.updateMatrixWorld(true); c.ts.ikSolids = []; reach(c.ts, 'armR', c.scene.boss.top.localToWorld(V3(.53, .94, .16)).lerp(LW(c.ts, .66, 1.36, .02), lift)); }
    K.dolly(cam, k, [.3, 1.5, -.1], [.25, 1.48, -.5], [0, 1.3, -3.2]); camAlive(cam, T0); } };
} }));
/** the vote: the seven directors raise their right hands, one after another */
function vote(c, T0, a = 35.0, down = 99) { c.ds.forEach((d, i) => { const u = ease((T0 - a - [0, .35, .15, .5, .25, .6, .42][i]) / .4) * (1 - ease((T0 - down - i * .08) / .5)); if (u <= 0) return;
  const base = LW(d, .2, 1.0, .36), up = LW(d, .3, 2.25, .14); reach(d, 'armR', base.lerp(up, u)); lookAt(d, V3(0, 1.5, -3.1), -.2 * u); }); }
// 8. "Tujuh tangan naik." — from the far end: seven hands go up
S(st => ({ caption: 'Tujuh tangan naik.', setup() { const c = room(), scene = c.scene, cam = K.camera(50);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; drawTV(scene, T0, 'fake', 25.95);
    pose(c, T0, { look: V3(0, 1.5, -3.1), lookW: .5 }); vote(c, T0);
    K.dolly(cam, k, [.1, 1.92, 2.7], [.05, 1.88, 2.25], [0, 1.5, -1.2]); camAlive(cam, T0, .5); } };
} }));
// 9. "Tujuh orang… yang aku sendiri naikkan pangkat." — on me: I look along the raised hands
S(st => ({ caption: 'Tujuh orang…', setup() { const c = room(), scene = c.scene, cam = K.camera(40); haziqFill(scene, -1.2, -1.3);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Tujuh orang…'], [37.5, 'Tujuh orang… yang aku sendiri<br>naikkan pangkat.']]); drawTV(scene, T0, 'fake', 25.95);
    pose(c, T0, { look: V3(0, 1.5, -3.1), lookW: .5 }); vote(c, T0);
    const sweep = lerp(-.5, .55, smooth((T0 - 36.7) / 3.0)); lookAt(c.h, V3(1.25, 1.6, sweep * 2.4), .55); P.brows(c.h, .05 + .25 * smooth((T0 - 38.6) / .6)); smirk(c.h, .3 * smooth((T0 - 39.0) / .6), -1);
    frameCam(cam, k, [-1.2, 1.42, -1.3], [.2, 1.55, -.9], 1.6, 1.38); camAlive(cam, T0, .7); } };
} }));
// 10. "Firdaus ketawa. 'Hahaha… Sedap tak, driver?'" — Firdaus, by the chair, laughs and leans on the table
S(st => ({ caption: 'Firdaus ketawa.', setup() { const c = room(), scene = c.scene, cam = K.camera(38); const l = new T.PointLight(0xfff0e2, 3.5, 3.2, 1.5); l.position.set(.2, 1.9, -1.9); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Firdaus ketawa.'], [42.8, '"Sedap tak, driver?"']]); drawTV(scene, T0, 'fake', 25.95);
    pose(c, T0, { look: V3(.9, 1.6, -2.9), lookW: .4, aLook: head(c.f) }); vote(c, T0, 35.0, 41.0);
    const f = c.f, lg = smooth((T0 - 41.3) / .3) * (1 - smooth((T0 - 42.75) / .2)); if (lg > 0) { laugh(f, T0, .2, .85 * lg); f.parts.eyes.forEach(e => e.scale.y = 1 - .5 * lg); } lookAt(f, HZHEAD(), .7 * (1 - lg * .6)); speak(f, T0, 42.8, 44.4); smirk(f, .55 * smooth((T0 - 42.6) / .3), -1); P.brows(f, .3);
    smirk(c.a, .4, 1);
    frameCam(cam, k, [1.0, 1.62, -3.0], [-.2, 1.66, -1.7], 1.75, 1.5); camAlive(cam, T0); } };
} }));
// 11a. "'Ketawalah, Fir. Puas-puas.'" — me, calm, hands still on the table
S(st => ({ caption: '"Ketawalah, Fir. Puas-puas."', setup() { const c = room(), scene = c.scene, cam = K.camera(38); haziqFill(scene, -1.2, -1.3);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; drawTV(scene, T0, 'fake', 25.95);
    pose(c, T0, { look: HZHEAD(), lookW: .7, hLook: head(c.f), hLw: .75 }); speak(c.h, T0, 45.55, 47.7); smirk(c.h, .2, -1); P.brows(c.h, -.05);
    frameCam(cam, k, [-1.2, 1.42, -1.3], [.1, 1.55, -1.95], 1.6, 1.45); camAlive(cam, T0, .7); } };
} }));
// 11b. "'Lepas ni… kau dah tak ada sebab nak ketawa.'" — closer, a little lean in
S(st => ({ caption: '"Lepas ni… kau dah tak ada<br>sebab nak ketawa."', setup() { const c = room(), scene = c.scene, cam = K.camera(36); haziqFill(scene, -1.2, -1.3);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; drawTV(scene, T0, 'fake', 25.95);
    pose(c, T0, { look: HZHEAD(), lookW: .7, hLook: head(c.f), hLw: .8 }); c.h.parts.head.rotation.x += -.04; speak(c.h, T0, 48.85, 51.9); P.brows(c.h, -.2);
    frameCam(cam, k, [-1.2, 1.44, -1.3], [-.1, 1.5, -1.75], 1.55, 1.4); camAlive(cam, T0, .7); } };
} }));
/** Haziq rising: from the chair (sitting) to standing at HZ, the chair rolls back. u 0..1 */
function standUp(c, T0, u) { const h = c.h, e = ease(u), ch = c.scene.L[0];
  ch.position.x = -1.25 - .37 * ease(clamp((u - .1) / .6)); ch.rotation.y = PI / 2 + .25 * ease(clamp((u - .2) / .6));
  P.reset(h); at(h, lerp(-1.25 + .05, HZ[0], e), HZ[1], PI / 2); h.position.y = lerp(-.265, 0, e); h.baseY = h.position.y;
  h.parts.legL.rotation.x = h.parts.legR.rotation.x = lerp(-1.45, 0, e); h.parts.torso && (h.rotation.x = 0);
  life(h, T0, { look: .01 }); blink(h, T0);
  const push = 1 - smooth((u - .55) / .3); if (push > 0) { reach(h, 'armL', V3(-.8, .983, -1.47).lerp(LW(h, -.2, .9, .2), 1 - push)); reach(h, 'armR', V3(-.8, .983, -1.13).lerp(LW(h, .2, .9, .2), 1 - push)); } else restArms(h, T0); }
// 12. "Aku bangun. 'Boleh aku tunjuk satu video juga?'" — I stand up; the chair rolls back
S(st => ({ caption: 'Aku bangun.', setup() { const c = room({ stand: true }), scene = c.scene, cam = K.camera(42); haziqFill(scene, -1.2, -1.3, 1.85);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Aku bangun.'], [54.0, '"Boleh aku tunjuk<br>satu video juga?"']]); drawTV(scene, T0, 'fake', 25.95);
    pose(c, T0, { skip: ['h'], look: HZUP(), lookW: .8, lookT: 52.6, fLook: HZUP() }); standUp(c, T0, clamp((T0 - 52.55) / 1.1));
    if (T0 > 53.8) { gesture(c.h, 'armR', T0, [.2, 1.02, .3], 1, 54.1, 56.5); lookAt(c.h, V3(0, 1.5, -3.1), .5); } speak(c.h, T0, 54.1, 56.5);
    frameCam(cam, k, [-1.2, lerp(1.3, 1.6, ease((T0 - 52.6) / 1.2)), -1.3], [.4, 1.35, -.6], 2.1, 1.95); camAlive(cam, T0, .6); } };
} }));
// 13a. "'Korang lupa satu benda.'" — low, from across the table: standing over them
S(st => ({ caption: '"Korang lupa satu benda."', setup() { const c = room({ stand: true }), scene = c.scene, cam = K.camera(40); haziqFill(scene, -1.2, -1.3, 1.85);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; drawTV(scene, T0, 'fake', 25.95);
    pose(c, T0, { stand: true, look: HZUP(), lookW: .8, fLook: HZUP(), aLook: HZUP() }); gesture(c.h, 'armR', T0, [.22, 1.0, .3], 1.2, 57.1, 59.0); speak(c.h, T0, 57.1, 59.0); lookAt(c.h, V3(1.25, 1.5, 0), .5);
    frameCam(cam, k, [-1.2, 1.55, -1.3], [.4, 1.1, -.45], 2.0, 1.85); camAlive(cam, T0, .6); } };
} }));
// 13b. "'Hotel tempat reunion tu… aku yang punya.'" — Firdaus and Aina; his smile slips
S(st => ({ caption: '"Hotel tempat reunion tu…<br>aku yang punya."', setup() { const c = room({ stand: true }), scene = c.scene, cam = K.camera(40); const l = new T.PointLight(0xfff0e2, 3, 3.2, 1.5); l.position.set(.4, 1.9, -1.9); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; drawTV(scene, T0, 'fake', 25.95);
    pose(c, T0, { stand: true, look: HZUP(), lookW: .8, fLook: HZUP(), aLook: HZUP() });
    const drop = smooth((T0 - 61.0) / .6); smirk(c.f, .55 * (1 - drop), -1); P.brows(c.f, .3 - .65 * drop); c.f.parts.eyes.forEach(e => e.scale.set(1 + .1 * drop, 1 + .15 * drop, 1));
    smirk(c.a, .35 * (1 - drop), 1); P.brows(c.a, -.3 * drop); lookAt(c.a, head(c.f), .4 * drop);
    frameCam(cam, k, [1.27, 1.62, -2.92], [.1, 1.68, -1.75], 2.0, 1.8); camAlive(cam, T0); } };
} }));
// 14. "'Dan setiap sudut dewan tu… ada kamera.'" — the hotel ballroom at night: a CCTV camera high on the wall, its red light
S(st => ({ caption: '"Dan setiap sudut dewan tu…<br>ada kamera."', setup() {
  const scene = dewan(), cam = K.camera(42), cc = cctvCam(); scene.add(cc); cc.position.set(-8.82, 4.2, 3.2); cc.rotation.y = -.55; const l = new T.PointLight(0xffe0c0, 3, 4, 1.5); l.position.set(-7.6, 4.0, 2.4); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; cc.led.material.color.set(Math.floor(T0 * 1.6) % 2 ? 0xff2a1a : 0x401008);
    K.dolly(cam, k, [-6.9, 3.5, 1.6], [-7.6, 3.95, 2.35], [-8.4, 4.12, 3.45]); } };
} }));
// 15. "Aku tekan play." — my phone: CCTV_DEWAN_CAM07, my thumb on play
S(st => ({ caption: 'Aku tekan play.', setup() { const c = room({ stand: true }), scene = c.scene, cam = K.camera(40), tex = castTex(), ph = phoneUp(tex); scene.add(ph); const th = K.mesh(new T.CapsuleGeometry(.011, .05, 8, 16), K.mat(0xc98e64, { roughness: .6 }), 0, 0, 0); ph.add(th); haziqFill(scene, -1.2, -1.3, 1.6);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); drawTV(scene, T0, T0 > 67.62 ? 'cctv' : 'fake', 70.0);
    pose(c, T0, { stand: true, look: HZUP(), lookW: .6 });
    const h = c.h, hp = holdObj(h, 'armL', LW(h, -.05, 1.2, .4), ph); ph.rotation.set(-.75, h.rotation.y + PI, 0); ph.updateMatrixWorld(true);
    const nrm = ph.localToWorld(V3(0, 0, 1)).sub(ph.position).normalize(); ph.position.copy(hp).addScaledVector(nrm, .1); ph.updateMatrixWorld(true);
    const btn = ph.localToWorld(V3(0, -.03, 0)), rest = ph.localToWorld(V3(.1, -.13, .06)), tap = win(T0, 67.25, 67.95, .3, .25);
    lookAt(h, btn, .8); th.position.set(lerp(.05, .006, tap), lerp(-.075, -.045, tap), .009 + .006 * (1 - tap)); th.rotation.z = lerp(.75, .55, tap);
    h.parts.head.visible = false; cam.position.copy(ph.position.clone().addScaledVector(nrm, .27)); cam.up.copy(ph.localToWorld(V3(0, 1, 0)).sub(ph.position)); cam.lookAt(ph.position); camAlive(cam, T0, .4); } };
} }));
// 16. "Suara aku. Tenang. Tak ada ugutan langsung." — the screen: the hotel CCTV, me leaning to his ear, the real line
S(st => ({ caption: 'Suara aku. Tenang.', setup() { const c = room({ stand: true }), scene = c.scene, cam = K.camera(44);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Suara aku. Tenang.'], [71.1, 'Tak ada ugutan langsung.']]); drawTV(scene, T0, 'cctv', 69.9);
    pose(c, T0, { stand: true, look: V3(0, 2.0, 3.78), lookW: .9 });
    K.dolly(cam, k, [.4, 1.72, -.6], [.15, 1.85, .7], [0, 1.98, 3.74]); camAlive(cam, T0, .4); } };
} }));
// 17. "Muka Firdaus… pucat." — the colour goes out of him; a bead of sweat
S(st => ({ caption: 'Muka Firdaus…', setup() { const c = room({ stand: true }), scene = c.scene, cam = K.camera(36), pale = paleRig(c.f, 0xe6c2a0, 0xd8d8d0), sw = sweat(c.f); const l = new T.PointLight(0xe8f0ff, 3, 3, 1.5); l.position.set(.3, 1.95, -2.0); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Muka Firdaus…'], [74.7, 'Muka Firdaus… pucat.']]); drawTV(scene, T0, 'cctv', 69.9);
    pose(c, T0, { stand: true, look: V3(0, 2.0, 3.78), lookW: .6, fLook: V3(0, 2.0, 3.78) });
    const p = smooth((T0 - 73.6) / 1.6); pale(p); sw(T0, 74.6); P.brows(c.f, -.6 * p); c.f.parts.eyes.forEach(e => e.scale.set(1.1, 1.2, 1)); c.f.parts.mouth.scale.set(.8, 1 + 1.2 * p, 1);
    frameCam(cam, k, [1.0, 1.66, -3.0], [-.1, 1.68, -1.9], 1.45, 1.3); camAlive(cam, T0, .6); } };
} }));
// 18. "Aku pandang Aina. 'Cincin tu cantik, Aina.'" — Aina; the ring on her hand on his arm catches the light
S(st => ({ caption: 'Aku pandang Aina.', setup() { const c = room({ stand: true }), scene = c.scene, cam = K.camera(38), sp = sparkle(scene); const l = new T.PointLight(0xfff0e2, 3, 3, 1.5); l.position.set(.8, 1.9, -1.9); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Aku pandang Aina.'], [78.7, '"Cincin tu cantik, Aina."']]); drawTV(scene, T0, 'cctv', 69.9);
    pose(c, T0, { stand: true, look: HZUP(), lookW: .6, fLook: HZUP() }); ainaHold(c, T0, 1);
    const me = HZUP(); lookAt(c.a, me, .7 * smooth((T0 - 77.0) / .4)); P.brows(c.a, -.2); smirk(c.a, .2 * (1 - smooth((T0 - 79.3) / .4)), 1);
    c.a.ring.updateMatrixWorld(true); sp(c.a.ring.localToWorld(V3(0, .025, 0)), smooth((T0 - 79.2) / .3) * (1 - smooth((T0 - 80.3) / .2)), T0);
    frameCam(cam, k, [1.5, 1.5, -2.82], [.3, 1.55, -1.8], 1.75, 1.55); camAlive(cam, T0); } };
} }));
/** Aina's hand on Firdaus's forearm; let = 1 holds on, 0 has let go (hand back at her side) */
function ainaHold(c, T0, hold) { const a = c.a, f = c.f; f.updateMatrixWorld(true);
  const on = LW(f, .2, 1.02, .08), off = LW(a, -.16, .86, .12); reach(a, 'armL', off.lerp(on, ease(hold))); reach(f, 'armR', LW(f, .26, .98, .1)); }
// 19. "'Aku yang bayar.'" — me: the smallest smile
S(st => ({ caption: '"Aku yang bayar."', setup() { const c = room({ stand: true }), scene = c.scene, cam = K.camera(36); haziqFill(scene, -1.2, -1.3, 1.85);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; drawTV(scene, T0, 'cctv', 69.9);
    pose(c, T0, { stand: true, look: HZUP(), lookW: .6, hLook: head(c.a), hLw: .75 }); ainaHold(c, T0, 1); speak(c.h, T0, 80.6, 82.0); smirk(c.h, .35 * smooth((T0 - 81.6) / .4), -1);
    frameCam(cam, k, [-1.2, 1.7, -1.3], [.1, 1.72, -2.05], 1.6, 1.45); camAlive(cam, T0, .6); } };
} }));
// 20. "Dia tarik tangan dari Firdaus… perlahan-lahan." — her hand slides off his arm; he feels it go
S(st => ({ caption: 'Dia tarik tangan dari Firdaus…', setup() { const c = room({ stand: true }), scene = c.scene, cam = K.camera(40); const l = new T.PointLight(0xfff0e2, 3, 3, 1.5); l.position.set(.6, 1.8, -2.0); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dia tarik tangan dari Firdaus…'], [84.9, 'Dia tarik tangan dari Firdaus…<br>perlahan-lahan.']]); drawTV(scene, T0, 'cctv', 69.9);
    pose(c, T0, { stand: true, look: HZUP(), lookW: .5 }); const let_ = smooth((T0 - 83.5) / 2.6); ainaHold(c, T0, 1 - let_);
    lookAt(c.a, head(c.f), -.25 * let_); P.brows(c.a, -.3); lookAt(c.f, head(c.a), .6 * smooth((T0 - 85.6) / .5)); P.brows(c.f, -.4);
    frameCam(cam, k, [1.25, 1.38, -2.88], [.1, 1.45, -1.95], 1.95, 1.75); camAlive(cam, T0, .5); } };
} }));
// 21. "'Sekarang,' aku tanya, 'siapa driver?'" — low on me, standing over the table; slow push
S(st => ({ caption: '"Sekarang," aku tanya,', setup() { const c = room({ stand: true }), scene = c.scene, cam = K.camera(40); haziqFill(scene, -1.2, -1.3, 1.85);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Sekarang," aku tanya,'], [89.8, '"Sekarang," aku tanya,<br>"siapa driver?"']]); drawTV(scene, T0, 'cctv', 69.9);
    pose(c, T0, { stand: true, look: HZUP(), lookW: .8, hLook: head(c.f), hLw: .6, fLook: HZUP() }); ainaHold(c, T0, 0); speak(c.h, T0, 87.35, 88.2); speak(c.h, T0, 89.85, 91.2); smirk(c.h, .25, -1); P.brows(c.h, -.1);
    frameCam(cam, k, [-1.2, 1.62, -1.3], [.2, 1.2, -.55], 2.0, 1.65); camAlive(cam, T0, .6); } };
} }));
// 22. "Tapi pengerusi tak tengok skrin…" — behind the tall chair: it turns away from the screen, toward Rina
S(st => ({ caption: 'Tapi pengerusi tak tengok skrin…', setup() { const c = room({ stand: true }), scene = c.scene, cam = K.camera(58);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; drawTV(scene, T0, 'cctv', 69.9); scene.boss.top.rotation.y = PI + lerp(PI, SWIVEL, ease((T0 - 92.4) / 1.8));
    pose(c, T0, { stand: true, look: HZUP(), lookW: .5, rLook: V3(0, 1.45, -3.2) }); ainaHold(c, T0, 0);
    K.dolly(cam, k, [.35, 1.9, -.2], [.28, 1.86, -.6], [-.4, 1.3, -3.2]); camAlive(cam, T0, .5); } };
} }));
// 23. "Dia tengok Rina. Dan angguk." — Rina, over the back of the turned chair: she nods back
S(st => ({ caption: 'Dia tengok Rina.', setup() { const c = room({ stand: true, swivel: SWIVEL }), scene = c.scene, cam = K.camera(40); const l = new T.PointLight(0xfff0e2, 3, 3, 1.5); l.position.set(-.2, 1.9, -2.4); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dia tengok Rina.'], [95.6, 'Dia tengok Rina. Dan angguk.']]); drawTV(scene, T0, 'cctv', 69.9);
    pose(c, T0, { stand: true, look: V3(0, 1.5, -3.2), lookW: .5, rLook: V3(-.25, 1.42, -3.35) }); ainaHold(c, T0, 0);
    const nod = win(T0, 96.9, 97.6, .15, .25); c.r.parts.head.rotation.x += .16 * nod; smirk(c.r, .25 * smooth((T0 - 97.2) / .4), 1);
    frameCam(cam, k, [-.95, 1.62, -3.05], [.5, 1.62, -2.0], 1.75, 1.55); camAlive(cam, T0); } };
} }));
// 24. "'Keputusan… tetap.'" — the chair stays turned away; the directors lower their eyes
S(st => ({ caption: '"Keputusan…"', setup() { const c = room({ stand: true, swivel: SWIVEL }), scene = c.scene, cam = K.camera(46);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Keputusan…"'], [99.3, '"Keputusan… tetap."']]); drawTV(scene, T0, 'cctv', 69.9);
    pose(c, T0, { stand: true, look: V3(0, 1.3, -3.0), lookW: .6, fLook: HZUP(), rLook: V3(-.25, 1.42, -3.35) }); ainaHold(c, T0, 0); smirk(c.f, .6 * smooth((T0 - 99.6) / .4), -1);
    P.brows(c.h, -.3 * smooth((T0 - 99.5) / .4));
    K.dolly(cam, k, [-.15, 2.0, .9], [-.1, 1.95, .55], [-.1, 1.3, -3.0]); camAlive(cam, T0, .5); } };
} }));
// 25. "Rina hulur satu fail. 'Semua dah siap, Tan Sri.'" — she gives the folder over the arm of the chair; a hand takes it
S(st => ({ caption: 'Rina hulur satu fail.', setup() { const c = room({ stand: true, swivel: SWIVEL }), scene = c.scene, cam = K.camera(40), fd = sharesFolder(); scene.add(fd); const l = new T.PointLight(0xfff0e2, 3, 3, 1.5); l.position.set(-.2, 1.9, -2.4); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Rina hulur satu fail.'], [103.0, '"Semua dah siap, Tan Sri."']]); drawTV(scene, T0, 'cctv', 69.9);
    pose(c, T0, { stand: true, look: V3(0, 1.4, -3.1), lookW: .5, skip: ['rR'], rLook: V3(-.25, 1.42, -3.35) }); ainaHold(c, T0, 0); speak(c.r, T0, 103.1, 104.7);
    const r = c.r, give = ease((T0 - 101.1) / 1.1), take = T0 > 102.35; c.ts.parts && 0;
    const A = LW(r, .14, 1.02, .3), M = V3(-.55, 1.12, -3.38); const fp = take ? M.clone().lerp(LW(c.ts, .1, 1.02, .38), ease((T0 - 102.35) / .9)) : A.clone().lerp(M, give);
    if (!take) holdObj(r, 'armR', fp, fd); else { reach(r, 'armR', LW(r, .08, .98, .29).lerp(M, 1 - ease((T0 - 102.35) / .7))); holdObj(c.ts, 'armR', fp, fd); }
    if (T0 > 101.9 && !take) reach(c.ts, 'armR', fp.clone().lerp(LW(c.ts, .25, .95, .2), 1 - ease((T0 - 101.9) / .45)));
    fd.rotation.set(-.4, r.rotation.y, 0);
    K.dolly(cam, k, [-.1, 1.75, -.85], [-.18, 1.7, -1.15], [-.6, 1.15, -3.25]); camAlive(cam, T0); } };
} }));
// 26. "Atas fail tu… nama aku." — the cover, in his hands: PINDAH MILIK SAHAM — HAZIQ HASHIM — the buyer blacked out
S(st => ({ caption: 'Atas fail tu…', setup() { const c = room({ stand: true, swivel: SWIVEL }), scene = c.scene, cam = K.camera(34), fd = sharesFolder(); scene.add(fd); const l = new T.PointLight(0xfff2e0, 3.5, 2.2, 1.5); l.position.set(-.55, 1.75, -3.7); scene.add(l);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Atas fail tu…'], [106.7, 'Atas fail tu… nama aku.']]); drawTV(scene, T0, 'cctv', 69.9);
    pose(c, T0, { stand: true, look: V3(0, 1.4, -3.1), lookW: .5 });
    const ts = c.ts; readFolder(fd, ts, 1.0, .42); lookAt(ts, fd.position, .7);
    const up = fd.localToWorld(V3(0, 0, -1)).sub(fd.localToWorld(V3(0, 0, 0))).normalize(); cam.up.copy(up); const n = fd.localToWorld(V3(0, 1, 0)).sub(fd.localToWorld(V3(0, 0, 0))).normalize(), cp = fd.localToWorld(V3(0, 0, lerp(-.02, -.05, k)));
    camTo(cam, cp.clone().addScaledVector(n, lerp(1.02, .88, ease(k))).toArray(), cp.toArray()); } };
} }));
// 27. "'Pindah milik saham.'" — me: it lands
S(st => ({ caption: '"Pindah milik saham."', setup() { const c = room({ stand: true, swivel: SWIVEL }), scene = c.scene, cam = K.camera(36); haziqFill(scene, -1.2, -1.3, 1.85);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; drawTV(scene, T0, 'cctv', 69.9);
    pose(c, T0, { stand: true, look: V3(0, 1.4, -3.1), lookW: .5, hLook: V3(-.3, 1.2, -3.35), hLw: .7 }); const s = smooth((T0 - 108.6) / .4);
    c.h.parts.eyes.forEach(e => e.scale.set(1 + .12 * s, 1 + .2 * s, 1)); P.brows(c.h, -.45 * s); c.h.parts.mouth.scale.set(.85, 1 + .8 * s, 1);
    frameCam(cam, k, [-1.2, 1.7, -1.3], [.1, 1.72, -2.0], 1.45, 1.3); camAlive(cam, T0, .8); } };
} }));
// 28. "'Ayah?'" — behind me: the tall chair slowly turns back round
S(st => ({ caption: '"Ayah?"', setup() { const c = room({ stand: true, swivel: SWIVEL }), scene = c.scene, cam = K.camera(42), fd = sharesFolder(); scene.add(fd);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; drawTV(scene, T0, 'cctv', 69.9); scene.boss.top.rotation.y = PI + lerp(SWIVEL, 2 * PI, ease((T0 - 111.05) / 1.5));
    pose(c, T0, { stand: true, look: V3(0, 1.4, -3.1), lookW: .6, hLook: V3(0, 1.45, -3.15), hLw: .8 }); speak(c.h, T0, 110.9, 111.7);
    const ts = c.ts; readFolder(fd, ts); lookAt(ts, fd.position, .7);
    frameCam(cam, k, [-.3, 1.45, -3.0], [-2.3, 1.85, -.6], 3.4, 3.15); camAlive(cam, T0, .5); } };
} }));
// 29. "Dia tak pandang aku pun." — Tan Sri. My father. Reading the file; he doesn't look up
S(st => ({ caption: 'Dia tak pandang aku pun.', setup() { const c = room({ stand: true, swivel: 0 }), scene = c.scene, cam = K.camera(36), fd = sharesFolder(); scene.add(fd); tsLights(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; drawTV(scene, T0, 'cctv', 69.9);
    pose(c, T0, { stand: true, look: V3(0, 1.4, -3.1), lookW: .5 }); const ts = c.ts; readFolder(fd, ts); lookAt(ts, fd.position, .75);
    P.brows(ts, -.15); blink(ts, T0, 3.2);
    frameCam(cam, k, [0, 1.4, -3.15], [.05, 1.5, -1.6], 1.8, 1.6); camAlive(cam, T0, .6); } };
} }));
/** the folder in Tan Sri's hands, page up, its top away from him, tilted toward his eyes */
function readFolder(fd, ts, y = 1.0, z = .4) { holdObj(ts, 'armR', LW(ts, .13, y - .04, z - .12), fd); fd.position.copy(LW(ts, 0, y, z)); reach(ts, 'armL', LW(ts, -.13, y - .04, z - .12));
  const q = ts.getWorldQuaternion(new T.Quaternion()), fw = V3(0, 0, 1).applyQuaternion(q); fd.rotation.set(0, Math.atan2(fw.x, fw.z) + PI, 0); fd.rotateX(.55); fd.updateMatrixWorld(true); }
function tsLights(scene) { const f = new T.PointLight(0xfff0e0, 4, 3.2, 1.5); f.position.set(.35, 1.9, -2.3); const r = new T.PointLight(0xdfe8ff, 3, 2.2, 1.4); r.position.set(-.4, 2.25, -3.7); scene.add(f, r); }
// 30a. "'Kau terlalu lembut, Haziq.'" — he speaks to the paper, not to me
S(st => ({ caption: '"Kau terlalu lembut, Haziq."', setup() { const c = room({ stand: true, swivel: 0 }), scene = c.scene, cam = K.camera(36), fd = sharesFolder(); scene.add(fd); tsLights(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; drawTV(scene, T0, 'cctv', 69.9);
    pose(c, T0, { stand: true, look: V3(0, 1.4, -3.1), lookW: .5 }); const ts = c.ts; readFolder(fd, ts); lookAt(ts, fd.position, .65); speak(ts, T0, 115.0, 117.0); P.brows(ts, -.25);
    frameCam(cam, k, [0, 1.42, -3.15], [-.6, 1.5, -1.8], 1.7, 1.52); camAlive(cam, T0, .6); } };
} }));
// 30b. "'Syarikat ni perlukan orang macam Firdaus.'" — wider: Firdaus behind the chair, a hand on its back, smiling at me
S(st => ({ caption: '"Syarikat ni perlukan<br>orang macam Firdaus."', setup() { const c = room({ stand: true, swivel: 0 }), scene = c.scene, cam = K.camera(42), fd = sharesFolder(); scene.add(fd); tsLights(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; drawTV(scene, T0, 'cctv', 69.9);
    pose(c, T0, { stand: true, look: V3(0, 1.4, -3.1), lookW: .5, fLook: HZUP() }); const ts = c.ts; readFolder(fd, ts); speak(ts, T0, 117.4, 119.7);
    lookAt(ts, T0 > 118.4 ? head(c.f) : fd.position, .6); smirk(c.f, .7, -1); P.brows(c.f, .35);
    frameCam(cam, k, [.45, 1.45, -3.05], [-.9, 1.6, -1.55], 2.4, 2.2); camAlive(cam, T0, .5); } };
} }));
// 31. "Ayah aku sendiri… pilih orang yang hina aku." — me, alone at the side of the table
S(st => ({ caption: 'Ayah aku sendiri…', setup() { const c = room({ stand: true }), scene = c.scene, cam = K.camera(34); haziqFill(scene, -1.2, -1.3, 1.85);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Ayah aku sendiri…'], [122.6, 'Ayah aku sendiri…<br>pilih orang yang hina aku.']]); drawTV(scene, T0, 'cctv', 69.9);
    pose(c, T0, { stand: true, look: HZUP(), lookW: .5, hLook: V3(0, 1.45, -3.15), hLw: .6 }); P.brows(c.h, .45); c.h.parts.head.rotation.x += .05 * smooth((T0 - 122.5) / .8); c.h.parts.eyes.forEach(e => e.scale.y = .86);
    frameCam(cam, k, [-1.2, 1.7, -1.3], [-.1, 1.75, -2.0], 1.55, 1.4); camAlive(cam, T0, .7); } };
} }));
// 32. "Apa yang ayah aku dah janji… dengan Firdaus?" — Firdaus leans to my father; my father's hand on his arm. Pull back. Black.
S(st => ({ caption: 'Apa yang ayah aku dah janji…', setup() { const c = room({ stand: true, swivel: 0 }), scene = c.scene, cam = K.camera(46), fd = sharesFolder(); scene.add(fd); tsLights(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Apa yang ayah aku dah janji…'], [126.3, 'Apa yang ayah aku dah janji…<br>dengan Firdaus?'], [129.1, '']]); drawTV(scene, T0, 'cctv', 69.9);
    pose(c, T0, { stand: true, look: HZUP(), lookW: .4 }); const ts = c.ts, f = c.f;
    const b = ease((T0 - 125.4) / .8); f.rotation.y = lerp(f.ry0, yawTo(f, 0, -3.15), b); lookAt(f, V3(0, 1.45, -3.1), .7 * b); f.position.y -= .035 * b; reach(f, 'armR', LW(f, .12, .95, .3)); reach(f, 'armL', LW(f, -.12, .95, .3));
    holdObj(ts, 'armL', LW(ts, -.1, 1.0, .4), fd); { const q = ts.getWorldQuaternion(new T.Quaternion()), fw = V3(0, 0, 1).applyQuaternion(q); fd.rotation.set(0, Math.atan2(fw.x, fw.z) + PI, 0); fd.rotateX(.55); } lookAt(ts, head(f), .5 * smooth((T0 - 126.0) / .6));
    const hand = ease((T0 - 126.2) / .7); reach(ts, 'armR', LW(ts, .3, 1.0, .3).lerp(LW(f, -.2, 1.05, .1), hand * .9)); smirk(f, .55 * b, -1); smirk(ts, .2 * smooth((T0 - 127.0) / .6), -1);
    const blk = smooth((T0 - 129.0) / .12); document.getElementById('c').style.filter = `brightness(${1 - blk})`;
    if (T0 > 129.35) setT(`<div style="position:absolute;top:44%;left:0;right:0;opacity:${smooth((T0 - 129.35) / .5)}"><div style="font-size:.62em;letter-spacing:.4em;color:#f6f0e2">BERSAMBUNG…</div></div>`, 1);
    K.dolly(cam, k, [.45, 1.9, -1.55], [1.0, 2.6, .9], [.45, 1.35, -3.0]); camAlive(cam, T0, .4); } };
} }));
