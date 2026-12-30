// ================= Menantu Yang Dihina — Episod 3: sets and props =================
// rainNight(): Mak's house from the street, a heavy night rain (the cold open and the ending): a single-storey Malaysian terrace front,
//   tiled roof, car porch, sliding grille gate on a low fence wall, the green wheelie bin, the longkang, a sodium street lamp, wet road
//   with puddles, Arif's black BMW at the kerb, Izzah's lit window with lace curtains.
// bankOut(): the branch at opening time, the shutter half up, me alone at the door. bankIn(): the counter, the queue display, the officer.
// makHouse(): Mak's house in the late afternoon: the dining table (lauk, tudung saji, jug of sirap), the almari hiasan, lace curtains, sun.
// Phone screens: the share-transfer photo, Izzah's midnight message. Props: the duffel bag, Arif's fake bank letter.
const RAIN_SPEED = 11;
/** rain streaks in a box around a centre: an InstancedMesh, positions are a pure function of T0 (frame-exact, no state) */
function rainSys(scene, cx, cz, w = 9, d = 9, h = 6, n = 2600, op = .33) {
  const geo = new T.BoxGeometry(.006, .38, .006), mat = new T.MeshBasicMaterial({ color: 0xc8d8ff, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, fog: false });
  const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; scene.add(m); const r = rng(77), P0 = [];
  for (let i = 0; i < n; i++) P0.push([r() * w - w / 2, r() * h, r() * d - d / 2, .8 + r() * .4]);
  const M4 = new T.Matrix4(), q = new T.Quaternion().setFromEuler(new T.Euler(0, 0, .08));
  // splash rings on the ground: tiny flattened tori that grow and fade
  const rg = new T.TorusGeometry(1, .08, 4, 16); rg.rotateX(PI / 2); const rmat = new T.MeshBasicMaterial({ color: 0xd8e4ff, transparent: true, opacity: .35, depthWrite: false, fog: false });
  const rings = new T.InstancedMesh(rg, rmat, 420); rings.frustumCulled = false; scene.add(rings); const R0 = []; for (let i = 0; i < 420; i++) R0.push([r() * w - w / 2, r() * d - d / 2, r()]);
  const S = new T.Vector3(), Pp = new T.Vector3();
  return { mesh: m, update(T0, o = {}) { const ox = o.cx ?? cx, oz = o.cz ?? cz, C = o.cam ? o.cam.position : null;
    for (let i = 0; i < n; i++) { const [x, y0, z, s] = P0[i]; const y = ((y0 - T0 * RAIN_SPEED * s) % h + h) % h; Pp.set(ox + x + y * .08, y, oz + z); S.set(1, s, 1); if (C && Pp.distanceToSquared(C) < 2.0) S.set(0, 0, 0); M4.compose(Pp, q, S); m.setMatrixAt(i, M4); }
    m.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 420; i++) { const [x, z, ph] = R0[i]; const u = ((T0 * 2.2 + ph) % 1); const sc = .015 + .07 * u; Pp.set(ox + x, (o.gy ?? .012), oz + z); S.set(sc, sc, sc); M4.compose(Pp, new T.Quaternion(), S); rings.setMatrixAt(i, M4); }
    rings.instanceMatrix.needsUpdate = true; rmat.opacity = .3; } };
}
/** a puddle: a flat glossy disc just above the ground (catches the lamps) */
function puddle(scene, x, z, rx, rz, rot = 0) { const m = new T.Mesh(new T.CircleGeometry(1, 40), new T.MeshStandardMaterial({ color: 0x0a0c10, roughness: .03, metalness: .9, envMapIntensity: 1.2 }));
  m.rotation.set(-PI / 2, 0, rot); m.scale.set(rx, rz, 1); m.position.set(x, .006, z); m.receiveShadow = true; scene.add(m); return m; }
/** the green council wheelie bin */
function wheelieBin(scene, x, z, ry = 0) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const G = K.mat(0x1f5a2e, { roughness: .55 });
  g.add(K.mesh(new T.BoxGeometry(.56, .9, .62), G, 0, .5, 0)); g.add(K.mesh(new T.BoxGeometry(.6, .05, .7), G, 0, .97, -.02)); for (const s of [-1, 1]) g.add(K.mesh(new T.CylinderGeometry(.09, .09, .05, 16), K.mat(0x141414), s * .26, .09, -.3)).rotation.z = PI / 2; return g; }
/** sliding grille gate segment and the low fence wall with grille on top */
function grilleRun(scene, x0, x1, z, h, col = 0x1c1c20, step = .12) { const G = K.mat(col, { roughness: .4, metalness: .7 }), g = new T.Group(); scene.add(g);
  for (let x = x0; x <= x1 + 1e-6; x += step) g.add(K.mesh(new T.BoxGeometry(.02, h, .02), G, x, h / 2, z));
  for (const y of [.04, h * .5, h - .02]) g.add(K.mesh(new T.BoxGeometry(x1 - x0 + .04, .04, .03), G, (x0 + x1) / 2, y, z));
  for (let x = x0 + .3; x < x1; x += .6) { const s = K.mesh(new T.TorusGeometry(.07, .008, 6, 18), G, x, h * .75, z); g.add(s); } return g; }
/** the duffel bag (beg baju): a soft cylinder with straps */
function duffel(col = 0x2a3448) { const g = new T.Group(); const b = K.mesh(new T.CapsuleGeometry(.13, .34, 6, 16), K.mat(col, { roughness: .85 })); b.rotation.z = PI / 2; b.scale.set(1, 1, .85); g.add(b);
  for (const s of [-1, 1]) { const st = K.mesh(new T.TorusGeometry(.09, .012, 6, 16, PI), K.mat(0x141414, { roughness: .6 }), s * .09, .12, 0); g.add(st); }
  g.add(K.mesh(new T.BoxGeometry(.5, .012, .012), K.mat(0xb0b0b4, { metalness: .8, roughness: .3 }), 0, .125, .08)); return g; }
/** street lamp: a pole with a sodium head, a point light and a glow */
function streetLamp(scene, x, z, col = 0xffa24a, pow = 9) { scene.add(cyl(.05, .07, 5.2, 0x3a3c40, x, 2.6, z, 10)); scene.add(box(.9, .08, .1, 0x3a3c40, x - .4, 5.15, z)); scene.add(box(.4, .1, .22, 0x2a2c30, x - .8, 5.08, z));
  const l = new T.SpotLight(col, pow * 6, 16, .9, .6, 1.3); l.position.set(x - .8, 5.0, z); l.target.position.set(x - 1.2, 0, z + .5); l.castShadow = true; l.shadow.mapSize.set(512, 512); scene.add(l, l.target);
  const gs = glowSprite(1.2, '255,180,100', .85); gs.position.set(x - .8, 4.98, z); scene.add(gs); return l; }
