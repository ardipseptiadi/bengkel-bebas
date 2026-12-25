// Rear bumper and exhaust.
import * as T from '../../../../vendor/three.module.min.js';
import { LOW } from '../shape.js';
import { panel, sweep } from '../panels.js';
import { cyl } from '../../../lib/geometry.js';

// Rear bumper styles.
export function rear({ c, d, put }) {
  const y0 = d.y0,
    rx = d.tailX;
  put(
    'body',
    'trim',
    panel(
      LOW,
      [
        [0.83, 0.03],
        [1.17, 0.03],
        [1.15, 0.17],
        [0.85, 0.17],
      ],
      0.01,
      0.2,
      30,
      5,
    ),
  );
  if (c.rear != 'stock') {
    const m = c.rear == 'race' ? 'carbon' : 'trim',
      o = c.rear == 'race' ? 0.09 : 0.045;
    put(
      'body',
      m,
      sweep(
        LOW,
        0.71,
        1.29,
        0.05,
        [
          [-0.06, 0.02],
          [o, 0],
          [o, -0.02],
          [-0.06, -0.035],
        ],
        60,
      ),
    );
    for (let i = -2; i <= 2; i++) {
      const g = new T.BoxGeometry(0.22, c.rear == 'race' ? 0.13 : 0.09, 0.01);
      g.translate(rx + 0.03, y0 + 0.035, i * 0.13);
      put('body', m, g);
    }
  }
}

// Tail pipes.
export function exhaust({ c, d, put }) {
  const y0 = d.y0,
    rx = d.tailX;
  const ex = d.ev ? '' : c.exhaust,
    ey = y0 + 0.015,
    tip = (z, r) => {
      put('body', 'chrome', cyl(rx - 0.03, ey, z, r, r, 0.17, 'x', true));
      put('body', 'well', cyl(rx + 0.02, ey, z, r - 0.004, r - 0.004, 0.02, 'x'));
    };
  if (ex == 'stock') tip(-0.5, 0.024);
  if (ex == 'sport') tip(-0.5, 0.05);
  if (ex == 'full') for (const z of [-0.52, -0.41, 0.41, 0.52]) tip(z, 0.043);
}
