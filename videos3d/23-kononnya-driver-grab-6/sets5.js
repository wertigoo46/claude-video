// ================= Kononnya Driver Grab — Episod 5 sets =================
// The board room at golden hour (sun through the glass, for the lens flare), my bedroom at night (city lights behind the glass for bokeh),
// the phone's screens, Rina's house (front at night, the kitchen with two cups still steaming) and the old photograph.
const HDR = (c, k) => { const m = new T.MeshBasicMaterial({ color: c, toneMapped: true, fog: false }); m.color.multiplyScalar(k); return m; };   // a light source brighter than white: blooms, streaks, makes round bokeh
const SUN5 = V3(4.2, 3.4, -13.2);
const HZW = [-1.6, -3.75], TSW = [-.85, -3.65];   // Haziq and my father standing at the window

/** the board room after everyone has gone: my father standing, golden low sun through the windows */
function room5(o = {}) {
  const scene = boardRoom3(), c = { scene }; glassDoor(scene); drawTV(scene, 0, 'off');
  // the sun low over the city: a hot disc on the sky plane, warm key through the glass, a soft fill bounce
  const sun = new T.Mesh(new T.SphereGeometry(.42, 32, 16), HDR(0xffd9a0, 7)); sun.position.copy(SUN5); scene.add(sun);
  const sl = new T.DirectionalLight(0xffc890, 1.6); sl.position.set(4.2, 3.6, -9); sl.target.position.set(-1, .8, -2); scene.add(sl, sl.target);
  sl.castShadow = true; sl.shadow.mapSize.set(2048, 2048); Object.assign(sl.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 20 }); sl.shadow.bias = -.0008; sl.shadow.radius = 4;
  // the lock on the glass door (inside face, above the handle): a thumb-turn that the hand turns
  const lk = new T.Group(); lk.position.set(-.8, 1.32, -.1); scene.door.add(lk);
  lk.add(K.mesh(new T.CylinderGeometry(.03, .03, .025, 24), K.mat(0xc8ccd2, { metalness: .95, roughness: .2 }), 0, 0, 0)); lk.children[0].rotation.x = PI / 2;
  const tb = K.mesh(new T.BoxGeometry(.012, .045, .02), K.mat(0xd8dce2, { metalness: .95, roughness: .18 }), 0, 0, -.022); lk.add(tb); scene.lockTurn = k => { tb.rotation.z = -PI / 2 * clamp(k); };
  c.h = haziq(); scene.add(c.h); at(c.h, ...HZW, 0); c.h.rotation.y = yawTo(c.h, TSW[0], TSW[1]);
  c.ts = tansri(); scene.add(c.ts); at(c.ts, ...TSW, 0); c.ts.rotation.y = yawTo(c.ts, HZW[0], HZW[1]);
  c.f = firdaus(); c.a = aina(); scene.add(c.f, c.a); at(c.f, 2.2, 5.6, -PI / 2); at(c.a, 2.6, 5.4, -PI / 2);
  c.f.visible = c.a.visible = !!o.leaving;
  if (o.staff) { c.st = [staffer(0), staffer(1)]; c.st.forEach((s, i) => { scene.add(s); at(s, .9 + i * .9, 6.3, PI + (i ? .4 : -.3)); }); }
  scene.boss.top.rotation.y = PI + .5;          // his tall chair left turned away, empty
  haziqFill(scene, HZW[0], HZW[1], 1.8);
  return c;
}

