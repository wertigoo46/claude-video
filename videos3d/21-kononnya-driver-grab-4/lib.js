
// ================= Kononnya Driver Grab: characters, cars, props, sets =================
const recolor = (p, map) => p.traverse(o => { if (o.isMesh && o.material && o.material.color) { const h = o.material.color.getHex(); if (map[h] !== undefined) { o.material = o.material.clone(); o.material.color.set(map[h]); } } });
const skinMeshes = (p, skin) => { const l = []; p.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === skin) l.push(o); }); return l; };
/** drain a face of colour: k 0..1 */
function paleRig(p, skin, to = 0xd8d4cc) { const ms = skinMeshes(p, skin), mats = new Map(); ms.forEach(o => { if (!mats.has(o.material)) mats.set(o.material, o.material.clone()); o.material = mats.get(o.material); });
  const a = new T.Color(skin), b = new T.Color(to); return k => mats.forEach(m => m.color.copy(a).lerp(b, k)); }

// ---------- people ----------
/** short side-parted adult hair */
function hairSide(h, HM) {
  const hr = h.children[2]; hr.scale.set(1.03, 1.1, 1.04);
  const f = K.mesh(new T.SphereGeometry(.12, 40, 24), HM, .05, .44, .15); f.scale.set(1.5, .34, .7); f.rotation.set(-.5, 0, -.2); h.add(f);
}
/** slicked-back glossy hair */
function hairSlick(h, col) {
  const GM = K.mat(col, { roughness: .22, metalness: .25 }), hr = h.children[2], bk = h.children[1];
  hr.material = GM; bk.material = GM; hr.scale.set(1.04, 1.08, 1.06); bk.scale.set(1.05, 1.08, 1.05);
  const f = K.mesh(new T.SphereGeometry(.16, 40, 24), GM, 0, .45, .06); f.scale.set(1.25, .36, 1.12); f.rotation.x = -.25; h.add(f);
}
/** HAZIQ: medium-brown skin, side-part, plain light-blue shirt, dark slacks, brown shoes, a cheap black plastic watch */
function haziq() {
  const p = boy({ skin: 0xb98058, hair: 0x15100c, top: 0x9cc0dc, bottom: 0x2b2e36, shoes: 0x4a3222 });
  hairSide(p.parts.head, K.mat(0x15100c, { roughness: .9 }));
  for (const sx of [-1, 1]) { const c = addC(p, box(.13, .055, .025, 0xa8cae4, sx * .075, 1.41, .152)); c.rotation.z = sx * .45; }
  p.add(box(.034, .58, .006, 0x8fb4d2, 0, 1.12, .152));
  for (let i = 0; i < 4; i++) { const b = addC(p, cyl(.009, .009, .005, 0xf2f2f2, 0, 1.33 - i * .14, .157, 12)); b.rotation.x = PI / 2; }
  p.add(box(.1, .09, .006, 0x8fb4d2, -.13, 1.27, .153));                       // pocket
  p.watch = cheapWatch(p.parts.armL);
  p.name = 'Haziq'; return p;
}
function cheapWatch(arm, x = -1) {
  const w = new T.Group(); w.position.set(0, -.535, 0); arm.add(w);
  const strap = K.mesh(new T.TorusGeometry(.069, .016, 10, 40), K.mat(0x1c1c1e, { roughness: .75 })); strap.rotation.x = PI / 2; strap.scale.set(1, 1, 1.1); w.add(strap);
  const face = new T.Group(); face.position.set(x * .078, 0, 0); face.rotation.y = x * PI / 2; w.add(face);
  face.add(box(.062, .06, .022, 0x222226, 0, 0, 0, { roughness: .5 }));
  const lcd = new T.Mesh(new T.PlaneGeometry(.044, .034), new T.MeshBasicMaterial({ map: canvasTex(128, 100, (g) => { g.fillStyle = '#8f9a84'; g.fillRect(0, 0, 128, 100); g.fillStyle = '#20241c'; g.font = '700 46px "DejaVu Sans Mono", monospace'; g.fillText('9:47', 12, 66); g.font = '700 16px Arial'; g.fillText('PM', 96, 30); }) }));
  lcd.position.z = .0115; face.add(lcd);
  for (const sx of [-1, 1]) face.add(box(.008, .014, .01, 0x3a3a3e, sx * .035, .012, 0));
  return w;
}
/** FIRDAUS: fair skin, glossy slicked-back hair, navy suit, white shirt, maroon tie, pocket square, silver watch */
function firdaus() {
  const p = boy({ skin: 0xe6c2a0, hair: 0x0c0a08, top: 0x1d2640, bottom: 0x1d2640, shoes: 0x0e0e10 });
  hairSlick(p.parts.head, 0x0c0a08);
  p.add(box(.16, .27, .008, 0xf4f4f2, 0, 1.295, .152));
  for (const sx of [-1, 1]) { const l = addC(p, box(.06, .34, .014, 0x18203a, sx * .085, 1.255, .158)); l.rotation.z = sx * .32; }
  p.add(box(.05, .045, .014, 0x7a1a28, 0, 1.405, .16)); const tie = addC(p, box(.048, .24, .01, 0x8a1e2e, 0, 1.27, .16)); tie.scale.x = 1;
  p.add(box(.07, .025, .008, 0xf4f4f2, -.15, 1.3, .156));
  for (let i = 0; i < 2; i++) p.add(cyl(.012, .012, .006, 0x0e121e, 0, .98 + i * .1, .155, 14)).children.slice(-1)[0].rotation.x = PI / 2;
  const w = new T.Group(); w.position.set(0, -.535, 0); p.parts.armL.add(w);
  const band = K.mesh(new T.TorusGeometry(.068, .014, 10, 40), K.mat(0xd8dade, { metalness: .9, roughness: .2 })); band.rotation.x = PI / 2; w.add(band);
  const fc = K.mesh(new T.CylinderGeometry(.033, .033, .02, 32), K.mat(0xd8dade, { metalness: .9, roughness: .2 }), -.078, 0, 0); fc.rotation.z = PI / 2; w.add(fc);
  p.name = 'Firdaus'; return p;
}
/** AINA: fair skin, long free dark-brown hair with soft waves, burgundy satin midi dress, gold earrings + necklace, red lips, lashes */
function aina() {
  const SKIN = 0xf0cdb2, HC = 0x2b1a12, DR = 0x8a1530;
  const p = boy({ skin: SKIN, hair: HC, top: DR, bottom: DR, shoes: 0x16101a, sleeve: 'short', shorts: true, s: [.93, .97, .93] });
  const q = p.parts, h = q.head, HM = K.mat(HC, { roughness: .55 }), HM2 = K.mat(0x3a2418, { roughness: .5 });
  // satin dress: soft skirt to mid-shin, a thin gold belt
  const DM = K.mat(DR, { roughness: .35, metalness: .15 });
  const skirt = K.mesh(new T.CylinderGeometry(.268, .36, .56, 56, 1, true), new T.MeshStandardMaterial({ color: DR, roughness: .35, metalness: .15, side: T.DoubleSide }), 0, .575, 0); skirt.scale.z = .72; p.add(skirt);
  const belt = K.mesh(new T.CylinderGeometry(.268, .268, .022, 56, 1, true), K.mat(0xd8b060, { metalness: .8, roughness: .3 }), 0, .855, 0); belt.scale.z = .62; p.add(belt);
  // hair
  const hr = h.children[2], bk = h.children[1]; hr.material = HM; bk.material = HM;
  hr.scale.set(1.03, 1.1, 1.05); bk.scale.set(1.1, 1.22, 1.1); bk.position.y = .2;
  for (const sx of [-1, 1]) { const e = K.mesh(new T.SphereGeometry(.09, 24, 16), HM, sx * .225, -.07, -.03); e.scale.set(.8, .75, 1.15); h.add(e); }   // soft ends on the shoulders
  for (const sx of [-1, 1]) { const c = K.mesh(new T.SphereGeometry(.1, 32, 24), HM, sx * .205, .12, .0); c.scale.set(.6, 1.95, 1.15); c.rotation.z = -sx * .06; h.add(c); }
  const mane = K.mesh(new T.SphereGeometry(.3, 48, 32), HM, 0, 1.33, -.165); mane.scale.set(.9, 1.36, .4); p.add(mane);
  for (let i = 0; i < 6; i++) { const w = K.mesh(new T.SphereGeometry(.07, 24, 16), i % 2 ? HM2 : HM, -.2 + i * .08, .97 + Math.abs(i - 2.5) * .02, -.2); w.scale.set(1, 1.3, .8); p.add(w); }
  // face: lashes + liner, red lips, blush, thin arched brows, earrings, necklace
  const ink = new T.MeshBasicMaterial({ color: 0x120c0c });
  q.eyes.forEach(e => e.scale.set(1.05, 1.15, 1));
  for (const sx of [-1, 1]) { const l = K.mesh(new T.TorusGeometry(.03, .0055, 6, 20, PI * .9), ink, sx * .085, .252, .229); l.rotation.z = PI * .05; h.add(l);
    const wg = K.mesh(new T.BoxGeometry(.02, .006, .008), ink, sx * .118, .262, .214); wg.rotation.z = sx * .5; wg.rotation.y = sx * .5; h.add(wg);
    const bl = new T.Mesh(new T.CircleGeometry(.028, 24), new T.MeshBasicMaterial({ color: 0xe88a8a, transparent: true, opacity: .22, depthWrite: false })); bl.position.set(sx * .13, .175, .199); bl.rotation.y = sx * .59; h.add(bl);
    const er = K.mesh(new T.SphereGeometry(.018, 16, 12), K.mat(0xe0b860, { metalness: .9, roughness: .2 }), sx * .228, .1, .02); h.add(er);
    const er2 = K.mesh(new T.SphereGeometry(.012, 16, 12), K.mat(0xe0b860, { metalness: .9, roughness: .2 }), sx * .228, .06, .02); h.add(er2); }
  q.mouth.material = new T.MeshBasicMaterial({ color: 0xb01c34 }); q.mouth.geometry = new T.SphereGeometry(.5, 24, 12).scale(.1, .026, .014);
  q.browL.scale.set(.85, .55, 1); q.browR.scale.set(.85, .55, 1); q.browL.position.y = q.browR.position.y = .335;
  const neck = K.mesh(new T.TorusGeometry(.1, .006, 8, 40), K.mat(0xe0b860, { metalness: .9, roughness: .2 }), 0, 1.445, .0); neck.rotation.x = PI / 2 + .25; p.add(neck);
  const pend = K.mesh(new T.SphereGeometry(.014, 16, 12), K.mat(0xf2f6ff, { metalness: .6, roughness: .05 }), 0, 1.415, .148); p.add(pend);
  // engagement ring on the left hand
  const ring = new T.Group(); ring.position.set(0, -.70, .05); ring.rotation.x = PI / 2; q.armL.add(ring); ring.add(K.mesh(new T.TorusGeometry(.022, .006, 8, 24), K.mat(0xe0c070, { metalness: .9, roughness: .2 })));
  const gem = K.mesh(new T.OctahedronGeometry(.014, 0), new T.MeshStandardMaterial({ color: 0xffffff, metalness: .3, roughness: 0, emissive: 0xbfd8ff, emissiveIntensity: .6 }), 0, .025, 0); ring.add(gem);
  { const hm = q.armL.children.find(m => m.geometry && m.geometry.type === 'SphereGeometry' && m.geometry.parameters.radius > .08); const fg = K.mesh(new T.CylinderGeometry(.016, .017, .075, 16), hm ? hm.material : K.mat(0xe8c8a8), 0, 0, -.012); fg.rotation.x = PI / 2; ring.add(fg); }   // ring finger the band sits on
  p.ring = ring; p.HC = HC; p.name = 'Aina'; return p;
}
/** a smug / sly face: k 0..1 */
{ const _r = P.reset; P.reset = g => { _r(g); const m = g.parts.mouth; if (!m) return; const b = m.userData.base || (m.userData.base = { s: m.scale.clone(), x: m.position.x, z: m.rotation.z }); m.scale.copy(b.s); m.position.x = b.x; m.rotation.z = b.z; }; }
function smirk(p, k, side = 1) { const q = p.parts; q.mouth.rotation.z = side * .32 * k; q.mouth.position.x = side * .02 * k; const m = q.mouth, u = m.userData; let sx = m.scale.x; if (u.smW !== undefined && Math.abs(sx - u.smW) < 1e-9) sx = u.smB; u.smB = sx; m.scale.x = u.smW = sx * (1 + .25 * k); // idempotent: never compounds frame to frame
  q.eyes.forEach(e => e.scale.y = 1 - .38 * k); (side > 0 ? q.browL : q.browR).rotation.z += side * .25 * k * (side > 0 ? -1 : 1); }
