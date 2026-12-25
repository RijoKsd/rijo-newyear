/* The private count page */
import './count.css';
import { COUNTER, COUNT_FROM } from '../config.js';
import { $ } from '../utils/dom.js';

const read = async (k) => {
  const get = (u) =>
    fetch(u, { cache: 'no-store' }).then((r) => {
      if (!r.ok && r.status !== 404) throw Error(r.status);
      return r;
    });
  const r = await get('/spark-total/' + k + '?' + Math.random()).catch(() =>
    get('https://abacus.jasoncameron.dev/get/' + COUNTER + '/' + k),
  );
  if (r.status === 404) return 0; /* nobody yet */
  return (await r.json()).value;
};
const days = [];
for (let i = 0; i < 7; i++) {
  const d = new Date(Date.now() + 198e5 - i * 864e5),
    key = 'day-' + d.toISOString().slice(0, 10);
  if (i && key < COUNT_FROM) break;
  const tr = document.createElement('tr'),
    th = document.createElement('th'),
    td = document.createElement('td');
  th.scope = 'row';
  td.id = key;
  td.textContent = '…';
  th.textContent = i
    ? d.toLocaleDateString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
      })
    : 'Today';
  tr.append(th, td);
  $('days').append(tr);
  days.push(key);
}
async function load() {
  $('again').disabled = true;
  const got = await Promise.allSettled(
    ['people', 'opened', 'phones', 'visits', ...days].map(async (k) => {
      $(k).textContent = await read(k);
    }),
  );
  const bad = got.some((g) => g.status === 'rejected');
  $('note').textContent = bad
    ? 'Some numbers could not load. Wait a few seconds and press Refresh.'
    : 'Updated at ' +
      new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' }) +
      '. Updates by itself every 20 seconds.';
  setTimeout(() => ($('again').disabled = false), 4000);
}
$('again').onclick = load;
load();
setInterval(() => {
  if (!document.hidden) load();
}, 20000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !$('again').disabled) load();
});
try {
  $('skip').checked = !!localStorage.getItem('skip-me');
} catch (e) {}
$('skip').onchange = (e) => {
  try {
    e.target.checked ? localStorage.setItem('skip-me', 1) : localStorage.removeItem('skip-me');
  } catch (x) {}
};
