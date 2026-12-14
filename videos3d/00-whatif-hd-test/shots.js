/* Smooth (HD) Dizzo Guy test for What If videos, 9:16 */
const K = KAZ, D = K.D, PI = Math.PI;
K.config({ hd: true, leftLabel: 'WHAT IF', rightLabel: 'STATUS', prefix: '', capIn: .15, capOut: .25 });
let T0 = 0; const at = d => { const s = T0; T0 += d; return s; };
const town = (mood) => {
  const sc = K.outdoor({ mood });
  sc.add(K.road({ z: -10, along: 'x' }));
  [[-7, -16, 0x3f6f8f], [1, -18, 0xb5523b], [9, -16, 0x4f7a4a]].forEach(([x, z, roof]) => sc.add(K.house(x, z, { roof })));
  [[-4, -6, 1.1, 2], [5, -7, 1.3, 4], [-9, -9, 1.4, 6], [10, -10, 1.2, 8]].forEach(a => sc.add(K.tree(...a)));
  return sc;
};

// 1. full body, waving
{ const st = at(3.4); K.shot({ dur: 3.4, hud: false, caption: 'What if... the Moon<br>suddenly disappeared?', setup() {
  const scene = town(), cam = K.camera(40), g = K.dizzoHD(); scene.add(g);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1.2, 1.4, 4.6], [.6, 1.3, 3.9], [0, 1.05, 0]);
    D.reset(g); D.idle(g, t, .1); D.wave(g, t, K.ramp(t, .4, .4) * (1 - K.ramp(t, 2.6, .4))); D.talk(g, st + t); g.rotation.y = .12;
  } }; } }); }

// 2. face close-up
{ const st = at(3.0); K.shot({ dur: 3.0, value: '01', status: 'SHOCKED', sub: 'DAY 1', caption: 'The first thing you notice<br>is the sky.', setup() {
  const scene = town('dusk'), cam = K.camera(32), g = K.dizzoHD(); scene.add(g);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.5, 1.95, 2.2], [.3, 1.92, 1.65], [0, 1.85, 0]);
    D.reset(g); D.idle(g, t, .12); D.brows(g, -.6); D.talk(g, st + t); g.rotation.y = .12;
  } }; } }); }

// 3. night, pointing at a planet
{ const st = at(3.4); K.shot({ dur: 3.4, hud: false, caption: 'And the oceans<br>start to go crazy.', setup() {
  const scene = town('night'), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const key = new K.THREE.DirectionalLight(0xbfd0ff, 1.6); key.position.set(-3, 4, 6); scene.add(key);
  const pl = K.planet({ radius: 3, land: [0x9a9aa2, 0x86868e, 0xb0b0b8], sea: [0x707078], ice: false, atmosphere: 0xbfd0ff }); pl.position.set(9, 13, -26); scene.add(pl);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-1.6, .7, 4.2], [-1.3, .8, 3.6], [.9, 2.6, -2]);
    D.reset(g); D.idle(g, t, 0); D.point(g, K.ramp(t, .3, .45), 1); g.rotation.y = -.35; g.parts.head.rotation.x = -.4; g.parts.head.rotation.y = .3; D.talk(g, st + t);
    pl.rotation.y = t * .1;
  } }; } }); }
