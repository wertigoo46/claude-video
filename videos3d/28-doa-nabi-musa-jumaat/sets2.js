// =====================================================================================
// Doa Nabi Musa: new sets. References in REFERENCES.md:
//   Madyan / Al-Bad' (Tabuk): red sandstone ridges, rock-cut Nabataean tomb facades with stepped (crow-step) tops (Maghaer Shuaib),
//   a rock-cut stone well with troughs (Bi'r Sa'idni, the "Moses well"), an oasis with date palms, Najdi sheep
//   (black body, white head, long drooping ears, Roman nose, fat tail), the flat-topped desert acacia (Vachellia tortilis).
//   The first night of 2027 in a Malaysian flat: fireworks over the city, a new wall calendar, bills, an azam list on the fridge.
// =====================================================================================
// the lens pass focuses on the point the camera looks at
(() => { const la = T.Object3D.prototype.lookAt; T.PerspectiveCamera.prototype.lookAt = function (x, y, z) { this.userData.look = x.isVector3 ? x.clone() : new T.Vector3(x, y, z); return la.call(this, x, y, z); }; })();
const texRep = (t, x, y) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(x, y); return c; };
function texOn(o, t, sx, sy, tint = 0xffffff) { const m = o.material.clone(); m.map = texRep(t, sx, sy); m.color.setHex(tint); m.needsUpdate = true; o.material = m; }

