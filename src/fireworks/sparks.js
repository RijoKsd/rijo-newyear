/* Every spark is moved on the graphics chip. This file only adds new ones */
import * as THREE from 'three';
import { phone } from '../utils/dom.js';
import { scene } from '../scene/stage.js';
import { ADD, uPx, uTime } from '../scene/uniforms.js';

const NP = phone ? 15000 : 26000,
  KEYS = { position: 3, aV: 3, aC: 3, aA: 4, aB: 2 },
  pg = new THREE.BufferGeometry(),
  at = {};
for (const k in KEYS) {
  at[k] = new THREE.BufferAttribute(new Float32Array(NP * KEYS[k]), KEYS[k]);
  at[k].setUsage(THREE.DynamicDrawUsage);
  pg.setAttribute(k, at[k]);
}

for (let i = 0; i < NP; i++) at.aA.array[i * 4] = -99;
const spark = new THREE.Points(
  pg,
  new THREE.ShaderMaterial({
    ...ADD,
    uniforms: { uTime, uPx },
    vertexShader: `attribute vec3 aV,aC;attribute vec4 aA;attribute vec2 aB;uniform float uTime,uPx;varying vec4 c;varying float soft;
 /* aA: born, life, size, slow-down   aB: pull of gravity, twinkle (or -1 for smoke) */
 void main(){float a=uTime-aA.x,l=a/aA.y;if(a<0.||l>=1.){gl_Position=vec4(9.);gl_PointSize=0.;c=vec4(0.);soft=0.;return;}
 float k=aA.w,e=exp(-k*a);vec3 p=position+aV*(1.-e)/k;p.y-=aB.x*(a-(1.-e)/k)/k;
 vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float px=aA.z*uPx/-m.z,f=pow(1.-l,1.3);soft=step(aB.y,-.5);
 float tw=aB.y>0.?mix(1.,step(.45,fract(sin(floor(uTime*17.)*12.9+aB.y*78.2)*437.5))*1.9,smoothstep(.35,.6,l)*min(aB.y,1.)):1.;
 vec3 hot=mix(vec3(1.5,1.35,1.1),aC,smoothstep(0.,.16,l));c=soft>.5?vec4(aC,smoothstep(0.,.12,l)*(1.-l)):vec4(hot*tw,f*min(px/2.2,1.));
 gl_PointSize=soft>.5?px*(1.+l*1.6):max(px*(.5+.5*f),2.2);}`,
    fragmentShader:
      'varying vec4 c;varying float soft;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float g=soft>.5?(1.-r)*(1.-r)*.055:exp(-r*r*5.5)*1.7;gl_FragColor=vec4(c.rgb*g,c.a);}',
  }),
);
spark.frustumCulled = false;
spark.renderOrder = 6;
scene.add(spark);
let head = 0,
  dirtyA = 1e9,
  dirtyB = -1;

export function put(x, y, z, vx, vy, vz, c, size, life, drag = 1.4, g = 9, tw = 0, lag = 0, k = 1) {
  const i = head;
  head = (head + 1) % NP;
  if (i < dirtyA) dirtyA = i;
  if (i > dirtyB) dirtyB = i;
  let a = i * 3;
  const P = at.position.array,
    V = at.aV.array,
    K = at.aC.array,
    A = at.aA.array,
    B = at.aB.array;
  P[a] = x;
  P[a + 1] = y;
  P[a + 2] = z;
  V[a] = vx;
  V[a + 1] = vy;
  V[a + 2] = vz;
  K[a] = c.r * k;
  K[a + 1] = c.g * k;
  K[a + 2] = c.b * k;
  a = i * 4;
  A[a] = uTime.value + lag;
  A[a + 1] = life;
  A[a + 2] = size;
  A[a + 3] = drag;
  B[i * 2] = g;
  B[i * 2 + 1] = tw;
}

export function flush() {
  if (dirtyB < 0) return;
  for (const k in KEYS) {
    const s = KEYS[k];
    at[k].updateRange.offset = dirtyA * s;
    at[k].updateRange.count = (dirtyB - dirtyA + 1) * s;
    at[k].needsUpdate = true;
  }
  dirtyA = 1e9;
  dirtyB = -1;
}
