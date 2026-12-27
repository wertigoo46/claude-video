// the series uses the simple Driver Grab face (the user's call after Episod 1); detailFace() keeps the base face in this mode
window.FACEV = 'plain';
// ================= Menantu Yang Dihina — Episod 1: kit =================
// Extras in the approved look (DETAIL face, Driver Grab hair model, neat lips), each one different from the main cast and from
// each other: Malay guests (tudung, baju Melayu, songkok), a few Chinese and Indian friends (free hair for the women), catering
// staff, the hall manager, the bride and groom. Then the wedding hall (pelamin, round tables, buffet, kitchen door) and the
// catering kitchen behind it, and the props (apron, tray, plastic plate, mic, the manager's tablet).

const SKN = { malay: [0xb98058, 0xc58c64, 0xcf9a72, 0xa87450, 0xd8a47c, 0xbf8a62, 0xc99470], chinese: [0xebc8a4, 0xe4bf98, 0xeecfae], indian: [0x8e5a3a, 0x9c6644, 0x7e4e32, 0xa87050] };
const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];

// ---------- hair for the extras: Driver Grab cap model, styles of their own (never Din's side part or Arif's slick) ----------
function xHair(p, hex, style, gloss = .6) { stripHair(p, hex);
  const side = phi => Math.pow(Math.abs(Math.sin(phi)), 3);
  let line = hl3(62, 82, 138), th = () => .012;
  if (style === 'crop') { line = hl3(64, 82, 138); th = (phi, v) => .011 + .005 * Math.pow(1 - v, .7) - .005 * side(phi) * v; }
  if (style === 'wavy') { line = hl3(58, 80, 136); th = (phi, v) => Math.max(.005, .016 + .012 * Math.pow(1 - v, .6) + .004 * Math.sin(phi * 9 + v * 6) * (1 - v) - .007 * side(phi) * v); }
  if (style === 'recede') { const b = hl3(46, 84, 138); line = phi => b(phi) + deg(10) * gs(angD(Math.abs(phi), .6) / .3); th = (phi, v) => .006 + .004 * Math.pow(1 - v, .8); }
  if (style === 'buzz') { line = hl3(66, 84, 140); th = () => .0045; }
  if (style === 'curly') { line = hl3(60, 82, 136); th = (phi, v) => Math.max(.006, .02 + .008 * Math.pow(1 - v, .6) + .004 * Math.sin(phi * 22) * Math.sin(v * 24) - .008 * side(phi) * v); }
  if (style === 'spiky') { line = hl3(60, 82, 138); th = (phi, v) => Math.max(.005, .014 + .01 * gs(angD(phi, 0) / .9) * gs((v - .7) / .25) * (.6 + .4 * Math.abs(Math.sin(phi * 16))) - .007 * side(phi) * v); }
  if (style === 'flatTop') { line = hl3(64, 84, 138); th = (phi, v) => Math.max(.005, .024 * sstep(.25, 0, v) + .01 - .006 * side(phi) * v); }
  p.hair = hairCap(p.parts.head, K.mat(hex, { roughness: gloss, metalness: .04 }), line, th); return p; }
function songkok(p, col = 0x0e0e12) { const s = K.mesh(new T.CylinderGeometry(.236, .242, .13, 64), K.mat(col, { roughness: .6 }), 0, .45, -.005); s.scale.z = .88; s.rotation.x = -.08; p.parts.head.add(s);
  const t = K.mesh(new T.CircleGeometry(.236, 64), K.mat(col, { roughness: .6 }), 0, .516, -.01); t.rotation.x = -PI / 2 - .08; t.scale.y = .88; p.parts.head.add(t); return s; }
function kopiah(p) { const k = K.mesh(new T.SphereGeometry(.25, 48, 16, 0, 2 * PI, 0, PI * .22), K.mat(0xf2f0ea, { roughness: .9 }), 0, .27, -.005); k.scale.set(1, 1.15, 1); p.parts.head.add(k); return k; }
/** free hair for the Chinese and Indian women: a cap with a parting, then a bob, a low bun or a long fall */
function freeHair(p, HC, o = {}) { const h = p.parts.head; stripHair(p, HC); const HM = K.mat(HC, { roughness: .42, metalness: .08 });
  const fr = o.fringe ? 44 : 58, ps = o.part === 'side' ? .45 : 0;
  const line = phi => { const c = Math.cos(phi); return deg(112 + (fr - 112) * Math.pow(Math.max(0, c), 1.3) + (150 - 112) * Math.pow(Math.max(0, -c), 1.2)); };
  const thick = (phi, v) => Math.max(.004, .02 + .016 * Math.pow(1 - v, .6) + .012 * Math.pow(Math.abs(Math.sin(phi)), 2) * v - (o.fringe ? 0 : .007 * gs(angD(phi, ps) / .06) * sstep(.9, .6, v) * sstep(.05, .2, v)));
  p.hair = hairCap(h, HM, line, thick);
  if (o.len === 'bob') { const c = K.mesh(new T.CylinderGeometry(.262, .27, .29, 64, 1, true, .95, 2 * PI - 1.9), new T.MeshStandardMaterial({ color: HC, roughness: .42, metalness: .08, side: T.DoubleSide }), 0, .17, -.008); c.scale.z = .97; h.add(c);
    const rim = K.mesh(new T.TorusGeometry(.268, .012, 10, 64, 2 * PI - 1.9), HM, 0, .026, -.008); rim.rotation.set(PI / 2, 0, -PI / 2 + .95 + (2 * PI - 1.9) - PI); rim.rotation.z = PI / 2 - .95 - (2 * PI - 1.9) + PI; h.add(rim); }
  if (o.len === 'bun') { const b = K.mesh(new T.SphereGeometry(.1, 32, 24), HM, 0, .13, -.27); b.scale.set(1.1, .85, .8); h.add(b);
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 1.6 - PI * .8; h.add(K.mesh(new T.SphereGeometry(.014, 10, 8), K.mat(0xfbf8f0, { roughness: .6 }), Math.sin(a) * .1, .13 + Math.cos(a) * .08, -.32)); } }   // jasmine
  if (o.len === 'long') { const fall = loft(v => V3(0, lerp(.2, -.42, v), lerp(-.17, -.225, sstep(0, .45, v))), v => (.19 + .03 * sstep(.2, .7, v)) * Math.min(1, endR(v) * 1.4 + .25 * (v < .5 ? 1 : 0)), v => .065 * endR(v) + .004, HM); h.add(fall); }
  return p; }

// ---------- bodies ----------
function bajuMelayu(p, col, samp) { p.add(box(.05, .26, .006, new T.Color(col).multiplyScalar(.86).getHex(), 0, 1.27, .153)); for (let i = 0; i < 3; i++) p.add(cyl(.007, .007, .005, 0xd8b060, 0, 1.37 - i * .07, .158, 12));
  if (samp) samping(p, '#' + new T.Color(samp).getHexString(), '#c8a050'); return p; }