// ---------------- the flat on New Year's night: fireworks outside, bills, the azam list ----------------
/** fireworks bursting over the city beyond the window; each burst rises, opens, falls and fades, on its own cycle */
function fireworks(scene, list) {
  const tex = softTex(), bursts = [];
  const flash = new T.PointLight(0xffd8a0, 0, 9, 1.2); flash.position.set(0, 2.2, -2.6); scene.add(flash);
  (list || [[-6, 4.2, -19, 0xffd27a, 0], [4, 5.2, -22, 0xff6a5a, .7], [9, 3.6, -20, 0xbfe6ff, 1.3], [-11, 5.6, -24, 0x9aff9a, 1.9], [1, 6.4, -26, 0xffffff, 2.5]]).forEach(([x, y, z, col, ph], bi) => {
    const N = 90, r = rng(40 + bi), dir = [], pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { const u = r() * 2 - 1, a = r() * 2 * PI, s = Math.sqrt(1 - u * u); dir.push([s * Math.cos(a), u, s * Math.sin(a), .85 + r() * .3]); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(g, new T.PointsMaterial({ color: col, size: .55, map: tex, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
    pts.frustumCulled = false; scene.add(pts); bursts.push({ x, y, z, ph, pts, dir, pos, col: new T.Color(col) }); });
  addLife(scene, t => { let fl = 0; const c = new T.Color(0, 0, 0);
    bursts.forEach(b => { const u = ((t + b.ph) % 3.1) / 3.1, open = clamp((u - .12) / .88), R = 2.6 * (1 - Math.pow(1 - open, 3)), drop = 1.4 * open * open;
      for (let i = 0; i < b.dir.length; i++) { const d = b.dir[i]; b.pos[i * 3] = b.x + d[0] * R * d[3]; b.pos[i * 3 + 1] = (u < .12 ? b.y - 3 + 3 * u / .12 : b.y) + d[1] * R * d[3] - drop; b.pos[i * 3 + 2] = b.z + d[2] * R * d[3]; }
      if (u < .12) { for (let i = 1; i < b.dir.length; i++) { b.pos[i * 3] = b.x; b.pos[i * 3 + 1] = b.y - 3 + 3 * u / .12; b.pos[i * 3 + 2] = b.z; } }
      b.pts.geometry.attributes.position.needsUpdate = true; const op = u < .12 ? .5 : (1 - open) * 1.0; b.pts.material.opacity = op; b.pts.material.size = u < .12 ? .25 : .55;
      const f = u > .12 ? Math.max(0, 1 - (u - .12) * 6) : 0; fl += f; c.add(b.col.clone().multiplyScalar(f)); });
    flash.intensity = 2.2 * Math.min(1, fl); if (fl > 0) flash.color.copy(c.multiplyScalar(1 / Math.max(fl, .001))); });
  return bursts;
}
/** a bill: coloured header, the amount due and the January deadline */
function billPaperTex(title, col, amt, seed) { return canvasTex(256, 340, (g, w, h) => { const r = rng(seed); g.fillStyle = '#f9f7f1'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.fillRect(0, 0, w, 58);
  g.fillStyle = '#fff'; g.font = '900 26px Inter, Arial'; g.textAlign = 'center'; g.fillText(title, w / 2, 39); g.textAlign = 'left'; g.fillStyle = '#9a9aa2';
  for (let i = 0; i < 7; i++) g.fillRect(18, 84 + i * 22, 90 + r() * 120, 7); g.fillStyle = '#2a2a30'; g.font = '700 15px Inter, Arial'; g.fillText('JUMLAH PERLU DIBAYAR', 18, 262);
  g.fillStyle = '#c0302a'; g.font = '900 30px Inter, Arial'; g.fillText(amt, 18, 296); g.fillStyle = '#6a6a72'; g.font = '600 13px Inter, Arial'; g.fillText('TARIKH AKHIR: 15/01/2027', 18, 322); }); }
const BILLS = [['TNB', '#7a2a8a', 'RM 186.40'], ['SEWA RUMAH', '#2a5a8a', 'RM 850.00'], ['KAD KREDIT', '#1a1a20', 'RM 1,240.00'], ['AIR', '#1a8ab0', 'RM 42.10'], ['YURAN SEKOLAH', '#c0602a', 'RM 320.00']];
function billPile(scene, x, z) { const g = new T.Group(); g.position.set(x, .762, z); scene.add(g); const ps = [];
  BILLS.forEach(([t, c, a], i) => { const m = new T.Mesh(new T.PlaneGeometry(.17, .225), new T.MeshStandardMaterial({ map: billPaperTex(t, c, a, i + 3), roughness: .85, color: 0xb8b2a8 }));
    m.rotation.x = -PI / 2; m.rotation.z = (i - 2) * .22 + .1; m.position.set((i - 2) * .06, .001 + i * .0012, Math.abs(i - 2) * .02); m.receiveShadow = true; g.add(m); ps.push(m); });
  g.papers = ps; return g; }
/** the azam list: a yellow sticky note on the fridge door */
function azamNote() { const t = canvasTex(300, 300, (g, w, h) => { g.fillStyle = '#ffe680'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(0, h - 26, w, 26);
  g.fillStyle = '#1a2a6a'; g.font = "italic 700 38px 'Bitstream Charter', Charter, Georgia, serif"; g.fillText('AZAM 2027', 26, 58); g.fillRect(26, 68, 200, 3);
  g.font = "italic 26px 'Bitstream Charter', Charter, Georgia, serif"; ['1. Simpan RM500 sebulan', '2. Langsai hutang', '3. Bawa mak umrah', '4. Solat awal waktu'].forEach((s, i) => g.fillText(s, 26, 116 + i * 42)); });
  const m = new T.Mesh(new T.PlaneGeometry(.2, .2), new T.MeshStandardMaterial({ map: t, roughness: .9 })); return m; }
/** dress the night flat for New Year: fireworks, bills on the table, the azam note, the new calendar */
function flatNY(mood = 'night') { const scene = flat(mood), [TX, TZ] = FL.table;
  if (mood === 'night') fireworks(scene);
  scene.bills = billPile(scene, TX - .02, TZ - .14);
  const note = azamNote(); note.position.set(2.318, 1.42, .95); note.rotation.y = -PI / 2; note.rotation.z = .04; scene.add(note); scene.note = note;
  const mag = smesh(new T.CylinderGeometry(.018, .018, .01, 20), 0xc0302a, 2.312, 1.51, .95); mag.rotation.z = PI / 2; scene.add(mag);
  // a pen and a calculator beside the bills
  const pen = scyl(.006, .006, .14, 0x1a3a8a, TX + .22, .768, TZ + .02, 12); pen.rotation.set(PI / 2, 0, .6); scene.add(pen);
  const calc = new T.Group(); calc.position.set(TX - .26, .766, TZ - .05); calc.rotation.y = .4; scene.add(calc); calc.add(sbox(.09, .012, .14, 0x2a2a30, 0, 0, 0));
  calc.add(smesh(new T.PlaneGeometry(.07, .03), 0x9ab8a0, 0, .0065, -.045, { emissive: 0x6a8a70, emissiveIntensity: .3 })); calc.children[1].rotation.x = -PI / 2;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const k = sbox(.014, .006, .014, 0x8a8a92, -.027 + i * .018, .007, -.01 + j * .02); calc.add(k); }
  return scene; }
/** the calendar on the wall: the December page above January, hinged at the top so it can be flipped up */
function calFlip(scene) { scene.cal.visible = false; const P = V3(2.2, 1.86, -2.988), g = new T.Group(); g.position.copy(P); scene.add(g);
  const jan = new T.Mesh(new T.PlaneGeometry(.4, .56), new T.MeshStandardMaterial({ map: calendarTex('JANUARI 2027'), roughness: .8 })); jan.position.set(0, -.28, -.001); g.add(jan);
  const hinge = new T.Group(); hinge.position.set(0, 0, .004); g.add(hinge);
  const dec = new T.Mesh(new T.PlaneGeometry(.4, .56), new T.MeshStandardMaterial({ map: calendarTex('DISEMBER 2026'), roughness: .8 })); dec.position.set(0, -.28, 0); hinge.add(dec);
  const back = new T.Mesh(new T.PlaneGeometry(.4, .56), softMat(0xeeeae0, { roughness: .9 })); back.rotation.y = PI; back.position.set(0, -.28, -.0005); hinge.add(back);
  g.add(sbox(.42, .025, .01, 0x8a8a8a, 0, .005, .006)); return hinge; }

// ---------------- sheep (Najdi: black body, white head, long drooping ears, Roman nose, fat tail) ----------------
const _wool = {}; function sheep(seed = 1, o = {}) {
  const r = rng(seed), g = new T.Group(), dark = o.white ? 0xe8e0d0 : [0x1e1a18, 0x2a2420, 0x16130f][seed % 3], WOOL = softMat(dark, { roughness: 1 }), HEAD = softMat(o.white ? 0xd8cfc0 : 0xf2ece2, { roughness: .85 });
  const body = new T.Mesh(new T.SphereGeometry(.3, 24, 16), WOOL); body.scale.set(1.45, .95, 1); body.position.y = .55; body.castShadow = true; g.add(body);
  for (let i = 0; i < 9; i++) { const b = new T.Mesh(new T.SphereGeometry(.12 + r() * .05, 12, 10), WOOL); b.position.set((r() - .5) * .62, .55 + (r() - .2) * .26, (r() - .5) * .4); b.castShadow = true; g.add(b); }
  const tail = new T.Mesh(new T.SphereGeometry(.13, 14, 10), WOOL); tail.position.set(-.45, .5, 0); tail.scale.set(.8, 1.1, 1); g.add(tail);
  const neck = new T.Group(); neck.position.set(.36, .66, 0); g.add(neck); g.neck = neck;
  const nk = new T.Mesh(new T.CylinderGeometry(.09, .12, .26, 14), WOOL); nk.rotation.z = -1.0; nk.position.set(.06, .04, 0); neck.add(nk);
  const head = new T.Group(); head.position.set(.17, .1, 0); neck.add(head);
  const sk = new T.Mesh(new T.SphereGeometry(.1, 18, 14), HEAD); sk.scale.set(1.5, .95, .82); sk.position.x = .06; sk.castShadow = true; head.add(sk);
  const nose = new T.Mesh(new T.SphereGeometry(.07, 14, 10), HEAD); nose.position.set(.17, -.03, 0); nose.scale.set(1, 1.05, .9); head.add(nose);
  const mu = new T.Mesh(new T.SphereGeometry(.02, 8, 6), softMat(0x3a2a2a)); mu.position.set(.235, -.03, 0); head.add(mu);
  for (const s of [-1, 1]) { const ear = new T.Mesh(new T.CapsuleGeometry(.03, .14, 4, 10), HEAD); ear.position.set(-.02, -.02, s * .085); ear.rotation.set(s * .5, 0, .35); ear.scale.z = .5; head.add(ear);
    const eye = new T.Mesh(new T.SphereGeometry(.014, 8, 6), softMat(0x120c08, { roughness: .3 })); eye.position.set(.08, .03, s * .075); head.add(eye); }
  const LEG = softMat(o.white ? 0xd8d0c0 : 0xe6ded0, { roughness: .9 }); g.legs = [];
  [[.24, .13], [.24, -.13], [-.26, .13], [-.26, -.13]].forEach(([x, z]) => { const l = new T.Group(); l.position.set(x, .42, z); g.add(l); const m = new T.Mesh(new T.CylinderGeometry(.035, .028, .42, 10), LEG); m.position.y = -.21; m.castShadow = true; l.add(m);
    const hf = new T.Mesh(new T.CylinderGeometry(.03, .034, .04, 10), softMat(0x2a2420)); hf.position.y = -.42; l.add(hf); g.legs.push(l); });
  g.ph = r() * 9; g.graze = o.graze ?? .5;
  g.anim = t => { const a = t * .8 + g.ph, down = g.graze > 0 ? smooth(.5 + .5 * Math.sin(a * .45)) * g.graze : 0;
    neck.rotation.z = -.15 - 1.05 * down; head.rotation.z = -.2 * down + .06 * Math.sin(a * 3) * (1 - down); head.rotation.y = .25 * Math.sin(a * .6) * (1 - down); body.position.y = .55 + .006 * Math.sin(a * 1.7); };
  g.scale.setScalar(o.s ?? 1); return g; }
function herd(scene, spots, seed = 1, o = {}) { const list = spots.map(([x, z, ry, gz], i) => { const s = sheep(seed + i, Object.assign({ graze: gz }, o)); s.position.set(x, 0, z); s.rotation.y = ry; scene.add(s); return s; });
  addLife(scene, t => list.forEach(s => s.anim(t))); return list; }

// ---------------- desert acacia (flat umbrella crown), stone well, troughs, Nabataean cliffs ----------------
function acacia(seed = 3, s = 1) { const g = new T.Group(), r = rng(seed), bark = softMat(0x4a3628, { roughness: 1 }), leaf = softMat(0x55622e, { roughness: .95 }), leaf2 = softMat(0x6a7438, { roughness: .95 });
  const limb = (a, b, r0, r1) => { const d = b.clone().sub(a), m = new T.Mesh(new T.CylinderGeometry(r1, r0, d.length(), 10), bark); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); m.castShadow = true; g.add(m); };
  const base = V3(0, 0, 0), fork = V3(.15, 1.3, 0); limb(base, fork, .2, .15);
  const tops = [V3(-1.6, 2.9, .6), V3(1.9, 3.0, -.4), V3(.3, 3.2, 1.6), V3(.4, 3.05, -1.7), V3(-.9, 3.1, -1.1)];
  tops.forEach(tp => { const mid = fork.clone().lerp(tp, .55); mid.y += .15; limb(fork, mid, .13, .08); limb(mid, tp, .08, .035); });
  for (let i = 0; i < 26; i++) { const tp = tops[i % tops.length], m = new T.Mesh(new T.SphereGeometry(.9 + r() * .5, 14, 10), r() < .5 ? leaf : leaf2);
    m.position.set(tp.x + (r() - .5) * 1.5, tp.y + .25 + r() * .25, tp.z + (r() - .5) * 1.5); m.scale.set(1.3, .26 + r() * .1, 1.3); m.castShadow = true; m.receiveShadow = true; g.add(m); }
  g.scale.setScalar(s); return g; }
function stoneWell(scene, x, z) { const g = new T.Group(); g.position.set(x, 0, z); scene.add(g);
  const stone = PR.stoneHD('wellStone', ['#c9a47a', '#b8916a', '#d4b088', '#a8835e'], '#8a6a4c');
  const wall = new T.Mesh(new T.CylinderGeometry(.85, .9, .75, 40, 1, true), new T.MeshStandardMaterial({ map: texRep(stone, 4, .8), roughness: .95, side: T.DoubleSide })); wall.position.y = .375; wall.castShadow = wall.receiveShadow = true; g.add(wall);
  const rim = new T.Mesh(new T.TorusGeometry(.86, .09, 10, 40), new T.MeshStandardMaterial({ map: texRep(stone, 6, .5), roughness: .9 })); rim.rotation.x = PI / 2; rim.position.y = .76; rim.castShadow = true; g.add(rim);
  const water = new T.Mesh(new T.CircleGeometry(.8, 40), new T.MeshStandardMaterial({ color: 0x0c1a1e, roughness: .05, metalness: .4 })); water.rotation.x = -PI / 2; water.position.y = .25; g.add(water);
  const wood = softMat(0x6a4a30, { roughness: .9 });
  for (const s of [-1, 1]) { const p = new T.Mesh(new T.CylinderGeometry(.05, .06, 1.9, 10), wood); p.position.set(s * .95, .95, 0); p.rotation.z = s * -.08; p.castShadow = true; g.add(p); }
  const beam = new T.Mesh(new T.CylinderGeometry(.045, .045, 2.1, 10), wood); beam.rotation.z = PI / 2; beam.position.y = 1.82; beam.castShadow = true; g.add(beam);
  const pul = new T.Mesh(new T.TorusGeometry(.11, .03, 8, 20), wood); pul.position.set(0, 1.72, 0); g.add(pul);
  const rope = new T.Mesh(new T.CylinderGeometry(.008, .008, 1.1, 6), softMat(0xb89a6a)); rope.position.set(.11, 1.2, 0); g.add(rope);
  const bucket = new T.Mesh(new T.CylinderGeometry(.13, .1, .2, 16), softMat(0x5a3a22, { roughness: .7 })); bucket.position.set(.11, .6, 0); bucket.castShadow = true; g.add(bucket);
  const rope2 = new T.Mesh(new T.CylinderGeometry(.008, .008, .9, 6), softMat(0xb89a6a)); rope2.position.set(.55, 1.32, .2); rope2.rotation.z = .9; g.add(rope2);
  return g; }
function trough(scene, x, z, ry = 0, L = 1.6) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const st = PR.stoneHD('wellStone', ['#c9a47a', '#b8916a', '#d4b088', '#a8835e'], '#8a6a4c'), m = new T.MeshStandardMaterial({ map: texRep(st, L, .4), roughness: .95 });
  [[L, .36, .08, 0, .18, .2], [L, .36, .08, 0, .18, -.2], [.08, .36, .48, L / 2, .18, 0], [.08, .36, .48, -L / 2, .18, 0], [L, .08, .48, 0, .04, 0]].forEach(([w, h, d, px, py, pz]) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(px, py, pz); b.castShadow = b.receiveShadow = true; g.add(b); });
  const w = new T.Mesh(new T.PlaneGeometry(L - .08, .32), new T.MeshStandardMaterial({ color: 0x3a6a72, roughness: .05, metalness: .35, transparent: true, opacity: .85 })); w.rotation.x = -PI / 2; w.position.y = .3; g.add(w);
  return g; }
