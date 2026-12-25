/* Drawing with light */
import * as THREE from 'three';
import { TAU } from '../utils/math.js';
import { R } from '../utils/random.js';
import { buzz } from '../utils/haptics.js';
import { TV2, v3 } from '../utils/three.js';
import { boom, crackle } from '../audio/effects.js';
import { DIST, scene } from '../scene/stage.js';
import { ADD, uPx, uTime } from '../scene/uniforms.js';
import { CREAM, GOLD, pick } from './colours.js';
import { put } from './sparks.js';
import { flash } from './shells.js';

const ND = 2400,
  dg = new THREE.BufferGeometry(),
  dP = new THREE.BufferAttribute(new Float32Array(ND * 3), 3),
  dS = new THREE.BufferAttribute(new Float32Array(ND * 2), 2);
dg.setAttribute('position', dP);
dg.setAttribute('aS', dS);
dg.setDrawRange(0, 0);
const pen = new THREE.Points(
  dg,
  new THREE.ShaderMaterial({
    ...ADD,
    uniforms: { uTime, uPx },
    vertexShader:
      'attribute vec2 aS;uniform float uTime,uPx;varying vec3 c;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;float a=uTime-aS.x;c=mix(vec3(1.9,1.7,1.3),mix(vec3(1.5,.72,.2),vec3(1.5,.32,.14),aS.y),smoothstep(0.,.7,a))*(.75+.45*sin(uTime*(9.+aS.y*9.)+aS.y*80.));gl_PointSize=(1.7+1.6*exp(-a*7.))*uPx/-m.z;}',
    fragmentShader:
      'varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(c*exp(-r*r*4.5)*1.3,1.);}',
  }),
);
pen.frustumCulled = false;
pen.renderOrder = 7;
scene.add(pen);
let nd = 0;
const lastP = v3();

function dot(p) {
  if (nd >= ND) return;
  dP.setXYZ(nd, p.x + R(-0.25, 0.25), p.y + R(-0.25, 0.25), p.z);
  dS.setXY(nd, uTime.value, Math.random());
  nd++;
  dP.needsUpdate = dS.needsUpdate = true;
  dg.setDrawRange(0, nd);
}

export function drawTo(p, first) {
  if (first) {
    lastP.copy(p);
    dot(p);
    return;
  }
  const L = p.distanceTo(lastP),
    n = Math.ceil(L / 0.42),
    a = lastP.clone();
  for (let i = 1; i <= n; i++) dot(TV2.lerpVectors(a, p, i / n));
  lastP.copy(p);
  for (let i = 0; i < 5; i++)
    put(
      p.x,
      p.y,
      p.z,
      R(-11, 11),
      R(-9, 12),
      0,
      Math.random() < 0.5 ? CREAM : GOLD,
      0.7,
      R(0.3, 0.9),
      2,
      14,
      0.8,
    );
}

export function letGo() {
  /* the drawing breaks into sparks */
  if (!nd) return;
  let cx = 0,
    cy = 0;
  for (let i = 0; i < nd; i++) {
    cx += dP.getX(i);
    cy += dP.getY(i);
  }
  cx /= nd;
  cy /= nd;
  const c = pick();
  for (let i = 0; i < nd; i++)
    for (let j = 0; j < (nd > 1100 ? 1 : 2); j++) {
      const x = dP.getX(i),
        y = dP.getY(i),
        a = Math.random() * TAU,
        v = R(1, 10);
      put(
        x,
        y,
        dP.getZ(i),
        Math.cos(a) * v + (x - cx) * 0.35,
        Math.sin(a) * v + (y - cy) * 0.35 + 4,
        R(-3, 3),
        j ? c : GOLD,
        R(0.7, 1.2),
        R(1.1, 2.5),
        1.3,
        9,
        Math.random(),
      );
    }
  flash(cx, cy, -DIST, c, 2.2);
  boom(0.8);
  crackle();
  buzz([15, 25, 40]);
  nd = 0;
  dg.setDrawRange(0, 0);
}
