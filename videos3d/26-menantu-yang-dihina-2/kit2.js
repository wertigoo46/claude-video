// ================= Menantu Yang Dihina — Episod 2 kit: a lived-in hall, Din's living room at night, Arif's =================
// From the references (see REFERENCES.md): chiffon wall and ceiling drapes with fairy lights, a red aisle runner with flower stands,
// bunga manggar at the entrance, covered chairs with sashes and bows, satin table toppers, bunga telur and door gifts at every place,
// speakers on tripods, drinks dispensers on the buffet, a flower-wall photo booth, guests filming on their phones.
// The living room: porcelain floor tiles, an L sofa with batik cushions, a TV cabinet with a khat frame, a wedding photo, a wall
// clock, a split aircond, a sliding glass door with a grille, the car under the porch light outside.

/** a covered banquet chair: spandex cover to the floor, a gold organza sash with a bow at the back */
function chair(scene, x, z, ry) { const ch = new T.Group(); ch.position.set(x, 0, z); ch.rotation.y = ry; scene.add(ch);
  const cv = K.mat(0xf6f1e8, { roughness: .82 }), sash = K.mat(0xd8b46a, { roughness: .45, metalness: .25 });
  { const sk = K.mesh(new T.CylinderGeometry(.27, .3, .47, 4, 1, false, PI / 4), cv, 0, .235, -.02); sk.scale.set(1, 1, .92); ch.add(sk); }
  ch.add(box(.5, .06, .48, 0xf9f5ee, 0, .45, -.02, { roughness: .8 }));
  const bk = K.mesh(new T.BoxGeometry(.48, .84, .08), cv, 0, .9, -.27); ch.add(bk);
  ch.add(box(.5, .09, .09, 0xd8b46a, 0, .78, -.27, { roughness: .45, metalness: .25 }));
  const bow = new T.Group(); bow.position.set(0, .78, -.33); ch.add(bow); for (const s of [-1, 1]) { const l = K.mesh(new T.SphereGeometry(.07, 12, 8), sash, s * .07, 0, 0); l.scale.set(1.2, .7, .35); bow.add(l);
    const tl = K.mesh(new T.BoxGeometry(.05, .3, .01), sash, s * .04, -.17, 0); tl.rotation.z = s * .15; bow.add(tl); } bow.add(K.mesh(new T.SphereGeometry(.03, 10, 8), sash));
  return ch; }

/** pleated chiffon: vertical folds with soft highlights */
function chiffonTex(base = '#f4ecdf', fold = '#d9cbb4') { return canvasTex(512, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0);
  for (let i = 0; i <= 16; i++) { gr.addColorStop(i / 16, i % 2 ? fold : base); } g.fillStyle = gr; g.fillRect(0, 0, w, h); }, [6, 1]); }
const _fairyGeo = new T.SphereGeometry(.018, 6, 4);
/** instanced fairy lights along a list of points */
function fairyLights(scene, pts, col = 0xffd890) { const m = new T.InstancedMesh(_fairyGeo, new T.MeshBasicMaterial({ color: col, toneMapped: false }), pts.length); const o = new T.Object3D();
  pts.forEach((p, i) => { o.position.copy(p); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); scene.add(m); return m; }
/** a hanging swag of fabric between a and b (catenary sag s), w wide; fairy lights along its centre */
function swag(scene, a, b, s, w, mat, lights) { const n = 24, pos = [], uv = [], idx = [], fl = [];
  const dir = b.clone().sub(a), side = V3(-dir.z, 0, dir.x).normalize().multiplyScalar(w / 2);
  for (let i = 0; i <= n; i++) { const u = i / n, p = a.clone().lerp(b, u); p.y -= s * 4 * u * (1 - u); for (const k of [-1, 1]) { const q = p.clone().addScaledVector(side, k).add(V3(0, -Math.abs(k) * .0, 0)); pos.push(q.x, q.y - .05 * Math.sin(PI * u) * (k + 1), q.z); uv.push(u * 4, k > 0 ? 1 : 0); }
    if (i % 2 === 0) fl.push(p.clone().add(V3(0, -.04, 0))); if (i < n) { const j = i * 2; idx.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); } }
  const gm = new T.BufferGeometry(); gm.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); gm.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); gm.setIndex(idx); gm.computeVertexNormals();
  const mesh = new T.Mesh(gm, mat); scene.add(mesh); if (lights) lights.push(...fl); return mesh; }
/** a tall gold flower stand with a ball of flowers and a little uplight glow */
function flowerStand(scene, x, z, seed) { const g = new T.Group(); g.position.set(x, 0, z); scene.add(g); const G = K.mat(0xdcb862, { metalness: .8, roughness: .28 });
  g.add(K.mesh(new T.CylinderGeometry(.16, .2, .04, 24), G, 0, .02, 0)); g.add(K.mesh(new T.CylinderGeometry(.018, .022, 1.25, 10), G, 0, .66, 0)); g.add(K.mesh(new T.CylinderGeometry(.14, .05, .1, 24), G, 0, 1.3, 0));
  flowers(g, 0, 1.46, 0, 18, .7, seed); const r = rng(seed); for (let i = 0; i < 5; i++) { const l = K.mesh(new T.SphereGeometry(.05, 8, 6), K.mat(0x4a6a3a, { roughness: .8 }), (r() - .5) * .3, 1.28 - r() * .25, (r() - .5) * .3); l.scale.set(.6, 1.6, .4); l.rotation.z = (r() - .5) * 1.4; g.add(l); }
  const up = glowSprite(.9, '255,190,150', .35); up.position.set(0, .15, 0); g.add(up); return g; }
/** bunga manggar: a pole with a fan of glossy tinsel-paper strands, gold, red and green */
function bungaManggar(scene, x, z, seed) { const g = new T.Group(); g.position.set(x, 0, z); scene.add(g); const r = rng(seed);
  g.add(cyl(.025, .03, 2.1, 0x8a6a3a, 0, 1.05, 0, 8)); g.add(cyl(.1, .12, .12, 0x2a1a12, 0, .06, 0, 16));
  const cols = [0xe8c050, 0xd8303a, 0x3a9a4a, 0xf2e2b0, 0xe8c050];
  for (let i = 0; i < 70; i++) { const a = r() * 2 * PI, t = .25 + r() * .75, len = .55 + r() * .35, m = new T.MeshStandardMaterial({ color: cols[i % cols.length], metalness: .55, roughness: .22, emissive: cols[i % cols.length], emissiveIntensity: .25 });
    const s = K.mesh(new T.BoxGeometry(.012, len, .004), m); const tip = V3(Math.cos(a) * .35 * t, 2.05 + .25 * t, Math.sin(a) * .35 * t);
    s.position.copy(V3(0, 2.0, 0).lerp(tip, .5)); s.lookAt(tip); s.rotateX(PI / 2); s.position.y -= len * .18 * t; s.rotation.z += (r() - .5) * .3; g.add(s); }
  return g; }