/** a rock-cut Nabataean tomb facade (stepped top, pilasters, doorway) painted on a canvas, for the cliff faces */
function nabFacadeTex(seed) { return canvasTex(512, 640, (g, w, h) => { const r = rng(seed); g.fillStyle = '#b5683e'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${90 + r() * 80},${40 + r() * 40},${20 + r() * 30},${.05 + r() * .12})`; g.fillRect(r() * w, r() * h, 2 + r() * 20, 1 + r() * 4); }
  const L = 96, R = w - 96, T0 = 150, B0 = h - 40; g.fillStyle = 'rgba(60,24,10,.28)'; g.fillRect(L - 10, T0 - 10, R - L + 20, B0 - T0 + 10);
  g.fillStyle = '#c4784a'; g.fillRect(L, T0, R - L, B0 - T0);
  for (let s = 0; s < 2; s++) for (let i = 0; i < 4; i++) { const sx = s ? R - 40 - i * 20 : L + i * 20, sy = T0 - 30 - i * 26; g.fillStyle = '#c4784a'; g.fillRect(sx, sy, 40, 30); g.fillStyle = 'rgba(60,24,10,.3)'; g.fillRect(sx, sy + 26, 40, 4); }
  g.fillStyle = 'rgba(60,24,10,.35)'; g.fillRect(L, T0 + 60, R - L, 10); g.fillRect(L, T0 + 92, R - L, 6);
  for (const x of [L + 14, R - 38]) { g.fillStyle = 'rgba(255,220,180,.12)'; g.fillRect(x, T0 + 100, 24, B0 - T0 - 100); g.fillStyle = 'rgba(60,24,10,.25)'; g.fillRect(x + 20, T0 + 100, 4, B0 - T0 - 100); }
  const dx = w / 2 - 54; g.fillStyle = 'rgba(60,24,10,.35)'; g.fillRect(dx - 12, T0 + 190, 132, 16); g.fillStyle = '#2a120a'; g.fillRect(dx, T0 + 210, 108, B0 - T0 - 210);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(dx, T0 + 210, 108, 20); }); }
function cliffs(scene, z0 = -42, light = 1) { const rock = softMat(0xa85a34, { roughness: 1, flatShading: true }), rock2 = softMat(0x94502e, { roughness: 1, flatShading: true }), r = rng(77);
  for (let i = 0; i < 16; i++) { const x = -60 + i * 8 + r() * 4, s = 5 + r() * 6, m = new T.Mesh(new T.IcosahedronGeometry(s, 1), i % 2 ? rock : rock2); m.position.set(x, s * .35, z0 - r() * 10); m.scale.set(1.2, .8 + r() * .7, .8); m.rotation.y = r() * 3; m.receiveShadow = true; scene.add(m); }
  [[-9, z0 + 4.8, 2.6, 1], [-3.5, z0 + 5.2, 3.2, 2], [6, z0 + 4.5, 2.4, 3], [12, z0 + 4.2, 2.8, 4]].forEach(([x, z, s, sd]) => { const f = new T.Mesh(new T.PlaneGeometry(s, s * 1.25), new T.MeshStandardMaterial({ map: nabFacadeTex(sd), roughness: 1 }));
    f.position.set(x, s * .62, z); scene.add(f); const back = new T.Mesh(new T.BoxGeometry(s * 1.3, s * 1.5, 3), rock); back.position.set(x, s * .7, z - 1.52); scene.add(back); }); }
function sandTex(base = '#d29a62') { return canvasTex(1024, 1024, (g, w, h) => { const r = rng(5); g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4000; i++) { const v = r(); g.fillStyle = v < .5 ? `rgba(120,70,30,${.04 + r() * .06})` : `rgba(255,230,190,${.04 + r() * .07})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
  g.strokeStyle = 'rgba(120,70,30,.10)'; g.lineWidth = 3; for (let i = 0; i < 70; i++) { const y = r() * h; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * .02 + i) * 7); g.stroke(); } }, [24, 24]); }
