// TikTok cover (What If #9): 3D hero still + bold typography (1080x1920). Text stays inside the 3:4 grid crop (y 240..1680).
const { chromium } = require('playwright'), fs = require('fs');
const dir = '/home/user/claude-video/videos3d/09-kentut-nampak';
const bg = 'data:image/png;base64,' + fs.readFileSync(dir + '/thumb/stills/shot000.png').toString('base64');
const html = `<html><head><style>
  *{margin:0;box-sizing:border-box} body{width:1080px;height:1920px;overflow:hidden;font-family:Inter,sans-serif;background:#000}
  .bg{position:absolute;inset:0;background:url(${bg}) center/cover;filter:saturate(1.12) contrast(1.06)}
  .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,10,28,.82) 0%,rgba(8,10,28,.55) 30%,rgba(8,10,28,0) 46%,rgba(0,0,0,0) 72%,rgba(10,8,20,.55) 100%),
     radial-gradient(ellipse at 50% 60%,rgba(0,0,0,0) 55%,rgba(0,0,0,.45) 100%)}
  .glow{position:absolute;left:50%;top:1150px;width:900px;height:900px;transform:translate(-50%,-50%);background:radial-gradient(circle,rgba(140,240,110,.2),rgba(140,240,110,0) 60%)}
  .top{position:absolute;top:262px;left:0;right:0;text-align:center}
  .kicker{display:inline-block;font-weight:800;font-size:44px;letter-spacing:.32em;color:#fff;padding:12px 26px 12px 38px;border:3px solid rgba(255,255,255,.85);border-radius:999px;background:rgba(255,255,255,.08);backdrop-filter:blur(4px)}
  .l1,.l2{font-weight:900;line-height:.92;letter-spacing:-.02em;paint-order:stroke fill;-webkit-text-stroke:14px #0d0f1f;text-shadow:0 10px 0 #0d0f1f,0 18px 40px rgba(0,0,0,.55)}
  .l1{margin-top:22px;font-size:200px;color:#8ff07a}
  .l2{font-size:118px;color:#fff}
  .week{display:inline-block;white-space:nowrap;margin-top:24px;font-weight:900;font-size:58px;letter-spacing:.1em;color:#fff;background:#e8333a;padding:8px 24px 8px 36px;border-radius:14px;box-shadow:0 10px 0 #0d0f1f}
  .temp{position:absolute;right:34px;top:1250px;width:215px;height:215px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#d8ffc8,#5fc84a 70%);border:9px solid #0d0f1f;box-shadow:0 12px 0 #0d0f1f,0 0 60px rgba(140,240,110,.55);display:flex;flex-direction:column;align-items:center;justify-content:center;transform:rotate(8deg)}
  .temp b{font-weight:900;font-size:64px;color:#0d0f1f;letter-spacing:-.03em;line-height:1}
  .temp i{font-style:normal;font-weight:800;font-size:22px;letter-spacing:.14em;color:#0d0f1f;margin-top:6px}
  .tag{position:absolute;left:50%;top:1530px;transform:translateX(-50%) rotate(-3deg);background:#e8333a;color:#fff;font-weight:900;font-size:56px;letter-spacing:.02em;padding:18px 40px;border-radius:18px;border:7px solid #0d0f1f;box-shadow:0 12px 0 #0d0f1f;white-space:nowrap}
  .tag em{font-style:normal;color:#ffd84a}
</style></head><body>
  <div class=bg></div><div class=glow></div><div class=shade></div>
  <div class=top>
    <div class=kicker>APA JADI KALAU</div>
    <div class=l1>KENTUT</div>
    <div class=l2>BOLEH NAMPAK!</div>
    <div class=week>SATU MALAYSIA MALU!</div>
  </div>
  <div class=temp><b>100%</b><i>NAMPAK!</i></div>
  <div class=tag>HARI KE-7 <em>KELUAR WARNA… ?</em></div>
</body></html>`;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
  await p.screenshot({ path: dir + '/Apa Jadi Kalau Kentut Boleh Nampak - Thumbnail.png', type: 'png' }); await b.close();
})();
