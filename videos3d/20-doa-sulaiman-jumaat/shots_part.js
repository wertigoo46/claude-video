// =============================== shots ===============================
const MANP2 = FL.man;
/** Amir on the sejadah, facing the window (qiblat) */
function amirOnMat(scene) { const p = amir(); scene.add(p); at(p, MANP2[0], MANP2[2], PI); p.restA = -1.15; return p; }
const L1 = 31.0, L2 = 34.45, L3 = 36.85;
/** the doa card: the ayah in Amiri Quran, gold; each line lights up as it is recited; transliteration under it */
function ayahCard(T0, o = {}) { const lit = [L1, L2, L3].map(a => o.all ? 1 : smooth((T0 - a + .15) / .5)), cur = [L1, L2, L3].filter(a => T0 >= a - .15).length - 1;
  const lines = AYAH.map((a, i) => { const k = lit[i], on = o.all ? 1 : (i === cur ? 1 : .55 + .45 * (1 - k));
    let txt = a; if (o.split && i === 0) txt = `<span style="color:#fff3c4;text-shadow:0 0 calc(var(--u)*30px) rgba(255,214,120,.95)">رَبِّ اغْفِرْ لِي</span> <span style="opacity:${o.dimRest ?? 1}">وَهَبْ لِي مُلْكًا</span>`;
    else if (o.split) txt = `<span style="opacity:${o.dimRest ?? 1}">${a}</span>`;
    return `<div style="opacity:${(.18 + .82 * k) * (o.split ? 1 : on)};transform:scale(${1 + .03 * (i === cur && !o.all ? 1 : 0)});font-size:${i === 2 ? 1.12 : 1.0}em;margin:.1em 0">${txt}</div>`; }).join('');
  const tl = o.noTl ? '' : `<div style="margin-top:.9em;font-family:'Bitstream Charter',Charter,Georgia,serif;font-style:italic;font-size:.4em;letter-spacing:.02em;color:#f6f0e2;direction:ltr;text-transform:none;line-height:1.5">${TRANSLIT.map((s, i) => `<div style="opacity:${o.all ? .9 : .25 + .75 * (i === cur ? 1 : .2) * lit[i]}">${s}</div>`).join('')}</div>`;
  const head = o.head === false ? '' : `<div style="font-family:Inter,Arial;font-weight:800;font-size:.34em;letter-spacing:.32em;color:#f2c66a;direction:ltr;margin-bottom:1.1em">SURAH SAD · AYAT 35</div>`;
  return `<div style="position:absolute;top:${o.top ?? 17}%;left:5%;right:5%;text-transform:none;letter-spacing:0;font-family:'Amiri Quran',Amiri,serif;font-weight:400;direction:rtl;color:#f6dc96;line-height:1.85;
    text-shadow:0 0 calc(var(--u)*22px) rgba(255,200,90,.5),0 4px 18px rgba(0,0,0,.85);opacity:${o.op ?? 1}">${head}<div style="font-size:1.02em">${lines}</div>${tl}</div>`; }
