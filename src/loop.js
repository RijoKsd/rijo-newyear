/* Runs every frame */
import { state } from './state.js';
import { $, still } from './utils/dom.js';
import { clamp } from './utils/math.js';
import { R } from './utils/random.js';
import { newYear } from './utils/clock.js';
import { cam, cv, renderer, scene } from './scene/stage.js';
import { NF, uAll, uF, uTime } from './scene/uniforms.js';
import { lamp, lampL, near, rocket } from './scene/pier.js';
import { stepRockets } from './fireworks/launcher.js';
import { render, uE } from './render/pipeline.js';
import { aim } from './scene/camera.js';
import { ink, stepInk, uI } from './fireworks/words.js';
import { stepLantern } from './scene/lanterns.js';
import { size } from './render/resize.js';
import { free } from './show/finale.js';
import { FIRST_WORDS, say, stepFuse } from './show/launch.js';
import { hand, stepHands } from './ui/fingers.js';

let last = performance.now(),
  slow = 0,
  frames = 0;

export function tickFrame(dt, real = dt) {
  /* the fuse burns in real time, even on a slow phone */
  state.time += dt;
  uTime.value = state.time;
  stepFuse(state.sinceLaunch < 0 ? Math.min(real, 0.6) : dt);
  stepHands(dt);
  aim(dt);
  stepRockets(dt);
  stepInk(dt);
  stepLantern(dt);
  for (let i = state.show.length - 1; i >= 0; i--)
    if ((state.show[i][0] -= dt) <= 0) state.show.splice(i, 1)[0][1]();
  if (state.opened && !still && (state.idle += dt) > 0) {
    state.idle = -R(1.5, 3.4);
    if (!ink.visible && !hand.size) free(R(0.55, 0.95));
  }
  for (let i = 0; i < NF; i++) uF.value[i].w *= Math.exp(-2.7 * dt);
  uE.uHit.value *= Math.exp(-7 * dt);
  uAll.value +=
    ((ink.visible && uI.uT.value > 0.8 && uI.uT.value < uI.uEnd.value ? 0.86 : 1) - uAll.value) *
    Math.min(1, dt * 3);
  if (near.visible) {
    const f = 1 + 0.1 * Math.sin(state.time * 9) * Math.sin(state.time * 5.3);
    lampL.intensity = 5.2 * f;
    lamp.flame.scale.y = 1.9 * f;
  }
}

function frame(n) {
  requestAnimationFrame(frame);
  const raw = (n - last) / 1000;
  last = n;
  const dt = clamp(raw, 0, 0.05);
  if (document.hidden) return;
  tickFrame(dt, raw);
  render();
  if (!cv.classList.contains('on')) cv.classList.add('on');
  if (raw < 0.2 && ++frames > 40) {
    slow = slow * 0.96 + raw * 0.04;
    if (slow > 0.027 && state.pixelRatio > 0.8 && frames > 100) {
      state.pixelRatio = Math.max(0.8, state.pixelRatio * 0.85);
      frames = 0;
      slow = 0;
      size();
    }
  }
}

document.fonts
  .load('80px "Kaushan Script"')
  .catch(() => {})
  .then(() => {
    state.onNames();
    const y = rocket.year.image,
      x = y.getContext('2d');
    x.clearRect(0, 0, 512, 256);
    x.fillText(newYear(), 256, 190);
    rocket.year.needsUpdate = true;
    try {
      /* no stutter at the first bang */ renderer.compile(scene, cam);
    } catch (e) {}
    $('hold').disabled = false;
    say(FIRST_WORDS);
  });
requestAnimationFrame(frame);
