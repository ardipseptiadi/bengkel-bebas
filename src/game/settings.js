// Graphics quality and sound.
import { $, $$ } from '../lib/util.js';
import { store } from '../lib/store.js';
import { app } from './app.js';
import { resize } from './camera.js';
import { renderer, scene } from './scene.js';
import { toast } from './toast.js';
const { min } = Math;

export function applyQuality() {
  const low = app.quality == 'low';
  renderer.setPixelRatio(min(devicePixelRatio, low ? 1.25 : 2));
  renderer.shadowMap.enabled = !low;
  scene.traverse((o) => {
    if (o.material) [].concat(o.material).forEach((m) => (m.needsUpdate = true));
  });
  resize();
}

// Drops to low quality when most of 150 driving frames were slow, unless the player chose a setting.
let frames = 0,
  slow = 0;
export function watchFrameRate(seconds) {
  if (app.quality != 'high' || store.get('q', null) != null) return;
  frames++;
  if (seconds > 0.036) slow++;
  if (frames > 150) {
    if (slow > 90) {
      app.quality = 'low';
      applyQuality();
      toast('Graphics lowered to keep it smooth');
    }
    frames = slow = 0;
  }
}

function drawSettings() {
  $$('#ql button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.q == app.quality));
  $$('#snd button').forEach((b) => b.setAttribute('aria-pressed', (b.dataset.s == '0') == app.muted));
}
$('#gear').onclick = () => {
  $('#set').hidden = false;
  drawSettings();
};
$('#setx').onclick = () => {
  $('#set').hidden = true;
};
$('#ql').onclick = (e) => {
  const q = e.target.dataset.q;
  if (q) {
    app.quality = q;
    store.set('q', q);
    applyQuality();
    drawSettings();
  }
};
$('#snd').onclick = (e) => {
  const s = e.target.dataset.s;
  if (s) {
    app.muted = s == '0';
    store.set('mute', app.muted);
    drawSettings();
  }
};
