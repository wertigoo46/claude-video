/* What If: Malaysia turun salji seminggu — 9:16, HD Dizzo, 17 shots cut on the voice pauses */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE, { ramp, lerp, pop, smooth, clamp } = K;
K.config({ hd: true, leftLabel: 'SUHU', rightLabel: 'STATUS', prefix: '', capIn: .12, capOut: .2 });
let T0 = 0; const at = d => { const s = T0; T0 += d; return s; };
const lines = (st, list) => t => { let c = list[0][1]; list.forEach(([a, x]) => { if (st + t >= a) c = x; }); return c; };

// ---------- helpers ----------
const carSnow = (color, x, z, rot = 0) => { const c = K.car(color); c.add(K.box(1.55, .14, 1.95, K.SNOW, 0, 1.49, -.2), K.box(1.75, .1, 1.1, K.SNOW, 0, .95, 1.3)); c.position.set(x, 0, z); c.rotation.y = rot; return c; };
function town({ mood, melt = false } = {}) {
  const sc = K.snowy({ mood }); sc.fog.near = 30; sc.fog.far = 170;
  sc.add(K.road({ z: -9, along: 'x', length: 120 }));
  sc.houses = [[-8, -16, 0x3f6f8f], [0, -18, 0xb5523b], [8, -16, 0x4f7a4a], [-15, -14, 0xa0603a], [15, -15, 0x3f6f8f]].map(([x, z, roof]) => { const h = K.snowHouse(x, z, { roof }); sc.add(h); return h; });
  sc.trees = [[-4, -6, 1.1, 2], [5, -6.5, 1.3, 4], [-10, -8, 1.4, 6], [11, -9, 1.2, 8], [-6, -24, 1.5, 3], [6, -25, 1.4, 5]].map(a => { const t = K.snowTree(...a); sc.add(t); return t; });
  sc.add(carSnow(0x2f6fb8, -3, -9.6, PI / 2), carSnow(0xc23b3b, 6, -8.4, -PI / 2));
  const tw = K.twinTowers(.8); tw.position.set(4, 0, -90); sc.add(tw);
  const kt = K.klTower(.8); kt.position.set(-22, 0, -95); sc.add(kt);
  return sc;
}
const addSnow = (sc, o) => { const s = K.snowfall(o); sc.add(s); return s; };
function sit(g, y = -.3) { const p = g.parts; p.legL.rotation.x = p.legR.rotation.x = -1.5; p.kneeL.rotation.x = p.kneeR.rotation.x = 1.5; g.position.y = y; }
function hug(g, a = 1) { const p = g.parts; p.armL.rotation.x = p.armR.rotation.x = -1.0 * a; p.armL.rotation.z = lerp(-.12, .75, a); p.armR.rotation.z = lerp(.12, -.75, a); p.elbowL.rotation.x = p.elbowR.rotation.x = -1.1 * a; }
function shiver(g, t, a = 1) { g.parts.torso.rotation.z += Math.sin(t * 55) * .025 * a; g.parts.head.rotation.z += Math.sin(t * 47 + 1) * .03 * a; D.brows(g, .7 * a); }
function armsUp(g, a = 1, t = 0, wiggle = 0) { const p = g.parts; p.armL.rotation.z = lerp(-.12, -2.6, a) + Math.sin(t * 9) * wiggle; p.armR.rotation.z = lerp(.12, 2.6, a) - Math.sin(t * 9 + 1) * wiggle; p.elbowL.rotation.z = -.3 * a; p.elbowR.rotation.z = .3 * a; }
function pointAtViewer(g, a = 1) { const p = g.parts; p.armR.rotation.x = lerp(0, -1.45, a); p.armR.rotation.z = lerp(.12, -.15, a); }
function snowballs(sc, list) {   // list: [from, to, t0, dur]
  const balls = list.map(() => { const b = K.ball(.09, K.SNOW); sc.add(b); return b; });
  return t => list.forEach(([a, b, t0, d], i) => { const u = (t - t0) / d, m = balls[i]; m.visible = u > 0 && u < 1; if (!m.visible) return; m.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * PI) * 1.2, lerp(a[2], b[2], u)); });
}