/** reunion guests: batik shirts, kurung + tudung, all different */
function batikTex(a, b, c) { return canvasTex(256, 256, (g) => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); const r = rng(a.length * 7 + b.length); g.strokeStyle = b; g.lineWidth = 6;
  for (let i = 0; i < 9; i++) { const x = r() * 256, y = r() * 256, s = 20 + r() * 30; g.beginPath(); for (let k = 0; k < 6; k++) { const an = k / 6 * 2 * PI; g.ellipse(x + Math.cos(an) * s * .6, y + Math.sin(an) * s * .6, s * .35, s * .16, an, 0, 2 * PI); } g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(x, y, s * .2, 0, 2 * PI); g.fill(); } }, [1, 1]); }
function guest(i) {
  const r = rng(300 + i * 17), skins = [0xc98d64, 0xe0ac84, 0x9a6440, 0xd9a27a, 0xb07a52, 0xe8c4a2];
  if (i % 3 === 1) { // lady in baju kurung + tudung
    const p = browsOn(mak()), cols = [[0x2f7a8a, 0x1f5a6a, 0xe8d8b8, 0xc8b898], [0x7a3f8a, 0x5a2a6a, 0xf0c8d8, 0xd8a8b8], [0x3a5f2f, 0x2a4a22, 0xe8e0c0, 0xc0b890], [0x8a2a3a, 0x6a1a2a, 0xf2e0c8, 0xd0b89a]][(i / 3 | 0) % 4];
    recolor(p, { 0x6a4fb0: cols[0], 0x4e3590: cols[1], 0xe07aa8: cols[2], 0xc2578a: cols[3], 0xd9a27a: skins[i % 6] }); return p;
  }
  const tops = [['#2f4a8a', '#e8c060', '#f2f2f2'], ['#8a3a2a', '#f2d8a0', '#2a2a2a'], ['#1f6a5a', '#f2f2e0', '#e8a040'], ['#5a2a6a', '#e8c0f0', '#f2e060'], ['#2a2a2e', '#c8a040', '#e8e8e8']][i % 5];
  const p = boy({ skin: skins[i % 6], hair: 0x15110e, top: 0xffffff, bottom: [0x2a2a30, 0x3a3428, 0x1f2a3a][i % 3], shoes: 0x1a1414, style: ['short', 'buzz', 'quiff', 'short', 'mop'][i % 5], glasses: i % 4 === 2 });
  const bm = new T.MeshStandardMaterial({ map: batikTex(...tops), roughness: .85 }); p.parts.torso.material = bm; [p.parts.armL, p.parts.armR].forEach(a => { [0, 2, 3].forEach(k => a.children[k].material = bm); a.userData.sh && (a.userData.sh.material = bm); });
  if (i % 4 === 3) p.parts.head.add(box(.16, .03, .03, 0x15110e, 0, .17, .235));      // moustache
  p.scale.setScalar(.96 + r() * .08); return p;
}

