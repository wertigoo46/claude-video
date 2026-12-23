// ================= Kononnya Driver Grab — Episod 2 (remake): he laughs, the secretary smiles =================
const FZ = [1.3, -1.85];                       // where Firdaus stands, at the head of the table, facing Haziq
const RZ = [1.55, 1.1];                        // where Pn. Rina stands once she is in
const HZHEAD = V3(0, 1.48, -2.8), HZCHEST = V3(0, 1.18, -2.76);
const FLASH = 'sepia(.55) saturate(.8) contrast(1.08) brightness(.9)';
const hook = (top, big, o, col = '#ffd24a') => `<div style="position:absolute;top:9%;left:0;right:0;opacity:${o}"><div style="font-size:.5em;letter-spacing:.22em;color:#f6f0e2">${top}</div><div style="font-size:1.25em;letter-spacing:.03em;color:${col};margin-top:.18em">${big}</div></div>`;
/** Haziq in the boss chair, hands resting on the table (both hands on the wood, a little apart) */
function deskHands(h, T0, dx = .2, z = -2.44) { reach(h, 'armL', V3(-dx + Math.sin(T0 * .8) * .006, .983, z)); reach(h, 'armR', V3(dx + Math.sin(T0 * .7 + 1) * .006, .983, z + Math.sin(T0 * .6) * .005)); }
/** hands resting on the boss chair's armrests (armrests become IK obstacles so the forearm lies along them, never through) */
function armHands(h, scene) { scene.boss.updateMatrixWorld(true); const top = scene.boss.top;
  h.ikSolids = scene.ikSolids.concat(top.children.filter(m => m.userData.solid).map(m => new T.Box3().setFromObject(m)));
  reach(h, 'armL', top.localToWorld(V3(-.53, .94, .16))); reach(h, 'armR', top.localToWorld(V3(.53, .94, .16))); }
/** close-up lighting for Haziq in the boss chair: a soft fill on the face, a rim on the hair so it separates from the black leather */
function haziqLights(scene) { const f = new T.PointLight(0xfff0e2, 4.5, 4, 1.5); f.position.set(.55, 1.85, -1.5); const r = new T.PointLight(0xdfe8ff, 3.5, 2.2, 1.4); r.position.set(-.35, 2.25, -3.25); scene.add(f, r); }
function firdausAt(scene, x = FZ[0], z = FZ[1]) { const f = firdaus(); scene.add(f); at(f, x, z); f.rotation.y = yawTo(f, 0, -2.9); f.ry0 = f.rotation.y; return f; }
/** Pn. Rina standing at RZ with her tablet in the left hand; returns a per-frame poser */
function rinaAt(scene, x = RZ[0], z = RZ[1]) { const r = rina(), tb = tablet(); tb.rotation.order = 'YXZ'; scene.add(r, tb); at(r, x, z); r.rotation.y = yawTo(r, 0, -2.9); r.ry0 = r.rotation.y;
  return (T0, o = {}) => { P.reset(r); at(r, r.position.x, r.position.z, r.ry0); life(r, T0, { look: 0 }); restArms(r, T0);
    holdObj(r, 'armL', LW(r, -.1, 1.0, .27), tb, LW(r, 0, .07, .1).sub(LW(r, 0, 0, 0))); tb.rotation.set(-.35, r.rotation.y, 0); reach(r, 'armR', LW(r, .08, .98, .29)); blink(r, T0, o.blink || 3.4); return r; }; }
function sweat(p) { const d = K.mesh(new T.SphereGeometry(.014, 16, 12), new T.MeshStandardMaterial({ color: 0xcfe8ff, roughness: .02, metalness: .2, transparent: true, opacity: .85 }), .16, .36, .17); d.scale.set(.8, 1.3, .8); p.parts.head.add(d); d.visible = false;
  return (T0, a) => { const u = clamp((T0 - a) / 1.6); d.visible = T0 > a; d.position.set(.16 - .015 * u, .36 - .2 * u, .17 + .045 * u); }; }
/** an upright phone; the screen faces the phone's +z */
function phoneUp(tex) { const g = new T.Group(); g.rotation.order = 'YXZ'; g.add(box(.076, .152, .011, 0x111116, 0, 0, 0, { metalness: .5, roughness: .35 }));
  if (tex) { const s = new T.Mesh(new T.PlaneGeometry(.068, .136), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); s.position.z = .0058; g.add(s); } return g; }
/** the phone video: "malam reunion", Haziq's voice, a line he never said */
const vidTex = () => screenTex((g, T0) => { g.fillStyle = '#060608'; g.fillRect(0, 0, SCW, SCH); statusBar(g, '9:52');
  g.fillStyle = '#fff'; g.font = '700 34px Inter, Arial'; g.fillText('Reunion_22Dis.mp4', 40, 160); g.font = '500 24px Inter, Arial'; g.fillStyle = 'rgba(255,255,255,.55)'; g.fillText('Galeri · Video · 0:41', 40, 198);
  // the clip: a dim ballroom, a man in a light-blue shirt in the middle
  const y0 = 250, vh = 470, gr = g.createLinearGradient(0, y0, 0, y0 + vh); gr.addColorStop(0, '#5a3f2a'); gr.addColorStop(1, '#22160e'); g.fillStyle = gr; g.fillRect(0, y0, SCW, vh);
  g.fillStyle = 'rgba(255,214,150,.55)'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(50 + i * 85, y0 + 46, 9, 0, 2 * PI); g.fill(); }
  g.fillStyle = 'rgba(20,12,8,.8)'; for (const [x, w] of [[30, 150], [420, 160]]) { g.beginPath(); g.ellipse(x + w / 2, y0 + vh - 90, w / 2, 26, 0, 0, 2 * PI); g.fill(); g.fillRect(x + w / 2 - 6, y0 + vh - 90, 12, 90); }
  const cx = SCW / 2, bob = Math.sin(T0 * 3) * 3; g.fillStyle = '#8fb4d2'; g.beginPath(); g.ellipse(cx, y0 + vh - 40 + bob, 92, 150, 0, PI, 2 * PI); g.fill();
  g.fillStyle = '#b98058'; g.beginPath(); g.ellipse(cx, y0 + 190 + bob, 62, 72, 0, 0, 2 * PI); g.fill(); g.fillStyle = '#15100c'; g.beginPath(); g.ellipse(cx, y0 + 150 + bob, 64, 38, 0, PI, 2 * PI); g.fill();
  const talking = T0 > 72.5 && T0 < 75.7, env = K.ENV ? K.ENV[clamp(Math.round(T0 * 30), 0, K.ENV.length - 1)] || 0 : 0;
  g.fillStyle = '#1a1210'; g.beginPath(); g.ellipse(cx, y0 + 222 + bob, 18, 3 + (talking ? 16 * env : 0), 0, 0, 2 * PI); g.fill();
  g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = y0; y < y0 + vh; y += 6) g.fillRect(0, y, SCW, 2);                                   // grain lines
  g.fillStyle = '#e8483a'; g.beginPath(); g.arc(46, y0 + 34, 9, 0, 2 * PI); g.fill(); g.fillStyle = '#fff'; g.font = '600 22px Inter, Arial'; g.fillText('22/12  23:41', 64, y0 + 42);
  // waveform
  const wy = 860; g.fillStyle = 'rgba(255,255,255,.08)'; rr(g, 30, wy - 90, SCW - 60, 180, 24, 'rgba(255,255,255,.07)');
  for (let i = 0; i < 46; i++) { const ph = i * .7 + T0 * 9, a = talking ? (.25 + .75 * env) * (.4 + .6 * Math.abs(Math.sin(ph) * Math.cos(ph * .37))) : .06 + .03 * Math.abs(Math.sin(ph));
    g.fillStyle = talking ? '#ff5a4a' : 'rgba(255,255,255,.35)'; const hh = 150 * a; rr(g, 50 + i * 11, wy - hh / 2, 6, Math.max(6, hh), 3, g.fillStyle); }
  // subtitle of the line he never said
  const so = clamp((T0 - 73.3) / .3); if (so > 0) { g.globalAlpha = so; rr(g, 40, 1000, SCW - 80, 96, 20, 'rgba(0,0,0,.7)'); g.fillStyle = '#ffd24a'; g.font = '800 36px Inter, Arial'; g.textAlign = 'center'; g.fillText('"Aku bunuh kau, Firdaus."', SCW / 2, 1062); g.textAlign = 'left'; g.globalAlpha = 1; }
  const pr = clamp((T0 - 69.7) / 8); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(40, 1140, SCW - 80, 6); g.fillStyle = '#fff'; g.fillRect(40, 1140, (SCW - 80) * (.35 + .5 * pr), 6); });