// 1. Bangun pagi, salji di luar tingkap
{ const st = at(1.55); K.shot({ dur: 1.55, hud: false, caption: 'Bayangkan esok pagi<br>kau bangun…', setup() {
  const scene = K.indoor({ wall: 0xd9cdb8, floor: 0x8a5a36 }), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const bed = K.bed(0xff7a1a); bed.rotation.y = PI / 2; bed.position.set(2.3, 0, -.6); scene.add(bed);
  const snow = addSnow(scene, { count: 160, w: 2.1, h: 1.45, d: .06, center: [2.6, 1.57, -3.78], size: .06, speed: .5 });
  const lamp = K.cyl(.18, .25, .5, 0xf2e6c8, .55, .95, -1.2, 24); scene.add(K.box(.6, .7, .5, 0x6b4a2f, .55, .35, -1.2), lamp);
  [[2.6, 2.3, 2.3, .09], [2.6, 3.05, 2.3, .09], [2.6, 1.55, 2.3, .09], [1.45, 2.3, .09, 1.6], [3.75, 2.3, .09, 1.6], [2.6, 2.3, .07, 1.5]].forEach(([x, y, w, h]) => scene.add(K.box(w, h, .12, 0xf3ead8, x, y, -3.8)));
  const clock = K.sign('07:00', .9, .35, { bg: '#16161c', color: '#ff7a1a' }); clock.position.set(.55, .5, -.94); scene.add(clock);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [3.0, 1.6, 4.0], [2.7, 1.55, 3.4], [2.4, 1.45, -1.5]); snow.update(t);
    D.reset(g); g.position.set(2.3, 0, .15); sit(g, -.28); armsUp(g, smooth(clamp(t / .8)) * (1 - ramp(t, 1.05, .4)) * .85); D.idle(g, t, 0); g.parts.head.rotation.y = ramp(t, .9, .4) * .6; D.talk(g, st + t);
  } }; } }); }

// 2. Seluruh Malaysia putih — pemandangan bandar bersalji
{ const st = at(4.05); K.shot({ dur: 4.05, hud: false, caption: 'dan seluruh Malaysia putih<br>dengan salji.', setup() {
  const scene = town(), cam = K.camera(46);
  const snow = addSnow(scene, { count: 2600, w: 36, h: 24, d: 36, center: [0, 0, 8], size: .2, speed: 1.4 });
  for (let i = 0; i < 10; i++) scene.add(K.snowHouse(-30 + i * 7, -34 - (i % 3) * 6, { roof: [0x3f6f8f, 0xb5523b, 0x4f7a4a][i % 3] }));
  for (let i = 0; i < 14; i++) scene.add(K.snowTree(-34 + i * 5.2, -44 - (i % 2) * 5, 1.6, i));
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [0, 4, 26], [0, 15, 14], [0, 14, -60]); snow.update(t); } };
} }); }

// 3. Hari pertama: semua keluar rumah, buat snowman
{ const st = at(4.1); K.shot({ dur: 4.1, value: '2°C', status: 'HARI 1', sub: 'SERONOK', caption: lines(5.6, [[0, 'Hari pertama, semua orang<br>keluar rumah,'], [8.05, 'buat snowman<br>depan rumah,']]), setup() {
  const scene = town(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const sm = K.snowman(); sm.position.set(.75, 0, -.4); sm.rotation.y = -.4; scene.add(sm);
  const crowd = K.crowd(6, { seed: 7, spread: 1.4 }); crowd.position.set(-2.4, 0, -7); scene.add(crowd);
  const snow = addSnow(scene, { count: 1600, w: 14, h: 8, d: 14, center: [0, 0, 1], size: .08 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.6, 1.7, 7.0], [.3, 1.6, 5.9], [0, 1.25, 0]); snow.update(t);
    sm.scale.setScalar(pop(t, .5, .5)); D.reset(g); g.position.set(-.45, 0, .5); g.rotation.y = .3; D.idle(g, t, .1); D.wave(g, t, ramp(t, 1.4, .4) * (1 - ramp(t, 3.4, .4))); D.brows(g, -.3); D.talk(g, st + t);
    crowd.children.forEach((pn, i) => { K.walk(pn, t * 6 + i, .35); });
  } }; } }); }