function batik(p, a, b, c) { const bm = new T.MeshStandardMaterial({ map: batikTex(a, b, c), roughness: .85 }); p.parts.torso.material = bm; [p.parts.armL, p.parts.armR].forEach(m => { [0, 2, 3].forEach(k => m.children[k] && (m.children[k].material = bm)); m.userData.sh && (m.userData.sh.material = bm); }); return p; }
/** an extra man: race, clothes, hair; o.lite uses the plain ball nose (cheaper, for the far tables) */
function xMan(o) { const r = rng(o.seed || 1), race = o.race || 'malay', skin = o.skin ?? pick(r, SKN[race]), HC = o.hc ?? (o.grey ? 0x6a6662 : race === 'chinese' ? 0x0e0c0a : 0x15110e);
  const top = o.top ?? 0x2a4a6a, p = boy({ skin, hair: HC, top, bottom: o.bottom ?? (o.dress === 'baju' ? top : 0x26262c), shoes: 0x16120e, glasses: false, s: o.s || [1, 1, 1] });
  if (o.dress === 'baju') bajuMelayu(p, top, o.samp ?? 0x2a1a2a); else if (o.dress === 'batik') batik(p, ...(o.batik || ['#2f4a8a', '#e8c060', '#f2f2f2']));
  else if (o.dress === 'kurta') { const k = K.mesh(new T.CylinderGeometry(.27, .29, .3, 48, 1, true), new T.MeshStandardMaterial({ color: top, roughness: .8, side: T.DoubleSide }), 0, .8, 0); k.scale.z = .64; p.add(k); p.add(box(.04, .22, .006, 0xd8b060, 0, 1.3, .153)); }
  else if (o.dress === 'shirt') { for (const sx of [-1, 1]) { const c = addC(p, box(.12, .05, .022, new T.Color(top).multiplyScalar(1.1).getHex(), sx * .072, 1.41, .152)); c.rotation.z = sx * .45; } p.add(box(.03, .56, .005, new T.Color(top).multiplyScalar(.85).getHex(), 0, 1.13, .152)); }
  xHair(p, HC, o.hair || 'crop', o.gloss ?? .6); if (o.songkok) songkok(p); if (o.kopiah) kopiah(p);
  detailFace(p, { skin, brow: o.grey ? 0x4a4642 : 0x120e0a, iris: race === 'indian' ? 0x24140c : 0x2e1c10, nose: o.lite ? 'ball' : (o.nose || 'button'), age: o.age }); if (o.glasses) neatGlasses(p);
  if (o.moustache) { const fz = p.userData.faceZ; for (const s of [-1, 1]) { const pts = [[s * .002, .1488], [s * .018, .1475], [s * .033, .142]].map(([x, y]) => V3(x, y, fz(x, y) + .0015)); p.parts.head.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 16, .006, 8), K.mat(HC, { roughness: .9 }))); } }
  if (o.beard) { const fz = p.userData.faceZ, pts = []; for (let i = 0; i <= 16; i++) { const a = -1.15 + i / 16 * 2.3; pts.push(V3(Math.sin(a) * .1, .085 - Math.cos(a) * .035 + .01, 0)); } pts.forEach(v => v.z = fz(v.x, v.y) + .002); p.parts.head.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 32, .011, 8), K.mat(HC, { roughness: .95 }))); }
  p.scale.setScalar(o.sc || 1); return shoulderFix(p); }
/** an extra Malay woman in tudung and baju kurung */
function xLady(o) { const r = rng(o.seed || 1), skin = o.skin ?? pick(r, SKN.malay), p = ladyDirector(o.drape ?? 0x8aa8b8, o.top ?? 0x5a7a9a, o.top ?? 0x5a7a9a, skin);
  detailFace(p, { skin, female: true, brow: 0x2a1c14, iris: 0x34200f, lip: o.lip ?? pick(r, [0xc0606a, 0xb8686a, 0xa85860, 0xc87070]), nose: o.lite ? 'ball' : 'button', age: o.age });
  if (o.brooch) p.add(K.mesh(new T.SphereGeometry(.016, 16, 12), K.mat(0xe0c070, { metalness: .9, roughness: .2 }), 0, 1.47, .2));
  p.scale.setScalar(o.sc || .97); return shoulderFix(p); }
/** a Chinese or Indian woman: free hair, kept neat */
function xFree(o) { const r = rng(o.seed || 1), race = o.race || 'chinese', skin = o.skin ?? pick(r, SKN[race]), HC = o.hc ?? (race === 'indian' ? 0x120c08 : 0x1a120e);
  const p = boy({ skin, hair: HC, top: o.top ?? 0x3a5a7a, bottom: o.top ?? 0x3a5a7a, shoes: 0x16101a, sleeve: 'long', shorts: true, s: [.93, .97, .93] });
  const sk = K.mesh(new T.CylinderGeometry(.262, .34, .86, 56, 1, true), new T.MeshStandardMaterial({ color: o.skirt ?? o.top ?? 0x3a5a7a, roughness: .6, side: T.DoubleSide }), 0, .43, 0); sk.scale.z = .66; p.add(sk);
  if (race === 'indian') { const sash = K.mesh(new T.BoxGeometry(.2, .78, .012), new T.MeshStandardMaterial({ color: o.skirt, roughness: .5, metalness: .15 }), .04, 1.1, .158); sash.rotation.z = -.62; p.add(sash);
    const bd = K.mesh(new T.BoxGeometry(.03, .78, .014), K.mat(0xd8b060, { metalness: .7, roughness: .3 }), .1, 1.08, .162); bd.rotation.z = -.62; p.add(bd);
    const bk = K.mesh(new T.BoxGeometry(.2, .5, .012), new T.MeshStandardMaterial({ color: o.skirt, roughness: .5 }), -.12, 1.2, -.15); bk.rotation.z = .3; p.add(bk);
    p.parts.head.add(K.mesh(new T.SphereGeometry(.009, 10, 8), K.mat(0xb01c30, { roughness: .4 }), 0, .335, .232)); }        // pottu
  else p.add(box(.12, .18, .006, new T.Color(o.top).multiplyScalar(1.15).getHex(), 0, 1.33, .153));
  freeHair(p, HC, o.hairO || (race === 'indian' ? { len: 'bun', part: 'mid' } : { len: 'bob', part: 'side' }));
  detailFace(p, { skin, female: true, brow: 0x1e140e, iris: race === 'indian' ? 0x1e100a : 0x2a1a10, lip: o.lip ?? (race === 'indian' ? 0xa04a52 : 0xc8646e), nose: o.lite ? 'ball' : 'button' });
  for (const sx of [-1, 1]) p.parts.head.add(K.mesh(new T.SphereGeometry(.011, 12, 8), K.mat(0xe0c070, { metalness: .9, roughness: .2 }), sx * .232, .12, .02));
  return shoulderFix(p); }