// ---------------------------------------------------------------- night: the bedroom ----------------------------------------------------------------
/** far city at night: skyline with lit windows on a navy sky, plus bright points at many depths (they become round bokeh) */
function nightCity(scene, seed = 5, o = {}) {
  const sky = canvasTex(2048, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#05070f'); gr.addColorStop(.55, '#111a33'); gr.addColorStop(.78, '#2a2440'); gr.addColorStop(1, '#3a2a3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng(seed); for (let i = 0; i < 70; i++) { const bw = 30 + r() * 90, bh = 120 + r() * 520, x = r() * w, y = h - bh; g.fillStyle = `rgb(${10 + r() * 14},${12 + r() * 16},${24 + r() * 22})`; g.fillRect(x, y, bw, bh);
      for (let yy = y + 10; yy < h - 8; yy += 16) for (let xx = x + 6; xx < x + bw - 6; xx += 12) if (r() < .32) { const wm = r() < .75; g.fillStyle = wm ? `rgba(255,${200 + r() * 40},${120 + r() * 60},${.55 + r() * .4})` : `rgba(170,210,255,${.5 + r() * .4})`; g.fillRect(xx, yy, 6, 8); } } });
  const pl = new T.Mesh(new T.PlaneGeometry(90, 45), new T.MeshBasicMaterial({ map: sky, fog: false })); pl.position.set(o.x ?? 0, o.y ?? 9, o.z ?? -42); if (o.ry) pl.rotation.y = o.ry; scene.add(pl);
  const r = rng(seed + 7), cols = [0xffc27a, 0xffd9a0, 0xff9a5a, 0x9ac8ff, 0xfff0d8, 0xff5a4a];
  for (let i = 0; i < (o.n ?? 90); i++) { const d = 7 + r() * 30, a = (r() - .5) * 1.5, x = (o.x ?? 0) + Math.sin(a) * d * 1.1, z = (o.cz ?? 0) - Math.cos(a) * d, y = -2 + r() * 9;
    const m = new T.Mesh(new T.SphereGeometry(.04 + r() * .07, 10, 8), HDR(cols[Math.floor(r() * cols.length)], 3 + r() * 5)); m.position.set(x, y, z); if (o.ry) m.position.applyAxisAngle(V3(0, 1, 0), o.ry); scene.add(m); }
  return pl;
}
/** a bedroom at night. o.who: 'haziq' (navy) | 'firdaus' (warm penthouse) | 'aina' (soft rose). The window is in the wall at z -2.6. */
function nightRoom(o = {}) {
  const who = o.who || 'haziq', W = { haziq: [0x2a3140, 0x1d2430, 0x2c3a58], firdaus: [0x3a3028, 0x2a221c, 0x5a2a22], aina: [0x4a3a40, 0x382c32, 0x8a5a6a] }[who];
  const scene = new T.Scene(); scene.background = new T.Color(0x05070d); scene.fog = new T.Fog(0x0a0d18, 30, 80);
  scene.add(new T.HemisphereLight(0x5a6a98, 0x1a1410, .62)); { const fl = new T.PointLight(0x7a90d0, .9, 4.5, 1.6); fl.position.set(-.6, 1.7, -1.9); scene.add(fl); }
  const wall = K.mat(W[0], { roughness: .95 }), wall2 = K.mat(W[1], { roughness: .95 });
  const fl = K.mesh(new T.BoxGeometry(5.4, .04, 5.4), K.mat(who === 'firdaus' ? 0x2a1c14 : 0x3a2c22, { roughness: .6 }), 0, -.02, 0); scene.add(fl);
  // walls; the window opening in the back wall: x -2.2..0.9, y .45..2.45
  scene.add(K.mesh(new T.BoxGeometry(.4, 2.9, .12), wall, -2.4, 1.45, -2.6), K.mesh(new T.BoxGeometry(1.8, 2.9, .12), wall, 1.8, 1.45, -2.6));
  scene.add(K.mesh(new T.BoxGeometry(3.1, .45, .12), wall, -.65, .225, -2.6), K.mesh(new T.BoxGeometry(3.1, .45, .12), wall, -.65, 2.675, -2.6));
  scene.add(K.mesh(new T.BoxGeometry(.12, 2.9, 5.4), wall2, 2.65, 1.45, 0), K.mesh(new T.BoxGeometry(.12, 2.9, 5.4), wall2, -2.65, 1.45, 0));
  scene.add(K.mesh(new T.BoxGeometry(5.4, .1, 5.4), K.mat(0x14161c, { roughness: 1 }), 0, 2.95, 0));
  const fr = K.mat(0x111318, { metalness: .5, roughness: .4 });
  for (const x of [-2.2, -.65, .9]) scene.add(K.mesh(new T.BoxGeometry(.05, 2.0, .08), fr, x, 1.45, -2.58));
  scene.add(K.mesh(new T.BoxGeometry(3.15, .05, .08), fr, -.65, .45, -2.58), K.mesh(new T.BoxGeometry(3.15, .05, .08), fr, -.65, 2.45, -2.58));
  const gl = new T.Mesh(new T.PlaneGeometry(3.1, 2.0), new T.MeshPhysicalMaterial({ color: 0x8090a8, roughness: .05, transparent: true, opacity: .07, depthWrite: false })); gl.position.set(-.65, 1.45, -2.59); gl.material.userData.camPass = true; scene.add(gl);
  // sheer curtains, gathered at both sides of the window
  const cm = new T.MeshStandardMaterial({ color: who === 'aina' ? 0xd8c0c4 : 0xb8b0a4, roughness: .95, transparent: true, opacity: .82, side: T.DoubleSide });
  for (const [x, w] of [[-2.05, .5], [.72, .45]]) { const g = new T.PlaneGeometry(w, 2.5, 24, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) / w * 24) * .035); g.computeVertexNormals();
    const cu = new T.Mesh(g, cm); cu.position.set(x, 1.5, -2.45); cu.castShadow = true; scene.add(cu); }
  scene.add(K.mesh(new T.CylinderGeometry(.015, .015, 3.6, 12), fr, -.65, 2.78, -2.47)).children; scene.children.slice(-1)[0].rotation.z = PI / 2;
  nightCity(scene, who === 'firdaus' ? 11 : who === 'aina' ? 17 : 5);
  // moonlight + city glow through the glass
  const ml = new T.DirectionalLight(0x8aa4e0, .85); ml.position.set(-1.5, 4, -9); ml.target.position.set(.6, .5, 0); scene.add(ml, ml.target);
  ml.castShadow = true; ml.shadow.mapSize.set(2048, 2048); Object.assign(ml.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 }); ml.shadow.bias = -.001; ml.shadow.radius = 5;
  // bed: headboard on the right wall, the long edge along z 0.05 (where I sit)
  const duvet = { haziq: 0x23304a, firdaus: 0x3a2a24, aina: 0xc89aa4 }[who];
  scene.add(K.mesh(new T.BoxGeometry(2.05, .3, 1.66), K.mat(0x2a211c, { roughness: .6 }), 1.52, .15, -.75));
  scene.add(K.mesh(new T.BoxGeometry(2.0, .22, 1.6), K.mat(0xe8e4dc, { roughness: .95 }), 1.52, .41, -.75));
  const dv = K.mesh(new T.BoxGeometry(1.55, .09, 1.7), K.mat(duvet, { roughness: .95 }), 1.22, .56, -.75); scene.add(dv);
  scene.add(K.mesh(new T.BoxGeometry(.12, 1.05, 1.75), K.mat(who === 'aina' ? 0xe8d8d4 : 0x3a3a40, { roughness: .9 }), 2.56, .78, -.75));
  for (const z of [-1.15, -.38]) { const pw = K.mesh(new T.SphereGeometry(.3, 24, 12), K.mat(0xf2efe8, { roughness: .95 }), 2.28, .63, z); pw.scale.set(.42, .26, 1); scene.add(pw); }
  // bedside table + lamp (warm practical, in frame in many shots: blooms and makes a soft flare)
  scene.add(K.mesh(new T.BoxGeometry(.45, .5, .4), K.mat(0x3a2c22, { roughness: .6 }), 2.3, .25, .48));
  scene.add(K.mesh(new T.CylinderGeometry(.06, .08, .32, 20), K.mat(0xc8b8a0, { roughness: .5 }), 2.3, .66, .48));
  const shade = K.mesh(new T.CylinderGeometry(.13, .19, .22, 32, 1, true), new T.MeshStandardMaterial({ color: 0xf6e8d0, emissive: 0xffc890, emissiveIntensity: 1.6, side: T.DoubleSide, roughness: .9 }), 2.3, .92, .48); scene.add(shade);
  const bulb = new T.Mesh(new T.SphereGeometry(.05, 16, 10), HDR(0xffd8a0, 6)); bulb.position.set(2.3, .9, .48); scene.add(bulb); scene.lamp = bulb.position.clone();
  const ll = new T.PointLight(0xffb870, o.lamp ?? 3.4, 5, 1.5); ll.position.set(2.3, .95, .48); ll.castShadow = true; ll.shadow.mapSize.set(1024, 1024); ll.shadow.radius = 6; ll.shadow.bias = -.003; scene.add(ll);
  // desk under the window on the left, a closed laptop, a mug; a rug
  scene.add(K.mesh(new T.BoxGeometry(1.2, .05, .55), K.mat(0x2a211c, { roughness: .55 }), -1.6, .75, -2.2));
  for (const x of [-2.15, -1.05]) scene.add(K.mesh(new T.BoxGeometry(.05, .75, .5), K.mat(0x1c1612), x, .375, -2.2));
  scene.add(K.mesh(new T.BoxGeometry(.34, .02, .24), K.mat(0x8a8e96, { metalness: .7, roughness: .3 }), -1.7, .785, -2.2));
  const rug = K.mesh(new T.BoxGeometry(2.2, .015, 1.5), K.mat(who === 'aina' ? 0x8a7078 : 0x4a4a52, { roughness: 1 }), .9, .008, .9); scene.add(rug);
  scene.who = who; return scene;
}
/** someone sitting on the bed edge at x, facing +z (mattress top .55) */
function bedSit(p, x = 1.1, z = -.12) { P.reset(p); p.position.set(x, -.275, z); p.baseY = -.275; p.rotation.y = 0; K.sit(p); }
/** a phone with a live screen texture; a cool point light on its face lights whoever looks at it */
function phone5(tex, light = .22) { const g = phoneUp(tex); const l = new T.PointLight(0xbfd4ff, light, 1.3, 1.6); l.position.set(0, 0, .12); g.add(l); g.light = l; return g; }
/** hold the phone in the right hand at local spot (x,y,z) of p, screen turned toward point `face` */
function holdPhone(p, ph, x = .06, y = 1.04, z = .44, face) { const hp = holdObj(p, 'armR', LW(p, x, y, z), ph); const f = face || LW(p, 0, 1.62, .1), d = f.clone().sub(hp).normalize();
  ph.position.copy(hp).addScaledVector(d, .1); ph.position.y += .02; ph.lookAt(f); return hp; }   // the hand cups the back of the phone; the screen faces the eyes