/** two numbered chips under each other */
const chips2 = (a, b, ka, kb, y = 20) => chip(a, ka, y, '#f2c66a') + chip(b, kb, y + 6.2, '#f2c66a');
/** a mushaf open on the rehal: the right page holds Surah Sad 35, the left page an illumination */
function pageTex(right) { return canvasTex(512, 720, (g, w, h) => { g.fillStyle = '#f6eed8'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(right ? 0 : w, 0, right ? 60 : w - 60, 0); gr.addColorStop(0, 'rgba(120,90,50,.35)'); gr.addColorStop(1, 'rgba(120,90,50,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#b8862a'; g.lineWidth = 8; g.strokeRect(34, 34, w - 68, h - 68); g.lineWidth = 2; g.strokeRect(48, 48, w - 96, h - 96);
  if (right) { g.fillStyle = '#1f5a3a'; g.fillRect(70, 80, w - 140, 74); g.strokeStyle = '#d8b04a'; g.lineWidth = 4; g.strokeRect(74, 84, w - 148, 66); g.fillStyle = '#f2d890'; g.font = "44px 'Amiri Quran', Amiri"; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText('سُورَةُ ص', w / 2, 134);
    g.fillStyle = '#1a1a1a'; g.font = "33px 'Amiri Quran', Amiri"; AYAH.forEach((a, i) => g.fillText(a, w / 2, 270 + i * 96));
    g.fillStyle = 'rgba(216,176,74,.25)'; g.fillRect(64, 205, w - 128, 290); g.strokeStyle = '#b8862a'; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, 560, 26, 0, 2 * PI); g.stroke(); g.fillStyle = '#6a4a1a'; g.font = '30px Amiri'; g.fillText('٣٥', w / 2, 570); }
  else { g.save(); g.translate(w / 2, h / 2); for (let r = 0; r < 12; r++) { g.rotate(PI / 6); g.strokeStyle = '#b8862a'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -90, 34, 90, 0, 0, 2 * PI); g.stroke(); g.fillStyle = r % 2 ? 'rgba(31,90,58,.55)' : 'rgba(216,176,74,.45)'; g.beginPath(); g.ellipse(0, -150, 14, 30, 0, 0, 2 * PI); g.fill(); }
    g.fillStyle = '#d8b04a'; g.beginPath(); g.arc(0, 0, 40, 0, 2 * PI); g.fill(); g.restore(); } }); }
function mushaf() { const g = new T.Group(), w = 0x6a3e20, wm = softMat(w, { roughness: .5 });
  for (const s of [-1, 1]) { const a = new T.Mesh(new T.BoxGeometry(.42, .022, .3), wm); a.position.set(0, .12, s * .075); a.rotation.x = s * .72; a.castShadow = a.receiveShadow = true; g.add(a); }
  const bk = new T.Group(); bk.position.set(0, .29, 0); bk.rotation.x = .62; g.add(bk); bk.add(sbox(.46, .012, .32, 0x1f5a3a, 0, -.004, 0, { roughness: .6 }));
  for (const s of [-1, 1]) { const pg = new T.Group(); pg.position.set(s * .002, .004, 0); bk.add(pg); const geo = new T.CylinderGeometry(.6, .6, .3, 48, 1, true, s > 0 ? -PI / 2 : PI / 2 - .37, .37);
    const m = new T.Mesh(new T.PlaneGeometry(.21, .3, 12, 1), new T.MeshStandardMaterial({ map: pageTex(s > 0), roughness: .85, side: T.DoubleSide }));
    const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + .105, u = x / .21; p.setZ(i, Math.sin(u * PI) * .012 + u * .006); } m.geometry.computeVertexNormals();
    m.rotation.x = -PI / 2; m.position.set(s * .108, .006, 0); if (s > 0) m.rotation.z = 0; if (s < 0) { m.geometry.scale(-1, 1, 1); } m.receiveShadow = true; pg.add(m); bk.add(sbox(.006, .02, .3, 0xf0e6cc, s * .21, .002, 0)); }
  return g; }

