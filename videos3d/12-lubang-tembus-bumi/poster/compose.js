// Instagram Story poster (What If #12): 3D hero still + movie-poster typography (1080x1920, 9:16; text kept in the Story safe zone y 250..1620). Fonts: Anton (title), Bebas Neue, Barlow Condensed.
const { chromium } = require('playwright'), fs = require('fs');
const root = '/home/user/claude-video', dir = root + '/videos3d/12-lubang-tembus-bumi';
const b64 = (f, t) => `data:${t};base64,` + fs.readFileSync(f).toString('base64');
const bg = b64(dir + '/poster/stills/shot000.png', 'image/png'), logo = b64(root + '/assets/dizzo_whatif_logo.png', 'image/png'), cut = b64(dir + '/poster/stills/dizzo_cut.png', 'image/png');
const font = (n, f, w = 400) => `@font-face{font-family:'${n}';src:url(${b64(root + '/assets/fonts/' + f, 'font/ttf')});font-weight:${w}}`;
const html = `<html><head><style>
  ${font('Anton', 'Anton-Regular.ttf')}${font('Bebas', 'BebasNeue-Regular.ttf')}${font('Barlow', 'BarlowCondensed-SemiBold.ttf', 600)}${font('Barlow', 'BarlowCondensed-ExtraBold.ttf', 800)}
  *{margin:0;box-sizing:border-box} body{width:1080px;height:1920px;overflow:hidden;background:#000;color:#fff}
  .bg{position:absolute;inset:0;background:url(${bg}) center/cover;filter:saturate(1.1) contrast(1.08)}
  .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,6,.85) 0%,rgba(0,0,6,.6) 26%,rgba(0,0,6,0) 38%,rgba(0,0,0,0) 66%,rgba(4,2,0,.72) 78%,rgba(4,2,0,.92) 90%,rgba(4,2,0,.97) 100%)}
  .grain{position:absolute;inset:0;opacity:.07;background-image:radial-gradient(#fff 1px,transparent 1px);background-size:3px 3px;mix-blend-mode:overlay}
  .pop{position:absolute;inset:0;width:1080px;height:1920px;filter:saturate(1.1) contrast(1.08) drop-shadow(0 10px 18px rgba(0,0,0,.55))}
  .logo{position:absolute;left:50px;top:250px;height:74px}
  .ep{position:absolute;right:50px;top:262px;font:400 34px Bebas;letter-spacing:.22em;color:#ffb35a;border:2px solid rgba(255,179,90,.7);padding:6px 14px 2px 20px;border-radius:6px}
  .top{position:absolute;left:0;right:0;top:340px;text-align:center}
  .kick{font:400 46px Bebas;letter-spacing:.5em;padding-left:.5em;color:#e8ecff;text-shadow:0 0 18px rgba(120,150,255,.6)}
  .t1{font:400 118px/0.98 Anton;letter-spacing:.02em;color:#fff;text-shadow:0 6px 0 #000,0 0 40px rgba(0,0,0,.8)}
  .t2{font:400 182px/0.92 Anton;letter-spacing:.01em;background:linear-gradient(180deg,#fff6c8 0%,#ffd04a 30%,#ff7a1a 62%,#d8240a 100%);-webkit-background-clip:text;color:transparent;
      filter:drop-shadow(0 6px 0 #1a0600) drop-shadow(0 0 34px rgba(255,110,20,.75))}
  .line{font:600 34px Barlow;letter-spacing:.16em;color:#d8dcf0;margin-top:10px;text-shadow:0 2px 8px #000}
  .line b{color:#ffd04a;font-weight:800}
  .side{position:absolute;top:840px;width:330px;font:600 32px/1.18 Barlow;letter-spacing:.12em;color:#d8dcf0;text-shadow:0 2px 10px #000}
  .side b{color:#ffd04a;font-weight:800} .sl{left:56px} .sr{right:56px;text-align:right} .sr b{color:#ff5a3a}
  .lab{position:absolute;font:800 28px Barlow;letter-spacing:.14em;color:#fff;text-shadow:0 2px 6px #000;white-space:nowrap}
  .lab i{font-style:normal;color:#ffd04a}
  .lab:before{content:'';position:absolute;top:50%;height:2px;background:linear-gradient(90deg,rgba(255,208,74,0),#ffd04a)}
  .kl{left:620px;top:1062px} .kl:before{left:-62px;width:52px}
  .temp{left:64px;top:1255px;text-align:left} .temp:before{left:100%;margin-left:14px;width:120px;background:linear-gradient(90deg,#ffd04a,rgba(255,208,74,0))}
  .temp b{display:block;font:400 64px/1 Anton;color:#fff;letter-spacing:.02em;text-shadow:0 0 26px rgba(255,140,30,.9),0 3px 0 #000}
  .stats{position:absolute;left:0;right:0;bottom:440px;display:flex;justify-content:center;gap:0}
  .stats div{padding:0 34px;text-align:center;border-left:2px solid rgba(255,255,255,.28)} .stats div:first-child{border:0}
  .stats b{display:block;font:400 58px/1 Anton;color:#fff;letter-spacing:.02em} .stats span{font:600 22px Barlow;letter-spacing:.26em;color:#ffb35a}
  .rel{position:absolute;left:50%;bottom:310px;transform:translateX(-50%);display:flex;align-items:center;white-space:nowrap;
       background:linear-gradient(90deg,#ff4a12,#ff8a1a);border-radius:12px;padding:12px 34px 6px 30px;box-shadow:0 0 50px rgba(255,90,20,.6),0 8px 0 #3a0e00}
  .rel .dot{width:20px;height:20px;border-radius:50%;background:#fff;margin-right:18px;margin-top:-6px;box-shadow:0 0 14px #fff}
  .rel b{font:400 78px/1 Bebas;letter-spacing:.08em;color:#fff} .rel i{font:400 78px/1 Bebas;font-style:normal;letter-spacing:.08em;color:#1a0600;margin-left:18px}
</style></head><body>
  <div class=bg></div><div class=shade></div><div class=grain></div>
  <img class=logo src="${logo}"><div class=ep>EPISOD 12</div>
  <div class=top>
    <div class=kick>APA JADI KALAU</div>
    <div class=t1>KOREK LUBANG</div>
    <div class=t2>TEMBUS BUMI</div>
  </div>
  <div class="side sl">DARI <b>KUALA LUMPUR</b><br>TERUS KE SEBELAH<br>BUMI…</div>
  <div class="side sr">SEKALI TERJUN,<br><b>TAK BOLEH</b><br><b>BALIK.</b></div>
  <img class=pop src="${cut}">
  <div class="lab kl">KL <i>· TITIK TERJUN</i></div>
  <div class="lab temp"><b>5,500°C</b>TERAS BUMI</div>
  <div class=stats><div><b>12,742 KM</b><span>KEDALAMAN</span></div><div><b>38 MINIT</b><span>JATUH BEBAS</span></div><div><b>28,000 KM/J</b><span>LAJU MAKS</span></div></div>
  <div class=rel><span class=dot></span><b>TAYANG</b><i>MALAM NI!</i></div>
</body></html>`;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: dir + '/Apa Jadi Kalau Korek Lubang Tembus Bumi Dari KL - Poster IG Story.png', type: 'png' }); await b.close();
})();