// ---------------------------------------------------------------- the phone's screens ----------------------------------------------------------------
/** wrap text into lines of at most w px */
function wrapT(g, s, w) { const out = []; let line = ''; for (const word of s.split(' ')) { const t = line ? line + ' ' + word : word; if (g.measureText(t).width > w && line) { out.push(line); line = word; } else line = t; } if (line) out.push(line); return out; }
function avatar(g, x, y, r, col, ch) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `800 ${r}px Inter, Arial`; g.textAlign = 'center'; g.fillText(ch, x, y + r * .36); g.textAlign = 'left'; }
/** the death certificate as an image (drawn into any canvas at x,y with width w); hl 0..1 rings the date */
function drawCert(g, x, y, w, hl = 0, hlRow = 'date') { const h = w * 1.38, s = w / 500; g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#f1ede2'; g.fillRect(0, 0, 500, 690); g.strokeStyle = '#7a8a9a'; g.lineWidth = 3; g.strokeRect(14, 14, 472, 662);
  g.fillStyle = 'rgba(120,140,160,.12)'; g.beginPath(); g.arc(250, 330, 150, 0, 7); g.fill();
  g.fillStyle = '#2a3442'; g.textAlign = 'center'; g.font = '700 20px Inter, Arial'; g.fillText('JABATAN PENDAFTARAN NEGARA', 250, 62); g.font = '900 38px Inter, Arial'; g.fillText('SIJIL KEMATIAN', 250, 112);
  g.font = '500 16px Inter, Arial'; g.fillStyle = '#556'; g.fillText('No. Daftar: KL 0451762', 250, 140); g.textAlign = 'left';
  const rows = [['Nama', 'ZARINA BINTI HAMZAH'], ['No. K/P', '640312-14-5528'], ['Tarikh Kematian', '24 DISEMBER 2016'], ['Masa', '11.40 malam'], ['Tempat', 'Hospital Kuala Lumpur'], ['Sebab', 'Kegagalan jantung']];
  rows.forEach(([a, b], i) => { const yy = 200 + i * 66; g.fillStyle = '#6a7484'; g.font = '600 17px Inter, Arial'; g.fillText(a, 46, yy); g.fillStyle = '#1a2230'; g.font = (i === 2 ? '900 30px' : '700 24px') + ' Inter, Arial'; g.fillText(b, 46, yy + 32);
    if (i === 2 && hl > 0) { g.strokeStyle = `rgba(230,40,40,${hl})`; g.lineWidth = 6; g.beginPath(); g.ellipse(190, yy + 20, 170 + 8 * (1 - hl), 34, -.03, 0, 2 * PI * Math.min(1, hl * 1.2)); g.stroke(); } });
  g.save(); g.translate(380, 600); g.rotate(-.18); g.strokeStyle = 'rgba(160,40,40,.65)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 56, 0, 7); g.stroke(); g.font = '800 14px Inter, Arial'; g.fillStyle = 'rgba(160,40,40,.7)'; g.textAlign = 'center'; g.fillText('PENDAFTAR', 0, -6); g.fillText('KUALA LUMPUR', 0, 14); g.restore();
  g.restore(); g.textAlign = 'left'; return h; }
/** the clip of me carrying my box out, rendered once from a small scene into an image the feed shows */
let _clip = null;
function clipImage() { if (_clip) return _clip;
  const sc = liftSet(); const h = haziq(), bx = kotak(); boxContents(bx); sc.add(h, bx); at(h, 0, -.85, 0); P.reset(h); stand(h, 1); h.updateMatrixWorld(true);
  bx.position.copy(LW(h, 0, 1.0, .36)); bx.rotation.y = 0; bx.scale.setScalar(.8); reach(h, 'armL', LW(h, -.17, 1.0, .3)); reach(h, 'armR', LW(h, .17, 1.0, .3)); lookAt(h, V3(0, 1.4, 2), .5); P.brows(h, -.2);
  const cam = new T.PerspectiveCamera(42, 300 / 420, .05, 50); cam.position.set(.35, 1.55, 1.2); cam.lookAt(0, 1.2, -.8);
  const R = K.renderer, rt = new T.WebGLRenderTarget(300, 420, { samples: 4 }); R.setRenderTarget(rt); R.render(sc, cam); const px = new Uint8Array(300 * 420 * 4); R.readRenderTargetPixels(rt, 0, 0, 300, 420, px); R.setRenderTarget(null); rt.dispose();
  const c = document.createElement('canvas'); c.width = 300; c.height = 420; const g = c.getContext('2d'), id = g.createImageData(300, 420);
  for (let y = 0; y < 420; y++) for (let x = 0; x < 300; x++) { const s = ((419 - y) * 300 + x) * 4, d = (y * 300 + x) * 4; for (let k = 0; k < 3; k++) id.data[d + k] = Math.min(255, Math.pow(px[s + k] / 255, 1 / 2.2) * 255 * 1.05); id.data[d + 3] = 255; }
  g.putImageData(id, 0, 0); _clip = c; return c; }