// 4. Main baling salji di Dataran Merdeka. Seronok.
{ const st = at(3.25); K.shot({ dur: 3.25, value: '1°C', status: 'HARI 1', sub: 'DATARAN MERDEKA', caption: lines(9.7, [[0, 'main baling salji<br>di Dataran Merdeka.'], [11.95, 'Seronok…']]), setup() {
  const scene = K.snowy(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const hall = K.clockHall(); hall.position.set(-2, 0, -18); scene.add(hall);
  const fl = K.flag(9); fl.position.set(3, 0, -11); scene.add(fl);
  const crowd = K.crowd(5, { seed: 3, spread: 1.3 }); crowd.position.set(.8, 0, -7.5); crowd.rotation.y = .2; scene.add(crowd);
  const kt = K.klTower(.7); kt.position.set(25, 0, -70); scene.add(kt);
  const snow = addSnow(scene, { count: 1600, w: 14, h: 9, d: 14, center: [0, 0, 0], size: .08 });
  const balls = snowballs(scene, [[[.3, 2.1, .2], [1.6, 1.5, -7.5], .55, .75], [[2.2, 1.5, -7], [.3, 1.9, .4], 1.3, .8], [[.3, 2.1, .2], [2.6, 1.4, -7.8], 2.1, .75], [[1.2, 1.5, -7], [-.6, 1.2, 1], 2.4, .75]]);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-1.0, 1.5, 5.2], [-.8, 1.45, 4.4], [.5, 1.9, -5]); snow.update(t); fl.update(t); balls(t);
    D.reset(g); g.rotation.y = .5; D.idle(g, t, 0);
    const sw = (x => x < .5 ? 0 : smooth((x - .5) / .25))(((t + .25) % 1.55) / 1.55 * 1.2);   // wind-up then throw, twice
    g.parts.armR.rotation.x = lerp(-2.7, -.6, sw); g.parts.elbowR.rotation.x = -1.1 * (1 - sw); g.parts.torso.rotation.y = lerp(-.3, .25, sw);
    D.brows(g, -.4); D.talk(g, st + t);
    crowd.children.forEach((pn, i) => { pn.parts.armR.rotation.x = -1.2 - Math.sin(t * 5 + i) * 1.2; K.idle(pn, t + i); });
  } }; } }); }

// 5. Tapi tunggu sampai hari ketujuh (close-up, suram)
{ const st = at(2.2); K.shot({ dur: 2.2, value: '-1°C', status: 'HARI 7?', statusColor: '#ff7a1a', sub: 'TUNGGU…', caption: 'Tapi tunggu sampai<br>hari ketujuh.', setup() {
  const scene = town(), cam = K.camera(30), g = K.dizzoHD(); scene.add(g);
  scene.background = K.skyGradient('#3d4a60', '#8d9cb0'); scene.fog.color.setHex(0x8d9cb0);
  const snow = addSnow(scene, { count: 1200, w: 6, h: 5, d: 6, center: [0, 0, 1], size: .06, speed: 1.3 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.55, 2.05, 2.5], [.3, 2.0, 1.6], [0, 1.95, 0]); snow.update(t);
    D.reset(g); g.rotation.y = lerp(-.5, .1, smooth(k)); D.idle(g, t, 0); D.brows(g, .9); D.talk(g, st + t);
  } }; } }); }

// 6. Suhu jatuh bawah kosong darjah. Rumah kita tak ada pemanas.
{ const st = at(4.1); K.shot({ dur: 4.1, value: t => Math.round(lerp(2, -8, ramp(t, .2, 1.8))) + '°C', status: 'BEKU', statusColor: '#8fd0ff', sub: 'HARI 2', caption: lines(15.15, [[0, 'Suhu jatuh bawah<br>kosong darjah.'], [17.6, 'Rumah kita<br>tak ada pemanas.']]), setup() {
  const scene = town(), cam = K.camera(40), g = K.dizzoHD(); scene.add(g);
  const th = K.thermometer(2.8); th.position.set(-.55, 0, -.5); th.rotation.y = .2; scene.add(th);
  const h = K.snowHouse(1, -6, { roof: 0xb5523b }); scene.add(h);
  const snow = addSnow(scene, { count: 1800, w: 12, h: 8, d: 12, center: [0, 0, 1], size: .08, speed: 1.2 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.2, 1.65, 6.0], [.1, 1.55, 5.0], [0, 1.4, 0]); snow.update(t); th.set(lerp(2, -8, ramp(t, .2, 1.8)));
    D.reset(g); g.position.set(.45, 0, .5); g.rotation.y = -.2; D.idle(g, t, 0); hug(g, ramp(t, .3, .5)); shiver(g, t, ramp(t, .5, .5)); D.talk(g, st + t);
  } }; } }); }