/** Mak's house at night, from the street, in the rain. o.day: false. Returns the scene with handles: rain, win (Izzah's window), door, gateX */
function rainNight(o = {}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x05070b); scene.fog = new T.FogExp2(0x0b1018, .045);
  scene.add(new T.HemisphereLight(0x5a6a90, 0x101010, .35)); scene.add(new T.AmbientLight(0x30384a, .25));
  const moon = new T.DirectionalLight(0x8aa0d8, .55); moon.position.set(-6, 9, 6); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); scene.add(moon);
  // the street (wet asphalt) and the porch tiles
  const road = new T.Mesh(new T.PlaneGeometry(30, 12), new T.MeshStandardMaterial({ color: 0x15171b, roughness: .22, metalness: .35 })); road.rotation.x = -PI / 2; road.position.set(0, 0, 5.4); road.receiveShadow = true; scene.add(road);
  const porchF = new T.Mesh(new T.PlaneGeometry(8, 4.6), new T.MeshStandardMaterial({ map: texRep(tileTex('#8a8278', '#6a645c'), 6, 3.5), roughness: .25, metalness: .1 })); porchF.rotation.x = -PI / 2; porchF.position.set(0, .01, -2.2); porchF.receiveShadow = true; scene.add(porchF);
  scene.add(box(30, .14, .3, 0x6a6a6c, 0, .07, -.15, { roughness: .9 }));            // kerb
  scene.add(box(30, .02, .5, 0x2a2a2c, 0, .005, .25, { roughness: .6 }));            // longkang grate strip
  // the house front: plaster walls, the roof, the porch columns, the door with its grille, two windows (Izzah's lit)
  const WALL = 0xe6dccb; // the front wall in four pieces around Izzah's window (x 1.25..2.75, y .95..2.15), a lit room behind it
  scene.add(box(5.25, 3.2, .2, WALL, -1.375, 1.6, -4.5, { roughness: .9 })); scene.add(box(1.25, 3.2, .2, WALL, 3.375, 1.6, -4.5, { roughness: .9 }));
  scene.add(box(1.5, .95, .2, WALL, 2.0, .475, -4.5, { roughness: .9 })); scene.add(box(1.5, 1.05, .2, WALL, 2.0, 2.675, -4.5, { roughness: .9 }));
  { const room = new T.Group(); room.position.set(2.0, 0, -5.8); scene.add(room); room.add(box(3, 3, .1, 0xe8d0b0, 0, 1.5, -1.2)); room.add(box(.1, 3, 2.4, 0xe0c8a8, -1.3, 1.5, 0)); room.add(box(.1, 3, 2.4, 0xe0c8a8, 1.3, 1.5, 0)); room.add(box(3, .05, 2.4, 0x8a6a4a, 0, 0, 0));
    room.add(box(1.4, .5, 1.9, 0xf2ece2, .4, .25, -.2)); room.add(box(.5, .9, .4, 0x6a4428, -.9, .45, -.9)); const rl = new T.PointLight(0xffc080, 4, 4, 1.5); rl.position.set(0, 2.2, .3); room.add(rl); scene.roomLight = rl; }
  for (const s of [-1, 1]) scene.add(box(.25, 3.2, 4.4, 0xd8ccb8, s * 4.1, 1.6, -2.3, { roughness: .9 }));        // party walls
  scene.add(box(8.6, .18, 4.8, 0xd8d0c4, 0, 3.0, -2.25, { roughness: .8 }));                                         // porch slab
  const roof = box(9.2, .1, 3.4, 0x8a3a24, 0, 3.9, -5.6, { roughness: .8 }); roof.rotation.x = -.45; scene.add(roof); scene.roof = roof;
  for (const x of [-2.6, 2.6]) scene.add(box(.28, 3.0, .28, 0xece4d6, x, 1.5, -.55, { roughness: .8 }));
  scene.add(box(.9, 2.1, .06, 0x6a4428, -.9, 1.05, -4.38)); scene.door = V3(-.9, 1.05, -4.2);
  { const GR = K.mat(0x1c1c20, { metalness: .7, roughness: .4 }); for (let x = -1.32; x <= -.48; x += .1) scene.add(K.mesh(new T.BoxGeometry(.015, 2.1, .015), GR, x, 1.05, -4.3)); }
  const doorL = new T.PointLight(0xffd8a0, 6, 6, 1.6); doorL.position.set(-.9, 2.75, -3.6); scene.add(doorL); const dg = glowSprite(.5, '255,220,170', .9); dg.position.set(-.9, 2.8, -4.25); scene.add(dg);
  const winMat = new T.MeshBasicMaterial({ color: 0xffc888, transparent: true, opacity: .16, depthWrite: false, toneMapped: false });
  const win = new T.Group(); win.position.set(2.0, 1.55, -4.38); scene.add(win); for (const [w, h, x, y] of [[1.56, .06, 0, .61], [1.56, .06, 0, -.61], [.06, 1.26, -.75, 0], [.06, 1.26, .75, 0], [.04, 1.2, 0, 0]]) win.add(box(w, h, .06, 0xf2ece2, x, y, 0)); const pane = new T.Mesh(new T.PlaneGeometry(1.36, 1.06), winMat); pane.position.z = .01; win.add(pane);
  const lace = new T.Mesh(new T.PlaneGeometry(1.36, 1.06), new T.MeshBasicMaterial({ map: canvasTex(256, 200, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = 'rgba(255,245,230,.75)'; c.lineWidth = 2; for (let x = 0; x < w; x += 14) { c.beginPath(); c.moveTo(x, 0); for (let y = 0; y < h; y += 10) c.lineTo(x + 3 * Math.sin(y * .2), y); c.stroke(); } for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(Math.random() * w, Math.random() * h * .4, 6, 0, 7); c.stroke(); } }), transparent: true, opacity: .28, toneMapped: false }));
  lace.position.z = .02; win.add(lace); const GRW = K.mat(0x1c1c20, { metalness: .7, roughness: .4 }); for (let x = -.6; x <= .6; x += .15) win.add(K.mesh(new T.BoxGeometry(.015, 1.1, .015), GRW, x, 0, .06));
  const wl = new T.PointLight(0xffc080, 3.5, 5, 1.6); wl.position.set(2.0, 1.6, -3.7); scene.add(wl); scene.win = win; scene.winLight = wl;
  { const w2 = new T.Group(); w2.position.set(-2.8, 1.55, -4.38); scene.add(w2); w2.add(box(1.2, 1.1, .05, 0xf2ece2, 0, 0, -.02)); const p2 = new T.Mesh(new T.PlaneGeometry(1.06, .96), new T.MeshStandardMaterial({ color: 0x1a2028, roughness: .1, metalness: .5 })); p2.position.z = .01; w2.add(p2); }
  // porch dressing: shoe rack with selipar, potted bougainvillea, a plastic chair, the aircond compressor, the house number, the letterbox
  scene.add(box(.9, .5, .3, 0x6a4a32, -2.3, .25, -4.2)); for (let i = 0; i < 4; i++) scene.add(box(.12, .02, .26, [0x2a4a8a, 0xc83a3a, 0x1a1a1a, 0x3a8a5a][i], -2.6 + i * .2, .52, -4.2));
  plant(3.4, 0, -4.0, 1.6, 0x2e5a2a); plant(3.0, 0, -.9, 1.3, 0x2e5a2a); { const bg = new T.Group(); bg.position.set(3.4, 1.1, -4.0); scene.add(bg); const r = rng(8); for (let i = 0; i < 26; i++) bg.add(K.mesh(new T.SphereGeometry(.05, 8, 6), K.mat(0xd8307a, { roughness: .8 }), (r() - .5) * .6, r() * .5, (r() - .5) * .4)); }
  scene.add(box(.7, .5, .3, 0xd8d8d4, 3.5, .3, -2.4, { roughness: .5 })); scene.add(box(.3, .2, .02, 0x1a4a8a, 3.0, 2.0, -.42)); scene.add(box(.32, .24, .18, 0xc83a3a, 2.9, 1.05, -.1));
  // Arif's BMW in the porch... no: at the kerb, and Mak's old Proton in the porch
  const car = bmw5(0x0c0e12); car.position.set(-4.6, 0, 2.1); car.rotation.y = 0; scene.add(car); scene.car = car; carLights(car, scene);
  const pc = myvi(0x8a1a1a); pc.position.set(-2.6, 0, -2.15); pc.rotation.y = PI / 2; scene.add(pc);
  // the fence wall and the sliding gate (gap at x -1.6..0.4 where the gate stands open)
  for (const [a, b] of [[-4, -1.6], [.4, 4]]) { scene.add(box(b - a, .55, .2, 0xd8ccb8, (a + b) / 2, .275, -.2, { roughness: .9 })); grilleRun(scene, a, b, -.2, 1.5).position.y = .55; }
  const gate = grilleRun(scene, .5, 2.5, .03, 1.9);   // slid open along the fence scene.gate = gate; scene.gateX = [-1.6, .4];
  wheelieBin(scene, 2.6, .25, .2);
  // the street lamp, the neighbours, the far houses' lights
  scene.lamp = streetLamp(scene, 1.6, 1.6);
  for (const s of [-1, 1]) { const nb = box(8, 3.2, .2, s < 0 ? 0xcfd8cf : 0xe6cfc0, s * 8.3, 1.6, -4.5, { roughness: .9 }); scene.add(nb); const nr = box(8.4, .1, 3.4, 0x7a3020, s * 8.3, 3.9, -5.6); nr.rotation.x = -.45; scene.add(nr);
    const nw = K.mesh(new T.PlaneGeometry(1.1, .9), new T.MeshBasicMaterial({ color: s < 0 ? 0x8a9ab8 : 0xffd890, toneMapped: false }), s * 8.3 + 1.5, 1.6, -4.38); scene.add(nw); }
  for (let i = 0; i < 6; i++) { const fh = box(5, 3.5, 3, 0x2a2e38, -12 + i * 5.2, 1.75, 12.5, { roughness: .9 }); scene.add(fh); const fw = K.mesh(new T.PlaneGeometry(.8, .6), new T.MeshBasicMaterial({ color: i % 2 ? 0xffd090 : 0x6a7a9a, toneMapped: false }), -12 + i * 5.2 + (i % 3 - 1), 1.9, 10.98); fw.rotation.y = PI; scene.add(fw); }
  // puddles on the road and in front of the gate
  [[-.5, 1.3, .9, .5], [1.8, 2.4, 1.3, .6], [-2.0, 3.6, 1.6, .7], [3.2, 1.2, .7, .4], [-.3, 4.6, 1.2, .5], [.6, .9, .5, .35]].forEach(([x, z, a, b], i) => puddle(scene, x, z, a, b, i * .7));
  { const f1 = new T.SpotLight(0xffd0a0, 30, 9, .7, .8, 1.5); f1.position.set(-.4, 2.9, -1.3); f1.target.position.set(-.4, 1.2, 1.1); scene.add(f1, f1.target);
    const f2 = new T.SpotLight(0x9ab4ff, 26, 12, .6, .8, 1.5); f2.position.set(1.8, 3.4, 4.6); f2.target.position.set(-.6, 1.4, -.8); scene.add(f2, f2.target); }
  scene.rain = rainSys(scene, 0, 1.5, 11, 10, 6, 3200, .3);
  rainTex(scene); return scene; }