/** a wedding guest: mostly Malay families, a few Chinese and Indian friends; i picks a different look every time */
function xGuest(i, lite = true) { const r = rng(900 + i * 37), k = i % 11;
  const pastel = [[0x9ab8c8, 0x5a7a9a], [0xd8b0c0, 0xa86a88], [0xb8c8a0, 0x6a8a5a], [0xe8d0a8, 0xb89060], [0xc0a8d8, 0x7a5aa0], [0xf0c0b0, 0xc07a6a], [0xa8d0c8, 0x4a8a80], [0x2a2a3a, 0x8a3a4a], [0xe8e0d0, 0x6a5a48]];
  if (k < 5 || k === 7) { const c = pastel[(i * 3 + 1) % pastel.length]; return xLady({ seed: i, drape: c[0], top: c[1], lite, brooch: r() < .5, age: r() < .2 ? 1 : 0 }); }
  if (k === 9) return i % 2 ? xFree({ seed: i, race: 'chinese', top: pick(r, [0x2a5a7a, 0x7a2a3a, 0x3a3a48]), lite, hairO: { len: 'bob', part: 'side', fringe: r() < .4 } })
    : xFree({ seed: i, race: 'indian', top: pick(r, [0xb0303a, 0x2a6a4a]), skirt: pick(r, [0xc8a030, 0x8a1a4a, 0x1a5a8a]), lite });
  if (k === 10) return i % 2 ? xMan({ seed: i, race: 'chinese', dress: 'shirt', top: pick(r, [0xe8e8e2, 0x8aa0b8, 0x2a3040]), hair: 'spiky', glasses: r() < .5, lite })
    : xMan({ seed: i, race: 'indian', dress: 'kurta', top: pick(r, [0xe8dcc0, 0x7a2a2a, 0x2a4a6a]), hair: 'curly', moustache: true, lite });
  const bm = [0x2f6a7a, 0x3a4a7a, 0xe8dcc0, 0x6a7a4a, 0xc8a040, 0x5a2a4a, 0x2a2a30, 0x8a3a3a], top = bm[(i * 5) % bm.length], old = r() < .3;
  if (r() < .65) return xMan({ seed: i, dress: 'baju', top, samp: pick(r, [0x2a1a2a, 0x1a2a3a, 0x3a2a1a, 0x5a1a2a]), hair: pick(r, ['crop', 'wavy', 'flatTop', 'buzz']), songkok: r() < .6, kopiah: false, grey: old, hc: old ? 0x7a7672 : undefined, moustache: old || r() < .3, beard: old && r() < .5, lite });
  return xMan({ seed: i, dress: 'batik', batik: pick(r, [['#2f4a8a', '#e8c060', '#f2f2f2'], ['#8a3a2a', '#f2d8a0', '#2a2a2a'], ['#1f6a5a', '#f2f2e0', '#e8a040'], ['#5a2a6a', '#e8c0f0', '#f2e060']]), hair: pick(r, ['crop', 'recede', 'wavy', 'spiky']), grey: old, glasses: r() < .3, moustache: r() < .4, lite });
}
// ---------- named extras ----------
function bride() { const skin = 0xd8a882, p = ladyDirector(0xf4ecdc, 0xf2e2c0, 0xf2e2c0, skin); detailFace(p, { skin, female: true, brow: 0x2a1a12, iris: 0x3a2214, lip: 0xc85a68 });
  const h = p.parts.head, G = K.mat(0xe0b850, { metalness: .85, roughness: .25 });
  const cr = K.mesh(new T.TorusGeometry(.15, .012, 10, 48), G, 0, .47, -.02); cr.rotation.x = PI / 2 - .25; h.add(cr); for (let i = 0; i < 7; i++) { const a = -PI * .45 + i / 6 * PI * .9; h.add(K.mesh(new T.ConeGeometry(.014, .05, 8), G, Math.sin(a) * .15, .5, -.02 + Math.cos(a) * .15 * .97)); }
  const veil = K.mesh(new T.LatheGeometry([[.02, .52], [.2, .47], [.3, .3], [.4, .02], [.46, -.25]].map(([x, y]) => new T.Vector2(x, y)), 64, PI * .62, PI * 1.76), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .35, roughness: .4, side: T.DoubleSide, depthWrite: false }), 0, 0, -.02); h.add(veil);
  p.add(K.mesh(new T.CylinderGeometry(.24, .24, .04, 56, 1, true), G, 0, .9, 0)).children.slice(-1)[0].scale.z = .62;
  p.name = 'Pengantin'; return shoulderFix(p); }
function groom() { const skin = 0xc08a62, p = xMan({ seed: 77, skin, dress: 'baju', top: 0xf2e2c0, samp: 0xd8b050, hair: 'crop', nose: 'button' }); const h = p.parts.head, G = K.mat(0xe0c070, { metalness: .6, roughness: .35 });
  const tk = K.mesh(new T.CylinderGeometry(.238, .246, .14, 64), G, 0, .44, -.005); tk.scale.z = .88; h.add(tk); const pk = K.mesh(new T.ConeGeometry(.09, .2, 4), G, .1, .55, -.02); pk.rotation.z = -.5; h.add(pk);
  p.name = 'Pengantin lelaki'; return p; }
function arifWife() { return xLady({ seed: 5, drape: 0x7a1a2c, top: 0x6e1626, brooch: true, lip: 0xb04a5a }); }
function manager() { const skin = 0xbf8a62, p = suitMan({ skin, hair: 0x2c2a28, suit: 0x23262e, tie: 0x2a4a6a, glasses: false, line: [54, 84, 136], recede: 6, top: .011, gloss: false });
  detailFace(p, { skin, brow: 0x24201c, iris: 0x2a1a10, nose: 'mancung' }); neatGlasses(p); p.add(box(.07, .022, .006, 0xd8b060, -.13, 1.32, .157));
  p.paleSkin = paleRig(p, skin, 0xc8c2b8); p.name = 'Pengurus'; return p; }
function cateringStaff(i) { const r = rng(40 + i);
  const p = i === 1 ? xLady({ seed: 41, drape: 0x161618, top: 0x1c1c20, lite: false }) : xMan({ seed: 42 + i, race: i === 2 ? 'indian' : 'malay', dress: 'shirt', top: 0x1a1a1e, bottom: 0x1a1a1e, hair: i === 2 ? 'curly' : 'buzz', moustache: i === 2, nose: 'button' });
  const ap = box(.34, .5, .012, 0x6a1a22, 0, 1.0, .165, { roughness: .9 }); p.add(ap);
  if (i === 0) { const c = K.mesh(new T.SphereGeometry(.255, 48, 16, 0, 2 * PI, 0, PI * .36), K.mat(0x1a1a1e, { roughness: .8 }), 0, .26, 0); c.scale.y = 1.1; p.parts.head.add(c); const b = K.mesh(new T.CylinderGeometry(.14, .14, .012, 32, 1, false, -PI / 2, PI), K.mat(0x1a1a1e), 0, .37, .2); b.rotation.x = .2; p.parts.head.add(b); }
  return p; }

