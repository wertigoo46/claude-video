// =====================================================================================
// SPECIAL JUMAAT: Doa Nabi Musa (Surah Al-Qasas: 24), the first Friday of 2027
// The prophet is never shown: his story is told through footprints, an empty shade, the well of Madyan, its flock and a lit house.
// The practice is shown through Amir, an ordinary young man in a small city flat.
// =====================================================================================
const AYAH = ['رَبِّ', 'إِنِّي لِمَا أَنْزَلْتَ إِلَيَّ', 'مِنْ خَيْرٍ فَقِيرٌ'];
const TRANSLIT = ['Rabbi,', 'inni lima anzalta ilayya', 'min khairin faqir.'];
const SUN_ASAR = 0xffc27a, SUN_SET = 0xff8a4a;
const softMat = (c, o = {}) => K.mat(c, Object.assign({ flatShading: false }, o));
const smesh = (g, c, x, y, z, o) => K.mesh(g, softMat(c, o), x, y, z);
/** a box that keeps hard faces but soft edges (the high-poly patch rounds them), smooth shaded */
const sbox = (w, h, d, c, x, y, z, o) => smesh(new T.BoxGeometry(w, h, d), c, x, y, z, o);
const scyl = (rt, rb, h, c, x, y, z, seg = 32, o) => smesh(new T.CylinderGeometry(rt, rb, h, seg), c, x, y, z, o);
/** additive light shaft: a long soft-edged quad from a to b */
function shaftTex() { return canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h); const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(.15, 'rgba(0,0,0,1)'); v.addColorStop(.8, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = v; g.fillRect(0, 0, w, h); }); }
let _shT; function shaft(from, to, width, col = 0xffd9a0, op = .18) {
  _shT = _shT || shaftTex(); const a = V3(...from), b = V3(...to), len = a.distanceTo(b);
  const m = new T.Mesh(new T.PlaneGeometry(width, len), new T.MeshBasicMaterial({ map: _shT, color: col, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }));
  m.position.copy(a).add(b).multiplyScalar(.5); m.lookAt(b); m.rotateX(PI / 2); m.userData.op = op; m.castShadow = m.receiveShadow = false; return m;
}
/** pointed (Moorish) arch outline as a THREE.Shape: width w, straight sides up to h0, apex at h */
function archShape(w, h0, h, hole) { const s = hole ? new T.Path() : new T.Shape(), x = w / 2;
  s.moveTo(-x, 0); s.lineTo(-x, h0); s.quadraticCurveTo(-x, h0 + (h - h0) * .75, 0, h); s.quadraticCurveTo(x, h0 + (h - h0) * .75, x, h0); s.lineTo(x, 0); s.lineTo(-x, 0); return s; }
function archPanel(w, h0, h, col, o = {}) { const g = new T.ShapeGeometry(archShape(w, h0, h), 24); const m = new T.Mesh(g, o.basic ? new T.MeshBasicMaterial({ color: col, fog: o.fog ?? true }) : softMat(col, o)); return m; }
/** a frame of an arch: outer arch minus inner arch, extruded with a soft bevel */
function archFrame(w, h0, h, t, d, col, o = {}) { const s = archShape(w + 2 * t, h0, h + t); s.holes.push(archShape(w, h0, h, true));
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: .01, bevelSize: .01, bevelSegments: 3, curveSegments: 24 }); g.translate(0, 0, -d / 2); return new T.Mesh(g, softMat(col, o)); }
/** onion dome: lathe profile, radius r, height h */
function onionDome(r, h, col, o = {}) { const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40, y = u * h;
    const rad = u < .55 ? r * (1 + .12 * Math.sin(u / .55 * PI)) * Math.cos(Math.max(0, u - .35) * 1.6) : r * 1.02 * Math.pow(Math.max(0, 1 - (u - .55) / .45), 1.25) * (1 + .25 * Math.max(0, .75 - u)); pts.push(new T.Vector2(Math.max(.001, rad), y)); }
  const m = new T.Mesh(new T.LatheGeometry(pts, 64), softMat(col, o)); m.castShadow = m.receiveShadow = true; return m; }
function crescent(s, col = 0xe8c060) { const g = new T.Group(); g.add(scyl(.02 * s, .02 * s, .5 * s, col, 0, .25 * s, 0, 12, { metalness: .7, roughness: .3 }));
  const tor = smesh(new T.TorusGeometry(.12 * s, .025 * s, 10, 32, PI * 1.45), col, 0, .62 * s, 0, { metalness: .7, roughness: .3 }); tor.rotation.z = PI * .78; g.add(tor);
  g.add(smesh(new T.SphereGeometry(.05 * s, 16, 12), col, 0, .42 * s, 0, { metalness: .7, roughness: .3 })); return g; }
/** soft wavy curtain: a plane with folds, w x h, hanging from its top edge */
function curtain(w, h, col, folds = 6, amp = .05) { const g = new T.PlaneGeometry(w, h, 48, 8), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin((x / w + .5) * folds * 2 * PI) * amp); } g.computeVertexNormals(); g.translate(0, -h / 2, 0);
  const m = new T.Mesh(g, softMat(col, { side: T.DoubleSide, roughness: .95 })); m.castShadow = m.receiveShadow = true; m.base = Float32Array.from(p.array); m.w = w; m.folds = folds; m.amp = amp;
  m.sway = (t, a = 1) => { for (let i = 0; i < p.count; i++) { const x = m.base[i * 3], y = m.base[i * 3 + 1], d = clamp(-y / h); p.setZ(i, Math.sin((x / w + .5) * folds * 2 * PI + Math.sin(t * .7) * .3 * d * a) * amp + Math.sin(t * 1.3 + x * 3) * .03 * d * a); }
    p.needsUpdate = true; g.computeVertexNormals(); }; return m; }
/** a slow flock of birds (dark Vs) */
function flock(scene, n, c, spread, seed = 4, col = 0x2a2420) { const r = rng(seed), gs = []; const m = softMat(col, { side: T.DoubleSide });
  for (let i = 0; i < n; i++) { const b = new T.Group(); const wl = new T.Mesh(new T.PlaneGeometry(.5, .12), m), wr = wl.clone(); wl.position.x = -.25; wr.position.x = .25; const pl = new T.Group(), pr = new T.Group(); pl.add(wl); pr.add(wr); b.add(pl, pr);
    b.o = [r() * 9, (r() - .5) * spread[0], (r() - .5) * spread[1], (r() - .5) * spread[2], .7 + r() * .6]; b.pl = pl; b.pr = pr; scene.add(b); gs.push(b); }
  addLife(scene, t => gs.forEach(b => { const [o, x, y, z, s] = b.o; b.position.set(c[0] + x + ((t * s * .9 + o * 3) % 30) - 15, c[1] + y + Math.sin(t * .6 + o) * .4, c[2] + z); b.scale.setScalar(s * .9);
    const f = Math.sin(t * 7 * s + o) * .55; b.pl.rotation.z = f; b.pr.rotation.z = -f; })); return gs; }

let _genv; function goldEnv() { if (_genv) return _genv;
  const tex = canvasTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8aa8d8'); gr.addColorStop(.4, '#ffe6c0'); gr.addColorStop(.5, '#d89a60'); gr.addColorStop(.56, '#5a3a24'); gr.addColorStop(1, '#1a120c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,250,235,.95)'; g.fillRect(0, 70, w, 16); for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(i * 170 + 80, 150, 26, 0, 2 * PI); g.fill(); } g.fillStyle = 'rgba(255,200,130,.7)'; g.fillRect(0, 300, w, 8); });
  tex.mapping = T.EquirectangularReflectionMapping; const pm = new T.PMREMGenerator(K.renderer); _genv = pm.fromEquirectangular(tex).texture; pm.dispose(); return _genv; }
/** give every metal in the scene something warm to reflect */
function metalEnv(scene, k = 1) { scene.traverse(m => { if (m.isMesh && m.material && m.material.isMeshStandardMaterial && m.material.metalness > .25) { m.material.envMap = goldEnv(); m.material.envMapIntensity = k; m.material.needsUpdate = true; } }); return scene; }