/** all of this episode's phone screens. mode: lock | feed | comments | cert | penipu | chat. tl: per-mode timing (T0 seconds) */
function phoneUI(mode, tl = {}) {
  return screenTex((g, T0) => {
    const W = SCW, H = SCH;
    if (mode === 'lock') { bgGrad(g, '#0e1426', '#251a30'); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '300 150px Inter, Arial'; g.fillText(tl.time || '2:00', W / 2, 300); g.font = '500 30px Inter, Arial'; g.fillText(tl.date || 'Jumaat, 26 Disember', W / 2, 352); g.textAlign = 'left';
      const n = tl.notifs || []; n.forEach((nf, i) => { const a = clamp((T0 - nf.t) / .35); if (a <= 0) return; const y = 430 + i * 150 - 30 * (1 - a); g.globalAlpha = a; rr(g, 30, y, W - 60, 130, 26, 'rgba(255,255,255,.16)'); avatar(g, 92, y + 64, 34, nf.col || '#2fbf5a', nf.ch || 'A');
        g.fillStyle = '#fff'; g.font = '800 30px Inter, Arial'; g.fillText(nf.from, 144, y + 52); g.font = '400 27px Inter, Arial'; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(nf.text, 144, y + 94); g.font = '400 22px Inter, Arial'; g.fillStyle = 'rgba(255,255,255,.6)'; g.fillText('sekarang', W - 150, y + 52); g.globalAlpha = 1; }); return; }
    if (mode === 'feed') { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); const im = clipImage(), z = 1 + .04 * Math.sin(T0 * .3); g.save(); g.translate(W / 2, H / 2 - 40); g.scale(z, z); g.drawImage(im, -W / 2, -H * .42, W, H * .84); g.restore();
      const gr = g.createLinearGradient(0, H * .55, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.85)'); g.fillStyle = gr; g.fillRect(0, H * .55, W, H * .45); statusBar(g, tl.time || '11:52');
      const v = tl.views ? tl.views(T0) : 1000000, vs = v >= 1e6 ? (v / 1e6).toFixed(1).replace('.', ',') + 'J' : Math.round(v / 1000) + 'K';
      g.fillStyle = '#fff'; g.font = '800 30px Inter, Arial'; g.fillText('@kakitularMY', 30, H - 250); g.font = '500 28px Inter, Arial'; wrapT(g, tl.caption || 'Anak Tan Sri menyamar jadi driver… nak rampas syarikat ayah 😳 #viral #tansri', W - 150).forEach((l, i) => g.fillText(l, 30, H - 205 + i * 36));
      g.font = '700 26px Inter, Arial'; g.fillStyle = '#ff4a5a'; g.fillText('▶ ' + vs + ' tontonan', 30, H - 110); const pv = (T0 * .12) % 1; g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(0, H - 8, W, 8); g.fillStyle = '#fff'; g.fillRect(0, H - 8, W * pv, 8);
      [['♥', '84,2K'], ['💬', '12,7K'], ['↗', '31K']].forEach(([ic, n], i) => { const y = H - 560 + i * 120; g.fillStyle = 'rgba(255,255,255,.95)'; g.textAlign = 'center'; g.font = '800 54px Inter, Arial'; g.fillText(ic, W - 60, y); g.font = '700 22px Inter, Arial'; g.fillText(n, W - 60, y + 36); g.textAlign = 'left'; });
      if (tl.pulse) { const a = clamp(1 - Math.abs(T0 - tl.pulse) / .6); if (a > 0) { g.fillStyle = `rgba(255,74,90,${.25 * a})`; rr(g, 20, H - 145, 330, 52, 14, `rgba(255,74,90,${.25 * a})`); } }
      return; }
    if (mode === 'comments' || mode === 'penipu') { g.fillStyle = '#121214'; g.fillRect(0, 0, W, H); statusBar(g, tl.time || '11:58'); g.fillStyle = '#fff'; g.font = '800 30px Inter, Arial'; g.textAlign = 'center'; g.fillText('12,7K komen', W / 2, 130); g.textAlign = 'left';
      g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, 160, W, 2);
      const list = mode === 'penipu' ? [['zack.95', 'PENIPU.', '#7a5af8'], ['mira_ah', 'driver penipu', '#e86a4a'], ['hairi', 'sijil kematian tak tipu bro', '#3aa0e8'], ['nadd', 'penipu dari dulu', '#d84a8a'], ['amir.k', 'PENIPU PENIPU', '#4ac88a'], ['yus', 'kesian ayah dia kena tipu', '#e8b04a'], ['farah', 'penipu 🤡', '#8a8af8'], ['ijat', 'report polis terus', '#e85a5a']]
        : [['kak.yah', 'kesian ayah dia', '#e8b04a'], ['firdaus.hashim', 'Hantu pun boleh sign ke, driver? 👻', '#c8a040', true], ['mira_ah', 'wasiat palsu ke ni?', '#e86a4a'], ['zack.95', 'tunggu esok', '#7a5af8']];
      const sc = mode === 'penipu' ? (T0 - (tl.t0 || 0)) * 160 : (tl.scroll ? tl.scroll(T0) : 0);
      let yc = 200; list.forEach(([u, txt, col, star], i) => { const y = yc - sc; yc += star ? 600 : 150; if (y < 120 || y > H) return;
        const hl = star && tl.hl ? tl.hl(T0) : 0; if (hl > 0) { g.fillStyle = `rgba(232,197,106,${.16 * hl})`; g.fillRect(0, y - 20, W, 560); }
        avatar(g, 62, y + 30, 32, col, u[0].toUpperCase()); g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '600 24px Inter, Arial'; g.fillText(u, 112, y + 14);
        g.fillStyle = '#fff'; g.font = (mode === 'penipu' ? '800 34px' : '500 30px') + ' Inter, Arial'; wrapT(g, txt, W - 160).forEach((l, k) => g.fillText(l, 112, y + 56 + k * 38));
        if (star) { const a = tl.img ? tl.img(T0) : 1; g.globalAlpha = a; rr(g, 112, y + 100, 300, 410, 16, '#333'); drawCert(g, 112, y + 100, 300, 0); g.globalAlpha = 1; g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '500 22px Inter, Arial'; g.fillText('♥ 9,8K   · Balas', 112, y + 545); } });
      return; }
    if (mode === 'cert') { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); statusBar(g, tl.time || '11:59'); const z = tl.zoom ? tl.zoom(T0) : [1, 0, 0]; g.save(); g.translate(W / 2 + z[1], H / 2 + z[2]); g.scale(z[0], z[0]); drawCert(g, -270, -372, 540, tl.hl ? tl.hl(T0) : 0); g.restore(); return; }
    if (mode === 'chat') { g.fillStyle = '#0b141a'; g.fillRect(0, 0, W, H); statusBar(g, tl.time || '2:00'); g.fillStyle = '#1f2c34'; g.fillRect(0, 90, W, 110); avatar(g, 80, 145, 36, '#d84a8a', 'A'); g.fillStyle = '#fff'; g.font = '700 32px Inter, Arial'; g.fillText('Aina', 132, 140);
      g.font = '400 22px Inter, Arial'; g.fillStyle = 'rgba(255,255,255,.6)'; const typing = (tl.typing || []).some(([a, b]) => T0 > a && T0 < b); g.fillText(typing ? 'sedang menaip…' : 'dalam talian', 132, 172);
      let y = 260; (tl.msgs || []).forEach(m => { const a = clamp((T0 - m.t) / .3); if (a <= 0) return; g.font = '400 30px Inter, Arial'; const ls = wrapT(g, m.text, 400), bw = Math.max(...ls.map(l => g.measureText(l).width)) + 44, bh = ls.length * 40 + 50;
        g.globalAlpha = a; rr(g, 26, y, bw, bh, 18, '#202c33'); g.fillStyle = '#e9edef'; ls.forEach((l, k) => g.fillText(l, 48, y + 46 + k * 40)); g.fillStyle = 'rgba(255,255,255,.5)'; g.font = '400 20px Inter, Arial'; g.fillText(m.at || '2:00 pg', 26 + bw - 92, y + bh - 12); g.globalAlpha = 1; y += bh + 22; });
      if (typing) { rr(g, 26, y, 120, 64, 22, '#202c33'); for (let i = 0; i < 3; i++) { const b = .5 + .5 * Math.sin(T0 * 9 - i * .9); g.fillStyle = `rgba(233,237,239,${.4 + .5 * b})`; g.beginPath(); g.arc(60 + i * 26, y + 32 - 5 * b, 8, 0, 7); g.fill(); } }
      return; }
  });
}