/** Rina's tablet, an audio editor: his voice cut into pieces and put back in a new order */
const editTex = () => screenTex((g, T0) => { g.fillStyle = '#101218'; g.fillRect(0, 0, SCW, SCH); statusBar(g, '9:58');
  g.fillStyle = '#fff'; g.font = '800 36px Inter, Arial'; g.fillText('SuntingAudio', 40, 150); g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '500 24px Inter, Arial'; g.fillText('Projek: REUNION_FINAL_v3', 40, 190);
  const tracks = [['suara_haziq_ucapan.wav', '#3d8bff'], ['suara_haziq_tamat.wav', '#3d8bff'], ['SUNTING: "aku bunuh kau"', '#e8483a']];
  tracks.forEach(([n, c], i) => { const y = 280 + i * 230; g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '600 24px Inter, Arial'; g.fillText(n, 40, y - 14);
    rr(g, 30, y, SCW - 60, 150, 16, 'rgba(255,255,255,.06)');
    const segs = i < 2 ? [[40, 220], [270, 520]] : [[60, 170], [205, 330], [365, 520]];
    segs.forEach(([a, b], j) => { const lift = i === 2 ? 1 - smooth((T0 - 102.6 - j * .35) / .4) : 0; rr(g, a, y + 14 - lift * 40, b - a, 122, 10, c + (i === 2 ? 'cc' : '88'));
      g.fillStyle = 'rgba(255,255,255,.75)'; for (let x = a + 6; x < b - 6; x += 7) { const hh = 10 + 46 * Math.abs(Math.sin(x * .13 + i * 2 + j)); g.fillRect(x, y + 75 - hh / 2 - lift * 40, 3, hh); } }); });
  // the cuts, marked with scissors lines
  g.strokeStyle = '#ffd24a'; g.lineWidth = 3; g.setLineDash([10, 8]); for (const x of [170, 205, 330, 365]) { g.beginPath(); g.moveTo(x, 720); g.lineTo(x, 900); g.stroke(); } g.setLineDash([]);
  const ph = 40 + clamp((T0 - 102.0) / 3.2) * 480; g.fillStyle = '#ffd24a'; g.fillRect(ph, 250, 3, 690);
  rr(g, 40, 1010, SCW - 80, 110, 22, 'rgba(232,72,58,.18)'); g.fillStyle = '#ff7a6a'; g.font = '700 28px Inter, Arial'; g.fillText('Eksport siap · dihantar kepada: F.', 70, 1075); });