function easelSign(scene, x, z, ry) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const W = K.mat(0xc8a060, { metalness: .5, roughness: .4 });
  for (const s of [-1, 1]) { const l = K.mesh(new T.CylinderGeometry(.015, .015, 1.7, 8), W, s * .28, .85, .05); l.rotation.z = s * .1; g.add(l); } const bl = K.mesh(new T.CylinderGeometry(.015, .015, 1.6, 8), W, 0, .8, -.3); bl.rotation.x = .35; g.add(bl);
  const t = canvasTex(600, 840, (c, w, h) => { c.fillStyle = '#f8f2e6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c8a050'; c.lineWidth = 10; c.strokeRect(30, 30, w - 60, h - 60);
    c.fillStyle = '#9a7034'; c.textAlign = 'center'; c.font = 'italic 44px "Liberation Serif", serif'; c.fillText('Selamat Datang ke', w / 2, 200); c.font = '700 54px "Liberation Serif", serif'; c.fillText('Walimatul Urus', w / 2, 290);
    c.font = 'italic 700 78px "Liberation Serif", serif'; c.fillStyle = '#7a5020'; c.fillText('Iffah', w / 2, 430); c.font = '40px "Liberation Serif", serif'; c.fillText('&', w / 2, 500); c.font = 'italic 700 78px "Liberation Serif", serif'; c.fillText('Aiman', w / 2, 590);
    c.font = '30px "Liberation Serif", serif'; c.fillStyle = '#9a7034'; c.fillText('20 . 12 . 2026', w / 2, 690); c.globalAlpha = .35; c.fillStyle = '#e8a0b0'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(60 + (i % 7) * 80, i < 7 ? 70 : h - 70, 18, 0, 7); c.fill(); } });
  const bd = new T.Mesh(new T.BoxGeometry(.6, .84, .02), [K.mat(0xc8a060), K.mat(0xc8a060), K.mat(0xc8a060), K.mat(0xc8a060), new T.MeshStandardMaterial({ map: t, roughness: .7 }), K.mat(0xc8a060)]); bd.position.set(0, 1.3, .08); bd.rotation.x = -.1; g.add(bd);
  flowers(g, -.22, 1.68, .12, 8, .45, 77); return g; }
function speakerStand(scene, x, z, ry) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const B = K.mat(0x18181a, { roughness: .55, metalness: .3 });
  for (let i = 0; i < 3; i++) { const a = i / 3 * 2 * PI, l = K.mesh(new T.CylinderGeometry(.012, .012, .8, 6), B); l.position.set(Math.cos(a) * .2, .32, Math.sin(a) * .2); l.lookAt(V3(0, .7, 0).add(g.position).sub(g.position)); l.rotation.x += PI / 2 * 0; g.add(l); l.rotation.set(Math.sin(a) * .45, 0, -Math.cos(a) * .45); }
  g.add(K.mesh(new T.CylinderGeometry(.02, .02, 1.2, 8), B, 0, 1.0, 0)); const sp = K.mesh(new T.BoxGeometry(.36, .56, .32), B, 0, 1.85, 0); g.add(sp);
  g.add(K.mesh(new T.PlaneGeometry(.3, .48), new T.MeshStandardMaterial({ map: canvasTex(64, 96, (c, w, h) => { c.fillStyle = '#202024'; c.fillRect(0, 0, w, h); c.fillStyle = '#2c2c30'; for (let y = 2; y < h; y += 4) for (let x = 2; x < w; x += 4) c.fillRect(x, y, 2, 2); }), roughness: .9 }), 0, 1.85, .161));
  g.add(K.mesh(new T.PlaneGeometry(.05, .02), new T.MeshBasicMaterial({ color: 0x40ff60 }), .12, 1.6, .162)); return g; }
function micStand(scene, x, z) { const g = new T.Group(); g.position.set(x, 0, z); scene.add(g); const B = K.mat(0x1a1a1c, { roughness: .4, metalness: .5 });
  g.add(K.mesh(new T.CylinderGeometry(.13, .14, .02, 20), B, 0, .01, 0)); g.add(K.mesh(new T.CylinderGeometry(.01, .01, 1.42, 8), B, 0, .72, 0)); const mc = K.mesh(new T.CylinderGeometry(.016, .012, .17, 12), B, 0, 1.46, .05); mc.rotation.x = .8; g.add(mc);
  g.add(K.mesh(new T.SphereGeometry(.024, 12, 8), K.mat(0x3a3a3e, { metalness: .6, roughness: .5 }), 0, 1.51, .11)); return g; }
/** glass drinks dispenser with a tap: sirap bandung (pink) or oren */
function dispenser(scene, x, y, z, col) { const g = new T.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(K.mesh(new T.CylinderGeometry(.13, .13, .04, 24), K.mat(0xd8dce2, { metalness: .85, roughness: .25 }), 0, .02, 0));
  g.add(K.mesh(new T.CylinderGeometry(.12, .12, .4, 28), new T.MeshStandardMaterial({ color: 0xeef6ff, transparent: true, opacity: .28, roughness: .05 }), 0, .26, 0));
  g.add(K.mesh(new T.CylinderGeometry(.11, .11, .3, 24), new T.MeshStandardMaterial({ color: col, transparent: true, opacity: .82, roughness: .2 }), 0, .2, 0));
  g.add(K.mesh(new T.CylinderGeometry(.125, .125, .03, 24), K.mat(0xd8dce2, { metalness: .85, roughness: .25 }), 0, .47, 0)); g.add(box(.03, .03, .07, 0xc8ccd2, 0, .08, .14, { metalness: .8, roughness: .3 }));
  for (let i = 0; i < 3; i++) g.add(K.mesh(new T.SphereGeometry(.018, 8, 6), K.mat([0x7ac040, 0xf0c040, 0xe8e0c8][i], { roughness: .6 }), (i - 1) * .04, .3 + i * .03, .05)); return g; }
/** the flower-wall photo booth: a white panel covered in blooms, a neon-ish script "Iffah & Aiman" */
function photoBooth(scene, x, z, ry) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  g.add(box(2.4, 2.4, .12, 0xf4eee4, 0, 1.2, 0, { roughness: .85 })); const r = rng(41), cols = [0xf8f0f2, 0xf2c4cc, 0xe896a8, 0xfbe8c8, 0xffffff];
  const geo = new T.SphereGeometry(.07, 10, 8), im = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ roughness: .8 }), 420), o = new T.Object3D(), c = new T.Color();
  for (let i = 0; i < 420; i++) { o.position.set((r() - .5) * 2.3, .1 + r() * 2.25, .07 + r() * .05); const s = .6 + r() * .7; o.scale.set(s, s, s * .6); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.setHex(pick(r, cols))); } g.add(im);
  const nt = canvasTex(800, 220, (cx, w, h) => { cx.clearRect(0, 0, w, h); cx.textAlign = 'center'; cx.shadowColor = '#ffd8f0'; cx.shadowBlur = 24; cx.fillStyle = '#fff6fb'; cx.font = 'italic 700 120px "Liberation Serif", serif'; cx.fillText('Iffah & Aiman', w / 2, 150); });
  const ns = new T.Mesh(new T.PlaneGeometry(1.8, .5), new T.MeshBasicMaterial({ map: nt, transparent: true, toneMapped: false })); ns.position.set(0, 1.55, .2); g.add(ns);
  g.add(box(.9, .03, .5, 0xdcb862, 0, .01, .5, { metalness: .7, roughness: .3 })); return g; }
