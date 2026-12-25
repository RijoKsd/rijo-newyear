/* Night sky, clouds and stars */
import * as THREE from 'three';
import { NOISE } from '../shaders/noise.js';
import { scene } from './stage.js';
import { NF, uF, uFc, uLit, uTime } from './uniforms.js';

{
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(900, 40, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { uTime, uF, uFc, uLit },
      vertexShader:
        'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform float uTime,uLit;uniform vec4 uF[${NF}];uniform vec3 uFc[${NF}];
${NOISE}void main(){vec3 v=normalize(d);float h=max(v.y,0.);
 vec3 c=mix(vec3(.030,.105,.135),vec3(.006,.030,.052),smoothstep(0.,.34,h));c=mix(c,vec3(.0012,.0065,.016),smoothstep(.25,.85,h));
 c+=vec3(.55,.17,.055)*exp(-h*11.)*(.16+.30*uLit)*(.55+.45*smoothstep(.75,0.,abs(v.x)));
 vec2 q=v.xz/(v.y+.22);float cl=smoothstep(.42,.86,fbm(q*1.5+vec2(uTime*.006,2.)))*smoothstep(.02,.16,h);
 vec3 g=vec3(q*46.,0.);vec2 id=floor(g.xy),f=fract(g.xy)-.5;float r=h2(id);
 float st=smoothstep(.13,.0,length(f-(vec2(h2(id+3.7),h2(id+9.1))-.5)*.6))*step(.86,r)*(r-.8)*5.;
 c+=vec3(.85,.94,1.)*st*(1.-cl)*smoothstep(.06,.3,h)*(.55+.45*sin(uTime*1.7+r*600.))*.8;
 c=mix(c,vec3(.010,.032,.045)+vec3(.035,.016,.010)*uLit*exp(-h*4.),cl*.62);
 for(int i=0;i<${NF};i++){float a=max(dot(v,uF[i].xyz),0.);c+=uFc[i]*uF[i].w*(pow(a,90.)*.16+pow(a,9.)*(.014+.085*cl));}
 gl_FragColor=vec4(c,1.);}`,
    }),
  );
  m.renderOrder = -10;
  m.frustumCulled = false;
  scene.add(m);
}
