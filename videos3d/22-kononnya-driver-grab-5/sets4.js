// ================= Kononnya Driver Grab — Episod 4: new sets, cast and props =================
// Board room layout this episode (Ep3 room): Tan Sri in the tall chair at the head (0, -3.15), facing the table (+z);
// Haziq standing back from the table, facing his father; his own chair L[0] pushed back and empty.
const HZ4 = [-1.85, -2.25];
const FIRH = [.86, -3.08];                      // Firdaus beside the tall chair, a hand on Tan Sri's shoulder
const AINA4 = [-2.55, -1.8];                     // Aina, once she has come round to stand beside "his" chair
const RINA4 = [-.6, -4.25];                    // Rina, a little behind the tall chair on the left
const CH0 = [-1.62, -1.3];                      // Haziq's chair, pushed back
const TSHEAD = () => V3(0, 1.5, -3.08);
const hzHead = h => LW(h, 0, 1.68, 0);

/** smooth step from a to b over d seconds */
const sm = (T0, a, d) => smooth((T0 - a) / d);
const es = (T0, a, d) => ease(clamp((T0 - a) / d));
/** gentle standing life on top of life(): weight shifting from foot to foot, a slow sway of the shoulders */
function stand(p, T0, o = {}) {
  const id = p.userData.lid ?? (p.userData.lid = Math.floor(Math.random() * 9)), ph = id * 2.3, w = o.sway ?? 1;
  life(p, T0, { look: o.look ?? .015 });
  p.rotation.z = Math.sin(T0 * .55 + ph) * .012 * w;
  p.position.x += Math.sin(T0 * .55 + ph) * .006 * w;
  if (!o.arms) restArms(p, T0, .085 + .01 * Math.sin(T0 * .8 + ph));
  if (!o.noBlink) blink(p, T0, o.blink || 3.8);
}
/** turn the head toward a point with a lead (head first, body follows a little) */
function turnTo(p, wp, k = 1, body = .25) {
  if (body) { const y = yawTo(p, wp.x, wp.z); let d = y - p.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); p.rotation.y += d * body * k; }
  lookAt(p, wp, .8 * k);
}

// ---------- the glass door and the corridor outside the board room ----------
function glassDoor(scene) {
  const g = new T.Group(); g.position.set(3.9, 0, 4.2); scene.add(g);      // hinge on the right post; the panel spans x 3.0..3.9 (right of the screen wall)
  const gl = new T.MeshPhysicalMaterial({ color: 0xe0eef6, roughness: .04, metalness: 0, transparent: true, opacity: .28, side: T.DoubleSide });
  const pan = K.mesh(new T.BoxGeometry(.9, 2.36, .03), gl, -.45, 1.2, -.05); g.add(pan);
  const fr = K.mat(0x2a2e34, { metalness: .6, roughness: .3 });
  for (const [w, h, x, y] of [[.9, .05, -.45, 2.39], [.9, .05, -.45, .025], [.04, 2.4, -.02, 1.2], [.04, 2.4, -.88, 1.2]]) g.add(K.mesh(new T.BoxGeometry(w, h, .05), fr, x, y, -.05));
  const hd = K.mesh(new T.CylinderGeometry(.014, .014, .9, 16), K.mat(0xc8ccd2, { metalness: .95, roughness: .2 }), -.8, 1.05, -.12); g.add(hd);
  for (const y of [.65, 1.45]) { const s = K.mesh(new T.CylinderGeometry(.01, .01, .09, 10), hd.material, -.8, y, -.085); s.rotation.x = PI / 2; g.add(s); }
  scene.add(box(.06, 2.4, .1, 0x2a2e34, 3.9, 1.2, 4.2)); scene.add(box(.06, 2.4, .1, 0x2a2e34, 2.98, 1.2, 4.2)); scene.add(box(.98, .06, .1, 0x2a2e34, 3.44, 2.42, 4.2));
  scene.door = g; g.open = k => { g.rotation.y = -1.35 * k; };
  // corridor beyond the glass: a warm wall with the company name, downlights, a bench
  scene.add(box(14, 4, .2, 0xd8d2c6, 0, 2, 7.6));
  const nm = K.sign('TERAJU HOLDINGS', 2.4, .36, { bg: '#d8d2c6', color: '#1c2a44', font: '800 88px Inter, Arial' }); nm.position.set(-1.6, 2.3, 7.48); nm.rotation.y = PI; scene.add(nm);
  for (const x of [-3, 0, 3]) { const l = new T.PointLight(0xffe2c0, 1.6, 4.5, 1.6); l.position.set(x, 3.4, 6); scene.add(l); }
  scene.add(box(1.6, .45, .45, 0x3a3a3e, 3.4, .225, 7.2));
  return g;
}

