/* The line that counts down to the new year, and the big last ten seconds */
import { state } from '../state.js';
import { $ } from '../utils/dom.js';
import { newYear, now } from '../utils/clock.js';
import { chime } from '../audio/music-box.js';

let wasDay = null,
  lastSec = -1;

function tick() {
  const n = now(),
    y = n.getFullYear(),
    m = n.getMonth(),
    d = n.getDate(),
    Y = newYear(),
    next = y + 1;
  const day = m === 0 && d === 1,
    leftMs = new Date(next, 0, 1) - n;
  const secs = Math.ceil(leftMs / 1e3),
    mins = Math.ceil(leftMs / 6e4);
  let s;
  if (day) s = 'It is ' + Y + '!';
  else if (m === 0 && d < 15) s = Y + ' is just getting started';
  else if (secs < 60) s = next + ' in ' + secs + ' s';
  else if (leftMs < 864e5)
    s = next + ' in ' + (mins >= 60 ? Math.floor(mins / 60) + ' h ' : '') + (mins % 60) + ' min';
  else {
    const z = Math.ceil(leftMs / 864e5);
    s = z + ' sleeps to ' + next;
  }
  if ($('when').textContent !== s) $('when').textContent = s;
  if (secs !== lastSec) {
    /* the last ten seconds, big */
    lastSec = secs;
    const c = $('count'),
      on = secs > 0 && secs <= 10 && !document.body.classList.contains('closed');
    c.textContent = on ? secs : '';
    c.classList.remove('tick');
    if (on) {
      void c.offsetWidth;
      c.classList.add('tick');
      chime(secs % 2 ? 'G4' : 'E4');
    }
  }
  if (wasDay === false && day) state.onMidnight();
  wasDay = day;
}

tick();
setInterval(tick, 200);