/** recipe textures on the rain set: plaster walls, the tiled roof, the fence wall, wood shoe rack */
function rainTex(scene) { scene.traverse(o => { if (o.isMesh && o.geometry.parameters && o.geometry.type === 'BoxGeometry') { const p = o.geometry.parameters; if (Math.min(p.width, p.height, p.depth) < .035 && Math.max(p.width, p.height, p.depth) < 2.5) o.castShadow = false; } if (o.isMesh && o.geometry.type === 'TorusGeometry') o.castShadow = false; });
  texWalk(scene, (o, c, g, ty) => { if (ty !== 'BoxGeometry') return;
  if (c === 0xe6dccb || c === 0xd8ccb8 || c === 0xcfd8cf || c === 0xe6cfc0) texOn(o, PR.plasterHD('r' + c, '#' + new T.Color(c).getHexString()), Math.max(g.width, g.depth) / 3, g.height / 3, 0xd8d0c8);
  else if (c === 0x8a3a24 || c === 0x7a3020) texOn(o, PR.roofHD('#8a3a24'), g.width / 2, g.depth / 2, 0xb08070);
  else if (c === 0x6a4a32) texOn(o, PR.planksHD(), 1, 1, 0xa88a78);
  else if (c === 0x6a6a6c) texOn(o, PR.stoneHD(), g.width / 2, 1, 0x9a9a9e); }); }
// ---------- the bank ----------
const BANK = 'BANK NUSANTARA';
function bankLogo(w = 2.4, h = .5, dark = false) { return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: canvasTex(960, 200, (c, W, H) => { c.fillStyle = dark ? '#0e2a2e' : 'rgba(0,0,0,0)'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#d8b25a'; c.beginPath(); c.arc(90, 100, 62, 0, 7); c.fill(); c.fillStyle = dark ? '#0e2a2e' : '#0f3a40'; c.beginPath(); c.moveTo(90, 50); c.lineTo(130, 120); c.lineTo(50, 120); c.closePath(); c.fill();
  c.fillStyle = dark ? '#f4ecd8' : '#0f3a40'; c.font = '700 92px "Liberation Sans", sans-serif'; c.textBaseline = 'middle'; c.fillText(BANK, 180, 104); }), transparent: !dark, toneMapped: false })); }