// ---------- cast ----------
/** building security: black suit, white shirt, black tie, an earpiece with a clear coil, a lanyard card */
function guard(i) {
  const p = suitMan({ skin: i ? 0x9a6440 : 0xc08a60, hair: 0x0c0a08, suit: 0x121418, tie: 0x0e0e10, line: [50, 82, 134], top: .008, s: i ? [1.1, 1.02, 1.1] : [1.06, 1.04, 1.06] });
  const ep = K.mesh(new T.SphereGeometry(.02, 16, 12), K.mat(0x111111), -.245, .2, .02); p.parts.head.add(ep);
  const coil = K.mesh(new T.TorusGeometry(.03, .004, 8, 24, PI * 1.5), new T.MeshStandardMaterial({ color: 0xd8e8f0, transparent: true, opacity: .7, roughness: .1 }), -.25, .12, -.02); coil.rotation.y = PI / 2; p.parts.head.add(coil);
  p.add(box(.08, .11, .006, 0xf2f2f2, .12, 1.15, .16)); p.add(box(.05, .022, .007, 0x1c3a6a, .12, 1.18, .164));
  p.name = 'Pengawal ' + (i + 1); return p;
}
/** an office worker in shirt sleeves (no jacket), lanyard: the one who films */
function staffer(i) {
  if (i === 1) { const p = ladyDirector(0xc89a8a, 0x5a6a7a, 0x2a2e36, 0xd9a27a); p.name = 'Staf 2'; return p; }
  const p = boy({ skin: 0xc98d64, hair: 0x15110e, top: 0xe6e8ec, bottom: 0x2a2e36, shoes: 0x1a1410 }); hairSide(p.parts.head, K.mat(0x15110e, { roughness: .9 }));
  p.add(box(.012, .3, .006, 0x1c3a6a, 0, 1.25, .152)); p.add(box(.07, .1, .006, 0xf2f2f2, 0, 1.06, .156)); p.name = 'Staf 1'; return p;
}

