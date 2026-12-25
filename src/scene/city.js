/* The city across the river and the bridge */
import * as THREE from 'three';
import { rnd, rr } from '../utils/random.js';
import { C, v3 } from '../utils/three.js';
import { NOISE } from '../shaders/noise.js';
import { SHORE, scene } from './stage.js';
import { ADD, NF, uF, uFc, uLit, uPx, uTime } from './uniforms.js';

{
  const P = [],
    N = [],
    U = [],
    S = [],
    box = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(),
    v = v3();
  const add = (x, y, z, w, h, d, s, kind) => {
    const p = box.attributes.position,
      n = box.attributes.normal,
      u = box.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const f = (i / 6) | 0;
      P.push(x + p.getX(i) * w, y + (p.getY(i) + 0.5) * h, z + p.getZ(i) * d);
      N.push(n.getX(i), n.getY(i), n.getZ(i));
      U.push(u.getX(i) * (f < 2 ? d : w), u.getY(i) * h);
      S.push(s, f === 2 || f === 3 ? 0 : kind);
    }
  };
  const tip = [];
  for (let row = 0; row < 4; row++)
    for (let x = -230; x < 230;) {
      const w = rr(7, 15),
        z = SHORE - 8 - row * 15 - rr(0, 5),
        far = Math.abs(x) / 230;
      let h = (row ? rr(13, 26 + row * 7) : rr(7, 17)) * (1 - 0.35 * far);
      if (row > 1 && rnd() < 0.16) h *= 1.42;
      if (rnd() > 0.08) {
        const s = rnd() * 90,
          k = row > 0 && rnd() < 0.13 ? 2 : 1;
        add(x + w / 2, 0, z, w * 0.93, h, 11, s, k);
        if (h > 22 && rnd() < 0.7) {
          const t = rr(3, 7);
          add(x + w / 2, h, z, w * 0.6, t, 7, s + 1, k);
          h += t;
          if (rnd() < 0.6) {
            const m = rr(5, 10);
            add(x + w / 2, h, z, 0.35, m, 0.35, s, 0);
            tip.push(x + w / 2, h + m, z);
          }
        }
      }
      x += w + rr(-0.5, 2.4);
    }
  add(0, 0, SHORE - 4, 900, 1.3, 8, 0, 0); /* the river wall */
  const g = new THREE.BufferGeometry();
  [
    ['position', P, 3],
    ['normal', N, 3],
    ['uv', U, 2],
    ['aS', S, 2],
  ].forEach(([k, a, q]) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, q)));
  scene.add(
    new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: { uTime, uLit, uF, uFc },
        vertexShader:
          'attribute vec2 aS;varying vec2 u,s;varying vec3 n,w;void main(){u=uv;s=aS;n=normal;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec2 u,s;varying vec3 n,w;uniform float uTime,uLit;uniform vec4 uF[${NF}];uniform vec3 uFc[${NF}];
${NOISE}void main(){float hz=clamp((-w.z-130.)/60.,0.,1.);
 vec3 c=mix(vec3(.0045,.012,.018),vec3(.012,.036,.047),hz)*(.55+.45*n.z)+vec3(.05,.018,.006)*exp(-w.y*.13)*(.25+uLit);
 for(int i=0;i<${NF};i++)c+=uFc[i]*uF[i].w*(.003+.017*max(dot(n,uF[i].xyz*vec3(1.,1.,-1.)),0.))*(.4+w.y*.03);
 if(s.y>.5){vec2 g=u/vec2(1.55,2.3),id=floor(g),f=fract(g);float r=h2(id+floor(s.x*7.)),pane=step(.2,f.x)*step(f.x,.8)*step(.24,f.y)*step(f.y,.78);
  float here=smoothstep(0.,16.,uLit*175.-abs(w.x)-r*14.);float on=step(1.-(.10+.46*here),r);
  vec3 tint=h1(id.x*3.1+id.y+s.x)<.78?vec3(1.,.56,.20):vec3(.55,.85,1.);
  vec3 l=tint*on*(.32+.75*h1(r*9.+s.x));
  if(s.y>1.5){float a=u.y*.22-uTime*1.6+s.x;l=mix(l,(.5+.5*cos(a+vec3(0.,2.1,4.2)))*vec3(1.1,.5,.75),here*.9);}
  c+=l*pane*(.8-.35*hz);}
 gl_FragColor=vec4(c,1.);}`,
      }),
    ),
  );

  /* bridge: two towers, cables hung with lights, cars going over */
  const bz = SHORE + 3,
    T = 21,
    dk = 8.5,
    top = 25,
    stone = new THREE.MeshBasicMaterial({ color: C('#13303c') }),
    L = [];
  const beam = (x, y, w, h, d) => {
    const m = new THREE.Mesh(box, stone);
    m.scale.set(w, h, d);
    m.position.set(x, y, bz);
    scene.add(m);
  };
  beam(0, dk, 400, 0.9, 3.4);
  [-3, -1, 1, 3].forEach((i) => {
    const x = i * T;
    [-1, 1].forEach((s) => beam(x + s * 1.15, top / 2, 0.8, top, 1.6));
    beam(x, top, 3.4, 0.8, 2);
    beam(x, top * 0.66, 3, 0.7, 1.4);
    L.push([x, top + 1.1, 2, 1]);
  });
  const cable = (x) => {
    const k = ((x + T) / (2 * T)) % 1,
      u = (k + 1) % 1;
    return dk + 2 + (top - dk - 2) * (2 * u - 1) ** 2;
  };
  const pts = [];
  for (let x = -T * 5; x <= T * 5; x += 0.7) {
    const y = cable(x);
    pts.push(v3(x, y, bz + 1.7));
    L.push([x, y, 0.55, 0]);
  }
  scene.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: C('#1d4050') }),
    ),
  );
  const hang = [];
  for (let x = -T * 5; x <= T * 5; x += 2.1)
    hang.push(v3(x, dk, bz + 1.7), v3(x, cable(x), bz + 1.7));
  scene.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(hang),
      new THREE.LineBasicMaterial({ color: C('#17333f') }),
    ),
  );
  for (let i = 0; i < 46; i++) L.push([rnd() * 200, dk + 0.95, 1, 2 + (i % 2)]);
  for (let i = 0; i < tip.length; i += 3) L.push([tip[i], tip[i + 1], 0.9, 4, tip[i + 2]]);
  const lg = new THREE.BufferGeometry();
  lg.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      L.flatMap((l) => [l[0], l[1], l[4] || bz + 1.9]),
      3,
    ),
  );
  lg.setAttribute(
    'aS',
    new THREE.Float32BufferAttribute(
      L.flatMap((l) => [l[2], l[3]]),
      2,
    ),
  );
  const lp = new THREE.Points(
    lg,
    new THREE.ShaderMaterial({
      ...ADD,
      uniforms: { uTime, uLit, uPx },
      vertexShader: `attribute vec2 aS;uniform float uTime,uLit,uPx;varying vec3 c;void main(){vec3 p=position;float k=aS.y,on=smoothstep(0.,16.,uLit*175.-abs(p.x));
   if(k<.5)c=vec3(1.,.66,.26)*(.12+on*(.9+.5*sin(p.x*.5-uTime*2.4)));else if(k<1.5)c=vec3(1.,.8,.5)*(.4+on);
   else if(k<3.5){float s=k<2.5?1.:-1.;p.x=mod(p.x+s*uTime*7.,200.)-100.;p.z+=s*.5;c=k<2.5?vec3(1.,.85,.6):vec3(1.,.10,.05);}else c=vec3(1.,.09,.05)*(.25+.75*step(.5,fract(uTime*.6+p.x*.13)));
   vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=max(aS.x*3.2*uPx/-m.z,2.);}`,
      fragmentShader:
        'varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*(exp(-r*r*7.)*1.5),1.-smoothstep(.8,1.,r));}',
    }),
  );
  lp.frustumCulled = false;
  scene.add(lp);
}
