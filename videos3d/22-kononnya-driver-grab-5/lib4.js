// ================= Episod 3: the board meeting. The board room (long table, seven directors, a big screen at the far end),
// Tan Sri (the chairman, Haziq's father), the directors, Aina's free hair rebuilt so it hangs from the head (nothing floats). =================

// ---------- hair helpers ----------
/** a smooth loft along a path: each ring is an ellipse (rx across, rz deep), so the piece has no edges at all.
 *  path(v) -> V3 centre, rx(v), rz(v), v 0..1; both ends close to a point (round). */
function loft(path, rx, rz, mat, nu = 48, nv = 40) {
  const pos = [], idx = [];
  for (let j = 0; j <= nv; j++) { const v = j / nv, c = path(v), a = rx(v), b = rz(v);
    for (let i = 0; i <= nu; i++) { const t = i / nu * 2 * PI; pos.push(c.x + Math.cos(t) * a, c.y, c.z + Math.sin(t) * b); } }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}
const endR = v => Math.sqrt(Math.max(0, Math.sin(PI * Math.min(1, v * 1.0001))));   // 0 at both ends, round

/** AINA: free hair rebuilt. A centre-parted cap over the skull, one long soft fall down the back (behind the jacket line),
 *  two front locks that frame the face and rest on the shoulders. Everything is a child of the head: it moves with it. */
function hairAina(p) {
  const h = p.parts.head, HC = p.HC || 0x2b1a12;
  ghost(h.children[1]); ghost(h.children[2]);
  h.children.slice(3).forEach(o => { if (o.isMesh && o.material && o.material.color && [HC, 0x3a2418].includes(o.material.color.getHex()) && o.geometry.type === 'SphereGeometry') ghost(o); });
  p.children.filter(o => o.isMesh && o.material && o.material.color && [HC, 0x3a2418].includes(o.material.color.getHex())).forEach(ghost);
  const HM = K.mat(HC, { roughness: .42, metalness: .1 });
  const line = phi => { const c = Math.cos(phi); return deg(112 + (58 - 112) * Math.pow(Math.max(0, c), 1.3) + (150 - 112) * Math.pow(Math.max(0, -c), 1.2)); };
  const thick = (phi, v) => { const part = -.007 * gs(angD(phi, 0) / .06) * sstep(.9, .6, v) * sstep(.05, .2, v);
    const vol = .02 + .016 * Math.pow(1 - v, .6) + .01 * Math.pow(Math.abs(Math.sin(phi)), 2) * v;
    return Math.max(.004, vol + part); };
  p.hair = hairCap(h, HM, line, thick);
  // the long fall: from inside the back of the cap down past the shoulder blades, held off the jacket
  const fall = loft(v => V3(0, lerp(.2, -.5, v), lerp(-.17, -.225, sstep(0, .45, v)) - .02 * sstep(.6, 1, v)),
    v => (.2 + .03 * sstep(.2, .7, v)) * Math.min(1, endR(v) * 1.4 + .25 * (v < .5 ? 1 : 0)), v => .07 * endR(v) + .004, HM);
  h.add(fall); p.hairFall = fall;
  // two front locks: from the temples, over the ears, ending on the shoulders
  for (const sx of [-1, 1]) {
    const lock = loft(v => V3(sx * lerp(.205, .215, v), lerp(.2, -.015, v), lerp(.04, -.04, v)), v => .035 * endR(v) + .002, v => .05 * endR(v) + .002, HM, 32, 24);
    h.add(lock);
  }
  return p;
}