// 7. Cuma kipas.
{ const st = at(1.45); K.shot({ dur: 1.45, value: '-8°C', status: 'KIPAS JE', statusColor: '#8fd0ff', caption: 'Cuma kipas.', setup() {
  const scene = K.indoor({ wall: 0xcfd8de, floor: 0x7a5a3e }), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const sofa = K.sofa(0x4d5f7a); sofa.position.set(-.2, 0, -.4); scene.add(sofa);
  const fan = K.standFan(); fan.position.set(.85, 0, .55); fan.rotation.y = -.5; scene.add(fan);
  const snow = addSnow(scene, { count: 160, w: 2.1, h: 1.45, d: .06, center: [2.6, 1.57, -3.78], size: .06, speed: .9 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.1, 1.5, 4.3], [.2, 1.45, 3.7], [.15, 1.0, -.3]); fan.update(t); snow.update(t);
    D.reset(g); g.position.set(-.3, 0, -.15); sit(g, -.3); hug(g, 1); shiver(g, t, 1.3); g.parts.head.rotation.y = .35; D.talk(g, st + t);
  } }; } }); }

// 8. Baju sejuk habis dijual dalam sejam.
{ const st = at(2.75); K.shot({ dur: 2.75, value: '-8°C', status: 'HABIS', statusColor: '#ff5a4a', sub: 'BAJU SEJUK', caption: 'Baju sejuk habis dijual<br>dalam sejam.', setup() {
  const scene = town(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const sh = K.shop('BAJU SEJUK'); sh.position.set(0, 0, -2.6); scene.add(sh);
  const sold = K.sign('HABIS!', 2.4, .8, { bg: '#e8333a', color: '#ffffff' }); sold.position.set(-.7, 2.3, -2.45); sold.rotation.z = -.12; scene.add(sold);
  const crowd = K.crowd(4, { seed: 12, spread: 1.2 }); crowd.position.set(-1.6, 0, -.9); scene.add(crowd);
  const snow = addSnow(scene, { count: 1600, w: 12, h: 8, d: 12, center: [0, 0, 1], size: .08 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.6, 2.0, 8.6], [.4, 1.95, 7.6], [0, 1.9, -2]); snow.update(t);
    sold.scale.setScalar(pop(t, .7, .35));
    D.reset(g); g.position.set(.95, 0, 1.6); g.rotation.y = lerp(-2.7, -.3, ramp(t, 1.1, .5)); D.idle(g, t, 0); D.brows(g, .8 * ramp(t, 1.1, .3)); hug(g, .6); D.talk(g, st + t);
    crowd.children.forEach((pn, i) => { pn.rotation.y = -1.4; K.walk(pn, t * 6 + i, .4); if (pn.x0 === undefined) pn.x0 = pn.position.x; pn.position.x = pn.x0 - t * .4; });
  } }; } }); }

// 9. Hari ketiga, pokok durian, padi dan sawit mula mati.
{ const st = at(5.15); K.shot({ dur: 5.15, value: '-8°C', status: 'HARI 3', sub: 'TANAMAN BEKU', caption: lines(23.45, [[0, 'Hari ketiga,<br>pokok durian,'], [25.35, 'padi dan sawit<br>mula mati.']]), setup() {
  const scene = K.snowy(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const pd = K.paddy({ w: 16, d: 9 }); pd.position.set(1, 0, -8); scene.add(pd);
  const du = K.durianTree(-1.7, -2.4, .8); scene.add(du);
  const palms = [[1.9, -3.6, .9, 1], [3.5, -10, 1.2, 2], [-4, -12, 1.3, 3], [6, -14, 1.2, 4]].map(a => { const p = K.oilPalm(...a); scene.add(p); return p; });
  const snow = addSnow(scene, { count: 1800, w: 16, h: 9, d: 16, center: [0, 0, 0], size: .09 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.4, 2.4, 7.6], [.2, 2.2, 6.4], [0, 1.7, -3]); snow.update(t);
    const f = ramp(t, 1.0, 3.6); du.freeze(f); pd.freeze(ramp(t, 2.0, 2.5)); palms.forEach(p => p.freeze(ramp(t, 2.6, 2.2)));
    D.reset(g); g.position.set(.1, 0, 1.8); g.rotation.y = lerp(PI - .4, -.1, ramp(t, 2.8, .6)); D.idle(g, t, 0); hug(g, .5); D.brows(g, .6 + .3 * f); D.talk(g, st + t);
  } }; } }); }

