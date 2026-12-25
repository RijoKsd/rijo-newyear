/* Who the rocket is for and from, read from the link: #Anna, #Anna--Rijo or #Anna--Rijo--a-wish */
import { FROM } from '../config.js';
import { state } from '../state.js';
import { $ } from '../utils/dom.js';
import { newYear } from '../utils/clock.js';

export const clean = (s, n = 24) => s.replace(/-+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

function readHash() {
  let h = location.hash.slice(1);
  try {
    h = decodeURIComponent(h);
  } catch (e) {}
  const [a = '', b = '', w = ''] = h.split('--');
  setNames(clean(a), clean(b), clean(w, 70));
}

export function setNames(a, b, w) {
  state.toName = a;
  state.byName = b;
  state.theirWish = w;
  $('title').textContent = a ? 'Happy New Year, ' + a : 'Happy New Year';
  $('wish').textContent = a
    ? 'May ' + newYear() + ' be kind to you and the people you love.'
    : 'To everyone, near and far: may ' + newYear() + ' be kind to you and the people you love.';
  $('from').textContent = b || FROM ? 'With love, ' + (b || FROM) : '';
  $('ctitle').textContent = a ? a + ', this rocket is yours' : 'This rocket is yours';
  $('cfrom').textContent = 'from ' + (b || FROM);
  state.onNames();
}

readHash();
addEventListener('hashchange', readHash);
