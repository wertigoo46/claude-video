// Ep3 board-room kit: helpers and props from 19-kononnya-driver-grab-3/shots_part.js (shots removed)
// ================= Kononnya Driver Grab — Episod 3: the board meeting. Seven hands, a camera nobody remembered, and the chairman =================
const FIR = [1.0, -3.0], AIN = [1.7, -2.76], RIN = [-.95, -3.05];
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
  at(c.a, ...AIN); c.a.ry0 = yawTo(c.a, -1.0, -.6) + .3;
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
/** a soft fill on Haziq's face wherever he is */
function haziqFill(scene, x, z, y = 1.65) { const f = new T.PointLight(0xfff0e2, 3.2, 3.2, 1.5); f.position.set(x + .9, y + .2, z + .25); scene.add(f); const r = new T.PointLight(0xdfe8ff, 2.4, 2, 1.4); r.position.set(x - .35, y + .55, z - .45); scene.add(r); }

/** draw the far screen: 'agenda' | 'fake' | 'cctv' | 'off' (with a white flash on the switch) */
function drawTV(scene, T0, mode, sub) { const g = scene.tv.image.getContext('2d');
  if (mode === 'fake') tvFake(g, T0, 25.9, sub); else if (mode === 'cctv') tvCCTV(g, T0, 68.8, sub); else if (mode === 'agenda') tvAgenda(g, T0); else { g.fillStyle = '#05060a'; g.fillRect(0, 0, TVW, TVH); }
  scene.tv.needsUpdate = true; scene.tvGlow.color.set(mode === 'fake' ? 0xffb27a : mode === 'cctv' ? 0xb8d8a8 : 0x9ab4ff); scene.tvGlow.intensity = mode === 'off' ? 0 : 1.6; }

/** the vote: the seven directors raise their right hands, one after another */
function vote(c, T0, a = 35.0, down = 99) { c.ds.forEach((d, i) => { const u = ease((T0 - a - [0, .35, .15, .5, .25, .6, .42][i]) / .4) * (1 - ease((T0 - down - i * .08) / .5)); if (u <= 0) return;
  const base = LW(d, .2, 1.0, .36), up = LW(d, .3, 2.25, .14); reach(d, 'armR', base.lerp(up, u)); lookAt(d, V3(0, 1.5, -3.1), -.2 * u); }); }

/** Haziq rising: from the chair (sitting) to standing at HZ, the chair rolls back. u 0..1 */
function standUp(c, T0, u) { const h = c.h, e = ease(u), ch = c.scene.L[0];
  ch.position.x = -1.25 - .37 * ease(clamp((u - .1) / .6)); ch.rotation.y = PI / 2 + .25 * ease(clamp((u - .2) / .6));
  P.reset(h); at(h, lerp(-1.25 + .05, HZ[0], e), HZ[1], PI / 2); h.position.y = lerp(-.265, 0, e); h.baseY = h.position.y;
  h.parts.legL.rotation.x = h.parts.legR.rotation.x = lerp(-1.45, 0, e); h.parts.torso && (h.rotation.x = 0);
  life(h, T0, { look: .01 }); blink(h, T0);
  const push = 1 - smooth((u - .55) / .3); if (push > 0) { reach(h, 'armL', V3(-.75, .983, -1.13).lerp(LW(h, -.26, .9, .2), 1 - push)); reach(h, 'armR', V3(-.75, .983, -1.47).lerp(LW(h, .26, .9, .2), 1 - push)); } else restArms(h, T0); }

/** Aina's hand on Firdaus's forearm; let = 1 holds on, 0 has let go (hand back at her side) */
function ainaHold(c, T0, hold) { const a = c.a, f = c.f; f.updateMatrixWorld(true);
  const on = LW(f, .61, 1.07, .05), off = LW(a, -.28, .84, .04), e = ease(hold), away = a.position.clone().sub(f.position).setY(0).normalize().multiplyScalar(.6).add(V3(0, .5, 0));
  reach(a, 'armL', off.lerp(on, e).addScaledVector(away, .3 * Math.sin(PI * e))); reach(f, 'armR', LW(f, .26, .98, .1)); }

/** the folder in Tan Sri's hands, page up, its top away from him, tilted toward his eyes */
function readFolder(fd, ts, y = 1.1, z = .4) { holdObj(ts, 'armR', LW(ts, .13, y - .04, z - .12), fd); fd.position.copy(LW(ts, 0, y, z)); reach(ts, 'armL', LW(ts, -.13, y - .04, z - .12));
  const q = ts.getWorldQuaternion(new T.Quaternion()), fw = V3(0, 0, 1).applyQuaternion(q); fd.rotation.set(0, Math.atan2(fw.x, fw.z) + PI, 0); fd.rotateX(.55); fd.updateMatrixWorld(true); }

function tsLights(scene) { const f = new T.PointLight(0xfff0e0, 4, 3.2, 1.5); f.position.set(.35, 1.9, -2.3); const r = new T.PointLight(0xdfe8ff, 3, 2.2, 1.4); r.position.set(-.4, 2.25, -3.7); scene.add(f, r); }
