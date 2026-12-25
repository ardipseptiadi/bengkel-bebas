// The orbit camera used in the garage, on the dyno and for photos. The driving camera is drive/chase.js.
import * as T from '../../vendor/three.module.min.js';
import { $, clamp } from '../lib/util.js';
import { app } from './app.js';
import { drawChart } from './dyno.js';
import { camera, garageScene, renderer, rig } from './scene.js';
const { PI, sin, cos, min, max, abs } = Math;

// view = where the camera is, want = where it is heading: angle, height angle, distance, and the point it looks at.
// view.vis = how much of the scene fits beside the workshop panel.
export const view = { az: 0.75, el: 0.25, d: 1, tx: 0, ty: 0.75 };
export const want = { ...view };

// Walls, and what hangs on them, by side. The ones between the camera and the car are hidden.
const sides = { xp: [], xn: [], zp: [], zn: [] };
for (const o of garageScene.children) {
  if ((!o.isMesh && !o.isGroup) || o === garageScene.userData.dyno) continue;
  const p = o.position;
  if (o.isMesh && o.geometry.type == 'PlaneGeometry' && o.geometry.parameters.height == 4.6) continue;
  if (p.z > 4.8) sides.zp.push(o);
  else if (p.z < -4.8) sides.zn.push(o);
  else if (p.x > 6) sides.xp.push(o);
  else if (p.x < -6) sides.xn.push(o);
}

// Glides to [angle, height angle, distance, target x, target y], turning the short way round.
export function focus(f) {
  const n = Math.round((view.az - f[0]) / (2 * PI));
  want.az = f[0] + n * 2 * PI;
  want.el = f[1];
  want.d = f[2];
  want.tx = f[3];
  want.ty = f[4];
  app.dirty = 3;
}

// Fits the picture to the window, keeping the car clear of the workshop panel.
export function resize() {
  const w = innerWidth,
    h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  let vx = w,
    vy = h;
  if (app.mode != 'drive' && !app.photo) {
    const r = $('#sheet').getBoundingClientRect();
    if (r.left > 40) vx = r.left;
    else vy = r.top;
  }
  const shift = [(w - vx) / 2, (h - vy) / 2 - (vy < h ? 26 : 0)];
  camera.fov = app.mode == 'drive' && !app.photo ? (w < h ? 66 : 52) : w < h ? 46 : 36;
  view.vis = Math.tan((camera.fov * PI) / 360) * min(vx / h, (vy / h) * 1.75);
  if (shift[0] || shift[1]) camera.setViewOffset(w, h, shift[0], shift[1], w, h);
  else camera.clearViewOffset();
  camera.updateProjectionMatrix();
  app.dirty = 3;
  if (app.mode == 'dyno') drawChart();
}
addEventListener('resize', resize);

export function orbit(dt) {
  const k = 1 - Math.exp(-dt * 7);
  let m = 0;
  for (const i of ['az', 'el', 'd', 'tx', 'ty']) {
    const d = want[i] - view[i];
    view[i] += d * k;
    m += abs(d);
  }
  if (m > 0.002) app.dirty = 2;
  const dist = (2.55 / view.vis) * view.d,
    t = new T.Vector3(view.tx, view.ty, 0).applyMatrix4(rig.matrixWorld);
  const a = -rig.rotation.y + view.az;
  camera.position.set(
    t.x + cos(a) * cos(view.el) * dist,
    max(0.16, t.y + sin(view.el) * dist),
    t.z + sin(a) * cos(view.el) * dist,
  );
  camera.lookAt(t);
  if (garageScene.visible) {
    const p = camera.position;
    const s = (l, v) => l.forEach((o) => (o.visible = v));
    s(sides.xp, p.x < 6);
    s(sides.xn, p.x > -6);
    s(sides.zp, p.z < 4.6);
    s(sides.zn, p.z > -4.6);
    if (dist * sin(view.el) + t.y > 4) want.el = min(want.el, Math.asin(clamp(3.2 / dist, 0, 1)));
  }
}