// ---------- props ----------
function apronOn(p, col = 0x2c3648) { const g = new T.Group(), m = K.mat(col, { roughness: .9 }); p.add(g);
  g.add(K.mesh(new T.BoxGeometry(.3, .66, .012), m, 0, 1.02, .168)); g.add(K.mesh(new T.BoxGeometry(.16, .07, .014), K.mat(new T.Color(col).multiplyScalar(.8).getHex(), { roughness: .9 }), 0, .9, .176));
  for (const sx of [-1, 1]) { const s = K.mesh(new T.BoxGeometry(.018, .2, .01), m, sx * .1, 1.42, .14); s.rotation.set(-.35, 0, -sx * .25); g.add(s); const t = K.mesh(new T.BoxGeometry(.2, .018, .012), m, sx * .2, 1.0, .07); t.rotation.y = -sx * 1.1; g.add(t); }
  return g; }
function apronFolded(col = 0x2c3648) { const g = new T.Group(); g.add(box(.2, .035, .15, col, 0, 0, 0, { roughness: .9 })); g.add(box(.2, .012, .02, 0x3a4458, 0, .02, .06)); return g; }
function tray() { const g = new T.Group(); g.add(box(.5, .018, .34, 0xc8ccd2, 0, 0, 0, { metalness: .8, roughness: .3 }));
  [[-.15, .06, 0x6a2a14], [.02, -.06, 0xb03a1e], [.16, .07, 0x4a7a2a]].forEach(([x, z, c]) => { g.add(K.mesh(new T.CylinderGeometry(.075, .06, .05, 32), K.mat(0xf4f2ee, { roughness: .4 }), x, .034, z)); const f = K.mesh(new T.SphereGeometry(.066, 24, 12), K.mat(c, { roughness: .7 }), x, .05, z); f.scale.y = .32; g.add(f); });
  return g; }
function plasticPlate() { const g = new T.Group(); g.add(K.mesh(new T.CylinderGeometry(.13, .1, .022, 40), K.mat(0x9ac8a8, { roughness: .55 }), 0, .011, 0));
  const rice = K.mesh(new T.SphereGeometry(.075, 32, 16), K.mat(0xf4f0e6, { roughness: .95 }), -.02, .026, .01); rice.scale.y = .42; g.add(rice);
  for (let i = 0; i < 70; i++) { const a = i * 2.4, rr = .06 * Math.sqrt(i / 70); g.add(K.mesh(new T.SphereGeometry(.007, 6, 4), K.mat(0xfbf8f0, { roughness: .9 }), -.02 + Math.cos(a) * rr, .026 + .03 * (1 - rr / .07), .01 + Math.sin(a) * rr)); }
  const lauk = K.mesh(new T.SphereGeometry(.035, 20, 12), K.mat(0x7a2e14, { roughness: .6 }), .06, .024, -.03); lauk.scale.y = .5; g.add(lauk);
  const sp = K.mesh(new T.BoxGeometry(.012, .004, .14), K.mat(0xd0d4da, { metalness: .9, roughness: .2 }), .07, .03, .05); sp.rotation.y = -.5; g.add(sp); return g; }
function micH() { const g = new T.Group(); g.add(K.mesh(new T.CylinderGeometry(.016, .012, .19, 20), K.mat(0x141416, { roughness: .4, metalness: .4 }), 0, 0, 0)); g.add(K.mesh(new T.SphereGeometry(.026, 20, 14), K.mat(0x3a3a3e, { roughness: .5, metalness: .6 }), 0, .11, 0)); return g; }
/** the manager's tablet: a live canvas screen. mode 'load' | 'record' | 'poa'; draw(T0) each frame */
function landTablet(mode, o = {}) { const W = 720, H = 1000, c = document.createElement('canvas'); c.width = W; c.height = H; const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const g = new T.Group(); g.add(box(.21, .29, .012, 0x16181c, 0, 0, 0, { roughness: .3, metalness: .4 })); const s = new T.Mesh(new T.PlaneGeometry(.19, .264), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); s.position.z = .0065; g.add(s);
  const row = (x, y, k, v, col = '#1c2430', hl = 0) => { if (hl > 0) { x2.globalAlpha = hl; x2.fillStyle = 'rgba(226,58,48,.16)'; x2.fillRect(28, y - 48, W - 56, 74); x2.globalAlpha = 1; } x2.fillStyle = '#6a7482'; x2.font = '500 26px Inter, Arial'; x2.fillText(k, x, y - 14); x2.fillStyle = col; x2.font = '700 34px Inter, Arial'; x2.fillText(v, x, y + 22); };
  const x2 = c.getContext('2d');
  g.draw = T0 => { x2.clearRect(0, 0, W, H); x2.fillStyle = '#f4f6f8'; x2.fillRect(0, 0, W, H); x2.fillStyle = '#1d3a5a'; x2.fillRect(0, 0, W, 110);
    x2.fillStyle = '#fff'; x2.font = '800 34px Inter, Arial'; x2.fillText('Carian Hakmilik Tanah', 36, 68); x2.font = '500 22px Inter, Arial'; x2.fillStyle = 'rgba(255,255,255,.7)'; x2.fillText('Lot 2217 · Mukim Batu', 36, 98);
    if (mode === 'load') { const u = clamp((T0 - (o.t0 ?? 0)) / 1.2); x2.fillStyle = '#1c2430'; x2.font = '600 32px Inter, Arial'; x2.fillText(u < 1 ? 'Mencari rekod…' : 'Rekod dijumpai', 36, 220);
      x2.fillStyle = '#d8dee6'; x2.fillRect(36, 250, W - 72, 14); x2.fillStyle = '#2f7ad8'; x2.fillRect(36, 250, (W - 72) * u, 14); return void (tex.needsUpdate = true); }
    if (mode === 'record') { const hn = o.hlNew ? o.hlNew(T0) : 0, hs = o.hlStatus ? o.hlStatus(T0) : 0;
      row(40, 200, 'No. Hakmilik', 'GRN 48213'); row(40, 310, 'Kegunaan', 'Bangunan · Dewan serbaguna'); row(40, 420, 'Status', 'PINDAH MILIK SELESAI', '#d0342a', hs); row(40, 530, 'Tarikh pindah milik', 'Hari ini · 9:14 pagi', '#d0342a', hs);
      row(40, 650, 'Pemilik lama', 'IZZUDDIN BIN HAMZAH', '#6a7482'); x2.strokeStyle = '#6a7482'; x2.lineWidth = 3; x2.beginPath(); x2.moveTo(40, 662); x2.lineTo(440, 662); x2.stroke();
      row(40, 770, 'Pemilik berdaftar', 'ARIF BIN ROSLAN', '#d0342a', hn); return void (tex.needsUpdate = true); }
    if (mode === 'poa') { const sg = o.sign ? o.sign(T0) : 1; x2.fillStyle = '#1c2430'; x2.font = '700 28px Inter, Arial'; x2.fillText('Dokumen sokongan', 36, 170);
      x2.fillStyle = '#fffdf6'; x2.fillRect(50, 200, W - 100, 740); x2.strokeStyle = '#c8ccd2'; x2.lineWidth = 2; x2.strokeRect(50, 200, W - 100, 740);
      x2.fillStyle = '#1c2430'; x2.textAlign = 'center'; x2.font = '800 34px "Liberation Serif", serif'; x2.fillText('SURAT KUASA WAKIL', W / 2, 270); x2.textAlign = 'left';
      x2.font = '500 24px "Liberation Serif", serif'; ['Saya, IZZUDDIN BIN HAMZAH,', 'pemilik tanah Lot 2217, dengan ini', 'memberi kuasa kepada:'].forEach((s, i) => x2.fillText(s, 90, 340 + i * 38));
      x2.fillStyle = '#1c2430'; x2.fillRect(90, 460, 420, 34);                                               // the name: blacked out until the reveal
      x2.fillStyle = '#1c2430'; ['untuk menjual dan memindah milik', 'tanah tersebut bagi pihak saya.'].forEach((s, i) => x2.fillText(s, 90, 550 + i * 38));
      x2.fillText('Ditandatangani oleh penerima kuasa:', 90, 700); x2.strokeStyle = '#1a3a9a'; x2.lineWidth = 4; x2.beginPath();
      const n = Math.floor(60 * sg); for (let i = 0; i <= n; i++) { const t = i / 60, x = 120 + t * 330, y = 800 + Math.sin(t * 19) * 22 * (1 - t * .4) + Math.sin(t * 7) * 12; i ? x2.lineTo(x, y) : x2.moveTo(x, y); } x2.stroke();
      x2.strokeStyle = '#8a929c'; x2.lineWidth = 2; x2.beginPath(); x2.moveTo(110, 850); x2.lineTo(480, 850); x2.stroke(); return void (tex.needsUpdate = true); } };
  g.screen = s; return g; }

