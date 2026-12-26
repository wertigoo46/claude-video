// ================= Kononnya Driver Grab — Episod 6 (Penamat) sets =================
// Rina's kitchen (fuller, with a back door onto the night yard), the sepia memories (1993 nikah, 1994, the hospital in 2016),
// Firdaus' desk, the AGM ballroom, the street outside the tower at golden hour, the inside of my old car, the cemetery at sunset.
{ const _g = guest; guest = (...a) => shoulderFix(_g(...a)); }
const SEPIA6 = 'sepia(.6) saturate(.6) contrast(1.04) brightness(1.12)';

// ---------------------------------------------------------------- new people ----------------------------------------------------------------
/** a PDRM officer: dark-blue uniform, peaked cap with a black visor and gold badge, black belt, name tag, epaulettes */
function polis(i = 0) {
  const skins = [0xb07a52, 0xc98d64, 0x9a6440], NAVY = 0x1a2648;
  const p = boy({ skin: skins[i % 3], hair: 0x0c0a08, top: NAVY, bottom: 0x141c34, shoes: 0x0a0a0c, s: i === 1 ? [1.06, 1.02, 1.06] : [1, 1, 1] }); hairSide(p.parts.head, K.mat(0x0c0a08, { roughness: .9 }));
  const h = p.parts.head, cm = K.mat(0x141c38, { roughness: .6 });
  const crown = K.mesh(new T.CylinderGeometry(.27, .25, .1, 48), cm, 0, .47, -.01); crown.scale.z = 1.06; h.add(crown);
  const band = K.mesh(new T.CylinderGeometry(.253, .253, .05, 48, 1, true), K.mat(0x0c0c10, { roughness: .4 }), 0, .405, -.01); band.scale.z = 1.06; h.add(band);
  const vis = K.mesh(new T.CylinderGeometry(.16, .16, .012, 40, 1, false, -PI / 2, PI), K.mat(0x050506, { roughness: .2, metalness: .3 }), 0, .385, .19); vis.rotation.x = .25; vis.scale.z = .75; h.add(vis);
  const bd = K.mesh(new T.CircleGeometry(.04, 24), K.mat(0xd8b050, { metalness: .9, roughness: .25 }), 0, .44, .258); h.add(bd);
  p.add(box(.54, .05, .32, 0x0c0c0e, 0, .86, 0, { roughness: .4 })); p.add(box(.07, .045, .012, 0xc8b060, 0, .86, .162, { metalness: .8, roughness: .3 }));   // belt + buckle
  p.add(box(.1, .022, .006, 0xf2f2f2, .13, 1.3, .154)); p.add(box(.05, .06, .006, 0xd8b050, -.13, 1.3, .154, { metalness: .8, roughness: .3 }));        // name tag + badge
  for (const sx of [-1, 1]) p.add(box(.1, .012, .16, 0x10182e, sx * .2, 1.432, 0));
  p.name = 'Polis ' + (i + 1); return shoulderFix(p);
}
/** Firdaus' lawyer: grey suit, glasses, receding grey hair */
function peguam() { const p = suitMan({ skin: 0xd9a27a, hair: 0x8a8884, suit: 0x4a4c52, tie: 0x2a3a5a, line: [64, 86, 132], recede: 12, glasses: true, s: [1.04, 1, 1.04] }); p.name = 'Peguam'; return shoulderFix(p); }
/** Arwah Puan Sri Zarina: a soft cream tudung, a dusty-rose baju kurung; gentle */
function puanSri() { const p = ladyDirector(0x7a8698, 0x9a5a6a, 0x5a3a44, 0xd9a882); p.name = 'Puan Sri'; return shoulderFix(p); }
/** Tan Sri thirty years ago: black hair and moustache, no glasses, a slimmer navy suit */
function youngTS() { const p = suitMan({ skin: 0xb07a56, hair: 0x16120e, suit: 0x2a2e3a, tie: 0x6a1a28, line: [64, 86, 132], top: .016, moustache: 0x1a1614, s: [1.03, 1, 1.03] }); p.name = 'Tan Sri (muda)'; return shoulderFix(p); }
/** a swaddled baby (Firdaus, a few months old) */
function babyBundle() { const g = new T.Group(); const wr = K.mat(0xf0e6d6, { roughness: .95 });
  const b = K.mesh(new T.SphereGeometry(.12, 32, 20), wr, 0, 0, 0); b.scale.set(1, .8, 1.9); g.add(b);
  const hd = K.mesh(new T.SphereGeometry(.07, 32, 20), K.mat(0xe6c2a0, { flatShading: false }), 0, .03, .21); g.add(hd);
  const hood = K.mesh(new T.SphereGeometry(.085, 32, 20, 0, 2 * PI, 0, PI * .6), wr, 0, .04, .2); hood.rotation.x = -1.2; g.add(hood); return g; }

// ---------------------------------------------------------------- small props ----------------------------------------------------------------
function jar(x, y, z, h = .16, col = 0xc8a060) { const g = new T.Group(); g.position.set(x, y, z); g.add(K.mesh(new T.CylinderGeometry(.055, .055, h, 24), new T.MeshStandardMaterial({ color: 0xe8f0f0, transparent: true, opacity: .55, roughness: .08 }), 0, h / 2, 0));
  g.add(K.mesh(new T.CylinderGeometry(.05, .05, h * .7, 24), K.mat(col, { roughness: .9 }), 0, h * .35, 0)); g.add(K.mesh(new T.CylinderGeometry(.058, .058, .025, 24), K.mat(0xb83a2a, { roughness: .5 }), 0, h + .012, 0)); return g; }
function plant(x, y, z, s = 1, col = 0x3a6a3a) { const g = new T.Group(); g.position.set(x, y, z); g.add(cyl(.1 * s, .075 * s, .17 * s, 0xa86a44, 0, .085 * s, 0, 20)); const r = rng(Math.floor(x * 97 + z * 31 + 7));
  for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI + r(), l = K.mesh(new T.SphereGeometry(.06 * s, 12, 8), K.mat(col, { roughness: .8 }), Math.cos(a) * .07 * s, (.2 + r() * .14) * s, Math.sin(a) * .07 * s); l.scale.set(.7, 1.9, .35); l.rotation.set(Math.sin(a) * .5, -a, Math.cos(a) * .5); g.add(l); } return g; }
function fruitBowl(x, y, z) { const g = new T.Group(); g.position.set(x, y, z); g.add(K.mesh(new T.SphereGeometry(.13, 32, 12, 0, 2 * PI, PI * .55, PI * .45), K.mat(0xd8d0c0, { roughness: .4, side: T.DoubleSide }), 0, .13, 0));
  for (const [dx, dz, c, s] of [[-.04, .02, 0xf0a020, .045], [.05, -.02, 0xf0a020, .045], [0, -.06, 0xc83a2a, .04], [.02, .06, 0x8ac040, .04]]) g.add(K.mesh(new T.SphereGeometry(s, 20, 14), K.mat(c, { roughness: .5 }), dx, .045 + s, dz)); return g; }
function wallCalendar(x, y, z, ry, title, sub, w = .34) { const t = canvasTex(340, 480, (g, W, H) => { g.fillStyle = '#f6f2ea'; g.fillRect(0, 0, W, H); g.fillStyle = '#b8382a'; g.fillRect(0, 0, W, 130); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 44px Inter, Arial'; g.fillText(title, W / 2, 70); g.font = '500 26px Inter, Arial'; g.fillText(sub, W / 2, 110);
    g.fillStyle = '#3a3a3a'; g.font = '500 22px Inter, Arial'; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { const n = r * 7 + c + 1; if (n <= 31) g.fillText(String(n), 30 + c * 47, 180 + r * 62); } });
  const m = new T.Mesh(new T.PlaneGeometry(w, w * 1.41), new T.MeshStandardMaterial({ map: t, roughness: .9 })); m.position.set(x, y, z); m.rotation.y = ry; return m; }
function ceilingFan(x, y, z) { const g = new T.Group(); g.position.set(x, y, z); g.add(cyl(.012, .012, .4, 0x3a3a3a, 0, -.2, 0, 8)); g.add(cyl(.09, .09, .1, 0xd8d4cc, 0, -.42, 0, 24));
  const bl = new T.Group(); bl.position.y = -.45; g.add(bl); for (let i = 0; i < 3; i++) { const b = K.mesh(new T.BoxGeometry(.55, .01, .1), K.mat(0x7a5a3a, { roughness: .6 }), Math.cos(i * 2.09) * .32, 0, Math.sin(i * 2.09) * .32); b.rotation.y = -i * 2.09; bl.add(b); } g.blades = bl; return g; }
/** a lit window plate: soft day or golden light outside (no geometry behind it) */
function dayWindow(scene, x, y, z, w, h, ry = 0, col = '#fff4dc', glow = 1.6) { const t = canvasTex(256, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, col); gr.addColorStop(1, '#f0e0c0'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(120,140,110,.35)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(i * 31 + 10, H - 20 - (i % 3) * 18, 36, 0, 7); g.fill(); } });
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: true })); m.material.color.multiplyScalar(glow); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m);
  const fr = new T.Group(); fr.position.set(x, y, z); fr.rotation.y = ry; scene.add(fr); const fm = K.mat(0xe8e2d8, { roughness: .6 });
  fr.add(K.mesh(new T.BoxGeometry(w + .08, .05, .06), fm, 0, h / 2, .02), K.mesh(new T.BoxGeometry(w + .08, .05, .06), fm, 0, -h / 2, .02), K.mesh(new T.BoxGeometry(.05, h, .06), fm, -w / 2, 0, .02), K.mesh(new T.BoxGeometry(.05, h, .06), fm, w / 2, 0, .02), K.mesh(new T.BoxGeometry(.03, h, .05), fm, 0, 0, .02)); return m; }
function curtains(scene, x, y, z, w, h, ry, col) { const cm = new T.MeshStandardMaterial({ color: col, roughness: .95, side: T.DoubleSide }); const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
  for (const s of [-1, 1]) { const ge = new T.PlaneGeometry(w * .28, h, 20, 1), p = ge.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) / (w * .28) * 18) * .03); ge.computeVertexNormals(); const c = new T.Mesh(ge, cm); c.position.set(s * (w / 2 - w * .1), 0, .06); c.castShadow = true; g.add(c); } return g; }

// ---------------------------------------------------------------- Rina's kitchen, fuller, with the back door ----------------------------------------------------------------
/** kitchen() plus: dish rack, rice cooker, jars on a shelf, fruit, a calendar, plants, a curtain, a doormat; the right wall gets a back door
 *  (opening z 1.25..2.15 at x 3) onto a dark yard where a car's tail lights leave. scene.back.open(k), scene.tail(T0) */
