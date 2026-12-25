/* Side rockets, the finale and midnight */
import { WISHES } from '../config.js';
import { state } from '../state.js';
import { $, phone } from '../utils/dom.js';
import { R } from '../utils/random.js';
import { newYear } from '../utils/clock.js';
import { bong, music } from '../audio/music-box.js';
import { setNames } from '../ui/names.js';
import { launch } from '../fireworks/launcher.js';
import { aimPoint } from '../scene/camera.js';

export const wishText = () => {
  const own = state.wishCount === 0 && state.theirWish;
  return own || WISHES[state.wishCount % WISHES.length];
};

export const side = () => {
  const u = Math.random() < 0.5 ? R(0.1, 0.28) : R(0.72, 0.9),
    p = aimPoint(R(0.42, 0.52), u, R(135, 165));
  launch(p.x, p.y, p.z, R(0.45, 0.62));
};

export const free = (s, kind) => {
  const p = aimPoint(R(0.46, 0.88), R(0.1, 0.9), R(130, 180));
  launch(p.x, p.y, p.z, s || R(0.6, 1.15), kind);
};

export function barrage(n, secs) {
  for (let i = 0; i < n; i++) state.show.push([(i / n) * secs + R(0, 0.15), () => free()]);
}

export function finale() {
  state.idle = -15;
  state.quietFor = 13.5;
  if (state.lanternAge >= 0) state.lanternAge = Math.max(state.lanternAge, 7.5);
  music(true);
  const n = phone ? 28 : 38;
  for (let i = 0; i < n; i++) state.show.push([7 * (i / n) ** 0.85, () => free(R(0.75, 1.4))]);
  [0, 1, 2, 3, 4].forEach((i) =>
    state.show.push([
      6.5 + i * 0.14,
      () => {
        const p = aimPoint(0.62, 0.1 + i * 0.2);
        launch(p.x, p.y, p.z, 0.95, 'willow');
      },
    ]),
  );
  state.show.push([
    8.9,
    () => {
      state.words.push([String(newYear()), 4.4, true]);
    },
  ]);
}

state.onMidnight = () => {
  setNames(state.toName, state.byName, state.theirWish);
  if (!state.opened) return;
  [0, 1, 2, 3].forEach(bong);
  $('hint').textContent = 'Happy New Year!';
  state.words = [[String(newYear()), 5, true]];
  finale();
};