// ---------- the cast ----------
/** a man in a dark suit: shirt, lapels, tie, a hair cap that hugs the head; optional glasses, moustache, grey */
function suitMan(o) {
  const p = boy({ skin: o.skin, hair: o.hair, top: o.suit, bottom: o.suit, shoes: 0x0e0e10, glasses: !!o.glasses, s: o.s || [1, 1, 1] });
  stripHair(p, o.hair);
  const [f, s, b] = o.line || [58, 84, 134];
  const line = phi => hl3(f, s, b)(phi) + deg(o.recede || 0) * gs(angD(Math.abs(phi), .55) / .3);
  const thick = (phi, v) => Math.max(.004, (o.top || .014) + .012 * Math.pow(1 - v, .8) + (o.quiff || 0) * gs(angD(phi, 0) / .8) * gs((v - .6) / .2) - .006 * Math.pow(Math.abs(Math.sin(phi)), 3) * v);
  p.hair = hairCap(p.parts.head, K.mat(o.hair, { roughness: o.gloss ? .3 : .62, metalness: o.gloss ? .15 : .04 }), line, thick);
  const lap = new T.Color(o.suit).multiplyScalar(.82).getHex();
  p.add(box(.16, .27, .008, o.shirt || 0xf4f4f2, 0, 1.295, .152));
  for (const sx of [-1, 1]) { const l = addC(p, box(.06, .34, .014, lap, sx * .085, 1.255, .158)); l.rotation.z = sx * .32; }
  p.add(box(.05, .045, .014, new T.Color(o.tie).multiplyScalar(.85).getHex(), 0, 1.405, .16)); addC(p, box(.048, .24, .01, o.tie, 0, 1.27, .16));
  if (o.pocket) p.add(box(.07, .03, .008, o.pocket, -.15, 1.3, .156));
  for (let i = 0; i < 2; i++) p.add(cyl(.012, .012, .006, 0x0e121e, 0, .98 + i * .1, .155, 14)).children.slice(-1)[0].rotation.x = PI / 2;
  if (o.moustache) { const m = K.mesh(new T.CapsuleGeometry(.013, .085, 8, 20).rotateZ(PI / 2), K.mat(o.moustache, { roughness: .7 }), 0, .186, .228); m.scale.set(1, 1, .55); m.rotation.x = -.12; p.parts.head.add(m); p.parts.stache = m; }
  softFace(p); shoulderLine(p); softCuffs(p);
  return p;
}
/** TAN SRI HASHIM: the chairman. Haziq's father: the same warm skin, silver swept-back hair with a high forehead,
 *  a silver moustache, gold-rim glasses, a charcoal three-piece look with a gold tie. Older, heavier, never smiles. */