// 0. COLD OPEN — "Aku ingat dia akan melutut… Tapi dia ketawa." — over the boss chair: Firdaus, head bowed; it is not remorse
S(st => ({ caption: 'Aku ingat dia akan melutut…', setup() {
  const scene = boardroom2('day'), cam = K.camera(40), h = haziq(); seatBoss(scene, h); const f = firdausAt(scene), rp = rinaAt(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Aku ingat dia akan melutut…'], [2.35, 'Aku ingat dia akan melutut…<br>Tapi dia ketawa.']]);
    setT(hook('AKU INGAT DIA AKAN MELUTUT…', T0 > 2.4 ? 'TAPI DIA KETAWA.' : '', 1 - smooth((t - 4.8) / .3), '#ff5a4a'), 1);
    bossSit(h); life(h, T0, { look: 0 }); deskHands(h, T0); blink(h, T0);
    const up = ease((T0 - 2.3) / .55); P.reset(f); life(f, T0, { look: 0 }); restArms(f, T0);
    f.parts.head.rotation.x += .42 * (1 - up); f.position.y += -.01 * (1 - up) * Math.abs(Math.sin(T0 * 9));     // the shoulders shake: crying? no.
    if (up > 0) { laugh(f, T0, .4, .9 * up); f.parts.eyes.forEach(e => e.scale.y = 1 - .5 * up); reach(f, 'armL', LW(f, -.3, lerp(.86, 1.0, up), lerp(.06, .26, up))); } else { blink(f, T0); P.brows(f, -.3); }
    rp(T0);
    K.dolly(cam, k, [-.95, 1.7, -2.6], [-.85, 1.68, -2.45], [1.2, 1.5, -1.6]); camAlive(cam, T0); } };
} }));
// 1. "Depan setiausaha aku." — Pn. Rina, by the door, tablet against her chest, watching without a word
S(st => ({ caption: 'Depan setiausaha aku.', setup() {
  const scene = boardroom2('day'), cam = K.camera(42), rp = rinaAt(scene), f = firdausAt(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setT(hook('DEPAN SETIAUSAHA AKU.', '', 1 - smooth((t - 1.9) / .25)), 1);
    const r = rp(T0, { blink: 4.2 }); lookAt(r, LW(f, 0, 1.6, 0), .35 * (1 - smooth((T0 - 6.2) / .5))); smirk(r, .12 * smooth((T0 - 6.4) / .5), 1);
    P.reset(f); life(f, T0); restArms(f, T0); laugh(f, T0, .4, .55);
    K.dolly(cam, k, [.5, 1.62, -.55], [.6, 1.61, -.35], [1.55, 1.5, 1.1]); camAlive(cam, T0); } };
} }));
// 2. TITLE — "Kononnya Driver Grab. Episod dua." — the boardroom, the tall chair still facing the window, Firdaus waiting
S(st => ({ caption: 'Kononnya Driver Grab.', setup() {
  const scene = boardroom2('day'), cam = K.camera(44), h = haziq(); seatBoss(scene, h); scene.boss.position.z = -3.3; scene.boss.top.rotation.y = 0; const f = firdausAt(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Kononnya Driver Grab.'], [10.2, 'Kononnya Driver Grab.<br>Episod 2.']]);
    const o = smooth((T0 - 7.45) / .5);
    setT(`<div style="position:absolute;top:30%;left:0;right:0;opacity:${o}"><div style="font-size:.62em;letter-spacing:.32em;color:#f6f0e2">KONONNYA</div><div style="font-size:1.55em;letter-spacing:.03em;color:#ffd24a;margin-top:.1em">DRIVER GRAB</div><div style="font-size:.5em;letter-spacing:.3em;color:#ff5a4a;margin-top:.5em;opacity:${smooth((T0 - 10.2) / .4)}">EPISOD 2</div></div>`, 1 - smooth((t - 4.0) / .3));
    bossSit(h); armHands(h, scene); P.reset(f); life(f, T0); restArms(f, T0); f.rotation.y = yawTo(f, 0, -2.95); smirk(f, .35, -1); blink(f, T0);
    K.dolly(cam, k, [2.9, 2.3, 3.6], [2.4, 2.05, 2.4], [0, 1.2, -3.0]); camAlive(cam, T0, .6); } };
} }));
// 3. "Kerusi tu berpusing." — the chair turns round: Haziq, calm, hands on the armrests
S(st => ({ caption: 'Kerusi tu berpusing.', setup() {
  const scene = boardroom2('day'), cam = K.camera(36), h = haziq(); seatBoss(scene, h); scene.boss.position.z = -3.3; const f = firdausAt(scene); const fill = new T.PointLight(0xfff0e0, 5, 4, 1.5); fill.position.set(.4, 1.7, -1.5); scene.add(fill);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const r = ease((T0 - 11.75) / 1.45); scene.boss.top.rotation.y = PI * r;
    bossSit(h); life(h, T0, { look: 0 }); armHands(h, scene); P.brows(h, .1); blink(h, T0);
    P.reset(f); life(f, T0, { look: 0 }); restArms(f, T0); f.rotation.y = yawTo(f, 0, -2.95);
    K.dolly(cam, k, [-.95, 1.52, -.75], [-.85, 1.5, -.95], [0, 1.28, -2.95]); camAlive(cam, T0); } };
} }));
// 4. "Firdaus nampak muka aku…" — his face as he recognises the driver from last night
S(st => ({ caption: 'Firdaus nampak muka aku…', setup() {
  const scene = boardroom2('day'), cam = K.camera(42), f = firdausAt(scene); scene.boss.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t;
    P.reset(f); life(f, T0, { look: .01 }); restArms(f, T0); const sur = smooth((T0 - 14.3) / .35);
    f.parts.eyes.forEach(e => e.scale.set(1 + .2 * sur, 1 + .3 * sur, 1)); P.brows(f, -.45 * sur); f.parts.head.rotation.x += -.05 * sur; f.parts.mouth.scale.set(.85, 1 + 1.2 * sur, 1); if (T0 < 14.3) blink(f, T0);
    K.dolly(cam, k, [-.15, 1.56, -3.2], [-.02, 1.57, -2.98], [1.3, 1.62, -1.85]); camAlive(cam, T0, .7); } };
} }));
// 5. "Diam. Tiga saat." — wide and high: nobody moves; a wall clock ticks
S(st => ({ caption: 'Diam.', setup() {
  const scene = boardroom2('day'), cam = K.camera(46), h = haziq(); seatBoss(scene, h); const f = firdausAt(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Diam.'], [18.45, 'Diam. Tiga saat.']]);
    const n = T0 < 18.5 ? 0 : T0 < 19.0 ? 1 : T0 < 19.5 ? 2 : 3; setT(n ? `<div style="position:absolute;top:14%;left:0;right:0;font-size:1.1em;letter-spacing:.1em;color:#f6f0e2;opacity:.85">${'· '.repeat(n).trim()}</div>` : '', 1);
    bossSit(h); life(h, T0, { look: 0, breath: .3 }); deskHands(h, T0); P.brows(h, .05); blink(h, T0, 4.5);
    P.reset(f); life(f, T0, { look: 0, breath: .3 }); restArms(f, T0); f.parts.eyes.forEach(e => e.scale.set(1.15, 1.25, 1)); P.brows(f, -.4); f.parts.mouth.scale.set(.85, 2, 1);
    K.dolly(cam, k, [-1.5, 3.6, -4.7], [-1.42, 3.45, -4.55], [.7, .95, -1.6]); } };
} }));
// 6. "Lepas tu, dia gelak. 'Hahaha! Driver?'" — the laugh breaks out, head back, a hand on his stomach
S(st => ({ caption: 'Lepas tu, dia gelak.', setup() {
  const scene = boardroom2('day'), cam = K.camera(34), f = firdausAt(scene); scene.boss.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Lepas tu, dia gelak.'], [21.85, '"Hahaha!"'], [22.7, '"Hahaha! Driver?"']]);
    P.reset(f); life(f, T0, { look: .01 }); restArms(f, T0); const lg = smooth((T0 - 21.0) / .35) * (1 - .55 * smooth((T0 - 22.65) / .2));
    if (lg > 0) { laugh(f, T0, .3, .85 * lg); f.parts.eyes.forEach(e => e.scale.y = 1 - .5 * lg); } else blink(f, T0);
    speak(f, T0, 22.7, 23.5); P.brows(f, .3 * lg);
    reach(f, 'armL', LW(f, lerp(-.3, -.2, smooth((T0 - 21.1) / .4)), lerp(.86, .98, smooth((T0 - 21.0) / .4)), lerp(.06, .26, smooth((T0 - 21.0) / .3))));
    K.dolly(cam, k, [-.35, 1.5, -3.1], [-.2, 1.5, -2.92], [1.3, 1.5, -1.85]); camAlive(cam, T0); } };
} }));
// 7. "Siapa bagi kau duduk kerusi bos ni?" — over Haziq's shoulder: Firdaus points at him, then at the chair
S(st => ({ caption: '"Siapa bagi kau duduk<br>kerusi bos ni?"', setup() {
  const scene = boardroom2('day'), cam = K.camera(40), h = haziq(); seatBoss(scene, h); const f = firdausAt(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; bossSit(h); life(h, T0, { look: .01 }); deskHands(h, T0); blink(h, T0);
    P.reset(f); life(f, T0, { look: 0 }); restArms(f, T0); speak(f, T0, 24.1, 25.8); smirk(f, .5, -1); P.brows(f, .35); blink(f, T0);
    const sh = LW(f, .34, 1.38, 0), dir = HZCHEST.clone().sub(sh).normalize(), pt = smooth((T0 - 23.95) / .3), jab = Math.max(0, Math.sin((T0 - 24.3) * 9)) * .03 * win(T0, 24.3, 25.6, .1, .2);
    reach(f, 'armR', LW(f, .4, .86, .04).lerp(sh.clone().addScaledVector(dir, .54 + jab), pt));
    K.dolly(cam, k, [-1.25, 1.52, -2.75], [-1.1, 1.52, -2.68], [.7, 1.38, -1.98]); camAlive(cam, T0); } };
} }));
// 8. "Pintu terbuka. Setiausaha aku masuk." — the glass door swings in; Pn. Rina walks in with her tablet; Firdaus turns
S(st => ({ caption: 'Pintu terbuka.', setup() {
  const scene = boardroom2('day'), cam = K.camera(50), f = firdausAt(scene), r = rina(), tb = tablet(); scene.add(r, tb); tb.rotation.order = 'YXZ';
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Pintu terbuka.'], [28.3, 'Pintu terbuka.<br>Setiausaha aku masuk.']]);
    const dk = ease((T0 - 26.5) / .9) * (1 - ease((T0 - 28.9) / .9)); scene.door.rotation.y = 1.25 * dk;
    const wk = clamp((T0 - 26.75) / 2.9), e = ease(wk), z = lerp(5.3, RZ[1], e), x = lerp(1.72, RZ[0], e); P.reset(r); at(r, x, z, PI); r.rotation.y = lerp(PI, yawTo(r, 0, -2.9), smooth((T0 - 29.2) / .6)); life(r, T0, { look: 0 }); walkBy(r, (5.3 - z), .32, wk > 0 && wk < 1 ? 1 : 0);
    restArms(r, T0); holdObj(r, 'armL', LW(r, -.1, 1.0, .27), tb, LW(r, 0, .07, .1).sub(LW(r, 0, 0, 0))); tb.rotation.set(-.35, r.rotation.y, 0);
    if (T0 < 27.1) reach(r, 'armR', LW(r, .25, 1.05, .45)); blink(r, T0);
    P.reset(f); life(f, T0, { look: 0 }); restArms(f, T0); const turn = ease((T0 - 26.8) / .6); f.rotation.y = lerp(f.ry0, f.ry0 + 2.4, turn * .45); lookAt(f, LW(r, 0, 1.6, 0), turn * .6); smirk(f, .35, -1); blink(f, T0);
    K.dolly(cam, k, [.75, 1.7, -3.4], [.78, 1.69, -3.25], [1.2, 1.4, 1.45]); camAlive(cam, T0); } };
} }));
// 9. "'Selamat pagi… Tuan Haziq.'" — Rina greets him with a small nod
S(st => ({ caption: '"Selamat pagi…"', setup() {
  const scene = boardroom2('day'), cam = K.camera(42), rp = rinaAt(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Selamat pagi…"'], [32.05, '"Selamat pagi… Tuan Haziq."']]);
    const r = rp(T0); speak(r, T0, 30.35, 32.75); const nod = win(T0, 32.1, 32.85, .2, .35); r.parts.head.rotation.x += .2 * nod; r.parts.mouth.scale.x *= 1.1;
    K.dolly(cam, k, [.35, 1.6, -.65], [.45, 1.6, -.45], [1.55, 1.48, 1.1]); camAlive(cam, T0); } };
} }));
// 10. "Aku tunggu muka dia pucat…" — Firdaus, in close: frozen, half-turned to Rina, the smile gone
S(st => ({ caption: 'Aku tunggu muka dia pucat…', setup() {
  const scene = boardroom2('day'), cam = K.camera(40), f = firdausAt(scene), pale = paleRig(f, 0xe6c2a0, 0xd8d8d0); scene.boss.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(f); life(f, T0, { look: 0, breath: .3 }); restArms(f, T0);
    const back = ease((T0 - 33.6) / 1.2); f.rotation.y = f.ry0 + .5 * (1 - back); lookAt(f, V3(RZ[0], 1.55, RZ[1]), .5 * (1 - back)); pale(.18 * smooth((T0 - 34.0) / 1.2));
    P.brows(f, -.35); f.parts.eyes.forEach(e => e.scale.set(1.08, 1.15, 1)); f.parts.mouth.scale.set(.9, 1.2, 1); blink(f, T0, 4);
    K.dolly(cam, k, [-.12, 1.6, -3.15], [.08, 1.62, -2.9], [1.3, 1.64, -1.85]); camAlive(cam, T0, .6); } };
} }));
// 11. "Tapi tak." — hard cut: the corner of his mouth lifts; colour comes back
S(st => ({ caption: 'Tapi tak.', setup() {
  const scene = boardroom2('day'), cam = K.camera(36), f = firdausAt(scene); scene.boss.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(f); life(f, T0, { look: 0 }); restArms(f, T0);
    const s = ease((T0 - 36.55) / .9); smirk(f, .75 * s, -1); P.brows(f, -.2 + .5 * s); f.parts.head.rotation.x += -.06 * s; f.parts.head.rotation.z += .05 * s; blink(f, T0, 5);
    K.dolly(cam, k, [.1, 1.64, -2.95], [.2, 1.65, -2.75], [1.3, 1.66, -1.85]); camAlive(cam, T0, .5); } };
} }));
// 12. "Dia tepuk tangan. 'Wah…'" — a slow, mocking clap
S(st => ({ caption: 'Dia tepuk tangan.', setup() {
  const scene = boardroom2('day'), cam = K.camera(36), f = firdausAt(scene); scene.boss.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dia tepuk tangan.'], [39.5, '"Wah…"']]);
    P.reset(f); life(f, T0, { look: 0 }); restArms(f, T0); const up = smooth((T0 - 38.25) / .35), cl = T0 > 38.6 ? Math.pow(Math.abs(Math.cos((T0 - 38.6) * PI * 1.6)), 3) : 0;
    const sep = .09 + .075 * (1 - cl) * up + .12 * (1 - up), y = lerp(.9, 1.2, up), z = lerp(.1, .34, up);
    reach(f, 'armL', LW(f, -sep, y, z)); reach(f, 'armR', LW(f, sep, y, z)); speak(f, T0, 39.5, 40.8); smirk(f, .6, -1); P.brows(f, .45); f.parts.head.rotation.x += -.05; blink(f, T0);
    K.dolly(cam, k, [-.3, 1.48, -3.05], [-.2, 1.5, -2.85], [1.25, 1.32, -1.85]); camAlive(cam, T0); } };
} }));
// 13. "Berapa kau bayar dia? Lakonan bagus, bro." — a thumb back at Rina; she does not blink
S(st => ({ caption: '"Berapa kau bayar dia?"', setup() {
  const scene = boardroom2('day'), cam = K.camera(56), h = haziq(); seatBoss(scene, h); const f = firdausAt(scene), rp = rinaAt(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Berapa kau bayar dia?"'], [42.75, '"Lakonan bagus, bro."']]);
    bossSit(h); life(h, T0, { look: 0 }); deskHands(h, T0); blink(h, T0);
    rp(T0, { blink: 5 });
    P.reset(f); life(f, T0, { look: 0 }); restArms(f, T0); speak(f, T0, 40.9, 43.8); smirk(f, .55, -1); P.brows(f, .4); blink(f, T0);
    const th = win(T0, 41.0, 42.5, .3, .35), sh = LW(f, .34, 1.38, 0), dir = V3(RZ[0], 1.45, RZ[1]).sub(sh).normalize();
    reach(f, 'armR', LW(f, .4, .86, .04).lerp(sh.clone().addScaledVector(dir, .5), th)); f.parts.head.rotation.y += -.35 * th;
    const op = win(T0, 42.8, 43.9, .25, .3); reach(f, 'armL', LW(f, -.4, .86, .04).lerp(LW(f, -.42, 1.08, .3), op));
    K.dolly(cam, k, [.35, 1.62, -3.3], [.45, 1.62, -3.15], [1.4, 1.4, -.5]); camAlive(cam, T0); } };
} }));
// 14. "Aku tolak satu fail ke depan dia." — low on the table: his hand slides the folder across
S(st => ({ caption: 'Aku tolak satu fail ke depan dia.', setup() {
  const scene = boardroom2('day'), cam = K.camera(32), h = haziq(); seatBoss(scene, h); const fd = folder(); scene.add(fd); const f = firdausAt(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; bossSit(h); life(h, T0, { look: .01 });
    const u = ease((T0 - 45.1) / 1.4), F0 = V3(.05, .896, -2.36), F1 = V3(.5, .896, -2.08); fd.position.copy(F0.clone().lerp(F1, u)); fd.rotation.y = PI - .55 * u; fd.updateMatrixWorld(true);
    const push = smooth((T0 - 44.75) / .35) * (1 - smooth((T0 - 46.6) / .4)), hand = V3(-.02, .045, .16).applyMatrix4(fd.matrixWorld).setY(.985);
    reach(h, 'armR', V3(.21, .983, -2.47).lerp(hand, push)); reach(h, 'armL', V3(-.21, .983, -2.47)); smirk(h, .2, 1); h.parts.head.rotation.x += .1; blink(h, T0);
    P.reset(f); life(f, T0); restArms(f, T0); f.parts.head.rotation.x += .25 * smooth((T0 - 45.4) / .5); smirk(f, .4, -1);
    K.dolly(cam, k, [.95, 1.42, -1.05], [.9, 1.38, -1.2], [.25, 1.0, -2.45]); camAlive(cam, T0, .5); } };
} }));
// 15. "Ingat tak…" — close on Haziq, quiet
S(st => ({ caption: '"Ingat tak…"', setup() {
  const scene = boardroom2('day'), cam = K.camera(40), h = haziq(); seatBoss(scene, h); haziqLights(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; bossSit(h); life(h, T0, { look: .01 }); deskHands(h, T0, .19);
    speak(h, T0, 47.6, 48.2); P.brows(h, .15); h.parts.head.rotation.x += -.03; h.parts.head.rotation.y += .14; blink(h, T0);
    K.dolly(cam, k, [.8, 1.55, -1.0], [.72, 1.54, -1.15], [0, 1.4, -2.85]); camAlive(cam, T0); } };
} }));
// 16. FLASHBACK — "…apa aku bisik kat telinga kau semalam?" — the ballroom: Haziq, soaked, leans to FIRDAUS' ear (as in Episod 1)
S(st => ({ caption: '"…apa aku bisik kat telinga kau<br>semalam?"', filter: FLASH, setup() {
  const scene = dewan(), cam = K.camera(32), h = haziq(), f = firdaus(); scene.add(h, f); at(f, .3, 0, -PI / 2); const wet = wetRig(h); wet(1);
  const gs = standGuests(scene, [[-1.6, -1.6], [1.8, -1.9]], 540, 0, 0);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setT(chip('SEMALAM · MALAM REUNION', smooth((t - .15) / .3) * (1 - smooth((t - 2.3) / .3)), 13, '#d8b060'), 1);
    const s = ease((T0 - 48.6) / 1.1); P.reset(h); P.reset(f); at(h, lerp(-.1, .3, s), lerp(1.05, .65, s), PI); h.rotation.y = lerp(PI - .7, PI, s); life(h, T0, { look: 0 }); restArms(h, T0); walkBy(h, s * .62, .26, s > 0 && s < 1 ? 1 : 0); wet(1);
    const w = T0 > 49.8 ? 1 : 0; h.parts.mouth.scale.set(1, 1 + w * 1.6 * Math.abs(Math.sin(T0 * 11)), 1); h.parts.head.rotation.x += .1 * s; blink(h, T0);
    life(f, T0, { look: 0 }); restArms(f, T0, .02); smirk(f, .6 * (1 - smooth((T0 - 50.4) / .5)), -1); f.parts.head.rotation.y += .12 * s; P.brows(f, .2 - .7 * smooth((T0 - 50.5) / .4)); blink(f, T0);
    gs.forEach((g, i) => { P.reset(g); life(g, T0 + i); restArms(g, T0); });
    K.dolly(cam, k, [-2.3, 1.78, 1.55], [-2.08, 1.77, 1.32], [.3, 1.62, .3]); camAlive(cam, T0); } };
} }));
// 17. "Cincin tunang kau." — Aina's ring, sparkling
S(st => ({ caption: '"Cincin tunang kau."', filter: FLASH, setup() {
  const scene = dewan(), cam = K.camera(42), a = aina(); scene.add(a); at(a, .3, 0, -PI / 2 + .25); const sp = sparkle(scene), ring = new T.Group(); scene.add(ring); const RM = K.mat(0xe6c068, { metalness: .9, roughness: .18 });
  const band = K.mesh(new T.TorusGeometry(.03, .007, 16, 48), RM); ring.add(band); const gem = K.mesh(new T.OctahedronGeometry(.016, 2), new T.MeshStandardMaterial({ color: 0xffffff, metalness: .2, roughness: .02, emissive: 0x99aacc, emissiveIntensity: .4 }), 0, .03, .004); ring.add(gem);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(a); life(a, T0, { look: 0 }); restArms(a, T0, .12); smirk(a, .25, 1); blink(a, T0);
    const hp = holdObj(a, 'armL', LW(a, -.13, 1.18, .33), new T.Object3D()); const rp0 = hp.clone().add(LW(a, 0, .01, .088).sub(LW(a, 0, 0, 0))); ring.position.copy(rp0); ring.rotation.set(0, a.rotation.y, 0); sp(rp0.clone().add(V3(0, .035, 0)), smooth((T0 - 51.6) / .3), T0);
    const tc = LW(a, 0, 1.2, 0), dir = hp.clone().sub(tc).setY(0).normalize(), side = V3(-dir.z, 0, dir.x), dd = lerp(1.35, 1.1, k);
    cam.position.copy(hp).addScaledVector(dir, dd).addScaledVector(side, .2).add(V3(0, .16, 0)); cam.lookAt(hp.clone().add(V3(0, .16, 0))); camAlive(cam, T0, .4); } };
} }));
// 18. "BMW kau." — the BMW in the night car park
S(st => ({ caption: '"BMW kau."', filter: FLASH, setup() {
  const scene = hotelLuar(), cam = K.camera(36), b = bmw5(); scene.add(b); b.position.set(10, 0, 4); b.rotation.y = -.35;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; K.dolly(cam, k, [11.9, 1.05, 9.6], [11.55, .98, 8.95], [10.05, .82, 6.6]); camAlive(cam, T0, .5); } };
} }));
// 19. "Semua dibeli guna duit syarikat aku." — the statements in the folder, his finger down the red-circled lines
S(st => ({ caption: '"Semua dibeli guna duit<br>syarikat aku."', setup() {
  const scene = boardroom2('day'), cam = K.camera(34), h = haziq(); seatBoss(scene, h);
  const sh = K.mesh(new T.PlaneGeometry(.3, .4), new T.MeshStandardMaterial({ map: ledgerTex(), roughness: .9 }), .06, .897, -2.34); sh.rotation.x = -PI / 2; sh.rotation.z = PI; scene.add(sh);
  const s2 = K.mesh(new T.PlaneGeometry(.3, .4), K.mat(0xf6f4ee), .3, .8965, -2.3); s2.rotation.x = -PI / 2; s2.rotation.z = PI + .2; scene.add(s2);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; bossSit(h); life(h, T0, { look: 0 }); h.parts.head.rotation.x += .35;
    const rows = [-.06, .12, .31, .46]; const step = clamp(Math.floor((T0 - 55.45) / .5), 0, 3), sl = ease(((T0 - 55.45) % .5) / .25), y0 = rows[Math.max(0, step - 1)], y1 = rows[step];
    const ry = T0 < 55.45 ? rows[0] : lerp(y0, y1, step === 0 ? 1 : sl); reach(h, 'armR', V3(.27, .985, -2.34 - (ry - .2) * .4 + .06)); reach(h, 'armL', V3(-.22, .983, -2.5));
    K.dolly(cam, k, [.42, 1.42, -2.52], [.38, 1.36, -2.48], [.05, .9, -2.3]); camAlive(cam, T0, .4); } };
} }));
// 20. "Senyuman dia hilang… Sekejap je." — Firdaus: the smile drops; a flicker of fear
S(st => ({ caption: 'Senyuman dia hilang…', setup() {
  const scene = boardroom2('day'), cam = K.camera(40), f = firdausAt(scene), pale = paleRig(f, 0xe6c2a0, 0xd8d8d0); scene.boss.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Senyuman dia hilang…'], [59.95, 'Senyuman dia hilang…<br>Sekejap je.']]);
    P.reset(f); life(f, T0, { look: 0, breath: .5 }); restArms(f, T0); const d = ease((T0 - 58.0) / .7); smirk(f, .6 * (1 - d), -1); pale(.35 * d);
    P.brows(f, .3 - .9 * d); f.parts.eyes.forEach(e => e.scale.set(1 + .15 * d, 1 + .2 * d, 1)); f.parts.mouth.scale.set(.85, 1 + .6 * d, 1);
    const gl = win(T0, 59.3, 59.75, .1, .15); f.parts.head.rotation.x += .07 * gl; if (T0 < 58) blink(f, T0);
    K.dolly(cam, k, [-.1, 1.6, -3.15], [.05, 1.61, -2.95], [1.3, 1.63, -1.85]); camAlive(cam, T0, .6); } };
} }));
// 21. "Lepas tu, dia senyum balik. Lebih lebar." — hard cut: the smile returns, wider than before
S(st => ({ caption: 'Lepas tu, dia senyum balik.', setup() {
  const scene = boardroom2('day'), cam = K.camera(42), f = firdausAt(scene), pale = paleRig(f, 0xe6c2a0, 0xd8d8d0); scene.boss.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Lepas tu, dia senyum balik.'], [63.6, 'Lepas tu, dia senyum balik.<br>Lebih lebar.']]);
    P.reset(f); life(f, T0, { look: 0 }); restArms(f, T0); pale(.35 * (1 - smooth((T0 - 61.4) / 1.2)));
    const s1 = ease((T0 - 61.5) / .8), s2 = ease((T0 - 63.6) / .7); smirk(f, .5 * s1 + .45 * s2, -1); f.parts.mouth.scale.x *= 1 + .25 * s2; P.brows(f, .1 + .4 * s1); f.parts.head.rotation.x += -.05 * s1 - .05 * s2; f.parts.head.rotation.z += .06 * s2; blink(f, T0, 5);
    K.dolly(cam, k, [.2, 1.65, -2.9], [.42, 1.66, -2.62], [1.3, 1.66, -1.85]); camAlive(cam, T0, .5); } };
} }));
// 22. "Kau ingat kau sorang je ada bukti?" — over Haziq's shoulder; his hand goes inside the jacket
S(st => ({ caption: '"Kau ingat kau sorang je<br>ada bukti?"', setup() {
  const scene = boardroom2('day'), cam = K.camera(40), h = haziq(); seatBoss(scene, h); const f = firdausAt(scene), ph = phoneUp(); scene.add(ph);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; bossSit(h); life(h, T0, { look: .01 }); deskHands(h, T0); blink(h, T0);
    P.reset(f); life(f, T0, { look: 0 }); restArms(f, T0); speak(f, T0, 65.35, 67.3); smirk(f, .75, -1); P.brows(f, .5); f.parts.head.rotation.x += -.04; blink(f, T0);
    const g = smooth((T0 - 66.2) / .45), out = smooth((T0 - 67.0) / .5), tg = LW(f, .4, .86, .04).lerp(LW(f, .08, 1.2, .31), g).lerp(LW(f, .26, 1.08, .34), out);
    const hp = holdObj(f, 'armR', tg, ph); ph.visible = out > .02; ph.position.add(LW(f, 0, .045, .095).sub(LW(f, 0, 0, 0))); ph.rotation.set(-.4, f.rotation.y, 0);
    K.dolly(cam, k, [-1.25, 1.52, -2.75], [-1.12, 1.52, -2.68], [.7, 1.38, -1.98]); camAlive(cam, T0); } };
} }));
// 23. "Dia tunjuk telefon." — he holds the screen up to Haziq's face
S(st => ({ caption: 'Dia tunjuk telefon.', setup() {
  const scene = boardroom2('day'), cam = K.camera(36), f = firdausAt(scene), tex = vidTex(), ph = phoneUp(tex); scene.add(ph); scene.boss.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); P.reset(f); life(f, T0, { look: 0 }); restArms(f, T0); smirk(f, .7, -1); P.brows(f, .45); blink(f, T0);
    const u = ease((T0 - 67.85) / .7); holdObj(f, 'armR', LW(f, .26, 1.08, .34).lerp(LW(f, .12, 1.36, .46), u), ph); ph.position.add(LW(f, 0, .045, .095).sub(LW(f, 0, 0, 0))); ph.rotation.set(-.4 * (1 - u) - .08 * u, f.rotation.y, 0);
    K.dolly(cam, k, [-.2, 1.48, -3.05], [-.05, 1.5, -2.85], [1.15, 1.45, -1.7]); camAlive(cam, T0); } };
} }));
// 24. "Video malam reunion. Suara aku… ugut nak bunuh dia." — the screen: his own face, his own voice, a line he never said
S(st => ({ caption: 'Video malam reunion.', setup() {
  const scene = boardroom2('day'), cam = K.camera(42), f = firdausAt(scene), tex = vidTex(), ph = phoneUp(tex); scene.add(ph); scene.boss.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Video malam reunion.'], [72.5, 'Suara aku…'], [73.9, 'Suara aku… ugut nak bunuh dia.']]); tex.draw(T0);
    P.reset(f); life(f, T0, { look: 0 }); restArms(f, T0); smirk(f, .7, -1); holdObj(f, 'armR', LW(f, .12, 1.36, .46), ph); ph.position.add(LW(f, 0, .045, .095).sub(LW(f, 0, 0, 0))); ph.rotation.set(-.08, f.rotation.y, 0);
    ph.updateMatrixWorld(true); const c = ph.localToWorld(V3(0, 0, 0)), fw = V3(0, 0, 1).applyQuaternion(ph.getWorldQuaternion(new T.Quaternion())), d = lerp(.34, .23, ease(t / 6.5));
    cam.position.copy(c).addScaledVector(fw, d).add(V3(0, .012, 0)); cam.lookAt(c.clone().add(V3(0, -.045, 0))); camAlive(cam, T0, .35); } };
} }));
// 25. "Ayat yang aku tak pernah cakap." — Haziq: for the first time, the calm cracks
S(st => ({ caption: 'Ayat yang aku tak pernah cakap.', setup() {
  const scene = boardroom2('day'), cam = K.camera(38), h = haziq(); seatBoss(scene, h); haziqLights(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; bossSit(h); life(h, T0, { look: 0 }); deskHands(h, T0, .19); const s = ease((T0 - 76.5) / .6);
    P.brows(h, -.55 * s); h.parts.eyes.forEach(e => e.scale.set(1 + .12 * s, 1 + .18 * s, 1)); h.parts.head.rotation.x += -.04 * s; blink(h, T0, 5);
    K.dolly(cam, k, [.62, 1.56, -1.15], [.54, 1.55, -1.35], [0, 1.42, -2.85]); camAlive(cam, T0, .6); } };
} }));
// 26. "Esok, pukul sembilan. Lembaga pengarah tengok video ni." — phone away; a finger tapping the table, one, two
S(st => ({ caption: '"Esok, pukul sembilan."', setup() {
  const scene = boardroom2('day'), cam = K.camera(40), h = haziq(); seatBoss(scene, h); const f = firdausAt(scene), ph = phoneUp(); scene.add(ph);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Esok, pukul sembilan."'], [81.1, '"Lembaga pengarah tengok<br>video ni."']]);
    if (T0 > 78.7) setT(chip('ESOK · 9:00 PAGI · LEMBAGA PENGARAH', smooth((T0 - 78.75) / .3), 13, '#ff5a4a'), 1);
    bossSit(h); life(h, T0, { look: 0 }); deskHands(h, T0); P.brows(h, -.4); blink(h, T0, 4.5);
    P.reset(f); life(f, T0, { look: 0 }); restArms(f, T0); speak(f, T0, 78.6, 82.7); smirk(f, .6, -1); P.brows(f, .35); blink(f, T0);
    const dn = ease((T0 - 78.4) / .6); holdObj(f, 'armR', LW(f, .12, 1.36, .46).lerp(LW(f, .36, .86, .06), dn), ph); ph.position.add(LW(f, 0, .045 * (1 - dn), .095 * (1 - dn)).sub(LW(f, 0, 0, 0))); ph.rotation.set(-.08 - 1.2 * dn, f.rotation.y, 0); ph.visible = dn < .95;
    const tp = win(T0, 79.0, 82.6, .3, .3), tap = Math.max(0, Math.sin((T0 - 79.4) * 4.2 * PI)) * .022 * win(T0, 79.4, 80.4, .05, .1);
    reach(f, 'armL', LW(f, -.4, .86, .04).lerp(LW(f, -.36, 1.12, .36).add(V3(0, tap, 0)), tp));
    K.dolly(cam, k, [-1.25, 1.52, -2.75], [-1.12, 1.52, -2.68], [.7, 1.38, -1.98]); camAlive(cam, T0); } };
} }));
// 27. "Dia lempar kunci BMW tu balik kat aku." — the key flies, hits the table, slides to Haziq's hand
S(st => ({ caption: 'Dia lempar kunci BMW tu<br>balik kat aku.', setup() {
  const scene = boardroom2('day'), cam = K.camera(58), h = haziq(); seatBoss(scene, h); const f = firdausAt(scene), key = bmwKey(1.9); scene.add(key);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; bossSit(h); life(h, T0, { look: 0 }); deskHands(h, T0); P.brows(h, -.3); blink(h, T0, 4);
    P.reset(f); life(f, T0, { look: 0 }); restArms(f, T0); smirk(f, .55, -1); blink(f, T0);
    const wind = ease((T0 - 83.6) / .45), fl = ease((T0 - 84.05) / .25), rel = 84.3, back = smooth((T0 - 84.6) / .6);
    let tg = LW(f, .4, .86, .04).lerp(LW(f, .4, 1.02, -.08), wind).lerp(LW(f, .22, 1.28, .5), fl); tg.lerp(LW(f, .4, .86, .04), back); const hp = holdObj(f, 'armR', tg, new T.Object3D());
    const L1 = V3(.18, .905, -2.3), L2 = V3(.06, .905, -2.38);
    if (T0 < rel) { key.position.copy(hp).add(V3(0, .02, 0)); key.rotation.set(0, f.rotation.y, PI / 2); }
    else { const R0 = LW(f, .22, 1.3, .5), u = clamp((T0 - rel) / .55); if (u < 1) { key.position.copy(R0.clone().lerp(L1, u)); key.position.y += .32 * 4 * u * (1 - u); key.rotation.set(-PI / 2 * u + 6 * u, 3 * u, 0); }
      else { const v = ease((T0 - rel - .55) / .35); key.position.copy(L1.clone().lerp(L2, v)); key.position.y += .03 * Math.max(0, Math.sin(v * PI)) * (1 - v); key.rotation.set(-PI / 2, 0, .6 - .4 * v); } }
    const jolt = T0 > rel + .55 ? Math.exp(-(T0 - rel - .55) * 16) : 0;
    K.dolly(cam, k, [-1.9, 1.75, .3], [-1.75, 1.72, .1], [.65, 1.1, -2.35]); cam.position.y += jolt * .01; camAlive(cam, T0); } };
} }));
// 28. "Tolong parkingkan… driver." — the line from last night, thrown back; he turns to go
S(st => ({ caption: '"Tolong parkingkan…"', setup() {
  const scene = boardroom2('day'), cam = K.camera(40), f = firdausAt(scene); scene.boss.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, '"Tolong parkingkan…"'], [88.45, '"Tolong parkingkan… driver."']]);
    P.reset(f); life(f, T0, { look: 0 }); restArms(f, T0); speak(f, T0, 86.7, 88.9); const s = ease((T0 - 88.5) / .4); smirk(f, .6 + .3 * s, -1); P.brows(f, .45); f.parts.head.rotation.x += -.04 - .05 * s;
    f.parts.head.rotation.x += .05 * Math.sin(Math.min(1, Math.max(0, T0 - 86.8) / .6) * PI); blink(f, T0, 5);
    K.dolly(cam, k, [.0, 1.6, -3.0], [.12, 1.61, -2.82], [1.3, 1.63, -1.85]); camAlive(cam, T0, .5); } };
} }));
// 29. "Hmm. Tapi yang buat darah aku berhenti… bukan video tu." — Haziq alone with the key; slow push in
S(st => ({ caption: 'Hmm.', setup() {
  const scene = boardroom2('day'), cam = K.camera(32), h = haziq(); seatBoss(scene, h); haziqLights(scene); const key = bmwKey(1.9); scene.add(key); key.position.set(.06, .905, -2.38); key.rotation.set(-PI / 2, 0, .2);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Hmm.'], [90.35, 'Tapi yang buat darah aku berhenti…'], [92.15, 'Tapi yang buat darah aku berhenti…<br>bukan video tu.']]);
    bossSit(h); life(h, T0, { look: 0 }); reach(h, 'armL', V3(-.21, .983, -2.47)); reach(h, 'armR', V3(.16, .983, -2.45));
    h.parts.head.rotation.x += .22 * (1 - smooth((T0 - 91.6) / .8)); const hm = win(T0, 89.15, 90.25, .1, .2); h.parts.mouth.scale.set(.9, 1 + .3 * hm, 1); P.brows(h, -.3); blink(h, T0, 4);
    K.dolly(cam, k, [.9, 1.65, -.8], [.58, 1.6, -1.3], [0, 1.25, -2.7]); camAlive(cam, T0, .6); } };
} }));
// 30. "Masa dia keluar," — Firdaus walks to the glass door; Rina goes ahead of him
S(st => ({ caption: 'Masa dia keluar,', setup() {
  const scene = boardroom2('day'), cam = K.camera(38), h = haziq(); seatBoss(scene, h); const f = firdaus(), r = rina(), tb = tablet(); scene.add(f, r, tb); tb.rotation.order = 'YXZ';
  return { scene, camera: cam, update(t, k) { const T0 = st + t; bossSit(h); life(h, T0, { look: 0 }); deskHands(h, T0); blink(h, T0); lookAt(h, V3(1.6, 1.5, 0), .5);
    const wk = clamp((T0 - 94.2) / 2.6), e = ease(wk), p0 = V3(FZ[0], 0, FZ[1]), p1 = V3(1.72, 0, -.2), p2 = V3(1.74, 0, 1.6);
    const pos = e < .4 ? p0.clone().lerp(p1, e / .4) : p1.clone().lerp(p2, (e - .4) / .6); P.reset(f); at(f, pos.x, pos.z); f.rotation.y = e < .1 ? lerp(yawTo(f, 0, -2.9), yawTo(f, 1.74, 3.9), e / .1) : yawTo(f, 1.74, 3.9);
    life(f, T0, { look: 0 }); restArms(f, T0); walkBy(f, (e < .4 ? p0.distanceTo(p1) * e / .4 : p0.distanceTo(p1) + p1.distanceTo(p2) * (e - .4) / .6), .36, wk > 0 && wk < 1 ? 1 : 0); smirk(f, .6, -1);
    const rk = clamp((T0 - 94.3) / 2.3), re = ease(rk), R1 = V3(1.603, 0, 3.622); P.reset(r); at(r, lerp(RZ[0], R1.x, re), lerp(RZ[1], R1.z, re)); r.rotation.y = rk < .08 ? lerp(yawTo(r, 0, -2.9), yawTo(r, R1.x, R1.z), rk / .08) : rk < .85 ? yawTo(r, R1.x, R1.z) : lerp(yawTo(r, R1.x, R1.z), PI / 2, (rk - .85) / .15);
    life(r, T0, { look: 0 }); restArms(r, T0); walkBy(r, re * Math.hypot(RZ[0] - R1.x, RZ[1] - R1.z), .3, rk > 0 && rk < 1 ? 1 : 0); holdObj(r, 'armR', LW(r, .1, 1.0, .27), tb, LW(r, 0, .07, .1).sub(LW(r, 0, 0, 0))); tb.rotation.set(-.35, r.rotation.y, 0); if (rk >= 1) reach(r, 'armL', handleAt(scene, 0)); blink(r, T0);
    K.dolly(cam, k, [-.9, 1.72, -2.55], [-.8, 1.7, -2.45], [1.5, 1.25, 1.2]); camAlive(cam, T0); } };
} }));
// door handle on the room side (world), for a door opened to angle a
const handleAt = (scene, a) => { scene.door.rotation.y = a; scene.door.updateMatrixWorld(true); return scene.door.localToWorld(V3(.86, 1.05, -.13)); };
/** Rina pulls the glass door open with her left hand, stepping back as it swings toward her; tablet in the right */
function rinaDoor(scene, r, tb, T0, a) { tb.rotation.order = 'YXZ'; const H = handleAt(scene, a); P.reset(r); at(r, H.x - .38, H.z - .2); r.rotation.y = PI / 2; life(r, T0, { look: 0 }); restArms(r, T0);
  reach(r, 'armL', H); holdObj(r, 'armR', LW(r, .1, 1.0, .27), tb, LW(r, 0, .07, .1).sub(LW(r, 0, 0, 0))); tb.rotation.set(-.35, r.rotation.y, 0); return H; }
