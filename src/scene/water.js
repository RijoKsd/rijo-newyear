/* Marks where the river is. The mirror is added in render/pipeline.js */
import * as THREE from 'three';
import { scene } from './stage.js';

{
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(2400, 1200),
    new THREE.ShaderMaterial({
      vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'void main(){gl_FragColor=vec4(0.);}',
    }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.z = -560;
  scene.add(m);
}
