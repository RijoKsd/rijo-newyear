/* The form that makes a link for someone */
import { SITE } from '../config.js';
import { state } from '../state.js';
import { $ } from '../utils/dom.js';
import { clean } from './names.js';

let framed = true;
try {
  framed = self !== top;
} catch (e) {}
const native = !framed && !!navigator.share && matchMedia('(pointer:coarse)').matches;
if (native) {
  $('share').hidden = false;
  $('copy').className = 'second';
}

const part = (s, n) =>
  encodeURIComponent(clean(s, n).replace(/ /g, '-')).replace(
    /[.!'()*~]/g,
    (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase(),
  ); /* full stops too, or chat apps cut them off the link */
function link() {
  const h = [part($('to').value), part($('by').value), part($('say').value, 70)]
    .join('--')
    .replace(/(--)+$/, '');
  return (framed ? SITE : location.href.split('#')[0].split('?')[0]) + (h ? '#' + h : '');
}

const showLink = () => {
  $('visit').href = $('out').textContent = link();
};

$('to').oninput = $('by').oninput = $('say').oninput = showLink;
$('send').onclick = () => {
  $('to').value = state.toName;
  $('by').value = state.byName;
  $('say').value = state.theirWish;
  showLink();
  $('dlg').showModal();
};

$('close').onclick = () => $('dlg').close();
let copied;
$('copy').onclick = async () => {
  /* select the visible link first: works in chat-app browsers that block the clipboard, and leaves it ready to copy by hand */
  showLink();
  let ok = false;
  try {
    getSelection().selectAllChildren($('out'));
    ok = document.execCommand('copy');
  } catch (e) {}
  try {
    await navigator.clipboard.writeText(link());
    ok = true;
  } catch (e) {}
  $('copy').textContent = ok ? 'Copied!' : 'Copy it below';
  clearTimeout(copied);
  copied = setTimeout(() => ($('copy').textContent = 'Copy link'), 2200);
};

$('form').onsubmit = async (e) => {
  e.preventDefault();
  if (!native) return $('copy').click();
  const n = clean($('to').value);
  try {
    await navigator.share({
      title: 'A New Year rocket for you',
      text: (n ? n + ', there' : 'There') + ' is a rocket waiting for you. Hold to light it:',
      url: link(),
    });
  } catch (er) {
    if (er.name !== 'AbortError') $('copy').click();
  }
};