function tansri() {
  const p = suitMan({ skin: 0xa8714e, hair: 0xb4b2ac, suit: 0x26272b, tie: 0xb08a2e, pocket: 0xd8c27a, line: [70, 88, 132], recede: 14, top: .012, gloss: 1, moustache: 0xc4c2bc, s: [1.06, 1.0, 1.06] });
  // gold-rim glasses (thin, sitting on the face)
  const gm = K.mat(0xc8a24a, { metalness: .9, roughness: .25 }), hd = p.parts.head;
  for (const sx of [-1, 1]) { const r = K.mesh(new T.TorusGeometry(.046, .0042, 10, 40), gm, sx * .085, .262, .232); r.scale.y = .78; hd.add(r);
    // temple: leaves the outer rim, hugs the side of the head 7 mm off the skin, rides over the ear and tucks behind it
    const surf = (y, z, off) => { const rr = Math.sqrt(Math.max(0, .0576 - ((y - .24) / 1.12) ** 2)) + off; return Math.sqrt(Math.max(0, rr * rr - z * z)); };
    const pts = [[.262, .232], [.263, .214], [.266, .17], [.27, .12], [.276, .07], [.283, .025], [.285, -.004], [.279, -.03], [.262, -.05], [.248, -.058]]
      .map(([y, z]) => V3(sx * Math.max(.1325, surf(y, z, .0075)), y, z));
    pts[0].x = sx * .1315;
    hd.add(K.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, .0034, 8, false), gm)); }
  const br = K.mesh(new T.TorusGeometry(.03, .0035, 8, 24, PI), gm, 0, .258, .233); hd.add(br);   // arched bridge, rim to rim
  // brows: silver, heavier
  for (const b of [p.parts.browL, p.parts.browR]) if (b) { b.material = new T.MeshBasicMaterial({ color: 0x6e6c66 }); b.scale.set(1.08, 1.25, 1); }
  // waistcoat line under the jacket
  p.add(box(.12, .1, .006, 0x34353a, 0, 1.12, .154));
  p.name = 'Tan Sri'; return p;
}
/** a director in a baju kurung / jacket with a soft tudung (same rolled-hem drape as Rina's, other colours) */
function ladyDirector(drape, jacket, skirt, skin) {
  const p = browsOn(mak());
  recolor(p, { 0x6a4fb0: drape, 0x4e3590: new T.Color(drape).multiplyScalar(.82).getHex(), 0xe07aa8: jacket, 0xc2578a: new T.Color(jacket).multiplyScalar(.8).getHex(), 0xd9a27a: skin });
  const old = []; p.traverse(o => { if (o.isMesh && o.geometry && (o.geometry.type === 'LatheGeometry' || (o.geometry.type === 'CylinderGeometry' && o.parent === p && o.position.y < .5))) old.push(o); }); old.forEach(o => o.parent.remove(o));
  const TM = K.mat(drape, { roughness: .85, side: T.DoubleSide });
  const outer = [[.14, .02], [.21, -.01], [.29, -.035], [.37, -.075], [.425, -.14], [.45, -.21], [.46, -.265]];
  const hem = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * PI; hem.push([.448 + .012 * Math.cos(a), -.268 - .012 * Math.sin(a)]); }
  const inner = [[.436, -.25], [.43, -.2], [.405, -.13], [.35, -.07], [.27, -.03], [.19, 0], [.13, .02]];
  const drapeM = K.mesh(new T.LatheGeometry([...outer, ...hem.slice(1), ...inner].map(([r, y]) => new T.Vector2(r, y)), 96), TM, 0, 1.5, -.005); drapeM.scale.set(1.12, 1, .84); drapeM.castShadow = false; p.add(drapeM);
  const SM = K.mat(skirt, { roughness: .8 });
  const sk = K.mesh(new T.CylinderGeometry(.238, .335, .9, 72, 1, true), new T.MeshStandardMaterial({ color: skirt, roughness: .8, side: T.DoubleSide }), 0, .45, 0); sk.scale.z = .62; p.add(sk);
  const hr = K.mesh(new T.TorusGeometry(.335, .011, 12, 96), SM, 0, .011, 0); hr.rotation.x = PI / 2; hr.scale.set(1, .62, 1); p.add(hr);
  softFace(p, 0x7a3a3a); softCuffs(p);
  return p;
}
/** the seven directors: none of them alike */
function director(i) {
  switch (i) {
    case 0: return suitMan({ skin: 0xc98d64, hair: 0x15110e, suit: 0x1f2a44, tie: 0x2a5a8a, line: [56, 84, 134], quiff: .012 });
    case 1: return suitMan({ skin: 0x9a6440, hair: 0x2a2826, suit: 0x3a3a40, tie: 0x7a1a28, line: [66, 86, 134], recede: 10, glasses: true, moustache: 0x1a1816 });
    case 2: return ladyDirector(0x2f4a5a, 0x22303c, 0x1c2228, 0xd9a27a);
    case 3: return suitMan({ skin: 0xe0ac84, hair: 0x7a7874, suit: 0x2e2a26, tie: 0x5a4a2a, line: [62, 86, 132], top: .01, glasses: true });
    case 4: return suitMan({ skin: 0xb07a52, hair: 0x0c0a08, suit: 0x1a1c22, tie: 0x8a6a2a, line: [52, 82, 134], gloss: 1, quiff: .02 });
    case 5: return ladyDirector(0x6a2a3a, 0x2a2228, 0x1e1a1e, 0xc98d64);
    default: return suitMan({ skin: 0xd9a27a, hair: 0x3a2a1e, suit: 0x44484e, tie: 0x2a3a2a, line: [60, 84, 134], moustache: 0x2a2018, s: [1.05, 1, 1.05] });
  }
}
{ const A0 = aina; aina = () => softCuffs(softFace(hairAina(A0()), 0xb01c34)); }