function kitchen6() {
  const scene = kitchen();
  const rw = scene.children.find(o => o.isMesh && o.geometry.type === 'BoxGeometry' && Math.abs(o.position.x - 3.0) < .01 && o.geometry.parameters.depth === 6); if (rw) scene.remove(rw);
  const wall2 = K.mat(0xcdbb98, { roughness: .95 });
  scene.add(K.mesh(new T.BoxGeometry(.12, 2.8, 4.25), wall2, 3.0, 1.4, -.875), K.mesh(new T.BoxGeometry(.12, 2.8, .85), wall2, 3.0, 1.4, 2.575), K.mesh(new T.BoxGeometry(.12, .7, .9), wall2, 3.0, 2.45, 1.7));
  const trimM = K.mat(0x6a4a30, { roughness: .6 }); scene.add(K.mesh(new T.BoxGeometry(.14, .06, 1.0), trimM, 3.0, 2.12, 1.7), K.mesh(new T.BoxGeometry(.14, 2.1, .05), trimM, 3.0, 1.05, 1.22), K.mesh(new T.BoxGeometry(.14, 2.1, .05), trimM, 3.0, 1.05, 2.18));
  // the door leaf: hinged at z 2.15, swings out into the yard (rotation about y), a window grille in its top half
  const dg = new T.Group(); dg.position.set(3.02, 0, 2.15); scene.add(dg);
  dg.add(K.mesh(new T.BoxGeometry(.045, 2.08, .9), K.mat(0x7a5232, { roughness: .6 }), 0, 1.04, -.45));
  dg.add(K.mesh(new T.BoxGeometry(.05, .55, .5), K.mat(0x0c1424, { roughness: .1 }), 0, 1.55, -.45)); for (let i = 0; i < 4; i++) dg.add(K.mesh(new T.BoxGeometry(.06, .55, .015), K.mat(0x2a2a2a), 0, 1.55, -.62 + i * .115));
  dg.add(K.mesh(new T.SphereGeometry(.025, 12, 8), K.mat(0xc8a860, { metalness: .9, roughness: .25 }), -.04, 1.0, -.82));
  scene.back = dg; dg.open = k => { dg.rotation.y = -1.45 * clamp(k); };
  // the yard outside: dark ground, a low wall, a hanging lamp, a car that drives off (tail lights = red HDR, its headlights sweep)
  scene.add(K.mesh(new T.BoxGeometry(12, .04, 10), K.mat(0x2a2c30, { roughness: .9 }), 9, -.03, 1.7)); { const l2 = new T.PointLight(0xffd0a0, 6, 10, 1.4); l2.position.set(6.5, 2.8, .2); scene.add(l2); const b2 = new T.Mesh(new T.SphereGeometry(.07, 12, 8), HDR(0xffd8a8, 6)); b2.position.set(6.5, 2.9, .2); scene.add(b2); }
  scene.add(K.mesh(new T.BoxGeometry(.2, 1.1, 8), K.mat(0x3a3a3c, { roughness: 1 }), 6.0, .55, 1.7));
  const yl = new T.Mesh(new T.SphereGeometry(.05, 12, 8), HDR(0xffd0a0, 6)); yl.position.set(3.3, 2.3, 1.0); scene.add(yl); scene.yardLamp = yl.position.clone(); { const l = new T.PointLight(0xffb870, 1.2, 4, 1.6); l.position.set(3.4, 2.2, 1.0); scene.add(l); }
  const car = new T.Group(); scene.add(car); const tl = []; for (const dz of [-.6, .6]) { const m = new T.Mesh(new T.BoxGeometry(.05, .08, .22), HDR(0xff2a1a, 6)); m.position.set(0, .82, dz); car.add(m); tl.push(m); }
  { const cm = K.car(0x6a6e76); cm.rotation.y = PI / 2; cm.position.x = 1.95; car.add(cm); } const tlL = new T.PointLight(0xff3020, 1.2, 3, 1.6); tlL.position.set(-.3, .8, 0); car.add(tlL);
  scene.tail = T0 => { const u = clamp((T0 - (scene.tailT0 ?? 49.0)) / 3.2); car.position.set(5.2 + 7 * u * u, 0, 1.75 - .3 * u); car.visible = u < 1; };
  scene.tail(0);
  // more life on the counter and walls
  const rack = new T.Group(); rack.position.set(1.55, .91, -2.62); scene.add(rack); rack.add(K.mesh(new T.BoxGeometry(.42, .02, .3), K.mat(0xc8ccd0, { metalness: .6, roughness: .3 }), 0, .01, 0));
  for (let i = 0; i < 6; i++) { const pl = K.mesh(new T.CylinderGeometry(.11, .11, .012, 32), K.mat([0xf4f2ee, 0xe8f0f4, 0xf2e8dc][i % 3], { roughness: .35 }), -.16 + i * .065, .12, 0); pl.rotation.z = PI / 2 - .12; rack.add(pl); }
  const rc = new T.Group(); rc.position.set(-.05, .91, -2.62); scene.add(rc); rc.add(K.mesh(new T.CylinderGeometry(.13, .14, .2, 32), K.mat(0xf2f0ea, { roughness: .35 }), 0, .1, 0)); rc.add(K.mesh(new T.SphereGeometry(.13, 32, 10, 0, 2 * PI, 0, PI / 2), K.mat(0xe8e4dc, { roughness: .35 }), 0, .2, 0)); rc.add(K.mesh(new T.BoxGeometry(.04, .02, .02), HDR(0xff4a2a, 3), .1, .14, .11));
  scene.add(K.mesh(new T.BoxGeometry(1.6, .03, .22), K.mat(0x5a3e28, { roughness: .6 }), -.6, 1.75, -2.88)); [[-1.25, 0xc8a060], [-1.05, 0x8a5a2a], [-.85, 0xe8e0d0], [-.6, 0xd84a2a], [-.35, 0x6a8a3a], [-.12, 0xc8a060]].forEach(([x, c], i) => scene.add(jar(x, 1.765, -2.88, .14 + (i % 2) * .05, c)));
  { const fl = new T.PointLight(0xffc890, .9, 4.5, 1.6); fl.position.set(1.8, 2.2, 1.3); scene.add(fl); }
  scene.add(fruitBowl(-.52, .785, -.6)); scene.add(K.mesh(new T.CylinderGeometry(.09, .09, .006, 32), K.mat(0x8a6a4a, { roughness: .6 }), -.45, .788, -.1));
  { const tc = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f4efe4'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(160,60,50,.35)'; g.lineWidth = 6; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } }, [3, 2]);
    const cl = K.mesh(new T.BoxGeometry(1.56, .006, .96), new T.MeshStandardMaterial({ map: tc, roughness: .9 }), 0, .786, -.3); scene.add(cl); }
  scene.add(wallCalendar(-2.93, 1.55, -.9, PI / 2, 'DISEMBER', '2026'));
  scene.add(plant(2.3, .91, -2.62, 1.0)); scene.add(plant(-2.7, 0, 2.6, 2.2, 0x2f5a32)); scene.add(plant(2.78, .8, -.45, .8, 0x4a7a3a));
  curtains(scene, .9, 1.48, -2.86, 1.2, .6, 0, 0xe8d8b8);
  scene.add(K.mesh(new T.BoxGeometry(.6, .01, .9), K.mat(0x6a4a3a, { roughness: 1 }), 2.6, .005, 1.7));
  for (let i = 0; i < 4; i++) { const u = K.mesh(new T.BoxGeometry(.02, .26, .05), K.mat(0x8a8e94, { metalness: .8, roughness: .3 }), 1.75 + i * .1, 1.32, -2.9); scene.add(u); }
  scene.add(K.mesh(new T.BoxGeometry(.5, .02, .03), K.mat(0x3a3a3a, { metalness: .6 }), 1.9, 1.47, -2.92));
  // fridge magnets / a child's drawing, a small radio on the cabinet
  scene.add(K.mesh(new T.PlaneGeometry(.18, .14), new T.MeshStandardMaterial({ map: canvasTex(180, 140, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e84a3a'; g.lineWidth = 6; g.beginPath(); g.arc(60, 60, 30, 0, 7); g.stroke(); g.fillStyle = '#3a7ae8'; g.fillRect(100, 40, 50, 60); }) }), -2.5, 1.3, -2.19));
  scene.add(K.mesh(new T.BoxGeometry(.22, .12, .1), K.mat(0x3a2a22, { roughness: .5 }), 2.78, .86, -1.25));
  return scene;
}

// ---------------------------------------------------------------- memories (filmed through SEPIA6) ----------------------------------------------------------------
/** a simple room with a window plate; o: { w, d, wall, floor, win: [x, y, z, w, h, ry] } */
function plainRoom(o = {}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x1a1612);
  scene.add(new T.HemisphereLight(0xfff0dc, 0x3a3026, o.hemi ?? .9));
  const W = o.w ?? 6, D = o.d ?? 6, wm = K.mat(o.wall ?? 0xd8ccb4, { roughness: .95 });
  scene.add(K.mesh(new T.BoxGeometry(W, .04, D), K.mat(o.floor ?? 0x8a6a4a, { roughness: .7 }), 0, -.02, 0));
  scene.add(K.mesh(new T.BoxGeometry(W, 2.9, .1), wm, 0, 1.45, -D / 2), K.mesh(new T.BoxGeometry(.1, 2.9, D), wm, -W / 2, 1.45, 0), K.mesh(new T.BoxGeometry(.1, 2.9, D), wm, W / 2, 1.45, 0), K.mesh(new T.BoxGeometry(W, 2.9, .1), wm, 0, 1.45, D / 2));
  scene.add(K.mesh(new T.BoxGeometry(W, .08, D), K.mat(0xeee8dc), 0, 2.92, 0));
  const sun = new T.DirectionalLight(0xffe8c8, o.sun ?? 1.8); sun.position.set(...(o.sunPos || [-3, 3.5, -4])); sun.target.position.set(0, .8, 0); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: .5, far: 20 }); sun.shadow.bias = -.0008; sun.shadow.radius = 4;
  return scene;
}
/** the 1993 marriage certificate (a plane, upright) */
function nikahCert(w = .21) { return new T.Mesh(new T.PlaneGeometry(w, w * 1.38), new T.MeshStandardMaterial({ map: canvasTex(420, 580, (g, w, h) => { g.fillStyle = '#f2ead8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a6a4a'; g.lineWidth = 8; g.strokeRect(16, 16, w - 32, h - 32);
    g.fillStyle = '#1e3a2a'; g.textAlign = 'center'; g.font = '800 30px Inter, Arial'; g.fillText('SURAT PERAKUAN', w / 2, 90); g.fillText('NIKAH', w / 2, 128); g.font = '500 20px Inter, Arial'; g.fillStyle = '#444'; g.fillText('Kuala Lumpur · 1993', w / 2, 168);
    g.textAlign = 'left'; g.font = '600 18px Inter, Arial'; [['Suami', 'HASHIM'], ['Isteri', 'RINA']].forEach(([a, b], i) => { g.fillStyle = '#666'; g.fillText(a, 50, 240 + i * 90); g.fillStyle = '#111'; g.font = '800 30px Inter, Arial'; g.fillText(b, 50, 278 + i * 90); g.font = '600 18px Inter, Arial'; });
    g.strokeStyle = '#2a3a6a'; g.lineWidth = 3; g.beginPath(); g.moveTo(240, 500); g.bezierCurveTo(270, 460, 300, 530, 340, 480); g.stroke(); }), roughness: .9, side: T.DoubleSide })); }
/** 1993: a small office, mid-morning. Two chairs at a wooden desk; on it the marriage certificate and a ring box */
function nikahRoom() {
  const scene = plainRoom({ wall: 0xd8d0b8, floor: 0x7a5a3a, sunPos: [-2.5, 3, -4] });
  dayWindow(scene, -1.2, 1.6, -2.94, 1.3, 1.0); curtains(scene, -1.2, 1.65, -2.92, 1.6, 1.15, 0, 0xc8b89a);
  { const fl = new T.PointLight(0xfff0dc, 1.6, 4, 1.5); fl.position.set(0, 1.7, -1.5); scene.add(fl); }
  const wood = K.mat(0x6a4428, { roughness: .5 });
  scene.add(K.mesh(new T.BoxGeometry(1.5, .05, .8), wood, 0, .76, -.8)); for (const [x, z] of [[-.7, -1.15], [.7, -1.15], [-.7, -.45], [.7, -.45]]) scene.add(K.mesh(new T.BoxGeometry(.06, .74, .06), wood, x, .37, z));
  scene.add(K.mesh(new T.BoxGeometry(1.4, .6, .02), wood, 0, .45, -1.18));
  const chair = (x, z, ry) => { const c = new T.Group(); c.position.set(x, 0, z); c.rotation.y = ry; c.add(K.mesh(new T.BoxGeometry(.44, .05, .44), wood, 0, .46, 0)); for (const [a, b] of [[-.19, -.19], [.19, -.19], [-.19, .19], [.19, .19]]) c.add(K.mesh(new T.BoxGeometry(.04, .46, .04), wood, a, .23, b)); c.add(K.mesh(new T.BoxGeometry(.44, .55, .04), wood, 0, .74, .21)); scene.add(c); return c; };
  scene.chairs = [chair(-.53, -.1, 0), chair(.53, -.1, 0)];
  const cert = nikahCert(); cert.rotation.x = -PI / 2; cert.rotation.z = .25; cert.position.set(-.62, .788, -.62); scene.add(cert); scene.cert = cert;
  const rb = new T.Group(); rb.position.set(.3, .785, -.66); scene.add(rb); rb.add(K.mesh(new T.BoxGeometry(.07, .045, .07), K.mat(0x8a1a2a, { roughness: .6 }), 0, .0225, 0)); const lid = K.mesh(new T.BoxGeometry(.07, .03, .012), K.mat(0x8a1a2a, { roughness: .6 }), 0, .07, -.03); lid.rotation.x = -.9; rb.add(lid);
  const ring = K.mesh(new T.TorusGeometry(.014, .0035, 10, 32), K.mat(0xe8c060, { metalness: .95, roughness: .15 }), 0, .055, 0); ring.rotation.x = -.5; rb.add(ring); scene.ring = rb;
  scene.add(K.mesh(new T.BoxGeometry(.18, .03, .12), K.mat(0x2a2a2a), .55, .8, -1.0)); scene.add(cyl(.03, .03, .1, 0x3a5a8a, -.55, .84, -1.0, 16));
  scene.add(wallCalendar(1.4, 1.7, -2.94, 0, 'MAC', '1993')); scene.add(K.mesh(new T.BoxGeometry(.5, 1.2, .4), K.mat(0x8a8a84, { metalness: .4, roughness: .5 }), 2.4, .6, -2.7));
  const fan = ceilingFan(0, 2.88, -.5); scene.add(fan); scene.fan = fan; addLife(scene, T0 => { fan.blades.rotation.y = T0 * 6; });
  return scene;
}
/** 1994: Puan Sri's dressing room; a drawer pulled open, a framed wedding photo, warm afternoon */
function puanSriRoom() {
  const scene = plainRoom({ wall: 0xe8dcc8, floor: 0x9a7a5a, sunPos: [3, 3, -3], sun: 2.0 });
  dayWindow(scene, 1.4, 1.6, -2.94, 1.4, 1.2, 0, '#fff0d0', 1.9); curtains(scene, 1.4, 1.65, -2.92, 1.8, 1.35, 0, 0xe8d0c0);
  const wood = K.mat(0x4a2e1c, { roughness: .45 });
  scene.add(K.mesh(new T.BoxGeometry(1.2, .8, .48), wood, -1.0, .4, -2.7)); const dr = K.mesh(new T.BoxGeometry(1.0, .18, .44), K.mat(0x5a3a24, { roughness: .45 }), -1.0, .62, -2.42); scene.add(dr); scene.drawer = dr;
  scene.add(K.mesh(new T.BoxGeometry(.9, 1.0, .04), new T.MeshStandardMaterial({ color: 0xd8e0e8, metalness: .9, roughness: .05 }), -1.0, 1.4, -2.92));
  scene.add(frame(.26, .32, 0x3a2418)); scene.children.slice(-1)[0].position.set(-.6, .93, -2.8);
  scene.add(K.mesh(new T.BoxGeometry(1.8, .5, 2.0), K.mat(0xe8e0d4, { roughness: .9 }), 1.5, .25, .4)); scene.add(K.mesh(new T.BoxGeometry(1.8, .12, 2.0), K.mat(0xb88a8a, { roughness: .9 }), 1.5, .56, .4));
  scene.add(plant(-2.6, 0, -2.5, 2.4));
  return scene;
}
/** a little flat in 1994: a window with rain-grey light, a cot, a fan; the door on the left wall */
function flat94() {
  const scene = plainRoom({ wall: 0xc8c0b0, floor: 0x6a5a4a, hemi: .7, sun: 1.0, sunPos: [-3, 3, -4] });
  dayWindow(scene, -.6, 1.55, -2.94, 1.2, 1.1, 0, '#dfe4ea', 1.4); curtains(scene, -.6, 1.6, -2.92, 1.5, 1.25, 0, 0xa8a090);
  const cot = new T.Group(); cot.position.set(1.4, 0, -2.2); scene.add(cot); const cw = K.mat(0xe8e0d0, { roughness: .7 }); cot.add(K.mesh(new T.BoxGeometry(1.0, .06, .6), cw, 0, .45, 0)); for (let i = 0; i < 11; i++) cot.add(K.mesh(new T.CylinderGeometry(.012, .012, .5, 8), cw, -.48 + i * .096, .72, .29));
  scene.add(K.mesh(new T.BoxGeometry(.05, 2.1, .9), K.mat(0x6a4a30, { roughness: .6 }), -2.94, 1.05, 1.0));
  const fan = ceilingFan(0, 2.88, 0); scene.add(fan); addLife(scene, T0 => { fan.blades.rotation.y = T0 * 5; });
  scene.add(wallCalendar(2.94, 1.6, .4, -PI / 2, 'OGOS', '1994'));
  return scene;
}
/** 2016: a private hospital room. o.night: 9 p.m. (the lamp on, the city outside), else morning sun. bed head at z -2.3 against the back wall */
function hospital(o = {}) {
  const night = !!o.night, scene = plainRoom({ wall: 0xdfe4e2, floor: 0xb8bcb8, hemi: night ? .45 : .95, sun: night ? 0 : 2.1, sunPos: [3.5, 3, -2] });
  if (night) { scene.background = new T.Color(0x05070d); const pl = nightCity(scene, 23, { ry: -PI / 2, n: 40 }); pl.position.set(42, 9, 0); }
  // window on the right wall
  if (!night) dayWindow(scene, 2.94, 1.6, -.8, 1.8, 1.3, -PI / 2, '#fff6e0', 2.0);
  else { const g = new T.Mesh(new T.PlaneGeometry(1.8, 1.3), new T.MeshBasicMaterial({ color: 0x0a1020 })); g.position.set(2.94, 1.6, -.8); g.rotation.y = -PI / 2; scene.add(g); }
  curtains(scene, 2.9, 1.65, -.8, 2.4, 1.5, -PI / 2, 0xa8c0c0);
  // bed: frame, mattress, raised back, rails, white sheet
  const bed = new T.Group(); bed.position.set(0, 0, -1.4); scene.add(bed); scene.bed = bed; const mt = K.mat(0xc8ccd0, { metalness: .6, roughness: .35 });
  bed.add(K.mesh(new T.BoxGeometry(1.0, .3, 2.1), mt, 0, .45, 0)); bed.add(K.mesh(new T.BoxGeometry(.95, .16, 2.0), K.mat(0xf4f6f6, { roughness: .9 }), 0, .68, .05));
  const back = K.mesh(new T.BoxGeometry(.95, .8, .1), K.mat(0xf4f6f6, { roughness: .9 }), 0, 1.12, -.84); back.rotation.x = -.12; bed.add(back);
  bed.add(K.mesh(new T.BoxGeometry(.8, .5, .07), K.mat(0xffffff, { roughness: .95 }), 0, 1.3, -.77));
  { const bl = K.mesh(new T.BoxGeometry(1.0, .22, 1.3), K.mat(0xd8e8ec, { roughness: .95 }), 0, .86, .35); bed.add(bl); bed.add(K.mesh(new T.BoxGeometry(1.02, .05, .16), K.mat(0xf6f8f8, { roughness: .95 }), 0, .985, -.22)); }
  for (const sx of [-1, 1]) { bed.add(K.mesh(new T.BoxGeometry(.03, .22, .9), mt, sx * .52, .84, .3)); }
  bed.add(K.mesh(new T.BoxGeometry(1.0, .75, .05), mt, 0, .6, -1.05)); for (const [x, z] of [[-.42, -.95], [.42, -.95], [-.42, .95], [.42, .95]]) bed.add(K.mesh(new T.CylinderGeometry(.04, .04, .06, 12), K.mat(0x2a2a2a), x, .03, z));
  // over-bed table (for the will), drip stand, monitor, side cabinet with flowers, a visitor chair, clock and calendar
  const tb = new T.Group(); tb.position.set(-.18, 0, -1.35); scene.add(tb); scene.otable = tb; tb.add(K.mesh(new T.BoxGeometry(.8, .03, .38), K.mat(0xe8e2d6, { roughness: .5 }), 0, 1.02, 0)); tb.add(K.mesh(new T.BoxGeometry(.05, 1.0, .05), mt, -.42, .5, 0)); tb.add(K.mesh(new T.BoxGeometry(.5, .04, .4), mt, -.42, .02, 0));
  const iv = new T.Group(); iv.position.set(.85, 0, -2.25); scene.add(iv); iv.add(cyl(.012, .012, 1.9, 0xc8ccd0, 0, .95, 0, 8)); iv.add(cyl(.2, .2, .03, 0x6a6e72, 0, .02, 0, 20)); iv.add(K.mesh(new T.BoxGeometry(.11, .18, .03), new T.MeshStandardMaterial({ color: 0xe8f4f8, transparent: true, opacity: .7, roughness: .1 }), .1, 1.75, 0));
  const mon = new T.Group(); mon.position.set(.8, 1.7, -2.78); scene.add(mon); scene.add(K.mesh(new T.BoxGeometry(.06, .06, .14), K.mat(0x3a3e42, { metalness: .5 }), .8, 1.7, -2.88)); mon.add(K.mesh(new T.BoxGeometry(.4, .3, .08), K.mat(0x2a2e32, { roughness: .4 })));
  const mtex = canvasTex(400, 300, () => {}), mg = mtex.image.getContext('2d'); const ms = new T.Mesh(new T.PlaneGeometry(.34, .24), new T.MeshBasicMaterial({ map: mtex })); ms.position.z = .042; mon.add(ms);
  scene.monitor = T0 => { mg.fillStyle = '#04120c'; mg.fillRect(0, 0, 400, 300); mg.strokeStyle = '#3aff7a'; mg.lineWidth = 4; mg.beginPath(); for (let x = 0; x < 400; x += 2) { const ph = (x / 400 * 3 + T0 * .9) % 1, y = 120 - (ph > .48 && ph < .52 ? 60 * Math.sin((ph - .48) / .04 * PI) : 0); x ? mg.lineTo(x, y) : mg.moveTo(x, y); } mg.stroke();
    mg.fillStyle = '#3aff7a'; mg.font = '700 52px Inter, Arial'; mg.fillText('72', 30, 250); mg.fillStyle = '#4ac8ff'; mg.fillText('96%', 220, 250); mtex.needsUpdate = true; };
  scene.monitor(0);
  scene.add(K.mesh(new T.BoxGeometry(.45, .7, .45), K.mat(0xe8e2d6, { roughness: .5 }), -1.0, .35, -2.3));
  const vase = cyl(.06, .05, .2, 0xd8e4ec, -1.0, .8, -2.3, 20); scene.add(vase); for (let i = 0; i < 7; i++) { const a = i * .9; scene.add(K.mesh(new T.SphereGeometry(.045, 14, 10), K.mat([0xf2f2f2, 0xf0d050, 0xe86a8a][i % 3], { roughness: .7 }), -1.0 + Math.cos(a) * .06, 1.0 + (i % 3) * .03, -2.3 + Math.sin(a) * .06)); }
  const vc = new T.Group(); vc.position.set(-1.3, 0, -.6); vc.rotation.y = PI / 2 + .4; scene.add(vc); const vm = K.mat(0x5a7a8a, { roughness: .7 }); vc.add(K.mesh(new T.BoxGeometry(.5, .08, .5), vm, 0, .46, 0)); vc.add(K.mesh(new T.BoxGeometry(.5, .5, .08), vm, 0, .75, -.22)); for (const [a, b] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) vc.add(K.mesh(new T.BoxGeometry(.04, .44, .04), K.mat(0x3a3a3a), a, .22, b)); scene.vchair = vc;
  const clk = canvasTex(256, 256, () => {}), cg = clk.image.getContext('2d'); const ck = new T.Mesh(new T.CircleGeometry(.17, 40), new T.MeshBasicMaterial({ map: clk })); ck.position.set(-2.94, 2.2, -.9); ck.rotation.y = PI / 2; scene.add(ck);
  scene.clock = (hh, mm) => { cg.fillStyle = '#f8f6f0'; cg.beginPath(); cg.arc(128, 128, 124, 0, 7); cg.fill(); cg.strokeStyle = '#2a2a2a'; cg.lineWidth = 8; cg.stroke(); cg.fillStyle = '#2a2a2a'; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; cg.fillRect(128 + Math.sin(a) * 100 - 3, 128 - Math.cos(a) * 100 - 9, 6, 18); }
    const ha = (hh % 12 + mm / 60) / 12 * 2 * PI, ma = mm / 60 * 2 * PI; cg.lineCap = 'round'; cg.lineWidth = 10; cg.beginPath(); cg.moveTo(128, 128); cg.lineTo(128 + Math.sin(ha) * 58, 128 - Math.cos(ha) * 58); cg.stroke(); cg.lineWidth = 6; cg.beginPath(); cg.moveTo(128, 128); cg.lineTo(128 + Math.sin(ma) * 92, 128 - Math.cos(ma) * 92); cg.stroke(); clk.needsUpdate = true; };
  scene.clock(night ? 21 : 9, 0);
  const cal = canvasTex(300, 400, (g, w, h) => { g.fillStyle = '#f6f2ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a6a8a'; g.fillRect(0, 0, w, 90); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 38px Inter, Arial'; g.fillText('DISEMBER 2016', w / 2, 60); g.fillStyle = '#b8382a'; g.font = '900 170px Inter, Arial'; g.fillText('25', w / 2, 270); g.fillStyle = '#555'; g.font = '600 34px Inter, Arial'; g.fillText('AHAD', w / 2, 340); });
  const cm = new T.Mesh(new T.PlaneGeometry(.3, .4), new T.MeshStandardMaterial({ map: cal, roughness: .9 })); cm.position.set(-2.94, 1.55, -.45); cm.rotation.y = PI / 2; scene.add(cm); scene.cal = cm;
  const lamp = new T.Mesh(new T.BoxGeometry(.5, .04, .12), HDR(0xfff0dc, night ? 3 : 1)); lamp.position.set(0, 1.9, -2.42); scene.add(lamp); scene.lamp = lamp.position.clone();
  { const fl = new T.PointLight(0xfff0e0, night ? 1.1 : 1.4, 5, 1.6); fl.position.set(.7, 1.75, -.2); scene.add(fl); }
  if (night) { const l = new T.PointLight(0xffe0c0, 2.2, 4, 1.6); l.position.set(0, 1.8, -2.0); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.radius = 5; l.shadow.bias = -.003; scene.add(l); const ml = new T.PointLight(0x7a90d0, .8, 5, 1.6); ml.position.set(2.4, 1.8, -.8); scene.add(ml); }
  return scene;
}
/** someone half sitting up in the hospital bed (bed group at z -1.4; the backrest slope) */
function bedRecline(p, scene) { const b = scene.bed; P.reset(p); p.position.set(b.position.x, -.06, b.position.z - .42); p.baseY = -.06; p.rotation.set(0, 0, 0); K.sit(p); p.parts.torso.rotation.x = 0; p.rotation.x = -.38; p.parts.head.rotation.x = .3; }

// ---------------------------------------------------------------- Firdaus' desk: the certificate being edited ----------------------------------------------------------------
/** the laptop screen: an image editor with the death certificate; at T0 >= t0 the "5" of 25 is selected and retyped as "4" */
function editorTex(t0) { return screenTex((g, T0) => { const W = SCW, H = SCH; g.fillStyle = '#1e1f24'; g.fillRect(0, 0, W, H); g.fillStyle = '#2c2d33'; g.fillRect(0, 0, W, 70); g.fillStyle = '#c8c8cc'; g.font = '500 24px Inter, Arial'; g.fillText('sijil_kematian_scan.jpg  —  Edit', 20, 46);
  g.save(); g.translate(40, 110); const s = (W - 80) / 500; g.scale(s, s); g.save(); g.translate(0, 0); drawCertEdit(g, T0, t0); g.restore(); g.restore(); }); }
function drawCertEdit(g, T0, t0) { drawCert(g, 0, 0, 500, 0); const u = clamp((T0 - t0) / .6), v = clamp((T0 - t0 - .9) / .3);
  // cover the printed date and draw it ourselves so the 5 can become a 4
  g.fillStyle = '#f1ede2'; g.fillRect(40, 336, 420, 40); g.fillStyle = '#1a2230'; g.font = '900 30px Inter, Arial'; const pre = '2', dig = v > .5 ? '4' : '5', post = ' DISEMBER 2016'; g.fillText(pre, 46, 364); const x1 = 46 + g.measureText(pre).width;
  if (u > 0 && v < 1) { g.fillStyle = `rgba(60,120,255,${.55 * u})`; g.fillRect(x1 - 2, 336, g.measureText('5').width + 4, 36); g.fillStyle = '#fff'; }
  g.fillStyle = u > 0 && v < .5 ? '#ffffff' : '#1a2230'; g.fillText(dig, x1, 364); g.fillStyle = '#1a2230'; g.fillText(post, x1 + g.measureText(dig).width, 364);
  if (u > 0) { const bl = Math.floor(T0 * 2.2) % 2; if (bl) { g.fillStyle = '#ff4a4a'; g.fillRect(x1 + g.measureText(dig).width + 1, 338, 3, 32); } } }

// ---------------------------------------------------------------- the AGM ballroom ----------------------------------------------------------------
/** the screen behind the stage: 'title' | 'video' (my viral clip) | 'ceo' | 'transfers' (RM40 juta into FH Capital) */
function agmScreenTex() { const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const g = c.getContext('2d'); let last = '';
  t.draw = (mode, T0, a = 1) => { const key = mode + Math.round(T0 * 15); if (key === last) return; last = key; const W = 1280, H = 720;
    if (mode === 'title') { const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#0e1a33'); gr.addColorStop(1, '#2a1a33'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = '#d8b060'; g.textAlign = 'center'; g.font = '800 46px Inter, Arial'; g.fillText('MESYUARAT AGUNG TAHUNAN KE-31', W / 2, 300); g.fillStyle = '#fff'; g.font = '900 96px Inter, Arial'; g.fillText('TERAJU HOLDINGS', W / 2, 410); g.font = '500 36px Inter, Arial'; g.fillStyle = '#c8c8d0'; g.fillText('27 Disember 2026 · Kuala Lumpur', W / 2, 480); g.textAlign = 'left'; }
    else if (mode === 'video') { const im = clipImage(); g.filter = 'blur(18px) brightness(.55)'; g.drawImage(im, 0, -300, W, W * 1.4); g.filter = 'none'; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, W, H); g.drawImage(im, W / 2 - 230, 14, 460, 644); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.strokeRect(W / 2 - 230, 14, 460, 644); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, H - 90, W, 90); g.fillStyle = '#ff4a5a'; g.font = '800 40px Inter, Arial'; g.fillText('▶ 1,0J tontonan', 40, H - 32); g.fillStyle = '#fff'; g.font = '600 34px Inter, Arial'; g.fillText('"Anak Tan Sri menyamar jadi driver…"', 400, H - 32); }
    else if (mode === 'ceo') { g.fillStyle = '#0e1a33'; g.fillRect(0, 0, W, H); g.fillStyle = '#d8b060'; g.textAlign = 'center'; g.font = '700 44px Inter, Arial'; g.fillText('KETUA PEGAWAI EKSEKUTIF BAHARU', W / 2, 290); g.fillStyle = '#fff'; g.font = '900 110px Inter, Arial'; g.fillText('FIRDAUS HASHIM', W / 2, 420); g.font = '600 40px Inter, Arial'; g.fillStyle = '#7ad89a'; g.fillText('DILULUSKAN · 7 UNDI', W / 2, 500); g.textAlign = 'left'; }
    else if (mode === 'transfers') { g.fillStyle = '#0a0c12'; g.fillRect(0, 0, W, H); g.fillStyle = '#ff4a4a'; g.font = '800 40px Inter, Arial'; g.fillText('PINDAHAN DANA SYARIKAT · 2024–2026', 60, 80); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(60, 104, W - 120, 3);
      const rows = [['14/03/2024', 'FH CAPITAL SDN BHD', '6,500,000.00'], ['02/09/2024', 'FH CAPITAL SDN BHD', '8,200,000.00'], ['11/01/2025', 'FH CAPITAL SDN BHD', '9,750,000.00'], ['27/06/2025', 'FH CAPITAL SDN BHD', '7,300,000.00'], ['19/02/2026', 'FH CAPITAL SDN BHD', '8,250,000.00']];
      rows.forEach(([d, n, v], i) => { const k = clamp((T0 - (t.t0 || 0) - i * .25) / .3); if (k <= 0) return; g.globalAlpha = k; const y = 170 + i * 76; g.fillStyle = '#9aa0ac'; g.font = '500 32px "DejaVu Sans Mono", monospace'; g.fillText(d, 60, y); g.fillStyle = '#fff'; g.font = '700 34px Inter, Arial'; g.fillText(n, 330, y); g.fillStyle = '#ff6a5a'; g.font = '700 34px "DejaVu Sans Mono", monospace'; g.fillText('RM ' + v, 830, y); g.globalAlpha = 1; });
      const k = clamp((T0 - (t.t0 || 0) - 1.6) / .4); g.globalAlpha = k; g.fillStyle = 'rgba(255,60,60,.16)'; g.fillRect(40, 560, W - 80, 120); g.fillStyle = '#fff'; g.font = '600 30px Inter, Arial'; g.fillText('Pengarah tunggal FH Capital: FIRDAUS HASHIM', 70, 610); g.fillStyle = '#ff4a4a'; g.font = '900 54px Inter, Arial'; g.fillText('JUMLAH  RM 40,000,000', 70, 664); g.globalAlpha = 1; }
    t.needsUpdate = true; };
  return t; }
/** the ballroom set up for the AGM. Stage at the front (z -8.5) with the board table, podium and screen; rows of shareholders; the back doors (z +9) */
const AGM = { pod: [5.0, -7.3], door: [0, 9.0] };
function agmHall(o = {}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x0c0a0e); scene.fog = new T.Fog(0x0c0a0e, 16, 40);
  scene.add(new T.HemisphereLight(0xffe8d0, 0x2a1c18, .7)); scene.add(new T.AmbientLight(0xfff0e0, .12));
  const key = new T.DirectionalLight(0xfff0e0, 1.2); key.position.set(4, 9, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 4; key.shadow.bias = -.0006; Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 30 }); scene.add(key);
  const fl = K.mesh(new T.PlaneGeometry(22, 22), new T.MeshStandardMaterial({ map: carpetTex(), roughness: .95 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  const WC = 0x3a2c28; scene.add(box(22, 7, .3, WC, 0, 3.5, -10.6)); scene.add(box(.3, 7, 22, WC, -8.5, 3.5, 0)); scene.add(box(.3, 7, 22, WC, 8.5, 3.5, 0)); scene.add(box(8.8, 7, .3, WC, -6.6, 3.5, 9.6), box(8.8, 7, .3, WC, 6.6, 3.5, 9.6), box(4.4, 4, .3, WC, 0, 5.0, 9.6)); scene.add(box(22, .3, 22, 0x1c1416, 0, 6.6, 0));
  for (const sx of [-1, 1]) for (let z = -7; z <= 7; z += 3.5) { scene.add(box(.06, 4.6, .8, 0x5a4234, sx * 8.32, 2.6, z)); const sc = glowSprite(1.0, '255,200,140', .5); sc.position.set(sx * 8.2, 2.7, z + 1.6); scene.add(sc); scene.add(box(.08, .3, .18, 0xd8b060, sx * 8.3, 2.7, z + 1.6, { metalness: .7, roughness: .3 })); }
  // stage, skirt, steps
  scene.add(box(12, .6, 3.6, 0x221618, 0, .3, -8.6)); scene.add(box(12.1, .04, 3.64, 0xd8b060, 0, .6, -8.6, { metalness: .7, roughness: .3 }));
  for (let i = 0; i < 2; i++) scene.add(box(1.4, .2, .35, 0x2a1c1e, 4.8, .1 + i * .2, -6.62 + .35 - i * .35));
  // backdrop: big screen in the middle, banner wings
  const scr = agmScreenTex(); scr.draw('title', 0); scene.screen = scr;
  const sm = new T.Mesh(new T.PlaneGeometry(5.6, 3.15), new T.MeshBasicMaterial({ map: scr, toneMapped: true })); sm.material.color.setScalar(1.25); sm.position.set(0, 3.25, -10.4); scene.add(sm); scene.screenMesh = sm;
  scene.add(box(5.8, 3.35, .06, 0x111114, 0, 3.25, -10.44));
  const ban = canvasTex(1024, 1536, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a2a4a'); gr.addColorStop(1, '#0e1628'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8b060'; g.lineWidth = 14; g.strokeRect(40, 40, w - 80, h - 80);
    g.fillStyle = '#d8b060'; g.textAlign = 'center'; g.font = '900 150px Inter, Arial'; g.fillText('T', w / 2, 520); g.beginPath(); g.arc(w / 2, 470, 180, 0, 7); g.lineWidth = 12; g.stroke(); g.fillStyle = '#fff'; g.font = '800 92px Inter, Arial'; g.fillText('TERAJU', w / 2, 860); g.fillText('HOLDINGS', w / 2, 970); g.font = '500 52px Inter, Arial'; g.fillStyle = '#c8c8d0'; g.fillText('BERHAD', w / 2, 1060); });
  for (const sx of [-1, 1]) { const b = new T.Mesh(new T.PlaneGeometry(2.0, 3.0), new T.MeshStandardMaterial({ map: ban, roughness: .8 })); b.position.set(sx * 4.4, 3.1, -10.42); scene.add(b); }
  // board table on the stage, draped, with nine chairs, name plates, mics, water
  const tbl = new T.Group(); tbl.position.set(0, .6, -8.0); scene.add(tbl); tbl.add(K.mesh(new T.BoxGeometry(8.2, .05, .9), K.mat(0xf4efe6, { roughness: .8 }), 0, .76, 0)); tbl.add(K.mesh(new T.BoxGeometry(8.2, .74, .02), K.mat(0x1a2a4a, { roughness: .8 }), 0, .38, .45));
  tbl.add(K.mesh(new T.BoxGeometry(8.2, .06, .03), K.mat(0xd8b060, { metalness: .7, roughness: .3 }), 0, .72, .465));
  scene.seats = []; const xs = [-3.6, -2.7, -1.8, -.9, 0, .9, 1.8, 2.7, 3.6];
  xs.forEach((x, i) => { const ch = officeChair(i === 4); ch.position.set(x, .6, -8.65); scene.add(ch); scene.seats.push(ch);
    tbl.add(K.mesh(new T.BoxGeometry(.3, .09, .03), K.mat(0x111114), x, .82, .3)); const mc = new T.Group(); mc.position.set(x + .18, .785, .15); tbl.add(mc); mc.add(cyl(.004, .004, .3, 0x18181c, 0, .15, 0, 6)); mc.add(cyl(.04, .04, .015, 0x18181c, 0, .008, 0, 16)); mc.children[0].rotation.x = -.4;
    tbl.add(K.mesh(new T.CylinderGeometry(.03, .025, .12, 16), new T.MeshStandardMaterial({ color: 0xe8f0f8, transparent: true, opacity: .45, roughness: .05 }), x - .22, .84, .1)); });
  // podium
  const pod = new T.Group(); pod.position.set(AGM.pod[0], .6, AGM.pod[1]); pod.rotation.y = -.5; scene.add(pod); scene.pod = pod; pod.add(K.mesh(new T.BoxGeometry(.7, 1.1, .45), K.mat(0x3a2418, { roughness: .5 }), 0, .55, 0)); pod.add(K.mesh(new T.BoxGeometry(.75, .04, .5), K.mat(0x2a1a12), 0, 1.12, -.02));
  pod.add(K.mesh(new T.PlaneGeometry(.5, .3), new T.MeshStandardMaterial({ map: canvasTex(256, 150, (g, w, h) => { g.fillStyle = '#d8b060'; g.font = '900 90px Inter, Arial'; g.textAlign = 'center'; g.fillText('T', w / 2, 110); }), transparent: true }), 0, .75, .231));
  { const mc = cyl(.005, .005, .35, 0x18181c, .1, 1.3, .1, 6); mc.rotation.x = -.5; pod.add(mc); }
  // stage lights: two warm spots + a cool rim, and the HDR lamps of the trusses (bokeh/flare)
  const sp = new T.SpotLight(0xfff0d8, 90, 18, .5, .6, 1.3); sp.position.set(0, 6.2, -2.5); sp.target.position.set(0, .8, -8.2); sp.castShadow = true; sp.shadow.mapSize.set(2048, 2048); sp.shadow.bias = -.0008; scene.add(sp, sp.target);
  const sp2 = new T.SpotLight(0xffe0c0, 40, 14, .35, .6, 1.3); sp2.position.set(5, 6, -4); sp2.target.position.set(AGM.pod[0], 1.2, AGM.pod[1]); scene.add(sp2, sp2.target);
  scene.truss = []; for (let i = -4; i <= 4; i++) { const b = new T.Mesh(new T.SphereGeometry(.09, 12, 8), HDR(0xfff0d8, 5)); b.position.set(i * 1.25, 6.1, -5.6); scene.add(b); scene.truss.push(b.position.clone()); }
  scene.add(box(11, .12, .12, 0x2a2a2e, 0, 6.2, -5.6, { metalness: .6, roughness: .4 }));
  // chandeliers over the audience
  for (const [x, z] of [[-3.5, -1], [3.5, -1], [-3.5, 5], [3.5, 5]]) { const ch = new T.Group(); ch.position.set(x, 5.7, z); scene.add(ch); ch.add(cyl(.01, .01, .8, 0xd8b060, 0, .4, 0, 6));
    for (let k = 0; k < 3; k++) { const ring = K.mesh(new T.TorusGeometry(.5 - k * .14, .02, 8, 40), K.mat(0xd8b060, { metalness: .8, roughness: .2 }), 0, -k * .2, 0); ring.rotation.x = PI / 2; ch.add(ring);
      for (let i = 0; i < 12 - k * 3; i++) { const a = i / (12 - k * 3) * 2 * PI; ch.add(K.mesh(new T.OctahedronGeometry(.045, 0), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe0b0, emissiveIntensity: 1.4, roughness: 0, metalness: .2 }), Math.cos(a) * (.5 - k * .14), -k * .2 - .06, Math.sin(a) * (.5 - k * .14))); } }
    const gs = glowSprite(2.2, '255,220,170', .45); gs.position.y = -.25; ch.add(gs); const pl = new T.PointLight(0xffd8a8, 7, 9, 1.4); pl.position.set(x, 5.0, z); scene.add(pl); }
  // rows of chairs, the aisle at x 0; shareholders seated (skip the seats the story needs)
  scene.rowSeats = []; const cm = K.mat(0x7a1a24, { roughness: .7 }), gm = K.mat(0xc8a050, { metalness: .7, roughness: .3 });
  for (let r = 0; r < 8; r++) for (const side of [-1, 1]) for (let c = 0; c < 6; c++) { const x = side * (1.05 + c * .62), z = -4.6 + r * 1.15; const g = new T.Group(); g.position.set(x, 0, z); scene.add(g);
    g.add(K.mesh(new T.BoxGeometry(.48, .07, .46), cm, 0, .46, 0)); g.add(K.mesh(new T.BoxGeometry(.48, .52, .06), cm, 0, .76, .22)); for (const [a, b] of [[-.2, -.18], [.2, -.18], [-.2, .18], [.2, .18]]) g.add(K.mesh(new T.CylinderGeometry(.012, .012, .44, 8), gm, a, .22, b)); scene.rowSeats.push({ x, z, r, side, c }); }
  // the back doors (double, open inward at o.doors 0..1) with the lobby blazing behind
  lobby6(scene);
  scene.add(box(4.6, .25, .4, 0xd8b060, 0, 3.05, 9.55, { metalness: .7, roughness: .3 })); scene.add(box(4, .04, 1.2, 0x8a6a4a, 0, .0, 10.2)); scene.doors = []; for (const s of [-1, 1]) { const d = new T.Group(); d.position.set(s * 2.18, 0, 9.5); scene.add(d); d.add(K.mesh(new T.BoxGeometry(2.14, 2.95, .08), K.mat(0x5a3a28, { roughness: .5 }), -s * 1.08, 1.475, 0)); for (const yy of [.7, 2.2]) d.add(K.mesh(new T.BoxGeometry(1.7, .5, .02), K.mat(0x4a2e1e, { roughness: .5 }), -s * 1.08, yy, -.05)); d.add(K.mesh(new T.BoxGeometry(.03, .5, .04), K.mat(0xd8b060, { metalness: .8, roughness: .25 }), -s * 2.05, 1.2, -.06)); scene.doors.push(d); }
  const dl = new T.SpotLight(0xfff0dc, 0, 16, .55, .7, 1.3); dl.position.set(0, 2.6, 10.4); dl.target.position.set(0, 0, 3); scene.add(dl, dl.target); scene.doorLight = dl; scene.lobby = V3(0, 1.8, 9.85);
  scene.openDoors = k => { const e = clamp(k); scene.doors.forEach((d, i) => d.rotation.y = (i ? -1 : 1) * 1.45 * e); dl.intensity = 60 * e; };
  scene.openDoors(o.doors ?? 0);
  { const fl = new T.PointLight(0xffe8d0, 2.2, 3.5, 1.6); fl.position.set(.9, 2.5, -8.05); scene.add(fl); }
  // a registration table at the back, stands with roll-up banners
  scene.add(box(2.2, .75, .6, 0xf4efe6, -5.6, .375, 8.2)); for (const sx of [-1, 1]) { const rb = new T.Mesh(new T.PlaneGeometry(.8, 2.0), new T.MeshStandardMaterial({ map: ban, roughness: .8 })); rb.position.set(sx * 6.6, 1.1, -6.2); rb.rotation.y = -sx * .3; scene.add(rb); }
  return scene;
}
/** the lobby outside the hall doors (z 9.6 .. 18): marble floor, daylight windows, rows of pendant lamps (bokeh when the lens is on the
    doorway), pillars, plants, the reception desk under a lit TERAJU sign, a few guests and a guard waiting. scene.lobbyLife(T0) keeps them breathing */