// ---------------------------------------------------------------- Rina's house: the front at night ----------------------------------------------------------------
/** a terrace house at night: the porch lamp on, the door (hinged at x -0.6, opens inward), a pair of men's shoes on the step that are not mine */
function rinaFront() {
  const scene = new T.Scene(); scene.background = new T.Color(0x070a14); scene.fog = new T.Fog(0x0a0e1a, 14, 45);
  scene.add(new T.HemisphereLight(0x4a5a88, 0x1a1612, .75));
  const wallM = K.mat(0xd8cdb4, { roughness: .95 }), trim = K.mat(0x6a5a48, { roughness: .8 });
  // ground: road, kerb, yard, porch
  scene.add(K.mesh(new T.BoxGeometry(40, .04, 12), K.mat(0x1c1d22, { roughness: .9 }), 0, -.02, 11));
  scene.add(K.mesh(new T.BoxGeometry(40, .1, 4.4), K.mat(0x55524c, { roughness: .9 }), 0, .03, 2.2));
  scene.add(K.mesh(new T.BoxGeometry(5.2, .16, 1.8), K.mat(0x8a6a5a, { roughness: .7 }), 0, .08, .9));
  // house front (z 0 plane), two storeys; the door opening x -0.6..0.3, y .16..2.26
  scene.add(K.mesh(new T.BoxGeometry(2.2, 2.3, .2), wallM, -1.7, 1.31, -.1), K.mesh(new T.BoxGeometry(3.0, 2.3, .2), wallM, 1.8, 1.31, -.1));
  scene.add(K.mesh(new T.BoxGeometry(.9, .2, .2), wallM, -.15, 2.36, -.1), K.mesh(new T.BoxGeometry(7.2, 3.0, .2), wallM, .3, 3.96, -.1));
  // porch roof
  scene.add(K.mesh(new T.BoxGeometry(5.4, .12, 1.9), K.mat(0x4a3a30, { roughness: .8 }), 0, 2.62, .85));
  for (const x of [-2.5, 2.5]) scene.add(K.mesh(new T.CylinderGeometry(.08, .08, 2.46, 16), trim, x, 1.39, 1.7));
  // windows with warm curtains lit from inside
  const win = (x, y, w, h, on) => { scene.add(K.mesh(new T.BoxGeometry(w + .1, h + .1, .06), trim, x, y, .02)); const m = on ? new T.MeshStandardMaterial({ color: 0xf0c890, emissive: 0xffb060, emissiveIntensity: .9, roughness: .9 }) : K.mat(0x1a2030, { roughness: .2 });
    scene.add(K.mesh(new T.PlaneGeometry(w, h), m, x, y, .06)); for (let i = 1; i < 3; i++) scene.add(K.mesh(new T.BoxGeometry(.025, h, .03), trim, x - w / 2 + i * w / 3, y, .07)); };
  win(1.6, 1.45, 1.6, 1.1, true); win(-1.7, 3.95, 1.0, .9, false); win(1.6, 3.95, 1.4, .9, true);
  // the door: a hinged leaf (pivot at x -0.6), with a handle; a warm hall light beyond it
  const dg = new T.Group(); dg.position.set(-.6, .16, -.05); scene.add(dg);
  dg.add(K.mesh(new T.BoxGeometry(.9, 2.1, .05), K.mat(0x5a3a26, { roughness: .6 }), .45, 1.05, 0));
  for (const y of [.55, 1.55]) dg.add(K.mesh(new T.BoxGeometry(.66, .7, .02), K.mat(0x4a2e1e, { roughness: .6 }), .45, y, .03));
  dg.add(K.mesh(new T.CylinderGeometry(.018, .018, .12, 12), K.mat(0xc8a860, { metalness: .9, roughness: .25 }), .8, 1.0, .06)); dg.children.slice(-1)[0].rotation.x = PI / 2;
  scene.door = dg; dg.open = k => { dg.rotation.y = 1.25 * clamp(k); };
  scene.add(K.mesh(new T.BoxGeometry(3, 2.4, .1), K.mat(0xc8b090), -.15, 1.36, -1.8)); const hall = new T.PointLight(0xffc080, 2.2, 3.5, 1.6); hall.position.set(-.1, 2.0, -1.0); scene.add(hall);
  scene.add(K.mesh(new T.BoxGeometry(3, .04, 2), K.mat(0x8a6a50), -.15, .14, -.95));
  // porch lamp (the flare source)
  scene.add(K.mesh(new T.BoxGeometry(.14, .2, .1), K.mat(0x1a1a1e, { metalness: .5 }), -1.05, 2.2, .02));
  const pb = new T.Mesh(new T.SphereGeometry(.055, 16, 10), HDR(0xffd090, 8)); pb.position.set(-1.05, 2.17, .1); scene.add(pb); scene.lamp = pb.position.clone();
  const pl = new T.PointLight(0xffb868, 3.0, 6, 1.5); pl.position.set(-1.05, 2.1, .3); pl.castShadow = true; pl.shadow.mapSize.set(1024, 1024); pl.shadow.radius = 5; pl.shadow.bias = -.003; scene.add(pl);
  // shoes on the step: Rina's slippers, and a pair of men's black leather shoes
  const sh = (x, z, col, ry, s = 1) => { const m = K.mesh(new T.BoxGeometry(.1 * s, .07, .27 * s), K.mat(col, { roughness: .35, metalness: .1 }), x, .195, z); m.rotation.y = ry; scene.add(m); };
  sh(.55, .45, 0x3a2a4a, .1, .9); sh(.68, .47, 0x3a2a4a, -.05, .9); sh(-.95, .5, 0x0c0c0e, -.15); sh(-.8, .52, 0x0c0c0e, .08);
  // potted plants, a low front wall + open grille gate at z 4.2, the street lamp and the street beyond
  for (const [x, s] of [[1.15, 1], [2.1, .8], [-2.1, 1.1]]) { scene.add(cyl(.16 * s, .12 * s, .3 * s, 0x8a5a3a, x, .3 + .15 * s, .55, 20)); const b = K.mesh(new T.SphereGeometry(.26 * s, 20, 12), K.mat(0x2a5a32, { roughness: .9 }), x, .66 + .3 * s, .55); scene.add(b); }
  for (const x of [-3.2, -1.2]) scene.add(K.mesh(new T.BoxGeometry(2.0, .9, .18), wallM, x - .0, .45, 4.25)); scene.add(K.mesh(new T.BoxGeometry(2.0, .9, .18), wallM, 3.2, .45, 4.25));
  for (const x of [-2.2, 2.2]) scene.add(K.mesh(new T.BoxGeometry(.3, 1.3, .3), wallM, x, .65, 4.25));
  const gm = K.mat(0x1a1a1c, { metalness: .6, roughness: .4 }); for (let i = 0; i < 12; i++) scene.add(K.mesh(new T.BoxGeometry(.03, 1.1, .03), gm, 2.08, .6, 4.35 - i * .1)); scene.add(K.mesh(new T.BoxGeometry(.04, .05, 1.2), gm, 2.08, 1.12, 3.8), K.mesh(new T.BoxGeometry(.04, .05, 1.2), gm, 2.08, .1, 3.8));   // the gate stands open
  const pole = cyl(.06, .08, 5.2, 0x3a3c40, 4.2, 2.6, 5.6, 16); scene.add(pole); scene.add(K.mesh(new T.BoxGeometry(.9, .08, .2), K.mat(0x3a3c40), 3.8, 5.15, 5.6));
  const sb = new T.Mesh(new T.BoxGeometry(.4, .04, .14), HDR(0xdfe8ff, 6)); sb.position.set(3.55, 5.1, 5.6); scene.add(sb); scene.street = sb.position.clone();
  const sp = new T.SpotLight(0xd8e4ff, 40, 14, .7, .5, 1.4); sp.position.set(3.55, 5.0, 5.6); sp.target.position.set(2.5, 0, 4); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -.002; scene.add(sp, sp.target);
  // houses across the street and far street lamps (bokeh)
  for (let i = -3; i <= 3; i++) { scene.add(K.mesh(new T.BoxGeometry(6.6, 5, .3), K.mat(0x1c1e26, { roughness: 1 }), i * 7, 2.5, 17.5)); if (i % 2) { const w = new T.Mesh(new T.PlaneGeometry(1.2, .9), HDR(0xffc078, 1.4)); w.position.set(i * 7 + 1, 1.6, 17.3); w.rotation.y = PI; scene.add(w); } }
  for (let i = -6; i <= 6; i++) { if (i === 0) continue; const b = new T.Mesh(new T.SphereGeometry(.12, 12, 8), HDR(0xffcf90, 6)); b.position.set(i * 6.5 + 4.2, 5.0, 7.2 + (i % 2) * 9); scene.add(b); }
  return scene;
}

