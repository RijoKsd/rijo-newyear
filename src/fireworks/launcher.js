/* Small rockets on their way up */
import { mix } from '../utils/math.js';
import { R } from '../utils/random.js';
import { whoosh } from '../audio/effects.js';
import { GOLD } from './colours.js';
import { put } from './sparks.js';
import { shell } from './shells.js';

export const flying = [];

export function launch(x, y, z, s = 1, kind) {
  flying.push({
    x,
    y,
    z,
    s,
    kind,
    t: 0,
    d: R(0.85, 1.1),
    x0: x * R(0.55, 0.8) + R(-3, 3),
    w: R(0, 6),
  });
  whoosh(0.12);
}

export function stepRockets(dt) {
  for (let i = flying.length - 1; i >= 0; i--) {
    const r = flying[i];
    r.t += dt / r.d;
    const u = Math.min(1, r.t),
      e = 1 - (1 - u) ** 2;
    if (u >= 1) {
      flying.splice(i, 1);
      shell(r.x, r.y, r.z, r.s, r.kind);
      continue;
    }
    const x = mix(r.x0, r.x, e) + Math.sin(u * 14 + r.w) * 0.35,
      y = 3 + (r.y - 3) * e;
    for (let j = 0; j < 4; j++)
      put(
        x + R(-0.12, 0.12),
        y - j * 0.5,
        r.z,
        R(-0.6, 0.6),
        R(-5, -1),
        0,
        GOLD,
        j ? 0.7 : 0.95,
        R(0.25, 0.75),
        1.5,
        3,
        0,
        0,
        0.55,
      );
  }
}