/** dress every table: a satin topper on the diagonal, a fan napkin, a door-gift box and a bunga telur at each place, a table number */
function dressTables(scene, topCol = 0xc88a96) { const tm = new T.MeshStandardMaterial({ color: topCol, roughness: .35, metalness: .15, side: T.DoubleSide });
  scene.tables.forEach((t, ti) => { const top = K.mesh(new T.BoxGeometry(1.5, .006, 1.5), tm, 0, .853, 0); top.rotation.y = PI / 4; t.add(top);
    for (const [sx, sz] of [[1.06, 0], [-1.06, 0], [0, 1.06], [0, -1.06]]) { const flap = K.mesh(new T.PlaneGeometry(.5, .28), tm, sx * .98, .72, sz * .98); flap.lookAt(V3(sx * 3, .72, sz * 3).add(t.position).sub(t.position)); flap.rotation.y = Math.atan2(sx, sz); t.add(flap); }
    const nb = canvasTex(160, 120, (c, w, h) => { c.fillStyle = '#f8f2e6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c8a050'; c.lineWidth = 5; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#8a6020'; c.textAlign = 'center'; c.font = '700 64px "Liberation Serif", serif'; c.fillText(ti === 0 ? 'VIP' : String(ti), w / 2, 84); });
    const card = new T.Mesh(new T.PlaneGeometry(.14, .1), new T.MeshStandardMaterial({ map: nb, roughness: .7, side: T.DoubleSide })); card.position.set(.18, 1.0, .1); t.add(card); t.add(K.mesh(new T.CylinderGeometry(.005, .005, .14, 6), K.mat(0xc8a050, { metalness: .8 }), .18, .92, .1));
    for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + .2 + .2, px = Math.cos(a) * .7, pz = Math.sin(a) * .7;
      const nap = K.mesh(new T.ConeGeometry(.05, .13, 4, 1, true), K.mat([0xd8b46a, 0xf4ecdf][i % 2], { roughness: .7, side: T.DoubleSide }), Math.cos(a) * .84, .925, Math.sin(a) * .84); t.add(nap);
      const gift = K.mesh(new T.BoxGeometry(.07, .06, .07), K.mat(0xf2e8d8, { roughness: .6 }), Math.cos(a + .32) * .82, .89, Math.sin(a + .32) * .82); t.add(gift); t.add(K.mesh(new T.BoxGeometry(.074, .012, .02), K.mat(0xd8b46a, { metalness: .4, roughness: .4 }), Math.cos(a + .32) * .82, .9, Math.sin(a + .32) * .82));
      const bt = new T.Group(); bt.position.set(Math.cos(a - .3) * .8, .86, Math.sin(a - .3) * .8); t.add(bt); bt.add(K.mesh(new T.CylinderGeometry(.025, .03, .05, 12), K.mat(0xe8d8b8, { roughness: .6 }), 0, .025, 0));
      bt.add(K.mesh(new T.CylinderGeometry(.003, .003, .2, 4), K.mat(0x3a7a3a), 0, .13, 0)); const egg = K.mesh(new T.SphereGeometry(.024, 12, 10), K.mat(0xf6f0e4, { roughness: .4 }), 0, .23, 0); egg.scale.y = 1.3; bt.add(egg); bt.add(K.mesh(new T.SphereGeometry(.03, 10, 8), K.mat(0xe85a7a, { roughness: .5 }), 0, .26, 0)); } }); }
/** the whole dressing of the Ep1 hall */
function hallDress(scene, o = {}) { const lights = [];
  const ch = new T.MeshStandardMaterial({ map: chiffonTex(), roughness: .9, side: T.DoubleSide, transparent: true, opacity: .96 });
  // walls: pleated chiffon panels above a dark wood dado, gold tie-backs
  const dado = K.mat(0x4a3428, { roughness: .6 }), trim = K.mat(0xc8a060, { metalness: .6, roughness: .35 });
  for (const sx of [-1, 1]) { scene.add(box(.06, 1.0, 17, 0x4a3428, sx * 8.83, .5, 0, { roughness: .6 })); scene.add(box(.08, .05, 17, 0xc8a060, sx * 8.82, 1.02, 0, { metalness: .6, roughness: .35 }));
    for (let z = -7.5; z <= 8; z += 1.5) { if (sx > 0 && Math.abs(z - KDOOR[1]) < 1.1) continue; const p = new T.Mesh(new T.PlaneGeometry(1.5, 4.2), ch); p.position.set(sx * 8.8, 3.25, z); p.rotation.y = -sx * PI / 2; scene.add(p);
      const tb = K.mesh(new T.TorusGeometry(.08, .015, 6, 16), trim, sx * 8.74, 2.6, z + .75); tb.rotation.y = PI / 2; scene.add(tb); } }
  scene.add(box(17, 1.0, .06, 0x4a3428, 0, .5, 8.83, { roughness: .6 }));
  for (let x = -8; x <= 8; x += 1.6) { if (Math.abs(x) < 1.3) continue; const p = new T.Mesh(new T.PlaneGeometry(1.6, 4.2), ch); p.position.set(x, 3.25, 8.8); p.rotation.y = PI; scene.add(p); }
  // ceiling: swags from a central ring out to the walls, fairy lights along them; a fairy-light curtain behind the pelamin
  const cm = new T.MeshStandardMaterial({ map: chiffonTex('#f8f2e8', '#e6dac6'), roughness: .9, side: T.DoubleSide, transparent: true, opacity: .9 });
  const C = V3(0, 6.3, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, e = V3(Math.cos(a) * 9, 5.6, Math.sin(a) * 9); e.x = clamp(e.x, -8.7, 8.7); e.z = clamp(e.z, -7.9, 8.7); swag(scene, C, e, .7, .9, cm, lights); }
  { const rg = K.mesh(new T.TorusGeometry(.6, .08, 8, 32), K.mat(0xd8b060, { metalness: .8, roughness: .3 }), 0, 6.28, 0); rg.rotation.x = PI / 2; scene.add(rg); }
  for (let x = -2.9; x <= 2.9; x += .12) for (let y = .6; y < 4.2; y += .16) lights.push(V3(x + Math.sin(y * 7 + x * 3) * .01, y, -8.03));
  fairyLights(scene, lights);
  // the aisle: a red runner with gold borders from the entrance to the stage, flower stands both sides
  const run = canvasTex(64, 512, (c, w, h) => { c.fillStyle = '#8a1622'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8b060'; c.fillRect(0, 0, 5, h); c.fillRect(w - 5, 0, 5, h); c.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < h; y += 8) c.fillRect(8, y, w - 16, 1); }, [1, 6]);
  const rn = new T.Mesh(new T.PlaneGeometry(1.4, 13.2), new T.MeshStandardMaterial({ map: run, roughness: .95 })); rn.rotation.x = -PI / 2; rn.position.set(0, .006, 1.85); rn.receiveShadow = true; scene.add(rn);
  for (let z = -4.6; z <= 8; z += 2.1) for (const sx of [-1, 1]) { if (o.clear && z > o.clear[0] && z < o.clear[1]) continue; flowerStand(scene, sx * 1.0, z, Math.round(z * 10 + sx * 5 + 50)); }
  // the entrance: an arch of flowers, bunga manggar both sides, the welcome easel, a guest-book table
  for (const sx of [-1, 1]) { bungaManggar(scene, sx * 1.35, 8.55, 11 + sx); bungaManggar(scene, sx * 1.75, 8.3, 17 + sx); }
  const arch = new T.Group(); arch.position.set(0, 0, 8.6); scene.add(arch); for (let i = 0; i <= 18; i++) { const a = PI * i / 18; flowers(arch, Math.cos(a) * 1.1, 1.0 + Math.sin(a) * 1.6, 0, 4, .55, 300 + i); }
  for (const sx of [-1, 1]) for (let y = .2; y < 1.0; y += .25) flowers(arch, sx * 1.1, y, 0, 3, .55, 400 + y * 10 + sx);
  easelSign(scene, 2.2, 8.2, PI + .3);
  scene.add(box(1.2, .76, .55, 0xf6f1e8, -2.4, .38, 8.3, { roughness: .8 })); scene.add(box(1.24, .03, .59, 0xd8b060, -2.4, .77, 8.3, { metalness: .6, roughness: .3 })); scene.add(box(.36, .02, .26, 0xf8f4ec, -2.5, .8, 8.25)); scene.add(box(.2, .1, .12, 0xf2e8d8, -2.05, .83, 8.3));
  // stage: speakers on tripods, the mic stand, a trough of flowers along the front edge, LED uplights on the drapes
  speakerStand(scene, -3.6, -5.6, .35); speakerStand(scene, 3.6, -5.6, -.35); micStand(scene, 2.6, -5.85);
  for (let x = -3.6; x <= 3.6; x += .6) flowers(scene, x, .55, -5.38, 5, .7, 500 + x * 10);
  for (const sx of [-1, 1]) for (let z = -6; z <= 6; z += 3) { const u = glowSprite(1.6, '255,170,190', .28); u.position.set(sx * 8.6, .9, z); scene.add(u); const u2 = glowSprite(2.6, '255,180,200', .12); u2.position.set(sx * 8.6, 2.2, z); scene.add(u2); }
  // buffet: dispensers, stacked plates, food tent cards; the photo booth on the left wall
  dispenser(scene, BUF, .8, 2.1, 0xe87a9a); dispenser(scene, BUF, .8, 2.45, 0xf0a030);
  for (let i = 0; i < 2; i++) for (let k = 0; k < 10; k++) scene.add(K.mesh(new T.CylinderGeometry(.13, .11, .012, 24), K.mat(0xffffff, { roughness: .35 }), BUF - .1, .81 + k * .014, -3.75 - i * .0));
  ['Nasi Minyak', 'Ayam Masak Merah', 'Daging Kurma', 'Dalca Sayur', 'Acar Buah', 'Pajeri Nenas'].forEach((s, i) => { const t = canvasTex(256, 96, (c, w, h) => { c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c8a050'; c.lineWidth = 4; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = '#6a4a20'; c.textAlign = 'center'; c.font = 'italic 700 34px "Liberation Serif", serif'; c.fillText(s, w / 2, 60); });
    const cd = new T.Mesh(new T.PlaneGeometry(.16, .06), new T.MeshStandardMaterial({ map: t, side: T.DoubleSide })); cd.position.set(BUF - .32, .86, -3.2 + i * .9); cd.rotation.set(0, -PI / 2, 0); cd.rotateX(-.3); scene.add(cd); });
  photoBooth(scene, -8.5, 5.6, PI / 2);
  dressTables(scene, o.topper ?? 0xc88a96);
  return scene; }
/** a guest holding a phone up to film (the arm that is easiest), screen glowing */
function filming(p, T0, arm = 'armR', ph) { const H = FACE(p), f = bodyDir(p)[0], hp = H.clone().addScaledVector(f, .3).add(V3(arm === 'armR' ? .02 : -.02, -.05, 0)); reach(p, arm, hp); if (ph) { ph.position.copy(hp).add(V3(0, .05, 0)); ph.lookAt(H.clone().addScaledVector(f, -2)); ph.rotateY(PI); } }
function phoneGlow() { const t = canvasTex(96, 192, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6a5a50'); g.addColorStop(1, '#2a2420'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#e83a3a'; c.beginPath(); c.arc(w / 2, h - 22, 10, 0, 7); c.fill(); });
  const g = phoneUp(t); g.scale.setScalar(1.1); return g; }

// ---------------- Din's living room at night ----------------
function tileTex(base = '#d8d2c8', line = '#b8b0a4') { return canvasTex(512, 512, (c, w, h) => { const r = rng(5); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = Math.floor((r() - .5) * 10); c.fillStyle = `rgb(${parseInt(base.slice(1, 3), 16) + v},${parseInt(base.slice(3, 5), 16) + v},${parseInt(base.slice(5, 7), 16) + v})`; c.fillRect(i * w / 2, j * h / 2, w / 2, h / 2);
    c.globalAlpha = .08; for (let k = 0; k < 6; k++) { c.strokeStyle = '#ffffff'; c.lineWidth = 2 + r() * 6; c.beginPath(); c.moveTo(i * w / 2 + r() * w / 2, j * h / 2); c.bezierCurveTo(i * w / 2 + r() * w / 2, j * h / 2 + h / 6, i * w / 2 + r() * w / 2, j * h / 2 + h / 3, i * w / 2 + r() * w / 2, (j + 1) * h / 2); c.stroke(); } c.globalAlpha = 1; }
  c.fillStyle = line; c.fillRect(0, 0, w, 3); c.fillRect(0, h / 2 - 1, w, 3); c.fillRect(0, 0, 3, h); c.fillRect(w / 2 - 1, 0, 3, h); }, [5, 5]); }
function batikCushion(col1, col2) { const t = canvasTex(128, 128, (c, w, h) => { c.fillStyle = col1; c.fillRect(0, 0, w, h); c.strokeStyle = col2; c.lineWidth = 3; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(16 + i * 32, 16 + j * 32, 10, 0, 7); c.stroke(); c.beginPath(); c.moveTo(16 + i * 32 - 12, 16 + j * 32); c.lineTo(16 + i * 32 + 12, 16 + j * 32); c.stroke(); } });
  const m = K.mesh(new T.BoxGeometry(.4, .4, .14), new T.MeshStandardMaterial({ map: t, roughness: .9 })); return m; }
function khatFrame() { const t = canvasTex(900, 300, (c, w, h) => { c.fillStyle = '#121010'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c8a050'; c.lineWidth = 8; c.strokeRect(16, 16, w - 32, h - 32); c.fillStyle = '#e0bc68'; c.textAlign = 'center'; c.direction = 'rtl'; c.font = '120px Amiri, "Amiri Quran", serif'; c.fillText('بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', w / 2, 190); });
  const g = new T.Group(); g.add(box(1.24, .44, .04, 0x2a1a10, 0, 0, 0, { roughness: .5 })); const p = new T.Mesh(new T.PlaneGeometry(1.16, .38), new T.MeshStandardMaterial({ map: t, roughness: .5 })); p.position.z = .022; g.add(p); return g; }
/** the wedding photo: Din and Izzah on their bersanding day, drawn in the series' simple style */
function weddingPhotoTex() { return canvasTex(400, 500, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f4e8d8'); g.addColorStop(1, '#d8c0a0'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.globalAlpha = .4; c.fillStyle = '#e8a0b0'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(30 + i * 32, 40 + (i % 3) * 18, 16, 0, 7); c.fill(); } c.globalAlpha = 1;
  const face = (x, y, skin) => { c.fillStyle = skin; c.beginPath(); c.arc(x, y, 52, 0, 7); c.fill(); c.fillStyle = '#141010'; c.beginPath(); c.arc(x - 17, y - 4, 6, 0, 7); c.arc(x + 17, y - 4, 6, 0, 7); c.fill(); c.strokeStyle = '#141010'; c.lineWidth = 4; c.beginPath(); c.arc(x, y + 14, 14, .2, PI - .2); c.stroke(); };
  c.fillStyle = '#f2e2c0'; c.fillRect(70, 300, 130, 200); c.fillStyle = '#f4ecdc'; c.fillRect(205, 300, 130, 200);
  face(135, 230, '#bd8a63'); c.fillStyle = '#141010'; c.fillRect(85, 160, 100, 34); c.fillStyle = '#d8b050'; c.fillRect(85, 186, 100, 8);
  c.fillStyle = '#f4ecdc'; c.beginPath(); c.arc(270, 228, 70, PI, 0); c.lineTo(340, 330); c.lineTo(200, 330); c.fill(); face(270, 236, '#e6bc98'); c.fillStyle = '#d8b050'; c.beginPath(); c.moveTo(240, 170); c.lineTo(270, 150); c.lineTo(300, 170); c.fill();
  c.fillStyle = '#7a5a3a'; c.textAlign = 'center'; c.font = 'italic 700 30px "Liberation Serif", serif'; c.fillText('Din & Izzah', w / 2, 470); }); }
function wallClock(hh = 11, mm = 47) { const g = new T.Group(); { const rm = K.mesh(new T.CylinderGeometry(.17, .17, .04, 40), K.mat(0x2a2a2c, { roughness: .4, metalness: .4 })); rm.rotation.x = PI / 2; g.add(rm); }
  const t = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#f6f4ee'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.fillStyle = '#222'; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; c.fillRect(128 + Math.sin(a) * 100 - 3, 128 - Math.cos(a) * 100 - 8, 6, 16); }
    const hand = (a, l, wd) => { c.lineWidth = wd; c.lineCap = 'round'; c.strokeStyle = '#1a1a1a'; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); c.stroke(); }; hand((hh % 12 + mm / 60) / 12 * 2 * PI, 58, 9); hand(mm / 60 * 2 * PI, 90, 6); });
  const f = new T.Mesh(new T.CircleGeometry(.15, 40), new T.MeshStandardMaterial({ map: t, roughness: .6 })); f.position.z = .021; g.add(f); return g; }
function splitAircond() { const g = new T.Group(); const b = K.mesh(new T.BoxGeometry(.9, .28, .22), K.mat(0xf4f4f2, { roughness: .4 })); g.add(b); g.add(box(.86, .02, .02, 0xd8d8d6, 0, -.1, .11)); g.add(K.mesh(new T.PlaneGeometry(.04, .012), new T.MeshBasicMaterial({ color: 0x40ff80, toneMapped: false }), .36, -.06, .111)); return g; }
/** the room. o.arif: Arif's flashier version (dark marble, leather, a big TV, his car outside under a brighter light) */
function homeNight(o = {}) { const A = !!o.arif;
  const scene = new T.Scene(); scene.background = new T.Color(0x07090e); scene.add(new T.HemisphereLight(0x9aaad0, 0x3a2a20, A ? .3 : .75)); scene.add(new T.AmbientLight(0x505868, A ? .15 : .35));
  const down = new T.SpotLight(0xffe2b8, A ? 3 : 22, 8, .9, .7, 1.4); down.position.set(-.3, 2.85, .2); down.target.position.set(-.3, 0, .2); down.castShadow = true; scene.add(down, down.target);
  const lamp = new T.PointLight(0xffc88a, A ? 3 : 12, 8, 1.5); lamp.position.set(-1.9, 1.3, -1.4); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); scene.add(lamp); scene.lamp = lamp;
  const cove = new T.RectAreaLight ? null : null;
  const tv = new T.PointLight(0x8ab0ff, A ? 3 : 0, 4, 1.5); tv.position.set(0, 1.1, -2.0); scene.add(tv); scene.tvLight = tv;
  const fl = new T.Mesh(new T.PlaneGeometry(8, 8), new T.MeshStandardMaterial({ map: A ? tileTex('#2a2a2e', '#1a1a1c') : tileTex(), roughness: A ? .18 : .35, metalness: A ? .3 : .05 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  const WC = A ? 0x3a3634 : 0xe8e0d2; scene.add(box(8, 2.9, .1, WC, 0, 1.45, -2.6, { roughness: .9 })); scene.add(box(.1, 2.9, 6, WC, -3.2, 1.45, .4, { roughness: .9 })); scene.add(box(8, .1, 6, A ? 0x1a1818 : 0xf2ece2, 0, 2.9, .4, { roughness: .9 }));
  scene.add(box(8, .1, .02, A ? 0x8a6a3a : 0xbfb4a2, 0, .05, -2.54)); scene.add(box(.02, .1, 6, A ? 0x8a6a3a : 0xbfb4a2, -3.14, .05, .4));
  // cove light along the ceiling edge
  const cl = glowSprite(5, A ? '255,200,140' : '255,214,160', .16); cl.position.set(0, 2.82, -2.45); cl.scale.set(7, .5, 1); scene.add(cl);
  // sofa (L) with cushions; coffee table with the phone, a mug of teh, the remote, tissues; rug
  const SM = K.mat(A ? 0x1c1a1a : 0x6a7486, { roughness: A ? .45 : .9 }); const sofa = new T.Group(); sofa.position.set(-.3, 0, .9); scene.add(sofa); scene.sofa = sofa;
  sofa.add(box(2.4, .42, .9, A ? 0x1c1a1a : 0x6a7486, 0, .21, 0, { roughness: A ? .45 : .9 })); sofa.add(box(2.4, .5, .22, A ? 0x1c1a1a : 0x6a7486, 0, .62, .38, { roughness: A ? .45 : .9 })); for (const s of [-1, 1]) sofa.add(box(.2, .6, .9, A ? 0x1c1a1a : 0x6a7486, s * 1.2, .3, 0, { roughness: A ? .45 : .9 }));
  for (let i = 0; i < 3; i++) sofa.add(box(.74, .12, .7, A ? 0x262222 : 0x76829a, -.78 + i * .78, .48, -.03, { roughness: A ? .4 : .95 }));
  const c1 = batikCushion(A ? '#5a1a1a' : '#b8742a', A ? '#d8b060' : '#3a2a1a'); c1.position.set(-.9, .66, .22); c1.rotation.set(-.25, .2, .1); sofa.add(c1); const c2 = batikCushion(A ? '#1a1a3a' : '#2a5a6a', '#e8d8b0'); c2.position.set(.85, .66, .22); c2.rotation.set(-.25, -.2, -.1); sofa.add(c2);
  const rug = new T.Mesh(new T.PlaneGeometry(2.6, 1.8), new T.MeshStandardMaterial({ map: canvasTex(256, 180, (c, w, h) => { c.fillStyle = A ? '#2a2020' : '#8a7a68'; c.fillRect(0, 0, w, h); c.strokeStyle = A ? '#8a6a3a' : '#c8b8a0'; c.lineWidth = 6; c.strokeRect(12, 12, w - 24, h - 24); c.globalAlpha = .25; for (let i = 0; i < 2000; i++) { c.fillStyle = Math.random() < .5 ? '#000' : '#fff'; c.fillRect(Math.random() * w, Math.random() * h, 1, 1); } }), roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(-.3, .004, -.25); rug.receiveShadow = true; scene.add(rug);
  const ct = new T.Group(); ct.position.set(-.3, 0, -.35); scene.add(ct); ct.add(box(1.1, .04, .6, A ? 0xe8e4de : 0x6a4a32, 0, .42, 0, { roughness: A ? .15 : .5, metalness: A ? .1 : 0 })); for (const sx of [-1, 1]) for (const sz of [-1, 1]) ct.add(box(.04, .4, .04, A ? 0xc8a060 : 0x4a3422, sx * .5, .2, sz * .25, { metalness: A ? .8 : 0, roughness: .3 }));
  ct.add(box(.24, .1, .12, 0xf4f2ee, .35, .49, -.12)); ct.add(box(.05, .02, .18, 0x1a1a1c, -.32, .45, .12)); scene.table = ct;
  const mug = new T.Group(); mug.position.set(.08, .44, .1); ct.add(mug); mug.add(K.mesh(new T.CylinderGeometry(.045, .04, .1, 20), K.mat(A ? 0x1a1a1a : 0xf4f0e8, { roughness: .35 }), 0, .05, 0)); mug.add(K.mesh(new T.CylinderGeometry(.04, .04, .01, 20), K.mat(0xb07040, { roughness: .2 }), 0, .09, 0));
  // TV cabinet + TV on the back wall, the khat frame above, the wedding photo and the clock on the left wall
  scene.add(box(2.2, .45, .42, A ? 0x141212 : 0x8a6a4a, 0, .225, -2.33, { roughness: A ? .2 : .55 })); scene.add(box(2.2, .02, .42, A ? 0xc8a060 : 0x6a4a32, 0, .46, -2.33, { metalness: A ? .8 : 0, roughness: .3 }));
  const tvs = A ? 1.8 : 1.3; const tvm = new T.Mesh(new T.BoxGeometry(tvs, tvs * .57, .05), [K.mat(0x0a0a0a), K.mat(0x0a0a0a), K.mat(0x0a0a0a), K.mat(0x0a0a0a), new T.MeshStandardMaterial({ color: A ? 0x3050a0 : 0x050608, emissive: A ? 0x2a4a9a : 0, emissiveIntensity: A ? .6 : 0, roughness: .1, metalness: .4 }), K.mat(0x0a0a0a)]); tvm.position.set(0, .5 + tvs * .3 + .05, -2.5); scene.add(tvm);
  if (!A) { const kf = khatFrame(); kf.position.set(0, 2.2, -2.53); scene.add(kf); plant(.85, .47, -2.33, .9); scene.add(box(.2, .26, .05, 0x2a2a2a, -.8, .6, -2.35)); }
  else { const art = new T.Mesh(new T.PlaneGeometry(1.6, .8), new T.MeshStandardMaterial({ map: canvasTex(320, 160, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#1a1a2a'); g.addColorStop(1, '#5a3a1a'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = '#d8b060'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(w * .7, h * .5, 20 + i * 18, 0, 7); c.stroke(); } }), roughness: .4 })); art.position.set(0, 2.25, -2.54); scene.add(art); }
  const ph = new T.Group(); ph.position.set(-3.13, 1.7, -.6); ph.rotation.y = PI / 2; scene.add(ph); ph.add(box(.5, .62, .04, A ? 0xc8a060 : 0x6a4428, 0, 0, 0, { roughness: .5, metalness: A ? .7 : 0 }));
  const pim = new T.Mesh(new T.PlaneGeometry(.42, .54), new T.MeshStandardMaterial({ map: A ? charPhoto('arifWife') : charPhoto('dinIzzah'), roughness: .5 })); pim.position.z = .021; ph.add(pim); scene.photo = ph;
  const clk = wallClock(); clk.position.set(-3.13, 2.3, .9); clk.rotation.y = PI / 2; scene.add(clk);
  const ac = splitAircond(); ac.position.set(-3.05, 2.45, -1.6); ac.rotation.y = PI / 2; scene.add(ac);
  if (!A) { const cal = wallCalendar(-3.13, 1.55, 1.9, PI / 2, '2026', 'DISEMBER'); scene.add(cal); }
  // side lamp
  scene.add(cyl(.12, .14, .5, A ? 0x1a1a1a : 0x8a6a4a, -1.9, .25, -1.4, 16)); scene.add(cyl(.03, .03, .4, 0xc8a060, -1.9, .7, -1.4, 8)); const sh = K.mesh(new T.CylinderGeometry(.14, .2, .26, 24, 1, true), new T.MeshStandardMaterial({ color: 0xf4e8d0, emissive: 0xffc890, emissiveIntensity: .9, side: T.DoubleSide, roughness: .9 }), -1.9, 1.0, -1.4); scene.add(sh);
  // ceiling fan, curtains and the sliding glass door with a grille on the right; outside: porch, the car, the gate, the street
  scene.add(ceilingFan(-.3, 2.85, -.1));
  const gx = 3.2;   scene.add(box(.06, 2.3, .06, 0x2a2a2a, gx, 1.15, -1.5)); scene.add(box(.06, 2.3, .06, 0x2a2a2a, gx, 1.15, 1.9)); scene.add(box(.06, .06, 3.46, 0x2a2a2a, gx, 2.3, .2)); scene.add(box(.06, .06, 3.46, 0x2a2a2a, gx, .03, .2));
  const glass = new T.Mesh(new T.PlaneGeometry(3.4, 2.26), new T.MeshStandardMaterial({ color: 0x9ab0c8, transparent: true, opacity: .14, roughness: .05, metalness: .5 })); glass.position.set(gx, 1.16, .2); glass.rotation.y = -PI / 2; scene.add(glass);
  const GR = K.mat(0x1c1c1e, { roughness: .5, metalness: .6 }); for (let z = -1.4; z <= 1.8; z += .2) scene.add(K.mesh(new T.BoxGeometry(.015, 2.26, .015), GR, gx + .1, 1.16, z)); for (let y = .3; y < 2.3; y += .5) scene.add(K.mesh(new T.BoxGeometry(.015, .015, 3.4), GR, gx + .1, y, .2));
  for (let z = -1.3; z <= 1.7; z += .4) { const s = K.mesh(new T.TorusGeometry(.08, .008, 6, 16), GR, gx + .1, 1.35, z); s.rotation.y = PI / 2; scene.add(s); }
  curtains(scene, gx - .15, 0, -1.25, .8, 2.6, -PI / 2, A ? 0x3a1a1a : 0xc8b89a); curtains(scene, gx - .15, 0, 1.65, .8, 2.6, -PI / 2, A ? 0x3a1a1a : 0xc8b89a);
  const out = new T.Group(); out.position.set(gx + 3.5, 0, .2); scene.add(out); out.add(box(6, .02, 8, 0x5a5a5c, 0, -.01, 0, { roughness: .9 }));
  const pl = new T.PointLight(0xffd8a0, A ? 6 : 4, 6, 1.6); pl.position.set(-1, 2.5, 0); out.add(pl); const plg = glowSprite(.6, '255,220,170', .8); plg.position.set(-1.4, 2.6, 0); out.add(plg);
  const car = A ? bmw5(0x0c0e12) : myvi(0xb8bcc2); car.position.set(.6, 0, .3); car.rotation.y = PI / 2; out.add(car);
  for (let z = -3.5; z <= 3.5; z += .22) out.add(box(.03, 1.4, .03, 0x2a2a2c, 2.6, .7, z, { metalness: .6 })); out.add(box(.06, .06, 7.2, 0x2a2a2c, 2.6, 1.42, 0)); out.add(box(.06, .06, 7.2, 0x2a2a2c, 2.6, .1, 0));
  const sl = glowSprite(1.4, '255,190,110', .7); sl.position.set(4.5, 4, -2.5); out.add(sl); const sl2 = new T.PointLight(0xffb060, 3, 9, 1.5); sl2.position.set(4.5, 3.8, -2.5); out.add(sl2);
  for (let i = 0; i < 4; i++) { const hb = box(3.5, 3, 3, 0x2a2a34, 7, 1.5, -6 + i * 4, { roughness: .9 }); out.add(hb); const w = K.mesh(new T.PlaneGeometry(.6, .5), new T.MeshBasicMaterial({ color: i % 2 ? 0xffd890 : 0x8a9ab8, toneMapped: false }), 5.24, 1.8, -6 + i * 4); w.rotation.y = -PI / 2; out.add(w); }
  scene.door = { x: gx }; homeTex(scene, A); return scene; }
/** a surat kuasa: a document with a crest, a title and a signature */
function suratKuasa() { const t = canvasTex(420, 594, (c, w, h) => { c.fillStyle = '#f8f5ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a2a4a'; c.textAlign = 'center'; c.font = '700 30px "Liberation Serif", serif'; c.fillText('SURAT KUASA WAKIL', w / 2, 90); c.font = '18px "Liberation Serif", serif'; c.fillText('(POWER OF ATTORNEY)', w / 2, 118);
  c.fillStyle = '#6a6a6a'; for (let i = 0; i < 14; i++) c.fillRect(50, 160 + i * 22, w - 100 - (i % 3) * 40, 6); c.strokeStyle = '#1a3a8a'; c.lineWidth = 3; c.beginPath(); c.moveTo(70, 520); c.bezierCurveTo(110, 480, 140, 560, 180, 505); c.bezierCurveTo(200, 490, 220, 530, 250, 510); c.stroke(); c.fillStyle = '#8a1a1a'; c.globalAlpha = .7; c.beginPath(); c.arc(330, 510, 34, 0, 7); c.fill(); });
  const g = new T.Group(); const p = new T.Mesh(new T.BoxGeometry(.21, .297, .002), [K.mat(0xf8f5ec), K.mat(0xf8f5ec), K.mat(0xf8f5ec), K.mat(0xf8f5ec), new T.MeshStandardMaterial({ map: t, roughness: .8 }), K.mat(0xf0ece2)]); g.add(p); return g; }
/** the bank's call / the transfer alert on Din's phone */
function bankCallTex(mode) { return canvasTex(360, 720, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0e1a2e'); g.addColorStop(1, '#05080e'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.textAlign = 'center';
  if (mode === 'call') { c.fillStyle = '#c8d4e8'; c.font = '500 22px Inter, Arial'; c.fillText('Panggilan masuk', w / 2, 120); c.fillStyle = '#ffffff'; c.font = '700 40px Inter, Arial'; c.fillText('Bank', w / 2, 200); c.font = '500 22px Inter, Arial'; c.fillStyle = '#8a9ab8'; c.fillText('Pegawai Akaun Korporat', w / 2, 240);
    c.fillStyle = '#2a3a5a'; c.beginPath(); c.arc(w / 2, 360, 64, 0, 7); c.fill(); c.fillStyle = '#c8d4e8'; c.font = '700 60px Inter, Arial'; c.fillText('B', w / 2, 382);
    c.fillStyle = '#e8403a'; c.beginPath(); c.arc(w * .28, 600, 38, 0, 7); c.fill(); c.fillStyle = '#3ac060'; c.beginPath(); c.arc(w * .72, 600, 38, 0, 7); c.fill(); }
  else { c.fillStyle = '#ffffff'; c.font = '700 26px Inter, Arial'; c.fillText('Akaun Syarikat', w / 2, 110); c.fillStyle = '#16202e'; c.fillRect(24, 170, w - 48, 300); c.fillStyle = '#e8403a'; c.font = '700 22px Inter, Arial'; c.fillText('PENGELUARAN', w / 2, 220);
    c.fillStyle = '#ffffff'; c.font = '800 31px Inter, Arial'; c.fillText('- RM 2,000,000.00', w / 2, 288); c.fillStyle = '#8a9ab8'; c.font = '500 20px Inter, Arial'; c.fillText('Kaedah: Surat Kuasa Wakil', w / 2, 350); c.fillText('23:41  ·  Hari ini', w / 2, 384); c.fillStyle = '#e8b040'; c.fillText('Penerima: A**F B** ****', w / 2, 430); } }); }

// ---------------------------------------------------------------- textures (studio3d/tex_recipe.js, MIT) ----------------------------------------------------------------
const texRep = (t, x, y) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(x, y); return c; };
/** swap a mesh's flat colour for a recipe texture (tint multiplies it) */
function texOn(o, t, sx, sy, tint = 0xffffff) { const m = o.material.clone(); m.map = texRep(t, sx, sy); m.color.setHex(tint); m.needsUpdate = true; o.material = m; }
function texWalk(scene, fn) { scene.traverse(o => { if (o.isMesh && !Array.isArray(o.material) && o.material.color) fn(o, o.material.color.getHex(), o.geometry.parameters || {}, o.geometry.type); }); }
/** the living rooms: plank floor (Din) or kept gloss tiles (Arif), wood furniture, plaster walls, pavers in the porch, painted house fronts across the street */
function homeTex(scene, A) { let hi = 0;
  texWalk(scene, (o, c, g, ty) => {
    if (ty === 'PlaneGeometry' && g.width === 8 && g.height === 8) { if (!A) texOn(o, PR.planksHD(), 4, 4, 0xf2e8de); }
    else if (ty === 'BoxGeometry' && c === 0x8a6a4a) texOn(o, PR.beamHD(), g.width / 3, Math.max(g.height, g.depth), 0xc8b0a0);
    else if (ty === 'BoxGeometry' && c === 0x6a4a32) texOn(o, PR.planksHD(), Math.max(g.width, .1) / 2, Math.max(g.depth, g.height) / 2, 0xa88a78);
    else if (ty === 'BoxGeometry' && c === 0xbfb4a2) texOn(o, PR.beamHD(), Math.max(g.width, g.depth) / 3, .1, 0xe0d0c0);
    else if (ty === 'BoxGeometry' && c === 0xe8e0d2) texOn(o, PR.plasterHD('w', '#ece4d6'), Math.max(g.width, g.depth) / 4, g.height / 4, 0xf4efe6);
    else if (ty === 'BoxGeometry' && c === 0x3a3634) texOn(o, PR.plasterHD('wa', '#4a4542'), Math.max(g.width, g.depth) / 4, g.height / 4, 0xffffff);
    else if (ty === 'BoxGeometry' && c === 0x2a2a34) { texOn(o, PR.facadeHD('h' + (hi % 3), 3.5, 3, { wall: ['#e8dcc6', '#cfd8cf', '#e6cfc0'][hi % 3], shutter: '#5a5f9a', door: hi % 2 === 0 }), 1, 1, 0x6a6e80); hi++; }
    else if (ty === 'BoxGeometry' && c === 0x5a5a5c) texOn(o, PR.cobbleHD(), 1.5, 2, 0x9a9a9e);
  }); }
/** the hall: walnut dado and pilasters, the stage deck in dark planks */
function hallTex(scene) {
  texWalk(scene, (o, c, g, ty) => {
    if (ty !== 'BoxGeometry') return;
    if (c === 0x4a3428) texOn(o, PR.beamHD(), Math.max(g.width, g.depth) / 3, 1, 0x6a5040);
    else if (c === 0x8a6a50) texOn(o, PR.beamHD(), .25, g.height / 1, 0xb09080);
    else if (c === 0x3a2420 && g.width === 8) texOn(o, PR.planksHD(), 4, 1.4, 0x5a4034);
  }); }
/** a framed photo of the cast: the real 3D characters posed in a little studio, rendered once to a texture (cached).
 *  'dinIzzah': our wedding photo (cream baju Melayu and songkok, Izzah in white, a flower wall); 'arifWife': Arif and his wife, dark and glossy */
const _photos = {};
function charPhoto(key) { if (_photos[key]) return _photos[key];
  const W = 480, H = 620, rt = new T.WebGLRenderTarget(W, H, { samples: 4 }); const sc = new T.Scene(), A = key === 'arifWife';
  sc.background = new T.Color(A ? 0x241618 : 0xf2e4d6); sc.add(new T.HemisphereLight(0xfff4e8, A ? 0x3a2020 : 0xb09080, 1.3)); const kl = new T.DirectionalLight(0xfff0e0, 2.2); kl.position.set(1.2, 2.4, 3); sc.add(kl);
  const wall = new T.Mesh(new T.PlaneGeometry(4, 3), new T.MeshStandardMaterial({ map: canvasTex(512, 384, (c, w, h) => { const r = rng(A ? 9 : 4); c.fillStyle = A ? '#2a1a1c' : '#f6ece2'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < (A ? 40 : 260); i++) { const x = r() * w, y = r() * h, rr = A ? 20 + r() * 50 : 10 + r() * 16; c.globalAlpha = A ? .12 : .85; c.fillStyle = A ? '#c8a060' : pick(r, ['#f4c8d0', '#fbe4e8', '#ffffff', '#e8a8b8', '#f0d8c8']); c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill(); } c.globalAlpha = 1; }), roughness: .9 }));
  wall.position.set(0, 1.4, -.6); sc.add(wall);
  const a = A ? arif(1) : din(1), b = A ? arifWife() : izzah(1); sc.add(a, b);
  if (!A) { a.traverse(o => { if (o.isMesh && o.material && o.material.color) { const h = o.material.color.getHex(); if (h === 0x6a7a88 || h === 0x7a8a98 || h === 0x5e6e7c) { o.material = o.material.clone(); o.material.color.setHex(h === 0x5e6e7c ? 0xd8c8a0 : 0xf2ead8); } if (h === 0x2a2c30) { o.material = o.material.clone(); o.material.color.setHex(0xc8a050); } } });
  }
  [[a, -.2, .12], [b, .2, -.12]].forEach(([p, x, ry]) => { P.reset(p); at(p, x, 0, ry); p.updateMatrixWorld(true); lookAt(p, V3(0, 1.5, 3), .7); P.brows(p, .1); });
  a.updateMatrixWorld(true); reach(a, 'armL', LW(b, -.12, 1.05, .1)); reach(b, 'armR', LW(a, .12, 1.05, .1));
  const cam = new T.PerspectiveCamera(26, W / H, .1, 20); cam.position.set(0, 1.4, 3.15); cam.lookAt(0, 1.27, 0);
  const prev = K.renderer.getRenderTarget(); K.renderer.setRenderTarget(rt); K.renderer.render(sc, cam); K.renderer.setRenderTarget(prev);
  return (_photos[key] = rt.texture); }
