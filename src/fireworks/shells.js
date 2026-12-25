/* The kinds of burst: peony, willow, ring, heart and more */
import { phone } from '../utils/dom.js';
import { TAU } from '../utils/math.js';
import { R } from '../utils/random.js';
import { TV } from '../utils/three.js';
import { boom, crackle } from '../audio/effects.js';
import { cam } from '../scene/stage.js';
import { NF, uF, uFc } from '../scene/uniforms.js';
import { CREAM, GOLD, PAL, pick } from './colours.js';
import { put } from './sparks.js';

let nf = 0;

export function flash(x, y, z, c, k) {
  const i = (nf = (nf + 1) % NF);
  TV.set(x, y, z).sub(cam.position).normalize();
  uF.value[i].set(TV.x, TV.y, TV.z, k);
  uFc.value[i].set(c.r, c.g, c.b);
}

/* one star with its tail: the same path, drawn a little later each time */
function star(x, y, z, vx, vy, vz, c, size, life, drag, g, tw, tail, gap) {
  for (let j = 0; j < tail; j++)
    put(
      x,
      y,
      z,
      vx,
      vy,
      vz,
      c,
      size * (1 - (j / tail) * 0.72),
      life,
      drag,
      g,
      j ? 0 : tw,
      j * gap,
      j ? 0.75 * (1 - j / tail) : 1,
    );
}

export function shell(x, y, z, s = 1, kind) {
  kind =
    kind ||
    ['peony', 'peony', 'willow', 'ring', 'crackle', 'palm', 'double', 'heart'][
      (Math.random() * 8) | 0
    ];
  const c = pick(),
    c2 = pick(),
    q = phone ? 0.72 : 1,
    d = (vx, vy, vz, col, o = {}) =>
      star(
        x,
        y,
        z,
        vx * (o.push || 1.75),
        vy * (o.push || 1.75),
        vz * (o.push || 1.75),
        col,
        (o.size || 0.95) * (0.7 + 0.3 * s),
        (o.life || 1.9) * (0.8 + 0.2 * s),
        o.drag || 2.1,
        o.g || 8,
        o.tw || 0,
        o.tail || 7,
        o.gap || 0.032,
      );
  const ball = (n, v, col, o) => {
    for (let i = 0; i < n; i++) {
      const u = 1 - (2 * (i + 0.5)) / n,
        w = Math.sqrt(1 - u * u),
        a = i * 2.39996 + Math.random() * 0.2,
        r = v * R(0.93, 1.05);
      d(
        Math.cos(a) * w * r,
        u * r,
        Math.sin(a) * w * r,
        typeof col === 'function' ? col(i) : col,
        o,
      );
    }
  };
  if (kind === 'peony') ball((110 * q * Math.sqrt(s)) | 0, 27 * s, (i) => (i % 5 ? c : CREAM));
  if (kind === 'double') {
    ball((80 * q) | 0, 28 * s, c);
    ball((40 * q) | 0, 13 * s, c2, { size: 1.1 });
  }
  if (kind === 'willow')
    ball((74 * q * Math.sqrt(s)) | 0, 23 * s, GOLD, {
      life: 3.8,
      tail: 12,
      gap: 0.06,
      g: 12,
      size: 0.8,
      tw: 0.6,
    });
  if (kind === 'crackle')
    ball((100 * q) | 0, 24 * s, (i) => (i % 2 ? CREAM : GOLD), { life: 2.6, tw: 1, tail: 3 });
  if (kind === 'palm')
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * TAU,
        v = R(19, 27) * s;
      for (let k = 0; k < 3; k++)
        d(
          Math.cos(a) * v * 0.8 + R(-1, 1),
          R(8, 16) * s,
          Math.sin(a) * v * 0.8 + R(-1, 1),
          k ? GOLD : c,
          { life: 2.8, tail: 13, gap: 0.042, size: 1.2, g: 15 },
        );
    }
  if (kind === 'ring') {
    const t = R(-0.7, 0.7),
      n = (54 * q) | 0;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        X = Math.cos(a),
        Y = Math.sin(a) * 0.42;
      d(
        (X * Math.cos(t) - Y * Math.sin(t)) * 29 * s,
        (X * Math.sin(t) + Y * Math.cos(t)) * 29 * s,
        Math.sin(a) * 20 * s,
        c,
        { tail: 4 },
      );
    }
    ball((40 * q) | 0, 13 * s, c2);
  }
  if (kind === 'heart') {
    const n = (78 * q) | 0;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        X = 16 * Math.sin(a) ** 3,
        Y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
      d(X * 1.55 * s, (Y + 2) * 1.55 * s, R(-1, 1), PAL[3], {
        tail: 5,
        g: 4,
        life: 2.2,
        size: 1.1,
      });
    }
  }
  put(x, y, z, 0, 0, 0, CREAM, 17 * s, 0.22, 1, 0, 0, 0, 1.6);
  for (let i = 0; i < 4; i++)
    put(
      x + R(-8, 8) * s,
      y + R(-6, 6) * s,
      z,
      R(-2, 2),
      R(-1, 1),
      0,
      kind === 'willow' ? GOLD : c,
      R(20, 30) * s,
      3,
      0.8,
      0.4,
      -1,
      0.1,
    );
  flash(x, y, z, kind === 'willow' ? GOLD : c, 1.1 * s);
  boom(0.5 * Math.min(s, 1.6));
  if (kind === 'crackle' || kind === 'willow') crackle();
}
