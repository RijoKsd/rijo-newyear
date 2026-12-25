/* Holding the fuse, tapping for fireworks and drawing in the sky */
import * as THREE from 'three';
import { state } from '../state.js';
import { $, body } from '../utils/dom.js';
import { TAU } from '../utils/math.js';
import { R } from '../utils/random.js';
import { buzz } from '../utils/haptics.js';
import { v3 } from '../utils/three.js';
import { ac, playing } from '../audio/music-box.js';
import { DIST, cam, cv } from '../scene/stage.js';
import { CREAM, GOLD } from '../fireworks/colours.js';
import { put } from '../fireworks/sparks.js';
import { launch } from '../fireworks/launcher.js';
import { FLY } from '../scene/camera.js';
import { ink } from '../fireworks/words.js';
import { drawTo, letGo } from '../fireworks/pen.js';
import { free } from '../show/finale.js';
import { press, release } from '../show/launch.js';

const ray = new THREE.Raycaster(),
  P2 = new THREE.Vector2(),
  hand = new Map();
const spot = (e, d = DIST) => {
  const r = cv.getBoundingClientRect();
  P2.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
  ray.setFromCamera(P2, cam);
  return ray.ray.at(d / Math.max(0.3, -ray.ray.direction.z), v3());
};

const isHold = (e) => e.key === ' ' || e.key === 'Enter';
$('hold').addEventListener('pointerdown', (e) => {
  try {
    $('hold').setPointerCapture(e.pointerId);
  } catch (x) {}
  press();
});

$('hold').addEventListener('keydown', (e) => {
  if (isHold(e)) {
    e.preventDefault();
    if (!e.repeat) press();
  }
});

$('hold').addEventListener('keyup', (e) => {
  if (isHold(e)) {
    e.preventDefault();
    release();
  }
});

$('hold').addEventListener('pointerup', release);
$('hold').addEventListener('pointercancel', release);
$('hold').addEventListener('blur', release);
cv.addEventListener('pointerdown', (e) => {
  try {
    cv.setPointerCapture(e.pointerId);
  } catch (x) {}
  if (state.sinceLaunch < 0) return press();
  if (state.sinceLaunch < FLY + 1) return;
  hand.set(e.pointerId, { x: e.clientX, y: e.clientY, h: 0, draw: false, p: spot(e) });
  state.idle = -5;
});

cv.addEventListener('pointermove', (e) => {
  const q = hand.get(e.pointerId);
  if (!q) return;
  if (!q.draw && Math.hypot(e.clientX - q.x, e.clientY - q.y) > 14) {
    q.draw = true;
    drawTo(q.p, true);
    state.penWait = 0;
    body.classList.add('quiet');
  }
  if (q.draw) {
    const all = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    (all.length ? all : [e]).forEach((k) => drawTo(spot(k)));
    state.idle = -5;
  }
  q.p = spot(e);
});

const up = (e) => {
  if (state.sinceLaunch < 0) return release();
  const q = hand.get(e.pointerId);
  if (!q) return;
  hand.delete(e.pointerId);
  if (ac && playing) ac.resume();
  state.idle = -5;
  if (q.draw) {
    state.penWait = 1.1;
    return;
  }
  const s = 0.55 + Math.min(q.h, 1.8) * 0.62,
    y = Math.max(q.p.y, 24);
  launch(
    q.p.x,
    y,
    q.p.z,
    s,
    q.h > 1.2 ? ['willow', 'palm', 'double'][(Math.random() * 3) | 0] : undefined,
  );
  buzz(12);
};

cv.addEventListener('pointerup', up);
cv.addEventListener('pointercancel', up);
cv.addEventListener('keydown', (e) => {
  if (isHold(e) && state.sinceLaunch > FLY && !e.repeat) {
    e.preventDefault();
    free(1);
  }
});

addEventListener('contextmenu', (e) => {
  if (!e.target.closest || !e.target.closest('a,input,output')) e.preventDefault();
});

export function stepHands(dt) {
  hand.forEach((q) => {
    q.h += dt;
    if (!q.draw && q.h > 0.16) {
      const k = Math.min(q.h, 1.8);
      for (let i = 0; i < 3 + k * 4; i++) {
        const a = Math.random() * TAU,
          v = R(3, 9) * (0.5 + k);
        put(
          q.p.x,
          q.p.y,
          q.p.z,
          Math.cos(a) * v,
          Math.sin(a) * v,
          0,
          Math.random() < 0.5 ? CREAM : GOLD,
          0.5 + k * 0.3,
          R(0.15, 0.45),
          3,
          4,
        );
      }
    }
  });
  if (state.penWait > 0 && ![...hand.values()].some((q) => q.draw) && (state.penWait -= dt) <= 0) {
    letGo();
    if (!ink.visible) body.classList.remove('quiet');
  }
}

export { hand };
