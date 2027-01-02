// ================= Menantu Yang Dihina — Episod 5: sets and props =================
// New sets: the surau car park at subuh (dawn), the balai polis in the morning. Mak's dining room gets Izzah's bedroom door.
// Props: the pendrive, the SIM card, phone screens (Kak Ira's photo of Arif at the printer, Mak's and Arif's messages, the unanswered call).
// References: REFERENCES.md.

/** Kak Ira at subuh: the same face and build (arifWife's seed), a black tudung and a dark kurung, no brooch */
function iraBlack() { const p = xLady({ seed: 5, drape: 0x141418, top: 0x22222a, brooch: false, lip: 0xa84a58 }); p.name = 'Kak Ira'; return p; }

// ---------- text helpers for signs ----------
function signTex(w, h, bg, fg, lines, o = {}) { return canvasTex(w, h, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); if (o.border) { c.strokeStyle = o.border; c.lineWidth = H * .05; c.strokeRect(H * .04, H * .04, W - H * .08, H * .08 > 0 ? H - H * .08 : H); }
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; lines.forEach(([s, size, y, wt]) => { c.font = `${wt || 900} ${size * H}px Inter, "Liberation Sans", Arial`; c.fillText(s, (o.cx ?? .5) * W, y * H); }); }); }
function crestTex() { return canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2a6a'; c.beginPath(); c.arc(w / 2, h / 2, 120, 0, 7); c.fill(); c.strokeStyle = '#e8c040'; c.lineWidth = 12; c.beginPath(); c.arc(w / 2, h / 2, 104, 0, 7); c.stroke();
  c.fillStyle = '#e8c040'; c.beginPath(); c.moveTo(128, 52); c.lineTo(150, 118); c.lineTo(212, 122); c.lineTo(160, 160); c.lineTo(176, 214); c.lineTo(128, 182); c.lineTo(80, 214); c.lineTo(96, 160); c.lineTo(44, 122); c.lineTo(106, 118); c.closePath(); c.fill();
  c.fillStyle = '#1a2a6a'; c.beginPath(); c.arc(128, 142, 26, 0, 7); c.fill(); }); }
function jalurTex() { return canvasTex(256, 128, (c, w, h) => { for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#cc0001'; c.fillRect(0, i * h / 14, w, h / 14 + 1); } c.fillStyle = '#010066'; c.fillRect(0, 0, w * .5, h * 8 / 14);
  c.fillStyle = '#ffcc00'; c.beginPath(); c.arc(w * .2, h * .29, h * .2, 0, 7); c.fill(); c.fillStyle = '#010066'; c.beginPath(); c.arc(w * .235, h * .29, h * .17, 0, 7); c.fill(); c.fillStyle = '#ffcc00'; c.beginPath();
  for (let k = 0; k < 28; k++) { const a = k * PI / 14 - PI / 2, r = k % 2 ? h * .06 : h * .15; c.lineTo(w * .36 + Math.cos(a) * r, h * .29 + Math.sin(a) * r); } c.fill(); }); }
function flagPole(scene, x, z, tex, h = 6) { scene.add(cyl(.04, .05, h, 0xd8dce0, x, h / 2, z, 10, { metalness: .8, roughness: .3 })); const fl = new T.Mesh(new T.PlaneGeometry(1.2, .6, 12, 1), new T.MeshStandardMaterial({ map: tex, side: T.DoubleSide, roughness: .8 }));
  const p = fl.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + .6) / 1.2; p.setZ(i, Math.sin(u * 5) * .06 * u); } fl.geometry.computeVertexNormals(); fl.position.set(x + .62, h - .4, z); scene.add(fl); return fl; }
function skyDawn(w = 64, h = 256) { return canvasTex(w, h, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0e1a3a'); gr.addColorStop(.45, '#2a3a6a'); gr.addColorStop(.7, '#8a6a8a'); gr.addColorStop(.86, '#e89a6a'); gr.addColorStop(1, '#f4c890'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffffff'; const r = rng(3); for (let i = 0; i < 40; i++) { g.globalAlpha = .3 + r() * .6; g.fillRect(r() * W, r() * H * .4, 1, 1); } g.globalAlpha = 1; }); }
function treeBlob(scene, x, z, s = 1, col = 0x1e2a22) { const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); g.add(cyl(.09, .13, 2.2, 0x3a2e24, 0, 1.1, 0, 8));
  for (const [dx, dy, dz, r] of [[0, 2.6, 0, .9], [.5, 2.3, .2, .65], [-.5, 2.35, -.1, .7], [0, 3.1, .1, .6]]) g.add(K.mesh(new T.IcosahedronGeometry(r, 1), K.mat(col, { roughness: .95, flatShading: true }), dx, dy, dz)); return g; }
function palmTree(scene, x, z, s = 1) { const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); for (let i = 0; i < 8; i++) g.add(cyl(.12 - i * .006, .13 - i * .006, .6, 0x5a4a3a, Math.sin(i * .25) * .1, .3 + i * .6, 0, 8));
  for (let i = 0; i < 9; i++) { const f = K.mesh(new T.BoxGeometry(1.8, .02, .32), K.mat(0x1e3a24, { roughness: .9 }), 0, 0, 0); f.geometry.translate(.9, 0, 0); f.position.set(.1, 4.9, 0); f.rotation.set(0, i * PI * 2 / 9, -.35 - (i % 2) * .2); g.add(f); } return g; }

