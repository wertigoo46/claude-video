// ================= Menantu Yang Dihina — Episod 4: sets, cast and props =================
// ceoRoom(): Din's own company board room (IZZ BINA SDN BHD): the Driver Grab board room re-dressed: the IZZ BINA logo wall,
//   the agenda on the screen (pindahan saham, pelantikan CEO baharu), ARIF's new name plate at the head, a door on the right
//   wall into a corridor (the guards drag me out through it; Mak shouts from it).
// houseDay(): Mak's house from the street the morning after the rain: the gate shut with a chain and padlock, the road still wet.
// makDay(): Mak's dining room in the morning, the lauk cleared: the blue file, the three sheets, the lawyer's briefcase.
// makKitchen(o): the kitchen at the back: Kak Ira at the sink (o.night: midnight, moonlight and her phone only).
// lawyerOffice(): my lawyer's office: law books, the desk, the window.
// Paper and screens: the divorce + harta sepencarian form, the police report, call screens, Kak Ira's message.
const CO = 'IZZ BINA';
/** remove scene children whose position is within e of (x, ?, z) */
function dropAt(scene, x, z, e = .06, y) { scene.children.filter(m => Math.abs(m.position.x - x) < e && Math.abs(m.position.z - z) < e && (y == null || Math.abs(m.position.y - y) < e)).forEach(m => scene.remove(m)); }
function agendaTex() { return canvasTex(1280, 720, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#0e1c34'); gr.addColorStop(1, '#16304e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#d8b060'; g.beginPath(); g.moveTo(90, 150); g.lineTo(150, 80); g.lineTo(210, 150); g.closePath(); g.fill(); g.fillStyle = '#0e1c34'; g.fillRect(132, 112, 36, 38);
  g.fillStyle = '#f2ece0'; g.font = '800 64px Inter, Arial'; g.fillText('IZZ BINA SDN BHD', 240, 138); g.fillStyle = '#d8b060'; g.font = '600 34px Inter, Arial'; g.fillText('MESYUARAT LEMBAGA PENGARAH', 92, 250);
  g.fillStyle = '#c8d4e4'; g.font = '500 40px Inter, Arial'; ['1.  Pengesahan pindahan saham 51%', '2.  Pelantikan Ketua Pegawai Eksekutif baharu', '3.  Hal-hal lain'].forEach((s, i) => g.fillText(s, 110, 350 + i * 82));
  g.fillStyle = 'rgba(216,176,96,.6)'; g.fillRect(92, 280, w - 184, 3); }); }
function namePlate4(txt, sub) { const t = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#121418'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8b060'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#e8c878'; g.textAlign = 'center'; g.font = '800 54px Inter, Arial'; g.fillText(txt, w / 2, 66); g.font = '500 24px Inter, Arial'; g.fillStyle = '#c8ccd2'; g.fillText(sub, w / 2, 104); });
  const g = new T.Group(); const b = K.mesh(new T.BoxGeometry(.34, .09, .05), K.mat(0x121418, { roughness: .3, metalness: .4 })); b.rotation.x = -.35; g.add(b); const f = new T.Mesh(new T.PlaneGeometry(.33, .082), new T.MeshBasicMaterial({ map: t, toneMapped: false })); f.position.set(0, .009, .026); f.rotation.x = -.35; g.add(f); return g; }
