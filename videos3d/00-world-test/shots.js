const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE;
K.config({ hd: true }); K.cinematic({ star: 0, flare: .15 }); K.PRELOAD = K.PRELOAD_EARTH;
function sky(top = '#3f78c8', bot = '#ffd2a0') { const sc = K.outdoor({ skyTop: top, skyBottom: bot, fog: 0xf0d0b0, fogNear: 200, fogFar: 1800 }); K.envLight(sc, { top: 0x9ab8e8, bottom: 0x8a6a50, strength: .4 });
  sc.traverse(o => { if (o.isDirectionalLight) { o.intensity = 2.6; o.color.setHex(0xffcf98); o.position.set(-40, 30, 60); } }); return sc; }
// towers front
K.shot({ dur: 1, setup() { const scene = sky(), cam = K.camera(40); cam.far = 2600; cam.near = .3; cam.updateProjectionMatrix(); const tw = K.petronasHD(1.6, {}); tw.position.set(0, 0, -150); scene.add(tw);
  return { scene, camera: cam, update(t, k) { cam.position.set(0, 25, 10); cam.lookAt(0, 48, -150); } }; } });
// towers 3/4
K.shot({ dur: 1, setup() { const scene = sky(), cam = K.camera(36); cam.far = 2600; cam.near = .3; cam.updateProjectionMatrix(); const tw = K.petronasHD(1.6, {}); tw.position.set(0, 0, -150); scene.add(tw);
  return { scene, camera: cam, update(t, k) { cam.position.set(90, 40, -60); cam.lookAt(0, 45, -150); } }; } });
// crown close
K.shot({ dur: 1, setup() { const scene = sky(), cam = K.camera(30); cam.far = 2600; cam.updateProjectionMatrix(); const tw = K.petronasHD(1.6, {}); tw.position.set(0, 0, -150); scene.add(tw);
  return { scene, camera: cam, update(t, k) { cam.position.set(30, 70, -110); cam.lookAt(-10.9, 82, -150); } }; } });
// earth cut
K.shot({ dur: 1, setup() { const scene = new THREE.Scene(); scene.background = new THREE.Color(0x02040a); scene.add(new THREE.AmbientLight(0x334466, .6)); const sun = new THREE.DirectionalLight(0xffffff, 3); sun.position.set(5, 3, 4); scene.add(sun);
  const e = K.earth(1, { klUp: true, cut: true, hl: .6 }); scene.add(e); const cam = K.camera(35);
  return { scene, camera: cam, update(t, k) { cam.position.set(3.4, 1.6, 2.2); cam.lookAt(0, 0, 0); e.update(t); } }; } });
// earth north
K.shot({ dur: 1, setup() { const scene = new THREE.Scene(); scene.background = new THREE.Color(0x02040a); scene.add(new THREE.AmbientLight(0x334466, .5)); const sun = new THREE.DirectionalLight(0xffffff, 3); sun.position.set(2, 1, 4); scene.add(sun);
  const e = K.earth(1, { hl: .8 }); scene.add(e); e.body.rotation.y = -1.9; e.pin(...K.KL); e.pin(...K.ECUADOR, 0x7fe08a); const cam = K.camera(35);
  return { scene, camera: cam, update(t, k) { cam.position.set(0, .4, 3.6); cam.lookAt(0, 0, 0); e.update(t); } }; } });
// hair + tudung close
K.shot({ dur: 1, setup() { const scene = sky(), cam = K.camera(30); const a = K.personHD({ hijab: 0x2f4f7a, shirt: 0xe8e0d0, skin: 0xd59b72 }); a.position.set(-.45, 0, 0); scene.add(a);
  const b = K.personHD({ longHair: true, hair: 0x15100c, shirt: 0xd9668f, skin: 0xf0cfae }); b.position.set(.45, 0, 0); b.rotation.y = -.5; scene.add(b);
  return { scene, camera: cam, update(t, k) { D.reset(a); D.reset(b); a.rotation.y = .5; cam.position.set(0, 1.62, 2.6); cam.lookAt(0, 1.55, 0); } }; } });
// dig site in KLCC park
K.shot({ dur: 1, setup() { const scene = sky(); const cam = K.camera(44); cam.far = 2600; cam.near = .1; cam.updateProjectionMatrix(); const park = K.klccPark(scene, { mood: 'golden', grassNear: [6, 60] }); const site = K.digSite(3); site.position.set(0, 0, 40); scene.add(site);
  const g = K.dizzoHD(); g.position.set(0, .26, 40 + 3.3); g.rotation.y = PI; scene.add(g);
  return { scene, camera: cam, update(t, k) { D.reset(g); cam.position.set(3, 3.2, 56); cam.lookAt(0, 6, 30); park.update && park.update(t); } }; } });
// tunnel mantle
K.shot({ dur: 1, setup() { const scene = new THREE.Scene(); scene.background = new THREE.Color(0x000000); scene.add(new THREE.AmbientLight(0xffffff, .3)); const tu = K.tunnel(1.6, 60, 'mantle'); scene.add(tu); const g = K.dizzoHD(); scene.add(g); const pl = new THREE.PointLight(0xffa040, 8, 10); scene.add(pl);
  const cam = K.camera(60); return { scene, camera: cam, update(t, k) { D.reset(g); g.rotation.x = -.3; g.position.set(0, -.8, 0); tu.scroll(t * 30); tu.streaks(t, 30); cam.position.set(0, 2.4, .9); cam.lookAt(0, -1, 0); } }; } });
// kola
K.shot({ dur: 1, setup() { const scene = K.snowy ? K.snowy({}) : sky(); const c = K.kolaCap(); scene.add(c); const cam = K.camera(40); return { scene, camera: cam, update(t, k) { cam.position.set(1.6, 1.4, 2.6); cam.lookAt(0, .3, 0); } }; } });
// sun vs core
K.shot({ dur: 1, setup() { const scene = new THREE.Scene(); scene.background = new THREE.Color(0x020308); const s = K.sunBall(1); s.position.x = -1.2; scene.add(s); const cam = K.camera(40); return { scene, camera: cam, update(t, k) { s.update(t); cam.position.set(0, 0, 6); cam.lookAt(0, 0, 0); } }; } });
// amazon
K.shot({ dur: 1, setup() { const scene = K.amazonSet(); const cam = K.camera(50); cam.far = 1200; cam.updateProjectionMatrix(); const g = K.dizzoHD(); g.position.set(0, 1.5, 0); scene.add(g);
  return { scene, camera: cam, update(t, k) { D.reset(g); scene.tick(t, cam); cam.position.set(1.5, 1.6, 6.5); cam.lookAt(0, 2, 0); } }; } });
