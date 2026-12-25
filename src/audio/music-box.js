/* Music box: plays the songs and the small chimes */
import { $ } from '../utils/dom.js';

const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const freq = (n) => {
  const m = /([A-G])(#?)(\d)/.exec(n);
  return 440 * 2 ** ((N[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12 - 9) / 12);
};

const CH = {
  C: 'C3 E4 G4',
  F: 'F3 A3 C4',
  G: 'G3 B3 D4',
  D: 'D3 F#3 A3',
  A: 'A3 C#4 E4',
  B: 'B3 D#4 F#4',
  e: 'E3 G3 B3',
};

const SONGS = [
  {
    bpm: 104,
    bar: 4,
    pick: 1,
    ch: 'GDGCGDCGGDGCGDCG',
    n: 'D4 1 G4 1.5 G4 .5 G4 1 B4 1 A4 1.5 G4 .5 A4 1 B4 1 G4 1.5 G4 .5 B4 1 D5 1 E5 3 E5 1 D5 1.5 B4 .5 B4 1 G4 1 A4 1.5 G4 .5 A4 1 B4 1 G4 1.5 E4 .5 E4 1 D4 1 G4 3 E5 1 D5 1.5 B4 .5 B4 1 G4 1 A4 1.5 G4 .5 A4 1 E5 1 D5 1.5 B4 .5 B4 1 D5 1 E5 3 E5 1 D5 1.5 B4 .5 B4 1 G4 1 A4 1.5 G4 .5 A4 1 B4 1 G4 1.5 E4 .5 E4 1 D4 1 G4 3 - 3',
  },
  {
    bpm: 126,
    bar: 4,
    pick: 0,
    ch: 'GDGDGDGGDDDDGDGG',
    n: 'B4 1 B4 1 C5 1 D5 1 D5 1 C5 1 B4 1 A4 1 G4 1 G4 1 A4 1 B4 1 B4 1.5 A4 .5 A4 2 B4 1 B4 1 C5 1 D5 1 D5 1 C5 1 B4 1 A4 1 G4 1 G4 1 A4 1 B4 1 A4 1.5 G4 .5 G4 2 A4 1 A4 1 B4 1 G4 1 A4 1 B4 .5 C5 .5 B4 1 G4 1 A4 1 B4 .5 C5 .5 B4 1 A4 1 G4 1 A4 1 D4 2 B4 1 B4 1 C5 1 D5 1 D5 1 C5 1 B4 1 A4 1 G4 1 G4 1 A4 1 B4 1 A4 1.5 G4 .5 G4 2 - 3',
  },
];
let ac,
  out,
  playing = false,
  song = 0,
  queue = [],
  endAt = 0;

function audio() {
  if (ac) return;
  ac = new (window.AudioContext || window.webkitAudioContext)();
  out = ac.createGain();
  out.gain.value = 0.5;
  const len = ac.sampleRate * 2.4,
    ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const b = ir.getChannelData(c);
    for (let i = 0; i < len; i++) b[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
  }
  const rev = ac.createConvolver(),
    wet = ac.createGain();
  rev.buffer = ir;
  wet.gain.value = 0.3;
  out.connect(ac.destination);
  out.connect(rev);
  rev.connect(wet);
  wet.connect(ac.destination);
}

function ping(f, t, vol, dur = 1.8) {
  [
    [1, 1],
    [2, 0.28],
    [4.07, 0.16],
    [6.8, 0.05],
  ].forEach(([k, g]) => {
    const o = ac.createOscillator(),
      a = ac.createGain();
    o.frequency.value = f * k;
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(vol * g, t + 0.004);
    a.gain.exponentialRampToValueAtTime(0.0001, t + dur / (1 + k * 0.22));
    o.connect(a);
    a.connect(out);
    o.start(t);
    o.stop(t + dur);
  });
}

function load(t) {
  const s = SONGS[song++ % SONGS.length],
    b = 60 / s.bpm,
    w = s.n.split(' ');
  let x = t;
  for (let i = 0; i < w.length; i += 2) {
    if (w[i] !== '-') queue.push([x, freq(w[i]) * 2, 0.2]);
    x += w[i + 1] * b;
  }
  [...s.ch].forEach((c, i) => {
    const st = t + (s.pick + i * s.bar) * b,
      k = CH[c].split(' ');
    for (let j = 0; j < s.bar; j++)
      queue.push([st + j * b, freq(k[j % 3]) * (j === 3 ? 2 : 1), 0.075]);
  });
  queue.sort((a, c) => a[0] - c[0]);
  endAt = x + 0.6;
}

setInterval(() => {
  if (!playing) return;
  const t = ac.currentTime;
  if (!queue.length && t > endAt - 0.5) load(Math.max(t + 0.15, endAt));
  while (queue.length && queue[0][0] < t + 0.4) {
    const [a, f, v] = queue.shift();
    if (a > t - 0.05) ping(f, Math.max(a, t), v);
  }
}, 100);
export const chime = (...k) => {
  if (playing) k.forEach((f, i) => ping(freq(f), ac.currentTime + i * 0.07, 0.12));
};

export const bong = (i) => {
  if (playing) {
    ping(freq('E3'), ac.currentTime + i * 1.5, 0.5, 4);
    ping(freq('B3'), ac.currentTime + i * 1.5, 0.2, 3);
  }
};

export function music(on) {
  try {
    audio();
  } catch (e) {
    return;
  }
  playing = on;
  if (playing) ac.resume();
  else {
    queue = [];
    endAt = 0;
    ac.suspend();
  }
  $('music').setAttribute('aria-pressed', playing);
}

$('music').onclick = () => music(!playing);
document.addEventListener('visibilitychange', () => {
  if (ac && playing) document.hidden ? ac.suspend() : ac.resume();
});

export { ac, out, playing };
