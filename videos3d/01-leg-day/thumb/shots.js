/* Thumbnail for 01-leg-day: skips-legs vs trains-legs, big "NEVER SKIP LEG DAY" text.
   Render: node studio3d/render.js videos3d/01-leg-day/thumb --stills --at 0.9 --size 2560x1440 */
const K = KAZ, D = K.D, PI = Math.PI;
K.config({ hud: false });

// overlay text (DOM on top of the canvas)
const st = document.createElement('style');
st.textContent = `
#thumb{position:absolute;inset:0;pointer-events:none;font-family:"Inter Display",Inter,Arial,sans-serif}
#thumb .t{position:absolute;left:4.5%;top:50%;transform:translateY(-52%);line-height:.86;font-weight:900;text-transform:uppercase;
  font-size:calc(var(--u)*150px);letter-spacing:-.02em;color:#fff;
  -webkit-text-stroke:calc(var(--u)*7px) #111;paint-order:stroke fill;text-shadow:0 calc(var(--u)*10px) calc(var(--u)*30px) rgba(0,0,0,.55)}
#thumb .t .y{color:#ffd320}
#thumb .b{position:absolute;width:calc(var(--u)*118px);height:calc(var(--u)*118px);border-radius:50%;display:flex;align-items:center;justify-content:center;
  font-weight:900;font-size:calc(var(--u)*86px);color:#fff;border:calc(var(--u)*7px) solid #111;box-shadow:0 calc(var(--u)*8px) calc(var(--u)*24px) rgba(0,0,0,.5)}
#thumb .x{background:#e8382a;left:55.5%;top:3.5%}
#thumb .ok{background:#2fae4a;left:84%;top:3.5%}`;
document.head.appendChild(st);
const ov = document.createElement('div'); ov.id = 'thumb';
ov.innerHTML = `<div class="t">NEVER<br>SKIP<br><span class="y">LEG DAY</span></div><div class="b x">✕</div><div class="b ok">✓</div>`;
document.getElementById('stage').appendChild(ov);

K.shot({ dur: 1, hud: false, caption: '', setup() {
  const scene = K.gym(), cam = K.camera(30);
  const mk = (legs, x, ry) => { const g = K.dizzo(); g.position.set(x, 0, 0); g.rotation.y = ry; ['legL', 'legR'].forEach(n => g.parts[n].scale.set(legs, 1, legs)); scene.add(g); return g; };
  const a = mk(.45, .85, .2), b = mk(1.45, 2.7, -.2);
  return { scene, camera: cam, update(t) {
    cam.position.set(.55, 1.2, 6.6); cam.lookAt(.55, 1.2, 0);
    // skinny legs: big upper-body flex, worried brows
    D.reset(a); D.flex(a, 1); D.brows(a, -.9); a.parts.head.rotation.z = .12; a.parts.mouth.scale.set(.8, 1.6, 1);
    // strong legs: confident flex
    D.reset(b); D.flex(b, 1); D.brows(b, .7); b.parts.mouth.scale.set(1.3, 3.2, 1);
  } };
} });
