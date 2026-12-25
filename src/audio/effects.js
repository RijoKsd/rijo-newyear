/* Fuse, climb and bang, all made from noise */
import { ac, out, playing } from './music-box.js';

/* fuse, climb and bang, all made from noise */
let noise,
  hiss,
  bangs = 0;
const rush = () => {
  if (!noise) {
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const n = ac.createBufferSource();
  n.buffer = noise;
  n.loop = true;
  return n;
};

function blow(type, f0, f1, vol, dur, at = 0, q = 0.7, soft = 0.01) {
  if (!playing) return;
  const t = ac.currentTime + at,
    n = rush(),
    f = ac.createBiquadFilter(),
    g = ac.createGain();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + soft);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(f);
  f.connect(g);
  g.connect(out);
  n.start(t, Math.random());
  n.stop(t + dur + 0.05);
}

export function boom(v = 0.5) {
  if (!playing || bangs > 5) return;
  bangs++;
  setTimeout(() => bangs--, 350);
  const d = 0.12,
    t = ac.currentTime + d;
  blow('lowpass', 1100, 60, v * 1.1, 1.3, d);
  const o = ac.createOscillator(),
    g = ac.createGain();
  o.frequency.setValueAtTime(110, t);
  o.frequency.exponentialRampToValueAtTime(34, t + 0.5);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
  o.connect(g);
  g.connect(out);
  o.start(t);
  o.stop(t + 0.75);
}

export const whoosh = (v = 0.2, d = 1) => blow('bandpass', 420, 2600, v, d, 0, 1.4, d * 0.25);
export const crackle = () => {
  for (let i = 0; i < 16; i++)
    blow('highpass', 3200, 2600, 0.05 + Math.random() * 0.08, 0.04, 0.7 + Math.random() * 1.3);
};

export function fizz(on) {
  if (hiss) {
    try {
      hiss.stop();
    } catch (e) {}
    hiss = null;
  }
  if (!on || !playing) return;
  hiss = rush();
  const f = ac.createBiquadFilter(),
    g = ac.createGain();
  f.type = 'highpass';
  f.frequency.value = 3600;
  g.gain.setValueAtTime(0.03, ac.currentTime);
  g.gain.linearRampToValueAtTime(0.22, ac.currentTime + 1.9);
  hiss.connect(f);
  f.connect(g);
  g.connect(out);
  hiss.start();
}