// ---------- the board room ----------
const TVW = 1280, TVH = 720;
function tvTex(draw) { const c = document.createElement('canvas'); c.width = TVW; c.height = TVH; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  t.draw = T0 => { const g = c.getContext('2d'); g.clearRect(0, 0, TVW, TVH); draw(g, T0); t.needsUpdate = true; }; return t; }
/** the far-end screen while idle: the agenda */
const tvAgenda = (g, T0) => { const gr = g.createLinearGradient(0, 0, TVW, TVH); gr.addColorStop(0, '#16213a'); gr.addColorStop(1, '#0a0f1c'); g.fillStyle = gr; g.fillRect(0, 0, TVW, TVH);
  g.strokeStyle = '#d8b060'; g.lineWidth = 6; g.beginPath(); g.arc(150, 150, 50, 0, 2 * PI); g.stroke();
  g.fillStyle = '#f2f4fa'; g.font = '800 64px Inter, Arial'; g.fillText('TERAJU HOLDINGS', 230, 172); g.fillStyle = '#d8b060'; g.fillRect(100, 240, 1080, 5);
  g.fillStyle = '#f2f4fa'; g.font = '700 50px Inter, Arial'; g.fillText('MESYUARAT LEMBAGA PENGARAH', 100, 340);
  g.font = '500 36px Inter, Arial'; g.fillStyle = 'rgba(242,244,250,.7)'; ['1.  Laporan kewangan', '2.  Tatakelakuan CEO', '3.  Undian'].forEach((s, i) => g.fillText(s, 120, 430 + i * 62));
  g.fillStyle = 'rgba(242,244,250,.5)'; g.font = '600 30px Inter, Arial'; g.fillText('24 DIS · 9:00 PAGI', 100, 660); };
