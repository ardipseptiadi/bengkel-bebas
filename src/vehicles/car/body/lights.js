// Head, fog and tail lights.
import * as T from '../../../../vendor/three.module.min.js';
import { LOW } from '../shape.js';
import { nrm, panel, at, sub } from '../panels.js';
import { cyl } from '../../../lib/geometry.js';
import { fogPatch } from './front.js';

// Headlights, turn signals and fog lights.
export function headlights({ c, d, put, both }) {
  const hq = c.head == 'thin' ? sub(d.head, 0, 1, 0.42, 0.95) : d.head;
  both('lights', !d.modern && c.head == 'stock' ? 'chrome' : 'gloss', LOW, hq, 0.006, 0.12, 24, 10);
  both('lights', 'lens', LOW, sub(hq, 0.05, 0.95, 0.08, 0.92), 0.009, 0.14, 22, 8);
  if (d.turn)
    both(
      'lights',
      'amber',
      LOW,
      c.head == 'thin' ? sub(d.turn, 0, 1, 0.42, 0.95) : d.turn,
      0.008,
      0.12,
      12,
      6,
    );
  const bulb = (a, r) => {
    const [u, t] = at(hq, a, 0.5);
    for (const s of [1, -1]) {
      const p = LOW(u * s, t),
        n = nrm(LOW, u * s, t);
      const g = new T.SphereGeometry(r, 18, 12);
      g.scale(0.5, 1, 1);
      g.translate(p.x + n.x * 0.004, p.y + n.y * 0.004, p.z + n.z * 0.004);
      put('lights', 'beam', g);
      const k = new T.TorusGeometry(r + 0.006, 0.006, 8, 28);
      k.lookAt(n);
      k.translate(p.x + n.x * 0.014, p.y + n.y * 0.014, p.z + n.z * 0.014);
      put('lights', 'chrome', k);
    }
  };
  const lr = d.lampR;
  if (c.head == 'stock' && d.modern) {
    bulb(0.24, lr);
    bulb(0.58, lr);
  } else if (c.head == 'stock') bulb(0.45, lr);
  else if (c.head == 'thin') {
    bulb(0.3, lr * 0.5);
    bulb(0.66, lr * 0.5);
  } else {
    bulb(0.27, lr * 0.74);
    bulb(0.7, lr * 0.74);
  }
  if (c.head != 'stock' || d.modern)
    both('lights', 'drl', LOW, sub(hq, 0.05, 0.95, 0.06, 0.17), 0.014, 0.3, 22, 2);
  if (c.fog)
    for (const s of [1, -1]) {
      const [u, t] = at(fogPatch(c), 0.45, 0.5),
        p = LOW(u * s, t),
        n = nrm(LOW, u * s, t),
        g = cyl(0, 0, 0, 0.036, 0.036, 0.02, 'z');
      g.lookAt(n);
      g.translate(p.x + n.x * 0.014, p.y, p.z + n.z * 0.014);
      put('lights', 'beam', g);
    }
}

// Tail lights, light bar and the trim between them.
export function taillights({ c, d, put, both, trim }) {
  const tq = d.tail,
    led = 'tailLed';
  both('lights', c.tail == 'smoke' ? 'gloss' : 'tail', LOW, tq, 0.007, 0.1, 18, 8);
  if (c.tail == 'bar') {
    const m = at(tq, 0, 0.56),
      k = 0.03;
    put(
      'lights',
      led,
      panel(
        LOW,
        [
          [m[0] + 0.008, m[1] - k],
          [2 - m[0] - 0.008, m[1] - k],
          [2 - m[0] - 0.008, m[1] + k],
          [m[0] + 0.008, m[1] + k],
        ],
        0.013,
        0.3,
        50,
        2,
      ),
    );
  } else {
    both('lights', led, LOW, sub(tq, 0.07, 0.93, 0.14, 0.32), 0.012, 0.3, 14, 2);
    if (c.tail == 'smoke') both('lights', led, LOW, sub(tq, 0.07, 0.93, 0.66, 0.84), 0.012, 0.3, 14, 2);
    else both('lights', 'amber', LOW, sub(tq, 0.07, 0.93, 0.62, 0.88), 0.011, 0.2, 14, 2);
    if (d.garnish) {
      const [a, p, q] = d.garnish;
      put(
        'body',
        trim,
        panel(
          LOW,
          [
            [a, p],
            [2 - a, p],
            [2 - a, q],
            [a, q],
          ],
          0.012,
          0.3,
          24,
          2,
        ),
      );
    }
  }
  both(
    'lights',
    'tail',
    LOW,
    [
      [0.8, 0.24],
      [0.85, 0.24],
      [0.85, 0.28],
      [0.8, 0.28],
    ],
    0.011,
    0.3,
    8,
    2,
  );
}