// ---------------------------------------------------------------- Rina's kitchen ----------------------------------------------------------------
/** the old photograph: young Rina holding a two-year-old boy, rendered once and printed sepia; and its back, with handwriting */
let _photo = null;
function photoImages() { if (_photo) return _photo;
  const sc = new T.Scene(); sc.background = new T.Color(0x8a8070); sc.add(new T.HemisphereLight(0xfff4e0, 0x5a4a3a, 1.1)); const kl = new T.DirectionalLight(0xfff0dc, 1.6); kl.position.set(2, 3, 4); sc.add(kl);
  const bd = new T.Mesh(new T.PlaneGeometry(6, 4), K.mat(0x9a8c78, { roughness: 1 })); bd.position.set(0, 1.4, -1.2); sc.add(bd);
  const r = rina(); sc.add(r); at(r, 0, 0, 0); P.reset(r); stand(r, 0, { arms: true });
  const b = boy({ skin: 0xd8a47a, hair: 0x1a120c, top: 0xe8e0d0, bottom: 0x4a5a7a, shoes: 0x3a2a20, s: [.42, .42, .42] }); sc.add(b); r.updateMatrixWorld(true);
  b.position.copy(LW(r, .02, .62, .3)); b.rotation.y = .3; P.reset(b); b.position.y = .62; b.parts.legL.rotation.x = b.parts.legR.rotation.x = -1.3;
  reach(r, 'armL', LW(r, -.12, .95, .32)); reach(r, 'armR', LW(r, .14, 1.12, .3)); lookAt(r, V3(0, 1.5, 3), .6); smirk(r, .35, 1); lookAt(b, V3(0, 1.4, 3), .5);
  const cam = new T.PerspectiveCamera(34, 320 / 400, .05, 30); cam.position.set(0, 1.35, 3.1); cam.lookAt(0, 1.18, 0);
  const R = K.renderer, rt = new T.WebGLRenderTarget(320, 400, { samples: 4 }); R.setRenderTarget(rt); R.render(sc, cam); const px = new Uint8Array(320 * 400 * 4); R.readRenderTargetPixels(rt, 0, 0, 320, 400, px); R.setRenderTarget(null); rt.dispose();
  const c = document.createElement('canvas'); c.width = 380; c.height = 480; const g = c.getContext('2d'); g.fillStyle = '#efe6d2'; g.fillRect(0, 0, 380, 480);
  const id = g.createImageData(320, 400);
  for (let y = 0; y < 400; y++) for (let x = 0; x < 320; x++) { const s = ((399 - y) * 320 + x) * 4, d = (y * 320 + x) * 4; const l = (.3 * px[s] + .59 * px[s + 1] + .11 * px[s + 2]) / 255, lg = Math.pow(l, 1 / 2.2);
    const v = 1 - .55 * Math.pow(Math.hypot((x - 160) / 180, (y - 200) / 220), 2.2); const q = clamp(lg * 1.05 * v + .04);
    id.data[d] = 255 * clamp(q * 1.06 + .03); id.data[d + 1] = 255 * clamp(q * .9 + .02); id.data[d + 2] = 255 * clamp(q * .68); id.data[d + 3] = 255; }
  g.putImageData(id, 30, 30); g.fillStyle = 'rgba(120,90,50,.08)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc((i * 97) % 380, (i * 151) % 480, 6 + (i % 5) * 5, 0, 7); g.fill(); }
  const back = canvasTex(380, 480, (q, w, h) => { q.fillStyle = '#e8dcc0'; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(140,110,60,.12)'; for (let i = 0; i < 20; i++) { q.beginPath(); q.arc((i * 113) % w, (i * 71) % h, 10 + (i % 4) * 9, 0, 7); q.fill(); }
    q.save(); q.translate(190, 230); q.rotate(-.06); q.fillStyle = '#1c2a5a'; q.textAlign = 'center'; q.font = 'italic 64px "URW Chancery L", "Z003", "Bitstream Charter", Georgia, serif'; q.fillText('Firdaus.', 0, -20); q.font = 'italic 50px "URW Chancery L", "Z003", "Bitstream Charter", Georgia, serif'; q.fillText('Dua tahun.', 0, 50);
    q.font = 'italic 30px "Bitstream Charter", Georgia, serif'; q.fillStyle = '#4a4a6a'; q.fillText('— 1996', 70, 120); q.restore(); });
  const front = new T.CanvasTexture(c); front.colorSpace = T.SRGBColorSpace; front.anisotropy = 8;
  _photo = { front, back }; return _photo; }
