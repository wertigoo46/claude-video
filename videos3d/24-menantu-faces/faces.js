// ======================= portraits: current look vs realistic, one per shot =======================
function studio() { const scene = new T.Scene();
  const bg = canvasTex(512, 1024, (g, w, h) => { const gr = g.createRadialGradient(w * .5, h * .42, 20, w * .5, h * .5, h * .7); gr.addColorStop(0, '#5a4a3e'); gr.addColorStop(1, '#16120f'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const pl = new T.Mesh(new T.PlaneGeometry(4, 6), new T.MeshBasicMaterial({ map: bg })); pl.position.set(0, 1.6, -1.6); scene.add(pl);
  scene.add(new T.HemisphereLight(0xfff2e0, 0x2a2018, .55));
  const key = new T.DirectionalLight(0xfff0dc, 2.3); key.position.set(1.4, 2.5, 2.2); key.target.position.set(0, 1.6, 0); key.castShadow = true; key.shadow.bias = -.0004; key.shadow.normalBias = .01;
  key.shadow.camera.left = key.shadow.camera.bottom = -1; key.shadow.camera.right = key.shadow.camera.top = 1; scene.add(key, key.target);
  const fill = new T.DirectionalLight(0xd8e4ff, .55); fill.position.set(-2, 1.8, 1.5); scene.add(fill);
  const rim = new T.DirectionalLight(0xffe0c0, 1.6); rim.position.set(-.6, 2.3, -2.5); scene.add(rim);
  return scene; }
const CAST = [din, izzah, arif, makMertua];
// hair options, built the Driver Grab way: [character, 'drama' = the Driver Grab hair (Haziq / Firdaus) or 'cap' = two-block / middle part]
const HAIR = [[din, 'drama'], [din, 'cap'], [arif, 'drama'], [arif, 'cap']];
for (let i = 0; i < 4; i++) S(st => ({ caption: '', noSafe: true, setup() { const scene = studio(), cam = K.camera(28), [fn, hv] = HAIR[i]; window.HAIRV = hv; const p = fn(1); scene.add(p);
  p.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { scene, camera: cam, update(t) { P.reset(p); restArms(p); cam.position.set(.55, 1.84, 1.75); cam.lookAt(.01, 1.75, 0); } };
} }));
