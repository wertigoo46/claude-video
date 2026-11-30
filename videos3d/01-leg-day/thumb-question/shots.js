/* Curiosity thumbnail for 01-leg-day: "SQUATS = BIGGER ARMS?" (the myth the video answers).
   Render: node studio3d/render.js videos3d/01-leg-day/thumb-question --stills --at 0.9 --size 2560x1440 */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE;
K.config({ hud: false });

const st = document.createElement('style');
st.textContent = `
#thumb{position:absolute;inset:0;pointer-events:none;font-family:"Inter Display",Inter,Arial,sans-serif;font-weight:900;text-transform:uppercase}
#thumb .t{position:absolute;left:4%;top:50%;transform:translateY(-50%);line-height:.88;letter-spacing:-.02em;color:#fff;
  -webkit-text-stroke:calc(var(--u)*7px) #111;paint-order:stroke fill;text-shadow:0 calc(var(--u)*10px) calc(var(--u)*30px) rgba(0,0,0,.6)}
#thumb .t .a{font-size:calc(var(--u)*150px);display:block}
#thumb .t .b{font-size:calc(var(--u)*118px);display:block;color:#ffd320}
#thumb .q{position:absolute;right:2.5%;top:2%;font-size:calc(var(--u)*300px);color:#ffd320;transform:rotate(12deg);
  -webkit-text-stroke:calc(var(--u)*9px) #111;paint-order:stroke fill;text-shadow:0 calc(var(--u)*12px) calc(var(--u)*30px) rgba(0,0,0,.55)}
#thumb svg{position:absolute;left:0;top:0;width:100%;height:100%}`;
document.head.appendChild(st);
const ov = document.createElement('div'); ov.id = 'thumb';
// red arrow from the text toward the biceps (viewBox matches 16:9)
ov.innerHTML = `<div class="t"><span class="a">SQUATS</span><span class="b">= BIGGER<br>ARMS</span></div><div class="q">?</div>
<svg viewBox="0 0 1600 900"><path d="M 540 680 C 760 720, 900 560, 930 400" fill="none" stroke="#111" stroke-width="34" stroke-linecap="round"/>
<path d="M 540 680 C 760 720, 900 560, 930 400" fill="none" stroke="#e8382a" stroke-width="20" stroke-linecap="round"/>
<path d="M 888 428 L 936 352 L 976 432 Z" fill="#e8382a" stroke="#111" stroke-width="7" stroke-linejoin="round"/></svg>`;
document.getElementById('stage').appendChild(ov);

K.shot({ dur: 1, hud: false, caption: '', setup() {
  const scene = K.gym(), cam = K.camera(30), g = K.dizzo();
  g.position.set(.95, 0, 0); g.rotation.y = -.35; scene.add(g);
  const bb = K.barbell(); bb.position.set(-.2, .22, -1.2); bb.rotation.y = .15; scene.add(bb);
  return { scene, camera: cam, update() {
    cam.position.set(.2, 1.55, 3.9); cam.lookAt(.2, 1.35, 0);
    D.reset(g);
    const p = g.parts;
    // flex the arm on screen-left (character's left), next to the arrow; other arm relaxed
    p.armL.rotation.z = -1.45; p.elbowL.rotation.z = -2.0;
    p.armR.rotation.z = .25; p.elbowR.rotation.z = .2;
    p.head.rotation.z = -.15; p.head.rotation.y = .25;
    D.brows(g, -.9); p.browR.position.y = .33;
    p.mouth.scale.set(.75, 4.2, 1);
  } };
} });