// ---------- cars (shape-extruded bodies, side profile x = 0 rear .. L front; the car faces +z when built) ----------
let _env = null;
/** a soft night-street reflection environment for paint, chrome and glass (built once) */
function carEnv() { if (_env) return _env;
  const tex = canvasTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a3450'); gr.addColorStop(.47, '#8a90a8'); gr.addColorStop(.5, '#3a3a42'); gr.addColorStop(1, '#101014'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff4dc'; for (let i = 0; i < 8; i++) g.fillRect(i * 128 + 30, 120, 60, 22); g.fillStyle = '#ffffff'; g.fillRect(0, 40, w, 10); g.fillStyle = 'rgba(255,220,170,.8)'; g.fillRect(0, 230, w, 6); });
  tex.mapping = T.EquirectangularReflectionMapping; const pm = new T.PMREMGenerator(K.renderer); _env = pm.fromEquirectangular(tex).texture; pm.dispose(); return _env; }
function envAll(o, k = 1) { o.traverse(m => { if (m.isMesh && m.material && (m.material.isMeshStandardMaterial)) { m.material.envMap = carEnv(); m.material.envMapIntensity = k; m.material.needsUpdate = true; } }); return o; }
const GLASS = () => new T.MeshStandardMaterial({ color: 0x0c1016, roughness: .08, metalness: .6, side: T.DoubleSide });
function extr(shape, depth, bevel, mat, seg = 24) {
  const g = new T.ExtrudeGeometry(shape, { depth: depth - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 5, curveSegments: seg });
  g.translate(0, 0, -(depth - 2 * bevel) / 2); g.computeVertexNormals(); return new T.Mesh(g, mat);
}
function flatShape(pts) { const s = new T.Shape(); s.moveTo(...pts[0]); pts.slice(1).forEach(p => p.length === 2 ? s.lineTo(...p) : s.quadraticCurveTo(...p)); return s; }
/** lean the cabin in (tumblehome): bake each tagged mesh into body space and narrow z linearly with height above y0 (linear keeps flat faces flat) */
function taper(body, y0, k) { body.children.slice().forEach(m => { if (!m.isMesh || !m.userData.tp) return; m.updateMatrix(); const g = m.geometry.clone(); g.applyMatrix4(m.matrix); const pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); pa.setZ(i, pa.getZ(i) * (1 - k * Math.max(0, y - y0))); } g.computeVertexNormals(); m.geometry = g; m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.quaternion.identity(); m.scale.set(1, 1, 1); }); }
const TP = (m) => { m.userData.tp = true; return m; };
/** glass quad between two profile points, across width w, on the outside of the cabin */
function slopeGlass(a, b, w, m, off = .012) {   // a -> b must run so the outside is on the right (normal = (dy, -dx))
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), X = V3(dx / len, dy / len, 0), Y = V3(0, 0, 1), N = V3(dy / len, -dx / len, 0);
  const q = new T.Mesh(new T.PlaneGeometry(len, w), m); q.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, N)); q.position.set((a[0] + b[0]) / 2 + N.x * off, (a[1] + b[1]) / 2 + N.y * off, 0); return q;
}
function wheel(r, w, rimCol, spokes, dark = false) {
  const g = new T.Group(), tyre = K.mesh(new T.CylinderGeometry(r, r, w, 48), K.mat(0x141416, { roughness: .9 })); tyre.rotation.x = PI / 2; g.add(tyre);
  const sw = K.mesh(new T.TorusGeometry(r * .82, r * .1, 12, 48), K.mat(0x1c1c1f, { roughness: .8 })); g.add(sw); sw.position.z = w / 2 - .01;
  const rimM = K.mat(rimCol, { metalness: .85, roughness: .25 });
  const rim = K.mesh(new T.CylinderGeometry(r * .68, r * .68, .03, 40), dark ? K.mat(0x2a2a2e, { metalness: .5, roughness: .5 }) : K.mat(0x2a2c30, { metalness: .4, roughness: .5 })); rim.rotation.x = PI / 2; rim.position.z = w / 2 - .005; g.add(rim);
  const lip = K.mesh(new T.TorusGeometry(r * .68, r * .035, 8, 48), rimM); lip.position.z = w / 2 + .01; g.add(lip);
  for (let i = 0; i < spokes; i++) { const s = K.mesh(new T.BoxGeometry(r * .62, r * (spokes > 6 ? .07 : .14), .03), rimM); s.position.set(Math.cos(i / spokes * 2 * PI) * r * .33, Math.sin(i / spokes * 2 * PI) * r * .33, w / 2 + .012); s.rotation.z = i / spokes * 2 * PI; g.add(s); }
  g.add(K.mesh(new T.CylinderGeometry(r * .14, r * .14, .04, 24), rimM).rotateX(PI / 2).translateY(w / 2 + .02));
  return g;
}
function placeWheels(c, L, W, xs, r, w, rimCol, spokes) { const ws = []; for (const x of xs) for (const sz of [-1, 1]) { const wh = wheel(r, w, rimCol, spokes); wh.position.set(x, r, sz * (W / 2 - w / 2 - .02)); if (sz < 0) wh.rotation.y = PI; c.add(wh); ws.push(wh); } return ws; }
function roundelTex() { return canvasTex(256, 256, (g) => { g.fillStyle = '#0d0d0f'; g.beginPath(); g.arc(128, 128, 124, 0, 2 * PI); g.fill(); g.strokeStyle = '#c8ccd2'; g.lineWidth = 8; g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 70, 0, 2 * PI); g.fill(); g.fillStyle = '#2a76c8'; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 70, -PI / 2, 0); g.closePath(); g.fill(); g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 70, PI / 2, PI); g.closePath(); g.fill();
  g.strokeStyle = '#c8ccd2'; g.lineWidth = 5; g.beginPath(); g.arc(128, 128, 70, 0, 2 * PI); g.stroke();
  g.fillStyle = '#ffffff'; g.font = '700 40px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; [['B', -.62], ['M', 0], ['W', .62]].forEach(([c, a]) => { g.save(); g.translate(128 + Math.sin(a) * 97, 128 - Math.cos(a) * 97); g.rotate(a); g.fillText(c, 0, 0); g.restore(); }); }); }