// ---------- props ----------
/** a brown cardboard archive box, open top, the flaps folded out; origin at the bottom centre */
function kotak() {
  const g = new T.Group(), M = K.mat(0xb8875a, { roughness: .95 }), Md = K.mat(0x9a6e46, { roughness: .95 }), W = .42, D = .3, H = .24, t = .008;
  g.add(K.mesh(new T.BoxGeometry(W, t, D), Md, 0, t / 2, 0));
  for (const s of [-1, 1]) { g.add(K.mesh(new T.BoxGeometry(W, H, t), M, 0, H / 2, s * (D / 2 - t / 2))); g.add(K.mesh(new T.BoxGeometry(t, H, D), M, s * (W / 2 - t / 2), H / 2, 0)); }
  for (const s of [-1, 1]) { const hg = new T.Group(); hg.position.set(0, H, s * (D / 2 - t / 2)); hg.rotation.x = s * .55; g.add(hg); hg.add(K.mesh(new T.BoxGeometry(W, t, .12), Md, 0, t / 2, s * .06)); }   // flaps hinged on the top edge, folded out
  for (const s of [-1, 1]) { const h = K.mesh(new T.BoxGeometry(.012, .028, .09), K.mat(0x3a2818), s * (W / 2 + .001), H - .05, 0); g.add(h); }
  const lb = new T.Mesh(new T.PlaneGeometry(.18, .07), new T.MeshStandardMaterial({ map: canvasTex(256, 100, (c, w, h) => { c.fillStyle = '#f2eee4'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2a2a'; c.font = '700 34px Inter, Arial'; c.fillText('BARANG PERIBADI', 14, 46); c.font = '500 26px Inter, Arial'; c.fillText('H. HASHIM', 14, 84); }), roughness: .9 }));
  lb.position.set(0, H * .55, D / 2 + .001); g.add(lb);
  g.H = H; return g;
}
/** small things already inside the box: a framed photo, a mug, a plant, a few files */
function boxContents(b) {
  const g = new T.Group(); b.add(g);
  const fr = box(.15, .19, .02, 0x2a2420, -.1, .13, -.06); fr.rotation.x = -.25; g.add(fr);
  const pic = new T.Mesh(new T.PlaneGeometry(.12, .155), new T.MeshBasicMaterial({ map: canvasTex(120, 155, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9cc4ea'); gr.addColorStop(1, '#e8d8b8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#5a3a2a'; c.beginPath(); c.arc(60, 70, 22, 0, 7); c.fill(); c.fillRect(34, 92, 52, 63); }) }));
  pic.position.set(-.1, .13, -.049); pic.rotation.x = -.25; g.add(pic);
  g.add(cyl(.04, .036, .1, 0xf2f2f2, .11, .06, .05, 24)); g.add(box(.24, .03, .18, 0x2a4a7a, .02, .02, -.02));
  const pot = cyl(.04, .03, .07, 0xe8e4dc, .14, .045, -.07, 16); g.add(pot); const lf = K.mesh(new T.SphereGeometry(.06, 16, 12), K.mat(0x3a7a3a), .14, .12, -.07); lf.scale.y = 1.3; g.add(lf);
  return g;
}
/** old envelope, yellowed, handwritten: "Untuk anakku, Haziq." */
function oldEnvelope() {
  const g = new T.Group();
  const tex = canvasTex(512, 320, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#efe0bd'); gr.addColorStop(1, '#ddc99c'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(150,110,60,.18)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(60 + i * 53, 40 + (i * 71) % 240, 18 + (i % 3) * 9, 0, 7); c.fill(); }
    c.fillStyle = '#2a3a6a'; c.font = 'italic 44px "Bitstream Charter", Georgia, serif'; c.fillText('Untuk anakku,', 70, 150); c.font = 'italic 60px "Bitstream Charter", Georgia, serif'; c.fillText('Haziq.', 150, 220);
    c.font = 'italic 30px "Bitstream Charter", Georgia, serif'; c.fillText('— Mak', 330, 280); });
  const m = new T.MeshStandardMaterial({ map: tex, roughness: .92 });
  const body = new T.Mesh(new T.BoxGeometry(.26, .16, .006), [K.mat(0xd8c49a), K.mat(0xd8c49a), K.mat(0xd8c49a), K.mat(0xd8c49a), m, K.mat(0xd8c49a, { roughness: .92 })]); g.add(body);
  const flap = K.mesh(new T.CylinderGeometry(.13, .13, .004, 3, 1), K.mat(0xd2bc8e, { roughness: .92 }), 0, .045, -.0035); flap.rotation.x = PI / 2; flap.rotation.y = PI / 6 + PI; flap.scale.set(1, 1, .42); g.add(flap);
  const seal = K.mesh(new T.CylinderGeometry(.018, .018, .004, 24), K.mat(0x8a1e1e, { roughness: .5 }), 0, .0, -.006); seal.rotation.x = PI / 2; g.add(seal);
  return g;
}
/** the will: one page. hl(n) highlights line n (0 none, 1 the 51% line, 2 "milik", 3 the heir, 4 age thirty) */
function wasiatPage() {
  let cur = -1; const tex = canvasTex(900, 1200, () => {}), c = tex.image;
  const draw = n => { const g = c.getContext('2d'), w = 900, h = 1200;
    g.fillStyle = '#f6efdc'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(160,120,60,.08)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc((i * 137) % w, (i * 241) % h, 40 + (i % 4) * 22, 0, 7); g.fill(); }
    g.strokeStyle = '#b89a5a'; g.lineWidth = 4; g.strokeRect(36, 36, w - 72, h - 72); g.lineWidth = 1.5; g.strokeRect(50, 50, w - 100, h - 100);
    g.fillStyle = '#1c2a44'; g.textAlign = 'center'; g.font = '800 64px "Bitstream Charter", Georgia, serif'; g.fillText('WASIAT', w / 2, 150);
    g.font = 'italic 30px "Bitstream Charter", Georgia, serif'; g.fillText('Puan Sri Zarina binti Hamzah', w / 2, 200); g.fillStyle = '#b89a5a'; g.fillRect(w / 2 - 160, 222, 320, 3);
    g.textAlign = 'left';
    const L = [[1, 'Saham TERAJU HOLDINGS sebanyak', '51%'], [2, 'adalah milik saya sepenuhnya,', 'bukan milik suami saya.'], [3, 'Saya wariskan kepada anak saya,', 'HAZIQ HASHIM'], [4, 'apabila dia genap', 'umur 30 tahun.']];
    let y = 340;
    for (const [k, a, b] of L) { if (n === k) { g.fillStyle = 'rgba(255,214,90,.55)'; g.fillRect(80, y - 52, w - 160, 150); }
      g.fillStyle = '#2a2a2a'; g.font = '500 40px "Bitstream Charter", Georgia, serif'; g.fillText(a, 110, y); g.fillStyle = k === 3 ? '#9a1e2e' : '#1a1a1a'; g.font = (k === 1 ? '800 58px' : '700 44px') + ' "Bitstream Charter", Georgia, serif'; g.fillText(b, 110, y + 62); y += 190; }
    g.fillStyle = '#555'; g.font = 'italic 30px "Bitstream Charter", Georgia, serif'; g.fillText('Kuala Lumpur, 25 Disember 2016', 110, 1080);
    g.strokeStyle = '#2a3a6a'; g.lineWidth = 3; g.beginPath(); g.moveTo(560, 1060); g.bezierCurveTo(600, 1000, 640, 1100, 690, 1040); g.bezierCurveTo(720, 1010, 760, 1070, 800, 1030); g.stroke();
    tex.needsUpdate = true; };
  const pg = new T.Mesh(new T.BoxGeometry(.21, .28, .002), [0, 0, 0, 0, 0, 0].map((_, i) => i === 4 ? new T.MeshStandardMaterial({ map: tex, roughness: .9 }) : K.mat(0xf0e8d4, { roughness: .9 })));
  pg.hl = n => { if (n !== cur) { cur = n; draw(n); } }; pg.hl(0); return pg;
}
/** a phone held up to film: the screen shows a recording (REC + timer) of a blurred board room */
function recPhone() {
  const tex = canvasTex(360, 720, () => {}), c = tex.image; let last = -1;
  const draw = sec => { const g = c.getContext('2d'), w = 360, h = 720; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#c8d8e4'); gr.addColorStop(.55, '#8a8f96'); gr.addColorStop(1, '#3a2c22'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(40,30,24,.85)'; g.fillRect(40, 430, 280, 40); for (const [x, y, s] of [[90, 380, 36], [180, 360, 40], [270, 382, 34]]) { g.fillStyle = 'rgba(30,34,44,.8)'; g.beginPath(); g.arc(x, y, s * .55, 0, 7); g.fill(); g.fillRect(x - s * .6, y + s * .4, s * 1.2, 60); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, w, 64); g.fillStyle = '#ff3b30'; g.beginPath(); g.arc(34, 32, 10, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = '600 26px "DejaVu Sans Mono", monospace'; g.fillText('00:' + String(sec).padStart(2, '0'), 56, 41);
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; for (const [x, y, dx, dy] of [[30, 100, 1, 1], [330, 100, -1, 1], [30, 600, 1, -1], [330, 600, -1, -1]]) { g.beginPath(); g.moveTo(x, y + dy * 30); g.lineTo(x, y); g.lineTo(x + dx * 30, y); g.stroke(); }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, 660, 28, 0, 7); g.fill(); g.fillStyle = '#ff3b30'; g.fillRect(w / 2 - 12, 648, 24, 24); tex.needsUpdate = true; };
  const ph = phoneUp(tex); ph.rec = T0 => { const s = 14 + Math.floor(T0 - 63.5); if (s !== last) { last = s; draw(s); } }; ph.rec(63.5); return ph;
}

// ---------- the lift and the lift lobby ----------
// Lift car: x -0.8..0.8, z -1.45..0 (door plane z 0), floor y 0, ceiling 2.45. Lobby: z > 0.
function liftSet() {
  const scene = new T.Scene(); scene.background = new T.Color(0x1a1612);
  scene.add(new T.HemisphereLight(0xfff4e8, 0x5a4a3a, .75));
  const steel = K.mat(0xb8bcc2, { metalness: .85, roughness: .32 }), steelD = K.mat(0x8a8e94, { metalness: .85, roughness: .3 });
  // car
  const fl = K.mesh(new T.BoxGeometry(1.6, .04, 1.45), K.mat(0x2a2624, { roughness: .45 }), 0, -.02, -.725); fl.receiveShadow = true; scene.add(fl);
  for (const s of [-1, 1]) scene.add(K.mesh(new T.BoxGeometry(.04, 2.45, 1.45), steel, s * .82, 1.225, -.725));
  const back = K.mesh(new T.BoxGeometry(1.6, 2.45, .04), steelD, 0, 1.225, -1.47); scene.add(back);
  const mir = new T.Mesh(new T.PlaneGeometry(1.3, 1.5), new T.MeshPhysicalMaterial({ color: 0x9aa6b0, metalness: 1, roughness: .06 })); mir.position.set(0, 1.45, -1.445); scene.add(mir);
  const rail = K.mat(0xd8c08a, { metalness: .9, roughness: .2 });
  for (const s of [-1, 1]) { const r = K.mesh(new T.CylinderGeometry(.018, .018, 1.2, 16), rail, s * .77, .92, -.75); r.rotation.x = PI / 2; scene.add(r); }
  const rb = K.mesh(new T.CylinderGeometry(.018, .018, 1.4, 16), rail, 0, .92, -1.4); rb.rotation.z = PI / 2; scene.add(rb);
  scene.add(box(1.64, .06, 1.49, 0x2a2a2e, 0, 2.48, -.725));
  const cp = K.mesh(new T.BoxGeometry(1.2, .02, 1.0), new T.MeshStandardMaterial({ color: 0xfff6e8, emissive: 0xfff2dc, emissiveIntensity: 1.1 }), 0, 2.445, -.72); scene.add(cp);
  const cl = new T.PointLight(0xfff0dc, 3.2, 4, 1.4); cl.position.set(0, 2.25, -.72); cl.castShadow = true; cl.shadow.mapSize.set(1024, 1024); cl.shadow.radius = 6; cl.shadow.bias = -.002; scene.add(cl);
  // front wall of the car with the door opening (x -0.5..0.5, y 0..2.15) and the button panel on the right
  for (const s of [-1, 1]) scene.add(K.mesh(new T.BoxGeometry(.3, 2.45, .06), steel, s * .65, 1.225, -.03));
  scene.add(K.mesh(new T.BoxGeometry(1.0, .3, .06), steel, 0, 2.3, -.03));
  const pnl = K.mesh(new T.BoxGeometry(.16, .62, .015), K.mat(0x1a1c20, { metalness: .5, roughness: .3 }), .62, 1.25, -.065); scene.add(pnl);
  const btns = []; const BM = () => new T.MeshStandardMaterial({ color: 0xd8dce2, metalness: .9, roughness: .25, emissive: 0xffb43a, emissiveIntensity: 0 });
  const labels = ['38', '37', '36', 'G'];
  for (let i = 0; i < 4; i++) { const b = K.mesh(new T.CylinderGeometry(.022, .022, .012, 28), BM(), .62, 1.46 - i * .12, -.075); b.rotation.x = PI / 2; scene.add(b); btns.push(b);
    const lt = new T.Mesh(new T.PlaneGeometry(.05, .03), new T.MeshBasicMaterial({ map: canvasTex(100, 60, (c, w, h) => { c.fillStyle = '#1a1c20'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8e8e8'; c.font = '700 40px Inter, Arial'; c.textAlign = 'center'; c.fillText(labels[i], 50, 44); }), toneMapped: false }));
    lt.position.set(.565, 1.46 - i * .12, -.0735); lt.rotation.y = PI; scene.add(lt); }
  scene.btns = btns;
  // floor display above the door (inside), shows the floor and an arrow
  const dtex = canvasTex(256, 96, () => {}); let dLast = '';
  const disp = new T.Mesh(new T.PlaneGeometry(.3, .11), new T.MeshBasicMaterial({ map: dtex, toneMapped: false })); disp.position.set(0, 2.3, -.064); disp.rotation.y = PI; scene.add(disp);
  scene.floor = (txt, up) => { const key = txt + up; if (key === dLast) return; dLast = key; const g = dtex.image.getContext('2d'); g.fillStyle = '#0a0a0c'; g.fillRect(0, 0, 256, 96);
    g.fillStyle = '#ff9a2a'; g.font = '700 64px "DejaVu Sans Mono", monospace'; g.textAlign = 'center'; g.fillText(txt, 150, 72); if (up) { g.beginPath(); g.moveTo(40, 70); g.lineTo(62, 28); g.lineTo(84, 70); g.fill(); } dtex.needsUpdate = true; };
  scene.floor('G', false);
  // doors: two brushed panels sliding from the pockets (|x| .25..1.0 open) to the middle
  const dm = K.mat(0xc4c8ce, { metalness: .88, roughness: .28 });
  const dl = K.mesh(new T.BoxGeometry(.5, 2.15, .03), dm, -.25, 1.075, .02), dr = K.mesh(new T.BoxGeometry(.5, 2.15, .03), dm, .25, 1.075, .02); scene.add(dl, dr);
  scene.doors = k => { const o = .5 * clamp(k, 0, 1.05); dl.position.x = -.25 - o; dr.position.x = .25 + o; };     // k 1 open, 0 shut
  scene.doors(1);
  // lobby
  const lf = K.mesh(new T.PlaneGeometry(12, 8), new T.MeshStandardMaterial({ map: canvasTex(1024, 1024, (c, w, h) => { c.fillStyle = '#d8d2c8'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,110,100,.35)'; c.lineWidth = 3; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 128); c.lineTo(w, i * 128); c.stroke(); }
    c.strokeStyle = 'rgba(160,150,140,.25)'; c.lineWidth = 2; for (let i = 0; i < 30; i++) { c.beginPath(); c.moveTo((i * 97) % w, (i * 53) % h); c.bezierCurveTo((i * 41) % w, (i * 131) % h, (i * 173) % w, (i * 67) % h, (i * 59) % w, (i * 151) % h); c.stroke(); } }, [2, 2]), roughness: .25, metalness: .05 }));
  lf.rotation.x = -PI / 2; lf.position.set(0, 0, 4); lf.receiveShadow = true; scene.add(lf);
  const wallM = K.mat(0x3a302a, { roughness: .6 });
  for (const s of [-1, 1]) scene.add(K.mesh(new T.BoxGeometry(5, 3.2, .1), wallM, s * 3.0, 1.6, .06));       // lift wall (dark wood) either side of the car
  scene.add(K.mesh(new T.BoxGeometry(1.0, .7, .1), wallM, 0, 2.85, .06));
  const brass = K.mat(0xb8a06a, { metalness: .8, roughness: .3 });
  for (const sx of [-1, 1]) scene.add(K.mesh(new T.BoxGeometry(.06, 2.24, .05), brass, sx * .53, 1.12, .12));
  scene.add(K.mesh(new T.BoxGeometry(1.12, .06, .05), brass, 0, 2.21, .12));
  const call = K.mesh(new T.BoxGeometry(.1, .2, .02), K.mat(0xb8a06a, { metalness: .8, roughness: .3 }), .85, 1.15, .12); scene.add(call);
  const cb = K.mesh(new T.CylinderGeometry(.025, .025, .015, 24), new T.MeshStandardMaterial({ color: 0xffd8a0, emissive: 0xffb43a, emissiveIntensity: .8 }), .85, 1.15, .133); cb.rotation.x = PI / 2; scene.add(cb);
  scene.add(K.mesh(new T.BoxGeometry(12, 3.2, .1), K.mat(0xe8e0d2, { roughness: .8 }), 0, 1.6, 7.5));
  scene.add(K.mesh(new T.BoxGeometry(.1, 3.2, 7.5), K.mat(0xe2dace, { roughness: .8 }), -5.5, 1.6, 3.8)); scene.add(K.mesh(new T.BoxGeometry(.1, 3.2, 7.5), K.mat(0xe2dace, { roughness: .8 }), 5.5, 1.6, 3.8));
  scene.add(box(12, .1, 7.5, 0xf2eee8, 0, 3.25, 3.8));
  const sg = K.sign('TERAJU HOLDINGS', 2.2, .34, { bg: '#e8e0d2', color: '#1c2a44', font: '800 88px Inter, Arial' }); sg.position.set(0, 2.2, 7.44); sg.rotation.y = PI; scene.add(sg);
  for (const x of [-2.6, 2.6]) { const p = cyl(.2, .16, .36, 0xe8e4dc, x, .18, 1.0, 24); scene.add(p); const pl = K.mesh(new T.SphereGeometry(.42, 20, 14), K.mat(0x3a7a3a), x, .7, 1.0); pl.scale.y = 1.4; scene.add(pl); }
  for (const [x, z] of [[-2, 1.8], [2, 1.8], [-2, 4.5], [2, 4.5]]) { const l = new T.PointLight(0xffe2c0, 1.9, 4.2, 1.6); l.position.set(x, 3.05, z); scene.add(l); scene.add(K.mesh(new T.CylinderGeometry(.09, .09, .02, 24), new T.MeshStandardMaterial({ color: 0xfff6e8, emissive: 0xffeed8, emissiveIntensity: 1 }), x, 3.19, z)); }
  const sun = new T.DirectionalLight(0xfff0dc, .9); sun.position.set(2, 6, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 6; sun.shadow.bias = -.0005; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: .5, far: 20 }); scene.add(sun);
  scene.ikSolids = [];
  return scene;
}
/** the watch on Haziq's wrist, reset to show the date: JUM 25-12 */
function dateWatch(h) { h.watch.traverse(o => { if (o.isMesh && o.material && o.material.map && o.geometry.type === 'PlaneGeometry') o.material.map = canvasTex(128, 100, g => { g.fillStyle = '#8f9a84'; g.fillRect(0, 0, 128, 100); g.fillStyle = '#20241c'; g.font = '700 30px "DejaVu Sans Mono", monospace'; g.fillText('JUM', 8, 34); g.font = '700 40px "DejaVu Sans Mono", monospace'; g.fillText('25-12', 4, 84); }); }); }

// ---------- camera guard: never leave the camera inside or behind geometry ----------
(() => { const la = THREE.Object3D.prototype.lookAt; THREE.PerspectiveCamera.prototype.lookAt = function (x, y, z) { this.userData.look = x.isVector3 ? x.clone() : new THREE.Vector3(x, y, z); return la.call(this, x, y, z); }; })();
const _rc = new THREE.Raycaster(), _bs = new THREE.Sphere(), _v = new THREE.Vector3();
function shownChain(o) { for (; o; o = o.parent) if (!o.visible) return false; return true; }
/** pull the camera in along the look line to just before the first solid surface between the subject and the lens */
function camSafe(scene, cam) { const L = cam.userData.look; if (!L || scene.noSafe) return;
  scene.updateMatrixWorld(true); const D = cam.position.clone().sub(L), dist = D.length(); if (dist < .2) return; D.normalize();
  _rc.set(L, D); _rc.near = .32; _rc.far = dist + .15;
  const hs = [], far = dist + .15; scene.traverse(o => { if (!o.isMesh || o.isSprite || !o.geometry) return;
    const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingSphere) return;
    _bs.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); _v.copy(_bs.center).sub(L); const tp = clamp(_v.dot(D), 0, far);
    if (_v.addScaledVector(D, -tp).length() > _bs.radius) return;                       // the sphere misses the subject-to-lens segment: no hit possible
    if (!shownChain(o)) return; try { o.raycast(_rc, hs); } catch (e) {} }); hs.sort((p, q) => p.distance - q.distance);
  const hit = hs.find(h => { const o = h.object; if (!o.isMesh || o.isSprite) return false; const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!m || (m.transparent && m.opacity < .6) || m.userData?.camPass) return false; return shownChain(o); });
  if (window.DBG) window.DBGHIT = hit ? (hit.object.name || hit.object.parent?.name || hit.object.geometry.type) + '@' + hit.distance.toFixed(2) + '/' + dist.toFixed(2) : 'none/' + dist.toFixed(2);
  const castOf = o => { for (; o; o = o.parent) if (o.parts && o.name) return o; return null; };
  if (!hit || hit.distance < .5) return; if (castOf(hit.object) && dist - hit.distance > .3) return;
  const nd = hit.distance - .1; if (nd >= dist) return;
  const rz = cam.rotation.z; cam.position.copy(L).addScaledVector(D, nd); }

// debug names for the cast
for (const nm of ['haziq', 'firdaus', 'aina', 'rina', 'tansri', 'guard', 'staffer', 'director']) { const f = globalThis[nm] || eval(nm); const w = (...a) => { const p = f(...a); p.name = nm + (a.length && typeof a[0] === 'number' ? a[0] : ''); return p; }; eval(nm + ' = w'); }
function dbgShot(i, scene, cam) { window.DBGARMS = 1; const f = v => v.toArray().map(x => +x.toFixed(2)).join(','); const out = ['#' + i, 'cam ' + f(cam.position), 'look ' + (cam.userData.look ? f(cam.userData.look) : '-'), 'hit ' + (window.DBGHIT || '-')];
  scene.traverse(o => { if (o.parts && o.parts.head && o.visible) out.push(o.name + ' h=' + f(o.parts.head.getWorldPosition(new THREE.Vector3())) + (window.DBGARMS ? ' aL=' + f(o.parts.armL.getWorldPosition(new THREE.Vector3())) + ' aR=' + f(o.parts.armR.getWorldPosition(new THREE.Vector3())) : '')); }); console.log(out.join(' | ')); }