function lobby6(scene) { const Z0 = 9.62, Z1 = 18;
  const mt = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#e8e0d2'; g.fillRect(0, 0, w, h); const r = rng(21); g.strokeStyle = 'rgba(150,130,110,.35)'; for (let i = 0; i < 14; i++) { g.lineWidth = 1 + r() * 2; g.beginPath(); let x = r() * w, y = 0; g.moveTo(x, y); while (y < h) { x += (r() - .5) * 60; y += 30 + r() * 40; g.lineTo(x, y); } g.stroke(); } g.strokeStyle = 'rgba(120,100,80,.5)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } }, [5, 4]);
  scene.add(K.mesh(new T.BoxGeometry(10, .02, Z1 - Z0), new T.MeshStandardMaterial({ map: mt, roughness: .25, metalness: .05 }), 0, -.0, (Z0 + Z1) / 2));
  scene.add(K.mesh(new T.BoxGeometry(10, .05, Z1 - Z0), K.mat(0x2a2420, { roughness: .9 }), 0, 4.2, (Z0 + Z1) / 2));
  const wm = K.mat(0x8a6a4e, { roughness: .6 }); for (const x of [-5, 5]) scene.add(K.mesh(new T.BoxGeometry(.1, 4.2, Z1 - Z0), wm, x, 2.1, (Z0 + Z1) / 2));
  // back wall: wood panels, three tall daylight windows, the lit logo
  scene.add(K.mesh(new T.BoxGeometry(10, 4.2, .1), wm, 0, 2.1, Z1));
  for (const x of [-3.3, 0, 3.3]) { scene.add(K.mesh(new T.PlaneGeometry(2.2, 2.9), HDR(0xfff2dc, 1.9), x, 2.0, Z1 - .06, 0)); const fr = K.mesh(new T.BoxGeometry(2.3, 3.0, .06), K.mat(0x2a221c), x, 2.0, Z1 - .03); scene.add(fr); fr.renderOrder = -1;
    for (const k of [-1, 0, 1]) scene.add(K.mesh(new T.BoxGeometry(.04, 2.9, .03), K.mat(0x2a221c), x + k * .73, 2.0, Z1 - .08)); }
  for (const m of scene.children.slice(-13)) if (m.geometry && m.geometry.type === 'PlaneGeometry') m.rotation.y = PI;
  const sg = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#1a1612'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd890'; g.font = 'bold 118px sans-serif'; g.textAlign = 'center'; g.fillText('TERAJU HOLDINGS', w / 2, 168); });
  const sign = new T.Mesh(new T.PlaneGeometry(3.2, .8), new T.MeshBasicMaterial({ map: sg, toneMapped: false })); sign.position.set(3.3, 3.75, Z1 - .07); sign.rotation.y = PI; scene.add(sign);
  // reception desk under the sign
  const desk = new T.Group(); desk.position.set(3.3, 0, 16.6); scene.add(desk); desk.add(K.mesh(new T.BoxGeometry(2.6, 1.05, .6), K.mat(0x3a2a20, { roughness: .4 }), 0, .525, 0)); desk.add(K.mesh(new T.BoxGeometry(2.7, .05, .7), K.mat(0xe8e0d2, { roughness: .2 }), 0, 1.075, 0)); desk.add(K.mesh(new T.BoxGeometry(2.5, .04, .02), HDR(0xffd890, 3), 0, .12, -.31));
  // pillars, plants, pendant lamps
  for (const [x, z] of [[-1.6, 11.2], [1.6, 11.2], [-3.6, 13.4], [3.6, 13.4], [-3.6, 16.2]]) { scene.add(K.mesh(new T.CylinderGeometry(.24, .24, 4.2, 24), K.mat(0xd8cfc0, { roughness: .3 }), x, 2.1, z)); scene.add(K.mesh(new T.CylinderGeometry(.3, .3, .1, 24), K.mat(0x2a221c), x, .05, z)); }
  for (const [x, z] of [[-4.4, 10.4], [4.4, 10.4], [-2.6, 17.4], [1.4, 17.4], [-4.4, 14.8]]) scene.add(plant(x, 0, z, 3.4));
  const lamps = []; for (let i = 0; i < 4; i++) for (const x of [-2.6, -.9, .9, 2.6]) { const z = 11.0 + i * 1.9, l = new T.Group(); l.position.set(x + (i % 2) * .25, 3.25, z); scene.add(l);
    l.add(K.mesh(new T.CylinderGeometry(.004, .004, .95, 4), K.mat(0x1a1612), 0, .475, 0)); l.add(K.mesh(new T.SphereGeometry(.1, 16, 12), HDR(0xffd8a0, 5), 0, 0, 0)); lamps.push(l); }
  for (const [x, z] of [[0, 12.5], [0, 16]]) { const pl = new T.PointLight(0xffe0b0, 9, 9, 1.5); pl.position.set(x, 3.0, z); scene.add(pl); }
  // people in the lobby: two guests by the pillar, a guard, a receptionist, a couple near the window
  const ppl = [[guest(31), -2.9, 13.6, 2.1], [guest(32), -2.3, 13.9, -1.9], [staffer(1), 3.3, 17.05, PI], [guest(35), 1.9, 15.4, .6], [guest(36), 2.4, 15.8, -2.6]];
  ppl.push([staffer(0), -2.4, 10.2, PI * .1]);
  ppl.forEach(([p, x, z, ry]) => { scene.add(p); p.userData.lb = [x, z, ry]; });
  scene.lobbyLife = T0 => ppl.forEach(([p], i) => { const [x, z, ry] = p.userData.lb; P.reset(p); at(p, x, z, ry); stand(p, T0 + i * 1.7, { sway: .5 }); });
  scene.lobbyLife(0); scene.lobbyLamps = lamps;
}
/** seat the audience in the rows (deterministic), except the listed seats: 12 posed people, cloned (shared geometry + materials) */
function fillAudience(scene, T0, skip = new Set(), seed = 61) { const r = rng(seed), tpl = [];
  for (let i = 0; i < 12; i++) { const pick = i % 12, p = pick < 5 ? guest(i * 3 + (i % 2)) : pick < 9 ? director(i % 7) : staffer(i % 2); P.reset(p); K.sit(p);
    p.parts.armL.rotation.x = p.parts.armR.rotation.x = -.62; p.parts.armL.rotation.z = -.08; p.parts.armR.rotation.z = .08; p.userData.hi = p.children.indexOf(p.parts.head); tpl.push(p); }
  const out = []; scene.rowSeats.forEach((s, i) => { if (skip.has(i) || r() < .22) return; const t0 = tpl[Math.floor(r() * 12)], p = t0.clone(); p.userData.head = p.children[t0.userData.hi]; p.userData.ph = r() * 6;
    p.position.set(s.x, -.33, s.z - .03); p.rotation.y = PI + (r() - .5) * .12; p.baseY = -.33; scene.add(p); out.push(p); });
  return out; }