// 10. Pokok tropika tak tahan sejuk beku. Harga sayur naik mendadak.
{ const st = at(4.5); K.shot({ dur: 4.5, leftLabel: 'HARGA SAYUR', value: t => 'RM' + Math.round(lerp(5, 20, ramp(t, 2.3, 1.4))), status: 'NAIK', statusColor: '#ff5a4a', sub: 'HARI 3', caption: lines(28.6, [[0, 'Pokok tropika tak tahan<br>sejuk beku.'], [30.9, 'Harga sayur<br>naik mendadak.']]), setup() {
  const scene = town(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const vs = K.vegStall(); vs.position.set(.4, 0, -1.4); scene.add(vs);
  const ar = K.upArrow(); ar.position.set(1.15, .2, -1.1); scene.add(ar);
  const tag = K.sign('RM20/kg', 1.5, .5, { bg: '#e8333a', color: '#ffffff' }); tag.position.set(.4, 1.75, -.75); scene.add(tag);
  const snow = addSnow(scene, { count: 1500, w: 12, h: 8, d: 12, center: [0, 0, 1], size: .08 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-.2, 1.85, 6.2], [-.1, 1.8, 5.4], [0, 1.45, -.8]); snow.update(t);
    ar.scale.setScalar(pop(t, 2.4, .4)); ar.position.y = .2 + ramp(t, 2.4, 1.2) * .6; tag.scale.setScalar(pop(t, 2.6, .35));
    D.reset(g); g.position.set(-.75, 0, .7); g.rotation.y = lerp(PI - .5, .3, ramp(t, 2.2, .5)); D.idle(g, t, 0); D.brows(g, ramp(t, 2.3, .3) * .9);
    if (t > 2.4) { g.parts.armL.rotation.z = -.6; g.parts.armR.rotation.z = .6; g.parts.elbowL.rotation.z = -.8; g.parts.elbowR.rotation.z = .8; }
    D.talk(g, st + t);
  } }; } }); }

// 11. Tapi ada satu berita baik… Nyamuk Aedes pun mati.
{ const st = at(3.55); K.shot({ dur: 3.55, value: '-8°C', status: 'BERITA BAIK', statusColor: '#7fe08a', caption: lines(33.1, [[0, 'Tapi ada satu<br>berita baik…'], [35.3, 'Nyamuk Aedes<br>pun mati.']]), setup() {
  const scene = town(), cam = K.camera(36), g = K.dizzoHD(); scene.add(g);
  const ms = [[-.5, 1.75, .5], [.5, 2.05, .4], [-.3, 2.4, .3], [.45, 1.5, .6], [.15, 2.55, .2], [-.6, 2.15, .1]].map((p, i) => { const m = K.mosquito(.85); m.base = p; m.ph = i * 1.3; scene.add(m); return m; });
  const snow = addSnow(scene, { count: 900, w: 6, h: 5, d: 6, center: [0, 0, 1], size: .05 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.5, 1.95, 3.6], [.35, 1.9, 3.1], [0, 1.85, 0]); snow.update(t);
    const fz = ramp(t, 2.35, .35);
    ms.forEach(m => {
      const [x, y, z] = m.base, fall = ramp(t, 2.6, .7);
      m.position.set(x + Math.sin(t * 2.3 + m.ph) * .25 * (1 - fz), lerp(y + Math.sin(t * 3.1 + m.ph) * .15, .1, fall * fall), z + Math.cos(t * 1.9 + m.ph) * .2 * (1 - fz));
      m.rotation.set(fall * 2.4, t * (1 - fz) + m.ph, fall * 1.5); if (fz < 1) m.flap(t); m.freeze(fz);
    });
    D.reset(g); D.idle(g, t, .1); g.rotation.y = .1;
    g.parts.armR.rotation.z = ramp(t, .3, .3) * (1 - ramp(t, 1.8, .3)) * 2.4; g.parts.elbowR.rotation.z = .4 * ramp(t, .3, .3);   // finger up: good news
    D.brows(g, -.5 * ramp(t, 2.6, .3)); D.talk(g, st + t);
  } }; } }); }

