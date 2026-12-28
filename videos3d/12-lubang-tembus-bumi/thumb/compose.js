// TikTok cover (What If #12): 3D hero still + bold typography (1080x1920). Text stays inside the 3:4 grid crop (y 240..1680).
const { chromium } = require('playwright'), fs = require('fs');
const dir = '/home/user/claude-video/videos3d/12-lubang-tembus-bumi';
const bg = 'data:image/png;base64,' + fs.readFileSync(dir + '/thumb/stills/shot000.png').toString('base64');
const html = `<html><head><style>
  *{margin:0;box-sizing:border-box} body{width:1080px;height:1920px;overflow:hidden;font-family:Inter,sans-serif;background:#000}
  .bg{position:absolute;inset:0;background:url(${bg}) center/cover;filter:saturate(1.12) contrast(1.06)}
  .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,10,28,.82) 0%,rgba(8,10,28,.55) 30%,rgba(8,10,28,0) 46%,rgba(0,0,0,0) 72%,rgba(10,8,20,.35) 100%),
     radial-gradient(ellipse at 50% 60%,rgba(0,0,0,0) 55%,rgba(0,0,0,.45) 100%)}
  .glow{position:absolute;left:50%;top:1500px;width:900px;height:900px;transform:translate(-50%,-50%);background:radial-gradient(circle,rgba(255,190,90,.22),rgba(255,190,90,0) 60%)}
  .top{position:absolute;top:262px;left:0;right:0;text-align:center}
  .kicker{display:inline-block;font-weight:800;font-size:44px;letter-spacing:.32em;color:#fff;padding:12px 26px 12px 38px;border:3px solid rgba(255,255,255,.85);border-radius:999px;background:rgba(255,255,255,.08);backdrop-filter:blur(4px)}
  .l1,.l2{font-weight:900;line-height:.92;letter-spacing:-.02em;paint-order:stroke fill;-webkit-text-stroke:12px #0d0f1f;text-shadow:0 10px 0 #0d0f1f,0 18px 40px rgba(0,0,0,.55)}
  .l1{margin-top:22px;font-size:120px;color:#fff;white-space:nowrap}
  .l2{font-size:124px;color:#ff7a2a;white-space:nowrap}
  .week{display:inline-block;white-space:nowrap;margin-top:24px;font-weight:900;font-size:58px;letter-spacing:.1em;color:#fff;background:#e8333a;padding:8px 24px 8px 36px;border-radius:14px;box-shadow:0 10px 0 #0d0f1f}
  .temp{position:absolute;right:34px;top:1262px;width:215px;height:215px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff1c0,#f2a93a 70%);border:9px solid #0d0f1f;box-shadow:0 12px 0 #0d0f1f,0 0 60px rgba(255,190,90,.55);display:flex;flex-direction:column;align-items:center;justify-content:center;transform:rotate(8deg)}
  .temp b{font-weight:900;font-size:50px;color:#0d0f1f;letter-spacing:-.03em;line-height:1}
  .temp i{font-style:normal;font-weight:800;font-size:19px;letter-spacing:.1em;color:#0d0f1f;margin-top:6px}
  .tag{position:absolute;left:50%;top:1560px;transform:translateX(-50%) rotate(-3deg);background:#e8333a;color:#fff;font-weight:900;font-size:56px;letter-spacing:.02em;padding:18px 40px;border-radius:18px;border:7px solid #0d0f1f;box-shadow:0 12px 0 #0d0f1f;white-space:nowrap}
  .tag em{font-style:normal;color:#ffd84a}
</style></head><body>
  <div class=bg></div><div class=glow></div><div class=shade></div>
  <div class=top>
    <div class=kicker>APA JADI KALAU</div>
    <div class=l1>KOREK LUBANG</div>
    <div class=l2>TEMBUS BUMI!</div>
    <div class=week>DARI KL!</div>
  </div>
  <div class=temp><b>12,742</b><i>KM KE BAWAH</i></div>
  <div class=tag>38 MINIT… <em>KELUAR KAT MANA?</em></div>
</body></html>`;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
  await p.screenshot({ path: dir + '/Apa Jadi Kalau Korek Lubang Tembus Bumi Dari KL - Thumbnail.png', type: 'png' }); await b.close();
})();