function decal(tex, w, h, opt = {}) { return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial(Object.assign({ map: tex, transparent: true, roughness: .3, metalness: .2 }, opt))); }
function plateTex(txt) { return canvasTex(400, 100, (g) => { g.fillStyle = '#0c0c0e'; g.fillRect(0, 0, 400, 100); g.strokeStyle = '#e8e8e8'; g.lineWidth = 6; g.strokeRect(6, 6, 388, 88); g.fillStyle = '#f2f2f2'; g.font = '700 62px Arial'; g.textAlign = 'center'; g.fillText(txt, 200, 74); }); }
/** in car space (x along length, y up, z across): a front/rear face item facing ±x */
function faceX(o, x, y, z, dir = 1) { o.position.set(x, y, z); o.rotation.y = dir * PI / 2; return o; }
/** Perodua Myvi, 1st generation (2005–2011): short tall rounded hatch, swept-back headlamps reaching onto the wings, small upper grille, big lower intake, tall rear lamps by the hatch, roof spoiler, black B-pillars */
function myvi(col = 0xa8acb2, faded = true) {
  const L = 3.85, W = 1.9, c = new T.Group(), body = new T.Group(); c.add(body);
  const PM = new T.MeshStandardMaterial({ color: col, roughness: faded ? .62 : .3, metalness: faded ? .35 : .55 }), GM = GLASS();
  const shp = flatShape([[.2, .3], [.08, .48], [.0, .75, .03, 1.02], [.1, 1.12], [L - 1.05, 1.05], [L - .45, 1.02, L - .14, .86], [L + .03, .68, L - .02, .48], [L - .1, .3]]);
  shp.lineTo(L - .42, .3); shp.absarc(L - .8, .34, .4, 0, PI, false); shp.lineTo(1.14, .3); shp.absarc(.76, .34, .4, 0, PI, false); shp.lineTo(.2, .3);
  body.add(extr(shp, W, .09, PM));
  const cab = flatShape([[L - 1.08, 1.04], [L - 1.4, 1.38, L - 1.9, 1.68], [L - 2.3, 1.76, .7, 1.74], [.42, 1.73, .3, 1.6], [.1, 1.12]]);
  const cm = TP(extr(cab, W * .9, .24, PM)); body.add(cm);
  const Wc = W * .9;
  // glass: windscreen, rear glass, side windows (front door, rear door, quarter) split by black pillars
  body.add(TP(slopeGlass([L - 1.16, 1.1], [L - 1.84, 1.63], Wc - .46, GM, .06)));
  body.add(TP(slopeGlass([.33, 1.56], [.112, 1.2], Wc - .5, GM)));
  const side = flatShape([[L - 1.2, 1.12], [L - 1.84, 1.6], [.7, 1.66], [.42, 1.65, .34, 1.52], [.2, 1.16]]);
  for (const sz of [-1, 1]) { const m = TP(new T.Mesh(new T.ShapeGeometry(side, 16), GM)); m.position.z = sz * (Wc / 2 + .004); body.add(m);
    for (const px of [1.78, .78]) body.add(TP(box(.11, .56, .012, 0x101012, px, 1.4, sz * (Wc / 2 + .01))));
    const dh = box(.12, .03, .02, 0x2a2a2e, 2.25, 1.0, sz * (W / 2 + .005)); body.add(dh); body.add(box(.12, .03, .02, 0x2a2a2e, 1.25, 1.02, sz * (W / 2 + .005)));
    const mir = K.mesh(new T.SphereGeometry(.09, 20, 14), PM, L - 1.25, 1.18, sz * (W / 2 + .07)); mir.scale.set(.7, .65, 1); body.add(mir);
    // swept headlamp (front corner, wraps onto the wing)
    const hf = K.mesh(new T.SphereGeometry(.3, 32, 20), new T.MeshStandardMaterial({ color: 0xeef2f4, roughness: .05, metalness: .3, emissive: 0xfff4d8, emissiveIntensity: .3 }), L - .2, .84, sz * .68); hf.scale.set(.7, .3, .55); hf.rotation.y = sz * .45; body.add(hf);
    body.add(K.mesh(new T.SphereGeometry(.05, 16, 12), K.mat(0xff9a20, { emissive: 0xff8a10, emissiveIntensity: .4 }), L - .38, .84, sz * .8));
    // tall rear lamp beside the hatch
    const tl = box(.05, .42, .2, 0xc0141c, .045, 1.1, sz * .78, { emissive: 0x6a0408, emissiveIntensity: .5, roughness: .2 }); body.add(tl); body.add(box(.05, .12, .2, 0xe8e8e8, .05, .86, sz * .78, { roughness: .2 }));
  }
  body.add(box(.03, .07, .5, 0x16161a, L - .02, .82, 0)); const logo = K.mesh(new T.CylinderGeometry(.045, .045, .02, 24), K.mat(0xd8dade, { metalness: .9, roughness: .2 }), L - .005, .83, 0); logo.rotation.z = PI / 2; body.add(logo);
  body.add(box(.04, .22, 1.0, 0x141418, L - .04, .52, 0)); body.add(box(.03, .06, .26, 0x2a2a2e, L - .05, .38, .62)); body.add(box(.03, .06, .26, 0x2a2a2e, L - .05, .38, -.62));
  const sp = K.mesh(new T.BoxGeometry(.3, .05, W * .62), PM, .46, 1.74, 0); sp.rotation.z = .12; body.add(sp);
  body.add(faceX(decal(plateTex('WKJ 4291'), .42, .1, { roughness: .4 }), L + .01, .5, 0, 1)); body.add(faceX(decal(plateTex('WKJ 4291'), .42, .1), -.005, .6, 0, -1));
  body.add(box(.05, .18, 1.5, 0x2a2a2e, .02, .4, 0));
  if (faded) { // dents + faded clearcoat patches on the roof and bonnet
    const fm = new T.MeshStandardMaterial({ color: 0xc8ccd0, roughness: .95, transparent: true, opacity: .35, depthWrite: false });
    const f1 = new T.Mesh(new T.CircleGeometry(.3, 24), fm); f1.rotation.x = -PI / 2; f1.position.set(1.5, 1.755, .1); f1.scale.set(1.6, 1, 1); body.add(f1);
    const f2 = new T.Mesh(new T.CircleGeometry(.3, 24), fm); f2.rotation.x = -PI / 2; f2.rotation.z = .1; f2.position.set(L - .7, 1.04, -.3); body.add(f2);
    const dent = new T.Mesh(new T.CircleGeometry(.12, 20), new T.MeshStandardMaterial({ color: 0x6a6e74, roughness: .9, transparent: true, opacity: .5 })); dent.position.set(1.5, .62, W / 2 + .004); body.add(dent);
    const scr = box(.5, .008, .004, 0x5a5e64, 2.3, .78, W / 2 + .004); scr.rotation.z = .05; body.add(scr);
  }
  taper(body, 1.05, .3);
  c.wheels = placeWheels(body, L, W, [.76, L - .8], .33, .24, 0xb8bcc2, 5);
  c.wheels.forEach(w => w.children[2].material = K.mat(0x9a9ea6, { metalness: .7, roughness: .3 }));
  body.position.x = -L / 2; const out = new T.Group(); c.rotation.y = -PI / 2; out.add(c); out.L = L; out.W = W; out.body = body; envAll(out); return out;
}
/** BMW 5 Series (G30): long low sedan, long bonnet, big chrome-framed kidney grille, LED twin-ring headlamps that meet the grille, Hofmeister kink, L-shaped tail lamps, roundel on bonnet + boot */
function bmw5(col = 0x0c0e12, sedanOnly = false) {
  const L = 5.65, W = 2.1, c = new T.Group(), body = new T.Group(); c.add(body);
  const PM = new T.MeshPhysicalMaterial({ color: col === 0x0c0e12 ? 0x2a303c : col, roughness: .3, metalness: .3, clearcoat: 1, clearcoatRoughness: .05 }), GM = GLASS(), CH = K.mat(0xe2e4e8, { metalness: 1, roughness: .12 });
  const shp = flatShape([[.25, .32], [.07, .48], [.0, .76, .05, .98], [.12, 1.06], [1.05, 1.1], [L - 1.62, 1.08], [L - .45, 1.0, L - .1, .92], [L + .02, .82, L - .01, .56], [L - .06, .4, L - .3, .32]]);
  shp.lineTo(L - .52, .32); shp.absarc(L - 1.0, .4, .47, 0, PI, false); shp.lineTo(1.66, .32); shp.absarc(1.2, .4, .47, 0, PI, false); shp.lineTo(.25, .32);
  body.add(extr(shp, W, .1, PM));
  const cab = flatShape([[1.1, 1.08], [2.3, 1.62], [2.75, 1.7, 3.1, 1.64], [L - 1.72, 1.08]]);
  const Wc = W * .86; body.add(TP(extr(cab, Wc, .2, PM)));
  body.add(TP(slopeGlass([L - 1.78, 1.12], [3.12, 1.6], Wc - .42, GM, .05)));
  body.add(TP(slopeGlass([2.26, 1.58], [1.17, 1.1], Wc - .42, GM, .05)));
  // side glass with the Hofmeister kink at the rear lower corner
  const dlo = flatShape([[L - 1.92, 1.15], [3.12, 1.56], [2.75, 1.62, 2.3, 1.56], [1.72, 1.36, 1.58, 1.2], [1.78, 1.15]]);
  const trim = flatShape([[L - 1.98, 1.13], [3.13, 1.59], [2.75, 1.65, 2.28, 1.59], [1.68, 1.38, 1.53, 1.19], [1.76, 1.12]]);
  for (const sz of [-1, 1]) {
    const zz = sz * (Wc / 2 + .004);
    const t = TP(new T.Mesh(new T.ShapeGeometry(trim, 20), new T.MeshStandardMaterial({ color: 0xd8dade, metalness: 1, roughness: .15, side: T.DoubleSide }))); t.position.z = zz; body.add(t);
    const g = TP(new T.Mesh(new T.ShapeGeometry(dlo, 20), new T.MeshStandardMaterial({ color: 0x0c1016, roughness: .06, metalness: .7, side: T.DoubleSide }))); g.position.z = zz + sz * .002; body.add(g);
    body.add(TP(box(.1, .46, .012, 0x0c0d10, 2.85, 1.36, sz * (Wc / 2 + .009))));
    for (const x of [3.6, 2.2]) body.add(box(.16, .03, .02, 0xd8dade, x, 1.0, sz * (W / 2 + .005), { metalness: 1, roughness: .15 }));
    const mir = K.mesh(new T.SphereGeometry(.1, 20, 14), PM, L - 1.68, 1.2, sz * (W / 2 + .08)); mir.scale.set(.75, .6, 1); body.add(mir);
    body.add(box(2.6, .015, .01, 0x1a1c22, 2.6, .72, sz * (W / 2 + .003), { roughness: .4 }));                         // shoulder crease shadow
    // headlamp: dark housing, two LED rings, a light bar into the grille
    const hz = sz * .66, hx = L - .03, hy = .8;
    const hh = box(.06, .13, .44, 0x0c0d12, hx - .03, hy, hz, { roughness: .1, metalness: .6 }); hh.rotation.y = -sz * .12; body.add(hh);
    for (const dz of [-.1, .1]) { const ring = K.mesh(new T.TorusGeometry(.045, .01, 10, 32), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xeaf4ff, emissiveIntensity: 2.2 })); faceX(ring, hx + .03 + (dz * sz > 0 ? 1 : 0) * .0, hy, hz + dz * sz + sz * .02, 1); ring.position.x += (dz * sz) * sz * -.12 * .0 + .02; ring.position.x -= Math.abs(dz + .1) * .35 * 0; body.add(ring); }
    const bar = box(.02, .016, .2, 0xffffff, hx + .015, hy + .055, sz * .5, { emissive: 0xeaf4ff, emissiveIntensity: 2 }); bar.rotation.y = -sz * .2; body.add(bar);
    // kidney grille half
    const kz = sz * .21, kf = new T.Shape(); const kw = .32, kh = .24; kf.moveTo(-kw / 2 + .05, -kh / 2); kf.lineTo(kw / 2 - .03, -kh / 2); kf.quadraticCurveTo(kw / 2, -kh / 2, kw / 2, -kh / 2 + .05); kf.lineTo(kw / 2, kh / 2 - .03); kf.quadraticCurveTo(kw / 2, kh / 2, kw / 2 - .04, kh / 2);
    kf.lineTo(-kw / 2 + .08, kh / 2); kf.quadraticCurveTo(-kw / 2, kh / 2, -kw / 2, kh / 2 - .06); kf.lineTo(-kw / 2, -kh / 2 + .03); kf.quadraticCurveTo(-kw / 2, -kh / 2, -kw / 2 + .05, -kh / 2);
    if (!sedanOnly) {
      const kg = new T.Group(); faceX(kg, L + .015, .76, kz, 1); if (sz < 0) kg.scale.x = -1; body.add(kg);
      kg.add(new T.Mesh(new T.ShapeGeometry(kf, 16), K.mat(0x08090b, { roughness: .4 })));
      const fr = new T.Mesh(new T.ExtrudeGeometry(kf, { depth: .02, bevelEnabled: false, curveSegments: 16 }), CH); fr.scale.set(1.08, 1.08, 1); fr.position.z = -.012; kg.add(fr);
      const inner = new T.Mesh(new T.ShapeGeometry(kf, 16), K.mat(0x050507, { roughness: .5 })); inner.position.z = .012; inner.scale.set(.92, .9, 1); kg.add(inner);
      for (let i = 0; i < 7; i++) kg.add(box(.012, .2, .012, 0xc8ccd2, -.12 + i * .04, 0, .02, { metalness: 1, roughness: .2 }));
    }
    // L-shaped tail lamp
    const tl1 = box(.06, .1, .38, 0xa0080e, .03, .98, sz * .76, { emissive: 0xc00810, emissiveIntensity: 1.1, roughness: .15 }); body.add(tl1);
    const tl2 = box(.06, .2, .09, 0xa0080e, .03, .9, sz * .91, { emissive: 0xc00810, emissiveIntensity: 1.1, roughness: .15 }); body.add(tl2);
    body.add(box(.05, .06, .3, 0x16080a, .04, .9, sz * .72, { roughness: .2 }));
    body.add(box(.04, .05, .18, 0x0c0c0e, L - .04, .45, sz * .74));                                                    // fog/air curtain
  }
  body.add(box(.04, .13, .9, 0x0a0a0c, L - .03, .46, 0)); body.add(box(.02, .012, .9, 0xd8dade, L - .015, .53, 0, { metalness: 1, roughness: .15 }));
  if (!sedanOnly) {
    const rd = decal(roundelTex(), .14, .14, { roughness: .2, metalness: .4 }); rd.position.set(L - .3, .968, 0); rd.rotation.order = 'YXZ'; rd.rotation.set(-1.32, PI / 2, 0); body.add(rd);
    const rr2 = faceX(decal(roundelTex(), .1, .1), -.01, 1.0, 0, -1); body.add(rr2);
  }
  body.add(faceX(decal(plateTex('VJF 88'), .46, .11, { roughness: .4 }), L + .025, .5, 0, 1)); body.add(faceX(decal(plateTex('VJF 88'), .46, .11), -.012, .75, 0, -1));
  body.add(box(.03, .035, .9, 0xd8dade, -.01, .9, 0, { metalness: 1, roughness: .15 }));
  for (const sz of [-1, 1]) body.add(cyl(.045, .045, .04, 0xc8ccd2, .02, .38, sz * .55, 20, { metalness: 1 })).children.slice(-1)[0].rotation.z = PI / 2;   // exhaust
  taper(body, 1.08, .42);
  c.wheels = placeWheels(body, L, W, [1.2, L - 1.0], .4, .27, 0xc8ccd2, 10);
  body.position.x = -L / 2; const out = new T.Group(); c.rotation.y = -PI / 2; out.add(c); out.L = L; out.W = W; out.body = body; envAll(out, 1.2); return out;
}