// ---------------- Amir: a young man, maroon baju melayu, black kopiah, kain pelikat ----------------
function amir() {
  const p = abahN(); p.armOut = () => p.sarong.visible ? .2 : 0; p.parts.head.children[2].receiveShadow = false;
  p.traverse(o => { if (!o.isMesh || !o.material || !o.material.color) return; const h = o.material.color.getHex();
    if (h === 0x2f8f7f) { o.material = o.material.clone(); o.material.color.set(0x7c2c3a); }
    else if (h === 0x24786a) { o.material = o.material.clone(); o.material.color.set(0x5a1c28); }
    else if (h === 0xd8d8d8) { if (o.geometry && o.geometry.type === 'CapsuleGeometry') o.visible = false; else { o.material = o.material.clone(); o.material.color.set(0x1a1512); } } });
  const SC = .85; p.scale.setScalar(SC); const m0 = p.mode; p.mode = md => { m0(md); p.baseY *= SC; }; p.mode('stand');
  p.parts.head.children.filter(o => o.geometry && o.geometry.type === 'CylinderGeometry' && o.position.y > .45).forEach(o => { o.scale.y = .8; o.position.y = .47; });
  p.name = 'Amir'; return p;
}
/** abahSila with the arms kept clear of the torso (the stock pose lets the upper arms sink into the baju) */
function silaA(p, T0, r = 0) { abahSila(p, T0, r); const o = .14 + .14 * smooth(r); p.parts.armL.rotation.z -= o; p.parts.armR.rotation.z += o; }
/** sitting sila on the sejadah, hands raised in doa (r 0..1), head bowed a little */
function doaA(p, T0, r = 1, head = .16, eyes = true) { silaA(p, T0, r); p.parts.head.rotation.x = head + Math.sin(T0 * .7) * .01; if (eyes) p.parts.eyes.forEach(e => e.scale.y = .22); }
/** tasbih: a loop of beads */
function tasbih() { const g = new T.Group(), m = softMat(0x6a3a1e, { roughness: .4 }); for (let i = 0; i < 33; i++) { const a = i / 33 * 2 * PI; const b = new T.Mesh(new T.SphereGeometry(.009, 12, 8), m); b.position.set(Math.cos(a) * .055, 0, Math.sin(a) * .09 - .07); g.add(b); }
  const t = new T.Mesh(new T.CylinderGeometry(.006, .01, .04, 12), softMat(0xd8b04a, { metalness: .6, roughness: .35 })); t.position.set(0, 0, -.18); t.rotation.x = PI / 2; g.add(t); return g; }

// ---------------- the flat: a small city flat, 6 x 6 m; window on the back wall, front door on the left ----------------
function woodTex(base = '#a87850') { return canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(9);
  for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(${60 + r() * 40},${35 + r() * 25},${15 + r() * 15},${.12 + r() * .12})`; g.fillRect(0, i * 64, w, 64); g.fillStyle = 'rgba(40,22,10,.35)'; g.fillRect(0, i * 64, w, 2);
    const off = r() * w; g.fillRect(off, i * 64, 2, 64); }
  for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(70,40,18,${.05 + r() * .08})`; g.lineWidth = 1; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + (r() - .5) * 8, w * .6, y + (r() - .5) * 8, w, y + (r() - .5) * 6); g.stroke(); } }, [3, 3]); }
