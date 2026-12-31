// ================= Kononnya Driver Grab — Episod 1 shots =================
const at = (p, x, z, ry = 0, y = 0) => { p.position.set(x, y, z); p.rotation.y = ry; p.baseY = y; return p; };
const yawTo = (p, x, z) => Math.atan2(x - p.position.x, z - p.position.z);
const camTo = (cam, p, l) => { cam.position.set(...p); cam.lookAt(...l); };
function holdObj(p, arm, w, obj, off) { reach(p, arm, w); const hp = handAt(p, arm, p.parts[arm].userData.bend); obj.position.copy(hp); if (off) obj.position.add(off); return hp; }
const LW = (p, x, y, z) => { p.updateMatrixWorld(true); return p.localToWorld(V3(x, y, z)); };
/** standing guests at [x, z] spots, each turned toward (lx, lz) */
function standGuests(scene, spots, seed, lx = 0, lz = 0) { return spots.map(([x, z], i) => { const g = guest(seed + i); scene.add(g); at(g, x, z); g.rotation.y = yawTo(g, lx, lz); g.ry0 = g.rotation.y; return g; }); }
/** everyone round the tables, seated; ladies lose the standing kain (legs take its colour) */
function fillTables(scene, idx, n = 5, seed = 40) { const all = []; idx.forEach((ti, k) => all.push(...seatGuests(scene, scene.tables[ti], n, seed + k * 11))); all.forEach(g => { if (g.kain) g.kain.visible = false; }); return all; }
function seatedPose(g, T0, i, lk = 0, look) { P.reset(g); K.sit(g); g.position.y = g.baseY; const s = g.scale.x;
  const fw = V3(Math.sin(g.rotation.y), 0, Math.cos(g.rotation.y)), sd = V3(Math.cos(g.rotation.y), 0, -Math.sin(g.rotation.y));
  for (const [arm, sx] of [['armL', -1], ['armR', 1]]) reach(g, arm, g.position.clone().setY(.8 * s).addScaledVector(fw, .36 * s).addScaledVector(sd, sx * .16 * s));
  if (look !== undefined) g.parts.head.rotation.y = clamp(look - g.rotation.y, -1, 1) * .8;
  if (lk) laugh(g, T0, i * 1.7, lk); }
const sparkle = (scene) => { const s = glowSprite(.16, '255,255,255', 0); scene.add(s); return (pos, k, T0) => { s.position.copy(pos); s.material.opacity = k * (.6 + .4 * Math.sin(T0 * 14)); s.scale.setScalar(.1 + .08 * k * Math.abs(Math.sin(T0 * 7))); }; };
/** wet patch on Haziq's shirt (grows k 0..1) */
function wetRig(h) { const m = new T.MeshStandardMaterial({ color: 0x3e6a92, transparent: true, opacity: .55, roughness: .15, depthWrite: false }); const g = new T.Group(); h.add(g);
  const a = new T.Mesh(new T.CircleGeometry(.13, 28), m); a.position.set(-.02, 1.2, .158); g.add(a); const b2 = new T.Mesh(new T.CircleGeometry(.07, 20), m); b2.position.set(.08, 1.08, .158); g.add(b2);
  const dr = []; for (let i = 0; i < 3; i++) { const d = new T.Mesh(new T.PlaneGeometry(.025, .14), m); d.position.set(-.08 + i * .07, 1.02, .158); g.add(d); dr.push(d); }
  return k => { g.visible = k > .01; const s = Math.max(.01, k); a.scale.set(s, s * 1.15, 1); b2.scale.setScalar(Math.max(.01, k * 1.1 - .1)); dr.forEach((d, i) => { const q = clamp(k * 1.4 - .3 - i * .1); d.scale.set(1, Math.max(.01, q), 1); d.position.y = 1.08 - .07 * q; }); }; }
