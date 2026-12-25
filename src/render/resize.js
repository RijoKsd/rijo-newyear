/* Keeps the picture the size of the window */
import { state } from '../state.js';
import { cam, cv, renderer } from '../scene/stage.js';
import { uPx } from '../scene/uniforms.js';
import { bloom, rtA, rtB } from './pipeline.js';
import { E, pitchEnd, qEnd, tanV } from '../scene/camera.js';

export function size() {
  const W = cv.clientWidth || innerWidth,
    H = cv.clientHeight || innerHeight;
  renderer.setPixelRatio(state.pixelRatio);
  renderer.setSize(W, H, false);
  const w = (W * state.pixelRatio) | 0,
    h = (H * state.pixelRatio) | 0;
  rtA.setSize(w, h);
  rtB.setSize(w, h);
  bloom.setSize(w >> 1, h >> 1);
  cam.aspect = W / H;
  cam.fov = cam.aspect < 1 ? 60 : 44;
  cam.updateProjectionMatrix();
  uPx.value = h / 2 / tanV();
  qEnd.setFromEuler(E.set(pitchEnd(), 0, 0));
}

new ResizeObserver(size).observe(cv);
size();
