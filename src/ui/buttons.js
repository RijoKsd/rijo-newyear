/* The buttons along the bottom */
import { WISHES } from '../config.js';
import { state } from '../state.js';
import { $ } from '../utils/dom.js';
import { sendWish } from '../scene/lanterns.js';
import { finale } from '../show/finale.js';
import { again } from '../show/launch.js';

$('finale').onclick = finale;
$('again').onclick = again;
$('lantern').onclick = () => {
  state.wishCount++;
  if (state.theirWish && state.wishCount % 4 === 0) sendWish(state.theirWish);
  else sendWish(WISHES[state.wishCount % WISHES.length]);
  state.idle = -4;
};
