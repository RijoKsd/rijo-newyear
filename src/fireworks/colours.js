/* Firework colours */
import { C } from '../utils/three.js';

export const PAL = [
    '#ffb13b',
    '#ff5a36',
    '#35e0c0',
    '#ff4f8b',
    '#6ac8ff',
    '#c8ff6a',
    '#b48cff',
  ].map((h) => C(h, 1.55)),
  GOLD = C('#ffa52e', 1.6),
  CREAM = C('#fff0cf', 1.35),
  pick = () => PAL[(Math.random() * PAL.length) | 0];