// 12. Kes denggi hampir sifar.
{ const st = at(2.05); K.shot({ dur: 2.05, leftLabel: 'KES DENGGI', value: t => Math.round(lerp(100, 2, ramp(t, .1, 1.3))) + '%', status: 'HAMPIR SIFAR', statusColor: '#7fe08a', caption: 'Kes denggi hampir sifar.', setup() {
  const scene = town(), cam = K.camera(40), g = K.dizzoHD(); scene.add(g);
  for (let i = 0; i < 7; i++) { const m = K.mosquito(1.4); m.position.set(-1.2 + i * .4, .08, .6 + (i % 2) * .4); m.rotation.set(2.3, i, 1.2); m.freeze(1); scene.add(m); }
  const snow = addSnow(scene, { count: 1200, w: 10, h: 7, d: 10, center: [0, 0, 1], size: .07 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [0, 1.0, 4.6], [0, 1.1, 4.1], [0, 1.4, 0]); snow.update(t);
    D.reset(g); D.idle(g, t, 0); armsUp(g, ramp(t, .2, .35), t, .12); D.brows(g, -.6); D.talk(g, st + t);
  } }; } }); }

// 13. Hari ketujuh, matahari keluar balik.
{ const st = at(2.25); K.shot({ dur: 2.25, value: t => Math.round(lerp(-8, 24, ramp(t, .4, 1.6))) + '°C', status: 'HARI 7', statusColor: '#ffb347', sub: 'MATAHARI', caption: 'Hari ketujuh,<br>matahari keluar balik.', setup() {
  const scene = town({ mood: 'sun' }), cam = K.camera(44), g = K.dizzoHD(); scene.add(g);
  const s = K.sun(4); scene.add(s);
  const warm = new THREE.DirectionalLight(0xffc27a, 0); warm.position.set(0, 6, -30); scene.add(warm);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.7, 1.5, 5.6], [.6, 1.55, 4.9], [-.6, 3.6, -30]);
    s.position.set(-4, lerp(-2, 12, smooth(k)), -60); warm.intensity = 2.2 * smooth(k);
    D.reset(g); g.position.set(0, 0, 0); g.rotation.y = PI + .35; D.idle(g, t, 0);
    g.parts.armR.rotation.x = -2.2 * ramp(t, .4, .4); g.parts.elbowR.rotation.x = -1.2 * ramp(t, .4, .4);   // shading the eyes
    D.talk(g, st + t);
  } }; } }); }

// 14. Dan semua salji tu cair serentak…
{ const st = at(2.4); K.shot({ dur: 2.4, value: '26°C', status: 'CAIR', statusColor: '#ffb347', sub: 'HARI 7', caption: 'Dan semua salji tu<br>cair serentak…', setup() {
  const scene = town({ mood: 'sun' }), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const sm = K.snowman(); sm.position.set(.75, 0, -.5); scene.add(sm);
  const near = [K.snowHouse(-2.5, -7, { roof: 0x3f6f8f }), K.snowHouse(5, -8, { roof: 0x4f7a4a })]; near.forEach(h => scene.add(h));
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-.2, 1.9, 6.6], [-.1, 1.8, 5.8], [.1, 1.4, -1.5]);
    const m = ramp(t, .2, 2.0); scene.thaw(m); [...scene.houses, ...near].forEach(h => h.melt(m));
    sm.scale.set(1 + m * .15, Math.max(.05, 1 - m * .85), 1 + m * .15); sm.rotation.z = m * .15;
    D.reset(g); g.position.set(-.4, 0, .5); g.rotation.y = lerp(.9, .2, ramp(t, .8, .6)); D.idle(g, t, 0); D.brows(g, .7 * ramp(t, .8, .4)); D.talk(g, st + t);
  } }; } }); }