function ceoRoom() {
  const scene = boardRoom3();
  dropAt(scene, -5.87, -.5, .05);                                                   // the old logo, ring and disc
  const logo = K.sign(CO, 2.4, .55, { bg: '#e2e0da', color: '#1c2a44', font: '800 110px Inter, Arial' }); logo.position.set(-5.88, 2.55, -.5); logo.rotation.y = PI / 2; scene.add(logo);
  const sub = K.sign('SDN BHD  ·  PEMBINAAN & HARTANAH', 2.4, .18, { bg: '#e2e0da', color: '#8a6a30', font: '600 40px Inter, Arial' }); sub.position.set(-5.88, 2.18, -.5); sub.rotation.y = PI / 2; scene.add(sub);
  const em = new T.Mesh(new T.ShapeGeometry(new T.Shape([new T.Vector2(-.32, 0), new T.Vector2(0, .34), new T.Vector2(.32, 0)])), K.mat(0xc8a040, { metalness: .8, roughness: .3, side: T.DoubleSide })); em.position.set(-5.87, 3.05, -.5); em.rotation.y = PI / 2; scene.add(em);
  scene.screen.material.map = agendaTex(); scene.screen.material.needsUpdate = true;
  const np = namePlate4('ARIF', 'KETUA PEGAWAI EKSEKUTIF'); np.position.set(0, .93, -2.32); scene.add(np); scene.plate = np;
  // the right wall with a door at z 2.0..3.2 into a corridor (x 6..8.4)
  dropAt(scene, 6, 1, .05, 2);
  const WC = 0xe2e0da; scene.add(box(.2, 4, 7, WC, 6, 2, -1.5)); scene.add(box(.2, 4, 3.8, WC, 6, 2, 5.1)); scene.add(box(.2, 1.6, 1.2, WC, 6, 3.2, 2.6));
  for (const z of [2.0, 3.2]) scene.add(box(.26, 2.4, .06, 0x3a2a1e, 6, 1.2, z)); scene.add(box(.26, .06, 1.26, 0x3a2a1e, 6, 2.4, 2.6));
  const leaf = new T.Group(); leaf.position.set(6.1, 0, 3.2); leaf.rotation.y = -2.0; scene.add(leaf); leaf.add(box(.05, 2.35, 1.16, 0x5a3a24, 0, 1.18, -.58)); leaf.add(box(.06, .04, .16, 0xc8ccd2, .03, 1.05, -1.0, { metalness: .9, roughness: .2 }));
  scene.add(box(.2, 4, 12, 0xd8d4cc, 8.5, 2, 1)); const cf = K.mesh(new T.PlaneGeometry(2.6, 12), K.mat(0x8a8478, { roughness: .9 })); cf.rotation.x = -PI / 2; cf.position.set(7.25, .006, 1); scene.add(cf);
  for (let i = 0; i < 3; i++) { scene.add(box(.4, .03, .4, 0xfff4e0, 7.2, 3.98, -1 + i * 2.5, { emissive: 0xfff0d8, emissiveIntensity: 1.1 })); const l = new T.PointLight(0xffeedc, 1.6, 4, 1.6); l.position.set(7.2, 3.5, -1 + i * 2.5); scene.add(l); }
  { const art = K.mesh(new T.PlaneGeometry(1.2, .8), new T.MeshStandardMaterial({ map: canvasTex(300, 200, (g, w, h) => { g.fillStyle = '#e8e0d0'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c2a44'; g.fillRect(20, 120, 50, 60); g.fillRect(80, 60, 40, 120); g.fillRect(130, 90, 60, 90); g.fillStyle = '#c8a040'; g.fillRect(200, 40, 34, 140); g.fillRect(240, 100, 40, 80); }) })); art.position.set(8.39, 1.8, 2.6); art.rotation.y = -PI / 2; scene.add(art); }
  plant(7.9, 0, 4.6, 1.5, 0x2e5a2a);
  // the carpet: a recipe texture so the floor is not flat grey
  scene.children.filter(o => o.isMesh && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width === 20).forEach(o => texOn(o, PR.stoneHD ? PR.stoneHD() : PR.plasterHD('cp', '#5a5f66'), 8, 8, 0x6a6e76));
  scene.door = V3(6, 0, 2.6); return scene; }
/** the board: seven directors in the side chairs (lite faces not needed: they are mid-ground) */
function seatBoard(scene) { const L = [scene.L[1], scene.L[2], scene.L[3], scene.R[0], scene.R[1], scene.R[2], scene.R[3]]; return L.map((ch, i) => seatIn(ch, director(i))); }

// ---------- Mak's house from the street, the morning after the rain ----------
function houseDay() {
  const scene = rainNight();
  scene.traverse(o => { if (o.isInstancedMesh) o.visible = false; });
  scene.background = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7fa8d8'); gr.addColorStop(.6, '#cfe0ee'); gr.addColorStop(1, '#eef0e8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new T.Fog(0xdfe8ee, 18, 60);
  scene.traverse(o => { if (o.isPointLight || o.isSpotLight) o.intensity *= .15; if (o.isHemisphereLight) { o.color.setHex(0xe8f0ff); o.groundColor.setHex(0x6a6050); o.intensity = 1.25; } if (o.isAmbientLight) o.intensity = .35;
    if (o.isDirectionalLight) { o.color.setHex(0xfff0dc); o.intensity = 2.8; o.position.set(7, 9, 9); } if (o.isSprite) o.visible = false; });
  // the far houses become day houses
  scene.children.filter(o => o.isMesh && Math.abs(o.position.z - 12.5) < .1).forEach(o => { o.material = o.material.clone(); o.material.color.setHex(0xd8ccb8); });
  // the gate slid shut, a chain and padlock at the post
  // the open sliding leaf is taken away; a shut leaf fills the gap in line with the fence grille, the same height as the wall + grille,
  // between two square gate posts, with the chain round the leaf's last bar and the post
  const gate = scene.children.find(o => o.isGroup && o.children.length > 4 && o.children.every(m => Math.abs(m.position.z - .03) < .02)); if (gate) scene.remove(gate);
  grilleRun(scene, -1.56, .36, -.2, 2.05); for (const x of [-1.64, .44]) scene.add(box(.13, 2.2, .13, 0xd8ccb8, x, 1.1, -.2, { roughness: .85 }));
  for (const x of [-1.64, .44]) scene.add(box(.16, .05, .16, 0xc8bca8, x, 2.22, -.2, { roughness: .85 }));
  const CH = K.mat(0xb8bcc2, { metalness: .9, roughness: .3 });
  for (let i = 0; i < 7; i++) { const l = K.mesh(new T.TorusGeometry(.022, .006, 6, 12), CH, .38, .88 + i * .035, -.17 + (i % 2) * .01); l.rotation.y = i % 2 ? PI / 2 : 0; scene.add(l); }
  const lock = new T.Group(); lock.position.set(.38, .84, -.15); scene.add(lock); lock.add(box(.07, .08, .03, 0xc8a040, 0, 0, 0, { metalness: .8, roughness: .3 })); const sh = K.mesh(new T.TorusGeometry(.024, .007, 8, 16, PI), CH, 0, .04, 0); lock.add(sh); scene.lock = lock;
  // the doorway: the front door open, the grille open; a warm hall behind
  dropAt(scene, -.9, -4.38, .05); scene.children.filter(o => o.isMesh && o.geometry.type === 'BoxGeometry' && Math.abs(o.position.z + 4.3) < .02 && o.geometry.parameters.height === 2.1).forEach(o => scene.remove(o));
  scene.add(box(.9, 2.1, .02, 0x3a2c22, -.9, 1.05, -4.395)); { const hl = new T.PointLight(0xffd8a8, 1.6, 3, 1.6); hl.position.set(-.9, 1.8, -3.9); scene.add(hl); }
  const dl = box(.06, 2.1, .9, 0x6a4428, -1.38, 1.05, -4.88); scene.add(dl);   // the door swung inward, into the hall
  // the lawyer's car at the kerb behind Arif's BMW
  const lc = myvi(0xe8e8ea, false); lc.position.set(3.2, 0, 2.2); scene.add(lc);
  return scene; }

// ---------- Mak's dining room, morning: the signing ----------
function blueFile() { const g = new T.Group(); const B = K.mat(0x1a3a8a, { roughness: .55 }); g.add(box(.25, .012, .33, 0x1a3a8a, 0, 0, 0, { roughness: .55 })); g.add(box(.012, .03, .33, 0x14306e, -.125, .01, 0)); g.add(box(.23, .012, .31, 0xf6f4ee, .006, .014, 0, { roughness: .9 })); return g; }
function formTex4(signed = 0, page = 1) { return canvasTex(420, 594, (c, w, h) => { c.fillStyle = '#f8f6f0'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1a1a'; c.textAlign = 'center';
  if (page === 3) { c.font = '700 26px "Liberation Serif", serif'; c.fillText('LAPORAN', w / 2, 70); c.font = '13px "Liberation Serif", serif'; c.fillText('(salinan pengadu)', w / 2, 92); c.textAlign = 'left'; c.fillStyle = '#6a6a6a'; for (let i = 0; i < 14; i++) c.fillRect(40, 130 + i * 22, i % 4 === 3 ? 200 : 340, 5); }
  else { c.font = '700 20px "Liberation Serif", serif'; c.fillText('BORANG TUNTUTAN PERCERAIAN', w / 2, 60); c.font = '700 16px "Liberation Serif", serif'; c.fillText('DAN TUNTUTAN HARTA SEPENCARIAN', w / 2, 84); c.fillRect(40, 100, w - 80, 2);
    c.textAlign = 'left'; c.font = '14px "Liberation Serif", serif'; c.fillText('Plaintif  :  NUR IZZAH', 40, 132); c.fillText('Defendan :  IZZUDDIN', 40, 154);
    c.font = '700 15px "Liberation Serif", serif'; c.fillText('Tuntutan:', 40, 192); c.font = '15px "Liberation Serif", serif';
    [['1.  Rumah kediaman', '50%'], ['2.  Kenderaan', '50%'], ['3.  Semua harta alih dan', ''], ['     tak alih Defendan', '50%']].forEach(([a, b], i) => { c.fillStyle = '#1a1a1a'; c.fillText(a, 50, 222 + i * 26); c.fillStyle = '#b01e1e'; c.font = '700 15px "Liberation Serif", serif'; c.fillText(b, 330, 222 + i * 26); c.font = '15px "Liberation Serif", serif'; });
    c.fillStyle = '#7a7a7a'; for (let i = 0; i < 7; i++) c.fillRect(40, 340 + i * 18, i % 3 === 2 ? 200 : 340, 4); }
  c.fillStyle = '#1a1a1a'; c.font = '13px "Liberation Serif", serif'; c.textAlign = 'left'; c.fillText('Tandatangan Plaintif:', 40, 510); c.fillRect(190, 512, 180, 1.5);
  if (signed) { c.strokeStyle = '#1a2a8a'; c.lineWidth = 2.5; c.beginPath(); const s = signed; c.moveTo(200, 505); c.bezierCurveTo(215, 478, 230 * s + 10 * (1 - s), 520, 250, 492); if (s > .5) c.bezierCurveTo(268, 470, 290, 515, 320, 495); c.stroke(); }
  c.font = '11px "Liberation Serif", serif'; c.fillStyle = '#6a6a6a'; c.fillText('Muka surat ' + page + ' / 3', w - 110, h - 24); }); }
function sheet4(tex, w = .21, h = .297) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, roughness: .9, side: T.DoubleSide })); m.rotation.x = -PI / 2; return m; }
function penProp(col = 0x1a1a2e) { const g = new T.Group(); g.add(K.mesh(new T.CylinderGeometry(.006, .005, .14, 12), K.mat(col, { metalness: .5, roughness: .3 }))); g.add(K.mesh(new T.CylinderGeometry(.0065, .0065, .02, 12), K.mat(0xd8b060, { metalness: .9, roughness: .2 }), 0, .05, 0)); return g; }
function briefcase() { const g = new T.Group(); g.add(box(.44, .32, .1, 0x2a1a10, 0, .16, 0, { roughness: .45 })); g.add(box(.14, .03, .03, 0x1a1a1a, 0, .34, 0)); for (const s of [-1, 1]) g.add(box(.03, .02, .11, 0xc8a040, s * .14, .26, 0, { metalness: .9, roughness: .2 })); return g; }
function makDay() {
  const scene = makHouse(); scene.background = new T.Color(0xe8e0cc);
  scene.traverse(o => { if (o.isDirectionalLight && o.castShadow) { o.color.setHex(0xfff2dc); o.intensity = 2.4; o.position.set(6, 4.5, 2.5); } });
  scene.table.children.slice(6).forEach(o => o.visible = false);               // the lauk cleared away
  const T0 = scene.table; scene.file = blueFile(); scene.file.position.set(.55, .785, -.05); scene.file.rotation.y = .2; T0.add(scene.file);
  scene.sheets = [1, 2, 3].map(i => { const s = sheet4(formTex4(0, i)); s.position.set(-.02 + i * .004, .79 + (4 - i) * .0015, -.22 - i * .006); s.rotation.z = PI + .03 * (i - 1); T0.add(s); return s; });
  scene.pen = penProp(); scene.add(scene.pen); scene.pen.position.set(-.2, .795, -.7); scene.pen.rotation.set(PI / 2, 0, .6);
  const bc = briefcase(); bc.position.set(.95, 0, .55); bc.rotation.y = -.3; scene.add(bc);
  for (const [x, z] of [[.35, -.95], [.6, -.2]]) { const wg = waterGlass(); wg.position.set(x, .785, z); scene.add(wg); }
  return scene; }

// ---------- the kitchen ----------
function makKitchen(o = {}) { const N = !!o.night;
  const scene = new T.Scene(); scene.background = new T.Color(N ? 0x05070c : 0xe0e4e0);
  scene.add(new T.HemisphereLight(N ? 0x30405a : 0xf6f2ea, N ? 0x080808 : 0x6a6050, N ? .25 : 1.0)); scene.add(new T.AmbientLight(N ? 0x202838 : 0xfff4e6, N ? .12 : .3));
  const sun = new T.DirectionalLight(N ? 0x8aa4e0 : 0xfff0d8, N ? .9 : 2.6); sun.position.set(-1.2, 3.2, -4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); scene.add(sun);
  const fl = new T.Mesh(new T.PlaneGeometry(6, 6), new T.MeshStandardMaterial({ map: texRep(tileTex('#d8d0c0', '#b8ae9c'), 7, 7), roughness: .3 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  const WALL = 0xeae6dc; scene.add(box(6, .9, .1, WALL, 0, 2.55, -1.65)); scene.add(box(1.8, 1.1, .1, WALL, -2.1, 1.55, -1.65)); scene.add(box(2.6, 1.1, .1, WALL, 1.7, 1.55, -1.65)); scene.add(box(6, 1.0, .1, WALL, 0, .5, -1.65));
  scene.add(box(.1, 3, 4, WALL, -2.4, 1.5, .3)); scene.add(box(.1, 3, 1.6, WALL, 2.4, 1.5, -.9)); scene.add(box(.1, 3, 1.4, WALL, 2.4, 1.5, 1.6)); scene.add(box(.1, .7, 1.0, WALL, 2.4, 2.65, .4)); scene.add(box(6, .1, 4, 0xf4f2ea, 0, 3.0, .3));
  // the doorway (x 2.4, z -.1..0.9) looks into the dining room: warm light beyond
  { const dr = K.mesh(new T.PlaneGeometry(1.0, 2.3), new T.MeshBasicMaterial({ color: N ? 0x1a140e : 0xf4dcb0, toneMapped: false }), 2.6, 1.15, .4); dr.rotation.y = -PI / 2; scene.add(dr); if (!N) { const l = new T.PointLight(0xffd8a8, 2.5, 3.5, 1.6); l.position.set(2.2, 1.8, .4); scene.add(l); } }
  // the window over the sink (x -.3..0.8, y 1.0..2.1) with a grille, the morning (or the moon) behind
  { const sky = K.mesh(new T.PlaneGeometry(1.1, 1.1), new T.MeshBasicMaterial({ map: canvasTex(64, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, N ? '#0c1426' : '#bcd8f0'); gr.addColorStop(1, N ? '#1a2238' : '#f0f4e8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), toneMapped: false }), .25, 1.55, -1.75); scene.add(sky);
    const G = K.mat(0x2a2a2e, { metalness: .6, roughness: .4 }); for (let x = -.25; x <= .76; x += .12) scene.add(K.mesh(new T.BoxGeometry(.014, 1.1, .014), G, x, 1.55, -1.62)); for (const y of [1.15, 1.95]) scene.add(K.mesh(new T.BoxGeometry(1.1, .014, .014), G, .25, y, -1.62));
    for (const x of [-.32, .82]) scene.add(box(.04, 1.14, .08, 0xf2f0ea, x, 1.55, -1.62)); }
  // tiles on the back wall over the counter (a border row), the counter, the sink, the stove, the cabinets
  { const tt = new T.Mesh(new T.PlaneGeometry(4.6, .5), new T.MeshStandardMaterial({ map: texRep(tileTex('#f2f2ee', '#c8c8c0'), 14, 1.5), roughness: .2 })); tt.position.set(-.1, 1.15, -1.595); scene.add(tt); scene.add(box(4.6, .05, .012, 0x2a6a8a, -.1, 1.42, -1.59)); }
  scene.add(box(4.6, .86, .6, 0x8a6a4a, -.1, .43, -1.3)); scene.add(box(4.66, .05, .64, 0x3a3a3c, -.1, .885, -1.3, { roughness: .25, metalness: .2 }));
  scene.add(box(.6, .02, .42, 0xc8ccd2, .25, .9, -1.32, { metalness: .9, roughness: .2 })); scene.add(cyl(.012, .012, .3, 0xc8ccd2, .25, 1.05, -1.52, 12)); { const sp = K.mesh(new T.CylinderGeometry(.01, .01, .16, 10), K.mat(0xc8ccd2, { metalness: .9, roughness: .2 }), .25, 1.19, -1.45); sp.rotation.x = PI / 2; scene.add(sp); }
  scene.add(box(.7, .08, .45, 0x1a1a1c, -1.4, .93, -1.3, { roughness: .3, metalness: .5 })); for (const x of [-1.58, -1.22]) { const b = K.mesh(new T.TorusGeometry(.08, .012, 8, 24), K.mat(0x3a3a3a, { metalness: .6 }), x, .975, -1.3); b.rotation.x = PI / 2; scene.add(b); }
  { const kt = new T.Group(); kt.position.set(-1.22, .98, -1.3); scene.add(kt); kt.add(K.mesh(new T.CylinderGeometry(.08, .1, .16, 24), K.mat(0xc8ccd2, { metalness: .9, roughness: .25 }), 0, .08, 0)); kt.add(K.mesh(new T.TorusGeometry(.06, .01, 8, 16, PI), K.mat(0x1a1a1a), 0, .19, 0)); }
  { const pot = K.mesh(new T.CylinderGeometry(.13, .12, .14, 24), K.mat(0x8a8e94, { metalness: .8, roughness: .3 }), -1.58, 1.04, -1.3); scene.add(pot); }
  scene.add(box(.32, .26, .32, 0xf2f0ea, 1.2, 1.04, -1.4)); scene.add(K.mesh(new T.CylinderGeometry(.12, .13, .02, 20), K.mat(0x3a3a3c), 1.2, 1.18, -1.4));            // rice cooker
  { const dr = new T.Group(); dr.position.set(.85, .91, -1.38); scene.add(dr); dr.add(box(.4, .02, .3, 0xd8dce0, 0, 0, 0, { metalness: .8 })); for (let i = 0; i < 5; i++) { const pl = K.mesh(new T.CylinderGeometry(.1, .1, .012, 24), K.mat([0xf6f4ee, 0x9ac8a8, 0xf6f4ee, 0xe8c070, 0xf6f4ee][i], { roughness: .4 }), -.14 + i * .07, .1, 0); pl.rotation.z = PI / 2; dr.add(pl); } }
  scene.add(box(3.2, .7, .35, 0x8a6a4a, -.6, 2.4, -1.42)); for (let i = 0; i < 4; i++) scene.add(box(.02, .66, .01, 0x5a4030, -2.0 + i * .8, 2.4, -1.24));
  scene.add(box(.7, 1.8, .66, 0xe8ecee, -2.0, .9, .3, { roughness: .3, metalness: .3 })); for (let i = 0; i < 5; i++) scene.add(box(.06, .06, .01, [0xd83a3a, 0xf2c83a, 0x3a8ad8, 0x3ab86a, 0xe87a3a][i], -1.66, 1.1 + i * .1, .1 + (i % 2) * .2));
  { const gas = cyl(.15, .15, .55, 0xc83a2a, -1.85, .275, -.6, 24); scene.add(gas); }
  scene.add(wallCalendar(1.6, 1.9, -1.59, 0, '2027', 'JANUARI'));
  scene.add(box(.8, .75, .8, 0x6a4a32, 1.4, .375, .9)); const lamp = new T.PointLight(N ? 0x9ab4ff : 0xfff4e6, N ? .0 : 1.2, 4, 1.6); lamp.position.set(0, 2.8, 0); scene.add(lamp);
  if (N) { const m = new T.PointLight(0x8aa4e0, 2.2, 3.5, 1.6); m.position.set(.25, 1.6, -1.1); scene.add(m); }
  texWalk(scene, (o, c, g, ty) => { if (ty !== 'BoxGeometry') return; if (c === 0x8a6a4a) texOn(o, PR.beamHD(), Math.max(g.width, .3) / 1.2, Math.max(g.height, .3), 0xc8a888); else if (c === WALL) texOn(o, PR.plasterHD('kt', '#ece8de'), Math.max(g.width, g.depth) / 3, g.height / 3, 0xf4f2ec); });
  return scene; }

// ---------- my lawyer's office ----------
function lawyerOffice() {
  const scene = new T.Scene(); scene.background = new T.Color(0xdde4ea); scene.add(new T.HemisphereLight(0xf2f6ff, 0x7a6a5a, 1.1));
  const sun = new T.DirectionalLight(0xfff0dc, 2.2); sun.position.set(4, 5, -3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); scene.add(sun);
  const fl = K.mesh(new T.PlaneGeometry(8, 8), K.mat(0x6a4a32, { roughness: .5 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl); texOn(fl, PR.planksHD(), 4, 4, 0xc8a888);
  scene.add(box(8, 3, .1, 0xe6e0d4, 0, 1.5, -2.2)); scene.add(box(.1, 3, 6, 0xe6e0d4, -3, 1.5, 0)); scene.add(box(8, .1, 6, 0xf4f2ea, 0, 3, 0));
  // the bookcase of law reports: spines in rows
  { const bc = new T.Group(); bc.position.set(-.6, 0, -2.0); scene.add(bc); bc.add(box(2.6, 2.4, .36, 0x4a2e1c, 0, 1.2, 0)); const r = rng(9);
    for (let s = 0; s < 5; s++) { bc.add(box(2.5, .03, .3, 0x3a2414, 0, .35 + s * .45, .04)); let x = -1.2; while (x < 1.15) { const w = .04 + r() * .04, hh = .3 + r() * .08; bc.add(box(w, hh, .24, pick(r, [0x7a1a1a, 0x1a2a5a, 0x2a4a2a, 0x6a4a1a, 0x1a1a1a, 0x8a6a2a]), x + w / 2, .37 + s * .45 + hh / 2, .06, { roughness: .7 })); x += w + .005; } } }
  // the window, the city
  { const sk = K.mesh(new T.PlaneGeometry(3, 2.2), new T.MeshBasicMaterial({ map: canvasTex(512, 380, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9cc4ea'); gr.addColorStop(1, '#e8eef2'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 22; i++) { const x = r() * w, bw = 20 + r() * 50, bh = 60 + r() * 220; g.fillStyle = `rgb(${130 + r() * 50},${150 + r() * 40},${170 + r() * 30})`; g.fillRect(x, h - bh, bw, bh); } }), toneMapped: false }), 2.2, 1.6, -2.14); scene.add(sk);
    for (const x of [.7, 2.2, 3.7]) scene.add(box(.06, 2.2, .08, 0x2a2e34, x, 1.6, -2.1)); }
  // the desk, the chair, the papers, the frame
  scene.add(box(1.8, .06, .85, 0x3a2418, .6, .76, -.6, { roughness: .3 })); scene.add(box(1.7, .7, .06, 0x2a1a10, .6, .38, -.98)); for (const x of [-.25, 1.45]) scene.add(box(.06, .73, .8, 0x2a1a10, x, .365, -.6));
  for (let i = 0; i < 3; i++) { const s = sheet4(formTex4(0, 1)); s.position.set(.2 + i * .25, .8 + i * .002, -.55); s.rotation.z = .1 * i; scene.add(s); }
  const lamp = new T.Group(); lamp.position.set(1.3, .79, -.85); scene.add(lamp); lamp.add(cyl(.07, .08, .02, 0x2a5a3a, 0, 0, 0, 20)); lamp.add(cyl(.008, .008, .35, 0xc8a040, 0, .18, 0, 8)); lamp.add(K.mesh(new T.CylinderGeometry(.06, .12, .1, 20, 1, true), K.mat(0x2a6a4a, { side: T.DoubleSide }), 0, .36, 0));
  { const fr = new T.Group(); fr.position.set(-2.94, 1.7, -.4); fr.rotation.y = PI / 2; scene.add(fr); fr.add(box(.6, .45, .03, 0xc8a050, 0, 0, 0, { metalness: .6 })); fr.add(K.mesh(new T.PlaneGeometry(.52, .37), new T.MeshStandardMaterial({ map: canvasTex(260, 185, (g, w, h) => { g.fillStyle = '#f6f2e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a2a4a'; g.textAlign = 'center'; g.font = '700 18px "Liberation Serif", serif'; g.fillText('PEGUAM BELA', w / 2, 60); g.fillText('DAN PEGUAM CARA', w / 2, 84); g.fillStyle = '#9a9a9a'; for (let i = 0; i < 3; i++) g.fillRect(50, 110 + i * 16, 160, 4); }) }), 0, 0, .02)); }
  const ch = officeChair(true); ch.position.set(.6, 0, -1.45); scene.add(ch); scene.chair = ch; { const f = new T.PointLight(0xfff0e0, 4, 4, 1.5); f.position.set(1.2, 1.9, .6); scene.add(f); const r = new T.PointLight(0xdfe8ff, 3, 3, 1.5); r.position.set(-.2, 2.2, -1.9); scene.add(r); }
  texWalk(scene, (o, c, g, ty) => { if (ty === 'BoxGeometry' && c === 0xe6e0d4) texOn(o, PR.plasterHD('lw', '#e8e2d6'), Math.max(g.width, g.depth) / 3, g.height / 3, 0xf4f0e8); });
  return scene; }
/** my lawyer: an Indian man in a charcoal suit, glasses, greying at the temples (my own design, not the Driver Grab lawyer) */
function lawyerDin() { const p = suitMan({ skin: 0x8a5a3a, hair: 0x2a2624, suit: 0x2e3034, tie: 0x6a1a2a, line: [60, 86, 134], recede: 6, glasses: true, moustache: 0x1a1612, s: [1.04, 1, 1.04] }); p.name = 'Peguam Din'; return shoulderFix ? shoulderFix(p) : p; }
/** Arif's lawyer: a younger Malay man, navy suit, slick side part, thin moustache */
function lawyerArif() { const p = suitMan({ skin: 0xc49068, hair: 0x100c0a, suit: 0x1a2240, tie: 0x8a6a2a, line: [54, 84, 134], gloss: 1, quiff: .01, glasses: true }); p.name = 'Peguam Arif'; return shoulderFix ? shoulderFix(p) : p; }
/** Kak Ira: Arif's wife, Mak's eldest (the maroon tudung from Episod 1's wedding) */
const kakIra = () => arifWife();

// ---------- paper and screens ----------
/** a blurred copy of a canvas texture (the intro's letter: nobody can read it yet) */
function blurTex(t, px = 7) { const src = t.image, cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height; const g = cv.getContext('2d'); g.filter = `blur(${px}px)`; g.drawImage(src, 0, 0); const n = new T.CanvasTexture(cv); n.colorSpace = t.colorSpace; n.anisotropy = t.anisotropy; return n; }
function policeTex(u = 1) { return canvasTex(420, 594, (c, w, h) => { c.fillStyle = '#f8f6ee'; c.fillRect(0, 0, w, h); c.fillStyle = '#0f2348'; c.fillRect(0, 0, w, 70); c.fillStyle = '#f2ece0'; c.textAlign = 'center'; c.font = '700 30px "Liberation Sans", sans-serif'; c.fillText('LAPORAN POLIS', w / 2, 46);
  c.textAlign = 'left'; c.fillStyle = '#1a1a1a'; c.font = '13px "Liberation Sans", sans-serif'; c.fillText('No. Repot :  BALAI/0142/27', 34, 98); c.fillRect(34, 108, w - 68, 1.5);
  const rows = [['Suspek', 'IZZUDDIN', '#1a1a1a'], ['Kesalahan', 'PECAH AMANAH JENAYAH', '#b01e1e'], ['Jumlah', 'RM 2,000,000', '#b01e1e'], ['Nama Pengadu', 'NUR IZZAH', '#b01e1e']];
  const n = Math.round(u * 4); rows.slice(0, n).forEach(([a, b, col], i) => { c.fillStyle = '#5a5a5a'; c.font = '14px "Liberation Sans", sans-serif'; c.fillText(a, 34, 150 + i * 62); c.fillStyle = col; c.font = '700 24px "Liberation Sans", sans-serif'; c.fillText(b, 34, 178 + i * 62); });
  c.fillStyle = '#9a9a9a'; for (let i = 0; i < 5; i++) c.fillRect(34, 410 + i * 16, i % 3 === 2 ? 180 : 340, 4);
  if (n >= 4) { c.fillStyle = '#1a1a1a'; c.font = '13px "Liberation Sans", sans-serif'; c.fillText('Tandatangan Pengadu:', 34, 530); c.strokeStyle = '#1a2a8a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(200, 525); c.bezierCurveTo(215, 498, 230, 540, 250, 512); c.bezierCurveTo(268, 490, 290, 535, 320, 515); c.stroke(); }
  c.font = '11px "Liberation Sans", sans-serif'; c.fillStyle = '#6a6a6a'; c.fillText('Muka surat 3 / 3', w - 110, h - 24); }); }
function policeFile() { const g = new T.Group(); g.add(box(.25, .012, .33, 0x8a7a5a, 0, 0, 0, { roughness: .8 })); const s = sheet4(policeTex(1)); s.position.set(.006, .008, 0); g.add(s); g.sheet = s; return g; }
function callTex4(mode = 'ring') { return canvasTex(360, 720, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a1a24'); g.addColorStop(1, '#0a080c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#d8b0a0'; c.beginPath(); c.arc(w / 2, 210, 70, 0, 7); c.fill(); c.fillStyle = '#f2ece4'; c.textAlign = 'center'; c.font = '700 34px "Liberation Sans", sans-serif'; c.fillText('Izzah ❤', w / 2, 330);
  c.fillStyle = mode === 'miss' ? '#ff6a5a' : '#b8c0c8'; c.font = '20px "Liberation Sans", sans-serif'; c.fillText(mode === 'ring' ? 'Memanggil…' : mode === 'miss' ? 'Tiada jawapan' : '00:04', w / 2, 366);
  c.fillStyle = mode === 'live' ? '#3a3a40' : '#e0443a'; c.beginPath(); c.arc(w / 2, 600, 38, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '700 30px "Liberation Sans", sans-serif'; c.fillText('✕', w / 2, 611); }); }
function iraMsgTex(u = 1) { return canvasTex(360, 720, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1a1f24'); g.addColorStop(1, '#0d1114'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#202c33'; c.fillRect(0, 0, w, 84); c.fillStyle = '#9a3a4a'; c.beginPath(); c.arc(48, 46, 22, 0, 7); c.fill(); c.fillStyle = '#e9edef'; c.font = '700 22px "Liberation Sans", sans-serif'; c.fillText('Kak Ira', 82, 44); c.fillStyle = '#8696a0'; c.font = '15px "Liberation Sans", sans-serif'; c.fillText('isteri Arif', 82, 66);
  c.fillStyle = '#8696a0'; c.font = '14px "Liberation Sans", sans-serif'; c.textAlign = 'center'; c.fillText('12:11 PG', w / 2, 120); c.textAlign = 'left';
  const B = [['Din…'], ['jangan pergi balai esok.'], ['Aku tahu apa', 'Arif buat.']].slice(0, Math.max(1, Math.round(u * 3))); let y = 150; c.font = '20px "Liberation Sans", sans-serif';
  for (const lines of B) { const bw = Math.max(...lines.map(s => c.measureText(s).width)) + 30, bh = 18 + lines.length * 26; c.fillStyle = '#202c33'; c.beginPath(); c.roundRect(16, y, bw, bh, 12); c.fill(); c.fillStyle = '#e9edef'; lines.forEach((s, i) => c.fillText(s, 30, y + 32 + i * 26)); y += bh + 12; }
  c.fillStyle = '#202c33'; c.beginPath(); c.roundRect(12, h - 66, w - 24, 50, 25); c.fill(); c.fillStyle = '#8696a0'; c.font = '18px "Liberation Sans", sans-serif'; c.fillText('Taip mesej', 34, h - 35); }); }
/** the company tower at sunset (the Driver Grab street) with the IZZ BINA sign over the entrance */
function towerIzz() { const scene = streetTower(); const sg = canvasTex(1024, 160, (g, w, h) => { g.fillStyle = '#d8b060'; g.font = '900 110px Inter, Arial'; g.textAlign = 'center'; g.fillText('IZZ BINA', w / 2, 120); });
  scene.traverse(o => { if (o.isMesh && o.material && o.material.map && o.material.map.image && o.material.map.image.width === 1024 && o.material.map.image.height === 160) { o.material = o.material.clone(); o.material.map = sg; } }); return scene; }