/** a framed photo (group origin at its centre; front faces +z) */
function photoFrame() { const { front, back } = photoImages(), g = new T.Group(); const wd = K.mat(0x5a3a22, { roughness: .55 });
  for (const [w, h, x, y] of [[.36, .03, 0, .215], [.36, .03, 0, -.215], [.03, .46, -.165, 0], [.03, .46, .165, 0]]) g.add(K.mesh(new T.BoxGeometry(w, h, .025), wd, x, y, 0));
  const f = new T.Mesh(new T.PlaneGeometry(.3, .4), new T.MeshStandardMaterial({ map: front, roughness: .7 })); f.position.z = .004; g.add(f);
  const bk = new T.Mesh(new T.PlaneGeometry(.3, .4), new T.MeshStandardMaterial({ map: back, roughness: .9 })); bk.position.z = -.006; bk.rotation.set(0, PI, PI); g.add(bk);   // the back reads upright once the frame is flipped over its horizontal axis
  g.add(K.mesh(new T.BoxGeometry(.3, .4, .006), K.mat(0x3a2a1a), 0, 0, -.001)); return g; }
/** steam: soft wisps rising from a cup (animated in scene.life, smooth sine motion, no noise) */
function steam(scene, x, y, z, seed = 1) {
  const tex = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.15, 'rgba(255,255,255,.9)'); gr.addColorStop(.6, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const sg = g.createLinearGradient(0, 0, w, 0); sg.addColorStop(0, 'rgba(0,0,0,1)'); sg.addColorStop(.5, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = sg; g.fillRect(0, 0, w, h); });
  const ws = []; for (let i = 0; i < 3; i++) { const geo = new T.PlaneGeometry(.035, .22, 1, 16), m = new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: .32, depthWrite: false, side: T.DoubleSide, color: 0xfff6ec });
    m.userData.camPass = true; const w = new T.Mesh(geo, m); w.castShadow = false; w.receiveShadow = false; w.position.set(x, y + .11, z); w.rotation.y = i * 1.05 + seed; scene.add(w); ws.push({ w, base: geo.attributes.position.array.slice(), ph: i * 2.1 + seed }); }
  addLife(scene, T0 => ws.forEach(({ w, base, ph }) => { const p = w.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const yy = base[k * 3 + 1] + .11; p.array[k * 3] = base[k * 3] + Math.sin(yy * 22 - T0 * 2.2 + ph) * .012 * (yy / .22) + Math.sin(T0 * .7 + ph) * .006 * yy / .22; }
    p.needsUpdate = true; w.material.opacity = .26 + .08 * Math.sin(T0 * 1.3 + ph); w.rotation.y += 0; }));
  return ws; }
function cup(x, z, rot = 0) { const g = new T.Group(); g.position.set(x, .785, z); g.rotation.y = rot; const cm = K.mat(0xf4f0e8, { roughness: .35 });
  g.add(K.mesh(new T.CylinderGeometry(.075, .075, .008, 32), cm, 0, .004, 0));
  const body = new T.Mesh(new T.LatheGeometry([V3(0, 0, 0), V3(.032, 0, 0), V3(.04, .01, 0), V3(.044, .075, 0), V3(.041, .075, 0), V3(.037, .012, 0), V3(0, .012, 0)].map(v => new T.Vector2(v.x, v.y)), 40), cm); body.position.y = .008; body.castShadow = body.receiveShadow = true; g.add(body);
  const cf = K.mesh(new T.CylinderGeometry(.039, .039, .004, 32), K.mat(0x2a160c, { roughness: .15 }), 0, .072, 0); g.add(cf);
  const h = K.mesh(new T.TorusGeometry(.02, .005, 10, 24, PI * 1.2), cm, .05, .045, 0); h.rotation.z = -PI * .6; g.add(h); return g; }
