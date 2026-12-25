/* Only with `npm run dev`: drive the show from the browser console, for example dev.step(60) */
import './experience.js';
import { state } from './state.js';
import { renderer } from './scene/stage.js';
import { rocket } from './scene/pier.js';
import { shell } from './fireworks/shells.js';
import { render } from './render/pipeline.js';
import { press, release } from './show/launch.js';
import { finale } from './show/finale.js';
import { tickFrame } from './loop.js';

window.dev = {
  state,
  renderer,
  rocket,
  shell,
  press,
  release,
  finale,
  render,
  step(frames = 1, seconds = 1 / 30) {
    for (let i = 0; i < frames; i++) tickFrame(seconds);
    render();
  },
};