function skyDome(top, mid, bot, stars = false) { const t = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(.42, mid); gr.addColorStop(.52, bot); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const m = new T.Mesh(new T.SphereGeometry(180, 32, 16), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, depthWrite: false })); m.renderOrder = -1; return m; }
/** footprints in the sand along a path (pairs of soft dark prints) */
function footprints(scene, pts, step = .38, op = .5) { const tex = canvasTex(64, 128, (g) => { g.fillStyle = 'rgba(40,20,10,1)'; g.beginPath(); g.ellipse(32, 44, 16, 26, 0, 0, 2 * PI); g.fill(); g.beginPath(); g.ellipse(32, 98, 12, 18, 0, 0, 2 * PI); g.fill(); });
  const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, depthWrite: false }); const list = [];
  const curve = new T.CatmullRomCurve3(pts.map(p => V3(p[0], .015, p[1]))), L = curve.getLength(), n = Math.floor(L / step);
  for (let i = 0; i < n; i++) { const u = i / n, p = curve.getPointAt(u), d = curve.getTangentAt(u), side = i % 2 ? 1 : -1, nx = -d.z, nz = d.x;
    const m = new T.Mesh(new T.PlaneGeometry(.12, .24), mat); m.rotation.x = -PI / 2; m.rotation.z = Math.atan2(d.x, d.z) + PI; m.position.set(p.x + nx * .09 * side, .015 + i * .0001, p.z + nz * .09 * side); scene.add(m); list.push(m); }
  return list; }