// ---------- props ----------
/** BMW key fob: black gloss rounded body, chrome side band, roundel at the top, three buttons (lock, unlock, boot), small ring. s scales it up for the blocky hands */
function bmwKey(s = 1.9) {
  const g = new T.Group(), w = .04 * s, h = .072 * s, d = .014 * s, r = .016 * s;
  const sh = new T.Shape(); sh.moveTo(-w / 2 + r, -h / 2); sh.lineTo(w / 2 - r, -h / 2); sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); sh.lineTo(w / 2, h / 2 - r * 1.4); sh.quadraticCurveTo(w / 2, h / 2, w / 2 - r * 1.4, h / 2);
  sh.lineTo(-w / 2 + r * 1.4, h / 2); sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r * 1.4); sh.lineTo(-w / 2, -h / 2 + r); sh.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const bodyG = new T.ExtrudeGeometry(sh, { depth: d * .6, bevelEnabled: true, bevelThickness: d * .2, bevelSize: d * .18, bevelSegments: 6, curveSegments: 20 }); bodyG.translate(0, 0, -d * .3);
  g.add(new T.Mesh(bodyG, new T.MeshPhysicalMaterial({ color: 0x08080a, roughness: .12, metalness: .3, clearcoat: 1, clearcoatRoughness: .05 })));
  const bandG = new T.ExtrudeGeometry(sh, { depth: d * .3, bevelEnabled: false, curveSegments: 20 }); bandG.translate(0, 0, -d * .15); const band = new T.Mesh(bandG, K.mat(0xdfe2e6, { metalness: 1, roughness: .12 })); band.scale.set(1.045, 1.03, 1); g.add(band);
  const rd = decal(roundelTex(), w * .5, w * .5, { roughness: .2, metalness: .3 }); rd.position.set(0, h * .3, d * .52); g.add(rd);
  const icons = ['lock', 'unlock', 'boot'];
  icons.forEach((ic, i) => { const b = K.mesh(new T.CylinderGeometry(w * .16, w * .16, d * .14, 24), K.mat(0x1a1a1e, { roughness: .35 }), 0, h * (.02 - i * .17), d * .5); b.rotation.x = PI / 2; b.scale.set(1.5, 1, 1); g.add(b);
    const t = decal(canvasTex(64, 64, (c) => { c.strokeStyle = '#c8ccd2'; c.fillStyle = '#c8ccd2'; c.lineWidth = 5; if (ic === 'boot') { c.beginPath(); c.moveTo(14, 40); c.lineTo(22, 24); c.lineTo(48, 24); c.lineTo(52, 40); c.closePath(); c.stroke(); } else { c.strokeRect(22, 30, 20, 18); c.beginPath(); c.arc(32, 30, 8, PI, ic === 'lock' ? 0 : -.6 * PI); c.stroke(); } }), w * .22, w * .22, { roughness: .4 }); t.position.set(0, h * (.02 - i * .17), d * .58); g.add(t); });
  const ring = K.mesh(new T.TorusGeometry(.012 * s, .0022 * s, 8, 24), K.mat(0xd8dade, { metalness: 1, roughness: .15 }), 0, h / 2 + .01 * s, 0); ring.rotation.y = PI / 2; g.add(ring);
  envAll(g, .8); return g;
}
/** a straight glass of plain water; level 0..1 */
function waterGlass() {
  const g = new T.Group();
  g.add(K.mesh(new T.CylinderGeometry(.05, .042, .15, 32, 1, true), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, metalness: 0, transmission: .9, transparent: true, opacity: .35, side: T.DoubleSide }), 0, .075, 0));
  g.add(K.mesh(new T.CylinderGeometry(.042, .042, .01, 32), new T.MeshStandardMaterial({ color: 0xdfe8f0, transparent: true, opacity: .4 }), 0, .005, 0));
  const wm = new T.MeshStandardMaterial({ color: 0xb8d8f0, transparent: true, opacity: .55, roughness: .05 }), w = K.mesh(new T.CylinderGeometry(.047, .043, .12, 32), wm, 0, .065, 0); g.add(w); g.water = w; return g;
}