// ---------- the wedding hall ----------
function pelaminTex() { return canvasTex(1600, 900, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f6efe0'); gr.addColorStop(1, '#e8d8bc'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#c8a050'; g.lineWidth = 14; g.beginPath(); g.moveTo(140, h); g.lineTo(140, 380); g.quadraticCurveTo(w / 2, -40, w - 140, 380); g.lineTo(w - 140, h); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(180, h); g.lineTo(180, 400); g.quadraticCurveTo(w / 2, 10, w - 180, 400); g.lineTo(w - 180, h); g.stroke();
  g.fillStyle = '#b88a38'; g.textAlign = 'center'; g.font = 'italic 700 64px "Liberation Serif", serif'; g.fillText('Walimatul Urus', w / 2, 300); g.font = '700 92px "Liberation Serif", serif'; g.fillStyle = '#9a6a24'; g.fillText('Iffah  &  Aiman', w / 2, 420);
  g.globalAlpha = .18; for (let i = 0; i < 40; i++) { g.beginPath(); const x = (i * 97) % w, y = 480 + (i * 53) % 400; g.arc(x, y, 18, 0, 7); g.fillStyle = '#c8a050'; g.fill(); } g.globalAlpha = 1; }); }
function flowers(par, x, y, z, n, s = 1, seed = 1) { const r = rng(seed), cols = [0xf8f4ee, 0xf0c8d0, 0xe8a0b0, 0xfbe8c8]; for (let i = 0; i < n; i++) { const f = K.mesh(new T.SphereGeometry(.07 * s * (.7 + r() * .5), 14, 10), K.mat(pick(r, cols), { roughness: .8 }), x + (r() - .5) * .5 * s, y + (r() - .5) * .4 * s, z + (r() - .5) * .25 * s); par.add(f); }
  for (let i = 0; i < n / 2; i++) { const l = K.mesh(new T.SphereGeometry(.05 * s, 8, 6), K.mat(0x5a7a4a, { roughness: .8 }), x + (r() - .5) * .6 * s, y + (r() - .5) * .45 * s, z - .05); l.scale.set(1.4, .5, 1); par.add(l); } }