/** the fake clip, full screen: the ballroom, a man in a light-blue shirt, and the line he never said */
function tvFake(g, T0, a, sub) {
  const gr = g.createLinearGradient(0, 0, 0, TVH); gr.addColorStop(0, '#5a3f2a'); gr.addColorStop(1, '#1e130c'); g.fillStyle = gr; g.fillRect(0, 0, TVW, TVH);
  g.fillStyle = 'rgba(255,214,150,.55)'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(60 + i * 106, 60, 12, 0, 2 * PI); g.fill(); }
  g.fillStyle = 'rgba(20,12,8,.8)'; for (const [x, w] of [[60, 260], [960, 260]]) { g.beginPath(); g.ellipse(x + w / 2, TVH - 160, w / 2, 40, 0, 0, 2 * PI); g.fill(); g.fillRect(x + w / 2 - 9, TVH - 160, 18, 160); }
  const cx = TVW / 2, bob = Math.sin(T0 * 3) * 4; g.fillStyle = '#8fb4d2'; g.beginPath(); g.ellipse(cx, TVH + 40 + bob, 190, 300, 0, PI, 2 * PI); g.fill();
  g.fillStyle = '#b98058'; g.beginPath(); g.ellipse(cx, 300 + bob, 118, 136, 0, 0, 2 * PI); g.fill(); g.fillStyle = '#15100c'; g.beginPath(); g.ellipse(cx, 222 + bob, 122, 72, 0, PI, 2 * PI); g.fill();
  const env = K.ENV ? K.ENV[clamp(Math.round(T0 * 30), 0, K.ENV.length - 1)] || 0 : 0, talk = T0 > a && T0 < a + 2.2;
  g.fillStyle = '#1a1210'; g.beginPath(); g.ellipse(cx, 360 + bob, 34, 5 + (talk ? 26 * env : 0), 0, 0, 2 * PI); g.fill();
  g.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 0; y < TVH; y += 6) g.fillRect(0, y, TVW, 2);
  g.fillStyle = '#e8483a'; g.beginPath(); g.arc(60, 112, 13, 0, 2 * PI); g.fill(); g.fillStyle = '#fff'; g.font = '600 34px Inter, Arial'; g.fillText('REUNION_22DIS.MP4   23:41', 86, 124);
  const so = clamp((T0 - sub) / .25); if (so > 0) { g.globalAlpha = so; g.fillStyle = 'rgba(0,0,0,.72)'; g.fillRect(240, 560, 800, 100); g.fillStyle = '#ffd24a'; g.font = '800 54px Inter, Arial'; g.textAlign = 'center'; g.fillText('"Aku bunuh kau, Firdaus."', TVW / 2, 628); g.textAlign = 'left'; g.globalAlpha = 1; }
}
/** the hotel CCTV: the ballroom from a ceiling corner, two men at the table, one leans in and speaks quietly */
function tvCCTV(g, T0, a, sub) {
  g.fillStyle = '#20261f'; g.fillRect(0, 0, TVW, TVH);
  const gr = g.createRadialGradient(640, 420, 80, 640, 420, 760); gr.addColorStop(0, '#5e6a58'); gr.addColorStop(1, '#1c2219'); g.fillStyle = gr; g.fillRect(0, 0, TVW, TVH);
  // floor tiles in perspective, round tables seen from above
  g.strokeStyle = 'rgba(200,220,190,.12)'; g.lineWidth = 2; for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(640 + i * 60, 0); g.lineTo(640 + i * 200, TVH); g.stroke(); }
  for (let j = 0; j < 8; j++) { const y = 40 + j * j * 12; g.beginPath(); g.moveTo(0, y); g.lineTo(TVW, y); g.stroke(); }
  g.fillStyle = 'rgba(230,236,220,.35)'; for (const [x, y, r] of [[230, 210, 80], [1060, 230, 84], [180, 560, 120], [1110, 600, 120]]) { g.beginPath(); g.ellipse(x, y, r, r * .55, 0, 0, 2 * PI); g.fill(); }
  // the two men: Firdaus (dark suit) and Haziq (light shirt) leaning in to his ear
  const lean = .6 + .4 * Math.sin(clamp((T0 - a + .6) / 1) * PI / 2);
  const fx = 700, fy = 420; g.fillStyle = '#1c2236'; g.beginPath(); g.ellipse(fx, fy + 40, 70, 46, 0, 0, 2 * PI); g.fill(); g.fillStyle = '#d2b294'; g.beginPath(); g.arc(fx, fy - 20, 34, 0, 2 * PI); g.fill(); g.fillStyle = '#0c0a08'; g.beginPath(); g.arc(fx, fy - 28, 30, PI, 2 * PI); g.fill();
  const hx = fx - 110 + 40 * lean, hy = fy + 6; g.fillStyle = '#9cc0dc'; g.beginPath(); g.ellipse(hx, hy + 40, 66, 44, -.3 * lean, 0, 2 * PI); g.fill(); g.fillStyle = '#a87656'; g.beginPath(); g.arc(hx + 10 * lean, hy - 18, 33, 0, 2 * PI); g.fill(); g.fillStyle = '#2b1e15'; g.beginPath(); g.arc(hx + 10 * lean, hy - 26, 30, PI, 2 * PI); g.fill();
  // CCTV overlay: grain, timecode, camera name, REC
  const r = (Math.sin(T0 * 91.7) * 43758.5453) % 1; g.fillStyle = `rgba(255,255,255,${.025 + .02 * Math.abs(r)})`; for (let y = 0; y < TVH; y += 4) g.fillRect(0, y, TVW, 1);
  g.fillStyle = '#f2f2f2'; g.font = '600 32px "DejaVu Sans Mono", monospace'; g.fillText('CAM 07 · DEWAN SERI TERAJU', 40, 60);
  const secs = 52 * 60 + 14 + Math.floor(T0 - a + 20); g.fillText(`22-12-2026  23:${String(Math.floor(secs / 60) % 60).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`, 40, TVH - 40);
  if (Math.floor(T0 * 2) % 2) { g.fillStyle = '#e8483a'; g.beginPath(); g.arc(TVW - 150, 50, 12, 0, 2 * PI); g.fill(); g.fillStyle = '#f2f2f2'; g.fillText('REC', TVW - 128, 62); }
  // the real line, subtitled
  const so = clamp((T0 - sub) / .25); if (so > 0) { g.globalAlpha = so; g.fillStyle = 'rgba(0,0,0,.72)'; g.fillRect(140, 540, 1000, 96); g.fillStyle = '#f2f4fa'; g.font = 'italic 600 40px Inter, Arial'; g.textAlign = 'center'; g.fillText('"…semua tu dibeli guna duit syarikat aku."', TVW / 2, 602); g.textAlign = 'left'; g.globalAlpha = 1; }
}

/** BOARD ROOM: the Ep1 board room dressed for the meeting: the chairman's chair at the head (z -3.15), four chairs each side,
 *  a screen wall at the far end (z 3.75), name plates, water glasses, notepads, warm ceiling panels. */