// ---------- sets ----------
function carpetTex() { return canvasTex(512, 512, (g) => { g.fillStyle = '#5a1820'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(214,170,90,.45)'; g.lineWidth = 5;
  for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 128) { g.beginPath(); g.moveTo(x + 64, y + 14); g.lineTo(x + 114, y + 64); g.lineTo(x + 64, y + 114); g.lineTo(x + 14, y + 64); g.closePath(); g.stroke(); g.beginPath(); g.arc(x + 64, y + 64, 14, 0, 2 * PI); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 4000; i++) g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); }, [8, 8]); }
function bannerTex() { return canvasTex(1600, 560, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#0e1a3a'); gr.addColorStop(1, '#1d0e2e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#d8b060'; g.lineWidth = 10; g.strokeRect(24, 24, w - 48, h - 48); g.fillStyle = '#d8b060'; g.textAlign = 'center';
  g.font = '700 64px "Liberation Serif", serif'; g.fillText('M A J L I S   R E U N I O N', w / 2, 150); g.font = '900 170px Inter, Arial'; g.fillStyle = '#ffffff'; g.fillText('10 TAHUN', w / 2, 330);
  g.font = '700 70px Inter, Arial'; g.fillStyle = '#d8b060'; g.fillText('5 SAINS 1  ·  KELAS 2016', w / 2, 440); g.font = '500 40px Inter, Arial'; g.fillStyle = '#c8c0d8'; g.fillText('SMK SERI PERMATA', w / 2, 505); }); }
