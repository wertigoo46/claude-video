// ---------- TikTok cover: Asar turning to sunset; Amir on his sejadah facing us, hands raised in doa, eyes closed;
// the golden window and the city skyline glowing behind him ----------
S(st => ({ caption: '', setup() { const scene = flat('sunset'), cam = K.camera(46), p = amir(); scene.add(p); at(p, 0, -1.55, 0); p.restA = -1.15;
  const key = new T.PointLight(0xffc890, 2.2, 4, 1.5); key.position.set(.6, 1.6, -.2); scene.add(key);
  const rim = new T.PointLight(0xffb060, 4, 3, 1.5); rim.position.set(0, 1.5, -2.6); scene.add(rim);
  return { scene, camera: cam, update(t, k) { const T0 = 50.0; doaA(p, T0, 1, .1); p.updateMatrixWorld(true); reach(p, 'armL', V3(-.15, .66, -1.13)); reach(p, 'armR', V3(.15, .66, -1.13)); setT(''); setCap('');
    cam.position.set(.45, .95, 1.3); cam.lookAt(.05, 1.18, -1.6); } };
} }));