// 0. HOOK — "Gaji habis sebelum hujung bulan," — night; Amir at the table, an empty wallet, the payslip: BAKI RM12.40
S(st => ({ caption: 'Gaji habis sebelum hujung bulan,', setup() {
  const scene = flat('night'), cam = K.camera(44), p = amir(); scene.add(p); const [TX, TZ] = FL.table; p.mode('sit'); at(p, TX, TZ + .68, PI, -.1); const bnc = new T.PointLight(0xffd0a0, 1.6, 1.8, 1.5); bnc.position.set(TX - .1, 1.0, TZ + .1); scene.add(bnc);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(p); p.mode('sit'); p.position.y = p.baseY = -.1; life(p, T0, { look: .01 }); blink(p, T0, 3.2);
    p.parts.head.rotation.x = .42 + Math.sin(T0 * .6) * .015; p.parts.torso && (p.parts.torso.rotation.x = .1); P.brows(p, -.55);
    reach(p, 'armL', V3(TX + .24, .8, TZ + .28)); reach(p, 'armR', V3(TX - .17, .8, TZ + .24));
    setT(hookT('GAJI HABIS SEBELUM HUJUNG BULAN?', 'SPECIAL JUMAAT', 8), Math.min(1, t / .2) * (1 - smooth((t - 2.05) / .25)));
    K.dolly(cam, k, [TX - .42, 1.62, TZ - 1.6], [TX - .36, 1.58, TZ - 1.4], [TX, 1.12, TZ + .6]); camAlive(cam, T0, .6); } };
} }));
// 1. "kerja siang malam," — under the clock: his helmet and the delivery box; day turns to night, the hands spin
S(st => ({ caption: 'kerja siang malam,', setup() {
  const scene = flat('asar'), cam = K.camera(50), hemi = scene.children.find(o => o.isHemisphereLight), lamp = new T.PointLight(0xffc890, 0, 4, 1.6); lamp.position.set(-1.6, 1.9, -1.8); scene.add(lamp);
  const shafts = scene.children.filter(o => o.userData && o.userData.op);
  return { scene, camera: cam, update(t, k) { const T0 = st + t, u = smooth(t / 1.5); scene.sun.intensity = 3 * (1 - u) + .15; hemi.intensity = .75 - .45 * u; hemi.color.setRGB(1 - .55 * u, .94 - .45 * u, .86 - .2 * u); lamp.intensity = 2.6 * smooth((t - 1.0) / .3);
    shafts.forEach(s => s.material.opacity = s.userData.op * (1 - u)); const hrs = 7 + 15 * u; scene.clock.set(Math.floor(hrs), (hrs % 1) * 60);
    K.dolly(cam, k, [-.6, 1.15, -.1], [-.75, 1.15, -.35], [-2.3, 1.1, -2.5]); } };
} }));
// 2. "tapi rezeki tetap tersekat" — night: Amir before his own front door; light leaks round it, it stays shut
S(st => ({ caption: 'tapi rezeki tetap tersekat…', setup() {
  const scene = flat('night'), cam = K.camera(44), p = amir(); scene.add(p); at(p, -2.05, FL.door[1] + .05, -PI / 2);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.doorOpen(0, .9 + .1 * Math.sin(T0 * 2)); P.reset(p); life(p, T0, { look: .01 }); restArms(p, T0); p.parts.head.rotation.x = .28;
    K.dolly(cam, k, [.4, 1.6, 2.4], [.15, 1.55, 2.1], [-3.0, 1.1, .5]); camAlive(cam, T0, .5); } };
} }));
// 3. "dan hari ini Jumaat… ada satu saat doa tak ditolak." — the masjid in the Asar light; slow rise toward the dome
S(st => ({ caption: 'Dan hari ini… hari Jumaat.', setup() {
  const scene = masjid('asar'), cam = K.camera(50);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dan hari ini… hari Jumaat.'], [8.0, 'Ada satu saat…<br>doa tak ditolak.']]);
    setT(chip('HARI INI JUMAAT', smooth((T0 - 7.0) / .4), 15, '#f2c66a') + chip('SATU SAAT, DOA TAK DITOLAK', smooth((T0 - 8.6) / .4), 21.2, '#f2c66a'), 1);
    K.dolly(cam, k, [2, 1.4, 12], [1.4, 3.2, 6], [0, 9, -26]); } };
} }));
// 4. "Jadi doa apa yang patut kau baca?" — Amir on the sejadah in the Asar light, hands on his knees, wondering
S(st => ({ caption: 'Jadi doa apa yang patut kau baca?', setup() {
  const scene = flat('asar'), cam = K.camera(56), p = amirOnMat(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; silaA(p, T0, 0); p.parts.head.rotation.x = -.08 + .04 * Math.sin(T0 * .5); p.parts.head.rotation.y = .1 * Math.sin(T0 * .35); blink(p, T0, 3.4); P.brows(p, .25);
    K.dolly(cam, k, [-1.45, 1.3, -2.85], [-1.3, 1.25, -2.75], [0, .75, -1.1]); camAlive(cam, T0, .5); } };
} }));
// 5. "Doa Nabi Sulaiman. Surah Sad, ayat 35." — the mushaf open on the rehal; the ayah in a gold frame
S(st => ({ caption: 'Doa Nabi Sulaiman.', setup() {
  const scene = flat('asar'), cam = K.camera(34), ms = mushaf(); ms.position.set(0, .012, -1.75); ms.scale.setScalar(1.25); scene.add(ms);
  const key = new T.PointLight(0xffe0b0, 2.2, 2.5, 1.5); key.position.set(-.3, 1.0, -2.3); scene.add(key);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Doa Nabi Sulaiman.'], [15.6, 'Doa Nabi Sulaiman.<br>Surah Sad, ayat 35.']]); setT(chip('SURAH SAD · AYAT 35', smooth((T0 - 15.8) / .4), 16, '#f2c66a'), 1);
    K.dolly(cam, k, [.16, 1.2, -.75], [.12, 1.1, -.9], [.07, .36, -1.8]); } };
} }));
// 6. "Doa yang Allah jawab dengan kerajaan paling hebat dalam sejarah." — the empty throne hall, down the long runner
S(st => ({ caption: 'Doa yang Allah jawab dengan kerajaan<br>paling hebat dalam sejarah.', setup() {
  const scene = throneHall(), cam = K.camera(50);
  return { scene, camera: cam, update(t, k) { scene.answer(0); K.dolly(cam, k, [0, 1.7, 3.5], [0, 2.3, -3.5], [0, 3.6, -22]); } };
} }));
// 7. "Tapi ayat pertamanya bukan minta harta." — low past the treasure chests: gold everywhere, and he didn't ask for it first
S(st => ({ caption: 'Tapi ayat pertamanya…<br>bukan minta harta.', setup() {
  const scene = throneHall(), cam = K.camera(42);
  return { scene, camera: cam, update(t, k) { scene.answer(0); K.dolly(cam, k, [-.6, .55, -1.2], [.4, .75, -2.6], [-1.6, .45, -3.6].map((v, i) => lerp(v, [0, 3.2, -22][i], smooth((t - .6) / 2.4)))); camAlive(cam, st + t, .4); } };
} }));
// 8. "Ini doanya. Dengar betul-betul… dan ikut baca dalam hati." — night desert, the far palace, the crescent
S(st => ({ caption: 'Ini doanya.', setup() {
  const scene = desertNight(), cam = K.camera(46);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Ini doanya.'], [27.1, 'Dengar betul-betul…<br>dan ikut baca dalam hati.']]);
    setT(`<div style="position:absolute;top:22%;left:0;right:0;opacity:${smooth((T0 - 26.0) / .5)}"><div style="font-size:1.05em;letter-spacing:.12em;color:#ffd77a;text-shadow:0 0 calc(var(--u)*24px) rgba(255,200,90,.6)">INI DOANYA</div><div style="font-size:.4em;letter-spacing:.24em;color:#f6f0e2;margin-top:.7em;opacity:${smooth((T0 - 27.3) / .5)}">DENGAR · IKUT BACA DALAM HATI</div></div>`, 1);
    K.dolly(cam, k, [0, 1.3, 7], [0, 1.45, 5.6], [0, 4.0, -40]); } };
} }));
// 9. THE DOA — the ayah lights up line by line over the night desert; music near silence
S(st => ({ caption: '', setup() {
  const scene = desertNight(), cam = K.camera(46);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setT(ayahCard(T0, { top: 16 }), smooth(t / .4)); K.dolly(cam, k, [.4, 1.5, 5.4], [.9, 1.7, 3.6], [-1, 4.5, -40]); } };
} }));
// 10. "Maksudnya… Wahai Tuhanku," — Amir raises his hands in the Asar light
S(st => ({ caption: 'Maksudnya…', setup() {
  const scene = flat('asar'), cam = K.camera(54), p = amirOnMat(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Maksudnya…'], [39.9, '"Wahai Tuhanku,']]); doaA(p, T0, smooth((T0 - 39.4) / 1.1), .1);
    K.dolly(cam, k, [1.6, 1.3, -2.85], [1.45, 1.25, -2.75], [0, .8, -1.1]); camAlive(cam, T0, .5); } };
} }));
// 11. "ampunkanlah kesilapanku," — close: eyes closed, head bowed
S(st => ({ caption: 'ampunkanlah kesilapanku,', setup() {
  const scene = flat('asar'), cam = K.camera(40), p = amirOnMat(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; doaA(p, T0, 1, .2 + .05 * smooth((T0 - 42.4) / .8)); K.dolly(cam, k, [.75, 1.12, -2.65], [.65, 1.1, -2.5], [0, .92, -1.15]); } };
} }));
// 12. "dan kurniakanlah aku kerajaan yang tak akan ada pada sesiapa pun selepasku." — behind him, the window and the golden city
S(st => ({ caption: 'dan kurniakanlah aku kerajaan…', setup() {
  const scene = flat('asar'), cam = K.camera(44), p = amirOnMat(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'dan kurniakanlah aku kerajaan…'], [46.6, 'yang tak akan ada pada sesiapa pun<br>selepasku.']]); doaA(p, T0, 1, .12);
    K.dolly(cam, k, [.3, 1.25, 1.6], [.2, 1.2, 1.0], [0, 1.1, -3.2]); } };
} }));
// 13. "Sesungguhnya Engkaulah Yang Maha Pemberi." — the raised hands in the light; dust turning gold
S(st => ({ caption: 'Sesungguhnya…', setup() {
  const scene = flat('asar'), cam = K.camera(46), p = amirOnMat(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Sesungguhnya…'], [50.5, 'Engkaulah Yang Maha Pemberi."']]); doaA(p, T0, 1, .14);
    K.dolly(cam, k, [2.1, 1.1, -.65], [1.95, 1.08, -.8], [-.2, .8, -1.45]); camAlive(cam, T0, .4); } };
} }));
// 14. "Dan Allah makbulkan," — a column of light falls on the empty throne
S(st => ({ caption: 'Dan Allah makbulkan.', setup() {
  const scene = throneHall(), cam = K.camera(44);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.answer(smooth((T0 - 52.8) / .8)); K.dolly(cam, k, [-2.5, 2.2, -11], [-1.8, 2.6, -13], [0, 3.8, -22.5]); } };
} }));
// 15. "angin pun tunduk pada perintah baginda." — a golden day: the wind races over the dunes, palms bend, banners stream
S(st => ({ caption: 'Angin pun tunduk<br>pada perintah baginda.', setup() {
  const scene = desertWind(), cam = K.camera(48);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; scene.gust = .5 + .5 * smooth((T0 - 54.6) / .9); K.dolly(cam, k, [-3, 1.6, 6], [-1, 2.4, 3.5], [4, 6, -60]); camAlive(cam, T0, 1.2 * scene.gust); } };
} }));
// 16. "Perasan tak? Baginda minta ampun dulu… baru minta kerajaan." — the ayah again: the first words glow; two chips
S(st => ({ caption: 'Perasan tak?', setup() {
  const scene = desertNight(), cam = K.camera(46);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Perasan tak?'], [58.4, 'Baginda minta ampun dulu…'], [59.95, 'Baginda minta ampun dulu…<br>baru minta kerajaan.']]);
    const a = smooth((T0 - 58.6) / .4), b = smooth((T0 - 60.1) / .4);
    setT(ayahCard(T0, { all: true, split: true, dimRest: .35 + .65 * b, noTl: true, top: 14, head: false }) + chip('① AMPUN DULU', a, 47, '#f2c66a') + chip('② BARU MINTA KERAJAAN', b, 53.2, '#f2c66a'), smooth(t / .3));
    K.dolly(cam, k, [-.6, 1.4, 5.6], [-.3, 1.55, 4.6], [-2, 4.5, -40]); } };
} }));
// 17. "Sebab dosa boleh tutup pintu rezeki." — night: the door swings shut on the light
S(st => ({ caption: 'Sebab dosa boleh tutup<br>pintu rezeki.', setup() {
  const scene = flat('night'), cam = K.camera(40);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; const c = 1 - smooth((T0 - 62.0) / .55); scene.doorOpen(.22 * c, .35 + .65 * c);
    K.dolly(cam, k, [-1.1, 1.3, 1.9], [-1.25, 1.25, 1.65], [-3.0, 1.1, .55]); } };
} }));
// 18. "Dan istighfar… membukanya semula." — the door opens; warm light floods over Amir
S(st => ({ caption: 'Dan istighfar…', setup() {
  const scene = flat('night'), cam = K.camera(44), p = amir(); scene.add(p); at(p, -1.85, FL.door[1] + .05, -PI / 2);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dan istighfar…'], [65.6, 'Dan istighfar…<br>membukanya semula.']]); const o = smooth((T0 - 65.3) / 1.4); scene.doorOpen(o, 1);
    P.reset(p); life(p, T0, { look: .01 }); restArms(p, T0); p.parts.head.rotation.x = .22 - .3 * o;
    K.dolly(cam, k, [.6, 1.55, 2.5], [.3, 1.5, 2.2], [-3.0, 1.15, .5]); } };
} }));
// 19. "Kita bukan minta kerajaan macam baginda." — wide: his small flat, his one sejadah
S(st => ({ caption: 'Kita bukan minta kerajaan<br>macam baginda.', setup() {
  const scene = flat('asar'), cam = K.camera(52), p = amirOnMat(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; silaA(p, T0, 0); p.parts.head.rotation.x = .2; blink(p, T0, 3.6);
    K.dolly(cam, k, [2.2, 1.9, 2.4], [2.0, 1.75, 2.0], [-.3, .7, -1.5]); } };
} }));
// 20. "Tapi kita belajar adabnya." — close: the tasbih in his fingers, head bowed
S(st => ({ caption: 'Tapi kita belajar adabnya.', setup() {
  const scene = flat('asar'), cam = K.camera(46), p = amirOnMat(scene), tb = scene.tasbih;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; silaA(p, T0, 0); p.parts.head.rotation.x = .38; p.parts.eyes.forEach(e => e.scale.y = .25);
    holdObj(p, 'armR', LW(p, .14, .98 + .006 * Math.sin(T0 * 3), .3), tb); tb.rotation.set(-1.2, p.rotation.y, 0);
    K.dolly(cam, k, [1.15, 1.15, -2.75], [1.0, 1.12, -2.6], [.05, .72, -1.15]); } };
} }));
// 21. "Ampun dulu… kemudian minta besar." — he lifts his eyes and his hands; two chips
S(st => ({ caption: 'Ampun dulu…', setup() {
  const scene = flat('asar'), cam = K.camera(52), p = amirOnMat(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Ampun dulu…'], [73.1, 'Ampun dulu…<br>kemudian minta besar.']]); const r = smooth((T0 - 72.9) / 1.0);
    doaA(p, T0, .35 + .65 * r, .18 - .3 * r, r < .5); P.brows(p, .3 * r);
    setT(chips2('① AMPUN DULU', '② KEMUDIAN MINTA BESAR', smooth((T0 - 71.9) / .4), smooth((T0 - 73.3) / .4), 15), 1);
    K.dolly(cam, k, [-1.4, 1.2, -2.85], [-1.25, 1.22, -2.75], [0, .82, -1.1]); camAlive(cam, T0, .5); } };
} }));
// 22. "Bila saat mustajab tu? Ramai ulama kata… di hujung waktu Asar, sebelum Maghrib." — the masjid at sunset
S(st => ({ caption: 'Bila saat mustajab tu?', setup() {
  const scene = masjid('sunset'), cam = K.camera(50);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Bila saat mustajab tu?'], [76.7, 'Ramai ulama kata…'], [78.2, 'Ramai ulama kata…<br>di hujung waktu Asar, sebelum Maghrib.']]);
    setT(chip('HUJUNG WAKTU ASAR', smooth((T0 - 78.3) / .4), 15, '#f2c66a') + chip('SEBELUM MAGHRIB', smooth((T0 - 79.4) / .4), 21.2, '#f2c66a'), 1);
    K.dolly(cam, k, [-2, 1.5, 11], [-1.2, 3, 6], [0, 8, -26]); } };
} }));
// 23. "Petang ni, istighfar dulu… kemudian baca doa ni." — sunset in the flat: the tasbih, then the mushaf
S(st => ({ caption: 'Petang ni, istighfar dulu…', setup() {
  const scene = flat('sunset'), cam = K.camera(52), p = amirOnMat(scene), tb = scene.tasbih, ms = mushaf(); ms.position.set(0, .012, -2.0); ms.scale.setScalar(1.25); scene.add(ms);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Petang ni, istighfar dulu…'], [82.8, 'kemudian baca doa ni.']]); const rd = smooth((T0 - 82.6) / .8);
    silaA(p, T0, 0); p.parts.head.rotation.x = .3 + .25 * rd; p.parts.eyes.forEach(e => e.scale.y = rd > .5 ? .5 : .25);
    if (rd < .5) { holdObj(p, 'armR', LW(p, .14, .98, .3), tb); tb.rotation.set(-1.2, p.rotation.y, 0); } else { tb.position.set(.42, .02, -1.25); tb.rotation.set(0, .6, 0); }
    K.dolly(cam, k, [1.6, 1.25, -2.85], [1.45, 1.2, -2.75], [0, .68, -1.3]); camAlive(cam, T0, .5); } };
} }));
// 24. "Dan jangan malu minta besar." — from behind: hands raised before the sunset city
S(st => ({ caption: 'Dan jangan malu minta besar.', setup() {
  const scene = flat('sunset'), cam = K.camera(50), p = amirOnMat(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; doaA(p, T0, smooth((T0 - 84.7) / .7), -.05); K.dolly(cam, k, [.2, .85, 1.5], [.15, 1.0, .9], [0, 1.5, -3.2]); } };
} }));
// 25. "Tulis "Amin" di komen… dan kongsi dengan kawan yang sedang berusaha cari rezeki." — the masjid at sunset, rising; AMIN
S(st => ({ caption: 'Tulis "Amin" di komen…', setup() {
  const scene = masjid('sunset'), cam = K.camera(50);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Tulis "Amin" di komen…'], [88.5, 'dan kongsi dengan kawan yang<br>sedang berusaha cari rezeki.'], [91.6, '']]);
    setT(`<div style="position:absolute;top:16%;left:0;right:0;opacity:${smooth((T0 - 87.0) / .6)}"><div style="font-size:1.5em;letter-spacing:.14em;color:#ffd77a;text-shadow:0 0 calc(var(--u)*30px) rgba(255,190,90,.7)">AMIN</div><div style="font-size:.42em;letter-spacing:.3em;color:#f6f0e2;margin-top:.5em">YA RABBAL 'ALAMIN</div></div>`, 1);
    K.dolly(cam, k, [2.5, 1.4, 12], [1.2, 7, 4], [0, 10, -26]); } };
} }));