/** seated audience: a breath and a slow look round; with look, they turn their heads to it */
function audiencePose(ps, T0, look) { ps.forEach(p => { const ph = p.userData.ph, hd = p.userData.head; p.position.y = p.baseY + Math.sin(T0 * 1.6 + ph) * .003;
    let yaw = Math.sin(T0 * .4 + ph * 1.7) * .1; if (look) { const l = p.worldToLocal(look.clone()); yaw = .55 * clamp(Math.atan2(l.x, l.z), -1.1, 1.1) + yaw * .4; }
    if (hd) { hd.rotation.y = yaw; hd.rotation.x = Math.sin(T0 * .7 + ph) * .02; } }); }
function seatIdx(scene, side, r, c) { return scene.rowSeats.findIndex(s => s.side === side && s.r === r && s.c === c); }
/** seated audience pose with small life (they face -z, the stage) */

// ---------------------------------------------------------------- the street outside the tower, golden hour ----------------------------------------------------------------
/** the road runs along x; the tower's entrance canopy at z -5; the low sun down the road at -x */
const SUN6 = V3(-60, 9, 6);
function goldenSky(scene, seed = 3) { const t = canvasTex(2048, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a3a6a'); gr.addColorStop(.45, '#c88a6a'); gr.addColorStop(.72, '#ffc47a'); gr.addColorStop(1, '#ffe2b0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,240,220,.35)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse((i * 233) % w, 200 + (i * 97) % 260, 160, 22, 0, 0, 7); g.fill(); } });
  const sky = new T.Mesh(new T.SphereGeometry(180, 48, 24), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false })); scene.add(sky);
  const sun = new T.Mesh(new T.SphereGeometry(2.4, 32, 16), HDR(0xffe0a8, 9)); sun.position.copy(SUN6); scene.add(sun); scene.sun = sun; return sky; }
