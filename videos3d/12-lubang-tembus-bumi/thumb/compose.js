// TikTok cover (What If #12, v2): 3D hero still + bold typography (1080x1920). Text stays inside the 3:4 grid crop (y 240..1680).
const { chromium } = require('playwright'), fs = require('fs');
const dir = '/home/user/claude-video/videos3d/12-lubang-tembus-bumi';
const bg = 'data:image/png;base64,' + fs.readFileSync(dir + '/thumb/stills/shot000.png').toString('base64');
const ext = (c, n) => Array.from({ length: n }, (_, i) => `0 ${i + 1}px 0 ${c}`).join(',');
const html = `<html><head><style>
  *{margin:0;box-sizing:border-box} body{width:1080px;height:1920px;overflow:hidden;font-family:Inter,sans-serif;background:#000}
  .bg{position:absolute;inset:0;background:url(${bg}) center/cover;filter:saturate(1.18) contrast(1.1)}
  .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,6,24,.85) 0%,rgba(6,6,24,.5) 26%,rgba(6,6,24,0) 40%,rgba(0,0,0,0) 74%,rgba(20,4,0,.45) 100%),
     radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) 50%,rgba(0,0,0,.5) 100%)}
  .heat{position:absolute;left:0;right:0;bottom:0;height:560px;background:radial-gradient(ellipse at 50% 100%,rgba(255,120,30,.38),rgba(255,120,30,0) 70%);mix-blend-mode:screen}
  .top{position:absolute;top:258px;left:0;right:0;text-align:center}
  .kicker{display:inline-block;font-weight:800;font-size:42px;letter-spacing:.32em;color:#fff;padding:12px 26px 12px 38px;border:3px solid rgba(255,255,255,.9);border-radius:999px;background:rgba(10,12,40,.45)}
  .t{position:relative;transform:rotate(-3deg);margin-top:16px}
  .l1{font-weight:900;font-size:132px;line-height:.95;letter-spacing:-.02em;color:#fff;-webkit-text-stroke:12px #0d0f1f;paint-order:stroke fill;text-shadow:${ext('#0d0f1f', 9)},0 18px 40px rgba(0,0,0,.6)}
  .l2w{position:relative;height:140px;margin-top:-4px}
  .l2,.l2f{position:absolute;left:0;right:0;font-weight:900;font-size:138px;line-height:1;letter-spacing:-.03em;white-space:nowrap}
  .l2{color:#0d0f1f;-webkit-text-stroke:16px #0d0f1f;text-shadow:${ext('#5a1400', 12)},0 0 60px rgba(255,100,20,.9),0 22px 40px rgba(0,0,0,.6)}
  .l2f{background:linear-gradient(180deg,#fffbe0 0%,#ffe15a 28%,#ff9a1a 58%,#ff3a10 100%);-webkit-background-clip:text;color:transparent}
  .haz{display:inline-block;margin-top:12px;padding:6px;border-radius:14px;background:repeating-linear-gradient(-45deg,#ffd21a 0 22px,#16161c 22px 44px);box-shadow:0 10px 0 #0d0f1f;transform:rotate(2deg)}
  .haz b{display:block;background:#e8333a;color:#fff;font-weight:900;font-size:60px;letter-spacing:.08em;padding:4px 30px 6px 38px;border-radius:9px}
  .depth{position:absolute;left:38px;top:1240px;width:230px;height:230px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3c4,#ffb02e 55%,#ff6a10);border:9px solid #0d0f1f;
     box-shadow:0 12px 0 #0d0f1f,0 0 70px rgba(255,150,40,.8);display:flex;flex-direction:column;align-items:center;justify-content:center;transform:rotate(-8deg)}
  .depth u{text-decoration:none;font-size:46px;line-height:.9;color:#0d0f1f} .depth b{font-weight:900;font-size:50px;color:#0d0f1f;letter-spacing:-.03em;line-height:1}
  .depth i{font-style:normal;font-weight:800;font-size:19px;letter-spacing:.1em;color:#0d0f1f;margin-top:4px}
  .tag{position:absolute;left:50%;top:1552px;transform:translateX(-50%) rotate(-3deg);background:#e8333a;color:#fff;font-weight:900;font-size:58px;letter-spacing:.01em;padding:18px 40px;border-radius:18px;border:7px solid #0d0f1f;box-shadow:0 12px 0 #0d0f1f,0 0 50px rgba(232,51,58,.6);white-space:nowrap}
  .tag em{font-style:normal;color:#ffd84a}
</style></head><body>
  <div class=bg></div><div class=shade></div><div class=heat></div>
  <div class=top>
    <div class=kicker>APA JADI KALAU</div>
    <div class=t>
      <div class=l1>KOREK LUBANG</div>
      <div class=l2w><div class=l2>TEMBUS BUMI!</div><div class=l2f>TEMBUS BUMI!</div></div>
    </div>
    <div class=haz><b>DARI KL!</b></div>
  </div>
  <div class=depth><u>▼</u><b>12,742</b><i>KM KE BAWAH</i></div>
  <div class=tag>38 MINIT… <em>KELUAR KAT MANA?</em></div>
</body></html>`;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
  await p.screenshot({ path: dir + '/Apa Jadi Kalau Korek Lubang Tembus Bumi Dari KL - Thumbnail.png', type: 'png' }); await b.close();
})();
