/* Where the camera looks, from the pier up to the sky */
import * as THREE from 'three';
import { state } from '../state.js';
import { still } from '../utils/dom.js';
import { mix, smooth } from '../utils/math.js';
import { TV, v3 } from '../utils/three.js';
import { DIST, cam } from './stage.js';
import { uW } from '../render/pipeline.js';

const qEnd = new THREE.Quaternion(),
  E = new THREE.Euler(0, 0, 0, 'YXZ'),
  HV = 0.275;
const tanV = () => Math.tan((cam.fov * Math.PI) / 360),
  pitchEnd = () => Math.atan((1 - 2 * HV) * tanV()),
  CY = 7;
export const aimPoint = (v, u = 0.5, d = DIST) => {
  const h = tanV();
  return v3((u * 2 - 1) * h * cam.aspect * d, (v * 2 - 1) * h * d, -d)
    .applyQuaternion(qEnd)
    .add(v3(0, CY, 0));
};

export const FLY = 2.9,
  B0 = v3(),
  rp = v3();

export function aim(dt) {
  const s = state.sinceLaunch < 0 ? 0 : state.sinceLaunch,
    e = smooth(0.35, 3.2, s),
    wide = cam.aspect > 1.2;
  let p0 = Math.atan((wide ? 0.04 : -0.02) * tanV()) + (1.72 - 1.95) / 4.5,
    y0 = wide ? Math.atan(0.3 * tanV() * cam.aspect) : 0;
  let p = mix(p0, pitchEnd(), e);
  if (state.sinceLaunch >= 0 && state.sinceLaunch < FLY) {
    TV.copy(rp).sub(cam.position);
    const el = Math.atan2(TV.y, Math.hypot(TV.x, TV.z));
    p = Math.max(
      p,
      Math.min(el - 0.1, 1.0) * smooth(0.1, 0.8, s) * (1 - smooth(1.7, FLY, s)) +
        p * (1 - smooth(0.1, 0.8, s) * (1 - smooth(1.7, FLY, s))),
    );
  }
  state.yaw = y0 * (1 - smooth(0.2, 1.8, s));
  cam.position.set(Math.sin(state.time * 0.4) * 0.03, mix(1.95, CY, smooth(0.6, 3.4, s)), 0);
  state.cameraShake *= Math.exp(-3.4 * dt);
  const k = still ? 0 : state.cameraShake + state.fuse * 0.0035 * (state.holding ? 1 : 0);
  cam.rotation.set(
    p + (Math.random() - 0.5) * k,
    state.yaw + (Math.random() - 0.5) * k + Math.sin(state.time * 0.23) * 0.008,
    0,
    'YXZ',
  );
  cam.updateMatrixWorld();
  uW.uK.value = mix(1, 1.75, e);
}

export { qEnd, E, tanV, pitchEnd };