function streetTower() {
  const scene = new T.Scene(); scene.fog = new T.Fog(0xe8b080, 35, 140); goldenSky(scene);
  scene.add(new T.HemisphereLight(0xffd8b0, 0x5a4030, .75));
  const sun = new T.DirectionalLight(0xffc890, 2.4); sun.position.set(-20, 6, 4); sun.target.position.set(0, 0, -2); scene.add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 }); sun.shadow.bias = -.0008; sun.shadow.radius = 4;
  scene.add(K.mesh(new T.BoxGeometry(200, .04, 12), K.mat(0x3a3a3e, { roughness: .85 }), 0, -.02, 2)); for (let x = -90; x < 90; x += 4) scene.add(K.mesh(new T.BoxGeometry(2, .01, .12), K.mat(0xe8e4d8), x, .005, 2));
  scene.add(K.mesh(new T.BoxGeometry(200, .16, 5), K.mat(0xa8a098, { roughness: .9 }), 0, .08, -5.5));
  // tower: a glass curtain wall with mullions, the entrance canopy, a revolving door, planters, the company sign
  const gw = new T.MeshStandardMaterial({ color: 0x6a7a8a, metalness: .85, roughness: .12 }); scene.add(K.mesh(new T.BoxGeometry(26, 60, 10), gw, 2, 30, -13.2));
  for (let x = -10; x <= 14; x += 1.5) scene.add(K.mesh(new T.BoxGeometry(.08, 60, .1), K.mat(0x2a2e34, { metalness: .6 }), x, 30, -8.15)); for (let y = 3; y < 60; y += 3.2) scene.add(K.mesh(new T.BoxGeometry(26, .1, .1), K.mat(0x2a2e34, { metalness: .6 }), 2, y, -8.15));
  scene.add(K.mesh(new T.BoxGeometry(7, .25, 3.4), K.mat(0x2a2c30, { metalness: .5, roughness: .4 }), 1, 3.6, -6.6)); for (const x of [-2.3, 4.3]) scene.add(cyl(.09, .09, 3.6, 0xb8bcc0, x, 1.8, -5.1, 16));
  const sg = canvasTex(1024, 160, (g, w, h) => { g.fillStyle = '#d8b060'; g.font = '900 110px Inter, Arial'; g.textAlign = 'center'; g.fillText('TERAJU HOLDINGS', w / 2, 120); }); const sgn = new T.Mesh(new T.PlaneGeometry(5, .78), new T.MeshStandardMaterial({ map: sg, transparent: true, metalness: .6, roughness: .3 })); sgn.position.set(1, 4.1, -4.88); scene.add(sgn);
  for (const x of [-4.5, 6.5]) { scene.add(K.mesh(new T.BoxGeometry(1.6, .6, 1.0), K.mat(0x8a8a84, { roughness: .8 }), x, .38, -5.2)); scene.add(plant(x, .68, -5.2, 2.6, 0x2f5a2a)); }
  // trees along the far kerb, lamp posts, a bus stop; cars parked down the road (bokeh of their glass), the sun down the road
  const r = rng(12); for (let x = -40; x <= 40; x += 7) { if (Math.abs(x - 1) < 5) continue; const tr = new T.Group(); tr.position.set(x + r() * 2, 0, -7.6); scene.add(tr); tr.add(cyl(.14, .2, 3.4, 0x5a4030, 0, 1.7, 0, 10)); for (let i = 0; i < 6; i++) tr.add(K.mesh(new T.SphereGeometry(1.0 + r() * .5, 16, 12), K.mat([0x3a5a2a, 0x4a6a30, 0x2f4a24][i % 3], { roughness: .9 }), (r() - .5) * 1.6, 3.6 + r() * 1.2, (r() - .5) * 1.4)); }
  for (let x = -36; x <= 36; x += 12) { scene.add(cyl(.06, .08, 6, 0x3a3c40, x, 3, -3.6, 12)); scene.add(K.mesh(new T.BoxGeometry(1.2, .08, .2), K.mat(0x3a3c40), x + .5, 5.95, -3.6)); }
  for (const [x, col] of [[-16, 0x8a1a1a], [-24, 0x1a2a4a], [12, 0xe8e8ea], [20, 0x2a2a2c]]) { const c = niceCar(); c.position.set(x, 0, -2.6); c.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === 0xf2f2f6) { o.material = o.material.clone(); o.material.color.setHex(col); } }); scene.add(c); }
  return scene;
}