// 31. "setiausaha aku bukakan pintu untuk dia." — she holds the door; he walks out past her
S(st => ({ caption: 'Setiausaha aku bukakan pintu<br>untuk dia.', setup() {
  const scene = boardroom2('day'), cam = K.camera(40), f = firdaus(), r = rina(), tb = tablet(); scene.add(f, r, tb); tb.rotation.order = 'YXZ';
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const a = lerp(.3, 1.5, ease((T0 - 96.65) / 1.3)); rinaDoor(scene, r, tb, T0, a); lookAt(r, LW(f, 0, 1.6, 0), .55); r.parts.head.rotation.x += .1 * win(T0, 97.6, 98.6, .3, .3); blink(r, T0);
    const wk = clamp((T0 - 96.6) / 2.2), e = ease(wk), z = lerp(1.6, 5.0, wk), x = lerp(1.74, 1.86, smooth((z - 1.6) / .8)) - .14 * smooth((z - 3.7) / .5); P.reset(f); at(f, x, z); f.rotation.y = 0; life(f, T0, { look: 0 }); restArms(f, T0, .03); walkBy(f, z - 1.6, .3, 1); smirk(f, .6, -1); lookAt(f, LW(r, 0, 1.55, 0), .4 * win(T0, 97.0, 98.0, .3, .3));
    K.dolly(cam, k, [.1, 1.62, .2], [.2, 1.6, .45], [1.4, 1.3, 3.8]); camAlive(cam, T0); } };
} }));
// 32. "Dan senyum." — through the glass: Rina watches him go, and smiles
S(st => ({ caption: 'Dan senyum.', setup() {
  const scene = boardroom2('day'), cam = K.camera(38), r = rina(), tb = tablet(); scene.add(r, tb); tb.rotation.order = 'YXZ';
  return { scene, camera: cam, update(t, k) { const T0 = st + t; rinaDoor(scene, r, tb, T0, 1.5); lookAt(r, V3(1.9, 1.55, 6.2), .85);
    const s = ease((T0 - 98.85) / .9); smirk(r, .8 * s, 1); r.parts.eyes.forEach(e => e.scale.y *= 1 - .15 * s); P.brows(r, .15 * s); blink(r, T0, 6);
    K.dolly(cam, k, [1.95, 1.62, 5.75], [1.85, 1.61, 5.45], [.95, 1.55, 3.2]); camAlive(cam, T0, .5); } };
} }));
// 33. "Aku baru sedar…" — Haziq, very close: it lands
S(st => ({ caption: 'Aku baru sedar…', setup() {
  const scene = boardroom2('day'), cam = K.camera(34), h = haziq(); seatBoss(scene, h); haziqLights(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; bossSit(h); life(h, T0, { look: 0, breath: .4 }); deskHands(h, T0, .19); lookAt(h, V3(1.2, 1.4, 3.8), .35);
    const s = ease((T0 - 101.0) / .5); P.brows(h, -.2 - .5 * s); h.parts.eyes.forEach(e => e.scale.set(1 + .14 * s, 1 + .22 * s, 1));
    K.dolly(cam, k, [.5, 1.56, -1.3], [.42, 1.55, -1.52], [0, 1.44, -2.85]); camAlive(cam, T0, .5); } };
} }));
// 34. "…siapa yang edit suara aku dalam video tu." — the tablet in her hand: an audio editor, his voice cut to pieces
S(st => ({ caption: 'Siapa yang edit suara aku<br>dalam video tu.', setup() {
  const scene = boardroom2('day'), cam = K.camera(32), r = rina(), tex = editTex(), tb = new T.Group(); scene.add(r, tb); tb.rotation.order = 'YXZ';
  tb.add(box(.2, .28, .012, 0x16181c, 0, 0, 0, { roughness: .3, metalness: .4 })); const scr = new T.Mesh(new T.PlaneGeometry(.18, .26), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.z = .0065; tb.add(scr);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; tex.draw(T0); rinaDoor(scene, r, tb, T0, 1.5); holdObj(r, 'armR', LW(r, .2, 1.12, .3), tb, LW(r, 0, .07, .1).sub(LW(r, 0, 0, 0))); tb.rotation.set(-.3, r.rotation.y, 0); lookAt(r, V3(1.9, 1.55, 6.2), .6); blink(r, T0);
    tb.updateMatrixWorld(true); const c = tb.localToWorld(V3(0, 0, 0)), fw = V3(0, 0, 1).applyQuaternion(tb.getWorldQuaternion(new T.Quaternion())), d = lerp(.66, .5, ease(t / 3.4));
    cam.position.copy(c).addScaledVector(fw, d).add(V3(0, .03, -.05)); cam.lookAt(c.clone().add(V3(0, -.03, 0))); camAlive(cam, T0, .3); } };
} }));
// 35. "Sejak bila… dia kerja untuk Firdaus?" — from Haziq's chair: she lets the door swing shut, glances back through the glass, smiles. Black.
S(st => ({ caption: 'Sejak bila…', setup() {
  const scene = boardroom2('day'), cam = K.camera(32), h = haziq(); seatBoss(scene, h); const r = rina(), tb = tablet(); scene.add(r, tb); tb.rotation.order = 'YXZ';
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Sejak bila…'], [106.6, 'Sejak bila… dia kerja untuk Firdaus?'], [109.35, '']]);
    bossSit(h); life(h, T0, { look: 0 }); deskHands(h, T0);
    const wk = clamp((T0 - 105.5) / 1.6), e = ease(wk), A = V3(.751, 0, 3.134), M = V3(1.72, 0, 3.9), B2 = V3(1.85, 0, 5.05);
    const pos = e < .45 ? A.clone().lerp(M, e / .45) : M.clone().lerp(B2, (e - .45) / .55); P.reset(r); at(r, pos.x, pos.z); r.rotation.y = e < .2 ? lerp(PI / 2, yawTo(r, 1.85, 5.05), e / .2) : yawTo(r, 1.85, 5.05);
    life(r, T0, { look: 0 }); restArms(r, T0); walkBy(r, e * (A.distanceTo(M) + M.distanceTo(B2)), .3, wk > 0 && wk < 1 ? 1 : 0); holdObj(r, 'armR', LW(r, .1, 1.0, .27), tb, LW(r, 0, .07, .1).sub(LW(r, 0, 0, 0))); tb.rotation.set(-.35, r.rotation.y, 0);
    scene.door.rotation.y = 1.5 * (1 - ease((T0 - 106.5) / 1.1));
    const lb = ease((T0 - 107.15) / .8); r.rotation.y += 1.9 * lb; lookAt(r, V3(0, 1.75, -2.8), .9 * lb, 1.2); smirk(r, .75 * smooth((T0 - 107.7) / .6), 1); blink(r, T0, 6);
    const blk = smooth((T0 - 109.25) / .1); document.getElementById('c').style.filter = `brightness(${1 - blk})`;
    if (T0 > 109.6) setT(`<div style="position:absolute;top:44%;left:0;right:0;opacity:${smooth((T0 - 109.6) / .5)}"><div style="font-size:.62em;letter-spacing:.4em;color:#f6f0e2">BERSAMBUNG…</div></div>`, 1);
    K.dolly(cam, k, [.3, 1.5, -2.2], [.45, 1.5, -1.6], [1.6, 1.45, 4.6]); camAlive(cam, T0, .4); } };
} }));
