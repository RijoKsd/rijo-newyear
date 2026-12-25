/* Names and the year written in fire */
import * as THREE from 'three';
import { state } from '../state.js';
import { $, body, phone } from '../utils/dom.js';
import { TAU } from '../utils/math.js';
import { rnd, rr } from '../utils/random.js';
import { buzz } from '../utils/haptics.js';
import { C } from '../utils/three.js';
import { chime } from '../audio/music-box.js';
import { boom } from '../audio/effects.js';
import { DIST, cam, scene } from '../scene/stage.js';
import { ADD, uPx, uTime } from '../scene/uniforms.js';
import { GOLD } from './colours.js';
import { flash } from './shells.js';
import { aimPoint, qEnd } from '../scene/camera.js';

const NI = phone ? 3600 : 6000,
  ig = new THREE.BufferGeometry(),
  iT = new THREE.BufferAttribute(new Float32Array(NI * 3), 3),
  iC = new THREE.BufferAttribute(new Float32Array(NI * 3), 3);
{
  const D = [],
    S = [];
  for (let i = 0; i < NI; i++) {
    const u = rr(-1, 1),
      a = rnd() * TAU,
      w = Math.sqrt(1 - u * u),
      r = 0.35 + 0.65 * Math.cbrt(rnd());
    D.push(Math.cos(a) * w * r, u * r, Math.sin(a) * w * r);
    S.push(rnd(), rnd(), rnd());
  }
  ig.setAttribute('position', iT);
  ig.setAttribute('aC', iC);
  ig.setAttribute('aD', new THREE.Float32BufferAttribute(D, 3));
  ig.setAttribute('aS', new THREE.Float32BufferAttribute(S, 3));
}

export const uI = {
  uT: { value: 0 },
  uEnd: { value: 5 },
  uR: { value: 30 },
  uZ: { value: 1 },
  uPx,
  uTime,
};

export const ink = new THREE.Points(
  ig,
  new THREE.ShaderMaterial({
    ...ADD,
    uniforms: uI,
    vertexShader: `attribute vec3 aC,aD,aS;uniform float uT,uEnd,uR,uZ,uPx,uTime;varying vec4 c;
 void main(){float t=max(uT-position.z*.45,0.),e=smoothstep(.28,1.25,t-aS.x*.35);vec3 b=aD*uR*(1.-exp(-3.4*uT));b.y-=t*t*uR*.05;
 vec3 p=mix(b,vec3(position.xy,0.),e);p.xy+=vec2(cos(aS.y*40.+uTime*2.),sin(aS.z*40.+uTime*1.6))*uZ*.16;float a=1.,s=1.;
 if(aS.y>.66){float q=fract(t*(.45+aS.z*.5)+aS.x*9.);p.y-=e*q*q*uR*.17;p.x+=e*sin(aS.z*50.)*q*uZ*1.6;a=mix(1.,(1.-q)*.8,e);s=mix(1.,.75,e);}
 float f=max(0.,uT-uEnd-aS.x*.45);p.y-=f*f*uR*.30;p.xy+=aD.xy*f*uR*.34;a*=1.-smoothstep(.25,1.7,f+aS.z*.3*step(.001,f));a*=smoothstep(0.,.06,uT);
 float tw=.72+.5*sin(uTime*(6.+aS.y*9.)+aS.z*60.);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=max(uZ*s*2.3*uPx/-m.z,2.);
 c=vec4(mix(vec3(1.5,1.3,1.),aC,smoothstep(.1,.9,uT))*mix(1.2,tw,e),a);}`,
    fragmentShader:
      'varying vec4 c;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(c.rgb*exp(-r*r*5.)*1.45,c.a);}',
  }),
);
ink.frustumCulled = false;
ink.visible = false;
ink.renderOrder = 7;
scene.add(ink);
const HOT = ['#fff0c4', '#ffc24e', '#ff8a2e'].map((h) => C(h, 1.2)),
  MIXED = ['#ffb13b', '#ff5a36', '#ff4f8b', '#35e0c0'].map((h) => C(h, 1.45));

