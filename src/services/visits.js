/* Visitor count: adds one to a few totals. No names, no cookies, nothing shown on the page */
import { COUNTER, SITE } from '../config.js';

const box = {
  get: (k) => {
    try {
      return localStorage.getItem(k);
    } catch (e) {}
  },
  set: (k) => {
    try {
      localStorage.setItem(k, 1);
    } catch (e) {}
  },
};

/* goes through this site's own address, so blockers leave it alone; the service directly is the backup */
const add = (k, done) =>
  fetch('/spark/' + k + '?' + Math.random(), { cache: 'no-store', keepalive: true })
    .then((r) => {
      if (!r.ok) throw r.status;
    })
    .catch(() =>
      fetch('https://abacus.jasoncameron.dev/hit/' + COUNTER + '/' + k, {
        mode: 'no-cors',
        referrerPolicy: 'no-referrer',
      }),
    )
    .then(done, () => {});

const once = (flag, k) => {
  if (!box.get(flag)) add(k, () => box.set(flag));
};

export function countVisit() {
  try {
    if (location.hostname !== new URL(SITE).hostname || self !== top) return;
    if (box.get('skip-me')) return;
    add('visits');
    add('day-' + new Date(Date.now() + 198e5).toISOString().slice(0, 10)); /* India time */
    once('n-people', 'people');
    if (matchMedia('(pointer:coarse)').matches) once('n-phone', 'phones');
    addEventListener('giftopen', () => once('n-opened', 'opened'));
  } catch (e) {}
}