// 15. Sungai melimpah ke seluruh negara.
{ const st = at(2.5); K.shot({ dur: 2.5, value: '26°C', status: 'BANJIR', statusColor: '#ff5a4a', sub: 'HARI 7', caption: 'sungai melimpah<br>ke seluruh negara.', setup() {
  const scene = town({ mood: 'sun' }), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  scene.thaw(1); scene.houses.forEach(h => h.melt(1));
  scene.background = K.skyGradient('#7d8fa3', '#c9d2da');
  const car = K.car(0x2f6fb8); scene.add(car);
  const floats = [K.car(0xc23b3b), K.car(0xe0b23a)]; floats.forEach(c => scene.add(c));
  const w = K.water(90); scene.add(w);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [3.4, 2.6, 7.6], [2.8, 2.4, 6.6], [0, 1.4, 0]);
    const lvl = lerp(.05, 1.0, smooth(clamp(t / 2.2))); w.set(lvl, t);
    car.position.set(0, Math.max(0, lvl - .75) * .6 + Math.sin(t * 2) * .02, 0); car.rotation.y = .3;
    floats.forEach((c, i) => { c.position.set(-4 + i * 7.5 + t * .4, lvl - .55 + Math.sin(t * 2 + i) * .06, -5 - i * 2); c.rotation.set(Math.sin(t + i) * .06, .6 + i + t * .1, Math.cos(t * 1.3 + i) * .06); });
    D.reset(g); g.position.set(0, 1.47 + car.position.y, -.2); g.rotation.y = .3; D.idle(g, t, 0); armsUp(g, ramp(t, .2, .3) * .8, t, .25); D.brows(g, 1); D.talk(g, st + t);
  } }; } }); }

// 16. Jadi, korang nak buat apa hari pertama salji?
{ const st = at(2.45); K.shot({ dur: 2.45, value: '2°C', status: 'KORANG?', statusColor: '#ff7a1a', sub: 'KOMEN BAWAH', caption: 'Jadi, korang nak buat apa<br>hari pertama salji?', setup() {
  const scene = town(), cam = K.camera(38), g = K.dizzoHD(); scene.add(g);
  const sm = K.snowman(); sm.position.set(1.1, 0, -.4); sm.rotation.y = -.3; scene.add(sm);
  const snow = addSnow(scene, { count: 1400, w: 10, h: 7, d: 10, center: [0, 0, 1], size: .07 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.8, 4.6], [.2, 1.85, 3.7], [0, 1.65, 0]); snow.update(t);
    D.reset(g); g.position.set(-.3, 0, .2); D.idle(g, t, .05); pointAtViewer(g, ramp(t, .3, .35)); g.parts.head.rotation.z = .12; D.brows(g, -.5); D.talk(g, st + t);
  } }; } }); }

// 17. Komen bawah, dan follow Dizzo untuk What If seterusnya! — cinematic blue-hour ending
{ const st = at(3.7); K.shot({ dur: 3.7, hud: false, caption: 'Komen bawah, dan follow Dizzo<br>untuk What If seterusnya!', setup() {
  const scene = K.blueHour(town()), cam = K.camera(36), g = K.dizzoHD(); scene.add(g);
  scene.houses.forEach(h => K.litWindows(h));
  const near = K.litWindows(K.snowHouse(-4.5, -12, { roof: 0x3f6f8f })); scene.add(near);
  const sm = K.snowman(); sm.position.set(1.15, 0, -.6); sm.rotation.y = -.4; scene.add(sm);
  [[-1.8, -2.4], [2.4, -5.5], [-2.8, -9.5], [4.6, -11.5]].forEach(([x, z], i) => { const l = K.lampPost(); l.position.set(x, 0, z); l.rotation.y = i % 2 ? PI : 0; scene.add(l); });
  const fill = new THREE.PointLight(0xffc488, 5, 7, 1.5); fill.position.set(1.0, 2.4, 2.6); scene.add(fill);
  const far = addSnow(scene, { count: 1800, w: 16, h: 9, d: 14, center: [0, 0, -3], size: .06, speed: .7 });
  const close = addSnow(scene, { count: 220, w: 4, h: 4, d: 2.2, center: [0, .4, 3.6], size: .05, speed: .5, seed: 9, opacity: .75 });
  return { scene, camera: cam, update(t, k) {
    const a = lerp(-.28, .16, smooth(k)), r = lerp(6.6, 5.7, smooth(k));
    cam.position.set(Math.sin(a) * r, lerp(1.35, 1.55, k), .3 + Math.cos(a) * r); cam.lookAt(0, 2.1, -2);
    far.update(t); close.update(t);
    D.reset(g); g.position.set(-.25, 0, .35); g.rotation.y = .1; D.idle(g, t, .05);
    D.wave(g, t, ramp(t, .25, .4) * (1 - ramp(t, 2.9, .5)));
    D.brows(g, -.35); D.talk(g, st + t);
  } }; } }); }