function throne(x, z) { const g = new T.Group(); g.position.set(x, .45, z); const G = K.mat(0xe0b850, { metalness: .8, roughness: .3 }), C = K.mat(0xf6f0e2, { roughness: .8 });
  g.add(K.mesh(new T.BoxGeometry(.6, .1, .55), C, 0, .45, 0)); g.add(K.mesh(new T.BoxGeometry(.64, .06, .58), G, 0, .38, 0)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(K.mesh(new T.CylinderGeometry(.025, .02, .38, 10), G, sx * .28, .19, sz * .24));
  const bk = K.mesh(new T.CylinderGeometry(.36, .36, .05, 40, 1, false, -PI / 2, PI), C, 0, .95, -.26); bk.rotation.x = PI / 2; bk.scale.set(1, 1, 1.4); g.add(bk); const bf = K.mesh(new T.TorusGeometry(.36, .025, 8, 40, PI), G, 0, .95, -.24); bf.scale.y = 1.4; g.add(bf);
  for (const sx of [-1, 1]) g.add(K.mesh(new T.BoxGeometry(.06, .3, .5), G, sx * .31, .6, 0)); return g; }
/** the hall: pelamin on the stage at z -7, VIP family table left of the aisle at VIP, round tables, buffet along the right wall,
 *  the kitchen door in the right wall at z 4.6. o.guests: false = no guests. Returns scene with .tables, .guests, .vip */
const VIP = [-2.5, -3.2], KDOOR = [8.82, 4.6], BUF = 7.7;
function kenduri(o = {}) {
  const scene = new T.Scene(); scene.background = new T.Color(0x1a1210); scene.fog = new T.Fog(0x1a1210, 16, 36);
  scene.add(new T.HemisphereLight(0xfff0dc, 0x3a2420, 1.05)); scene.add(new T.AmbientLight(0xffecd8, .22));
  const d = new T.DirectionalLight(0xfff2e0, 1.4); d.position.set(3, 9, 6); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.radius = 5; d.shadow.bias = -.0005; d.shadow.normalBias = .03; Object.assign(d.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: .5, far: 40 }); scene.add(d, d.target);
  const fl = K.mesh(new T.PlaneGeometry(26, 26), new T.MeshStandardMaterial({ map: carpetTex(), roughness: .95 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  const WC = 0x6a5446; scene.add(box(26, 7, .3, WC, 0, 3.5, -8.2)); scene.add(box(.3, 7, 26, WC, -9, 3.5, 0)); scene.add(box(.3, 7, 26, WC, 9, 3.5, 0)); scene.add(box(26, 7, .3, WC, 0, 3.5, 9)); scene.add(box(26, .3, 26, 0x2a1e1a, 0, 6.6, 0));
  for (const sx of [-1, 1]) for (let z = -6; z <= 6; z += 3) { if (sx > 0 && Math.abs(z - 4.6) < 1.2) continue; scene.add(box(.06, 4.6, .7, 0x8a6a50, sx * 8.82, 2.6, z)); const sc = glowSprite(1.1, '255,210,150', .5); sc.position.set(sx * 8.7, 2.6, z + 1.5); scene.add(sc); }
  // stage + pelamin
  scene.add(box(8, .45, 2.8, 0x3a2420, 0, .225, -6.8)); scene.add(box(8.1, .04, 2.84, 0xd8b060, 0, .45, -6.8, { metalness: .7, roughness: .3 }));
  scene.add(box(4, .04, 1.4, 0xf2e8d4, 0, .47, -7.2, { roughness: .9 }));
  const pl = new T.Mesh(new T.PlaneGeometry(6, 3.4), new T.MeshStandardMaterial({ map: pelaminTex(), roughness: .8, emissive: 0xfff4e0, emissiveIntensity: .18, emissiveMap: null })); pl.position.set(0, 2.15, -8.0); scene.add(pl);
  scene.add(box(6.2, .12, .12, 0xd8b060, 0, 3.86, -7.98, { metalness: .8, roughness: .25 })); for (const sx of [-1, 1]) { scene.add(box(.12, 3.4, .12, 0xd8b060, sx * 3.06, 2.15, -7.98, { metalness: .8, roughness: .25 })); flowers(scene, sx * 2.9, .9, -7.6, 26, 1.6, 3 + sx); flowers(scene, sx * 2.6, 3.6, -7.8, 16, 1.2, 9 + sx); }
  flowers(scene, 0, 3.75, -7.8, 22, 1.4, 21);
  for (const sx of [-1, 1]) { const dr = box(.9, 4.6, .12, 0xf2e8d8, sx * 3.9, 2.6, -7.95, { roughness: .8 }); scene.add(dr); const lt = new T.PointLight(0xfff0d8, 6, 6, 1.5); lt.position.set(sx * 1.6, 2.6, -5.8); scene.add(lt); }
  scene.add(throne(-.42, -7.3), throne(.42, -7.3));
  for (const sx of [-1, 1]) { const st = new T.Group(); st.position.set(sx * 1.3, .47, -7.2); scene.add(st); st.add(cyl(.12, .16, .5, 0xe0b850, 0, .25, 0, 24, { metalness: .8, roughness: .3 })); for (let i = 0; i < 14; i++) { const a = i * 2.4, rr = .05 + .12 * ((i * 37) % 10) / 10, hh = .55 + (i % 4) * .08; st.add(cyl(.004, .004, hh, 0x2a6a3a, Math.cos(a) * rr * .3, .5 + hh / 2, Math.sin(a) * rr * .3, 4)); st.add(K.mesh(new T.SphereGeometry(.028, 10, 8), K.mat([0xf4ece0, 0xe85a6a, 0xd8b060][i % 3], { roughness: .5 }), Math.cos(a) * rr, .5 + hh, Math.sin(a) * rr)); } }   // bunga telur
  // tables: 16 round tables (a full hall); VIP is the family table
  const tables = [], tpos = [VIP, [2.5, -3.2], [-5.6, -3.4], [-5.8, .4], [-2.6, .6], [2.6, .6], [-5.6, 4.2], [5.2, 4.2], [-2.6, 4.4], [2.6, 4.4], [-5.6, 7.6], [-2.6, 7.8], [2.6, 7.8], [5.4, 7.6]];
  for (const [x, z] of tpos) { const t = new T.Group(); t.position.set(x, 0, z); scene.add(t); tables.push(t);
    t.add(K.mesh(new T.CylinderGeometry(1.02, 1.08, .82, 48, 1, true), new T.MeshStandardMaterial({ color: 0xf6f1e8, roughness: .8, side: T.DoubleSide }), 0, .41, 0)); t.add(K.mesh(new T.CylinderGeometry(1.02, 1.02, .03, 48), K.mat(0xfaf6ee, { roughness: .8 }), 0, .835, 0));
    t.add(K.mesh(new T.CylinderGeometry(.08, .1, .1, 16), K.mat(0xe0b850, { metalness: .8, roughness: .25 }), 0, .9, 0)); flowers(t, 0, 1.02, 0, 7, .5, x * 10 + z);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + .2; t.add(K.mesh(new T.CylinderGeometry(.035, .03, .12, 16), new T.MeshStandardMaterial({ color: 0xe8f0f8, transparent: true, opacity: .45, roughness: .05 }), Math.cos(a) * .72, .91, Math.sin(a) * .72));
      t.add(K.mesh(new T.CylinderGeometry(.14, .12, .02, 24), K.mat(0xffffff, { roughness: .4 }), Math.cos(a + .2) * .7, .86, Math.sin(a + .2) * .7)); const fd = K.mesh(new T.SphereGeometry(.07, 12, 8), K.mat([0xf4f0e6, 0x8a3a1a, 0xc8a050][i % 3], { roughness: .8 }), Math.cos(a + .2) * .7, .88, Math.sin(a + .2) * .7); fd.scale.y = .35; t.add(fd); } }
  // chandeliers
  for (const [x, z] of [[0, -3], [0, 3], [-5.4, 0], [5.4, 0], [0, 7.5]]) { const ch = new T.Group(); ch.position.set(x, 5.6, z); scene.add(ch); ch.add(cyl(.01, .01, 1.0, 0xd8b060, 0, .5, 0, 6));
    for (let k = 0; k < 3; k++) { const ring = K.mesh(new T.TorusGeometry(.55 - k * .15, .02, 8, 40), K.mat(0xd8b060, { metalness: .8, roughness: .2 }), 0, -k * .22, 0); ring.rotation.x = PI / 2; ch.add(ring);
      for (let i = 0; i < 12 - k * 3; i++) { const a = i / (12 - k * 3) * 2 * PI; ch.add(K.mesh(new T.OctahedronGeometry(.05, 0), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe0b0, emissiveIntensity: 1.2, roughness: 0, metalness: .2 }), Math.cos(a) * (.55 - k * .15), -k * .22 - .08, Math.sin(a) * (.55 - k * .15))); } }
    const gs2 = glowSprite(2.6, '255,220,170', .55); gs2.position.y = -.25; ch.add(gs2); const pt = new T.PointLight(0xffd8a8, 12, 11, 1.4); pt.position.set(x, 5.0, z); scene.add(pt); }
  // buffet along the right wall
  scene.add(box(.8, .78, 5.4, 0xf6f1e8, BUF, .39, -.9, { roughness: .8 })); scene.add(box(.84, .03, 5.44, 0xd8b060, BUF, .79, -.9, { metalness: .6, roughness: .3 }));
  for (let i = 0; i < 6; i++) { const z = -3.2 + i * .9; scene.add(box(.5, .09, .36, 0xc8ccd2, BUF, .85, z, { metalness: .85, roughness: .25 })); const lid = K.mesh(new T.SphereGeometry(.24, 24, 12, 0, 2 * PI, 0, PI / 2), K.mat(0xd8dce2, { metalness: .9, roughness: .2 }), BUF, .9, z); lid.scale.set(1, .45, .72); scene.add(lid); }
  // kitchen door (right wall): two swing doors with round windows, warm light behind
  const kd = new T.Group(); kd.position.set(KDOOR[0], 0, KDOOR[1]); kd.rotation.y = -PI / 2; scene.add(kd);
  for (const sx of [-1, 1]) { const dd = box(.72, 2.2, .06, 0x8a6a4a, sx * .37, 1.1, 0, { roughness: .6 }); kd.add(dd); const wn = K.mesh(new T.CircleGeometry(.12, 32), new T.MeshBasicMaterial({ color: 0xfff0d0 }), sx * .37, 1.55, .035); kd.add(wn); }
  kd.add(box(1.6, .12, .12, 0x5a4232, 0, 2.26, 0)); scene.kdoor = kd;
  // guests
  scene.tables = tables; scene.guests = []; scene.seats = [];
  if (o.guests !== false) { let gi = 0; tables.forEach((t, ti) => { if (ti === 0) return; const n = 7, skip = o.skip && o.skip[ti] || [];
    for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + .3 + ti, x = t.position.x + Math.cos(a) * 1.55, z = t.position.z + Math.sin(a) * 1.55, ry = Math.atan2(t.position.x - x, t.position.z - z);
      chair(scene, x, z, ry); if (skip.includes(i)) continue; const g = xGuest(gi++ + (o.seed || 0)); scene.add(g); seat6(g, x, z, ry); g.userData.seat = [x, z, ry]; g.userData.table = ti; scene.guests.push(g); } }); }
  // VIP table seats: angle -> position (Arif, Izzah, Arif's wife, Mak + family)
  scene.vip = a => [VIP[0] + Math.cos(a) * 1.55, VIP[1] + Math.sin(a) * 1.55, Math.atan2(-Math.cos(a), -Math.sin(a))];
  scene.vipChairs = VIPA.map(a => { const [x, z, ry] = scene.vip(a); return chair(scene, x, z, ry); });
  return scene; }