// ---------------------------------------------------------------- inside my old car ----------------------------------------------------------------
/** a compact car interior, facing +z (windscreen ahead at z 1.0). Seats: driver at x -.38, rear seat at z -.9. The world outside slides past (golden light) */
function carInside(o = {}) {
  const scene = new T.Scene(); scene.fog = new T.Fog(0xf0c090, 20, 90); goldenSky(scene); scene.add(new T.HemisphereLight(0xffd8b0, 0x3a2a20, .85));
  const sun = new T.DirectionalLight(0xffc890, 2.0); sun.position.set(-6, 3, 3); sun.target.position.set(0, .8, 0); scene.add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: .5, far: 20 }); sun.shadow.bias = -.001; sun.shadow.radius = 3;
  const car = new T.Group(); scene.add(car); scene.car = car; const tm = K.mat(0x3a3836, { roughness: .8 }), seatM = K.mat(0x4a4642, { roughness: .9 }), dash = K.mat(0x2a2826, { roughness: .6 });
  car.add(K.mesh(new T.BoxGeometry(1.5, .05, 2.6), K.mat(0x2a2624, { roughness: 1 }), 0, .2, 0));                           // floor
  car.add(K.mesh(new T.BoxGeometry(1.5, .35, .5), dash, 0, .8, 1.1)); car.add(K.mesh(new T.BoxGeometry(1.5, .08, .55), dash, 0, 1.0, 1.05));   // dashboard
  const sw = new T.Group(); sw.position.set(-.38, 1.0, .72); sw.rotation.x = -1.15; car.add(sw); sw.add(K.mesh(new T.TorusGeometry(.17, .018, 12, 40), K.mat(0x1a1a1c, { roughness: .5 }))); sw.add(K.mesh(new T.BoxGeometry(.3, .03, .03), K.mat(0x1a1a1c), 0, 0, 0)); sw.add(K.mesh(new T.CylinderGeometry(.05, .05, .04, 20), K.mat(0x222224), 0, 0, -.01)); sw.children[2].rotation.x = PI / 2; scene.wheel = sw;
  car.add(K.mesh(new T.CylinderGeometry(.035, .035, .4, 12), K.mat(0x1a1a1c), -.38, .9, .88)); car.children.slice(-1)[0].rotation.x = -1.15;
  const seat = (x, z, w = .5) => { const s = new T.Group(); s.position.set(x, .2, z); car.add(s); s.add(K.mesh(new T.BoxGeometry(w, .14, .5), seatM, 0, .3, 0)); const b = K.mesh(new T.BoxGeometry(w, .62, .12), seatM, 0, .66, -.26); b.rotation.x = -.15; s.add(b); s.add(K.mesh(new T.BoxGeometry(w * .55, .16, .1), seatM, 0, 1.05, -.31)); return s; };
  seat(-.38, .15); seat(.38, .15); const rear = seat(0, -.9, 1.36); scene.rearSeat = rear;
  // roof, pillars, doors (lower), the windows open to the world; rear-view mirror
  car.add(K.mesh(new T.BoxGeometry(1.5, .05, 2.4), tm, 0, 1.88, -.1)); for (const sx of [-1, 1]) { car.add(K.mesh(new T.BoxGeometry(.05, .62, 2.4), K.mat(0x8a8e94, { roughness: .5, metalness: .4 }), sx * .76, .61, -.1)); car.add(K.mesh(new T.BoxGeometry(.06, .96, .06), tm, sx * .74, 1.4, .9)); car.add(K.mesh(new T.BoxGeometry(.06, .96, .08), tm, sx * .74, 1.4, -.4)); car.add(K.mesh(new T.BoxGeometry(.06, .96, .08), tm, sx * .74, 1.4, -1.35)); }
  car.add(K.mesh(new T.BoxGeometry(.2, .07, .02), K.mat(0x111111), 0, 1.7, .86)); car.add(K.mesh(new T.CylinderGeometry(.008, .008, .16, 8), K.mat(0x111111), 0, 1.79, .87)); const mir = K.mesh(new T.PlaneGeometry(.18, .055), new T.MeshStandardMaterial({ color: 0xb8c0c8, metalness: 1, roughness: .05 })); mir.position.set(0, 1.7, .848); mir.rotation.y = PI; car.add(mir);
  car.add(K.mesh(new T.BoxGeometry(.14, .02, .08), K.mat(0x1a1a1c), .28, 1.06, .95));                                        // phone mount
  const ph = new T.Group(); ph.position.set(.28, 1.14, .93); ph.rotation.x = -.35; ph.rotation.y = -.25; car.add(ph); scene.phoneMount = ph;
  // the world outside: trees, posts and buildings scrolling past along z (we drive +z)
  const world = new T.Group(); scene.add(world); scene.world = world; const r = rng(21);
  world.add(K.mesh(new T.BoxGeometry(14, .02, 400), K.mat(0x3a3a3e, { roughness: .85 }), 0, -.01, 0)); for (let z = -200; z < 200; z += 6) world.add(K.mesh(new T.BoxGeometry(.12, .01, 2.4), K.mat(0xe8e4d8), 1.6, .005, z));
  for (let z = -200; z < 200; z += 9) for (const sx of [-1, 1]) { const tr = new T.Group(); tr.position.set(sx * (6 + r() * 3), 0, z + r() * 4); world.add(tr); tr.add(cyl(.15, .2, 3, 0x5a4030, 0, 1.5, 0, 8)); tr.add(K.mesh(new T.SphereGeometry(1.4 + r() * .6, 12, 10), K.mat([0x3a5a2a, 0x4a6a30][Math.floor(r() * 2)], { roughness: .9 }), 0, 3.6, 0)); }
  for (let z = -200; z < 200; z += 22) { const b = K.mesh(new T.BoxGeometry(6, 4 + r() * 8, 6), K.mat([0xd8c8a8, 0xc8b8a0, 0xe8dcc8][Math.floor(r() * 3)], { roughness: .9 }), (r() < .5 ? -1 : 1) * 16, 4, z); world.add(b); }
  scene.sun.position.set(-18, 6.5, 70); scene.sunLight = sun; sun.position.set(-4, 2.4, 9);
  scene.drive = T0 => { world.position.z = -((T0 * (o.speed ?? 9)) % 180); };
  car.position.y = 0; scene.bump = T0 => { car.position.y = .006 * Math.sin(T0 * 7.3) + .004 * Math.sin(T0 * 11.9); };
  return scene;
}
/** seated in the car (driver or rear): hips on the seat */
function carSit(p, x, z) { P.reset(p); p.position.set(x, -.255, z + .03); p.baseY = -.255; p.rotation.set(0, 0, 0); K.sit(p); }

