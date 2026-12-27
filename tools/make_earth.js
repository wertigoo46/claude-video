/* Builds equirectangular Earth textures from Natural Earth data (world-atlas topojson, public domain):
   assets/earth/earth_day.jpg (albedo: biomes + coastal shelf), earth_ocean.jpg (ocean mask for roughness), earth_hl.png (Malaysia + Ecuador mask).
   usage: node tools/make_earth.js <node_modules dir with world-atlas + topojson-client> */
const path = require('path'), fs = require('fs');
const NM = process.argv[2]; const topo = require(path.join(NM, 'topojson-client'));
const land = topo.feature(JSON.parse(fs.readFileSync(path.join(NM, 'world-atlas/land-50m.json'))), 'land');
const cw = JSON.parse(fs.readFileSync(path.join(NM, 'world-atlas/countries-50m.json')));
const countries = topo.feature(cw, cw.objects.countries).features;
const hl = countries.filter(f => f.id === '458' || f.id === '218'); const grl = countries.filter(f => f.id === '304');
const borders = topo.mesh(cw, cw.objects.countries, (a, b) => a !== b);
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage();
  const out = await p.evaluate(({ land, hl, borders, grl }) => {
    const W = 4096, H = 2048; const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const P = (lon, lat, w = W, h = H) => [(lon + 180) / 360 * w, (90 - lat) / 180 * h];
    const drawGeo = (x, g, w, h) => { x.beginPath();
      const ring = r => { let prev = null, off = 0; const pts = r.map(([lo, la]) => { if (prev !== null && Math.abs(lo + off - prev) > 180) off += prev > lo + off ? 360 : -360; prev = lo + off; return [lo + off, la]; });
        [-360, 0, 360].forEach(o => pts.forEach(([lo, la], i) => { const [px, py] = P(lo + o, la, w, h); i ? x.lineTo(px, py) : x.moveTo(px, py); })); };
      const geoms = g.type === 'FeatureCollection' ? g.features.map(f => f.geometry) : [g.geometry || g];
      geoms.forEach(G => { if (G.type === 'Polygon') G.coordinates.forEach(ring); if (G.type === 'MultiPolygon') G.coordinates.forEach(pl => pl.forEach(ring)); }); };
    // value noise
    const hash = (i, j, s) => { let h = (i * 374761393 + j * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
    const vn = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
      const a = hash(i, j, s), b2 = hash(i + 1, j, s), c = hash(i, j + 1, s), d = hash(i + 1, j + 1, s); return a + (b2 - a) * u + (c - a) * v + (a - b2 - c + d) * u * v; };
    const fbm = (x, y, s, o = 5) => { let t = 0, a = .5, f = 1; for (let k = 0; k < o; k++) { t += a * vn(x * f, y * f, s + k); a *= .5; f *= 2.03; } return t; };
    // land mask
    const mask = mk(); const mx = mask.getContext('2d'); mx.fillStyle = '#000'; mx.fillRect(0, 0, W, H); mx.fillStyle = '#fff'; drawGeo(mx, land, W, H); mx.fill('nonzero');
    const md = mx.getImageData(0, 0, W, H).data;
    // coastal shelf: blurred mask
    const sh = mk(1024, 512), sx = sh.getContext('2d'); sx.filter = 'blur(6px)'; sx.drawImage(mask, 0, 0, 1024, 512); const sd = sx.getImageData(0, 0, 1024, 512).data;
    const sh2 = mk(1024, 512), sx2 = sh2.getContext('2d'); sx2.filter = 'blur(2px)'; sx2.drawImage(mask, 0, 0, 1024, 512); const sd2 = sx2.getImageData(0, 0, 1024, 512).data;
    // deserts / dry zones (lon0, lon1, lat0, lat1, strength) from biome maps
    const dry = [[2, 23, 19, 8, 1], [22, 22, 12, 7, 1], [-8, 21, 9, 6, .9], [47, 23, 11, 8, 1], [56, 31, 8, 4, .7], [72, 27, 4, 3, .6], [62, 41, 7, 4, .6], [104, 42, 14, 4, .7], [83, 39, 7, 3, .75],
      [128, -25, 12, 6, .85], [120, -24, 6, 4, .6], [19, -24, 6, 5, .65], [-69.5, -23, 1.6, 6, .85], [-112, 33, 6, 5, .65], [-68, -44, 3.5, 6, .45], [-80.5, -10, 1.5, 6, .45], [-102, 28, 5, 4, .35], [2, 31, 6, 3, .4], [135, -32, 6, 2.5, .45]];
    const dryAt = (lo, la, n) => { let s = 0; dry.forEach(([cx, cy, rx, ry, k]) => { const d = Math.hypot((lo - cx) / rx, (la - cy) / ry) + (n - .5) * .7; const f = Math.max(0, Math.min(1, (1.05 - d) / .45)); s = Math.max(s, f * f * (3 - 2 * f) * k); }); return s; };
    const gm = mk(), gx = gm.getContext('2d'); gx.fillStyle = '#000'; gx.fillRect(0, 0, W, H); gx.fillStyle = '#fff'; grl.forEach(f => { drawGeo(gx, f, W, H); gx.fill('nonzero'); }); const gd = gx.getImageData(0, 0, W, H).data;
    const img = mk(); const ix = img.getContext('2d'); const id = ix.createImageData(W, H); const D = id.data;
    const mixc = (a, b2, t) => [a[0] + (b2[0] - a[0]) * t, a[1] + (b2[1] - a[1]) * t, a[2] + (b2[2] - a[2]) * t];
    const RAIN = [28, 62, 26], SAV = [96, 104, 50], TEMP = [62, 92, 44], BOREAL = [40, 62, 40], TUNDRA = [110, 104, 82], SAND = [214, 182, 130], ROCK = [150, 120, 92], ICE = [238, 242, 246];
    for (let y = 0; y < H; y++) { const la = 90 - (y + .5) / H * 180;
      for (let x = 0; x < W; x++) { const lo = (x + .5) / W * 360 - 180, i = (y * W + x) * 4, L = md[i] / 255;
        const sx_ = Math.min(1023, x >> 2), sy_ = Math.min(511, y >> 2), si = (sy_ * 1024 + sx_) * 4, shelf = sd[si] / 255, near = sd2[si] / 255;
        const n = fbm(x / 140, y / 140, 7), n2 = fbm(x / 34, y / 34, 19, 4);
        let c;
        if (L > .5) { const a = Math.abs(la) + (n - .5) * 9;
          const stops = [[0, RAIN], [8, RAIN], [17, SAV], [28, SAV], [36, TEMP], [48, TEMP], [57, BOREAL], [66, TUNDRA], [76, ICE]]; let k0 = 0; while (k0 < stops.length - 2 && a > stops[k0 + 1][0]) k0++;
          const [l0, c0] = stops[k0], [l1, c1] = stops[k0 + 1]; c = mixc(c0, c1, Math.max(0, Math.min(1, (a - l0) / (l1 - l0))));
          const d = dryAt(lo, la, n2) * (.8 + n * .4); if (d > 0) c = mixc(c, mixc(SAND, ROCK, n2), Math.min(1, d));
          if (la < -62 || gd[i] > 128) c = mixc(ICE, [214, 222, 232], n2 * .35);   // Antarctica + Greenland ice
          const k = .82 + n2 * .36; c = c.map(v => v * k);
        } else { const deep = [8, 30, 64], mid = [14, 56, 98], shal = [32, 112, 140];
          c = mixc(deep, mid, Math.min(1, shelf * 1.6) + (n - .5) * .12); c = mixc(c, shal, Math.pow(near, 1.4) * .9);
          if (la > 76) c = mixc(c, [200, 212, 224], Math.min(1, (la - 76) / 8) * (.4 + n * .5)); }
        D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255; } }
    ix.putImageData(id, 0, 0);
    // faint country borders (helps read Malaysia / Ecuador up close)
    ix.strokeStyle = 'rgba(255,240,210,.18)'; ix.lineWidth = 1.2; ix.beginPath(); borders.coordinates.forEach(l => l.forEach(([lo, la], i) => { const [px, py] = P(lo, la); i ? ix.lineTo(px, py) : ix.moveTo(px, py); })); ix.stroke();
    const oc = mk(2048, 1024), ox = oc.getContext('2d'); ox.fillStyle = '#fff'; ox.fillRect(0, 0, 2048, 1024); ox.filter = 'blur(1px)'; ox.drawImage(mask, 0, 0, 2048, 1024); ox.globalCompositeOperation = 'difference'; ox.fillStyle = '#fff'; ox.fillRect(0, 0, 2048, 1024);
    const hc = mk(4096, 2048), hx = hc.getContext('2d'); hx.fillStyle = '#000'; hx.fillRect(0, 0, 4096, 2048); hx.fillStyle = '#fff'; hl.forEach(f => { drawGeo(hx, f, 4096, 2048); hx.fill('nonzero'); });
    return { day: img.toDataURL('image/jpeg', .93), ocean: oc.toDataURL('image/jpeg', .9), hl: hc.toDataURL('image/png') };
  }, { land, hl, borders, grl });
  const save = (n, d) => fs.writeFileSync(path.join(__dirname, '../assets/earth', n), Buffer.from(d.split(',')[1], 'base64'));
  save('earth_day.jpg', out.day); save('earth_ocean.jpg', out.ocean); save('earth_hl.png', out.hl); await b.close(); console.log('ok');
})();
