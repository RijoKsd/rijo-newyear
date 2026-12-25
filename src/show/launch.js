/* The fuse, the big rocket and what follows it */
import { state } from '../state.js';
import { $, body, still } from '../utils/dom.js';
import { TAU, mix, smooth } from '../utils/math.js';
import { R } from '../utils/random.js';
import { newYear } from '../utils/clock.js';
import { buzz } from '../utils/haptics.js';
import { TV2, v3 } from '../utils/three.js';
import { ac, chime, music, playing } from '../audio/music-box.js';
import { boom, fizz, whoosh } from '../audio/effects.js';
import { cam } from '../scene/stage.js';
import { uLit } from '../scene/uniforms.js';
import { DECK, RZ, fuseCurve, fuseL, fuseMat, near, rocket } from '../scene/pier.js';
import { CREAM, GOLD } from '../fireworks/colours.js';
import { put } from '../fireworks/sparks.js';
import { flash, shell } from '../fireworks/shells.js';
import { flying } from '../fireworks/launcher.js';
import { uE } from '../render/pipeline.js';
import { B0, FLY, aimPoint, rp } from '../scene/camera.js';
import { ink } from '../fireworks/words.js';
import { lan, sendWish } from '../scene/lanterns.js';
import { barrage, side, wishText } from './finale.js';

export const say = (s) => {
  if ($('htext').textContent !== s) $('htext').textContent = s;
};

export const FIRST_WORDS = 'Hold to light the fuse';

export function press() {
  if (state.sinceLaunch >= 0 || $('hold').disabled) return;
  state.holding = true;
  music(true);
  fizz(true);
  $('hold').classList.add('lit');
  if (!state.ready) say('Keep holding');
}

export function release() {
  if (!state.holding) return;
  state.holding = false;
  fizz(false);
  $('hold').classList.remove('lit');
  if (ac && playing) ac.resume();
  if (state.sinceLaunch >= 0) return;
  if (!state.ready) return say('Hold a little longer');
  go();
}

function go() {
  music(true);
  state.sinceLaunch = 0;
  B0.copy(aimPoint(cam.aspect > 1 ? 0.69 : 0.6));
  rp.copy(rocket.position);
  body.classList.remove('closed');
  rocket.tag.visible = false;
  whoosh(0.55, 2.6);
  buzz([30, 20, 60, 20, 90]);
  state.cameraShake = 0.05;
  $('hold').classList.remove('ready');
  $('said').textContent = 'The rocket is going up';
  dispatchEvent(new Event('giftopen'));
}

export function again() {
  state.sinceLaunch = -1;
  state.fuse = 0;
  state.ready = state.holding = state.opened = false;
  state.words = [];
  state.show = [];
  state.quietFor = 0;
  flying.length = 0;
  ink.visible = lan.visible = false;
  state.lanternAge = -1;
  uLit.value = 0;
  near.visible = true;
  rocket.visible = rocket.tag.visible = true;
  rocket.position.set(0, DECK + 1.3, RZ);
  rocket.rotation.set(0, 0, 0);
  fuseMat.uniforms.uB.value = 0;
  say(FIRST_WORDS);
  $('hold').style.setProperty('--f', 0);
  $('hold').classList.remove('ready', 'lit');
  body.className = 'closed quiet nodock';
  $('hold').focus({ preventScroll: true });
}

