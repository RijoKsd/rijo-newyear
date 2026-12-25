/* Mirror in the river, glow and final colours */
import * as THREE from 'three';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { state } from '../state.js';
import { TV, v3 } from '../utils/three.js';
import { NOISE } from '../shaders/noise.js';
import { SHORE, cam, gl2, renderer, scene } from '../scene/stage.js';
import { uAll, uTime } from '../scene/uniforms.js';
import { flush } from '../fireworks/sparks.js';

const opt = {
  type: THREE.HalfFloatType,
  format: THREE.RGBAFormat,
  minFilter: THREE.LinearFilter,
  magFilter: THREE.LinearFilter,
};

export const rtA = gl2
    ? new THREE.WebGLMultisampleRenderTarget(4, 4, opt)
    : new THREE.WebGLRenderTarget(4, 4, opt),
  rtB = new THREE.WebGLRenderTarget(4, 4, { ...opt, depthBuffer: false });
export const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.78, 0.7, 0.72);
bloom.separableBlurMaterials.forEach((m) => {
  m.fragmentShader = m.fragmentShader.replace(
    /float fSigma\s*=\s*float\(SIGMA\)/,
    'float fSigma = float(SIGMA) * .4',
  );
  m.needsUpdate = true;
}); /* a softer fall-off: no square edges round bright sparks */
const fq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)),
  fs = new THREE.Scene(),
  fc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
fq.frustumCulled = false;
fs.add(fq);
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export const uW = {
  tS: { value: rtA.texture },
  uInv: { value: new THREE.Matrix4() },
  uCam: { value: v3() },
  uShore: { value: 0.4 },
  uK: { value: 1 },
  uTime,
};

const waterM = new THREE.ShaderMaterial({
  depthTest: false,
  depthWrite: false,
  uniforms: uW,
  vertexShader: VS,
  fragmentShader: `varying vec2 v;uniform sampler2D tS;uniform mat4 uInv;uniform vec3 uCam;uniform float uShore,uK,uTime;
${NOISE}void main(){vec4 s=texture2D(tS,v);if(s.a>.995){gl_FragColor=vec4(min(s.rgb,4.),1.);return;}
 vec4 w=uInv*vec4(v*2.-1.,1.,1.);vec3 d=normalize(w.xyz/w.w-uCam);float t=uCam.y/max(-d.y,.004);vec2 p=uCam.xz+d.xz*t;
 float dn=max(uShore-v.y,0.),lt=log(t+1.);
 float a=n2(vec2(p.x*7./(t+4.)*1.6,lt*22.+uTime*.7))-.5,b=n2(vec2(p.x*17./(t+4.)+uTime*.2,lt*58.-uTime*1.1))-.5,c=n2(p*vec2(.5,1.4)+uTime*.5)-.5;
 float n=a*.62+b*.38+c*.25*smoothstep(60.,4.,t);
 vec3 r=vec3(0.);float ws=0.;for(int i=0;i<7;i++){float k=float(i)/6.;float y=uShore+.003+dn*uK*(.72+.62*k)*(1.+n*.55)+abs(b)*.012;float q=1.-smoothstep(.93,1.,y);float g=1.-abs(k-.45);
  r+=texture2D(tS,vec2(v.x+n*(.006+dn*.10)*(.6+k),min(y,.995))).rgb*q*g;ws+=g;}
 r/=ws;float fr=mix(.42,.86,smoothstep(.30,.0,dn));
 vec3 o=r*fr*vec3(.80,.95,1.)*(.86+n*.7)+vec3(.0012,.0065,.0095);gl_FragColor=vec4(min(s.rgb+o*(1.-s.a),4.),1.);}`,
});

export const uE = { tS: { value: rtB.texture }, uTime, uAll, uHit: { value: 0 } };
const endM = new THREE.ShaderMaterial({
  depthTest: false,
  depthWrite: false,
  uniforms: uE,
  vertexShader: VS,
  fragmentShader: `varying vec2 v;uniform sampler2D tS;uniform float uTime,uAll,uHit;void main(){vec3 c=max(texture2D(tS,v).rgb,0.)*uAll;c+=vec3(1.,.72,.42)*uHit;c*=1.08;
 c=mix(c,.60+.40*(1.-exp(-(c-.60)/.40)),step(.60,c));vec2 q=v-.5;c*=1.-dot(q,q)*.42;c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
 c+=(fract(sin(dot(gl_FragCoord.xy+fract(uTime)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.024;gl_FragColor=vec4(c,1.);}`,
});

const inv = new THREE.Matrix4();

export function render() {
  flush();
  renderer.setRenderTarget(rtA);
  renderer.render(scene, cam);
  inv.copy(cam.projectionMatrix).invert();
  uW.uInv.value.multiplyMatrices(cam.matrixWorld, inv);
  uW.uCam.value.copy(cam.position);
  TV.set(cam.position.x - Math.sin(state.yaw) * 128, 0, SHORE).project(cam);
  uW.uShore.value = TV.y * 0.5 + 0.5;
  fq.material = waterM;
  renderer.setRenderTarget(rtB);
  renderer.render(fs, fc);
  bloom.render(renderer, null, rtB, 0, false);
  fq.material = endM;
  renderer.setRenderTarget(null);
  renderer.render(fs, fc);
}
