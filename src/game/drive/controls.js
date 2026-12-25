// On-screen pedals, steering pad and keyboard.
import { $, clamp } from '../../lib/util.js';
import { app } from '../app.js';
import { startAudio } from '../sound.js';
const { abs, sign } = Math;

export const inp = { s: 0, gas: 0, brk: 0, hb: 0 }; // touch: steering -1..1, gas, brake, handbrake
export const key = {}; // keys held down, by code
export function releaseTouch() {
  inp.s = inp.gas = inp.brk = inp.hb = 0;
}

// What the driver is asking for right now.
export const readControls = () => ({
  steer: (key.ArrowRight || key.KeyD ? 1 : 0) - (key.ArrowLeft || key.KeyA ? 1 : 0) || inp.s,
  gas: inp.gas || key.ArrowUp || key.KeyW ? 1 : 0,
  brake: inp.brk || key.ArrowDown || key.KeyS ? 1 : 0,
  handbrake: inp.hb || key.Space ? 1 : 0,
});

const capture = (el, id) => {
  try {
    el.setPointerCapture(id);
  } catch {}
};
const pad = $('#pad'),
  knob = $('#knob');
let padId = null;
function slide(e) {
  const r = pad.getBoundingClientRect(),
    h = r.width / 2 - 46,
    x = clamp((e.clientX - r.left - r.width / 2) / h, -1, 1);
  knob.style.transform = `translateX(${x * h}px)`;
  inp.s = sign(x) * abs(x) ** 1.35; // finer near the middle
}
pad.onpointerdown = (e) => {
  padId = e.pointerId;
  capture(pad, padId);
  slide(e);
};
pad.onpointermove = (e) => {
  if (e.pointerId == padId) slide(e);
};
pad.onpointerup = pad.onpointercancel = () => {
  padId = null;
  inp.s = 0;
  knob.style.transform = '';
};

for (const [id, k] of [
  ['#gas', 'gas'],
  ['#brk', 'brk'],
  ['#hb', 'hb'],
]) {
  const b = $(id);
  b.onpointerdown = (e) => {
    startAudio();
    capture(b, e.pointerId);
    inp[k] = 1;
    b.classList.add('on');
  };
  b.onpointerup = b.onpointercancel = () => {
    inp[k] = 0;
    b.classList.remove('on');
  };
}
addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('keydown', (e) => {
  if (/INPUT/.test(e.target.tagName)) return;
  if (app.mode == 'drive' && !app.photo && /Arrow|Space|Key[WASD]/.test(e.code)) {
    key[e.code] = 1;
    startAudio();
    e.preventDefault();
  }
});
addEventListener('keyup', (e) => {
  key[e.code] = 0;
});
addEventListener('blur', () => {
  for (const k in key) key[k] = 0;
  releaseTouch();
});