function boardRoom3() {
  const scene = boardroom();
  scene.ikSolids = [new T.Box3(V3(-.85, .825, -2.6), V3(.85, .895, 3.0))];
  scene.chairs = scene.children.filter(o => o.isGroup && o.top && o !== scene.boss).sort((a, b) => (a.position.x - b.position.x) * 10 + (a.position.z - b.position.z));
  // L = x -1.25 (z -1.3, -.15, 1.0, 2.15), R = x +1.25
  scene.L = scene.chairs.filter(c => c.position.x < 0); scene.R = scene.chairs.filter(c => c.position.x > 0);
  // screen wall at the far end
  scene.add(box(5.2, 3.9, .12, 0x2a2e34, 0, 1.95, 3.85));
  const tv = tvTex(tvAgenda); const scr = new T.Mesh(new T.PlaneGeometry(2.6, 1.4625), new T.MeshBasicMaterial({ map: tv, toneMapped: false })); scr.position.set(0, 2.05, 3.74); scr.rotation.y = PI; scene.add(scr);
  scene.add(box(2.72, 1.58, .05, 0x0c0d10, 0, 2.05, 3.8, { roughness: .3, metalness: .4 }));
  const glow = new T.PointLight(0x9ab4ff, 1.2, 4.5, 1.6); glow.position.set(0, 2.0, 3.2); scene.add(glow); scene.tvGlow = glow;
  scene.tv = tv; scene.screen = scr; tv.draw(0);
  // ceiling: warm light panels over the table
  for (let i = 0; i < 3; i++) { scene.add(box(.9, .03, .5, 0xfff4e0, 0, 3.98, -1.8 + i * 2.1, { emissive: 0xfff0d8, emissiveIntensity: 1.2 })); const l = new T.PointLight(0xffeedc, 2.2, 5.5, 1.6); l.position.set(0, 3.6, -1.8 + i * 2.1); scene.add(l); }
  // table dressing: a notepad + pen + glass at each seat, a name plate at the head
  const pad = K.mat(0xf6f4ee, { roughness: .9 }), pen = K.mat(0x1a1a1e, { metalness: .5, roughness: .3 });
  for (const c of scene.chairs) { const sx = Math.sign(c.position.x), z = c.position.z;
    const n = K.mesh(new T.BoxGeometry(.21, .012, .28), pad, sx * .5, .9, z - .05); n.rotation.y = sx * .08; scene.add(n);
    const pn = K.mesh(new T.CylinderGeometry(.006, .006, .15, 10), pen, sx * .36, .904, z - .05); pn.rotation.z = PI / 2; pn.rotation.y = .3; scene.add(pn);
    const wg = waterGlass(); wg.position.set(sx * .55, .895, z + .22); scene.add(wg); }
  return scene;
}
/** seat a person in one of the board chairs (or the boss chair) */
function seatIn(chair, p, turn = 0) { chair.top.add(p); p.position.set(0, -.265, .05); p.baseY = -.265; p.rotation.y = 0; chair.top.rotation.y = (chair.userData.boss ? PI : 0) + turn; return p; }
/** seated at the table: sit, breathe, hands on the wood in front of the chair */
function atTable(p, T0, o = {}) {
  P.reset(p); K.sit(p); p.position.y = p.baseY; life(p, T0, { look: o.look ?? .02 });
  p.updateMatrixWorld(true); const c = p.localToWorld(V3(0, 0, 0)), fw = p.localToWorld(V3(0, 0, 1)).sub(c).setY(0).normalize(), sd = p.localToWorld(V3(1, 0, 0)).sub(c).setY(0).normalize();
  for (const [arm, sx] of [['armL', -1], ['armR', 1]]) { if (o.skip === arm) continue;
    const tgt = c.clone().setY(.983).addScaledVector(fw, .5 + (o.fw || 0)).addScaledVector(sd, sx * (o.w || .17) + Math.sin(T0 * .7 + sx) * .004);
    reach(p, arm, tgt); }
  if (!o.noBlink) blink(p, T0, o.blink || 3.6);
}
