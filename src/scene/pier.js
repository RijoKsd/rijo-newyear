/* The pier, the lantern, the bottle, the rocket and its name tag */
import * as THREE from 'three';
import { state } from '../state.js';
import { TAU } from '../utils/math.js';
import { rnd, rr } from '../utils/random.js';
import { newYear } from '../utils/clock.js';
import { C, tex, v3 } from '../utils/three.js';
import { scene } from './stage.js';

export const near = new THREE.Group();
scene.add(near);
export const RZ = -4.5,
  DECK = 0.55,
  lampL = new THREE.PointLight(C('#ffa24a'), 5.2, 9, 1.7),
  fuseL = new THREE.PointLight(C('#ffc06a'), 0, 12, 1.6);
export const rocket = new THREE.Group(),
  lamp = new THREE.Group();
let fuseCurve, fuseMat, tagTex;
{
  scene.add(new THREE.HemisphereLight(C('#3f7f98'), C('#0a1216'), 0.55));
  const mo = new THREE.DirectionalLight(C('#7fc4dc'), 0.8);
  mo.position.set(-6, 7, -9);
  scene.add(mo);
  const fr = new THREE.DirectionalLight(C('#8fb4c4'), 0.22);
  fr.position.set(2, 3, 6);
  scene.add(fr);
  const box = new THREE.BoxGeometry(1, 1, 1),
    std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: C(c), roughness: 0.75, ...o });
  const wood = tex(512, 128, (x, w, h) => {
    x.fillStyle = '#8a5f41';
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 190; i++) {
      const y = rnd() * h;
      x.strokeStyle =
        rnd() < 0.6 ? `rgba(40,20,10,${rr(0.08, 0.35)})` : `rgba(220,170,120,${rr(0.05, 0.22)})`;
      x.lineWidth = rr(0.5, 2.4);
      x.beginPath();
      x.moveTo(0, y);
      x.bezierCurveTo(170, y + rr(-6, 6), 340, y + rr(-6, 6), w, y);
      x.stroke();
    }
  });
  const put = (g, m, x, y, z, sx, sy, sz, p = near) => {
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    o.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz);
    p.add(o);
    return o;
  };
  for (let i = 0; i < 9; i++) {
    const c = new THREE.Color().setHSL(0.06, 0.3, rr(0.5, 0.72));
    const m = put(
      box,
      new THREE.MeshStandardMaterial({ map: wood, color: c, roughness: 0.8 }),
      rr(-0.05, 0.05),
      DECK - 0.05 - rr(0, 0.012),
      RZ - 1.7 + i * 0.43,
      4.3,
      0.09,
      0.4,
    );
    m.rotation.y = rr(-0.006, 0.006);
  }
  const post = new THREE.CylinderGeometry(0.12, 0.13, 1.7, 14),
    dark = std('#4a3123'),
    ropeM = std('#c9a878');
  [-1, 1].forEach((s) => {
    [-1.75, 0.9].forEach((z) => {
      put(post, dark, s * 1.98, 0.55, RZ + z, 1);
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.03, 8, 20), ropeM);
      r.rotation.x = Math.PI / 2;
      r.position.set(s * 1.98, 1.22, RZ + z);
      near.add(r);
    });
    near.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.QuadraticBezierCurve3(
            v3(s * 1.98, 1.22, RZ - 1.75),
            v3(s * 1.98, 0.72, RZ - 0.4),
            v3(s * 1.98, 1.22, RZ + 0.9),
          ),
          24,
          0.026,
          8,
        ),
        ropeM,
      ),
    );
  });
  put(
    new THREE.CircleGeometry(0.42, 32),
    new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.4, depthWrite: false }),
    0,
    DECK + 0.004,
    RZ,
    1,
  ).rotation.x = -Math.PI / 2;
  /* lantern */
  const iron = std('#1a1512', { metalness: 0.6, roughness: 0.4 });
  lamp.position.set(-0.84, DECK, RZ - 0.12);
  lamp.rotation.y = 0.45;
  near.add(lamp);
  put(box, iron, 0, 0.04, 0, 0.4, 0.07, 0.4, lamp);
  put(box, iron, 0, 0.56, 0, 0.4, 0.05, 0.4, lamp);
  put(new THREE.ConeGeometry(0.3, 0.16, 4), iron, 0, 0.66, 0, 1, 1, 1, lamp).rotation.y =
    Math.PI / 4;
  [-1, 1].forEach((a) =>
    [-1, 1].forEach((b) => put(box, iron, a * 0.17, 0.3, b * 0.17, 0.032, 0.5, 0.032, lamp)),
  );
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.014, 8, 20), iron);
  hd.position.y = 0.82;
  lamp.add(hd);
  put(
    new THREE.CylinderGeometry(0.07, 0.07, 0.2, 16),
    new THREE.MeshBasicMaterial({ color: C('#ffd9a0', 0.8) }),
    0,
    0.17,
    0,
    1,
    1,
    1,
    lamp,
  );
  const fl = put(
    new THREE.SphereGeometry(0.05, 14, 14),
    new THREE.MeshBasicMaterial({ color: C('#ffb050', 4.5) }),
    0,
    0.35,
    0,
    0.8,
    1.9,
    0.8,
    lamp,
  );
  lamp.flame = fl;
  lampL.position.set(-0.74, DECK + 0.55, RZ + 0.3);
  near.add(lampL);
  /* bottle */
  const prof = [
    [0, 0],
    [0.25, 0],
    [0.275, 0.03],
    [0.275, 0.56],
    [0.25, 0.68],
    [0.13, 0.84],
    [0.098, 0.94],
    [0.098, 1.1],
    [0.125, 1.11],
    [0.125, 1.16],
    [0.085, 1.17],
  ].map((p) => new THREE.Vector2(p[0], p[1]));
  const bottle = new THREE.Mesh(
    new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(60), 48),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader:
        'varying vec3 n,e;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
      fragmentShader:
        'varying vec3 n,e;void main(){vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;float f=pow(1.-abs(dot(N,e)),2.2);float s=pow(max(dot(reflect(-e,N),normalize(vec3(-.75,.1,.55))),0.),34.),b=pow(max(dot(reflect(-e,N),normalize(vec3(.8,.5,.35))),0.),60.);vec3 c=vec3(.012,.085,.055)+vec3(.12,.42,.30)*f+vec3(1.,.58,.22)*s*1.6+vec3(.5,.85,1.)*b*.9;gl_FragColor=vec4(c,clamp(.20+f*.7+s+b,0.,1.));}',
    }),
  );
  bottle.position.set(0, DECK, RZ);
  bottle.renderOrder = 3;
  near.add(bottle);
  /* rocket: origin is at the foot of the paper tube */
  rocket.position.set(0, DECK + 1.3, RZ);
  const wrap = tex(1024, 768, (x, w, h) => {
    x.fillStyle = '#fff0d8';
    x.fillRect(0, 0, w, h);
    x.fillStyle = '#f0512c';
    for (let i = -8; i < 18; i++) {
      x.beginPath();
      x.moveTo(i * 128, h);
      x.lineTo(i * 128 + 64, h);
      x.lineTo(i * 128 + 64 + 340, 0);
      x.lineTo(i * 128 + 340, 0);
      x.fill();
    }
    x.fillStyle = '#0d3a4a';
    x.fillRect(0, h * 0.3, w, h * 0.36);
    x.fillStyle = '#ffd27a';
    x.fillRect(0, h * 0.3, w, 10);
    x.fillRect(0, h * 0.66 - 10, w, 10);
  });
  put(
    new THREE.CylinderGeometry(0.155, 0.155, 0.74, 40, 1),
    new THREE.MeshStandardMaterial({ map: wrap, roughness: 0.5 }),
    0,
    0.37,
    0,
    1,
    1,
    1,
    rocket,
  );
  const gold = std('#ffbf4d', {
      metalness: 0.55,
      roughness: 0.3,
      emissive: C('#7a3c08'),
      emissiveIntensity: 0.35,
    }),
    red = std('#ff4f2a', { roughness: 0.32, metalness: 0.15 });
  put(new THREE.ConeGeometry(0.2, 0.42, 40), red, 0, 0.95, 0, 1, 1, 1, rocket);
  put(new THREE.SphereGeometry(0.035, 16, 12), gold, 0, 1.17, 0, 1, 1, 1, rocket);
  [0.02, 0.74].forEach((y) =>
    put(new THREE.CylinderGeometry(0.165, 0.165, 0.045, 40), gold, 0, y, 0, 1, 1, 1, rocket),
  );
  put(new THREE.CylinderGeometry(0.05, 0.08, 0.07, 20), iron, 0, -0.03, 0, 1, 1, 1, rocket);
  put(
    new THREE.CylinderGeometry(0.021, 0.021, 1.95, 10),
    std('#d8a874'),
    0.0,
    -0.36,
    -0.17,
    1,
    1,
    1,
    rocket,
  );
  const yr = tex(512, 256, (x, w, h) => {
    x.fillStyle = '#ffd98a';
    x.textAlign = 'center';
    x.font = '170px "Kaushan Script",cursive';
    x.fillText(newYear(), w / 2, 190);
  });
  const ym = new THREE.Mesh(
    new THREE.CylinderGeometry(0.158, 0.158, 0.155, 24, 1, true, -0.62, 1.24),
    new THREE.MeshStandardMaterial({ map: yr, transparent: true, roughness: 0.5 }),
  );
  ym.position.y = 0.385;
  rocket.add(ym);
  rocket.year = yr;
  fuseCurve = new THREE.CatmullRomCurve3([
    v3(0, -0.05, 0.02),
    v3(0.1, -0.16, 0.12),
    v3(0.34, -0.2, 0.16),
    v3(0.5, -0.42, 0.16),
    v3(0.4, -0.66, 0.2),
    v3(0.56, -0.92, 0.24),
  ]);
  fuseMat = new THREE.ShaderMaterial({
    uniforms: { uB: { value: 0 } },
    vertexShader:
      'varying vec2 u;varying vec3 n;void main(){u=uv;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'varying vec2 u;varying vec3 n;uniform float uB;void main(){float k=1.-uB;if(u.x>k+.001)discard;float s=step(.5,fract(u.x*26.+u.y));vec3 c=mix(vec3(.62,.50,.33),vec3(.80,.22,.09),s)*(.25+.6*max(normalize(n).z,0.));c+=vec3(6.,2.2,.5)*smoothstep(.05,0.,k-u.x)*step(.001,uB);gl_FragColor=vec4(c,1.);}',
  });
  rocket.add(new THREE.Mesh(new THREE.TubeGeometry(fuseCurve, 90, 0.021, 8), fuseMat));
  near.add(rocket);
  scene.add(fuseL);
  /* the name tag */
  tagTex = tex(512, 288, () => {});
  const tag = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.45),
    new THREE.MeshStandardMaterial({
      map: tagTex,
      transparent: true,
      side: THREE.DoubleSide,
      roughness: 0.8,
      emissive: C('#ffffff', 0.07),
      emissiveMap: tagTex,
    }),
  );
  const tg = new THREE.Group();
  tg.position.set(-0.12, 0.06, 0.17);
  tag.position.set(-0.36, -0.42, 0.03);
  tag.rotation.z = 0.16;
  tg.add(tag);
  tg.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        v3(0.02, 0, 0),
        v3(-0.03, -0.12, 0.02),
        v3(-0.09, -0.285, 0.035),
      ]),
      new THREE.LineBasicMaterial({ color: C('#ffe6bd') }),
    ),
  );
  rocket.add(tg);
  rocket.tag = tg;
}

function paintTag() {
  const x = tagTex.image.getContext('2d');
  x.clearRect(0, 0, 512, 288);
  x.fillStyle = '#fff1da';
  x.beginPath();
  x.moveTo(14, 14);
  x.lineTo(430, 14);
  x.lineTo(498, 82);
  x.lineTo(498, 274);
  x.lineTo(14, 274);
  x.fill();
  x.fillStyle = '#0a1f29';
  x.beginPath();
  x.arc(442, 72, 14, 0, TAU);
  x.fill();
  x.strokeStyle = '#f0512c';
  x.lineWidth = 5;
  x.strokeRect(34, 100, 0, 0);
  x.fillStyle = '#b5391a';
  x.textAlign = 'left';
  x.font = '56px "Kaushan Script",cursive';
  x.fillText('For', 42, 84);
  x.fillStyle = '#2a130b';
  x.textAlign = 'center';
  const s = state.toName || 'you';
  let z = 150;
  do {
    x.font = z + 'px "Kaushan Script",cursive';
    z -= 4;
  } while (x.measureText(s).width > 420 && z > 26);
  x.fillText(s, 256, 176 + z * 0.3);
  tagTex.needsUpdate = true;
}

state.onNames = paintTag;

export { fuseCurve, fuseMat };