/** hotel ballroom: dark red carpet, round tables in white cloth, chandeliers, stage + banner at z -7. The open floor in the middle (x ±2, z -3..4) is where people stand. */
function dewan() {
  const scene = new T.Scene(); scene.background = new T.Color(0x120c0e); scene.fog = new T.Fog(0x120c0e, 14, 34);
  scene.add(new T.HemisphereLight(0xffe0c0, 0x2a1418, .85)); scene.add(new T.AmbientLight(0xffe8d0, .18));
  const d = new T.DirectionalLight(0xfff0dc, 1.5); d.position.set(3, 9, 6); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.radius = 5; d.shadow.bias = -.0005; d.shadow.normalBias = .03; Object.assign(d.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: .5, far: 40 }); scene.add(d, d.target);
  const fl = K.mesh(new T.PlaneGeometry(26, 26), new T.MeshStandardMaterial({ map: carpetTex(), roughness: .95 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  const WC = 0x3a2a26; scene.add(box(26, 7, .3, WC, 0, 3.5, -8.2)); scene.add(box(.3, 7, 26, WC, -9, 3.5, 0)); scene.add(box(.3, 7, 26, WC, 9, 3.5, 0)); scene.add(box(26, 7, .3, WC, 0, 3.5, 9));
  scene.add(box(26, .3, 26, 0x1e1416, 0, 6.6, 0));
  for (const sx of [-1, 1]) for (let z = -6; z <= 6; z += 3) { scene.add(box(.06, 4.6, .7, 0x5a4234, sx * 8.82, 2.6, z)); const sc = glowSprite(1.1, '255,200,140', .55); sc.position.set(sx * 8.7, 2.6, z + 1.5); scene.add(sc); scene.add(box(.08, .3, .18, 0xd8b060, sx * 8.82, 2.6, z + 1.5, { emissive: 0xffc880, emissiveIntensity: 1.2 })); }
  // stage + banner
  scene.add(box(8, .45, 2.6, 0x2a1a1c, 0, .225, -6.8)); scene.add(box(8.1, .04, 2.64, 0xd8b060, 0, .45, -6.8, { metalness: .7, roughness: .3 }));
  const ban = new T.Mesh(new T.PlaneGeometry(6.4, 2.24), new T.MeshBasicMaterial({ map: bannerTex(), toneMapped: false })); ban.position.set(0, 2.75, -8.0); scene.add(ban);
  scene.add(box(6.6, 2.44, .06, 0xd8b060, 0, 2.75, -8.06, { metalness: .7, roughness: .3 }));
  for (const sx of [-1, 1]) { const dr = box(.9, 4.6, .12, 0x6a1420, sx * 3.9, 2.6, -7.95, { roughness: .8 }); scene.add(dr); }
  const mic = new T.Group(); mic.position.set(1.4, .45, -6.3); scene.add(mic); mic.add(cyl(.015, .015, 1.25, 0x18181c, 0, .62, 0, 12)); mic.add(cyl(.18, .18, .03, 0x18181c, 0, .015, 0, 24));
  // tables
  const tables = [];
  const tpos = [[-5.2, -3.6], [-5.6, .2], [-5.0, 4.0], [5.2, -3.6], [5.6, .2], [5.0, 4.0], [-2.8, 6.6], [2.8, 6.6], [-3.2, -6.0], [3.2, -6.0]];
  for (const [x, z] of tpos) {
    const t = new T.Group(); t.position.set(x, 0, z); scene.add(t); tables.push(t);
    t.add(K.mesh(new T.CylinderGeometry(1.02, 1.08, .82, 48, 1, true), new T.MeshStandardMaterial({ color: 0xf4efe6, roughness: .8, side: T.DoubleSide }), 0, .41, 0));
    t.add(K.mesh(new T.CylinderGeometry(1.02, 1.02, .03, 48), K.mat(0xf8f4ec, { roughness: .8 }), 0, .835, 0));
    t.add(K.mesh(new T.CylinderGeometry(.06, .09, .34, 16), K.mat(0xd8b060, { metalness: .8, roughness: .25 }), 0, 1.02, 0));
    for (let i = 0; i < 7; i++) { const f = K.mesh(new T.SphereGeometry(.06, 12, 8), K.mat([0xe84a5a, 0xf2f2f2, 0xf0b0c0][i % 3]), Math.cos(i) * .08, 1.22 + (i % 3) * .03, Math.sin(i) * .08); t.add(f); }
    const cg = glowSprite(.5, '255,200,140', .5); cg.position.set(.25, .95, .1); t.add(cg);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + .2; const gl = K.mesh(new T.CylinderGeometry(.035, .03, .12, 16), new T.MeshStandardMaterial({ color: 0xe8f0f8, transparent: true, opacity: .45, roughness: .05 }), Math.cos(a) * .72, .91, Math.sin(a) * .72); t.add(gl);
      const pl = K.mesh(new T.CylinderGeometry(.14, .12, .02, 24), K.mat(0xffffff, { roughness: .4 }), Math.cos(a + .2) * .7, .86, Math.sin(a + .2) * .7); t.add(pl); }
  }
  // chandeliers
  for (const [x, z] of [[0, -3], [0, 3], [-5.4, 0], [5.4, 0]]) {
    const ch = new T.Group(); ch.position.set(x, 5.6, z); scene.add(ch);
    ch.add(cyl(.01, .01, 1.0, 0xd8b060, 0, .5, 0, 6));
    for (let k = 0; k < 3; k++) { const ring = K.mesh(new T.TorusGeometry(.55 - k * .15, .02, 8, 40), K.mat(0xd8b060, { metalness: .8, roughness: .2 }), 0, -k * .22, 0); ring.rotation.x = PI / 2; ch.add(ring);
      for (let i = 0; i < 12 - k * 3; i++) { const a = i / (12 - k * 3) * 2 * PI; const cr = K.mesh(new T.OctahedronGeometry(.05, 0), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe0b0, emissiveIntensity: 1.2, roughness: 0, metalness: .2 }), Math.cos(a) * (.55 - k * .15), -k * .22 - .08, Math.sin(a) * (.55 - k * .15)); cr.scale.y = 1.8; ch.add(cr); } }
    const gs = glowSprite(2.6, '255,220,170', .55); gs.position.y = -.25; ch.add(gs);
    const pl = new T.PointLight(0xffd8a8, 12, 11, 1.4); pl.position.set(x, 5.0, z); scene.add(pl);
  }
  // entrance doors at z +8.8 (x 0)
  for (const sx of [-1, 1]) scene.add(box(1.1, 2.9, .1, 0x5a3a28, sx * .58, 1.45, 8.82));
  scene.add(box(2.6, .2, .2, 0xd8b060, 0, 3.0, 8.8, { metalness: .7, roughness: .3 }));
  scene.tables = tables; return scene;
}
/** seat guests round a table (t: table group), facing the centre; they can turn their heads */
function seatGuests(scene, t, n, seed, skip = []) { const list = []; for (let i = 0; i < n; i++) { if (skip.includes(i)) continue; const a = i / n * 2 * PI + .3, g = guest(seed + i); scene.add(g);
  const x = t.position.x + Math.cos(a) * 1.6, z = t.position.z + Math.sin(a) * 1.6; g.position.set(x, 0, z); g.rotation.y = Math.atan2(t.position.x - x, t.position.z - z); g.baseY = -.22;
  const ch = new T.Group(); ch.position.set(x, 0, z); ch.rotation.y = g.rotation.y; scene.add(ch); ch.add(box(.56, .5, .52, 0xf4efe6, 0, .25, -.02)); ch.add(box(.56, .86, .08, 0xf4efe6, 0, .9, -.3)); ch.add(box(.57, .12, .09, 0xd8b060, 0, .86, -.3));
  list.push(g); } return list; }