// ---------------------------------------------------------------- the phone: a ride booking ----------------------------------------------------------------
function rideTex(o = {}) { return screenTex((g, T0) => { const W = SCW, H = SCH; g.fillStyle = '#eef1f0'; g.fillRect(0, 0, W, H);
  // map with the route
  g.fillStyle = '#dfe6e2'; g.fillRect(0, 0, W, H * .55); g.strokeStyle = '#ffffff'; g.lineWidth = 16; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-20, 80 + i * 110); g.lineTo(W + 20, 40 + i * 120); g.stroke(); g.beginPath(); g.moveTo(60 + i * 100, 0); g.lineTo(20 + i * 110, H * .55); g.stroke(); }
  g.strokeStyle = '#00a86b'; g.lineWidth = 12; g.beginPath(); g.moveTo(120, 560); g.bezierCurveTo(200, 400, 380, 420, 420, 200); g.stroke(); g.fillStyle = '#00a86b'; g.beginPath(); g.arc(120, 560, 18, 0, 7); g.fill(); g.fillStyle = '#e84a3a'; g.beginPath(); g.arc(420, 200, 18, 0, 7); g.fill();
  statusBar(g, o.time || '5:42');
  const a = clamp((T0 - (o.t0 || 0)) / .35); g.globalAlpha = a; rr(g, 24, H * .5, W - 48, H * .46, 30, '#ffffff');
  g.fillStyle = '#00a86b'; g.font = '800 34px Inter, Arial'; g.fillText('TEMPAHAN BARU', 60, H * .5 + 70); g.fillStyle = '#888'; g.font = '500 24px Inter, Arial'; g.fillText('2.1 km · 6 min', 60, H * .5 + 108);
  const hl = o.hl ? o.hl(T0) : 0; if (hl > 0) { g.fillStyle = `rgba(0,168,107,${.14 * hl})`; rr(g, 40, H * .5 + 134, W - 80, 120, 20, `rgba(0,168,107,${.14 * hl})`); }
  avatar(g, 100, H * .5 + 194, 40, '#6a5a4a', 'H'); g.fillStyle = '#888'; g.font = '500 22px Inter, Arial'; g.fillText('Penumpang', 160, H * .5 + 178); g.fillStyle = '#111'; g.font = '800 38px Inter, Arial'; g.fillText(o.name || 'Hashim', 160, H * .5 + 220);
  g.fillStyle = '#555'; g.font = '500 24px Inter, Arial'; g.fillText('● Teraju Tower, Jalan Ampang', 60, H * .5 + 300); g.fillStyle = '#e84a3a'; g.fillText('● Tanah Perkuburan Islam', 60, H * .5 + 344);
  rr(g, 60, H - 150, W - 120, 86, 43, '#00a86b'); g.fillStyle = '#fff'; g.font = '800 34px Inter, Arial'; g.textAlign = 'center'; g.fillText('TERIMA', W / 2, H - 95); g.textAlign = 'left'; g.globalAlpha = 1; }); }

// ---------------------------------------------------------------- the cemetery at golden hour ----------------------------------------------------------------
/** a Muslim cemetery: rows of graves (a low tiled border, white pebbles, two batu nisan), frangipani (kemboja) trees, a path,
 *  the low sun behind the trees. Mak's grave at the origin (head stone at z -.95). scene.flowers = petals + the card */
function nisan(h = .5, col = 0xe8e4dc) { const g = new T.Group(); const pr = [[.11, 0], [.12, .06], [.1, h * .55], [.085, h * .8], [.05, h * .95], [0, h]].map(([r, y]) => new T.Vector2(r, y));
  const m = new T.Mesh(new T.LatheGeometry(pr, 4), K.mat(col, { roughness: .7 })); m.rotation.y = PI / 4; m.scale.set(1, 1, .4); m.castShadow = m.receiveShadow = true; g.add(m); return g; }
function grave(x, z, ry = 0, o = {}) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  const bm = K.mat(o.tile ?? 0xd8d4cc, { roughness: .6 }); for (const [w, d, px, pz] of [[.8, .08, 0, -1.0], [.8, .08, 0, 1.0], [.08, 2.08, -.4, 0], [.08, 2.08, .4, 0]]) g.add(K.mesh(new T.BoxGeometry(w, .14, d), bm, px, .07, pz));
  const pb = K.mesh(new T.BoxGeometry(.72, .1, 1.92), K.mat(o.fill ?? 0xeeeae2, { roughness: 1 }), 0, .06, 0); g.add(pb);
  const r = rng(Math.floor(x * 13 + z * 7 + 99)); for (let i = 0; i < 26; i++) { const s = K.mesh(new T.SphereGeometry(.018 + r() * .012, 8, 6), K.mat(0xf6f4ee, { roughness: .9 }), (r() - .5) * .66, .115, (r() - .5) * 1.86); s.scale.y = .6; g.add(s); }
  const hs = nisan(o.h ?? .48); hs.position.set(0, .1, -.92); g.add(hs); const fs = nisan((o.h ?? .48) * .8); fs.position.set(0, .1, .92); g.add(fs); g.head = hs; return g; }
function kemboja(x, z, s = 1, seed = 1) { const g = new T.Group(); g.position.set(x, 0, z); const r = rng(seed); const bark = K.mat(0x7a6a5a, { roughness: .9 });
  const trunk = (p0, p1, rad) => { const c = new T.CatmullRomCurve3([p0, p0.clone().lerp(p1, .5).add(V3((r() - .5) * .3, 0, (r() - .5) * .3)), p1]); g.add(K.mesh(new T.TubeGeometry(c, 12, rad, 8), bark)); };
  trunk(V3(0, 0, 0), V3(0, 1.3 * s, 0), .12 * s); const tips = []; for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI + r(), p1 = V3(Math.cos(a) * .9 * s, (2.0 + r() * .6) * s, Math.sin(a) * .9 * s); trunk(V3(0, 1.3 * s, 0), p1, .06 * s); tips.push(p1);
    for (let k = 0; k < 2; k++) { const a2 = a + (k - .5) * .9, p2 = p1.clone().add(V3(Math.cos(a2) * .5 * s, (.4 + r() * .3) * s, Math.sin(a2) * .5 * s)); trunk(p1, p2, .035 * s); tips.push(p2); } }
  const lm = K.mat(0x3a6a2a, { roughness: .8 }), fm = K.mat(0xfff8ec, { roughness: .6 }), cm = K.mat(0xf8d860, { roughness: .6 });
  tips.forEach(tp => { for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + r(), l = K.mesh(new T.SphereGeometry(.12 * s, 10, 8), lm, tp.x + Math.cos(a) * .14 * s, tp.y + .03, tp.z + Math.sin(a) * .14 * s); l.scale.set(.5, .16, 1.7); l.rotation.set(.3, -a, 0); g.add(l); }
    for (let i = 0; i < 4; i++) { const f = K.mesh(new T.SphereGeometry(.045 * s, 10, 8), i % 2 ? fm : cm, tp.x + (r() - .5) * .12 * s, tp.y + .1 * s, tp.z + (r() - .5) * .12 * s); f.scale.y = .5; g.add(f); } });
  return g; }
function cemetery() {
  const scene = new T.Scene(); scene.fog = new T.Fog(0xe8b888, 18, 80); goldenSky(scene, 7);
  scene.add(new T.HemisphereLight(0xffd8b0, 0x4a3a28, .8));
  const sun = new T.DirectionalLight(0xffc080, 2.6); sun.position.set(-12, 4, -10); sun.target.position.set(0, 0, 0); scene.add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 50 }); sun.shadow.bias = -.0006; sun.shadow.radius = 4;
  scene.sunDir = V3(-12, 4, -10); scene.sunPt = V3(-60, 18, -50); { const s = new T.Mesh(new T.SphereGeometry(2.6, 32, 16), HDR(0xffe0a8, 9)); s.position.copy(scene.sunPt); scene.add(s); }
  const gt = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#7a8a4a'; g.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${60 + r() * 60},${90 + r() * 50},${30 + r() * 30},.5)`; g.fillRect(r() * w, r() * h, 2, 4); } }, [20, 20]);
  scene.add(K.mesh(new T.BoxGeometry(80, .04, 80), new T.MeshStandardMaterial({ map: gt, roughness: 1 }), 0, -.02, 0));
  scene.add(K.mesh(new T.BoxGeometry(1.4, .02, 40), K.mat(0xb8a888, { roughness: 1 }), 1.6, .005, 0));   // path
  scene.graves = []; const r = rng(31);
  for (let row = -4; row <= 4; row++) for (let col = -6; col <= 5; col++) { const x = col * 1.35 + (col >= 1 ? 1.0 : 0) + .0, z = row * 2.8; if (col === 1) continue; if (row === 0 && col === 0) continue;
    if (r() < .12) continue; const gr = grave(x + (r() - .5) * .1, z + (r() - .5) * .2, (r() - .5) * .06, { tile: [0xd8d4cc, 0xc8c0b4, 0xe0dcd4, 0x9a9a94][Math.floor(r() * 4)], h: .4 + r() * .2 }); scene.add(gr); scene.graves.push(gr); }
  // Mak's grave: newer white tiles, fresh flowers (petals over the pebbles), a jar of flowers, the card against the headstone
  const mk = grave(0, 0, 0, { tile: 0xf2f0ec, h: .52 }); scene.add(mk); scene.mak = mk;
  const pc = [0xe83a5a, 0xf2f2f2, 0xf8d040, 0xe86a9a, 0xff8a4a]; const pr = rng(77); scene.petals = []; for (let i = 0; i < 160; i++) { const p = K.mesh(new T.SphereGeometry(.014, 8, 6), K.mat(pc[i % 5], { roughness: .7 }), (pr() - .5) * .62, .125, (pr() - .5) * 1.7); p.scale.set(1.2, .3, .9); mk.add(p); scene.petals.push(p); }
  const vase = cyl(.06, .05, .16, 0xc8d8e0, .22, .19, -.72, 20); mk.add(vase); for (let i = 0; i < 9; i++) { const a = i * .7; mk.add(K.mesh(new T.SphereGeometry(.035, 12, 8), K.mat(pc[i % 5], { roughness: .7 }), .22 + Math.cos(a) * .05, .32 + (i % 3) * .03, -.72 + Math.sin(a) * .05)); mk.add(K.mesh(new T.CylinderGeometry(.004, .004, .14, 6), K.mat(0x3a6a2a), .22 + Math.cos(a) * .03, .25, -.72 + Math.sin(a) * .03)); }
  const card = new T.Mesh(new T.PlaneGeometry(.14, .1), new T.MeshStandardMaterial({ map: canvasTex(420, 300, (g, w, h) => { g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8a860'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#2a3a6a'; g.textAlign = 'center';
    g.font = 'italic 38px "URW Chancery L", "Z003", "Bitstream Charter", Georgia, serif'; g.fillText('Terima kasih', w / 2, 92); g.fillText('sebab maafkan saya,', w / 2, 146); g.fillText('kak.', w / 2, 200); g.font = 'italic 32px "Bitstream Charter", Georgia, serif'; g.fillText('— Rina', w / 2 + 70, 262); }), roughness: .85 }));
  card.position.set(-.08, .2, -.81); card.rotation.set(-.35, 0, .06); mk.add(card); scene.card = card; mk.add(K.mesh(new T.BoxGeometry(.14, .1, .003), K.mat(0xe8e0cc), -.08, .2, -.813)).children; mk.children.slice(-1)[0].rotation.copy(card.rotation);
  // a bunch of fresh flowers lying on the grave
  const bq = new T.Group(); bq.position.set(-.05, .14, -.1); bq.rotation.y = .4; mk.add(bq); bq.add(K.mesh(new T.ConeGeometry(.08, .34, 16, 1, true), new T.MeshStandardMaterial({ color: 0xf2ecdc, roughness: .8, side: T.DoubleSide }), 0, 0, .1)); bq.children[0].rotation.x = PI / 2;
  for (let i = 0; i < 11; i++) { const a = i * .6; bq.add(K.mesh(new T.SphereGeometry(.035, 12, 8), K.mat(pc[i % 5], { roughness: .7 }), Math.cos(a) * .05, .02 + (i % 2) * .02, -.08 + Math.sin(a) * .04)); }
  // kemboja trees, a low fence, the sign at the gate, a wooden bench under a tree
  [[-3.2, -2.2, 1.1, 3], [3.4, -3.6, 1.2, 5], [-6, 5, 1.3, 7], [5.5, 4.2, 1.0, 9], [-1.5, -9, 1.4, 11], [7, -9, 1.2, 13], [-8, -6, 1.2, 15]].forEach(([x, z, s, sd]) => scene.add(kemboja(x, z, s, sd)));
  for (let x = -20; x <= 20; x += 1.2) scene.add(K.mesh(new T.BoxGeometry(.05, .8, .05), K.mat(0x2a5a3a, { roughness: .6 }), x, .4, 13)); scene.add(K.mesh(new T.BoxGeometry(40, .04, .04), K.mat(0x2a5a3a), 0, .75, 13));
  const sg = canvasTex(1024, 300, (g, w, h) => { g.fillStyle = '#1e5a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 72px Inter, Arial'; g.fillText('TANAH PERKUBURAN ISLAM', w / 2, 130); g.font = '600 54px Inter, Arial'; g.fillText('BUKIT KIARA', w / 2, 220); });
  const sgn = new T.Mesh(new T.PlaneGeometry(2.6, .76), new T.MeshStandardMaterial({ map: sg, roughness: .6 })); sgn.position.set(1.6, 2.1, 12.9); sgn.rotation.y = PI; scene.add(sgn); for (const x of [.4, 2.8]) scene.add(cyl(.05, .05, 2.4, 0x3a3a3a, x, 1.2, 12.9, 8));
  const bench = new T.Group(); bench.position.set(4.2, 0, -1.2); bench.rotation.y = -PI / 2; scene.add(bench); const bw = K.mat(0x7a5a3a, { roughness: .7 }); bench.add(K.mesh(new T.BoxGeometry(1.4, .05, .4), bw, 0, .45, 0)); for (const x of [-.6, .6]) bench.add(K.mesh(new T.BoxGeometry(.06, .45, .4), bw, x, .225, 0));
  // dust motes in the sunbeams (soft, slow; they make bokeh)
  const mr = rng(5); const ms = []; for (let i = 0; i < 60; i++) { const m = new T.Mesh(new T.SphereGeometry(.012, 6, 4), HDR(0xffe8c0, 2.2)); m.position.set((mr() - .5) * 8, .3 + mr() * 2.5, (mr() - .5) * 8); scene.add(m); ms.push([m, m.position.clone(), mr() * 6]); }
  addLife(scene, T0 => ms.forEach(([m, p0, ph]) => { m.position.set(p0.x + Math.sin(T0 * .3 + ph) * .15, p0.y + Math.sin(T0 * .21 + ph * 2) * .1, p0.z + Math.cos(T0 * .27 + ph) * .15); }));
  return scene;
}