const VIPA = [.25, .82, 1.4, 2.05, 2.8, 3.6, 4.4, 5.3];         // seat angles at the family table: wife, Arif, Izzah, Mak, aunts and uncles
function chair(scene, x, z, ry) { const ch = new T.Group(); ch.position.set(x, 0, z); ch.rotation.y = ry; scene.add(ch); ch.add(box(.5, .47, .48, 0xf4efe6, 0, .235, -.02)); ch.add(box(.5, .84, .07, 0xf4efe6, 0, .88, -.27)); ch.add(box(.51, .1, .08, 0xd8b060, 0, .84, -.27)); return ch; }
/** the family at the VIP table (Mak optional): returns { arif, izzah, wife, mak, fam[] }, everyone seated */
function vipFamily(scene, o = {}) { const f = { fam: [] }, put = (p, a) => { const [x, z, ry] = scene.vip(a); scene.add(p); seat6(p, x, z, ry); p.userData.seat = [x, z, ry]; return p; };
  f.wife = put(arifWife(), VIPA[0]); f.arif = put(arif(1), VIPA[1]); f.izzah = put(izzah(1), VIPA[2]); if (o.mak !== false) f.mak = put(makMertua(1), VIPA[3]);
  [[2, { seed: 61, drape: 0x6a4a7a, top: 0x8a6a9a, age: 1 }], [3, null], [4, { seed: 63, drape: 0xd8c8a0, top: 0x9a8a60 }], [5, null]].forEach(([k, lo], j) => {
    const a = VIPA[4 + j]; f.fam.push(put(lo ? xLady(lo) : xMan({ seed: 64 + j, dress: 'baju', top: [0x2a4a3a, 0x3a3a5a][j % 2], samp: 0x1a1a2a, hair: j ? 'recede' : 'wavy', songkok: !j, grey: !!j, moustache: true }), a)); });
  return f; }
const seatAll = (list, T0) => list.forEach(p => { if (!p) return; const s = p.userData.seat; if (s) seat6(p, s[0], s[1], s[2], s[3] ?? .48); sitLife(p, T0, { look: .02 }); });