export function stepFuse(dt) {
  if (state.sinceLaunch < 0) {
    if (state.holding && state.fuse < 1) {
      state.fuse = Math.min(1, state.fuse + dt / 1.9);
      $('hold').style.setProperty('--f', state.fuse.toFixed(3));
      if (Math.random() < dt * 9) buzz(12);
      if (state.fuse >= 1) {
        state.ready = true;
        $('hold').classList.add('ready');
        say('Now let go!');
        buzz([40, 30, 40]);
        chime('D6', 'G6');
      }
    }
    fuseMat.uniforms.uB.value = state.fuse;
    const on = state.fuse > 0;
    if (on) {
      fuseCurve.getPointAt(1 - state.fuse * 0.995, TV2).add(rocket.position);
      fuseL.position.copy(TV2).add(v3(0.05, 0.05, 0.15));
      fuseL.intensity = (state.holding || state.ready ? 3.4 : 1) * R(0.6, 1.2);
      const n = state.holding || state.ready ? 9 : 2;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * TAU,
          v = R(0.3, 2.1);
        put(
          TV2.x,
          TV2.y,
          TV2.z,
          Math.cos(a) * v,
          Math.sin(a) * v + 0.4,
          R(-1, 1),
          Math.random() < 0.6 ? CREAM : GOLD,
          R(0.012, 0.035),
          R(0.15, 0.5),
          2.5,
          5,
        );
      }
      put(TV2.x, TV2.y, TV2.z, 0, 0, 0, CREAM, 0.13, 0.07, 1, 0);
    }
    rocket.rotation.z = still
      ? 0
      : state.ready
        ? Math.sin(state.time * 60) * 0.012
        : Math.sin(state.time * 1.3) * 0.006;
    rocket.tag.rotation.z = Math.sin(state.time * 1.5) * 0.07;
    return;
  }
  const was = state.sinceLaunch;
  state.sinceLaunch += dt;
  const s = state.sinceLaunch;
  if (s < FLY) {
    /* the long climb */
    const u = s / FLY,
      y = u * u * (1.6 - 0.6 * u),
      q = smooth(0.12, 1, u);
    rp.set(
      mix(0, B0.x, q) + Math.sin(u * 17) * 0.5 * u,
      mix(DECK + 1.3, B0.y, y),
      mix(RZ, B0.z, q * q),
    );
    rocket.position.copy(rp);
    rocket.rotation.set(-0.5 * smooth(0.1, 0.5, u), state.time * 5, Math.sin(u * 17) * 0.05);
    const d = rp.distanceTo(cam.position),
      k = Math.max(d * 0.011, 0.05),
      n = Math.min(16, Math.ceil(dt * 700));
    fuseL.position.copy(rp);
    fuseL.intensity = 6 * (1 - u);
    state.cameraShake = Math.max(state.cameraShake, 0.022 * (1 - u));
    for (let i = 0; i < n; i++) {
      const b = i / n;
      put(
        rp.x + R(-0.3, 0.3) * k,
        rp.y - b * d * 0.05 - 0.06,
        rp.z + R(-0.3, 0.3) * k,
        R(-3, 3) * k,
        -R(6, 22) * k,
        R(-3, 3) * k,
        Math.random() < 0.4 ? CREAM : GOLD,
        k * R(0.5, 1.5),
        R(0.3, 1.1),
        1.6,
        6 * k,
      );
    }
    if (s < 0.5)
      for (let i = 0; i < 2; i++)
        put(
          R(-0.2, 0.2),
          DECK + 1.1,
          RZ,
          R(-1, 1),
          R(-0.2, 0.6),
          R(-0.3, 0.6),
          GOLD,
          R(0.5, 1),
          1.6,
          2,
          -0.2,
          -1,
        );
  }
  if (was < FLY && s >= FLY) {
    rocket.visible = false;
    near.visible = false;
    fuseL.intensity = 0;
    const { x, y, z } = B0;
    uE.uHit.value = 0.85;
    state.cameraShake = 0.05;
    shell(x, y, z, 1.9, 'peony');
    shell(x, y, z, 1.45, 'willow');
    shell(x, y, z, 1.15, 'crackle');
    flash(x, y, z, CREAM, 5);
    boom(1.6);
    buzz([120, 40, 200]);
    state.words = state.toName
      ? [
          [state.toName, 5],
          [String(newYear()), 4.2, true],
        ]
      : [
          ['Happy New Year', 5],
          [String(newYear()), 4.2, true],
        ];
  }
  if (s > FLY) uLit.value = Math.min(1, uLit.value + dt * 0.42);
  const cue = (at, f) => {
    if (was < at && s >= at) f();
  };
  cue(FLY + 3, () => {
    body.classList.remove('nodock');
  });
  cue(FLY + 2.2, () => side());
  cue(FLY + 3.4, () => side());
  cue(FLY + 6.7, () => {
    side();
    side();
  });
  cue(FLY + 9, () => side());
  cue(FLY + 13.6, () => {
    state.opened = true;
    barrage(9, 3.2);
  });
  cue(FLY + 17.6, () => sendWish(wishText()));
}