function skylineTex(mood) { return canvasTex(2048, 1024, (g, w, h) => {
  const sky = { night: ['#0b1230', '#1c2a5a', '#3a3a6a'], asar: ['#7fb2e2', '#cfe0ee', '#ffe2b0'], sunset: ['#3d3a78', '#c86a7a', '#ffb060'] }[mood];
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, sky[0]); gr.addColorStop(.55, sky[1]); gr.addColorStop(.85, sky[2]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (mood === 'sunset') { const sg = g.createRadialGradient(w * .62, h * .7, 0, w * .62, h * .7, 260); sg.addColorStop(0, 'rgba(255,240,200,1)'); sg.addColorStop(.12, 'rgba(255,214,140,.95)'); sg.addColorStop(1, 'rgba(255,150,80,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h); }
  if (mood === 'asar') { const sg = g.createRadialGradient(w * .7, h * .35, 0, w * .7, h * .35, 380); sg.addColorStop(0, 'rgba(255,250,230,.95)'); sg.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h); }
  if (mood === 'night') { const r = rng(3); for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(255,255,240,${.3 + r() * .6})`; g.fillRect(r() * w, r() * h * .55, 2, 2); } }
  // far skyline layers
  const layer = (seed, base, col, hmin, hmax, lit) => { const r = rng(seed); let x = -20; while (x < w) { const bw = 40 + r() * 110, bh = hmin + r() * (hmax - hmin); g.fillStyle = col; g.fillRect(x, base - bh, bw, bh + 400);
      if (lit) for (let yy = base - bh + 14; yy < base - 10; yy += 18) for (let xx = x + 8; xx < x + bw - 8; xx += 14) if (r() < lit) { g.fillStyle = mood === 'night' ? `rgba(255,${200 + r() * 40},${120 + r() * 60},${.6 + r() * .4})` : 'rgba(255,240,210,.35)'; g.fillRect(xx, yy, 6, 8); g.fillStyle = col; }
      x += bw + 4 + r() * 10; } };
  const far = { night: '#1a2248', asar: '#9fb2c6', sunset: '#7a5a78' }[mood], mid = { night: '#121834', asar: '#7d8fa2', sunset: '#553e5c' }[mood], near = { night: '#0b0f22', asar: '#5f6e80', sunset: '#3a2a40' }[mood];
  layer(11, h * .8, far, 60, 220, mood === 'night' ? .18 : 0);
  // the masjid on the skyline: dome and two minarets
  g.fillStyle = mid; const mx = w * .3, my = h * .8; g.beginPath(); g.ellipse(mx, my - 150, 70, 80, 0, PI, 0); g.fill(); g.fillRect(mx - 90, my - 150, 180, 160); g.fillRect(mx - 150, my - 330, 18, 340); g.fillRect(mx + 132, my - 330, 18, 340);
  g.beginPath(); g.moveTo(mx - 152, my - 330); g.lineTo(mx - 141, my - 370); g.lineTo(mx - 130, my - 330); g.fill(); g.beginPath(); g.moveTo(mx + 130, my - 330); g.lineTo(mx + 141, my - 370); g.lineTo(mx + 152, my - 330); g.fill();
  g.fillRect(mx - 2, my - 262, 4, 34);
  layer(23, h * .86, mid, 40, 160, mood === 'night' ? .3 : 0); layer(37, h * .95, near, 30, 120, mood === 'night' ? .35 : 0);
}); }
function wallClockTex() { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  t.set = (hh, mm) => { g.fillStyle = '#f6f2ea'; g.beginPath(); g.arc(128, 128, 124, 0, 2 * PI); g.fill(); g.strokeStyle = '#2a2a2e'; g.lineWidth = 10; g.stroke();
    g.fillStyle = '#2a2a2e'; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; g.save(); g.translate(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); g.rotate(a); g.fillRect(-3, -10, 6, i % 3 ? 12 : 20); g.restore(); }
    const hand = (a, l, wd, c) => { g.save(); g.translate(128, 128); g.rotate(a); g.fillStyle = c; g.beginPath(); g.roundRect(-wd / 2, -l, wd, l + 14, wd / 2); g.fill(); g.restore(); };
    hand((hh % 12 + mm / 60) / 12 * 2 * PI, 58, 10, '#1c1c20'); hand(mm / 60 * 2 * PI, 88, 7, '#1c1c20'); g.fillStyle = '#c0302a'; g.beginPath(); g.arc(128, 128, 8, 0, 2 * PI); g.fill(); t.needsUpdate = true; };
  t.set(10, 10); return t; }
function calendarTex(month = 'JANUARI 2027') { return canvasTex(400, 560, (g, w, h) => { const jan = month.startsWith('JAN'); g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); g.fillStyle = jan ? '#1f6a4a' : '#c0302a'; g.fillRect(0, 0, w, 96);
  g.fillStyle = '#fff'; g.font = '800 38px Inter, Arial'; g.textAlign = 'center'; g.fillText(month, w / 2, 62); g.fillStyle = '#4a4a50'; g.font = '700 18px Inter, Arial';
  ['I', 'S', 'R', 'K', 'J', 'S', 'A'].forEach((d, i) => { g.fillStyle = i === 4 ? '#1f6a4a' : '#4a4a50'; g.fillText(d, 36 + i * 54, 132); }); g.font = '600 26px Inter, Arial';
  const off = jan ? 3 : 1;
  for (let d = 1; d <= 31; d++) { const c = (d + off) % 7, r = Math.floor((d + off) / 7); const x = 36 + c * 54, y = 180 + r * 66; g.fillStyle = jan ? (c === 4 ? '#1f6a4a' : '#2a2a30') : '#b0b0b6'; g.fillText(String(d), x, y);
    if (!jan) { g.strokeStyle = 'rgba(192,48,42,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 16, y - 18); g.lineTo(x + 16, y + 6); g.stroke(); }
    if (jan && d === 1) { g.strokeStyle = '#c89a2a'; g.lineWidth = 5; g.beginPath(); g.arc(x, y - 9, 25, 0, 2 * PI); g.stroke(); g.font = '700 13px Inter, Arial'; g.fillStyle = '#c89a2a'; g.fillText('JUMAAT', x, y + 22); g.font = '600 26px Inter, Arial'; } } }); }
function walletTex() { return canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#3a2416'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6a4a30'; g.setLineDash([6, 5]); g.lineWidth = 3; g.strokeRect(10, 10, w - 20, h - 20); }); }
/** helmet + delivery box: a rider's day job, by the door */
function riderKit() { const g = new T.Group();
  const hm = smesh(new T.SphereGeometry(.15, 32, 20, 0, 2 * PI, 0, PI * .62), 0x1f6f8b, 0, .15, 0, { roughness: .35, metalness: .1 }); hm.scale.set(1, 1.05, 1.15); g.add(hm);
  const vis = smesh(new T.SphereGeometry(.152, 32, 16, -PI * .38, PI * .76, PI * .28, PI * .27), 0x101418, 0, .15, .004, { roughness: .05, metalness: .5 }); vis.scale.set(1, 1.05, 1.15); g.add(vis);
  g.add(scyl(.15, .15, .02, 0x14181c, 0, .065, 0, 32)); return g; }
function deliveryBox() { const g = new T.Group(); g.add(sbox(.44, .4, .38, 0xd8562a, 0, .2, 0, { roughness: .6 })); g.add(sbox(.46, .03, .4, 0xb8461f, 0, .41, 0));
  g.add(sbox(.3, .08, .002, 0xf6efe0, 0, .25, .191)); for (const x of [-.18, .18]) g.add(sbox(.025, .3, .02, 0x2a2a2e, x, .55, -.17)); g.add(sbox(.38, .025, .02, 0x2a2a2e, 0, .7, -.17)); return g; }
function plant(h = 1) { const g = new T.Group(); g.add(scyl(.16, .12, .3, 0xe8e2d6, 0, .15, 0, 32, { roughness: .6 })); g.add(scyl(.15, .15, .02, 0x3a2a1e, 0, .29, 0));
  const r = rng(Math.round(h * 100)); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI + r(), l = .35 + r() * .3 * h; const st = new T.Group(); st.position.y = .3; st.rotation.set(Math.cos(a) * .6, 0, Math.sin(a) * .6); g.add(st);
    st.add(scyl(.008, .01, l, 0x3a6a2a, 0, l / 2, 0, 8)); const lf = smesh(new T.SphereGeometry(.13, 24, 12), 0x3d7a3a, 0, l + .05, 0, { roughness: .7 }); lf.scale.set(1, .18, 1.5); lf.rotation.x = .5; st.add(lf); } return g; }
function frameArt(w, h, draw) { const g = new T.Group(); g.add(sbox(w + .06, h + .06, .03, 0x2a1e16)); const t = canvasTex(256, Math.round(256 * h / w), draw);
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: .8 })); m.position.z = .017; g.add(m); return g; }
const FL = { win: [0, -3], door: [-3, .6], man: [0, 0, -1.15], table: [1.3, 1.5] };
function flat(mood = 'asar') {
  const scene = new T.Scene(), night = mood === 'night', sunset = mood === 'sunset';
  scene.background = new T.Color(night ? 0x0c1022 : 0x302820); scene.fog = new T.Fog(night ? 0x0c1022 : 0xf0d8b0, 18, 40);
  const hemi = new T.HemisphereLight(night ? 0x6a7ab0 : 0xfff0dc, night ? 0x2a2028 : 0x6a4a30, night ? .62 : .75); scene.add(hemi);
  // sun through the window (low, warm); at night the cool city glow
  const sun = new T.DirectionalLight(night ? 0x6a80c0 : sunset ? SUN_SET : SUN_ASAR, night ? .35 : sunset ? 3.4 : 3.0); sun.position.set(night ? -2 : -1.6, night ? 4 : sunset ? 2.6 : 3.6, -9); sun.target.position.set(.4, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 7; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; const sc = sun.shadow.camera; sc.left = -5; sc.right = 5; sc.top = 5; sc.bottom = -5; sc.near = 1; sc.far = 30;
  scene.add(sun, sun.target); scene.sun = sun;
  const WALL = night ? 0xcfc4b0 : 0xeee2cc, wallM = softMat(WALL, { roughness: .95 });
  const floor = new T.Mesh(new T.PlaneGeometry(6, 6), new T.MeshStandardMaterial({ map: woodTex(), roughness: .55, metalness: .05 })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; scene.add(floor);
  const ceil = new T.Mesh(new T.PlaneGeometry(6, 6), softMat(0xf4efe6)); ceil.rotation.x = PI / 2; ceil.position.y = 2.9; scene.add(ceil);
  const wb = (w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), wallM); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  // back wall with the window opening (x -1.3..1.3, y .8..2.5)
  wb(1.7 + .02, 2.9, .2, -2.15, 1.45, -3.1); wb(1.7 + .02, 2.9, .2, 2.15, 1.45, -3.1); wb(2.6, .8, .2, 0, .4, -3.1); wb(2.6, .4, .2, 0, 2.7, -3.1);
  // left wall with the door opening (z .15..1.05, y 0..2.1), right wall, front wall
  wb(.2, 2.9, 3.15, -3.1, 1.45, -1.43); wb(.2, 2.9, 1.95, -3.1, 1.45, 2.03); wb(.2, .8, .9, -3.1, 2.5, .6);
  wb(.2, 2.9, 6.4, 3.1, 1.45, 0); wb(6.4, 2.9, .2, 0, 1.45, 3.1);
  scene.add(sbox(6, .1, .03, 0xd8ccb6, 0, .05, -2.99)); scene.add(sbox(.03, .1, 6, 0xd8ccb6, 2.99, .05, 0)); scene.add(sbox(.03, .1, 6, 0xd8ccb6, -2.99, .05, 0)); // skirting
  // window: frame, mullions, sill, glass, curtains, the city outside
  const WF = 0xf4f0e8; [[2.7, .07, 0, 2.53], [2.7, .07, 0, .77]].forEach(([w, h, x, y]) => scene.add(sbox(w, h, .14, WF, x, y, -3.03)));
  [-1.33, 0, 1.33].forEach(x => scene.add(sbox(.07, 1.76, .14, WF, x, 1.65, -3.03))); scene.add(sbox(2.9, .05, .3, 0xe8e0d0, 0, .77, -2.92));
  const glass = new T.Mesh(new T.PlaneGeometry(2.6, 1.7), new T.MeshStandardMaterial({ color: 0xbfd8e8, transparent: true, opacity: .1, roughness: .05, metalness: .3, depthWrite: false })); glass.position.set(0, 1.65, -3.05); scene.add(glass);
  const city = new T.Mesh(new T.PlaneGeometry(46, 23), new T.MeshBasicMaterial({ map: skylineTex(mood), fog: false })); city.position.set(2, 3.4, -24); scene.add(city);
  const rod = scyl(.012, .012, 3.6, 0xb89060, 0, 2.62, -2.86, 16, { metalness: .6, roughness: .3 }); rod.rotation.z = PI / 2; scene.add(rod);
  const cuL = curtain(.75, 2.0, night ? 0x6a7a8a : 0xd8c8a8, 5, .045), cuR = curtain(.75, 2.0, night ? 0x6a7a8a : 0xd8c8a8, 5, .045); cuL.position.set(-1.55, 2.6, -2.86); cuR.position.set(1.55, 2.6, -2.86); scene.add(cuL, cuR);
  const sheer = curtain(1.2, 1.9, 0xfff6ea, 7, .03); sheer.material = sheer.material.clone(); sheer.material.transparent = true; sheer.material.opacity = .28; sheer.position.set(-.75, 2.6, -2.93); sheer.castShadow = false; scene.add(sheer);
  addLife(scene, t => { cuL.sway(t, .5); cuR.sway(t + 2, .5); sheer.sway(t * 1.3, 1.4); });
  // a few nearer blocks outside for parallax
  [[-7, -9, 3, 9, 3, 0x8a96a8], [6, -11, 4, 12, 4, 0x9aa4b0], [11, -16, 5, 16, 5, 0x7f8a9c], [-12, -15, 5, 13, 4, 0x8c94a2]].forEach(([x, z, w, h, d, c]) => { const b = sbox(w, h, d, night ? 0x1a2036 : sunset ? 0x6a5068 : c, x, h / 2 - 6, z); b.castShadow = false; scene.add(b);
    if (night) { const r = rng(x * 7 + 50); for (let i = 0; i < 26; i++) { const lw = box(.25, .3, .02, 0xffd08a, x - w / 2 + .4 + r() * (w - .8), -6 + 1 + r() * (h - 2), z + d / 2 + .02, { emissive: 0xffc070, emissiveIntensity: 1.4 }); lw.castShadow = false; scene.add(lw); } } });
  // floor rug, sejadah facing the window (qiblat), rehal + mushaf, tasbih
  const rug = new T.Mesh(new T.CircleGeometry(1.25, 64), new T.MeshStandardMaterial({ map: canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#e6dcc8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b89a70'; for (let r = 60; r < 256; r += 34) { g.lineWidth = r % 68 ? 3 : 8; g.beginPath(); g.arc(256, 256, r, 0, 2 * PI); g.stroke(); } }), roughness: 1 }));
  rug.rotation.x = -PI / 2; rug.position.set(-.2, .004, -.8); rug.scale.y = .78; rug.receiveShadow = true; scene.add(rug);
  const sj = sejadah(); sj.position.set(0, .012, -1.45); sj.rotation.z = 0; scene.add(sj); scene.sj = sj;
  const tb = tasbih(); tb.position.set(.42, .02, -1.25); tb.rotation.y = .6; scene.add(tb); scene.tasbih = tb;
  // living side (right): low sofa, side table + lamp, plant, framed art, wall clock, calendar
  const sofa = new T.Group(); sofa.position.set(2.45, 0, -.6); sofa.rotation.y = -PI / 2; scene.add(sofa); const SO = 0x5a6a78;
  sofa.add(sbox(1.9, .38, .8, SO, 0, .27, 0)); sofa.add(sbox(1.9, .5, .2, SO, 0, .66, -.32)); for (const x of [-.95, .95]) sofa.add(sbox(.2, .6, .82, SO, x, .32, 0)); for (const x of [-.45, .45]) sofa.add(sbox(.86, .12, .66, 0x6a7a88, x, .51, .04));
  const cush = sbox(.38, .34, .12, 0xd8a84a, .55, .66, -.18); cush.rotation.set(-.2, 0, .15); sofa.add(cush); for (const x of [-.85, .85]) for (const z of [-.3, .3]) sofa.add(scyl(.025, .02, .08, 0x2a1e16, x, .04, z, 12));
  const st = new T.Group(); st.position.set(2.6, 0, -2.45); scene.add(st); st.add(scyl(.24, .24, .03, 0x6a4428, 0, .55, 0, 40)); st.add(scyl(.03, .03, .54, 0x3a2a1e, 0, .27, 0, 12)); st.add(scyl(.16, .18, .02, 0x3a2a1e, 0, .01, 0, 32));
  st.add(scyl(.05, .07, .3, 0xe8e0d0, 0, .72, 0, 24)); const shade = scyl(.12, .17, .2, 0xf6ead0, 0, .95, 0, 32, { emissive: 0xffd8a0, emissiveIntensity: night ? .9 : .05, side: T.DoubleSide }); st.add(shade);
  if (night) { const ll = new T.PointLight(0xffc890, 2.2, 3.5, 1.6); ll.position.set(2.6, 1.0, -2.45); scene.add(ll); }
  const pl = plant(1.1); pl.position.set(-2.6, 0, -1.35); scene.add(pl); const pl2 = plant(.8); pl2.position.set(1.85, 0, -2.6); pl2.scale.setScalar(.8); scene.add(pl2);
  const art = frameArt(.9, .6, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f0c890'); gr.addColorStop(1, '#a8684a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#6a4a3a'; g.beginPath(); g.moveTo(0, h); g.lineTo(w * .35, h * .45); g.lineTo(w * .6, h * .75); g.lineTo(w * .8, h * .5); g.lineTo(w, h); g.fill(); g.fillStyle = '#fff2d0'; g.beginPath(); g.arc(w * .7, h * .3, 18, 0, 2 * PI); g.fill(); });
  art.position.set(2.99, 1.55, -.6); art.rotation.y = -PI / 2; scene.add(art);
  const ct = wallClockTex(), clock = new T.Group(); clock.position.set(-2.1, 2.15, -2.99); scene.add(clock); clock.add(scyl(.2, .2, .04, 0x2a2a2e, 0, 0, 0, 48)); clock.children[0].rotation.x = PI / 2;
  const cf = new T.Mesh(new T.CircleGeometry(.185, 48), new T.MeshStandardMaterial({ map: ct, roughness: .5 })); cf.position.z = .022; clock.add(cf); scene.clock = ct;
  const cal = new T.Mesh(new T.PlaneGeometry(.4, .56), new T.MeshStandardMaterial({ map: calendarTex(), roughness: .8 })); cal.position.set(2.99, 1.5, 1.6); cal.rotation.y = -PI / 2; scene.add(cal); scene.cal = cal;
  scene.add(sbox(.02, .02, .3, 0x8a8a8a, 2.99, 1.8, 1.6));
  // dining corner (front right): small table, two chairs, pendant lamp, the wallet
  const [TX, TZ] = FL.table, tbl = new T.Group(); tbl.position.set(TX, 0, TZ); scene.add(tbl); tbl.add(scyl(.5, .5, .04, 0x8a5a34, 0, .74, 0, 48, { roughness: .45 })); tbl.add(scyl(.05, .07, .72, 0x3a2a1e, 0, .37, 0, 16)); tbl.add(scyl(.28, .32, .03, 0x3a2a1e, 0, .015, 0, 32));
  const chairAt = (x, z, ry) => { const c = new T.Group(); c.position.set(x, 0, z); c.rotation.y = ry; scene.add(c); c.add(sbox(.42, .05, .42, 0x6a4428, 0, .46, 0)); c.add(sbox(.42, .5, .04, 0x6a4428, 0, .72, -.2)); for (const a of [-.18, .18]) for (const b of [-.18, .18]) c.add(scyl(.018, .015, .45, 0x3a2a1e, a, .22, b, 12)); return c; };
  scene.chairA = chairAt(TX, TZ + .72, PI); chairAt(TX + .72, TZ, -PI / 2);
  const wal = new T.Group(); wal.position.set(TX - .05, .765, TZ + .18); wal.rotation.y = .25; tbl.parent.add(wal); const wt = walletTex();
  const wa = new T.Mesh(new T.BoxGeometry(.2, .012, .11), new T.MeshStandardMaterial({ map: wt, roughness: .7 })); wa.position.set(-.05, .006, 0); wal.add(wa); const wb2 = new T.Mesh(new T.BoxGeometry(.2, .012, .11), new T.MeshStandardMaterial({ map: wt, roughness: .7 })); wb2.position.set(.05, .006, 0); wb2.rotation.z = -.5; wb2.position.set(.13, .03, 0); wal.add(wb2); scene.wallet = wal;
  [[.12, .0], [-.1, .1]].forEach(([x, z], i) => { const c = cyl(.012, .012, .003, 0xb8b8b8, TX + x + .1, .762, TZ + z - .05, 24, { metalness: .8, roughness: .3 }); scene.add(c); });
  const slip = new T.Mesh(new T.PlaneGeometry(.16, .22), new T.MeshStandardMaterial({ map: canvasTex(256, 352, (g, w, h) => { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a3a6a'; g.font = '800 22px Inter'; g.fillText('SLIP GAJI DIS', 20, 40); g.fillStyle = '#9a9aa0'; for (let i = 0; i < 8; i++) g.fillRect(20, 70 + i * 26, 150 + (i * 37 % 60), 8); g.fillStyle = '#c0302a'; g.font = '900 30px Inter'; g.fillText('BAKI: RM 8.20', 20, 320); }), roughness: .8 }));
  slip.rotation.set(-PI / 2, 0, -.3); slip.position.set(TX + .2, .762, TZ - .12); scene.add(slip);
  const pend = new T.Group(); pend.position.set(TX, 2.9, TZ); scene.add(pend); pend.add(scyl(.006, .006, 1.1, 0x1a1a1a, 0, -.55, 0, 8)); const sh2 = smesh(new T.SphereGeometry(.2, 32, 16, 0, 2 * PI, 0, PI / 2), 0x2a2a2e, 0, -1.1, 0, { side: T.DoubleSide, roughness: .4, metalness: .3 }); sh2.rotation.x = PI; pend.add(sh2);
  const bulb = smesh(new T.SphereGeometry(.05, 16, 12), 0xffe6b0, 0, -1.2, 0, { emissive: 0xffd28a, emissiveIntensity: night ? 3 : .4 }); pend.add(bulb);
  if (night) { const pk = new T.SpotLight(0xffc98a, 14, 4.5, .85, .6, 1.6); pk.position.set(TX, 1.75, TZ); pk.target.position.set(TX, 0, TZ); pk.castShadow = true; pk.shadow.mapSize.set(1024, 1024); pk.shadow.bias = -.0005; scene.add(pk, pk.target); }
  // kitchen (back right): counter, cabinets, fridge, kettle
  const kit = new T.Group(); kit.position.set(2.68, 0, 2.0); scene.add(kit); kit.add(sbox(.62, .86, 1.6, 0xe8e2d6, 0, .43, 0)); kit.add(sbox(.66, .04, 1.64, 0x3a3a40, -.01, .88, 0, { roughness: .3 }));
  for (const z of [-.4, .4]) kit.add(sbox(.01, .7, .74, 0xdcd4c4, -.315, .45, z)); for (const z of [-.08, .08]) kit.add(sbox(.02, .02, .1, 0x9a9aa0, -.33, .75, z, { metalness: .7 }));
  kit.add(sbox(.4, .6, 1.6, 0xe8e2d6, .1, 2.0, 0)); const ket = scyl(.08, .1, .2, 0xc8c8cc, -.05, 1.0, -.45, 32, { metalness: .7, roughness: .25 }); kit.add(ket);
  const fr = new T.Group(); fr.position.set(2.66, 0, .95); scene.add(fr); fr.add(sbox(.66, 1.75, .68, 0xdedad4, 0, .875, 0, { roughness: .35 })); fr.add(sbox(.02, .5, .03, 0x9a9aa0, -.34, 1.2, -.25, { metalness: .7 })); fr.add(sbox(.005, .01, .66, 0xb8b4ae, -.333, 1.05, 0));
  // front door (left wall), frame, rider kit by the door, shoe rack
  const [DXp, DZp] = FL.door, dfr = 0xf0ead8; scene.add(sbox(.16, 2.18, .07, dfr, -2.97, 1.09, DZp - .5)); scene.add(sbox(.16, 2.18, .07, dfr, -2.97, 1.09, DZp + .5)); scene.add(sbox(.16, .07, 1.07, dfr, -2.97, 2.15, DZp));
  const dpiv = new T.Group(); dpiv.position.set(-2.98, 0, DZp - .46); scene.add(dpiv); const door = sbox(.05, 2.08, .9, 0x7a4e2e, 0, 1.05, .45, { roughness: .55 }); dpiv.add(door);
  [[.62, .32], [1.48, .32]].forEach(([y, h]) => { dpiv.add(sbox(.012, .62, .32, 0x6a4024, .03, y, .25)); dpiv.add(sbox(.012, .62, .32, 0x6a4024, .03, y, .65)); });
  const knob = scyl(.03, .03, .05, 0xd8b04a, .05, 1.02, .82, 24, { metalness: .8, roughness: .25 }); knob.rotation.z = PI / 2; dpiv.add(knob); scene.door = dpiv;
  // light leaking round the closed door + the bright world beyond it
  const leakM = new T.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false, fog: false });
  const leak = new T.Group(); scene.add(leak); [[.012, 2.06, DZp - .47, 1.03], [.012, 2.06, DZp + .47, 1.03]].forEach(([w, h, z, y]) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), leakM); m.position.set(-2.94, y, z); m.rotation.y = PI / 2; leak.add(m); });
  { const m = new T.Mesh(new T.PlaneGeometry(.92, .014), leakM); m.position.set(-2.94, .01, DZp); m.rotation.y = PI / 2; leak.add(m); const fl = glowSprite(.9, '255,214,150', .35); fl.position.set(-2.9, .05, DZp); leak.add(fl); }
  const beyond = new T.Mesh(new T.PlaneGeometry(1.4, 2.6), new T.MeshBasicMaterial({ color: 0xfff2d8, fog: false })); beyond.position.set(-3.3, 1.2, DZp); beyond.rotation.y = PI / 2; scene.add(beyond);
  const dlight = new T.PointLight(0xffd6a0, 0, 7, 1.3); dlight.position.set(-2.6, 1.4, DZp); scene.add(dlight);
  const dshaft = shaft([-3.1, 1.6, DZp], [-.4, .02, DZp + .5], 1.2, 0xffe0b0, 0); scene.add(dshaft);
  scene.doorOpen = (k, glow = 1) => { dpiv.rotation.y = -1.45 * ease(k); leak.children.forEach(m => { if (m.material) m.material.opacity = (.9 - .9 * clamp(k * 4)) * glow; }); leakM.opacity = .9 * glow * (1 - clamp(k * 4));
    dlight.intensity = 9 * ease(k); dshaft.material.opacity = .22 * ease(k); };
  scene.doorOpen(0);
  const dbx = deliveryBox(); dbx.position.set(-2.5, 0, -2.45); dbx.rotation.y = .5; scene.add(dbx); const rk = riderKit(); rk.position.set(-2.1, 0, -2.0); rk.rotation.y = 1.1; scene.add(rk); scene.rk = rk;
  const rack = new T.Group(); rack.position.set(-2.82, 0, -.35); scene.add(rack); rack.add(sbox(.3, .05, .7, 0x6a4428, 0, .3, 0)); rack.add(sbox(.3, .05, .7, 0x6a4428, 0, .05, 0)); for (const z of [-.33, .33]) rack.add(sbox(.3, .32, .04, 0x6a4428, 0, .17, z));
  [[-.18, 0x2a2a2e], [.1, 0x8a5a3a]].forEach(([z, c]) => { const s = smesh(new T.CapsuleGeometry(.05, .14, 6, 16), c, -.02, .35, z); s.rotation.x = PI / 2; s.rotation.z = .1; rack.add(s); });
  // warm light from the window: shafts, dust, a bounce
  if (!night) { [[-.6, .15], [.6, .1], [0, .2]].forEach(([x, w], i) => { const s = shaft([x - .9, 2.3, -3.6], [x + 1.1, 0, -.6 + i * .2], .5 + w, sunset ? 0xffb070 : 0xffe2b0, sunset ? .16 : .13); scene.add(s); });
    const bounce = new T.PointLight(sunset ? 0xff9a60 : 0xffd8a0, sunset ? 2.2 : 1.8, 6, 1.4); bounce.position.set(.3, .5, -1.3); scene.add(bounce);
    goldDust(scene, 140, [0, 1.3, -1.8], [2.6, 2.2, 2.2], sunset ? 0xffc890 : 0xfff0d0, .022, 5); }
  else { const fill = new T.PointLight(0x7a90d0, 3.0, 7, 1.4); fill.position.set(0, 2.2, -2.4); scene.add(fill); const spill = new T.PointLight(0xffc890, 1.6, 2.6, 1.6); spill.position.set(-2.75, .25, FL.door[1]); scene.add(spill); scene.spill = spill; motes(scene, rng(3), 30, [1.7, 1.4, .7], [1.4, 1, 1.4], 0xffd8a0); }
  return metalEnv(scene, .8);
}

// ---------------- the masjid: white walls, golden dome, two minarets, a courtyard with a pool; Asar or sunset ----------------
function tileTex() { return canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#e8dcc6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#e2d4bc' : '#efe4d0'; g.fillRect(i * 64 + 1, j * 64 + 1, 62, 62); }
  g.strokeStyle = 'rgba(150,120,80,.35)'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }, [24, 24]); }
function masjid(mood = 'asar') {
  const sunset = mood === 'sunset';
  const scene = K.outdoor({ skyTop: sunset ? '#3a3e7e' : '#5f97d6', skyBottom: sunset ? '#ffa45e' : '#ffe2b8', fog: sunset ? 0xf0a070 : 0xf2dcc0, fogNear: 30, fogFar: 140, grass: 0x6a9a4a, sunPos: sunset ? [-34, 11, 8] : [-20, 25, 10], range: 30 });
  scene.traverse(o => { if (o.isDirectionalLight) { o.color.set(sunset ? 0xffa060 : 0xffd8a0); o.intensity = sunset ? 3.2 : 3.0; o.shadow.mapSize.set(4096, 4096); o.shadow.radius = 3; }
    if (o.isHemisphereLight) { o.color.set(sunset ? 0xffb890 : 0xcfe2ff); o.groundColor.set(sunset ? 0x6a3a40 : 0x8a7050); o.intensity = sunset ? .7 : .95; } });
  const court = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshStandardMaterial({ map: tileTex(), roughness: .6 })); court.rotation.x = -PI / 2; court.position.y = .01; court.receiveShadow = true; scene.add(court);
  const WH = 0xf4efe4, GOLD = 0xf0c060, TEAL = 0x2a8a88, gold = { metalness: .55, roughness: .3 };
  const M = new T.Group(); M.position.set(0, 0, -26); scene.add(M);
  // prayer hall
  M.add(sbox(22, 7, 14, WH, 0, 3.5, 0)); M.add(sbox(22.6, .5, 14.6, 0xe8dcc4, 0, 7.15, 0)); M.add(sbox(22, .8, 14, 0xe0d2b8, 0, .4, .02));
  for (let i = 0; i < 9; i++) { const x = -9.6 + i * 2.4; const wn = archPanel(1.3, 2.1, 3.1, sunset ? 0x3a2a30 : 0x2a3a48, { roughness: .3, metalness: .2 }); wn.position.set(x, 3.1, 7.01); M.add(wn); const fr = archFrame(1.3, 2.1, 3.1, .12, .12, 0xe2d2b4); fr.position.set(x, 3.1, 7.03); M.add(fr);
    if (sunset) { const gl = archPanel(1.1, 1.9, 2.85, 0xffc070, { basic: true }); gl.position.set(x, 3.2, 7.012); gl.material.transparent = true; gl.material.opacity = .55; M.add(gl); } }
  // drum + great golden dome + finial
  M.add(scyl(5.6, 5.8, 2.4, 0xede4d2, 0, 8.4, -.5, 64)); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; const w2 = archPanel(.7, .7, 1.3, 0x2a3a48); w2.position.set(Math.sin(a) * 5.82, 7.8, -.5 + Math.cos(a) * 5.82); w2.rotation.y = a; M.add(w2); }
  const dome = onionDome(5.9, 7.5, GOLD, gold); dome.position.set(0, 9.6, -.5); M.add(dome); const fin = crescent(4.2, 0xe8c060); fin.position.set(0, 16.9, -.5); M.add(fin);
  // four small domes on the corners of the hall
  [[-9.5, 5.5], [9.5, 5.5], [-9.5, -5.5], [9.5, -5.5]].forEach(([x, z]) => { M.add(scyl(1.3, 1.4, 1.2, 0xede4d2, x, 7.9, z, 40)); const d = onionDome(1.35, 2.0, TEAL, { roughness: .35, metalness: .3 }); d.position.set(x, 8.5, z); M.add(d); const c = crescent(1.2); c.position.set(x, 10.4, z); M.add(c); });
  // minarets
  [-14.5, 14.5].forEach(x => { const mg = new T.Group(); mg.position.set(x, 0, 4.5); M.add(mg); mg.add(sbox(2.6, 1.2, 2.6, 0xe8dcc4, 0, .6, 0)); mg.add(scyl(1.05, 1.15, 16, WH, 0, 9, 0, 40));
    [6, 12].forEach(y => { mg.add(scyl(1.55, 1.25, .5, 0xe8dcc4, 0, y, 0, 40)); mg.add(scyl(1.6, 1.6, .5, 0xf4efe4, 0, y + .5, 0, 40, { transparent: false })); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; mg.add(scyl(.05, .05, .5, 0xe8dcc4, Math.sin(a) * 1.5, y + 1.0, Math.cos(a) * 1.5, 8)); } mg.add(smesh(new T.TorusGeometry(1.5, .06, 8, 48), 0xe8dcc4, 0, y + 1.28, 0)); mg.children[mg.children.length - 1].rotation.x = PI / 2; });
    mg.add(scyl(.9, 1.0, 2.6, WH, 0, 18.3, 0, 40)); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; const w = archPanel(.4, .5, .95, 0x2a3a48); w.position.set(Math.sin(a) * .92, 17.6, Math.cos(a) * .92); w.rotation.y = a; mg.add(w); }
    const md = onionDome(1.05, 2.4, GOLD, gold); md.position.set(0, 19.6, 0); mg.add(md); const c = crescent(1.6); c.position.set(0, 21.9, 0); mg.add(c); });
  // portico (iwan) with three grand arches at the front
  const por = new T.Group(); por.position.set(0, 0, 8.6); M.add(por); por.add(sbox(12, 6.2, 3.2, WH, 0, 3.1, 0));
  [-3.8, 0, 3.8].forEach((x, i) => { const w = i === 1 ? 2.8 : 2.2, h0 = i === 1 ? 3.0 : 2.4, h = i === 1 ? 5.0 : 4.0;
    const dark = archPanel(w, h0, h, sunset ? 0x4a3030 : 0x3a3a40, { roughness: .9 }); dark.position.set(x, .8, 1.61); por.add(dark); const fr = archFrame(w, h0, h, .2, .2, GOLD, gold); fr.position.set(x, .8, 1.66); por.add(fr);
    if (i === 1) { const lamp = smesh(new T.SphereGeometry(.22, 24, 16), 0xffd890, x, 4.2, 1.2, { emissive: 0xffc060, emissiveIntensity: sunset ? 2.2 : .6 }); por.add(lamp); } });
  por.add(sbox(12.4, .4, 3.4, 0xe8dcc4, 0, 6.4, 0)); for (let i = 0; i < 25; i++) por.add(sbox(.3, .35, .3, 0xe8dcc4, -5.9 + i * .49, 6.75, 1.55));
  for (let i = 0; i < 4; i++) por.add(sbox(13 + i * .8, .18, .6, 0xeae0cc, 0, .09 + i * .18, 1.9 + (3 - i) * .45));
  // courtyard pool with soft blue water + fountains, palms, lamp posts, hedges
  const pool = new T.Group(); pool.position.set(0, 0, -6); scene.add(pool); pool.add(sbox(5, .35, 14, 0xe8dcc4, 0, .17, 0)); const water = new T.Mesh(new T.PlaneGeometry(4.5, 13.5), new T.MeshStandardMaterial({ color: sunset ? 0x6a7aa0 : 0x5aa8c8, roughness: .05, metalness: .65 }));
  water.rotation.x = -PI / 2; water.position.y = .33; pool.add(water); [-4, 0, 4].forEach(z => { pool.add(scyl(.12, .18, .5, 0xe8dcc4, 0, .5, z, 20)); const sp = glowSprite(.5, '230,245,255', .35); sp.position.set(0, .85, z); pool.add(sp); });
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const p = datePalm(s * 5.2, -12 + i * 3.6, 4.6 + (i % 2) * .8, 30 + i * 2 + (s > 0 ? 1 : 0)); scene.add(p); scene.add(sbox(1.1, .25, 1.1, 0xe0d2b8, s * 5.2, .12, -12 + i * 3.6)); }
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const lp = new T.Group(); lp.position.set(s * 3.4, 0, -10.5 + i * 3.6); scene.add(lp); lp.add(scyl(.06, .08, 2.6, 0x2a2a2e, 0, 1.3, 0, 16, { metalness: .6, roughness: .4 }));
    const lan = smesh(new T.CylinderGeometry(.16, .12, .34, 6), 0xffe2a0, 0, 2.75, 0, { emissive: 0xffc060, emissiveIntensity: sunset ? 2.4 : .3 }); lp.add(lan); lp.add(smesh(new T.ConeGeometry(.22, .2, 6), 0x2a2a2e, 0, 3.02, 0, { metalness: .6, roughness: .4 })); }
  for (const s of [-1, 1]) { const hd = new T.Mesh(new T.BoxGeometry(1, .8, 22), softMat(0x4a7a3a, { roughness: .9 })); hd.position.set(s * 8, .4, -10); hd.castShadow = hd.receiveShadow = true; scene.add(hd); }
  // background: low city and trees beyond the masjid, clouds, birds, the sun
  const r = rng(17); for (let i = 0; i < 30; i++) { const x = (r() - .5) * 140, z = -60 - r() * 40, h = 4 + r() * 14; if (Math.abs(x) < 26) continue; const b = sbox(5 + r() * 6, h, 5 + r() * 5, sunset ? 0xb89088 : 0xd8d0c4, x, h / 2, z); scene.add(b); }
  for (let i = 0; i < 26; i++) { const x = (r() - .5) * 120, z = -42 - r() * 14; if (Math.abs(x) < 16) continue; const tr = K.tree(x, z, 1.3 + r() * .8); scene.add(tr); }
  clouds(scene, 7, 12, { y: 34, spread: 140, z: -90 });
  const sunS = glowSprite(sunset ? 40 : 30, sunset ? '255,190,120' : '255,240,210', sunset ? .9 : .6); sunS.position.set(sunset ? -38 : -48, sunset ? 10 : 40, -120); scene.add(sunS);
  flock(scene, 9, [0, 24, -40], [30, 6, 8], 6, sunset ? 0x3a2430 : 0x3a3a40);
  goldDust(scene, 160, [0, 3, -4], [16, 6, 18], sunset ? 0xffc890 : 0xfff0d0, .06, 9);
  scene.M = M; return metalEnv(scene, 1.1);
}

// ---------------- the throne hall (no one on the throne): marble, colonnades, gold, braziers, light shafts ----------------
function marbleTex() { return canvasTex(1024, 1024, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#e8e0d0' : '#2a2a30'; g.fillRect(i * 256, j * 256, 256, 256); }
  const r = rng(21); for (let k = 0; k < 140; k++) { g.strokeStyle = `rgba(${r() < .5 ? '255,255,255' : '120,110,100'},${.05 + r() * .1})`; g.lineWidth = 1 + r() * 2; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (r() - .5) * 120; y += (r() - .5) * 120; g.lineTo(x, y); } g.stroke(); }
  g.strokeStyle = 'rgba(200,160,80,.7)'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 256); g.lineTo(w, i * 256); g.stroke(); } }, [8, 16]); }
function runnerTex() { return canvasTex(256, 1024, (g, w, h) => { g.fillStyle = '#8a1a26'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8a840'; g.lineWidth = 10; g.strokeRect(14, -10, w - 28, h + 20); g.lineWidth = 3; g.strokeRect(34, -10, w - 68, h + 20);
  g.fillStyle = 'rgba(216,168,64,.5)'; for (let y = 60; y < h; y += 120) { g.beginPath(); g.moveTo(w / 2, y - 30); g.lineTo(w / 2 + 30, y); g.lineTo(w / 2, y + 30); g.lineTo(w / 2 - 30, y); g.fill(); } }, [1, 6]); }
function column(h, col = 0xeae2d2) { const g = new T.Group(); g.add(sbox(1.3, .4, 1.3, col, 0, .2, 0)); g.add(scyl(.55, .62, .3, col, 0, .55, 0, 48)); g.add(scyl(.45, .5, h - 1.6, col, 0, h / 2, 0, 48));
  for (const y of [1.0, h - 1.2]) { const ring = smesh(new T.TorusGeometry(.5, .05, 10, 48), 0xd8a840, 0, y, 0, { metalness: .75, roughness: .3 }); ring.rotation.x = PI / 2; g.add(ring); }
  g.add(scyl(.7, .5, .5, col, 0, h - .6, 0, 48)); g.add(sbox(1.5, .35, 1.5, col, 0, h - .18, 0)); return g; }
function throneSeat() { const g = new T.Group(), GOLD = 0xd8a840, gm = { metalness: .8, roughness: .26 }, RED = 0x8a1a26;
  g.add(sbox(1.5, .5, 1.1, GOLD, 0, .25, 0, gm)); g.add(sbox(1.3, .2, .95, RED, 0, .6, .05, { roughness: .8 }));
  const back = new T.Mesh(new T.ExtrudeGeometry(archShape(1.5, 1.6, 2.6), { depth: .18, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 4, curveSegments: 32 }), softMat(GOLD, gm)); back.position.set(0, .45, -.55); back.castShadow = true; g.add(back);
  const pad = new T.Mesh(new T.ExtrudeGeometry(archShape(1.1, 1.25, 2.05), { depth: .08, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 4, curveSegments: 32 }), softMat(RED, { roughness: .8 })); pad.position.set(0, .72, -.38); g.add(pad);
  for (const s of [-1, 1]) { g.add(sbox(.2, .45, 1.0, GOLD, s * .75, .85, .02, gm)); const roll = scyl(.13, .13, .26, GOLD, s * .75, 1.1, .5, 32, gm); roll.rotation.z = PI / 2; g.add(roll); g.add(smesh(new T.SphereGeometry(.12, 24, 16), GOLD, s * .75, .2, .5, gm)); }
  const gem = smesh(new T.OctahedronGeometry(.12, 0), 0x2aa0c8, 0, 2.75, -.44, { metalness: .3, roughness: .1, emissive: 0x1a6080, emissiveIntensity: .6 }); g.add(gem); return g; }
function brazier(scene, x, z) { const g = new T.Group(); g.position.set(x, 0, z); scene.add(g); const GOLD = 0xc89838, gm = { metalness: .8, roughness: .3 };
  g.add(scyl(.35, .45, .15, GOLD, 0, .08, 0, 32, gm)); g.add(scyl(.06, .1, 1.2, GOLD, 0, .75, 0, 24, gm)); const bowl = smesh(new T.SphereGeometry(.42, 32, 16, 0, 2 * PI, PI / 2, PI / 2), GOLD, 0, 1.55, 0, Object.assign({ side: T.DoubleSide }, gm)); g.add(bowl);
  const fl = []; for (let i = 0; i < 3; i++) { const f = new T.Mesh(new T.ConeGeometry(.22 - i * .05, .7 - i * .12, 24), new T.MeshBasicMaterial({ color: [0xff7a20, 0xffb040, 0xfff0a0][i], transparent: true, opacity: .85, blending: T.AdditiveBlending, depthWrite: false })); f.position.y = 1.8; g.add(f); fl.push(f); }
  const gl = glowSprite(2.6, '255,170,80', .55); gl.position.y = 1.95; g.add(gl); const L = new T.PointLight(0xff9a40, 6, 9, 1.6); L.position.y = 2.1; g.add(L);
  addLife(scene, t => { fl.forEach((f, i) => { f.scale.set(1 + .1 * Math.sin(t * 9 + i * 2 + x), 1 + .18 * Math.sin(t * 7.3 + i + z), 1 + .1 * Math.cos(t * 8.1 + i)); f.position.y = 1.8 + (.7 - i * .12) * .5 * f.scale.y - .2; });
    L.intensity = 6 + Math.sin(t * 11 + x) * .8 + Math.sin(t * 17) * .4; gl.material.opacity = .5 + .08 * Math.sin(t * 9 + z); }); return g; }
function treasure(scene, x, z, seed = 2, ry = 0) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const r = rng(seed), GOLD = 0xe8b848, gm = { metalness: .85, roughness: .22 };
  g.add(sbox(.9, .5, .6, 0x5a3420, 0, .25, 0, { roughness: .6 })); [-.35, .35].forEach(x2 => g.add(sbox(.06, .52, .62, GOLD, x2, .26, 0, gm)));
  const lid = new T.Group(); lid.position.set(0, .5, -.3); lid.rotation.x = -1.9; g.add(lid); const lc = smesh(new T.CylinderGeometry(.3, .3, .9, 32, 1, false, 0, PI), 0x5a3420, 0, 0, .3, { roughness: .6 }); lc.rotation.z = PI / 2; lc.scale.set(1, 1, 1); lid.add(lc);
  const heap = smesh(new T.SphereGeometry(.42, 32, 16), GOLD, 0, .48, 0, gm); heap.scale.set(1, .35, .65); g.add(heap);
  const cm = softMat(GOLD, gm); for (let i = 0; i < 70; i++) { const c = new T.Mesh(new T.CylinderGeometry(.05, .05, .012, 24), cm); const a = r() * 2 * PI, d = .5 + r() * 1.1; c.position.set(Math.cos(a) * d, .006 + (r() < .3 ? .012 : 0), Math.sin(a) * d * .8); c.rotation.set((r() - .5) * .3, r() * 3, (r() - .5) * .3); c.castShadow = true; c.receiveShadow = true; g.add(c); }
  for (let i = 0; i < 6; i++) { const gem = smesh(new T.OctahedronGeometry(.05, 0), [0xd02a3a, 0x2a8ad0, 0x2ac07a][i % 3], (r() - .5) * .6, .55 + r() * .08, (r() - .5) * .3, { metalness: .2, roughness: .1 }); g.add(gem); }
  const gob = new T.Group(); gob.position.set(.75, 0, .35); g.add(gob); gob.add(scyl(.09, .12, .02, GOLD, 0, .01, 0, 24, gm)); gob.add(scyl(.02, .02, .22, GOLD, 0, .12, 0, 16, gm)); gob.add(smesh(new T.CylinderGeometry(.1, .05, .16, 24, 1, true), GOLD, 0, .3, 0, Object.assign({ side: T.DoubleSide }, gm))); return g; }
const TH = { throne: [0, 2.1, -22] };
function throneHall(o = {}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x140e0c); scene.fog = new T.Fog(0x2a1a12, 14, 60);
  scene.add(new T.HemisphereLight(0xffe2c0, 0x4a3020, .9));
  const sun = new T.DirectionalLight(0xffd090, 2.6, 0); sun.position.set(-14, 26, -40); sun.target.position.set(0, 0, -16); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.radius = 3; sun.shadow.bias = -.0004;
  const c = sun.shadow.camera; c.left = -16; c.right = 16; c.top = 22; c.bottom = -22; c.near = 5; c.far = 90; scene.add(sun, sun.target);
  const fl = new T.Mesh(new T.PlaneGeometry(20, 60), new T.MeshStandardMaterial({ map: marbleTex(), roughness: .22, metalness: .25 })); fl.rotation.x = -PI / 2; fl.position.z = -18; fl.receiveShadow = true; scene.add(fl);
  const run = new T.Mesh(new T.PlaneGeometry(2.6, 22), new T.MeshStandardMaterial({ map: runnerTex(), roughness: .9 })); run.rotation.x = -PI / 2; run.position.set(0, .012, -8); run.receiveShadow = true; scene.add(run);
  const WALL = 0xd8c8a8, wm = softMat(WALL, { roughness: .9 });
  for (const s of [-1, 1]) { const w = new T.Mesh(new T.BoxGeometry(.6, 14, 60), wm); w.position.set(s * 9.5, 7, -18); w.receiveShadow = true; scene.add(w);
    for (let i = 0; i < 6; i++) { const z = -2 - i * 4.4; const col = column(9.5); col.position.set(s * 5.2, 0, z); scene.add(col);
      const ar = archFrame(3.0, 7.6, 9.6, .25, .5, 0xe8dcc4); ar.position.set(s * 9.18, 0, z - 2.2); ar.rotation.y = -s * PI / 2; scene.add(ar);
      const hw = archPanel(1.6, 7.9, 9.3, 0xffe0b0, { basic: true, fog: false }); hw.position.set(s * 9.18, 0, z - 2.2); hw.rotation.y = -s * PI / 2; scene.add(hw); } }
  // the high windows pour light in: long shafts across the hall
  for (let i = 0; i < 6; i++) { const z = -4.2 - i * 4.4; scene.add(shaft([-9.2, 8.6, z], [1.5, 0, z + 1.5], 1.4, 0xffd8a0, .1)); }
  const beams = new T.Group(); scene.add(beams); for (let i = 0; i < 14; i++) { const b = sbox(19, .5, .5, 0x4a2e1e, 0, 11.5, -2 - i * 3.3); beams.add(b); }
  const ceil = new T.Mesh(new T.PlaneGeometry(20, 60), softMat(0x3a2418)); ceil.rotation.x = PI / 2; ceil.position.set(0, 11.8, -18); scene.add(ceil);
  // dais, steps, throne, canopy, back window
  const [TX0, TY0, TZ0] = TH.throne, dais = new T.Group(); dais.position.set(0, 0, TZ0); scene.add(dais);
  for (let i = 0; i < 7; i++) dais.add(sbox(7 - i * .5, .3, 6 - i * .5, i % 2 ? 0xeae2d2 : 0xe2d8c4, 0, .15 + i * .3, .6 - i * .15, { roughness: .3, metalness: .1 }));
  for (let i = 0; i < 7; i++) dais.add(sbox(7.02 - i * .5, .04, .06, 0xd8a840, 0, .3 + i * .3, .6 - i * .15 + (6 - i * .5) / 2, { metalness: .8, roughness: .25 }));
  const th = throneSeat(); th.position.set(0, 2.1, -.6); dais.add(th); scene.throne = th;
  const backW = new T.Mesh(new T.ShapeGeometry(archShape(4.2, 6, 10), 24), new T.MeshBasicMaterial({ map: canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9ac0e8'); gr.addColorStop(.6, '#ffe8c0'); gr.addColorStop(1, '#ffc880'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), fog: false })); backW.geometry.computeBoundingBox(); { const bb = backW.geometry.boundingBox, uv = backW.geometry.attributes.uv, ps = backW.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (ps.getX(i) - bb.min.x) / (bb.max.x - bb.min.x), (ps.getY(i) - bb.min.y) / (bb.max.y - bb.min.y)); } backW.position.set(0, 2.2, -3.4); dais.add(backW); const bfr = archFrame(4.2, 6, 10, .4, .6, 0xd8a840, { metalness: .7, roughness: .3 }); bfr.position.set(0, 2.2, -3.3); dais.add(bfr);
  for (const s of [-1, 1]) { const cu = curtain(2.2, 9, 0x8a1a26, 5, .12); cu.position.set(s * 3.4, 11.4, -3.0); dais.add(cu); const tie = smesh(new T.TorusGeometry(.35, .07, 10, 32), 0xd8a840, s * 3.4, 4.4, -2.9, { metalness: .8, roughness: .3 }); dais.add(tie); addLife(scene, t => cu.sway(t + s, .25)); }
  const val = curtain(9, 1.2, 0x8a1a26, 14, .06); val.position.set(0, 11.4, -2.9); dais.add(val);
  brazier(scene, -3.2, TZ0 + 4.2); brazier(scene, 3.2, TZ0 + 4.2); brazier(scene, -3.6, -6); brazier(scene, 3.6, -6);
  scene.treasure = [treasure(scene, -2.4, TZ0 + 5.4, 3, .4), treasure(scene, 2.6, TZ0 + 5.8, 5, -.5), treasure(scene, -1.9, -3.2, 7, .9)];
  // the beam that answers: a column of light onto the empty throne
  const beam = shaft([0, 14, TZ0 - 1], [0, 2.2, TZ0 - .6], 3.4, 0xfff2c8, 0); scene.add(beam); const bglow = glowSprite(6, '255,240,200', 0); bglow.position.set(0, 4, TZ0 - .6); scene.add(bglow);
  const bl = new T.PointLight(0xfff0c8, 0, 12, 1.4); bl.position.set(0, 6, TZ0); scene.add(bl);
  scene.answer = k => { beam.material.opacity = .45 * k; bglow.material.opacity = .55 * k; bl.intensity = 30 * k; };
  goldDust(scene, 260, [0, 4, -12], [14, 8, 22], 0xffe2a8, .05, 11);
  return metalEnv(scene, 1.2);
}

// ---------------- the desert: a far palace at night under the crescent (for the doa), and a golden windy day ----------------
function palace(col = 0xd8b88a, dome = 0xd8a840, lit = false) { const g = new T.Group(), gm = { metalness: .6, roughness: .3 };
  g.add(sbox(18, 6, 8, col, 0, 3, 0)); g.add(sbox(10, 4, 6, col, 0, 8, -1)); g.add(scyl(3.2, 3.3, 1.6, col, 0, 10.8, -1, 48)); const d = onionDome(3.3, 4.6, dome, gm); d.position.set(0, 11.6, -1); g.add(d);
  [-7, 7].forEach(x => { g.add(scyl(.9, 1.0, 13, col, x, 6.5, 2.5, 32)); const td = onionDome(1.0, 1.8, dome, gm); td.position.set(x, 13, 2.5); g.add(td); });
  [-11, 11].forEach(x => { g.add(sbox(4, 9, 6, col, x, 4.5, -.5)); const td = onionDome(1.6, 2.4, dome, gm); td.position.set(x, 9, -.5); g.add(td); });
  for (let i = 0; i < 7; i++) { const x = -6 + i * 2; const w = archPanel(.7, 1.0, 1.7, lit ? 0xb87a3a : 0x3a2a20, lit ? { basic: true, fog: false } : {}); w.position.set(x, 1.4, 4.01); g.add(w); }
  for (let i = 0; i < 5; i++) { const x = -4 + i * 2; const w = archPanel(.55, .8, 1.3, lit ? 0xa86a30 : 0x3a2a20, lit ? { basic: true, fog: false } : {}); w.position.set(x, 7, 2.01); g.add(w); }
  return g; }
function desertNight() { const scene = dunes(); const pal = palace(0x302a48, 0x5a4a62, true); pal.position.set(-4, .6, -58); pal.scale.setScalar(.75); scene.add(pal); const rim = new T.DirectionalLight(0xb8c4ff, .8); rim.position.set(12, 8, -70); rim.target = pal; scene.add(rim);
  const gl = glowSprite(26, '255,190,120', .12); gl.position.set(-2, 6, -44); scene.add(gl); return scene; }
function desertWind() {
  const scene = K.outdoor({ skyTop: '#6a9ed0', skyBottom: '#f6d6a0', fog: 0xf0d0a0, fogNear: 18, fogFar: 110, grass: 0xd8b078, sunPos: [-20, 14, -24], range: 30 });
  scene.children.filter(o => o.isMesh && o.geometry.type === 'PlaneGeometry').forEach(o => o.material = softMat(0xdcb47c, { roughness: 1 }));
  scene.traverse(o => { if (o.isDirectionalLight) { o.color.set(0xffd8a0); o.intensity = 3.0; } });
  const dm = softMat(0xe0b880, { roughness: 1 }); [[-14, -26, 12, .2], [12, -30, 14, .18], [-2, -44, 18, .16], [22, -18, 9, .24], [-26, -16, 10, .22], [5, -16, 7, .14], [-8, -10, 6, .12]].forEach(([x, z, s, h]) => { const d = K.mesh(new T.SphereGeometry(s, 64, 32), dm, x, -s * (1 - h) * .98, z); d.scale.set(1.6, 1, 1); scene.add(d); });
  const pal = palace(0xe2c49a, 0xd8a840); pal.position.set(6, 0, -60); scene.add(pal);
  // banners on the palace towers ripple in the wind
  const bans = []; [[-7 + 6, 14.6, -57.5], [7 + 6, 14.6, -57.5], [6, 16.6, -61]].forEach(([x, y, z]) => { const pole = scyl(.06, .06, 3, 0x6a4a2a, x, y + 1.5, z, 12); scene.add(pole);
    const g = new T.PlaneGeometry(2.2, 1, 24, 4); g.translate(1.1, 0, 0); const b = new T.Mesh(g, softMat(0x2a7a5a, { side: T.DoubleSide })); b.position.set(x, y + 2.4, z); scene.add(b); b.base = Float32Array.from(g.attributes.position.array); bans.push(b); });
  // palms that bend with the gusts
  const palms = []; [[-6, -9, 5.5], [-4.2, -11, 4.6], [8.5, -14, 6], [10, -12, 5], [-12, -18, 6.5]].forEach(([x, z, h], i) => { const p = datePalm(x, z, h, 40 + i); scene.add(p); palms.push(p); });
  // sand streams: fine particles racing low across the dunes
  const N = 1400, pos = new Float32Array(N * 3), r = rng(5), base = []; for (let i = 0; i < N; i++) base.push([r() * 60 - 30, r() * 1.6, -2 - r() * 30, .6 + r() * .8]);
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(pos, 3)); const pts = new T.Points(sg, new T.PointsMaterial({ color: 0xfff0d0, size: .06, map: softTex('255,240,210'), transparent: true, opacity: .75, depthWrite: false })); scene.add(pts);
  const streaks = []; for (let i = 0; i < 26; i++) { const s = shaft([0, 0, 0], [6, 0, 0], .35, 0xfff2dc, .12); s.base = [r() * 50 - 25, .3 + r() * 1.8, -3 - r() * 24, 3 + r() * 3]; scene.add(s); streaks.push(s); }
  scene.gust = 1;
  addLife(scene, t => { const G = scene.gust;
    base.forEach(([x, y, z, s], i) => { pos[i * 3] = ((x + t * 9 * s * G + 30) % 60) - 30; pos[i * 3 + 1] = y + Math.sin(t * 3 + i) * .15 + Math.max(0, Math.sin(x * .3 + t)) * .3; pos[i * 3 + 2] = z; }); sg.attributes.position.needsUpdate = true;
    streaks.forEach(s => { const [x, y, z, sp] = s.base; const xx = ((x + t * sp * 4 * G + 30) % 60) - 30; s.position.set(xx, y + Math.sin(t + x) * .2, z); s.rotation.set(0, 0, PI / 2); s.material.opacity = .1 * G * (.6 + .4 * Math.sin(t * 2 + x)); });
    palms.forEach((p, i) => { const b = G * (.08 + .04 * Math.sin(t * 2.2 + i)); p.rotation.z = -b; p.children.forEach((c, j) => { if (c.isGroup) c.rotation.z = -b * .8 + Math.sin(t * 6 + j + i) * .05 * G; }); });
    bans.forEach((b, k) => { const p = b.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = b.base[i * 3]; p.setZ(i, Math.sin(x * 2.6 - t * 9 + k) * .22 * (x / 2.2) * G); p.setY(i, b.base[i * 3 + 1] - .1 * (x / 2.2) * (1 - G * .6)); } p.needsUpdate = true; b.geometry.computeVertexNormals(); }); });
  const cl = clouds(scene, 5, 10, { y: 30, spread: 120, z: -80 }).children;
  addLife(scene, t => cl.forEach((c, i) => c.position.x = ((c.userData.x0 ?? (c.userData.x0 = c.position.x)) + t * 2.5 * scene.gust + 80) % 160 - 80));
  flock(scene, 7, [0, 18, -36], [24, 5, 6], 8);
  const sunS = glowSprite(34, '255,236,200', .55); sunS.position.set(-50, 34, -110); scene.add(sunS);
  return scene;
}
