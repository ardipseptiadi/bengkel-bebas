// Short message on top of the game.
import { $ } from '../lib/util.js';

let timer;
export function toast(text, ms = 1700) {
  const t = $('#toast');
  t.textContent = text;
  t.classList.add('on');
  clearTimeout(timer);
  timer = setTimeout(() => t.classList.remove('on'), ms);
}