function queueDisplay(num = '1001', ctr = '3') { return new T.Mesh(new T.PlaneGeometry(.9, .32), new T.MeshBasicMaterial({ map: canvasTex(360, 128, (c, w, h) => { c.fillStyle = '#060606'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff3a2a'; c.font = '700 70px "Liberation Mono", monospace'; c.textBaseline = 'middle'; c.fillText(num, 18, 66); c.fillStyle = '#ffb02a'; c.font = '700 40px "Liberation Sans", sans-serif'; c.fillText('→ ' + ctr, 232, 66); }), toneMapped: false })); }
function monitorTex(mode = 'tx') { return canvasTex(640, 400, (c, w, h) => { c.fillStyle = '#eef2f4'; c.fillRect(0, 0, w, h); c.fillStyle = '#0f3a40'; c.fillRect(0, 0, w, 54); c.fillStyle = '#fff'; c.font = '700 26px "Liberation Sans", sans-serif'; c.fillText(BANK + '  ·  REKOD TRANSAKSI', 18, 36);
  c.fillStyle = '#1a1a1a'; c.font = '20px "Liberation Sans", sans-serif'; c.fillText('Akaun: IZZ BINA SDN BHD  ·  5140 2210 7781', 18, 92);
  c.fillStyle = '#ffe2e0'; c.fillRect(12, 116, w - 24, 92); c.fillStyle = '#c81e1e'; c.font = '700 30px "Liberation Sans", sans-serif'; c.fillText('PINDAHAN KELUAR   - RM 2,000,000.00', 24, 154); c.fillStyle = '#1a1a1a'; c.font = '22px "Liberation Sans", sans-serif'; c.fillText('Penerima: ARIF HOLDINGS SDN BHD', 24, 190);
  c.font = '20px "Liberation Sans", sans-serif'; c.fillStyle = '#3a3a3a'; c.fillText('Kebenaran: SURAT KUASA WAKIL (P.O.A.)  ·  Pemegang: IZZAH', 18, 244); c.fillText('Status: SAH  ·  Diproses 21:47', 18, 276);
  if (mode === 'void') { c.fillStyle = '#1a8a3a'; c.font = '700 28px "Liberation Sans", sans-serif'; c.fillText('SURAT KUASA: DIBATALKAN', 18, 340); } }); }
function bankIn() {
  const scene = new T.Scene(); scene.background = new T.Color(0xe8e6e0); scene.add(new T.HemisphereLight(0xfaf6ee, 0x8a8478, 1.1)); scene.add(new T.AmbientLight(0xffffff, .25));
  const sun = new T.DirectionalLight(0xffe2b0, 2.2); sun.position.set(5, 5, 4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); scene.add(sun);
  const fl = new T.Mesh(new T.PlaneGeometry(14, 12), new T.MeshStandardMaterial({ map: texRep(tileTex('#d8d4cc', '#c4beb4'), 10, 8), roughness: .18, metalness: .05 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  scene.add(box(14, 3.4, .2, 0xeae6de, 0, 1.7, -3.6, { roughness: .9 })); scene.add(box(.2, 3.4, 12, 0xeae6de, -6, 1.7, 0, { roughness: .9 })); scene.add(box(14, .1, 12, 0xf4f2ee, 0, 3.4, 0));
  // the accent wall with the logo behind the counter
  scene.add(box(6, 1.6, .06, 0x0f3a40, 0, 2.5, -3.48, { roughness: .6 })); const lg = bankLogo(4.2, .88, true); lg.position.set(0, 2.5, -3.44); scene.add(lg);
  // ceiling panel lights
  for (let x = -4; x <= 4; x += 2) for (let z = -2.5; z <= 3.5; z += 2) { const p = K.mesh(new T.PlaneGeometry(1.1, .55), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), x, 3.34, z); p.rotation.x = PI / 2; scene.add(p); }
  const cl = new T.PointLight(0xfff4e4, 10, 10, 1.4); cl.position.set(0, 3.0, 0); scene.add(cl);
  // the counter: laminate front, granite top, glass partitions, monitors, the counter numbers
  scene.add(box(8, 1.05, .7, 0x8a6a4a, 0, .525, -1.6, { roughness: .45 })); scene.add(box(8.1, .05, .78, 0x2a2a2c, 0, 1.075, -1.6, { roughness: .2, metalness: .2 }));
  for (let i = -2; i <= 2; i++) { const g = new T.Mesh(new T.PlaneGeometry(1.4, .9), new T.MeshStandardMaterial({ color: 0xcfe0e8, transparent: true, opacity: .12, roughness: .03, metalness: .6 })); g.position.set(i * 1.6, 1.55, -1.5); scene.add(g);
    scene.add(box(.03, .9, .1, 0xc8c8cc, i * 1.6 + .8, 1.55, -1.5, { metalness: .8, roughness: .3 }));
    const nm = K.mesh(new T.PlaneGeometry(.22, .16), new T.MeshBasicMaterial({ map: canvasTex(110, 80, (c, w, h) => { c.fillStyle = '#0f3a40'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 54px "Liberation Sans", sans-serif'; c.textAlign = 'center'; c.fillText(String(i + 3), w / 2, 60); }), toneMapped: false }), i * 1.6 - .55, 2.08, -1.48); scene.add(nm);
    const mon = new T.Group(); mon.position.set(i * 1.6 + .3, 1.32, -1.85); mon.rotation.y = PI + .35; scene.add(mon); mon.add(box(.5, .32, .03, 0x141416, 0, 0, 0)); mon.add(box(.04, .2, .04, 0x2a2a2c, 0, -.2, .05));
    const scr = new T.Mesh(new T.PlaneGeometry(.47, .29), new T.MeshBasicMaterial({ map: monitorTex(), toneMapped: false })); scr.position.z = -.017; scr.rotation.y = PI; mon.add(scr); if (i === 0) { scene.mon = mon; scene.scr = scr; } }
  scene.add(box(8, .02, .01, 0xd8b25a, 0, 1.1, -1.24, { metalness: .9, roughness: .2 }));
  // the queue display, the ticket kiosk, the waiting chairs, brochures, plants, the ATM lobby glass
  const qd = queueDisplay(); qd.position.set(-2.6, 2.55, -3.45); scene.add(qd); scene.add(box(.45, 1.3, .35, 0xf2f2f0, -4.6, .65, 1.6, { roughness: .4 })); scene.add(box(.3, .22, .02, 0x0f3a40, -4.6, 1.15, 1.79));
  for (let r2 = 0; r2 < 2; r2++) for (let i = 0; i < 5; i++) { const x = -1.8 + i * .6, z = 1.6 + r2 * 1.1; scene.add(box(.5, .06, .45, 0x3a4a5a, x, .46, z, { roughness: .5 })); scene.add(box(.5, .45, .05, 0x3a4a5a, x, .7, z + .22, { roughness: .5 })); scene.add(box(.03, .44, .03, 0xb0b0b4, x, .22, z, { metalness: .8 })); }
  scene.add(box(.5, 1.5, .3, 0xd8d4cc, 4.6, .75, -3.2)); for (let i = 0; i < 6; i++) scene.add(box(.18, .26, .02, [0x0f3a40, 0xd8b25a, 0xc83a3a][i % 3], 4.45 + (i % 2) * .22, .5 + Math.floor(i / 2) * .4, -3.04));
  plant(-5.4, 0, -3.0, 2.2); plant(5.4, 0, 2.4, 2.0);
  scene.add(box(.06, 3.4, 4, 0x9ab0b8, 6, 1.7, 1.0, { roughness: .05, metalness: .5 }));
  bankTex(scene); return scene; }
function bankTex(scene) { texWalk(scene, (o, c, g, ty) => { if (ty !== 'BoxGeometry') return;
  if (c === 0x8a6a4a) texOn(o, PR.beamHD(), g.width / 2, 1, 0xd0b8a0); else if (c === 0xeae6de) texOn(o, PR.plasterHD('bk', '#ece8e0'), Math.max(g.width, g.depth) / 4, 1, 0xf6f2ea); }); }
/** the branch from the pavement at opening time: the shutter half up, the sign, the hours plaque; low morning sun */
function bankOut() {
  const scene = new T.Scene(); scene.background = new T.Color(0xa8c0d8); scene.fog = new T.Fog(0xc8d4dc, 14, 40); scene.add(new T.HemisphereLight(0xcfe0f0, 0x6a5a48, .9));
  const sun = new T.DirectionalLight(0xffcf90, 3.2); sun.position.set(-7, 3.2, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); scene.add(sun);
  const pave = new T.Mesh(new T.PlaneGeometry(30, 14), new T.MeshStandardMaterial({ map: texRep(PR.cobbleHD(), 10, 5), color: 0xb8b0a4, roughness: .8 })); pave.rotation.x = -PI / 2; pave.receiveShadow = true; scene.add(pave);
  scene.add(box(30, 5, .3, 0xeae6de, 0, 2.5, -2.2, { roughness: .9 })); scene.add(box(8, 1.0, .1, 0x0f3a40, 0, 3.7, -2.0)); const lg = bankLogo(6.2, 1.25, true); lg.position.set(0, 3.7, -1.94); scene.add(lg);
  const glass = new T.Mesh(new T.PlaneGeometry(6, 2.8), new T.MeshStandardMaterial({ color: 0x2a3a44, roughness: .04, metalness: .7 })); glass.position.set(0, 1.4, -2.03); scene.add(glass);
  const sh = new T.Mesh(new T.PlaneGeometry(6, 1.5), new T.MeshStandardMaterial({ map: canvasTex(64, 256, (c, w, h) => { for (let y = 0; y < h; y += 8) { c.fillStyle = y % 16 ? '#9a9ca0' : '#b8babe'; c.fillRect(0, y, w, 8); } }), roughness: .5, metalness: .6 })); sh.material.map.wrapS = sh.material.map.wrapT = T.RepeatWrapping; sh.material.map.repeat.set(8, 4); sh.position.set(0, 2.05, -2.0); scene.add(sh); scene.shutter = sh;
  const pl = K.mesh(new T.PlaneGeometry(.5, .36), new T.MeshStandardMaterial({ map: canvasTex(250, 180, (c, w, h) => { c.fillStyle = '#f4f0e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#0f3a40'; c.font = '700 26px "Liberation Sans", sans-serif'; c.fillText('WAKTU OPERASI', 18, 40); c.font = '22px "Liberation Sans", sans-serif'; c.fillText('Isnin–Jumaat', 18, 82); c.fillText('9.30 pagi – 4.30 ptg', 18, 116); }), roughness: .5 }), 3.4, 1.5, -2.03); scene.add(pl);
  scene.add(box(1.2, 2.4, .2, 0xd8d4cc, -4.6, 1.2, -2.0)); scene.add(box(.9, .6, .02, 0x1a1a1c, -4.6, 1.5, -1.89)); const atmS = K.mesh(new T.PlaneGeometry(.8, .5), new T.MeshBasicMaterial({ color: 0x2a6aa8, toneMapped: false }), -4.6, 1.5, -1.87); scene.add(atmS);
  plant(-3.2, 0, -1.6, 2.0); plant(3.2, 0, -1.6, 2.0); scene.add(box(30, .15, .4, 0x9a9a9a, 0, .075, 3.5));
  for (let i = 0; i < 3; i++) { const b = box(6, 5.5, 3, [0xe6cfc0, 0xcfd8cf, 0xd8d0e4][i], -10 + i * 10, 2.75, 12, { roughness: .9 }); scene.add(b); }
  return scene; }
// ---------- Mak's house, late afternoon ----------
function tudungSaji(col = 0xc83a3a) { const g = new T.Group(); const m = K.mesh(new T.SphereGeometry(.3, 24, 12, 0, PI * 2, 0, PI / 2), new T.MeshStandardMaterial({ map: canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#c83a3a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { c.fillStyle = ['#f2c83a', '#2a8a4a', '#2a5ac8', '#f4f0e6'][i % 4]; c.fillRect(0, i * 11, w, 4); } }), roughness: .8, side: T.DoubleSide })); m.scale.y = .7; g.add(m); g.add(K.mesh(new T.SphereGeometry(.03, 10, 8), K.mat(0xf2c83a), 0, .22, 0)); return g; }
function dish(col, r = .1, food = 0xc84a2a, h = .035) { const g = new T.Group(); g.add(K.mesh(new T.CylinderGeometry(r, r * .8, .03, 32), K.mat(0xf6f2ea, { roughness: .3 }), 0, .015, 0)); const f = K.mesh(new T.SphereGeometry(r * .78, 20, 10, 0, PI * 2, 0, PI / 2), K.mat(food, { roughness: .6 }), 0, .03, 0); f.scale.y = h / (r * .78) * 1.4; g.add(f); return g; }
function almariHiasan(scene, x, z, ry) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); g.add(box(1.6, 1.9, .45, 0x5a3a22, 0, .95, 0, { roughness: .45 }));
  const gl = new T.Mesh(new T.PlaneGeometry(1.4, 1.1), new T.MeshStandardMaterial({ color: 0xcfe0e8, transparent: true, opacity: .18, roughness: .03, metalness: .6 })); gl.position.set(0, 1.25, .231); g.add(gl);
  for (const y of [.85, 1.25, 1.62]) { g.add(box(1.4, .02, .4, 0xd8d4cc, 0, y, 0)); const r = rng(y * 10); for (let i = 0; i < 6; i++) { const pl = K.mesh(new T.CylinderGeometry(.08, .08, .012, 24), K.mat(pick(r, [0xf6f2ea, 0xe8d8b0, 0xd8e8f0]), { roughness: .2 }), -.55 + i * .22, y + .1, -.1); pl.rotation.x = PI / 2 - .2; g.add(pl);
    if (i % 2) g.add(K.mesh(new T.CylinderGeometry(.03, .025, .1, 12), K.mat(0xd8e8f0, { roughness: .05, metalness: .3, transparent: true, opacity: .6 }), -.45 + i * .22, y + .06, .08)); } }
  return g; }
function makHouse() {
  const scene = new T.Scene(); scene.background = new T.Color(0xd8c8a8); scene.add(new T.HemisphereLight(0xfff0dc, 0x6a5040, 1.15)); scene.add(new T.AmbientLight(0xfff0e0, .3)); { const fl = new T.DirectionalLight(0xffe4c8, 1.3); fl.position.set(-1, 2.2, 5); scene.add(fl); }
  const sun = new T.DirectionalLight(0xffb870, 3.4); sun.position.set(6, 2.6, 2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); scene.add(sun);
  const fl = new T.Mesh(new T.PlaneGeometry(10, 9), new T.MeshStandardMaterial({ map: texRep(tileTex('#e2d8c6', '#c8bca8'), 8, 7), roughness: .25, metalness: .05 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  const WC = 0xc8dcc4; scene.add(box(10, 3, .12, WC, 0, 1.5, -3.2, { roughness: .9 })); scene.add(box(.12, 3, 9, WC, -4.2, 1.5, 0, { roughness: .9 })); scene.add(box(10, .1, 9, 0xf4f0e6, 0, 3.0, 0));
  scene.add(box(10, .12, .02, 0x8a6a4a, 0, .06, -3.13));
  // window on the right wall with lace curtains, the low sun pouring in
  const wx = 4.2;
  for (const z of [-2.2, 2.2]) scene.add(box(.12, 3, 3.6, WC, wx, 1.5, z * 1.3, { roughness: .9 }));
  scene.add(box(.12, .9, 2.4, WC, wx, .45, 0, { roughness: .9 })); scene.add(box(.12, .5, 2.4, WC, wx, 2.75, 0, { roughness: .9 }));
  curtains(scene, wx - .1, 0, -.9, .7, 2.6, -PI / 2, 0xf6f0e2); curtains(scene, wx - .1, 0, .9, .7, 2.6, -PI / 2, 0xf6f0e2);
  const shaft = K.mesh(new T.PlaneGeometry(4, 1.6), new T.MeshBasicMaterial({ map: softTex('255,200,130'), transparent: true, opacity: .16, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }), 2.4, 1.6, 0); shaft.rotation.set(0, PI / 2, -.5); scene.add(shaft);
  // dining table (glass top on wood), six chairs, the lauk, the jug of sirap, the tudung saji, the rice pot
  const tb = new T.Group(); tb.position.set(0, 0, -.6); scene.add(tb); scene.table = tb;
  tb.add(box(1.8, .04, 1.0, 0x6a4a32, 0, .74, 0, { roughness: .4 })); const tg = new T.Mesh(new T.BoxGeometry(1.9, .015, 1.1), new T.MeshStandardMaterial({ color: 0xbfd8d0, transparent: true, opacity: .35, roughness: .02, metalness: .4 })); tg.position.y = .77; tb.add(tg);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) tb.add(box(.06, .72, .06, 0x6a4a32, sx * .82, .36, sz * .42));
  const CH = [[-.66, -.85, 0], [.0, -.85, 0], [.66, -.85, 0], [-.55, .85, PI], [.55, .85, PI], [-1.2, 0, PI / 2]];
  CH.forEach(([x, z, ry]) => { const c = new T.Group(); c.position.set(x, 0, z - .6); c.rotation.y = ry; scene.add(c); c.add(box(.44, .05, .44, 0x6a4a32, 0, .45, 0)); c.add(box(.44, .55, .05, 0x6a4a32, 0, .72, -.2)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) c.add(box(.04, .45, .04, 0x6a4a32, sx * .19, .225, sz * .19)); c.add(box(.4, .03, .4, 0xb8742a, 0, .485, 0)); });
  scene.seats = CH.map(([x, z, ry]) => [x, z - .6, ry]);
  const F = [[-.3, .22, 0xb8321a], [.05, .12, 0x4a8a2a], [.45, -.12, 0xd89a3a], [-.1, -.28, 0x8a3a1a], [.6, .2, 0xc8a050]]; F.forEach(([x, z, col], i) => { const d = dish(0, i === 4 ? .07 : .11, col); d.position.set(x, .78, z); tb.add(d); });
  const rice = K.mesh(new T.CylinderGeometry(.16, .14, .16, 28), K.mat(0xc8ccd2, { metalness: .8, roughness: .25 }), -.75, .86, .2); tb.add(rice); tb.add(K.mesh(new T.SphereGeometry(.15, 20, 10, 0, PI * 2, 0, PI / 2), K.mat(0xf8f6f0, { roughness: .9 }), -.75, .93, .2));
  const jug = K.mesh(new T.CylinderGeometry(.07, .08, .24, 24), new T.MeshStandardMaterial({ color: 0xe83a5a, transparent: true, opacity: .75, roughness: .05 }), .78, .9, -.25); tb.add(jug);
  for (let i = 0; i < 4; i++) tb.add(K.mesh(new T.CylinderGeometry(.035, .03, .1, 16), new T.MeshStandardMaterial({ color: 0xf0607a, transparent: true, opacity: .7, roughness: .05 }), -.5 + i * .35, .83, i % 2 ? .32 : -.32));
  const ts = tudungSaji(); ts.position.set(.3, .78, .3); ts.scale.setScalar(.6); tb.add(ts);
  // Arif's plate in front of his seat (seat 1, back to the wall): rice and ayam masak merah, a spoon and fork
  const ap = dish(0, .13, 0xf8f6f0, .02); ap.position.set(0, .78, -.3); tb.add(ap); tb.add(K.mesh(new T.SphereGeometry(.05, 12, 8), K.mat(0xb8321a), .04, .81, -.28)); scene.plate = ap;
  // the room: almari hiasan, sofa set with lace doilies, the khat, family photo, the clock, the fan, a plastic flower vase, a rug, the TV
  almariHiasan(scene, -2.6, -2.9, 0);
  const sf = new T.Group(); sf.position.set(-2.6, 0, 1.6); sf.rotation.y = PI / 2; scene.add(sf); sf.add(box(1.9, .42, .8, 0x6a3a22, 0, .21, 0)); sf.add(box(1.9, .5, .15, 0x6a3a22, 0, .62, -.33)); sf.add(box(1.8, .1, .66, 0xb08a3a, 0, .47, .03)); for (let i = 0; i < 3; i++) sf.add(K.mesh(new T.PlaneGeometry(.35, .25), new T.MeshStandardMaterial({ color: 0xf8f4ec, roughness: .9, side: T.DoubleSide }), -.6 + i * .6, .78, -.25));
  const kf = khatFrame(); kf.position.set(.4, 2.25, -3.13); kf.scale.setScalar(.8); scene.add(kf);
  const ph = new T.Group(); ph.position.set(-4.13, 1.7, -1.4); ph.rotation.y = PI / 2; scene.add(ph); ph.add(box(.5, .62, .04, 0xc8a050, 0, 0, 0, { metalness: .7, roughness: .4 })); const pim = new T.Mesh(new T.PlaneGeometry(.42, .54), new T.MeshStandardMaterial({ map: charPhoto('arifWife'), roughness: .5 })); pim.position.z = .021; ph.add(pim);
  const clk = wallClock(5, 40); clk.position.set(2.2, 2.3, -3.13); scene.add(clk); scene.add(ceilingFan(0, 2.95, -.4)); const cal = wallCalendar(3.2, 1.6, -3.13, 0, '2026', 'DISEMBER'); scene.add(cal);
  { const v = new T.Group(); v.position.set(-2.6, 1.9, -2.85); scene.add(v); v.add(K.mesh(new T.CylinderGeometry(.06, .08, .22, 16), K.mat(0xd8e8f0, { roughness: .1 }))); const r = rng(3); for (let i = 0; i < 9; i++) v.add(K.mesh(new T.SphereGeometry(.045, 10, 8), K.mat(pick(r, [0xe83a5a, 0xf2c83a, 0xf6f2ea, 0xd85aa8]), { roughness: .6 }), (r() - .5) * .25, .2 + r() * .18, (r() - .5) * .2)); }
  const rug = new T.Mesh(new T.PlaneGeometry(2.2, 1.6), new T.MeshStandardMaterial({ map: canvasTex(256, 180, (c, w, h) => { c.fillStyle = '#8a2a2a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8c060'; c.lineWidth = 6; c.strokeRect(14, 14, w - 28, h - 28); c.strokeRect(34, 34, w - 68, h - 68); c.fillStyle = '#e8c060'; c.beginPath(); c.arc(w / 2, h / 2, 26, 0, 7); c.fill(); }), roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(-2.4, .005, 1.6); scene.add(rug);
  scene.add(box(1.6, .45, .4, 0x6a3a22, -4.0, .225, 2.2)); const tv = new T.Mesh(new T.BoxGeometry(1.1, .65, .05), K.mat(0x0a0a0a, { roughness: .2 })); tv.position.set(-4.0, .9, 2.2); tv.rotation.y = PI / 2; scene.add(tv);
  makTex(scene); return scene; }
function makTex(scene) { texWalk(scene, (o, c, g, ty) => { if (ty !== 'BoxGeometry') return;
  if (c === 0x6a4a32 || c === 0x6a3a22 || c === 0x5a3a22) texOn(o, PR.beamHD(), Math.max(g.width, .2) / 1.5, Math.max(g.height, g.depth), 0xb89a80);
  else if (c === 0xc8dcc4) texOn(o, PR.plasterHD('mk', '#cfe0c8'), Math.max(g.width, g.depth) / 3, g.height / 3, 0xf0f4ea); }); }
// ---------- paper and screens ----------
function fakeLetter() { const t = canvasTex(420, 594, (c, w, h) => { c.fillStyle = '#f8f6f0'; c.fillRect(0, 0, w, h); c.fillStyle = '#0f3a40'; c.fillRect(0, 0, w, 64); c.fillStyle = '#d8b25a'; c.beginPath(); c.arc(40, 32, 20, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '700 26px "Liberation Sans", sans-serif'; c.fillText('BANK SEJAHTERA', 70, 42);
  c.fillStyle = '#1a1a1a'; c.font = '700 24px "Liberation Serif", serif'; c.textAlign = 'center'; c.fillText('NOTIS TUNTUTAN HUTANG', w / 2, 120); c.textAlign = 'left'; c.font = '17px "Liberation Serif", serif'; c.fillText('Kepada: Encik Izzuddin', 30, 168); c.fillText('Jumlah tertunggak:', 30, 200); c.font = '700 26px "Liberation Serif", serif'; c.fillStyle = '#b01e1e'; c.fillText('RM 850,000.00', 30, 236);
  c.fillStyle = '#5a5a5a'; for (let i = 0; i < 11; i++) c.fillRect(30, 270 + i * 22, i % 4 === 3 ? 230 : 350, 5); c.strokeStyle = '#b01e1e'; c.lineWidth = 4; c.save(); c.translate(300, 520); c.rotate(-.25); c.strokeRect(-80, -26, 160, 52); c.fillStyle = '#b01e1e'; c.font = '700 22px "Liberation Sans", sans-serif'; c.textAlign = 'center'; c.fillText('SEGERA', 0, 8); c.restore(); });
  const g = new T.Group(); const p = new T.Mesh(new T.PlaneGeometry(.21, .297), new T.MeshStandardMaterial({ map: t, roughness: .85, side: T.DoubleSide })); g.add(p); return g; }
function shareTex() { return canvasTex(360, 720, (c, w, h) => { c.fillStyle = '#0a0a0c'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4f2ec'; c.save(); c.translate(w / 2, h / 2); c.rotate(-.03); c.fillRect(-150, -230, 300, 440);
  c.fillStyle = '#1a1a1a'; c.textAlign = 'center'; c.font = '700 17px "Liberation Serif", serif'; c.fillText('SURAT PINDAH MILIK SAHAM', 0, -190); c.font = '12px "Liberation Serif", serif'; c.fillText('IZZ BINA SDN BHD', 0, -168);
  c.textAlign = 'left'; c.fillStyle = '#5a5a5a'; for (let i = 0; i < 6; i++) c.fillRect(-125, -140 + i * 16, i % 3 === 2 ? 160 : 250, 4);
  c.fillStyle = '#b01e1e'; c.font = '700 54px "Liberation Sans", sans-serif'; c.textAlign = 'center'; c.fillText('51%', 0, 20); c.fillStyle = '#1a1a1a'; c.font = '14px "Liberation Serif", serif'; c.fillText('saham dipindahkan kepada: ARIF', 0, 48);
  c.fillStyle = '#5a5a5a'; for (let i = 0; i < 4; i++) c.fillRect(-125, 72 + i * 16, 250, 4); c.strokeStyle = '#1a2a8a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-100, 180); c.bezierCurveTo(-80, 150, -60, 200, -40, 165); c.bezierCurveTo(-20, 140, 0, 190, 20, 170); c.stroke();
  c.fillStyle = '#1a1a1a'; c.font = '12px "Liberation Serif", serif'; c.textAlign = 'left'; c.fillText('Tandatangan: IZZAH (wakil)', -110, 200); c.restore();
  c.fillStyle = 'rgba(255,255,255,.9)'; c.font = '20px "Liberation Sans", sans-serif'; c.textAlign = 'left'; c.fillText('‹  Galeri', 16, 38); }); }
function izzahMsgTex(u = 1) { return canvasTex(360, 720, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1a1f24'); g.addColorStop(1, '#0d1114'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#202c33'; c.fillRect(0, 0, w, 84); c.fillStyle = '#d8b0a0'; c.beginPath(); c.arc(48, 46, 22, 0, 7); c.fill(); c.fillStyle = '#e9edef'; c.font = '700 22px "Liberation Sans", sans-serif'; c.fillText('Izzah ❤', 82, 44); c.fillStyle = '#8696a0'; c.font = '15px "Liberation Sans", sans-serif'; c.fillText('dalam talian', 82, 66);
  c.fillStyle = '#8696a0'; c.font = '14px "Liberation Sans", sans-serif'; c.textAlign = 'center'; c.fillText('12:04 PG', w / 2, 120); c.textAlign = 'left';
  const L = ['Abang…', 'maafkan Izzah 😢', 'Esok… Mak suruh Izzah', 'sign satu lagi.']; const n = Math.max(1, Math.round(u * 3));
  const B = [[L[0]], [L[1]], [L[2], L[3]]].slice(0, n); let y = 150; c.font = '20px "Liberation Sans", sans-serif';
  for (const lines of B) { const bw = Math.max(...lines.map(s => c.measureText(s).width)) + 30, bh = 18 + lines.length * 26; c.fillStyle = '#202c33'; c.beginPath(); c.roundRect(16, y, bw, bh, 12); c.fill(); c.fillStyle = '#e9edef'; lines.forEach((s, i) => c.fillText(s, 30, y + 32 + i * 26)); y += bh + 12; }
  c.fillStyle = '#202c33'; c.beginPath(); c.roundRect(12, h - 66, w - 24, 50, 25); c.fill(); c.fillStyle = '#8696a0'; c.font = '18px "Liberation Sans", sans-serif'; c.fillText('Taip mesej', 34, h - 35); }); }
/** a wet-look pass for a character in the rain: darker, glossier clothes */
function wetLook(p, k = 1) { p.traverse(o => { if (o.isMesh && o.material && o.material.color && !o.userData.wet) { o.material = o.material.clone(); o.material.color.multiplyScalar(1 - .25 * k); if ('roughness' in o.material) o.material.roughness = Math.max(.15, o.material.roughness * (1 - .55 * k)); o.userData.wet = 1; } }); }

/** Arif's black umbrella: canopy (8 ribs), shaft, crook handle; the group origin is the hand grip */
function umbrella() { const g = new T.Group();   // a wet black-navy canopy (clearcoat sheen so it reads solid against the night), ribs inside and out, a ferrule on top
  const c = K.mesh(new T.ConeGeometry(.62, .26, 8, 1, true), new T.MeshPhysicalMaterial({ color: 0x252f44, roughness: .3, metalness: .05, clearcoat: 1, clearcoatRoughness: .06, side: T.FrontSide }), 0, .92, 0); g.add(c);
  g.add(K.mesh(new T.ConeGeometry(.615, .255, 8, 1, true), new T.MeshStandardMaterial({ color: 0x46526e, roughness: .6, side: T.BackSide }), 0, .915, 0));
  const ap = V3(0, 1.05, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, rim = V3(Math.cos(a) * .62, .79, Math.sin(a) * .62);
    for (const [y0, rr, col] of [[.004, .0055, 0x5a606a], [-.012, .005, 0x8a8f98]]) { const p0 = ap.clone().add(V3(0, y0, 0)), p1 = rim.clone().add(V3(0, y0, 0)), L = p0.distanceTo(p1);
      const r = K.mesh(new T.CylinderGeometry(rr, rr, L, 5), K.mat(col, { metalness: .7, roughness: .35 }), 0, 0, 0); r.position.copy(p0).lerp(p1, .5); r.quaternion.setFromUnitVectors(V3(0, 1, 0), p1.clone().sub(p0).normalize()); g.add(r); }
    const st = K.mesh(new T.CylinderGeometry(.004, .004, .34, 5), K.mat(0x8a8f98, { metalness: .7, roughness: .35 }), 0, 0, 0), q0 = V3(0, .62, 0), q1 = rim.clone().multiplyScalar(.55).setY(.86);
    st.position.copy(q0).lerp(q1, .5); st.scale.y = q0.distanceTo(q1) / .34; st.quaternion.setFromUnitVectors(V3(0, 1, 0), q1.clone().sub(q0).normalize()); g.add(st); }
  g.add(cyl(.012, .006, .07, 0x9a9a9e, 0, 1.08, 0, 8));
  g.add(cyl(.008, .008, .95, 0x2a2a2c, 0, .5, 0, 8)); const h = K.mesh(new T.TorusGeometry(.04, .009, 6, 12, PI), K.mat(0x3a2418, { roughness: .5 }), .04, 0, 0); h.rotation.z = PI; g.add(h);
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; g.add(K.mesh(new T.SphereGeometry(.012, 6, 4), K.mat(0x9a9a9e, { metalness: .8 }), Math.cos(a) * .62, .79, Math.sin(a) * .62)); } return g; }
/** a water splash: droplets thrown up and out from a point, then falling; pure function of the time since the hit */
function splashSys(scene, n = 260) { const m = new T.InstancedMesh(new T.SphereGeometry(.018, 6, 4), new T.MeshBasicMaterial({ color: 0xb8c8e0, transparent: true, opacity: .7, depthWrite: false, fog: false }), n); m.frustumCulled = false; scene.add(m);
  const r = rng(31), V = []; for (let i = 0; i < n; i++) V.push([(r() - .2) * 3.2, 2 + r() * 3.2, (r() - .5) * 1.6 - 1.2 * r(), .6 + r() * 1.4]);
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), P0 = new T.Vector3(), S = new T.Vector3();
  return { mesh: m, update(T0, t0, at, dir = 1) { const t = T0 - t0; for (let i = 0; i < n; i++) { const [vx, vy, vz, s] = V[i]; if (t < 0 || t > 1.6) { S.set(0, 0, 0); } else { P0.set(at.x + vx * dir * t, Math.max(.01, at.y + vy * t - 4.9 * t * t), at.z + vz * t); S.set(s, s * (1 + 2 * Math.max(0, 1 - t * 2)), s); }
    M4.compose(P0, Q, S); m.setMatrixAt(i, M4); } m.instanceMatrix.needsUpdate = true; m.material.opacity = .75 * (1 - clamp((t - 1.0) / .6)); } };
}

/** the BMW's headlamps (+x is the car's front): two spot beams and two glows, off until car.lightsOn(k) */
function carLights(car, scene) { const L = [], G = []; for (const z of [-.66, .66]) { const l = new T.SpotLight(0xeaf4ff, 0, 18, .45, .5, 1.2); l.position.set(2.4, .8, z); const tg = new T.Object3D(); tg.position.set(9, 0, z * 1.5); car.add(l, tg); l.target = tg; L.push(l);
  const g = glowSprite(.7, '235,244,255', 0); g.position.set(2.46, .8, z); car.add(g); G.push(g); }
  const tl = []; for (const z of [-.7, .7]) { const g = glowSprite(.35, '255,40,30', 0); g.position.set(-2.42, .85, z); car.add(g); tl.push(g); }
  car.lightsOn = k => { L.forEach(l => l.intensity = 60 * k); G.forEach(g => g.material.opacity = .95 * k); tl.forEach(g => g.material.opacity = .8 * k); }; }