// ---------- the catering kitchen behind the hall ----------
const KD = [1.7, -3.0];                        // the swing door from the hall (back wall)
function tileTex(a, b, n = 8) { return canvasTex(256, 256, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.strokeStyle = b; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * w / n, 0); g.lineTo(i * w / n, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / n); g.lineTo(w, i * h / n); g.stroke(); } }, [4, 4]); }
function dapurK() {
  const scene = new T.Scene(); scene.background = new T.Color(0x0e1012); scene.fog = new T.Fog(0x0e1012, 9, 20);
  scene.add(new T.HemisphereLight(0xe8f0ff, 0x2a2a28, .75)); scene.add(new T.AmbientLight(0xf0f4ff, .15));
  const fl = K.mesh(new T.PlaneGeometry(10, 8), new T.MeshStandardMaterial({ map: tileTex('#8a8c88', '#6a6c68', 10), roughness: .7 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  const wt = new T.MeshStandardMaterial({ map: tileTex('#e8ece8', '#b8c0bc', 12), roughness: .5 }), wp = K.mat(0xa8b4a0, { roughness: .9 });
  const wall = (w, x, z, ry) => { const lo = K.mesh(new T.PlaneGeometry(w, 1.5), wt, x, .75, z); lo.rotation.y = ry; lo.receiveShadow = true; scene.add(lo); const hi = K.mesh(new T.PlaneGeometry(w, 1.6), wp, x, 2.3, z); hi.rotation.y = ry; hi.receiveShadow = true; scene.add(hi); };
  wall(10, 0, -3.05, 0); wall(8, -4.2, 0, PI / 2); wall(8, 4.2, 0, -PI / 2); scene.add(box(10, .1, 8, 0x8a8c88, 0, 3.1, 0));
  // fluorescent tubes
  for (const [x, z] of [[-1.6, -1], [1.6, -1], [0, 1.4]]) { scene.add(box(1.2, .05, .1, 0xffffff, x, 3.0, z, { emissive: 0xf4f8ff, emissiveIntensity: 2.2 })); const l = new T.PointLight(0xeef4ff, 7, 7, 1.4); l.position.set(x, 2.8, z); if (x === 0) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.002; } scene.add(l); }
  const key = new T.DirectionalLight(0xf0f4ff, .7); key.position.set(2, 5, 4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: .5, far: 15 }); key.shadow.bias = -.0006; key.shadow.normalBias = .02; scene.add(key, key.target);
  // swing door to the hall: warm light through it
  const dg = new T.Group(); dg.position.set(KD[0], 0, KD[1] + .04); scene.add(dg); scene.door = [];
  for (const sx of [-1, 1]) { const hinge = new T.Group(); hinge.position.set(sx * .74, 0, 0); dg.add(hinge); const dd = box(.72, 2.1, .05, 0x7a6a58, -sx * .37, 1.05, 0, { roughness: .6 }); hinge.add(dd); const wn = K.mesh(new T.CircleGeometry(.11, 32), new T.MeshBasicMaterial({ color: 0xffe6b8 }), -sx * .37, 1.5, .03); hinge.add(wn); scene.door.push({ hinge, sx }); }
  const glow = new T.Mesh(new T.PlaneGeometry(1.5, 2.15), new T.MeshBasicMaterial({ color: 0xffd8a0 })); glow.position.set(KD[0], 1.07, KD[1] - .02); scene.add(glow);
  const warm = new T.PointLight(0xffc888, 0, 5, 1.6); warm.position.set(KD[0], 1.6, KD[1] + .5); scene.add(warm);
  scene.openDoor = k => { scene.door.forEach(({ hinge, sx }) => hinge.rotation.y = sx * k * 1.25); warm.intensity = 4 * k; };
  // steel tables, pots on burners, sink, shelves, crates, chairs, basins
  const ST = { metalness: .8, roughness: .35 };
  scene.add(box(2.6, .06, .7, 0xc8ccd0, -2.4, .9, -2.6, ST)); for (const x of [-3.6, -1.2]) scene.add(box(.05, .9, .6, 0xa8acb0, x, .45, -2.6, ST));
  for (const [x, z, h] of [[-3.6, -.8, .5], [-3.6, .5, .5]]) { scene.add(box(.7, .3, .7, 0x3a3c40, x, .15, z, ST)); const pot = K.mesh(new T.CylinderGeometry(.32, .3, h, 40), K.mat(0xbcc2c8, ST), x, .3 + h / 2, z); scene.add(pot); scene.add(K.mesh(new T.CylinderGeometry(.33, .33, .03, 40), K.mat(0x9aa0a6, ST), x, .3 + h + .01, z)); steam(scene, x, .3 + h + .02, z, x + z); }
  scene.add(K.mesh(new T.CylinderGeometry(.15, .15, .55, 24), K.mat(0x9a3a2a, { roughness: .5, metalness: .3 }), -3.75, .275, 1.4));                     // gas tank
  scene.add(box(1.4, .06, .62, 0xc8ccd0, 3.8, .9, -.4, ST)); scene.add(box(.6, .25, .5, 0x9aa0a6, 3.8, .82, -.4, ST));                                  // sink
  for (let i = 0; i < 6; i++) { const ch = new T.Group(); ch.position.set(3.4, .03 + i * .09, 2.2); scene.add(ch); ch.add(box(.46, .04, .46, 0xb83a2a, 0, .42, 0, { roughness: .5 })); if (!i) for (const sx of [-1, 1]) for (const sz of [-1, 1]) ch.add(box(.04, .42, .04, 0xb83a2a, sx * .2, .21, sz * .2)); }
  for (let i = 0; i < 3; i++) scene.add(box(.42, .28, .32, [0x2a5aa0, 0x2a8a4a, 0xd8a020][i], 2.2 + i * .1, .14 + i * .28, -2.7, { roughness: .6 }));              // crates
  scene.add(K.mesh(new T.CylinderGeometry(.32, .26, .2, 32), K.mat(0x3a7ad0, { roughness: .5 }), 3.0, .1, 1.0)); scene.add(box(.55, .7, .4, 0xe8e0cc, -1.2, .35, 2.7, { roughness: 1 }));        // basin, rice sacks
  for (let i = 0; i < 12; i++) scene.add(K.mesh(new T.CylinderGeometry(.12, .1, .02, 24), K.mat(0x9ac8a8, { roughness: .55 }), -2.0 + (i % 2) * .02, .93 + i * .022, -2.55));                      // plastic plates stacked
  // Din's corner: a folding table and a plastic stool
  scene.add(box(.8, .04, .6, 0xf0f0ec, -.4, .72, .3, { roughness: .6 })); for (const sx of [-1, 1]) for (const sz of [-1, 1]) scene.add(cyl(.015, .015, .72, 0xa0a4a8, -.4 + sx * .36, .36, .3 + sz * .26, 8, ST));
  scene.stool = new T.Group(); scene.stool.position.set(-.4, 0, -.25); scene.add(scene.stool); scene.stool.add(K.mesh(new T.CylinderGeometry(.17, .2, .44, 24, 1, true), new T.MeshStandardMaterial({ color: 0xb83a2a, roughness: .5, side: T.DoubleSide }), 0, .22, 0)); scene.stool.add(K.mesh(new T.CylinderGeometry(.17, .17, .02, 24), K.mat(0xb83a2a, { roughness: .5 }), 0, .45, 0));
  scene.plate = plasticPlate(); scene.plate.position.set(-.42, .74, .2); scene.add(scene.plate); scene.cupK = K.mesh(new T.CylinderGeometry(.035, .03, .1, 20), K.mat(0x7ab0d8, { roughness: .5 }), -.12, .79, .3); scene.add(scene.cupK);
  return scene; }
const DINK = [-.4, -.25];                       // Din on the stool (faces +z)
// eyes back to their rest scale on every reset (blink() multiplies, shots widen them)
{ const _r2 = P.reset; P.reset = g => { _r2(g); (g.parts.eyes || []).forEach(e => { const b = e.userData.bs || (e.userData.bs = e.scale.clone()); e.scale.copy(b); }); }; }
// smirk on the detail faces: a small lift at one corner, not the old cartoon tilt (the lips ride with it)
{ const _sm = smirk; smirk = function (p, k, side = 1) { _sm(p, k, side); if (p.userData.detail) { const m = p.parts.mouth; m.rotation.z *= .3; m.position.x *= .35; } }; }