/** the kitchen: table with two cups still steaming under a pendant lamp; the old photo on the right wall (x 3); the hall doorway in the left wall (x -3, z -.3..0.6) */
function kitchen() {
  const scene = new T.Scene(); scene.background = new T.Color(0x0a0a10);
  scene.add(new T.HemisphereLight(0xffe8cc, 0x2a2018, .28));
  const wallM = K.mat(0xd8c8a8, { roughness: .95 }), wall2 = K.mat(0xcdbb98, { roughness: .95 });
  const tex = canvasTex(256, 256, (g, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#b8a88a' : '#d8ccb0'; g.fillRect(x * 64, y * 64, 64, 64); } }, [6, 6]);
  scene.add(K.mesh(new T.BoxGeometry(6, .04, 6), new T.MeshStandardMaterial({ map: tex, roughness: .5 }), 0, -.02, 0));
  scene.add(K.mesh(new T.BoxGeometry(6, 2.8, .12), wallM, 0, 1.4, -3.0));
  scene.add(K.mesh(new T.BoxGeometry(.12, 2.8, 6), wall2, 3.0, 1.4, 0));
  scene.add(K.mesh(new T.BoxGeometry(.12, 2.8, 2.7), wall2, -3.0, 1.4, -1.65), K.mesh(new T.BoxGeometry(.12, 2.8, 2.4), wall2, -3.0, 1.4, 1.8), K.mesh(new T.BoxGeometry(.12, .7, .9), wall2, -3.0, 2.45, .15));
  scene.add(K.mesh(new T.BoxGeometry(6, 2.8, .12), wallM, 0, 1.4, 3.0)); scene.add(K.mesh(new T.BoxGeometry(6, .1, 6), K.mat(0xe8e0d0), 0, 2.85, 0));
  // the hall beyond the doorway: a dim warm lamp (it backlights whoever stands in the door)
  scene.add(K.mesh(new T.BoxGeometry(.12, 2.8, 3), K.mat(0xb8a080), -4.3, 1.4, .15)); scene.add(K.mesh(new T.BoxGeometry(1.3, .04, 3), K.mat(0x7a5a40), -3.65, -.02, .15));
  const hb = new T.Mesh(new T.SphereGeometry(.06, 16, 10), HDR(0xffc888, 5)); hb.position.set(-4.0, 2.3, .9); scene.add(hb); scene.hallLamp = hb.position.clone();
  const hl = new T.PointLight(0xffb870, 1.6, 3.5, 1.6); hl.position.set(-3.9, 2.2, .7); scene.add(hl);
  // counter along the back wall, upper cabinets, sink, kettle, the fridge
  const cab = K.mat(0x6a7a6a, { roughness: .6 }), top = K.mat(0x3a3836, { roughness: .3 });
  scene.add(K.mesh(new T.BoxGeometry(4.2, .86, .6), cab, .4, .43, -2.65), K.mesh(new T.BoxGeometry(4.3, .05, .64), top, .4, .885, -2.65));
  for (let i = 0; i < 6; i++) scene.add(K.mesh(new T.BoxGeometry(.66, .78, .02), K.mat(0x5a6a5a, { roughness: .6 }), -1.25 + i * .7, .43, -2.34));
  scene.add(K.mesh(new T.BoxGeometry(4.2, .7, .35), cab, .4, 2.15, -2.8));
  scene.add(K.mesh(new T.BoxGeometry(.5, .02, .36), K.mat(0xa8acb0, { metalness: .9, roughness: .25 }), .9, .9, -2.62));
  scene.add(cyl(.09, .1, .2, 0xd8d8dc, -.6, 1.0, -2.6, 24)); scene.add(K.mesh(new T.BoxGeometry(.7, 1.85, .7), K.mat(0xe8e8ea, { roughness: .4 }), -2.5, .925, -2.55));
  // window over the sink: night outside, one far street light (bokeh)
  scene.add(K.mesh(new T.BoxGeometry(1.0, .7, .02), K.mat(0x0c1424, { roughness: .1 }), .9, 1.5, -2.93)); scene.add(K.mesh(new T.BoxGeometry(1.06, .04, .05), K.mat(0xe8e0d0), .9, 1.15, -2.92));
  // dining table + 4 chairs, two cups, a sugar tin; the pendant lamp
  const wood = K.mat(0x7a5232, { roughness: .5 });
  scene.add(K.mesh(new T.BoxGeometry(1.5, .05, .9), wood, 0, .76, -.3)); for (const [x, z] of [[-.68, -.68], [.68, -.68], [-.68, .08], [.68, .08]]) scene.add(K.mesh(new T.BoxGeometry(.06, .74, .06), wood, x, .37, z));
  const chair = (x, z, ry) => { const c = new T.Group(); c.position.set(x, 0, z); c.rotation.y = ry; c.add(K.mesh(new T.BoxGeometry(.42, .04, .42), wood, 0, .46, 0)); for (const [a, b] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) c.add(K.mesh(new T.BoxGeometry(.04, .46, .04), wood, a, .23, b));
    c.add(K.mesh(new T.BoxGeometry(.42, .5, .04), wood, 0, .72, -.2)); scene.add(c); return c; };
  scene.chairs = [chair(-.4, -1.1, 0), chair(.4, -1.1, 0), chair(-.35, .5, PI), chair(.45, .5, PI + .35)];
  scene.cups = [cup(-.22, -.42, .4), cup(.28, -.26, -1.9)]; scene.add(...scene.cups);
  scene.cups.forEach((c, i) => steam(scene, c.position.x, .785, c.position.z, i * 3.1));
  scene.add(cyl(.06, .06, .12, 0xb83a2a, -.55, .845, -.55, 20));
  scene.add(K.mesh(new T.CylinderGeometry(.004, .004, 1.0, 8), K.mat(0x111111), 0, 2.3, -.3));
  const sh = K.mesh(new T.ConeGeometry(.26, .2, 36, 1, true), new T.MeshStandardMaterial({ color: 0x2a3a34, roughness: .5, side: T.DoubleSide }), 0, 1.72, -.3); scene.add(sh);
  const pb = new T.Mesh(new T.SphereGeometry(.07, 16, 10), HDR(0xffd8a0, 7)); pb.position.set(0, 1.64, -.3); scene.add(pb); scene.lamp = pb.position.clone();
  const pl = new T.PointLight(0xffc890, 3.4, 5, 1.5); pl.position.set(0, 1.58, -.3); pl.castShadow = true; pl.shadow.mapSize.set(2048, 2048); pl.shadow.radius = 5; pl.shadow.bias = -.002; scene.add(pl);
  // right wall: a low cabinet with a vase, the photo above it; a wall clock
  scene.add(K.mesh(new T.BoxGeometry(.4, .8, 1.0), K.mat(0x5a3e28, { roughness: .55 }), 2.78, .4, -.8));
  scene.add(cyl(.06, .08, .22, 0x3a6a8a, 2.78, .91, -1.05, 20));
  { const sp = new T.SpotLight(0xffe0b0, 6, 4, .35, .6, 1.5); sp.position.set(1.6, 2.6, -.8); sp.target.position.set(2.92, 1.5, -.8); scene.add(sp, sp.target); }
  const ph = photoFrame(); ph.position.set(2.925, 1.55, -.8); ph.rotation.y = -PI / 2; scene.add(ph); scene.photo = ph; scene.photoHome = { p: ph.position.clone(), r: ph.rotation.clone() };
  const clk = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f4f0e6'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#3a3030'; g.lineWidth = 8; g.stroke(); g.fillStyle = '#3a3030'; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; g.fillRect(128 + Math.sin(a) * 100 - 3, 128 - Math.cos(a) * 100 - 8, 6, 16); }
    g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(.35) * 55, 128 - Math.cos(.35) * 55); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(PI * .1) * 90, 128 - Math.cos(PI * .1) * 90); g.stroke(); });
  const ck = new T.Mesh(new T.CircleGeometry(.16, 40), new T.MeshStandardMaterial({ map: clk, roughness: .6 })); ck.position.set(2.935, 2.2, .6); ck.rotation.y = -PI / 2; scene.add(ck);
  return scene;
}
