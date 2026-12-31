// ===== doa card + mushaf (from the Sulaiman video) =====
const MANP2 = FL.man;
/** Amir on the sejadah, facing the window (qiblat) */
function amirOnMat(scene) { const p = amir(); scene.add(p); at(p, MANP2[0], MANP2[2], PI); p.restA = -1.15; return p; }
const L1 = 39.38, L2 = 40.46, L3 = 43.24;
/** the doa card: the ayah in Amiri Quran, gold; each line lights up as it is recited; transliteration under it */
function ayahCard(T0, o = {}) { const lit = [L1, L2, L3].map(a => o.all ? 1 : smooth((T0 - a + .15) / .5)), cur = [L1, L2, L3].filter(a => T0 >= a - .15).length - 1;
  const lines = AYAH.map((a, i) => { const k = lit[i], on = o.all ? 1 : (i === cur ? 1 : .55 + .45 * (1 - k));
    let txt = a; if (o.split) { const gw = o.glowWord, GL = w => `<span style="opacity:1;color:#fff3c4;text-shadow:0 0 calc(var(--u)*30px) rgba(255,214,120,.95)">${w}</span>`;
      txt = gw && a.includes(gw) ? `<span style="opacity:${o.dimRest ?? 1}">${a.replace(gw, `</span>${GL(gw)}<span style="opacity:${o.dimRest ?? 1}">`)}</span>` : `<span style="opacity:${o.dimRest ?? 1}">${a}</span>`; }
    return `<div style="opacity:${(.18 + .82 * k) * (o.split ? 1 : on)};transform:scale(${1 + .03 * (i === cur && !o.all ? 1 : 0)});font-size:${i === 2 ? 1.12 : 1.0}em;margin:.1em 0">${txt}</div>`; }).join('');
  const tl = o.noTl ? '' : `<div style="margin-top:.9em;font-family:'Bitstream Charter',Charter,Georgia,serif;font-style:italic;font-size:.4em;letter-spacing:.02em;color:#f6f0e2;direction:ltr;text-transform:none;line-height:1.5">${TRANSLIT.map((s, i) => `<div style="opacity:${o.all ? .9 : .25 + .75 * (i === cur ? 1 : .2) * lit[i]}">${s}</div>`).join('')}</div>`;
  const head = o.head === false ? '' : `<div style="font-family:Inter,Arial;font-weight:800;font-size:.34em;letter-spacing:.32em;color:#f2c66a;direction:ltr;margin-bottom:1.1em">SURAH AL-QASAS · AYAT 24</div>`;
  return `<div style="position:absolute;top:${o.top ?? 17}%;left:5%;right:5%;text-transform:none;letter-spacing:0;font-family:'Amiri Quran',Amiri,serif;font-weight:400;direction:rtl;color:#f6dc96;line-height:1.85;
    text-shadow:0 0 calc(var(--u)*22px) rgba(255,200,90,.5),0 4px 18px rgba(0,0,0,.85);opacity:${o.op ?? 1}">${head}<div style="font-size:1.02em">${lines}</div>${tl}</div>`; }
/** two numbered chips under each other */
const chips2 = (a, b, ka, kb, y = 20) => chip(a, ka, y, '#f2c66a') + chip(b, kb, y + 6.2, '#f2c66a');
/** a mushaf open on the rehal: the right page holds Surah Al-Qasas 24, the left page an illumination */
function pageTex(right) { return canvasTex(512, 720, (g, w, h) => { g.fillStyle = '#f6eed8'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(right ? 0 : w, 0, right ? 60 : w - 60, 0); gr.addColorStop(0, 'rgba(120,90,50,.35)'); gr.addColorStop(1, 'rgba(120,90,50,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#b8862a'; g.lineWidth = 8; g.strokeRect(34, 34, w - 68, h - 68); g.lineWidth = 2; g.strokeRect(48, 48, w - 96, h - 96);
  if (right) { g.fillStyle = '#1f5a3a'; g.fillRect(70, 80, w - 140, 74); g.strokeStyle = '#d8b04a'; g.lineWidth = 4; g.strokeRect(74, 84, w - 148, 66); g.fillStyle = '#f2d890'; g.font = "44px 'Amiri Quran', Amiri"; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText('سُورَةُ القَصَص', w / 2, 134);
    g.fillStyle = '#1a1a1a'; g.font = "33px 'Amiri Quran', Amiri"; AYAH.forEach((a, i) => g.fillText(a, w / 2, 270 + i * 96));
    g.fillStyle = 'rgba(216,176,74,.25)'; g.fillRect(64, 205, w - 128, 290); g.strokeStyle = '#b8862a'; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, 560, 26, 0, 2 * PI); g.stroke(); g.fillStyle = '#6a4a1a'; g.font = '30px Amiri'; g.fillText('٢٤', w / 2, 570); }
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