function seatPose(g, T0, k = 1) { P.reset(g); K.sit(g); g.position.y = g.baseY; }
/** night hotel exterior: facade + lit lobby at z -7, porte-cochère over the drive (z -4..-1), parking bays to the east (x 5..16) */
function hotelLuar() {
  const scene = K.outdoor({ mood: 'night', grass: 0x14200f, fog: 0x0c1224, fogNear: 14, fogFar: 60 }); nightSky(scene);
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = .55; });
  scene.add(box(60, .04, 22, 0x2a2a30, 0, .02, 0, { roughness: .85 }));
  for (let x = 5; x <= 17; x += 2.6) scene.add(box(.08, .006, 4.6, 0xe8e8e0, x, .045, 4.2));
  scene.add(box(60, .12, 1.4, 0x8a867e, 0, .06, -5.9));
  // facade
  const F = new T.Group(); F.position.set(0, 0, -7.2); scene.add(F);
  F.add(box(30, 14, 1, 0xd8d0c0, 0, 7, -.5));
  const winT = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#2a2c34'; g.fillRect(0, 0, w, h); const r = rng(5); for (let y = 0; y < 8; y++) for (let x = 0; x < 20; x++) { const on = r() < .55; g.fillStyle = on ? `rgba(255,${200 + r() * 40},${130 + r() * 60},1)` : '#1a1c24'; g.fillRect(x * 51 + 8, y * 64 + 10, 36, 44); } });
  F.add(K.mesh(new T.PlaneGeometry(29, 9), new T.MeshBasicMaterial({ map: winT, toneMapped: false }), 0, 9.6, .02));
  F.add(box(12, 3.4, .2, 0xfff0d8, 0, 1.7, .05, { emissive: 0xffe0b8, emissiveIntensity: .9 }));
  for (let i = -5; i <= 5; i++) F.add(box(.06, 3.4, .1, 0x2a2622, i * 1.1, 1.7, .18));
  const sg = K.sign('HOTEL SERI MUTIARA', 7, .9, { bg: '#16120e', color: '#e8c070', font: '700 92px "Liberation Serif", serif' }); sg.position.set(0, 4.3, .2); F.add(sg); sg.material.emissive && (sg.material.emissive.set(0x403020));
  // porte-cochère canopy over the drive
  scene.add(box(10, .35, 4.2, 0xe8e2d4, 0, 4.0, -3.6)); for (const x of [-4.6, 4.6]) for (const z of [-1.8]) scene.add(cyl(.22, .22, 4, 0xe8e2d4, x, 2, z, 24));
  for (let i = 0; i < 6; i++) { const l = glowSprite(.9, '255,220,170', .8); l.position.set(-3.75 + i * 1.5, 3.78, -3.2); scene.add(l); }
  const pl = new T.PointLight(0xffe0b8, 30, 14, 1.3); pl.position.set(0, 3.4, -3.2); scene.add(pl);
  const pl2 = new T.PointLight(0xffe0b8, 12, 10, 1.5); pl2.position.set(0, 2, -6); scene.add(pl2);
  // reunion standee by the door
  const st = new T.Group(); st.position.set(-2.6, 0, -5.6); st.rotation.y = .35; scene.add(st);
  st.add(cyl(.03, .03, 1.6, 0x2a2a2a, 0, .8, -.06, 10)); const bt = new T.Mesh(new T.PlaneGeometry(1.2, .42), new T.MeshBasicMaterial({ map: bannerTex(), toneMapped: false })); bt.position.set(0, 1.55, 0); bt.scale.set(1, 1, 1); st.add(bt); st.add(box(1.24, .46, .02, 0xd8b060, 0, 1.55, -.012));
  // parking lights + palms + other cars
  const lamps = []; for (const [x, z] of [[8, 1.5], [14, 1.5], [8, 7.5], [14, 7.5]]) { scene.add(cyl(.07, .09, 5.5, 0x3a3a40, x, 2.75, z, 10)); scene.add(box(1.0, .12, .3, 0x3a3a40, x, 5.5, z)); const g = glowSprite(1.6, '255,230,190', .7); g.position.set(x, 5.4, z); scene.add(g); const p = new T.PointLight(0xffe8c8, 22, 12, 1.4); p.position.set(x, 5.2, z); scene.add(p); lamps.push(p); }
  for (const [x, z] of [[-7, -5], [7, -5], [-12, -5], [12, -5]]) { scene.add(cyl(.18, .26, 5, 0x6a5a40, x, 2.5, z, 10)); for (let i = 0; i < 7; i++) { const f = K.mesh(new T.BoxGeometry(1.8, .05, .35), K.mat(0x2a5a2a), x + Math.cos(i) * .8, 5 - .2 * Math.abs(Math.sin(i)), z + Math.sin(i) * .8); f.rotation.y = -i; f.rotation.z = -.4; scene.add(f); } }
  return scene;
}
/** bright corporate boardroom on a high floor: glass wall + skyline at z -5, long table along z, the big chair at its head (z -3.1) facing the window */
function boardroom() {
  const scene = new T.Scene(); scene.background = new T.Color(0xcfe0f0);
  scene.add(new T.HemisphereLight(0xf2f6ff, 0x8a8478, 1.15));
  const d = new T.DirectionalLight(0xfff6e8, 2.2); d.position.set(-3, 7, -8); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.radius = 4; d.shadow.bias = -.0005; d.shadow.normalBias = .03; Object.assign(d.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: .5, far: 30 }); scene.add(d, d.target);
  const fl = K.mesh(new T.PlaneGeometry(20, 20), K.mat(0x5a5f66, { roughness: .95 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  const sky = canvasTex(2048, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9cc4ea'); gr.addColorStop(.7, '#e8eef2'); gr.addColorStop(1, '#d8d8d0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng(11); for (let i = 0; i < 46; i++) { const x = r() * w, bw = 40 + r() * 110, bh = 140 + r() * (i % 7 === 0 ? 620 : 380), y = h - bh; g.fillStyle = `rgb(${120 + r() * 60},${140 + r() * 50},${160 + r() * 40})`; g.fillRect(x, y, bw, bh);
      g.fillStyle = 'rgba(255,255,255,.25)'; for (let yy = y + 10; yy < h - 10; yy += 18) g.fillRect(x + 6, yy, bw - 12, 6); } });
  const sk = new T.Mesh(new T.PlaneGeometry(30, 15), new T.MeshBasicMaterial({ map: sky, toneMapped: false, fog: false })); sk.position.set(0, 3.5, -14); scene.add(sk);
  for (let i = -4; i <= 4; i++) scene.add(box(.08, 4, .1, 0x2a2e34, i * 1.6, 2, -5));                                 // mullions
  scene.add(box(14, .2, .2, 0x2a2e34, 0, 4.0, -5)); scene.add(box(14, .1, .2, 0x2a2e34, 0, .05, -5));
  scene.add(box(14, .3, 14, 0xe8eaec, 0, 4.15, 0));
  scene.add(box(.2, 4, 12, 0xe2e0da, -6, 2, 1)); scene.add(box(.2, 4, 12, 0xe2e0da, 6, 2, 1));
  const logo = K.sign('TERAJU HOLDINGS', 3.2, .5, { bg: '#e2e0da', color: '#1c2a44', font: '800 88px Inter, Arial' }); logo.position.set(-5.88, 2.6, -.5); logo.rotation.y = PI / 2; scene.add(logo);
  const lg2 = K.mesh(new T.TorusGeometry(.22, .05, 12, 40), K.mat(0xc8a040, { metalness: .8, roughness: .3 }), -5.88, 3.3, -.5); lg2.rotation.y = PI / 2; scene.add(lg2); const lgp = K.mesh(new T.CylinderGeometry(.3, .3, .02, 48), K.mat(0x1c2a44, { roughness: .5 }), -5.89, 3.3, -.5); lgp.rotation.z = PI / 2; scene.add(lgp); lg2.position.x = -5.86;
  // glass door + glass wall at z 4.2
  scene.add(box(14, 4, .06, 0xd8e8f0, 0, 2, 4.2, { transparent: true, opacity: .25, roughness: .05 })); scene.add(box(.06, 2.4, .1, 0x2a2e34, 1.2, 1.2, 4.2));
  // table
  const tm = new T.MeshPhysicalMaterial({ color: 0x3a2418, roughness: .2, clearcoat: 1, clearcoatRoughness: .1 });
  scene.add(K.mesh(new T.BoxGeometry(1.7, .07, 5.6), tm, 0, .86, .2)); scene.add(box(.9, .82, 4.6, 0x24160e, 0, .41, .2));
  const chairs = []; for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { const c = officeChair(false); c.position.set(sx * 1.25, 0, -1.3 + i * 1.15); c.rotation.y = -sx * PI / 2; scene.add(c); chairs.push(c); }
  const boss = officeChair(true); boss.position.set(0, 0, -3.15); boss.rotation.y = PI; scene.add(boss);
  for (let i = 0; i < 3; i++) { const p = cyl(.18, .14, .3, 0xe8e4dc, -5.4, .15, 3 - i * 3.5, 20); scene.add(p); const pl = K.mesh(new T.SphereGeometry(.4, 16, 12), K.mat(0x3a7a3a), -5.4, .62, 3 - i * 3.5); pl.scale.y = 1.3; scene.add(pl); }
  scene.boss = boss; return scene;
}
/** leather office chair. big = the tall executive one. Seat top at y .56, the back on local -z. */
function officeChair(big) {
  const g = new T.Group(), LM = new T.MeshStandardMaterial({ color: big ? 0x16120f : 0x2a2a2e, roughness: .45 }), MM = K.mat(0x9aa0a8, { metalness: .9, roughness: .25 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI, l = K.mesh(new T.BoxGeometry(.04, .04, .36), MM, Math.sin(a) * .18, .07, Math.cos(a) * .18); l.rotation.y = a; g.add(l); g.add(K.mesh(new T.SphereGeometry(.035, 12, 8), K.mat(0x111111), Math.sin(a) * .36, .035, Math.cos(a) * .36)); }
  g.add(K.mesh(new T.CylinderGeometry(.03, .03, .4, 16), MM, 0, .28, 0));
  const top = new T.Group(); g.add(top); g.top = top;
  const W = big ? 1.1 : .78;
  top.add(K.mesh(new T.BoxGeometry(W - .1, .12, .66), LM, 0, .5, .02));
  const bh = big ? 1.4 : .7, back = K.mesh(new T.BoxGeometry(W, bh, .16), LM, 0, .56 + bh / 2 + .02, -.34); top.add(back);
  if (big) { for (let i = 0; i < 4; i++) top.add(K.mesh(new T.BoxGeometry(W - .06, .02, .02), K.mat(0x0c0a08), 0, .75 + i * .32, -.255)); top.add(K.mesh(new T.BoxGeometry(W * .7, .3, .18), LM, 0, 1.95, -.34)); }
  for (const sx of [-1, 1]) { top.add(K.mesh(new T.BoxGeometry(.09, .05, .46), LM, sx * (W / 2 - .02), .82, .02)); top.add(K.mesh(new T.BoxGeometry(.04, .26, .04), MM, sx * (W / 2 - .02), .68, .02)); }
  return g;
}
