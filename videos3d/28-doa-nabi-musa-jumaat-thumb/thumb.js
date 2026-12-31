// Thumbnail: Amir from behind, hands raised in doa against the sunset window; title in the overlay (Arabic via the page fonts)
K.shot({ dur: 1, caption: '', cine: { fstop: 1.8, bokehBoost: 3, bloom: .6, streak: .4, maxBlur: 22 }, setup() {
  const scene = flatNY('sunset'), cam = K.camera(40), p = amirOnMat(scene); scene.sun.intensity = 4.4;
  return { scene, camera: cam, update(t) { doaA(p, 3.0, 1, .02); cam.position.set(1.0, 1.3, 1.55); cam.lookAt(V3(-.12, 1.02, -2.4)); cam.userData.focusPt = V3(0, 1.0, -1.15);
    setT(`<div style="position:absolute;top:6%;left:0;right:0;text-align:center">
      <div style="display:inline-block;font-family:Inter,Arial;font-weight:800;font-size:.34em;letter-spacing:.3em;color:#1a1408;background:#f2c66a;padding:.35em .9em;border-radius:.4em">SPECIAL JUMAAT</div>
      <div style="font-family:Inter,Arial;font-weight:900;font-size:1.25em;letter-spacing:.02em;color:#ffd77a;margin-top:.45em;line-height:1.02;text-shadow:0 0 calc(var(--u)*26px) rgba(255,190,90,.55),0 6px 20px rgba(0,0,0,.8)">JUMAAT<br>PERTAMA 2027</div></div>
      <div style="position:absolute;bottom:7%;left:0;right:0;text-align:center">
      <div style="font-family:'Amiri Quran',Amiri,serif;font-size:.78em;color:#f6dc96;direction:rtl;text-transform:none;letter-spacing:0;text-shadow:0 0 calc(var(--u)*22px) rgba(255,200,90,.6),0 4px 16px rgba(0,0,0,.9)">رَبِّ إِنِّي لِمَا أَنْزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ</div>
      <div style="font-family:Inter,Arial;font-weight:900;font-size:1.02em;color:#fff;margin-top:.35em;line-height:1.05;text-shadow:0 6px 22px rgba(0,0,0,.9)">BACA DOA NI</div>
      <div style="font-family:Inter,Arial;font-weight:900;font-size:.82em;color:#ffd77a;line-height:1.1;text-shadow:0 6px 22px rgba(0,0,0,.9)">SEBELUM MAGHRIB</div></div>`, 1); } };
} });
