/* The wish lantern that comes close, and the small ones far away */
import * as THREE from 'three';
import { state } from '../state.js';
import { $, phone } from '../utils/dom.js';
import { mix, smooth } from '../utils/math.js';
import { rnd, rr } from '../utils/random.js';
import { C, TV, tex } from '../utils/three.js';
import { chime } from '../audio/music-box.js';
import { cam, scene } from './stage.js';
import { ADD, uPx, uTime } from './uniforms.js';

const lanTex = tex(1536, 640, () => {}),
  lan = new THREE.Group();
{
  const pr = [
    [0, 1.34],
    [0.3, 1.32],
    [0.47, 1.2],
    [0.55, 0.95],
    [0.53, 0.55],
    [0.43, 0.06],
    [0.42, 0],
  ]
    .reverse()
    .map((p) => new THREE.Vector2(...p));
  const m = new THREE.Mesh(
    new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(30), 48),
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { uMap: { value: lanTex }, uTime },
      vertexShader:
        'varying vec2 u;varying float f;void main(){u=vec2(uv.x,position.y/1.34);vec4 m=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(m.xyz)));gl_Position=projectionMatrix*m;}',
      fragmentShader:
        'uniform sampler2D uMap;uniform float uTime;varying vec2 u;varying float f;void main(){float fl=.94+.06*sin(uTime*11.)*sin(uTime*7.3);vec3 c=mix(vec3(1.5,.72,.22),vec3(.92,.27,.055),smoothstep(0.,.95,u.y))*(.42+.58*f)*fl;c*=.94+.06*step(.04,fract(u.x*8.));if(gl_FrontFacing||true)c*=1.-.93*texture2D(uMap,u).a;gl_FragColor=vec4(c,1.);}',
    }),
  );
  m.rotation.y = Math.PI;
  lan.add(m);
  const fl = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 12, 12),
    new THREE.MeshBasicMaterial({ color: C('#ffd08a', 5) }),
  );
  fl.position.y = -0.02;
  lan.add(fl);
  lan.visible = false;
  scene.add(lan);
  const n = phone ? 34 : 60,
    P = [],
    S = [];
  for (let i = 0; i < n; i++) {
    P.push(rr(-105, 105), rr(0, 1), rr(-118, -75));
    S.push(rnd(), rr(0.7, 1.5));
  }
  const st = tex(96, 128, (x) => {
    const g = x.createLinearGradient(0, 8, 0, 120);
    g.addColorStop(0, '#c4561d');
    g.addColorStop(0.7, '#ffa23c');
    g.addColorStop(1, '#fff0c8');
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(26, 118);
    x.quadraticCurveTo(8, 50, 26, 18);
    x.quadraticCurveTo(48, 4, 70, 18);
    x.quadraticCurveTo(88, 50, 70, 118);
    x.fill();
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 2));
  lan.uL = { value: 0 };
  const far = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      ...ADD,
      uniforms: { uTime, uPx, uM: { value: st }, uL: lan.uL },
      vertexShader:
        'attribute vec2 aS;uniform float uTime,uPx,uL;varying float a;void main(){float h=fract(position.y+uTime*.011*aS.y);vec3 p=vec3(position.x+sin(uTime*.2+aS.x*30.)*3.,h*105.,position.z);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=2.5*aS.y*uPx/-m.z;a=smoothstep(0.,.05,h)*smoothstep(1.,.75,h)*uL*(.8+.2*sin(uTime*7.+aS.x*90.));}',
      fragmentShader:
        'uniform sampler2D uM;varying float a;void main(){vec4 t=texture2D(uM,gl_PointCoord*vec2(1.33,1.)-vec2(.165,0.));gl_FragColor=vec4(pow(t.rgb,vec3(2.2))*1.25,t.a*a);}',
    }),
  );
  far.frustumCulled = false;
  far.renderOrder = 5;
  scene.add(far);
}

export function sendWish(text) {
  const x = lanTex.image.getContext('2d');
  x.clearRect(0, 0, 1536, 640);
  x.fillStyle = '#2a0d04';
  x.textAlign = 'center';
  let z = 84,
    L;
  const wrap = (w) =>
    text.split(' ').reduce((a, q) => {
      const l = a[a.length - 1];
      if (l !== undefined && x.measureText(l + ' ' + q).width <= w) a[a.length - 1] = l + ' ' + q;
      else a.push(q);
      return a;
    }, []);
  do {
    x.font = z + 'px "Kaushan Script",cursive';
    L = wrap(430);
    z -= 3;
  } while (
    (L.length * z * 1.16 > 400 || Math.max(...L.map((l) => x.measureText(l).width)) > 440) &&
    z > 20
  );
  L.forEach((l, i) => x.fillText(l, 768, 335 + (i - (L.length - 1) / 2) * z * 1.16 + z * 0.3));
  lanTex.needsUpdate = true;
  state.lanternAge = 0;
  lan.visible = true;
  $('said').textContent = text;
  chime('D5', 'G5', 'A5');
}

export function stepLantern(dt) {
  lan.uL.value += ((state.sinceLaunch > 7 ? 1 : 0) - lan.uL.value) * dt * 0.5;
  if (state.lanternAge < 0) return;
  state.lanternAge += dt;
  const t = state.lanternAge;
  if (t > 15) {
    state.lanternAge = -1;
    lan.visible = false;
    return;
  }
  const u = smooth(0, 2.6, t),
    w = Math.max(0, t - 7.5),
    h = Math.tan((cam.fov * Math.PI) / 360),
    D =
      6.2 / Math.min(1, cam.aspect * 1.5 + 0.12) +
      w * w * 1.1; /* comes up close, waits to be read, drifts away */
  TV.set(
    (1 - u) * 1.6 + Math.sin(t * 0.7) * 0.1 + w * 0.25,
    mix(-h * D - 1.6, -0.95, u) + Math.sin(t * 1.1) * 0.06 + w * w * 0.32,
    -D,
  )
    .applyQuaternion(cam.quaternion)
    .add(cam.position);
  lan.position.copy(TV);
  lan.rotation.set(0, cam.rotation.y + Math.sin(t * 0.6) * 0.16, Math.sin(t * 0.9) * 0.04);
  lan.scale.setScalar(1.5);
}

export { lan };