const MD = { tree: [3.2, -7], well: [-3.0, -3.2], house: [5.5, -10] };
/** Madyan: the oasis below red sandstone ridges. mood: noon (hard white sun), night (moon, stars), dusk (orange, the house lit) */
function madyan(mood = 'noon') {
  const scene = new T.Scene(), night = mood === 'night', dusk = mood === 'dusk';
  const fogC = night ? 0x10142a : dusk ? 0xd88a5a : 0xf0d6ae; scene.fog = new T.Fog(fogC, night ? 16 : 24, night ? 70 : 110); scene.background = new T.Color(fogC);
  scene.add(night ? skyDome('#050816', '#121a3a', '#1c2240') : dusk ? skyDome('#3a4a7a', '#f0905a', '#f6b07a') : skyDome('#6aa0d8', '#e8dcc0', '#f2dcb4'));
  const hemi = new T.HemisphereLight(night ? 0x6a7ab8 : dusk ? 0xffb488 : 0xfff2dc, night ? 0x1a1420 : 0x8a5a3a, night ? .75 : dusk ? .7 : .85); scene.add(hemi);
  const sun = new T.DirectionalLight(night ? 0x9ab0ff : dusk ? 0xff8a4a : 0xfff0d8, night ? 1.0 : dusk ? 2.8 : 3.6);
  sun.intensity = night ? 1.7 : sun.intensity; sun.position.set(night ? -8 : dusk ? -16 : -4, night ? 12 : dusk ? 4.5 : 16, night ? -10 : dusk ? -14 : 2); sun.target.position.set(1, 0, -5); scene.add(sun, sun.target); scene.sun = sun;
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 4; const sc = sun.shadow.camera; sc.left = -12; sc.right = 12; sc.top = 12; sc.bottom = -12; sc.near = 1; sc.far = 60;
  const ground = new T.Mesh(new T.PlaneGeometry(240, 240), new T.MeshStandardMaterial({ map: sandTex(night ? '#8a6a52' : '#d49c64'), roughness: 1 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; scene.add(ground);
  const dm = softMat(night ? 0x7a5c46 : 0xcf9660, { roughness: 1 }); [[-22, -26, 12, .2], [24, -30, 14, .18], [-40, -14, 10, .22], [36, -12, 9, .2], [-8, 14, 9, .12], [18, 16, 11, .14]].forEach(([x, z, s, h]) => { const d = new T.Mesh(new T.SphereGeometry(s, 48, 24), dm); d.position.set(x, -s * (1 - h), z); d.scale.set(1.6, 1, 1); d.receiveShadow = true; scene.add(d); });
  cliffs(scene, -46);
  // the oasis: date palms behind the well, scrub, scattered rocks
  [[-7, -9, 6.2], [-8.5, -11, 5.4], [-5.2, -12.5, 6.8], [-11, -8, 5], [9, -16, 6], [11, -14, 5.2], [-2, -15, 5.8]].forEach(([x, z, h], i) => scene.add(datePalm(x, z, h, 30 + i)));
  const r = rng(21), rk = softMat(0x8a5a3a, { roughness: 1, flatShading: true }), sh = softMat(0x6a6a34, { roughness: 1 });
  for (let i = 0; i < 40; i++) { const x = (r() - .5) * 36, z = -2 - r() * 22; if (Math.hypot(x - MD.tree[0], z - MD.tree[1]) < 3 || Math.hypot(x - MD.well[0], z - MD.well[1]) < 2.4) continue;
    const m = new T.Mesh(new T.IcosahedronGeometry(.12 + r() * .3, 0), rk); m.position.set(x, .05, z); m.rotation.set(r() * 3, r() * 3, 0); m.castShadow = true; scene.add(m);
    if (r() < .5) { const b = new T.Mesh(new T.SphereGeometry(.2 + r() * .25, 10, 8), sh); b.position.set(x + .6, .1, z + .3); b.scale.y = .55; b.castShadow = true; scene.add(b); } }
  const tree = acacia(3, 1.05); tree.position.set(MD.tree[0], 0, MD.tree[1]); scene.add(tree); scene.tree = tree;
  stoneWell(scene, MD.well[0], MD.well[1]); trough(scene, MD.well[0] + 1.6, MD.well[1] + .6, .5); trough(scene, MD.well[0] - 1.4, MD.well[1] + .9, -.6, 1.3);
  scene.sheep = herd(scene, [[-1.0, -1.9, -2.6, .9], [-.6, -2.6, -2.8, .9], [-.8, -3.4, 2.9, .2], [-4.2, -1.6, -.9, .9], [-4.9, -2.4, -1.2, .6], [-1.8, -.8, -2.2, .5], [.6, -3.8, 2.5, .8], [-5.6, -.6, -.4, .7], [1.2, -1.4, -2.0, .4], [-3.1, -5.2, 1.6, .6]], 3);
  if (dusk) madyanHouse(scene, night);
  if (night) { const sp = []; for (let i = 0; i < 1400; i++) { const a = r() * 2 * PI, e = .08 + r() * 1.3, R = 150; sp.push(Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, Math.sin(a) * Math.cos(e) * R); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); scene.add(new T.Points(sg, new T.PointsMaterial({ color: 0xf6f0dd, size: .5, fog: false, sizeAttenuation: true })));
    const cres = canvasTex(256, 256, (g) => { g.fillStyle = '#fff4d4'; g.beginPath(); g.arc(128, 128, 90, 0, 2 * PI); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(160, 108, 84, 0, 2 * PI); g.fill(); });
    const moon = new T.Sprite(new T.SpriteMaterial({ map: cres, fog: false, transparent: true })); moon.scale.setScalar(9); moon.position.set(34, 36, -90); scene.add(moon); const mh = glowSprite(34, '255,236,200', .3); mh.position.copy(moon.position); scene.add(mh);
    goldDust(scene, 120, [1, 1.6, -5], [8, 3, 8], 0xffe8c0, .04, 9); }
  else goldDust(scene, 140, [0, 1.4, -4], [10, 2.5, 8], dusk ? 0xffc890 : 0xfff2d8, .03, 9);
  return metalEnv(scene, .6); }
/** a mudbrick house at the edge of the oasis: plaster walls, palm-trunk roof beams, a lit doorway, a lantern, a mat with two cups, two pairs of sandals, a sheep pen */
function madyanHouse(scene, night) { const [HX, HZ] = MD.house, g = new T.Group(); g.position.set(HX, 0, HZ); g.rotation.y = -.35; scene.add(g); scene.house = g;
  const pl = PR.plasterHD('mudbrick', '#c49a6c'), wm = new T.MeshStandardMaterial({ map: texRep(pl, 1.5, 1), roughness: 1, color: 0xe8d0b0 });
  const wb = (w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), wm); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); };
  wb(4.2, 2.6, .3, 0, 1.3, -1.5); wb(.3, 2.6, 3, -2.1, 1.3, 0); wb(.3, 2.6, 3, 2.1, 1.3, 0);
  wb(1.6, 2.6, .3, -1.3, 1.3, 1.5); wb(1.6, 2.6, .3, 1.3, 1.3, 1.5); wb(1.0, .7, .3, 0, 2.25, 1.5);   // front wall with the doorway (1.0 x 1.9)
  wb(4.5, .18, 3.4, 0, 2.66, 0); const beam = softMat(0x5a4028, { roughness: 1 });
  for (let i = 0; i < 7; i++) { const b = new T.Mesh(new T.CylinderGeometry(.07, .07, .5, 8), beam); b.rotation.x = PI / 2; b.position.set(-1.9 + i * .63, 2.5, 1.8); b.castShadow = true; g.add(b); }
  // windows (small, lit) and the doorway, glowing warm from the oil lamp inside
  const glowM = new T.MeshBasicMaterial({ color: 0xffb860, fog: false }), inner = new T.MeshBasicMaterial({ color: 0xff9a40, fog: false });
  const dw = new T.Mesh(new T.PlaneGeometry(1.0, 1.9), inner); dw.position.set(0, .95, 1.36); g.add(dw);
  [[-1.3, 1.6], [1.3, 1.6]].forEach(([x, y]) => { const w = new T.Mesh(new T.PlaneGeometry(.42, .34), glowM); w.position.set(x, y, 1.66); g.add(w); const f = new T.Mesh(new T.BoxGeometry(.5, .05, .1), beam); f.position.set(x, y - .2, 1.68); g.add(f); });
  const inL = new T.PointLight(0xffa050, night ? 5 : 3.5, 6, 1.4); inL.position.set(0, 1.2, 2.2); g.add(inL);
  // lantern by the door
  const lan = new T.Group(); lan.position.set(.78, 1.95, 1.78); g.add(lan); lan.add(new T.Mesh(new T.CylinderGeometry(.008, .008, .2, 6), softMat(0x2a2420))); lan.children[0].position.y = .1;
  const lb = new T.Mesh(new T.CylinderGeometry(.07, .09, .18, 8), new T.MeshStandardMaterial({ color: 0xffd090, emissive: 0xffa040, emissiveIntensity: 2.4, transparent: true, opacity: .9 })); lan.add(lb);
  const lanL = new T.PointLight(0xffb060, night ? 2.6 : 1.8, 4, 1.6); lan.add(lanL); scene.lantern = lan;
  addLife(scene, t => { const f = .9 + .1 * Math.sin(t * 13) * Math.sin(t * 7.3); inL.intensity = (night ? 5 : 3.5) * f; lanL.intensity = (night ? 2.6 : 1.8) * f; });
  // a woven mat by the door with two clay cups and a jug; two pairs of sandals at the threshold
  const mat = new T.Mesh(new T.PlaneGeometry(1.3, .8), new T.MeshStandardMaterial({ map: canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#b88a4a'; c.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 8) { c.fillStyle = i % 16 ? '#a07440' : '#c89a58'; c.fillRect(i, 0, 4, h); } c.strokeStyle = '#7a3a22'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); }), roughness: 1 }));
  mat.rotation.x = -PI / 2; mat.position.set(-1.1, .01, 2.4); g.add(mat);
  const clay = softMat(0xa8603a, { roughness: .8 }); [[-1.35, 2.35], [-1.0, 2.5]].forEach(([x, z]) => { const c = new T.Mesh(new T.CylinderGeometry(.05, .04, .09, 14), clay); c.position.set(x, .055, z); c.castShadow = true; g.add(c); });
  const jug = new T.Mesh(new T.SphereGeometry(.12, 16, 12), clay); jug.position.set(-.7, .12, 2.3); jug.scale.y = 1.2; g.add(jug); const jn = new T.Mesh(new T.CylinderGeometry(.04, .06, .1, 12), clay); jn.position.set(-.7, .27, 2.3); g.add(jn);
  const sand = softMat(0x6a4024, { roughness: .9 }), sand2 = softMat(0x8a5a3a, { roughness: .9 });
  [[-.22, 1.95, sand, .27], [-.08, 1.97, sand, .27], [.12, 1.92, sand2, .23], [.24, 1.94, sand2, .23]].forEach(([x, z, m, L]) => { const s = new T.Mesh(new T.BoxGeometry(.09, .02, L), m); s.position.set(x, .012, z); s.rotation.y = x * .4; g.add(s); });
  // the sheep pen beside the house: a ring of low stones and palm-rib fencing, the flock inside
  const pen = new T.Group(); pen.position.set(-4.3, 0, .6); g.add(pen); const rk = softMat(0x9a6a44, { roughness: 1, flatShading: true });
  for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * PI; if (a > .1 && a < .55) continue; const m = new T.Mesh(new T.IcosahedronGeometry(.16, 0), rk); m.position.set(Math.cos(a) * 1.9, .12, Math.sin(a) * 1.5); m.castShadow = true; pen.add(m);
    const st = new T.Mesh(new T.CylinderGeometry(.025, .03, .95, 6), beam); st.position.set(Math.cos(a) * 1.9, .48, Math.sin(a) * 1.5); st.rotation.z = Math.sin(i * 7) * .06; pen.add(st); }
  for (const y of [.45, .8]) { const ring = new T.Mesh(new T.TorusGeometry(1, .015, 6, 64, 2 * PI - .45), beam); ring.rotation.x = PI / 2; ring.rotation.z = .55; ring.scale.set(1.9, 1.5, 1); ring.position.y = y; pen.add(ring); }
  const ps = herd(scene, [[-.6, -.4, .4, .7], [.5, .3, 2.2, .5], [-.2, .7, -1.2, .8], [.8, -.5, 1.0, .3], [-.9, .4, 2.8, .6], [.1, -.8, -.4, .9]], 31);
  ps.forEach(s => { scene.remove(s); pen.add(s); s.scale.setScalar(.9); }); scene.penSheep = ps; scene.pen = pen;
  return g; }

// ---------------- Egypt at night: the pyramids far behind, one line of footprints heading away from them ----------------
function egyptNight() { const scene = dunes(); scene.traverse(o => { if (o.isDirectionalLight) { o.intensity = 2.4; o.castShadow = true; o.shadow.mapSize.set(2048, 2048); const c = o.shadow.camera; c.left = -10; c.right = 10; c.top = 10; c.bottom = -10; } });
  scene.children.filter(o => o.isMesh && o.geometry.type === 'PlaneGeometry').forEach(o => { o.material = new T.MeshStandardMaterial({ map: sandTex('#9a7c60'), roughness: 1 }); o.receiveShadow = true; });
  const pm = softMat(0x4a4058, { roughness: 1, flatShading: true }), pm2 = softMat(0x3a3448, { roughness: 1, flatShading: true });
  [[-10, -62, 14], [6, -70, 17], [20, -64, 9]].forEach(([x, z, s], i) => { const p = new T.Mesh(new T.ConeGeometry(s, s * .95, 4), i % 2 ? pm2 : pm); p.position.set(x, s * .47, z); p.rotation.y = PI / 4 + i * .1; scene.add(p); });
  const glow = glowSprite(60, '255,170,110', .14); glow.position.set(4, 2, -72); scene.add(glow);
  scene.prints = footprints(scene, [[1.5, -40], [.8, -24], [-.6, -12], [.3, -4], [-.2, 2], [.4, 6]], .42, .8);
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity *= 1.6; }); const fill = new T.PointLight(0xa8b8ff, 3, 14, 1.2); fill.position.set(2, 3, 3); scene.add(fill);
  // wind: sand blown low over the ground
  const r = rng(8), N = 260, pos = new Float32Array(N * 3), base = []; for (let i = 0; i < N; i++) base.push([(r() - .5) * 16, r() * .5, -r() * 30, r()]);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
  const pts = new T.Points(g, new T.PointsMaterial({ color: 0xd8c0a0, size: .05, map: softTex(), transparent: true, opacity: .55, depthWrite: false })); pts.frustumCulled = false; scene.add(pts);
  addLife(scene, t => { base.forEach((b, i) => { pos[i * 3] = ((b[0] + t * (2.4 + b[3] * 1.8) + 8) % 16) - 8; pos[i * 3 + 1] = b[1] + .08 * Math.sin(t * 3 + i); pos[i * 3 + 2] = b[2]; }); g.attributes.position.needsUpdate = true; });
  return scene; }