/** LOKAP (the stinger after TAMAT): a police lockup cell at night. Concrete floor and bench, walls cream over a green dado, a small barred window
    with the night outside, a steel-bar front with its door; outside, an empty corridor along x under one flickering fluorescent tube, a far doorway
    with warm light (the duty desk). scene.tube = the tube's position (flare); scene.flick(T0) flickers it; scene.farDoor(k) closes the far door */
function lokap() {
  const scene = new T.Scene(); scene.background = new T.Color(0x07080a); scene.fog = new T.Fog(0x07080a, 7, 16);
  scene.add(new T.HemisphereLight(0xb8c4d0, 0x20201c, .1));
  const conc = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8c8a84'; g.fillRect(0, 0, w, h); const r = rng(7); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() > .5 ? '40,38,34' : '190,186,176'},${.05 + r() * .08})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); } g.fillStyle = 'rgba(40,36,30,.18)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(r() * w, r() * h, 20 + r() * 40, 10 + r() * 20, r() * 3, 0, 7); g.fill(); } }, [6, 4]);
  const floorM = new T.MeshStandardMaterial({ map: conc, roughness: .85 });
  scene.add(K.mesh(new T.BoxGeometry(14, .04, 6), floorM, 0, -.02, .4));
  // cell walls: cream above, green dado below, a dark skirting
  const cream = K.mat(0xcfc6aa, { roughness: .95 }), green = K.mat(0x4e6a58, { roughness: .8 }), skirt = K.mat(0x2a2a26);
  const wall = (w, x, z, ry) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); g.add(K.mesh(new T.BoxGeometry(w, 1.85, .12), cream, 0, 2.0, 0)); g.add(K.mesh(new T.BoxGeometry(w, 1.1, .13), green, 0, .55, 0)); g.add(K.mesh(new T.BoxGeometry(w, .03, .15), K.mat(0x2e4436), 0, 1.1, 0)); g.add(K.mesh(new T.BoxGeometry(w, .1, .15), skirt, 0, .05, 0)); return g; };
  wall(14, 0, -1.7, 0); for (const x of [-5.1, -1.7, 1.7, 5.1]) wall(2.8, x, -.3, PI / 2);   // my cell, and the empty ones beside it
  scene.add(K.mesh(new T.BoxGeometry(14, .08, 2.8), K.mat(0x9a9484), 0, 2.94, -.3));
  // scuffs and scratched tally marks on the wall over the bench
  const marks = canvasTex(512, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(40,40,36,.55)'; g.lineWidth = 3; const r = rng(3); for (let k = 0; k < 4; k++) { const x0 = 40 + k * 110, y0 = 60 + r() * 60; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x0 + i * 14, y0); g.lineTo(x0 + i * 14 + 2, y0 + 50); g.stroke(); } g.beginPath(); g.moveTo(x0 - 6, y0 + 40); g.lineTo(x0 + 52, y0 + 8); g.stroke(); } g.fillStyle = 'rgba(30,30,26,.25)'; g.fillRect(0, h - 40, w, 40); });
  const mk = new T.Mesh(new T.PlaneGeometry(1.6, .8), new T.MeshStandardMaterial({ map: marks, transparent: true, roughness: 1 })); mk.position.set(-.4, 1.45, -1.63); scene.add(mk);
  // the concrete bench along the back wall, a folded grey blanket, a plastic cup and a water bottle on the floor
  scene.add(K.mesh(new T.BoxGeometry(3.2, .45, .55), new T.MeshStandardMaterial({ map: conc, color: 0xb0aca0, roughness: .9 }), 0, .225, -1.38));
  scene.add(K.mesh(new T.BoxGeometry(3.24, .04, .6), K.mat(0x7a7870, { roughness: .8 }), 0, .46, -1.37));
  { const bl = K.mesh(new T.BoxGeometry(.55, .1, .4), K.mat(0x5a5c60, { roughness: 1 }), -1.05, .53, -1.4); bl.rotation.y = .12; scene.add(bl); scene.add(K.mesh(new T.BoxGeometry(.52, .03, .38), K.mat(0x6a6c70, { roughness: 1 }), -1.05, .595, -1.4)); }
  { const b = new T.Group(); b.position.set(.95, 0, -.95); scene.add(b); b.add(K.mesh(new T.CylinderGeometry(.035, .035, .22, 16), new T.MeshStandardMaterial({ color: 0xd8e8f0, transparent: true, opacity: .55, roughness: .1 }), 0, .11, 0)); b.add(cyl(.016, .016, .03, 0x2a6ac8, 0, .235, 0, 12)); }
  scene.add(cyl(.04, .03, .09, 0xe8e4d8, .72, .045, -.82, 16));
  // the high little window, barred, the night outside
  scene.add(K.mesh(new T.BoxGeometry(.7, .42, .14), K.mat(0x3a3a36), .7, 2.45, -1.66)); { const gl = new T.Mesh(new T.PlaneGeometry(.62, .34), HDR(0x2a3e66, .9)); gl.position.set(.7, 2.45, -1.6); scene.add(gl); }
  for (let i = -2; i <= 2; i++) scene.add(cyl(.012, .012, .36, 0x1c1c1a, .7 + i * .12, 2.45, -1.58, 8));
  { const ml = new T.SpotLight(0x8aa4d8, 6, 5, .5, .8, 1.2); ml.position.set(.7, 2.45, -1.5); ml.target.position.set(.1, .4, .3); scene.add(ml, ml.target); }
  // the bars: verticals, three cross bars, the door with its lock box and hinges
  const steel = K.mat(0x3c3e40, { metalness: .7, roughness: .45 }), BZ = 1.1;
  for (let x = -6.9; x <= 6.91; x += .15) scene.add(K.mesh(new T.CylinderGeometry(.018, .018, 2.9, 10), steel, x, 1.45, BZ));
  for (const y of [.08, 1.05, 2.1, 2.86]) scene.add(K.mesh(new T.BoxGeometry(14, .05, .06), steel, 0, y, BZ));
  scene.add(K.mesh(new T.BoxGeometry(.16, .26, .1), K.mat(0x2a2c2e, { metalness: .6, roughness: .4 }), .55, 1.08, BZ + .02), K.mesh(new T.BoxGeometry(.06, 2.9, .07), steel, .52, 1.45, BZ), K.mesh(new T.BoxGeometry(.06, 2.9, .07), steel, -.52, 1.45, BZ));
  // the corridor: the opposite wall with a notice board, the far doorway, a chair, the tube
  const cw = wall(14, 0, 2.75, 0); scene.add(K.mesh(new T.BoxGeometry(14, .08, 1.8), K.mat(0x9a9484), 0, 2.94, 1.95));
  for (const x of [-7, 7]) scene.add(K.mesh(new T.BoxGeometry(.12, 2.9, 1.8), cream, x, 1.45, 1.95));
  const nb = canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#5a3e26'; g.fillRect(0, 0, w, h); g.fillStyle = '#b89a70'; g.fillRect(14, 14, w - 28, h - 28); const r = rng(9); for (let i = 0; i < 6; i++) { g.fillStyle = ['#f4f0e6', '#f2e6a8', '#e8eef4'][i % 3]; const x = 30 + (i % 3) * 155, y = 30 + Math.floor(i / 3) * 170; g.fillRect(x, y, 130, 150); g.fillStyle = 'rgba(30,30,30,.6)'; for (let l = 0; l < 7; l++) g.fillRect(x + 12, y + 18 + l * 17, 100 - r() * 40, 5); g.fillStyle = '#c83030'; g.beginPath(); g.arc(x + 65, y + 6, 6, 0, 7); g.fill(); } });
  { const m = new T.Mesh(new T.PlaneGeometry(1.1, .82), new T.MeshStandardMaterial({ map: nb, roughness: .9 })); m.position.set(-1.6, 1.6, 2.68); m.rotation.y = PI; scene.add(m); }
  const sg = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#1a3a7a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4f0e6'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.fillText('LOKAP  ·  BLOK B', w / 2, 84); });
  { const m = new T.Mesh(new T.PlaneGeometry(1.2, .3), new T.MeshStandardMaterial({ map: sg, roughness: .6 })); m.position.set(1.4, 2.35, 2.68); m.rotation.y = PI; scene.add(m); }
  { const ch = new T.Group(); ch.position.set(2.6, 0, 2.35); ch.rotation.y = PI + .3; scene.add(ch); const pm = K.mat(0x2a4a8a, { roughness: .6 }); ch.add(K.mesh(new T.BoxGeometry(.42, .04, .4), pm, 0, .45, 0)); ch.add(K.mesh(new T.BoxGeometry(.42, .4, .03), pm, 0, .7, -.2)); for (const [x, z] of [[-.18, -.17], [.18, -.17], [-.18, .17], [.18, .17]]) ch.add(cyl(.012, .012, .45, 0x2a2a2a, x, .225, z, 6)); }
  // the far doorway at the corridor's end (x -6.9): warm light from the duty desk; a door that can close
  { const dw = K.mesh(new T.PlaneGeometry(1.0, 2.1), HDR(0xffd8a0, 1.6), -6.92, 1.05, 1.95); dw.rotation.y = PI / 2; scene.add(dw); }
  const fd = new T.Group(); fd.position.set(-6.88, 0, 1.45); scene.add(fd); fd.add(K.mesh(new T.BoxGeometry(.05, 2.1, 1.0), K.mat(0x5a4632, { roughness: .6 }), 0, 1.05, .5));
  const dl = new T.PointLight(0xffc88a, 4, 6, 1.6); dl.position.set(-6.4, 1.6, 1.95); scene.add(dl);
  scene.farDoor = k => { fd.rotation.y = -1.35 * (1 - clamp(k)); dl.intensity = 4 * (1 - .85 * clamp(k)); }; scene.farDoor(0);
  // the tube over the corridor, just outside the bars; and a second, dead one further down
  const tubeM = HDR(0xe8f4ff, 4.2), tube = new T.Group(); tube.position.set(.2, 2.82, 1.7); scene.add(tube);
  tube.add(K.mesh(new T.BoxGeometry(1.3, .05, .14), K.mat(0xd8d8d0), 0, .04, 0)); const tm = K.mesh(new T.CylinderGeometry(.025, .025, 1.2, 12), tubeM, 0, -.01, 0); tm.rotation.z = PI / 2; tube.add(tm);
  { const d = new T.Group(); d.position.set(-3.6, 2.82, 1.7); scene.add(d); d.add(K.mesh(new T.BoxGeometry(1.3, .05, .14), K.mat(0xd8d8d0), 0, .04, 0)); const t2 = K.mesh(new T.CylinderGeometry(.025, .025, 1.2, 12), K.mat(0x8a9098), 0, -.01, 0); t2.rotation.z = PI / 2; d.add(t2); }
  const tl = new T.SpotLight(0xd8ecff, 13, 9, .9, .7, 1.4); tl.position.set(.2, 2.7, 1.7); tl.target.position.set(.1, 0, -.4); scene.add(tl, tl.target);
  const tl2 = new T.PointLight(0xd8ecff, 3, 6, 1.6); tl2.position.set(.2, 2.6, 2.1); scene.add(tl2);
  scene.tube = tube.position.clone().add(V3(0, -.02, 0));
  scene.flick = T0 => { const r = Math.sin(T0 * 37.1) * Math.sin(T0 * 11.3 + 1) > .93 ? .55 : 1, b = .92 + .08 * Math.sin(T0 * 120); tubeM.color.setRGB(.91 * 4.2 * r * b, .96 * 4.2 * r * b, 4.2 * r * b); tl.intensity = 13 * r * b; tl2.intensity = 1.6 * r * b; };
  return scene;
}
/** Firdaus in the lockup, the same night: the jacket, tie and watch gone; the white shirt left, sleeves the same white */
function firdausLokap() { const p = firdaus(); const shirt = K.mat(0xe6e4de, { roughness: .9 }), hide = [0x7a1a28, 0x8a1e2e, 0x18203a, 0x0e121e];
  p.updateMatrixWorld(true); const kill = [];
  p.traverse(o => { if (!o.isMesh || !o.material || !o.material.color) return; const hx = o.material.color.getHex();
    if (hide.includes(hx)) kill.push(o);
    else if (hx === 0xd8dade && o.material.metalness > .5) kill.push(o);
    else if (hx === 0xf4f4f2 && o.parent === p && Math.abs(o.position.x + .15) < .01) kill.push(o);
    else if (hx === 0x1d2640) { let q = o, arm = false; while (q && q !== p) { if (q === p.parts.armL || q === p.parts.armR) arm = true; q = q.parent; } const wy = o.getWorldPosition(V3()).y; if (arm || (o.parent === p && wy > .92)) o.material = shirt; } });
  kill.forEach(o => o.visible = false); p.name = 'Firdaus (lokap)'; return p; }