// ---------- the surau car park at subuh ----------
// references: a single-storey surau, white walls with green trim, a green pitched roof with a small dome and crescent finial,
// a lit veranda (fluorescent tubes), the shoe rack and sandals, the tiled ablution taps along the side, a green name board,
// sodium street lamps over a lined asphalt car park, a few cars, trees and palms against a deep-blue-to-orange dawn sky
function surauDawn() {
  const scene = new T.Scene(); scene.background = skyDawn(); scene.fog = new T.Fog(0x3a3a5a, 14, 46);
  scene.add(new T.HemisphereLight(0x6a7aaa, 0x2a2024, .55)); scene.add(new T.AmbientLight(0x30385a, .22));
  const moon = new T.DirectionalLight(0x9ab0e0, .8); moon.position.set(-6, 8, -4); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 }); scene.add(moon);
  const dawn = new T.DirectionalLight(0xffa870, .55); dawn.position.set(8, 1.5, -10); scene.add(dawn);
  // the asphalt and the bays (white lines), a kerb, a grass verge
  const asp = K.mesh(new T.PlaneGeometry(30, 24), new T.MeshStandardMaterial({ map: texRep(canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#2a2a2e'; c.fillRect(0, 0, w, h); const r = rng(8); for (let i = 0; i < 4000; i++) { c.fillStyle = r() < .5 ? '#34343a' : '#202024'; c.fillRect(r() * w, r() * h, 2, 2); } }), 8, 6), roughness: .85 }));
  asp.rotation.x = -PI / 2; asp.receiveShadow = true; scene.add(asp);
  for (let i = -3; i <= 4; i++) scene.add(box(.08, .005, 2.4, 0xe8e8e2, i * 2.5 - .8, .006, 1.2, { roughness: .7 }));
  scene.add(box(20, .005, .1, 0xe8e8e2, 1, .006, 2.45));
  scene.add(box(24, .15, .3, 0xb8b4aa, 0, .075, -4.2)); const gr = K.mesh(new T.PlaneGeometry(24, 3), K.mat(0x2a3a26, { roughness: 1 }), 0, .02, -5.8); gr.rotation.x = -PI / 2; scene.add(gr);
  // the surau: behind the car park (z -6..-11), facing +z
  const S = new T.Group(); S.position.set(-1.5, 0, -8.5); scene.add(S); scene.surau = S;
  const WH = 0xeeeae0, GRN = 0x1e6a46;
  S.add(box(9, .35, 5.4, 0xc8c4b8, 0, .175, 0)); S.add(box(8.6, 2.8, 4.6, WH, 0, 1.75, -.4, { roughness: .85 }));
  S.add(box(8.8, .22, .1, GRN, 0, 3.1, 1.9)); S.add(box(8.8, .12, .1, GRN, 0, .5, 1.93));
  // the veranda: a slab roof on columns, lit from under by tubes
  S.add(box(9.2, .16, 1.6, WH, 0, 3.0, 2.5)); for (const x of [-4.3, -2.1, 0, 2.1, 4.3]) S.add(box(.22, 2.65, .22, WH, x, 1.67, 3.15));
  for (const x of [-3, 0, 3]) { S.add(K.mesh(new T.BoxGeometry(1.1, .04, .08), new T.MeshBasicMaterial({ color: 0xeaf4ff, toneMapped: false }), x, 2.9, 2.5)); const l = new T.PointLight(0xdfeeff, 3.2, 6, 1.6); l.position.set(x, 2.7, 2.6); S.add(l); }
  // the pitched green roof, a small dome with a crescent finial over the entrance
  { const rf = new T.Mesh(new T.CylinderGeometry(.01, 3.3, 1.5, 4, 1), K.mat(GRN, { roughness: .55, flatShading: true })); rf.rotation.y = PI / 4; rf.scale.set(1.9, 1, 1.05); rf.position.set(0, 3.95, -.4); S.add(rf);
    const dm = K.mesh(new T.SphereGeometry(.7, 24, 12, 0, PI * 2, 0, PI / 2), K.mat(0x2a8a5a, { roughness: .35, metalness: .3 }), 0, 4.55, -.4); S.add(dm); S.add(cyl(.72, .72, .4, WH, 0, 4.4, -.4, 24));
    S.add(cyl(.025, .025, .5, 0xd8b040, 0, 5.4, -.4, 8, { metalness: .8 })); const cr = K.mesh(new T.TorusGeometry(.14, .03, 8, 24, PI * 1.5), K.mat(0xe8c040, { metalness: .8, roughness: .3 }), 0, 5.75, -.4); cr.rotation.z = -PI * .4; S.add(cr); }
  // doors and windows: tall arched-top windows (warm inside), double doors open onto the lit prayer hall
  const WIN = new T.MeshBasicMaterial({ color: 0xffe2b0, toneMapped: false });
  for (const x of [-3.4, -2.2, 2.2, 3.4]) { S.add(K.mesh(new T.PlaneGeometry(.7, 1.4), WIN, x, 1.75, 1.92)); S.add(K.mesh(new T.CircleGeometry(.35, 16, 0, PI), WIN, x, 2.45, 1.92)); S.add(box(.04, 1.4, .02, GRN, x, 1.75, 1.93)); }
  S.add(K.mesh(new T.PlaneGeometry(1.6, 2.2), WIN, 0, 1.45, 1.92)); S.add(box(.08, 2.2, .06, 0x6a4a2a, -.8, 1.45, 1.95)); S.add(box(.08, 2.2, .06, 0x6a4a2a, .8, 1.45, 1.95));
  { const l = new T.PointLight(0xffd8a0, 2.2, 5, 1.6); l.position.set(0, 1.6, 2.6); S.add(l); }
  // the name board over the door
  const nb = K.mesh(new T.PlaneGeometry(3.4, .6), new T.MeshStandardMaterial({ map: signTex(1024, 180, '#1e6a46', '#f6f0d8', [['SURAU AN-NUR', .5, .42], ['TAMAN SERI MELATI', .2, .82, 600]]), roughness: .5, emissive: 0x0a2a1a, emissiveIntensity: .4 }), 0, 3.42, 1.98); S.add(nb);
  // the shoe rack and sandals along the veranda edge
  { const rk = new T.Group(); rk.position.set(-2.8, 0, 2.9); S.add(rk); for (const y of [.35, .7]) rk.add(box(1.6, .03, .35, 0x6a4a2a, 0, y + .35, 0)); for (const x of [-.78, .78]) rk.add(box(.04, 1.1, .35, 0x6a4a2a, x, .9, 0));
    const r = rng(4); for (let i = 0; i < 7; i++) rk.add(box(.1, .025, .26, pick(r, [0x1a1a1a, 0x3a2a1a, 0x2a3a6a, 0x6a1a1a]), -.65 + i * .21, .73 + (i % 2) * .35, 0));
    for (let i = 0; i < 6; i++) S.add(box(.1, .02, .25, pick(r, [0x1a1a1a, 0x5a3a22, 0x2a2a6a]), -1.3 + i * .32 + r() * .1, .37, 3.05 + r() * .2)); }
  // the ablution place on the right side: a tiled trough, a row of taps, a low wall, a tube light
  { const A = new T.Group(); A.position.set(5.2, 0, .2); S.add(A); A.add(box(.5, .7, 3.2, 0xd8d8d4, 0, .35, 0)); A.add(box(.1, 1.4, 3.2, 0xe8eef0, .25, 1.05, 0));
    for (let i = 0; i < 6; i++) { A.add(cyl(.012, .012, .12, 0xc8ccd2, .18, 1.02, -1.3 + i * .52, 8, { metalness: .9 })); A.add(box(.08, .015, .015, 0xc8ccd2, .14, 1.07, -1.3 + i * .52, { metalness: .9 })); }
    A.add(K.mesh(new T.BoxGeometry(.04, .04, 1.1), new T.MeshBasicMaterial({ color: 0xeaf4ff, toneMapped: false }), .2, 2.1, 0)); const l = new T.PointLight(0xdfeeff, 1.6, 3.5, 1.6); l.position.set(0, 1.9, 0); A.add(l); }
  // a speaker horn on a short pole, a notice board, a donation box by the door
  S.add(cyl(.05, .05, 3, 0x8a8e94, 4.5, 4.4, -1.6, 8)); S.add(K.mesh(new T.CylinderGeometry(.18, .06, .3, 12, 1, true), K.mat(0xd8dce0, { side: T.DoubleSide, metalness: .5 }), 4.5, 5.6, -1.45));
  S.add(box(.9, .7, .05, 0x2a3a4a, 3.3, 1.6, 2.98)); S.add(box(.8, .6, .02, 0xd8c8a0, 3.3, 1.6, 3.01)); S.add(box(.3, .45, .25, 0x2a6a4a, 1.2, .6, 3.1));
  texWalk(S, (o, c, g, ty) => { if (ty === 'BoxGeometry' && c === WH && g.height > 2) texOn(o, PR.plasterHD('su', '#eeeae0'), Math.max(g.width, g.depth) / 3, g.height / 3, 0xf6f4ee); });
  // street lamps (sodium) along the car park, the fence and the trees, a palm by the gate
  streetLamp(scene, 7.5, 3.8, 0xffa24a, 10); streetLamp(scene, -6.5, 3.8, 0xffa24a, 10); streetLamp(scene, 1.9, 6.2, 0xffb060, 7);
  { const f = new T.PointLight(0xb8c8ff, 2.2, 6, 1.6); f.position.set(.2, 2.2, 6.2); scene.add(f); }
  for (let x = -12; x <= 12; x += 2.2) scene.add(box(.05, 1.2, .05, 0x2a2e32, x, .6, -4.6)); scene.add(box(24, .04, .04, 0x2a2e32, 0, 1.15, -4.6)); scene.add(box(24, .04, .04, 0x2a2e32, 0, .55, -4.6));
  treeBlob(scene, -8, -7, 1.2); treeBlob(scene, 7, -10, 1.4); treeBlob(scene, -11, -12, 1.6); palmTree(scene, 4.8, -5.2, .9); palmTree(scene, -5.5, -5.4, 1);
  // the houses across, dark, a few lit windows
  for (let i = 0; i < 6; i++) { const x = -14 + i * 5.5; scene.add(box(4.6, 3.2, 4, 0x3a3a44, x, 1.6, -17)); const rf = K.mesh(new T.ConeGeometry(3.4, 1.2, 4), K.mat(0x2a2024, { flatShading: true }), x, 3.8, -17); rf.rotation.y = PI / 4; rf.scale.set(1, 1, .85); scene.add(rf);
    if (i % 2) scene.add(K.mesh(new T.PlaneGeometry(.6, .6), new T.MeshBasicMaterial({ color: 0xffd8a0, toneMapped: false }), x + .8, 1.8, -14.99)); }
  // cars: my Myvi (grey) in bay 2, a white Myvi (Kak Ira's) in bay 4, a dark car at the end
  const c1 = myvi(0xa8acb2, false); c1.position.set(-1.9, 0, 1.2); c1.rotation.y = PI; scene.add(c1); scene.myCar = c1;
  const c2 = myvi(0xf2f2ee, false); c2.position.set(3.1, 0, 1.2); c2.rotation.y = PI; scene.add(c2); scene.iraCar = c2;
  const c3 = myvi(0x2a2e3a, false); c3.position.set(8.1, 0, 1.2); c3.rotation.y = PI; scene.add(c3);
  return scene; }

// ---------- the balai polis, 9:50 in the morning ----------
// references: a white two-storey station with a deep-blue fascia band and white BALAI POLIS letters, the PDRM crest, a blue
// lamp box reading POLIS, glass doors up a few steps with a steel rail, flagpoles (Jalur Gemilang, the police flag), a patrol car
// (white with the blue-and-red band), kerbs painted, a guard post and a boom gate, a low fence
function balaiDay() {
  const scene = new T.Scene(); scene.background = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6f9ed2'); gr.addColorStop(.6, '#c8dcee'); gr.addColorStop(1, '#eef0e6'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new T.Fog(0xdde6ee, 20, 60);
  scene.add(new T.HemisphereLight(0xe8f0ff, 0x6a6050, 1.2)); scene.add(new T.AmbientLight(0xfff4e6, .3));
  const sun = new T.DirectionalLight(0xfff0dc, 2.8); sun.position.set(6, 9, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 }); scene.add(sun);
  const asp = K.mesh(new T.PlaneGeometry(40, 30), new T.MeshStandardMaterial({ map: texRep(canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#5a5a5e'; c.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 4000; i++) { c.fillStyle = r() < .5 ? '#66666a' : '#4e4e52'; c.fillRect(r() * w, r() * h, 2, 2); } }), 10, 8), roughness: .85 }));
  asp.rotation.x = -PI / 2; asp.receiveShadow = true; scene.add(asp);
  // the forecourt paving in front of the building, the painted kerb (black-white)
  const pv = K.mesh(new T.PlaneGeometry(14, 4), new T.MeshStandardMaterial({ roughness: .7 }), 0, .012, -3.2); pv.rotation.x = -PI / 2; scene.add(pv); texOn(pv, PR.cobbleHD(), 5, 1.5, 0xd8d0c4);
  for (let i = 0; i < 28; i++) scene.add(box(.5, .14, .2, i % 2 ? 0x1a1a1a : 0xf2f2ee, -7 + i * .5 + .25, .07, -1.15));
  // the building: z -5.5 .. -10, facing +z
  const B = new T.Group(); B.position.set(0, 0, -7.5); scene.add(B); scene.balai = B;
  const WH = 0xf0eee8, NAVY = 0x16245a;
  B.add(box(14, 6.4, 4.5, WH, 0, 3.2, 0, { roughness: .8 })); B.add(box(14.4, .3, 4.9, 0xd8d6d0, 0, 6.5, 0));
  B.add(box(14.2, 1.1, .12, NAVY, 0, 5.55, 2.3)); B.add(box(14.2, .12, .14, 0xe8c040, 0, 4.95, 2.3));
  const sg = K.mesh(new T.PlaneGeometry(7.6, .8), new T.MeshStandardMaterial({ map: signTex(1400, 150, '#16245a', '#ffffff', [['BALAI POLIS SERI MELATI', .62, .54]]), roughness: .5, emissive: 0x0a1030, emissiveIntensity: .3 }), .8, 5.55, 2.37); B.add(sg);
  const cr = K.mesh(new T.CircleGeometry(.5, 32), new T.MeshStandardMaterial({ map: crestTex(), roughness: .4 }), -4.2, 5.55, 2.38); B.add(cr);
  // a blue band at ground floor height, the windows (dark glass, blinds), the entrance porch and glass doors up three steps
  B.add(box(14.2, .25, .1, NAVY, 0, 2.95, 2.29));
  const GL = K.mat(0x2a3a4a, { roughness: .08, metalness: .6 });
  for (const x of [-5.6, -4, 4, 5.6]) for (const y of [1.6, 4.1]) { B.add(box(1.2, 1.2, .06, 0x1a2230, x, y, 2.26, { roughness: .1, metalness: .5 })); for (let k = 0; k < 6; k++) B.add(box(1.1, .02, .02, 0xd8dce0, x, y - .5 + k * .2, 2.3)); }
  for (const x of [-1.6, 1.6, -.6, .6]) if (Math.abs(x) > 1) B.add(box(1.0, 1.2, .06, 0x1a2230, x * 1.5, 4.1, 2.26, { roughness: .1, metalness: .5 }));
  B.add(box(4.2, .2, 2.2, WH, 0, 3.4, 3.3)); for (const x of [-1.9, 1.9]) B.add(box(.3, 3.3, .3, WH, x, 1.65, 4.2));
  for (let i = 0; i < 3; i++) B.add(box(3.6, .16, .4, 0xc8c4bc, 0, .08 + i * .16, 3.9 - i * .35));
  B.add(box(4.0, .48, 1.15, 0xc8c4bc, 0, .24, 2.88));   // the porch slab at the top of the steps
  B.add(box(2.4, 2.4, .06, 0x1a2230, 0, 1.68, 2.3, { roughness: .05, metalness: .6 })); B.add(box(.05, 2.4, .08, 0xc8ccd2, 0, 1.68, 2.34, { metalness: .9 })); B.add(box(2.5, .08, .08, 0xc8ccd2, 0, 2.9, 2.34, { metalness: .9 }));
  scene.doorZ = -7.5 + 2.3;
  for (const s of [-1, 1]) { B.add(cyl(.025, .025, .9, 0xc8ccd2, s * 1.5, .95, 3.5, 8, { metalness: .9 })); B.add(cyl(.025, .025, .9, 0xc8ccd2, s * 1.5, .95, 4.1, 8, { metalness: .9 })); const rl = cyl(.025, .025, .7, 0xc8ccd2, s * 1.5, 1.4, 3.8, 8, { metalness: .9 }); rl.rotation.x = PI / 2; B.add(rl); }
  // the blue POLIS lamp box over the porch
  { const lb = new T.Group(); lb.position.set(0, 3.75, 4.3); B.add(lb); lb.add(box(1.3, .42, .3, 0x1a2a6a)); const f = K.mesh(new T.PlaneGeometry(1.2, .34), new T.MeshBasicMaterial({ map: signTex(512, 140, '#2a4ab8', '#ffffff', [['POLIS', .7, .55]]), toneMapped: false }), 0, 0, .16); lb.add(f); }
  // flagpoles: Jalur Gemilang and the police flag (blue with the crest)
  flagPole(scene, -6.2, -2.4, jalurTex(), 6.5); flagPole(scene, -4.9, -2.4, canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#16245a'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8c040'; c.beginPath(); c.arc(w / 2, h / 2, 40, 0, 7); c.fill(); c.fillStyle = '#c8202a'; c.fillRect(0, h - 14, w, 14); }), 6);
  // the guard post and boom gate at the right, a low fence with blue rails
  { const gp = new T.Group(); gp.position.set(7.8, 0, 1.5); scene.add(gp); gp.add(box(1.4, 2.5, 1.4, WH, 0, 1.25, 0)); gp.add(box(1.6, .15, 1.6, NAVY, 0, 2.55, 0)); gp.add(box(1.0, .8, .04, 0x1a2230, 0, 1.6, .71, { roughness: .1, metalness: .5 }));
    gp.add(box(.3, 1.0, .3, 0xd8d8d4, -1.0, .5, 1.0)); const bm = box(3.4, .08, .08, 0xf2f2ee, -2.7, .95, 1.0); gp.add(bm); for (let i = 0; i < 4; i++) gp.add(box(.35, .085, .085, 0xd82a2a, -1.5 - i * .8, .95, 1.0)); }
  for (let x = -12; x <= 5.5; x += 2) { scene.add(box(.08, 1.1, .08, 0xf0eee8, x, .55, 2.2)); } scene.add(box(17.6, .06, .06, NAVY, -3.2, 1.0, 2.2)); scene.add(box(17.6, .06, .06, NAVY, -3.2, .6, 2.2));
  // the patrol car (a white car with the blue band and POLIS), a second civilian car
  { const pc = bmw5(0xf4f4f2, true); pc.position.set(4.6, 0, -1.8); pc.rotation.y = -PI / 2; scene.add(pc); scene.patrol = pc;
    const band = new T.Mesh(new T.PlaneGeometry(3.6, .22), new T.MeshStandardMaterial({ map: canvasTex(512, 32, (c, w, h) => { c.fillStyle = '#16245a'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8202a'; c.fillRect(0, h * .7, w, h * .3); c.fillStyle = '#fff'; c.font = '900 22px Arial'; c.fillText('POLIS', w * .42, h * .62); }), roughness: .4 }));
    band.position.set(4.6, .72, -.85); scene.add(band); const lb = box(.9, .1, .22, 0x1a1a1a, 4.6, 1.52, -1.8); scene.add(lb); scene.add(box(.4, .09, .2, 0x2a4ad8, 4.4, 1.6, -1.8)); scene.add(box(.4, .09, .2, 0xd82a2a, 4.82, 1.6, -1.8)); }
  const mc = myvi(0xa8acb2, false); mc.position.set(-3.5, 0, 3.6); mc.rotation.y = -PI / 2 + .05; scene.add(mc); scene.myCar = mc;
  streetLamp(scene, -9, 3.6, 0xfff0d8, 0); treeBlob(scene, -10, -4, 1.4, 0x3a5a32); treeBlob(scene, 10.5, -5, 1.6, 0x3a5a32); palmTree(scene, 8.5, -4, 1.0);
  texWalk(B, (o, c, g, ty) => { if (ty === 'BoxGeometry' && c === WH && g.height > 3) texOn(o, PR.plasterHD('bp', '#f0eee8'), Math.max(g.width, g.depth) / 3, g.height / 3, 0xf8f6f0); });
  return scene; }

// ---------- Mak's dining room (day) with Izzah's bedroom door on the back wall ----------
const LW2 = (o, x, y, z) => { o.updateMatrixWorld(true); return o.localToWorld(V3(x, y, z)); };
function makDay5() { const scene = makDay(); scene.sheets.forEach(s => s.visible = false); scene.pen.visible = false; scene.file.visible = false;
  // Izzah's bedroom door on the left wall (x -4.14, z -.15), facing the dining room: frame, a hinged leaf (pivot at its edge), a handle; dark room behind
  const D = new T.Group(); D.position.set(-4.13, 0, -.15); D.rotation.y = PI / 2; scene.add(D);
  D.add(box(.06, 2.15, .14, 0x6a4a32, -.48, 1.075, 0)); D.add(box(.06, 2.15, .14, 0x6a4a32, .48, 1.075, 0)); D.add(box(1.02, .08, .14, 0x6a4a32, 0, 2.15, 0));
  D.add(K.mesh(new T.PlaneGeometry(.9, 2.1), new T.MeshBasicMaterial({ color: 0x2a1e18 }), 0, 1.05, .004));
  { const l = new T.PointLight(0xffd8b0, 0, 2.2, 1.6); l.position.set(0, 1.6, -.2); D.add(l); scene.doorLight = l; }
  const pv = new T.Group(); pv.position.set(.45, 0, .032); D.add(pv); const leaf = box(.9, 2.1, .04, 0x8a5a3a, -.45, 1.05, 0, { roughness: .5 }); pv.add(leaf); pv.add(cyl(.02, .02, .12, 0xd8b040, -.82, 1.0, .05, 8, { metalness: .9 }));
  texOn(leaf, PR.planksHD(), .6, 1.4, 0xd8b090); scene.door = pv;   // pv.rotation.y: 0 shut, +1.3 open into the dining room (hinge on the far side from the table)
  const ds = K.mesh(new T.PlaneGeometry(.22, .09), new T.MeshStandardMaterial({ map: signTex(256, 100, '#f6ece0', '#8a3a4a', [['IZZAH', .5, .55, 700]]) }), -.45, 1.6, .025); pv.add(ds);
  scene.doorAt = u => LW2(D, 0, 0, u);   // a point in front of the door, u metres into the room
  return scene; }

// ---------- props ----------
/** the pendrive: a small black body, a steel USB plug, a keyring loop */
function pendrive() { const g = new T.Group(); g.add(box(.045, .012, .018, 0x1a1a1c, 0, 0, 0, { roughness: .35 })); g.add(box(.016, .006, .013, 0xc8ccd2, .03, 0, 0, { metalness: .9, roughness: .2 }));
  g.add(box(.012, .013, .019, 0xc83a3a, -.02, 0, 0)); const r = K.mesh(new T.TorusGeometry(.006, .0015, 6, 12), K.mat(0xc8ccd2, { metalness: .9 }), -.03, 0, 0); r.rotation.y = PI / 2; g.add(r); return g; }
/** the SIM card: a white card with the gold contact pad; two halves so it can snap */
function simCard() { const g = new T.Group(), L = new T.Group(), R = new T.Group(); g.add(L, R); L.position.x = -.0001; R.position.x = .0001;
  L.add(box(.0075, .0008, .012, 0xf4f2ee, -.00375, 0, 0)); R.add(box(.0075, .0008, .012, 0xf4f2ee, .00375, 0, 0)); L.add(box(.004, .0009, .005, 0xd8b040, -.002, 0, .002, { metalness: .9 })); R.add(box(.003, .0009, .005, 0xd8b040, .0015, 0, .002, { metalness: .9 }));
  g.L = L; g.R = R; g.scale.setScalar(3.2); return g; }
/** a chat screen (WhatsApp-like, own design): name, subtitle, bubbles appear with u (0..1) */
function chatTex(name, sub, col, bubbles, u = 1, time = '9:50 PG', out = false) { return canvasTex(360, 720, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1a1f24'); g.addColorStop(1, '#0d1114'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#202c33'; c.fillRect(0, 0, w, 84); c.fillStyle = col; c.beginPath(); c.arc(48, 46, 22, 0, 7); c.fill(); c.fillStyle = '#e9edef'; c.font = '700 22px "Liberation Sans", sans-serif'; c.fillText(name, 82, 44); c.fillStyle = '#8696a0'; c.font = '15px "Liberation Sans", sans-serif'; c.fillText(sub, 82, 66);
  c.fillStyle = '#8696a0'; c.font = '14px "Liberation Sans", sans-serif'; c.textAlign = 'center'; c.fillText(time, w / 2, 120); c.textAlign = 'left';
  const B = bubbles.slice(0, Math.max(1, Math.round(u * bubbles.length))); let y = 150; c.font = '20px "Liberation Sans", sans-serif';
  for (const lines of B) { const bw = Math.max(...lines.map(s => c.measureText(s).width)) + 30, bh = 18 + lines.length * 26, x0 = out ? w - 16 - bw : 16; c.fillStyle = out ? '#005c4b' : '#202c33'; c.beginPath(); c.roundRect(x0, y, bw, bh, 12); c.fill(); c.fillStyle = '#e9edef'; lines.forEach((s, i) => c.fillText(s, x0 + 14, y + 32 + i * 26)); y += bh + 12; }
  c.fillStyle = '#202c33'; c.beginPath(); c.roundRect(12, h - 66, w - 24, 50, 25); c.fill(); c.fillStyle = '#8696a0'; c.font = '18px "Liberation Sans", sans-serif'; c.fillText('Taip mesej', 34, h - 35); }); }
const iraChatTex = () => chatTex('Din', 'dalam talian', '#3a6a8a', [['Din…'], ['jangan pergi balai esok.'], ['Aku tahu apa', 'Arif buat.'], ['Jumpa aku subuh.', 'Parking surau.']], 1, '12:11 PG', true);
const makMsgTex = u => chatTex('Mak', 'ibu mertua', '#6a3a7a', [['Jangan balik rumah', 'aku lagi.'], ['Baju kau…', 'aku dah bakar.']], u, '9:51 PG');
const arifMsgTex = u => chatTex('Arif', 'biras', '#8a1a2a', [['Reman empat hari, Din.'], ['Cukup masa aku jual', 'syarikat kau…', 'dan hilang.'], ['Kirim salam pada lokap.']], u, '9:53 PG');
/** the call screen with any name */
function callTo(name, mode = 'ring') { return canvasTex(360, 720, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#24182a'); g.addColorStop(1, '#0a080c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#9a3a4a'; c.beginPath(); c.arc(w / 2, 210, 70, 0, 7); c.fill(); c.fillStyle = '#f2ece4'; c.textAlign = 'center'; c.font = '700 34px "Liberation Sans", sans-serif'; c.fillText(name, w / 2, 330);
  c.fillStyle = mode === 'miss' ? '#ff6a5a' : '#b8c0c8'; c.font = '20px "Liberation Sans", sans-serif'; c.fillText(mode === 'ring' ? 'Memanggil…' : 'Tiada jawapan', w / 2, 366);
  c.fillStyle = '#e0443a'; c.beginPath(); c.arc(w / 2, 600, 38, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '700 30px "Liberation Sans", sans-serif'; c.fillText('✕', w / 2, 611); }); }
/** a gallery screen: deleting photos (u 0: the grid; 1: the grid empty, "Tiada foto") */
function galleryTex(u) { return canvasTex(360, 720, (c, w, h) => { c.fillStyle = '#0c0c0e'; c.fillRect(0, 0, w, h); c.fillStyle = '#e9edef'; c.font = '700 24px "Liberation Sans", sans-serif'; c.fillText('Galeri', 20, 50);
  const n = Math.round(6 * (1 - u)); for (let i = 0; i < n; i++) { const x = 14 + (i % 3) * 112, y = 80 + Math.floor(i / 3) * 112; c.fillStyle = ['#3a4a5a', '#5a4a3a', '#4a5a4a', '#3a3a4a', '#5a3a4a', '#4a4a3a'][i]; c.fillRect(x, y, 104, 104); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x + 24, y + 30, 56, 40); }
  if (u > .05 && u < .95) { c.fillStyle = 'rgba(20,20,24,.92)'; c.beginPath(); c.roundRect(40, 300, w - 80, 130, 16); c.fill(); c.fillStyle = '#e9edef'; c.textAlign = 'center'; c.font = '20px "Liberation Sans", sans-serif'; c.fillText('Padam 6 foto?', w / 2, 348); c.fillStyle = '#ff5a4a'; c.font = '700 22px "Liberation Sans", sans-serif'; c.fillText('PADAM', w / 2, 400); c.textAlign = 'left'; }
  if (u >= .95) { c.fillStyle = '#8696a0'; c.textAlign = 'center'; c.font = '20px "Liberation Sans", sans-serif'; c.fillText('Tiada foto', w / 2, 360); c.textAlign = 'left'; } }); }
/** Kak Ira's photo: Arif at the printer in his study, the fake bank letter coming out. Rendered from the real 3D cast (CLAUDE.md rule). */
let _printPhoto = null;
function printPhoto() { if (_printPhoto) return _printPhoto;
  const W = 360, H = 720, rt = new T.WebGLRenderTarget(W, H, { samples: 4 }); const sc = new T.Scene(); sc.background = new T.Color(0x1a1612);
  sc.add(new T.HemisphereLight(0xfff0dc, 0x3a2a20, .8)); const lamp = new T.PointLight(0xffd8a0, 6, 5, 1.6); lamp.position.set(.6, 1.7, .8); sc.add(lamp);
  const wall = K.mesh(new T.PlaneGeometry(4, 3), K.mat(0x4a3a30, { roughness: .9 }), 0, 1.4, -.7); sc.add(wall);
  sc.add(box(1.4, .05, .7, 0x3a2418, 0, .76, -.2)); const pr = new T.Group(); pr.position.set(.35, .79, -.25); sc.add(pr); pr.add(box(.46, .2, .36, 0xe8e8e4)); pr.add(box(.36, .02, .2, 0x2a2a2c, 0, .1, .08));
  const sh = fakeLetter(); sh.position.set(.35, .93, .0); sh.rotation.set(-.55, 0, 0); sh.scale.setScalar(.9); sc.add(sh);
  const a = arif(1); sc.add(a); P.reset(a); at(a, -.15, -.55, .35); a.updateMatrixWorld(true); reach(a, 'armL', V3(.3, .88, -.02)); reach(a, 'armR', LW(a, .1, .85, .3)); lookAt(a, V3(.35, .85, -.1), .8); smirk(a, .8);
  const cam = new T.PerspectiveCamera(40, W / H, .1, 20); cam.position.set(.9, 1.35, 1.6); cam.lookAt(.05, 1.0, -.3);
  const prev = K.renderer.getRenderTarget(); K.renderer.setRenderTarget(rt); K.renderer.render(sc, cam); K.renderer.setRenderTarget(prev);
  return (_printPhoto = rt.texture); }
