/* Starts here: the words first, then the 3D */
import './styles/main.css';
import './ui/names.js';
import './ui/countdown.js';
import './ui/send-dialog.js';
import { countVisit } from './services/visits.js';
import { $ } from './utils/dom.js';

countVisit();
import('./experience.js').catch((error) => {
  console.error(error);
  document.body.className = '';
  $('hint').textContent =
    'The fireworks could not start in this browser, but the wish is just as true.';
});
if (import.meta.env.DEV) import('./dev-tools.js');
