// Dragging, pinching, scrolling and tapping on the 3D view.
import * as T from '../../vendor/three.module.min.js';
import { clamp } from '../lib/util.js';
import { app } from './app.js';
import { want } from './camera.js';
import { camera, canvas } from './scene.js';
import { orbitDrag } from './drive/chase.js';
import { openTab } from './workshop.js';
const { abs, hypot } = Math;

const pts = orbitDrag.pointers;
let pinch = 0,
  moved = 0;
canvas.addEventListener('pointerdown', (e) => {
  try {
    canvas.setPointerCapture(e.pointerId);
  } catch {}
  pts.set(e.pointerId, [e.clientX, e.clientY]);
  moved = 0;
  pinch = 0;
  document.activeElement?.blur();
});
canvas.addEventListener('pointermove', (e) => {
  const p = pts.get(e.pointerId);
  if (!p) return;
  const dx = e.clientX - p[0],
    dy = e.clientY - p[1];
  p[0] = e.clientX;
  p[1] = e.clientY;
  moved += abs(dx) + abs(dy);
  app.idle = 0;
  if (pts.size == 2) {
    const [a, b] = [...pts.values()],
      q = hypot(a[0] - b[0], a[1] - b[1]);
    if (pinch) want.d = clamp((want.d * pinch) / q, ...app.kind.ui.zoom);
    pinch = q;
  } else if (app.mode == 'drive' && !app.photo) {
    orbitDrag.turn(-dx * 0.008);
  } else {
    want.az -= dx * 0.009;
    want.el = clamp(want.el + dy * 0.006, 0.02, 1.25);
  }
  app.dirty = 3;
});
const up = (e) => {
  if (pts.delete(e.pointerId) && e.type == 'pointerup' && moved < 7 && app.mode == 'garage' && !app.photo)
    pickPart(e);
  pinch = 0;
};
canvas.addEventListener('pointerup', up);
canvas.addEventListener('pointercancel', up);
canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    want.d = clamp(want.d * (1 + e.deltaY * 0.001), ...app.kind.ui.zoom);
    app.dirty = 3;
  },
  { passive: false },
);

// Tapping a part opens its workshop tab.
const ray = new T.Raycaster();
function pickPart(e) {
  ray.setFromCamera(
    new T.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2),
    camera,
  );
  const h = ray.intersectObject(app.model, true)[0];
  if (h?.object.userData.tag) openTab(h.object.userData.tag);
}
