// =============================== shots: Doa Nabi Musa, Jumaat pertama 2027 ===============================
// The prophet is never shown. His part is told by footprints, the empty shade of the acacia, the well of Madyan, the flock and a lit house.
const C = (o = {}) => Object.assign({ fstop: 1.6, bokehBoost: 2.5, bloom: .35, streak: .2 }, o);
const [TX, TZ] = FL.table;

// 0. HOOK "Gaji Disember dah habis." New Year's night: fireworks over the city, Amir at the table, the empty wallet, the payslip
S(st => ({ caption: 'Gaji Disember dah habis…', cine: C({ fstop: 2.2 }), setup() {
  const scene = flatNY('night'), cam = K.camera(44), p = amir(); scene.add(p); p.mode('sit'); at(p, TX, TZ + .68, PI, -.1);
  const bnc = new T.PointLight(0xffd0a0, 1.6, 1.8, 1.5); bnc.position.set(TX - .1, 1.0, TZ + .1); scene.add(bnc);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; P.reset(p); p.mode('sit'); p.position.y = p.baseY = -.1; life(p, T0, { look: .01 }); blink(p, T0, 3.2);
    p.parts.head.rotation.x = .42 + Math.sin(T0 * .6) * .015; p.parts.torso && (p.parts.torso.rotation.x = .1); P.brows(p, -.55);
    reach(p, 'armL', V3(TX + .24, .8, TZ + .28)); reach(p, 'armR', V3(TX - .17, .8, TZ + .24));
    setT(hookT('GAJI DISEMBER DAH HABIS?', 'SPECIAL JUMAAT', 8), Math.min(1, t / .15));
    K.dolly(cam, k, [TX - .42, 1.6, TZ - 1.55], [TX - .34, 1.56, TZ - 1.32], [TX, 1.1, TZ + .55]); cam.userData.focusPt = V3(TX, 1.15, TZ + .66); camAlive(cam, T0, .6); } };
} }));
// 1. "Bil tahun baru dah menunggu." over his shoulder: the bills fanned on the table, fireworks soft beyond the window
S(st => ({ caption: 'Bil tahun baru dah menunggu.', cine: C({ fstop: 2.8, maxBlur: 22, bokehBoost: 3.5 }), setup() {
  const scene = flatNY('night'), cam = K.camera(40), b = scene.bills;
  return { scene, camera: cam, update(t, k) { const T0 = st + t;
    b.papers.forEach((m, i) => { const u = smooth((T0 - 1.9 - i * .32) / .45); m.position.y = .001 + i * .0012 + (1 - u) * .05; m.material.opacity = 1; m.visible = u > 0.01; m.rotation.z = (i - 2) * .22 + .1 + (1 - u) * .5; });
    K.dolly(cam, k, [TX + .32, 1.32, TZ + .78], [TX + .22, 1.2, TZ + .62], [TX - .03, .76, TZ - .12]); camAlive(cam, T0, .4); } };
} }));
// 2. "Azam banyak, tapi poket kosong." the AZAM 2027 note on the fridge, then a pan down to the open, empty wallet
S(st => ({ caption: 'Azam banyak…', cine: C({ fstop: 2.6, maxBlur: 20 }), setup() {
  const scene = flatNY('night'), cam = K.camera(38);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Azam banyak…'], [5.82, 'Azam banyak…<br>tapi poket kosong.']]);
    const u = smooth((T0 - 5.55) / 1.1), look = V3(2.32, 1.42, .95).lerp(V3(TX - .08, .77, TZ + .18), u);
    cam.position.set(lerp(1.35, 1.05, k), lerp(1.45, 1.38, k), lerp(.45, .62, k)); cam.lookAt(look); camAlive(cam, T0, .4); } };
} }));
// 3. "Dan hari ni, Jumaat pertama 2027." morning: the December page flips up; JANUARI 2027, Friday the 1st circled
S(st => ({ caption: 'Dan hari ni…', cine: C({ fstop: 2.4 }), setup() {
  const scene = flatNY('asar'), cam = K.camera(34), hinge = calFlip(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dan hari ni…'], [9.42, 'Jumaat pertama 2027.']]);
    hinge.rotation.x = -2.7 * ease(clamp((T0 - 8.75) / .7));
    setT(chip('JUMAAT PERTAMA 2027', smooth((T0 - 9.6) / .4), 15, '#f2c66a'), 1);
    K.dolly(cam, k, [1.55, 1.62, -1.5], [1.78, 1.62, -1.78], [2.2, 1.6, -2.99]); camAlive(cam, T0, .3); } };
} }));
// 4. "Ada satu saat, doa tak ditolak." the masjid in the Asar light
S(st => ({ caption: 'Ada satu saat…', cine: C({ fstop: 1.2 }), setup() {
  const scene = masjid('asar'), cam = K.camera(50);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Ada satu saat…'], [13.3, 'Ada satu saat…<br>doa tak ditolak.']]);
    setT(chip('SATU SAAT, DOA TAK DITOLAK', smooth((T0 - 13.4) / .4), 15, '#f2c66a'), 1);
    K.dolly(cam, k, [2, 1.4, 12], [1.4, 3.0, 6.5], [0, 9, -26]); } };
} }));
// 5. "Jadi, doa apa yang patut kau baca?" Amir on the sejadah, wondering
S(st => ({ caption: 'Jadi… doa apa yang patut kau baca?', cine: C({ fstop: 2.0 }), setup() {
  const scene = flatNY('asar'), cam = K.camera(52), p = amirOnMat(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; silaA(p, T0, 0); p.parts.head.rotation.x = -.08 + .04 * Math.sin(T0 * .5); p.parts.head.rotation.y = .1 * Math.sin(T0 * .35); blink(p, T0, 3.4); P.brows(p, .25);
    K.dolly(cam, k, [-1.45, 1.3, -2.85], [-1.3, 1.25, -2.75], [0, .78, -1.1]); camAlive(cam, T0, .5); } };
} }));
// 6. "Doa Nabi Musa. Surah Al-Qasas ayat 24." the mushaf open on the rehal at Al-Qasas 24
S(st => ({ caption: 'Doa Nabi Musa…', cine: C({ fstop: 2.6 }), setup() {
  const scene = flatNY('asar'), cam = K.camera(34), ms = mushaf(); ms.position.set(0, .012, -1.75); ms.scale.setScalar(1.25); scene.add(ms);
  const key = new T.PointLight(0xffe0b0, 2.2, 2.5, 1.5); key.position.set(-.3, 1.0, -2.3); scene.add(key);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Doa Nabi Musa…'], [19.18, 'Doa Nabi Musa…<br>Surah Al-Qasas, ayat 24.']]); setT(chip('SURAH AL-QASAS · AYAT 24', smooth((T0 - 19.3) / .4), 16, '#f2c66a'), 1);
    K.dolly(cam, k, [.16, 1.2, -.75], [.12, 1.1, -.92], [.07, .36, -1.8]); } };
} }));
// 7. "Masa tu, dia lari dari Mesir." night: one line of footprints in the sand, leading away from the far pyramids
S(st => ({ caption: 'Masa tu… dia lari dari Mesir.', cine: C({ fstop: 2.0, maxBlur: 20 }), setup() {
  const scene = egyptNight(), cam = K.camera(46);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; K.dolly(cam, k, [.9, .45, 7.5], [.6, .6, 5.2], [-.4, .2, -14]); cam.userData.focusPt = V3(0, 0, 1.5 - 2.3 * k); camAlive(cam, T0, .4); } };
} }));
// 8. "Dalam ketakutan, seorang diri. Tak ada apa-apa." noon heat: the footprints end in the empty shade of a lone acacia
S(st => ({ caption: 'Dalam ketakutan…', cine: C({ fstop: 1.6 }), setup() {
  const scene = madyan('noon'), cam = K.camera(42), [X, Z] = MD.tree;
  footprints(scene, [[X + 9, Z + 9], [X + 5, Z + 5.5], [X + 2.2, Z + 2.6], [X + .5, Z + .9]], .42, .7);
  scene.sheep.forEach(s => s.visible = false);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dalam ketakutan…'], [26.14, 'Dalam ketakutan… seorang diri.'], [27.48, 'Tak ada apa-apa.']]);
    K.dolly(cam, k, [X + 10, 1.3, Z + 11], [X + 8, 1.2, Z + 9], [X - .2, 1.6, Z]); camAlive(cam, T0, .5); } };
} }));
// 9. "Tapi doa ni langsung tak sebut perkataan minta." the well of Madyan: the flock drinking at the troughs, low among them
S(st => ({ caption: 'Tapi doa ni…', cine: C({ fstop: 2.4, maxBlur: 22, bokehBoost: 2 }), setup() {
  const scene = madyan('noon'), cam = K.camera(40), [X, Z] = MD.well;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Tapi doa ni…'], [30.3, 'Tapi doa ni… langsung tak sebut<br>perkataan "minta".']]);
    setT(chip('TAK SEBUT "MINTA"', smooth((T0 - 32.6) / .35), 16, '#f2c66a'), 1);
    K.dolly(cam, k, [X + 5.4, .8, Z + 5.2], [X + 4.4, .85, Z + 4.4], [X + .3, .7, Z + .2]); cam.userData.focusPt = V3(X + 1.6, .6, Z + .8); camAlive(cam, T0, .4); } };
} }));
// 10. "Ini doanya. Dengar betul-betul dan ikut baca dalam hati." night over Madyan: the acacia under the crescent and the stars
S(st => ({ caption: 'Ini doanya.', cine: C({ fstop: 1.2, bloom: .5 }), setup() {
  const scene = madyan('night'), cam = K.camera(46), [X, Z] = MD.tree;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Ini doanya.'], [35.16, 'Dengar betul-betul…<br>dan ikut baca dalam hati.']]);
    setT(`<div style="position:absolute;top:20%;left:0;right:0;opacity:${smooth((T0 - 33.9) / .5)}"><div style="font-size:1.05em;letter-spacing:.12em;color:#ffd77a;text-shadow:0 0 calc(var(--u)*24px) rgba(255,200,90,.6)">INI DOANYA</div><div style="font-size:.4em;letter-spacing:.24em;color:#f6f0e2;margin-top:.7em;opacity:${smooth((T0 - 35.3) / .5)}">DENGAR · IKUT BACA DALAM HATI</div></div>`, 1);
    K.dolly(cam, k, [X + 11, 1.2, Z + 15], [X + 9.5, 1.6, Z + 12.5], [X - 2, 3.4, Z - 20]); } };
} }));
// 11. THE DOA: the ayah lights up line by line over the night sky; music near silence
S(st => ({ caption: '', cine: C({ fstop: 1.0, bloom: .5 }), setup() {
  const scene = madyan('night'), cam = K.camera(46), [X, Z] = MD.tree;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; setT(ayahCard(T0, { top: 17 }), smooth(t / .4)); K.dolly(cam, k, [X + 9, 1.5, Z + 13], [X + 7.4, 2.0, Z + 11.6], [X - 4, 4.8, Z - 22]); } };
} }));
// 12. "Maksudnya… Ya Tuhanku," Amir raises his hands in the Asar light
S(st => ({ caption: 'Maksudnya…', cine: C({ fstop: 1.8 }), setup() {
  const scene = flatNY('asar'), cam = K.camera(54), p = amirOnMat(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Maksudnya…'], [48.34, '"Ya Tuhanku,']]); doaA(p, T0, smooth((T0 - 47.7) / 1.1), .1);
    K.dolly(cam, k, [1.6, 1.3, -2.85], [1.45, 1.25, -2.75], [0, .8, -1.1]); camAlive(cam, T0, .5); } };
} }));
// 13. "sesungguhnya aku sangat berhajat" close: eyes closed, head bowed
S(st => ({ caption: 'sesungguhnya aku sangat berhajat…', cine: C({ fstop: 2.6 }), setup() {
  const scene = flatNY('asar'), cam = K.camera(40), p = amirOnMat(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; doaA(p, T0, 1, .2 + .05 * smooth((T0 - 50.2) / .8)); K.dolly(cam, k, [.75, 1.12, -2.65], [.65, 1.1, -2.5], [0, .92, -1.15]); } };
} }));
// 14. "kepada apa saja kebaikan yang Engkau turunkan kepadaku." from behind: his raised hands against the window light
S(st => ({ caption: 'kepada apa saja kebaikan<br>yang Engkau turunkan kepadaku."', cine: C({ fstop: 1.6, bloom: .5, streak: .35 }), setup() {
  const scene = flatNY('asar'), cam = K.camera(44), p = amirOnMat(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; doaA(p, T0, 1, .12); scene.sun.intensity = 3.0 + 1.2 * smooth((T0 - 52.5) / 2.5);
    K.dolly(cam, k, [.3, 1.25, 1.6], [.2, 1.2, .95], [0, 1.1, -3.2]); cam.userData.focusPt = V3(0, 1.0, -1.15); } };
} }));
// 15. "Perasan tak? Dia tak sebut duit langsung." the ayah again: خَيْرٍ (kebaikan) glows; not "money"
S(st => ({ caption: 'Perasan tak?', cine: C({ fstop: 1.0, bloom: .5 }), setup() {
  const scene = madyan('night'), cam = K.camera(46), [X, Z] = MD.tree;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Perasan tak?'], [56.82, 'Dia tak sebut duit langsung…']]);
    const a = smooth((T0 - 57.0) / .4);
    setT(ayahCard(T0, { all: true, split: true, glowWord: 'خَيْرٍ', dimRest: 1 - .6 * a, noTl: true, top: 14, head: false }) + chip('خَيْرٍ = KEBAIKAN, BUKAN "DUIT"', a, 47, '#f2c66a'), smooth(t / .3));
    K.dolly(cam, k, [X + 8.4, 1.3, Z + 13.6], [X + 8.0, 1.55, Z + 12.6], [X - 4, 4.4, Z - 22]); } };
} }));
// 16. "Dia cuma mengaku, aku perlukan Engkau." close: his open hands, head bowed low; faqir glows on the card
S(st => ({ caption: 'Dia cuma mengaku…', cine: C({ fstop: 2.4 }), setup() {
  const scene = flatNY('asar'), cam = K.camera(42), p = amirOnMat(scene);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Dia cuma mengaku…'], [60.8, 'Dia cuma mengaku…<br>aku perlukan Engkau.']]); doaA(p, T0, 1, .2 + .12 * smooth((T0 - 60.6) / 1.2));
    setT(chip('فَقِيرٌ = AKU PERLUKAN ENGKAU', smooth((T0 - 61.1) / .4), 15, '#f2c66a'), 1);
    K.dolly(cam, k, [-1.15, 1.18, -2.75], [-1.0, 1.15, -2.6], [0, .9, -1.15]); camAlive(cam, T0, .4); } };
} }));
// 17. "Lepas doa tu, Allah terus bagi dia perlindungan." dusk in Madyan: a house at the oasis edge, its doorway lit
S(st => ({ caption: 'Lepas doa tu…', cine: C({ fstop: 1.6, bloom: .5, streak: .3 }), setup() {
  const scene = madyan('dusk'), cam = K.camera(44), [HX, HZ] = MD.house;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Lepas doa tu…'], [64.64, 'Allah terus bagi dia… perlindungan,']]);
    setT(chip('① PERLINDUNGAN', smooth((T0 - 65.8) / .35), 15, '#f2c66a'), 1);
    K.dolly(cam, k, [HX + 4.5, 1.3, HZ + 9.5], [HX + 3.2, 1.45, HZ + 7.4], [HX - .3, 1.2, HZ + .8]); camAlive(cam, T0, .4); } };
} }));
// 18. "Kerja dan isteri." the flock in the pen (work), then the mat by the door with two cups and two pairs of sandals (a family)
S(st => ({ caption: 'kerja… dan isteri.', cine: C({ fstop: 2.6, maxBlur: 20, bloom: .5 }), setup() {
  const scene = madyan('dusk'), cam = K.camera(42), h = scene.house; h.updateMatrixWorld(true);
  const pen = h.localToWorld(V3(-4.3, .5, .6)), door = h.localToWorld(V3(-.6, .2, 2.2));
  return { scene, camera: cam, update(t, k) { const T0 = st + t, u = smooth((T0 - 67.5) / 1.0), L = pen.clone().lerp(door, u);
    setT(chip('① PERLINDUNGAN', 1, 15, '#f2c66a') + chip('② KERJA', smooth((T0 - 66.9) / .3), 21.2, '#f2c66a') + chip('③ ISTERI', smooth((T0 - 68.0) / .3), 27.4, '#f2c66a'), 1);
    cam.position.copy(L).add(V3(1.6 + .3 * k, 1.0, 3.4 - .3 * k)); cam.lookAt(L); camAlive(cam, T0, .3); } };
} }));
// 19. "Bila saat mustajab? Ramai ulama kata, hujung waktu Asar sebelum Maghrib." the masjid at sunset
S(st => ({ caption: 'Bila saat mustajab?', cine: C({ fstop: 1.2, streak: .3 }), setup() {
  const scene = masjid('sunset'), cam = K.camera(50);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Bila saat mustajab?'], [70.92, 'Ramai ulama kata…'], [71.88, 'Ramai ulama kata…<br>hujung waktu Asar, sebelum Maghrib.']]);
    setT(chip('HUJUNG WAKTU ASAR', smooth((T0 - 72.0) / .4), 15, '#f2c66a') + chip('SEBELUM MAGHRIB', smooth((T0 - 73.3) / .4), 21.2, '#f2c66a'), 1);
    K.dolly(cam, k, [-2, 1.5, 11], [-1.2, 3, 6], [0, 8, -26]); } };
} }));
// 20. "Petang ni istighfar, kemudian baca doa ni." sunset in the flat: the tasbih, then the mushaf
S(st => ({ caption: 'Petang ni… istighfar,', cine: C({ fstop: 2.0 }), setup() {
  const scene = flatNY('sunset'), cam = K.camera(52), p = amirOnMat(scene), tb = scene.tasbih, ms = mushaf(); ms.position.set(0, .012, -2.0); ms.scale.setScalar(1.25); scene.add(ms);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Petang ni… istighfar,'], [77.62, 'kemudian baca doa ni.']]); const rd = smooth((T0 - 77.4) / .8);
    silaA(p, T0, 0); p.parts.head.rotation.x = .3 + .25 * rd; p.parts.eyes.forEach(e => e.scale.y = rd > .5 ? .5 : .25);
    if (rd < .5) { holdObj(p, 'armR', LW(p, .14, .98, .3), tb); tb.rotation.set(-1.2, p.rotation.y, 0); } else { tb.position.set(.42, .02, -1.25); tb.rotation.set(0, .6, 0); }
    K.dolly(cam, k, [1.6, 1.25, -2.85], [1.45, 1.2, -2.75], [0, .68, -1.3]); camAlive(cam, T0, .5); } };
} }));
// 21. "Tulis Amin dan kongsi dengan kawan yang tengah susah." the masjid at sunset, rising; AMIN
S(st => ({ caption: 'Tulis "Amin"…', cine: C({ fstop: 1.0, streak: .3 }), setup() {
  const scene = masjid('sunset'), cam = K.camera(50);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; capAt(T0, [[0, 'Tulis "Amin"…'], [80.54, 'Tulis "Amin"… dan kongsi dengan kawan<br>yang tengah susah.'], [83.6, '']]);
    setT(`<div style="position:absolute;top:16%;left:0;right:0;opacity:${smooth((T0 - 80.0) / .6)}"><div style="font-size:1.5em;letter-spacing:.14em;color:#ffd77a;text-shadow:0 0 calc(var(--u)*30px) rgba(255,190,90,.7)">AMIN</div><div style="font-size:.42em;letter-spacing:.3em;color:#f6f0e2;margin-top:.5em">YA RABBAL 'ALAMIN</div></div>`, 1);
    K.dolly(cam, k, [2.5, 1.4, 12], [1.2, 7, 4], [0, 10, -26]); } };
} }));