const lines = (s) =>
  s.length > 9 && s.includes(' ')
    ? s.split(' ').reduce((a, w) => {
        const l = a[a.length - 1];
        if (l && (l + ' ' + w).length <= 9) a[a.length - 1] += ' ' + w;
        else a.push(w);
        return a;
      }, [])
    : [s];

function write(text, hold = 4.6, mixed = false) {
  const L = lines(text),
    c = document.createElement('canvas'),
    x = c.getContext('2d', { willReadFrequently: true });
  c.width = 720;
  c.height = L.length * 250 + 110;
  let z = 270;
  x.textAlign = 'center';
  do {
    x.font = z + 'px "Kaushan Script",cursive';
    z -= 4;
  } while (Math.max(...L.map((l) => x.measureText(l).width)) > 650 && z > 24);
  L.forEach((l, i) =>
    x.fillText(l, 360, c.height / 2 + z * 0.3 + (i - (L.length - 1) / 2) * z * 1.02),
  );
  const edges = [...text]
    .slice(1)
    .map(
      (q, i) => 360 - x.measureText(text).width / 2 + x.measureText(text.slice(0, i + 1)).width,
    ); /* one colour for each digit */
  const px = x.getImageData(0, 0, 720, c.height).data,
    on = [];
  let area = 0,
    top = 1e9,
    bot = 0;
  for (let i = 3; i < px.length; i += 4)
    if (px[i] > 128) {
      area++;
      const y = (i / 2880) | 0;
      if (y < top) top = y;
      if (y > bot) bot = y;
    }
  if (!area) return;
  const g = Math.max(2, Math.sqrt(area / NI));
  for (let y = 0; y < c.height; y += g)
    for (let q = 0; q < 720; q += g) {
      const X = Math.min(719, (q + Math.random() * g * 0.7) | 0),
        Y = Math.min(c.height - 1, (y + Math.random() * g * 0.7) | 0);
      if (px[(Y * 720 + X) * 4 + 3] > 128) on.push([X, Y]);
    }
  for (let i = on.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [on[i], on[j]] = [on[j], on[i]];
  }
  const hh = DIST * Math.tan((cam.fov * Math.PI) / 360) * 2,
    ww = hh * cam.aspect,
    sc = Math.min((ww * 0.96) / 720, (hh * (cam.aspect > 1 ? 0.4 : 0.46)) / (bot - top)),
    mid = (top + bot) / 2;
  for (let i = 0; i < NI; i++) {
    const p = on[i % on.length];
    iT.setXYZ(i, (p[0] - 360 + Math.random()) * sc, (mid - p[1] + Math.random()) * sc, p[0] / 720);
    (mixed
      ? MIXED[edges.filter((q) => p[0] - (mid - p[1]) * 0.2 > q + 6).length % 4]
      : HOT[
          Math.min(2, Math.max(0, (((p[1] - top) / (bot - top)) * 2.2 + Math.random() * 0.8) | 0))
        ]
    ).toArray(iC.array, i * 3);
  }
  iT.needsUpdate = iC.needsUpdate = true;
  uI.uT.value = 0;
  uI.uEnd.value = hold;
  uI.uR.value = Math.min(ww * 0.46, hh * 0.24);
  uI.uZ.value = g * sc * 1.18;
  ink.position.copy(aimPoint(cam.aspect > 1 ? 0.69 : 0.6));
  ink.quaternion.copy(qEnd);
  ink.visible = true;
  body.classList.add('quiet');
  $('said').textContent = text;
  flash(ink.position.x, ink.position.y, ink.position.z, GOLD, 2.6);
  boom(1);
  chime('G4', 'B4', 'D5', 'G5', 'B5', 'D6');
  buzz([30, 30, 60]);
}

export function stepInk(dt) {
  if (state.quietFor > 0) {
    body.classList.add('quiet');
    if ((state.quietFor -= dt) <= 0 && !ink.visible) body.classList.remove('quiet');
  }
  if (!ink.visible) {
    if (state.words.length) write(...state.words.shift());
    return;
  }
  uI.uT.value += dt;
  if (uI.uT.value > uI.uEnd.value + (state.words.length ? 0.9 : 2.2)) {
    ink.visible = false;
    if (!state.words.length && state.sinceLaunch > 0) body.classList.remove('quiet');
  }
}
