// Pickup bed, spare wheel and things on the roof.
import * as T from '../../../../vendor/three.module.min.js';
import { TOP, belt, roofY } from '../shape.js';
import { grid, box, cyl, rbox } from '../../../lib/geometry.js';
import { lerp } from '../../../lib/util.js';
const { PI, sin, cos, min, max, abs } = Math;
import { tireR } from '../wheels.js';
import { roofTop } from './aero.js';

// Open cargo bed with a headboard.
export function bed({ d, put }) {
  if (!d.bed) return;
  const { x0, x1, h } = d.bed,
    y = belt(-1.5) + 0.035,
    zz = d.track - 0.0,
    len = x0 - x1,
    mx = (x0 + x1) / 2;
  put('body', 'trim', box(mx, y + 0.004, 0, len, 0.012, zz * 2));
  for (const s of [1, -1]) {
    put('body', 'body', rbox(mx, y + h / 2 - 0.05, s * zz, len, h + 0.1, 0.045, 0.012));
    put('body', 'body', rbox(mx, y + h, s * zz, len, 0.035, 0.065, 0.012));
    for (let i = 0; i < 5; i++)
      put(
        'body',
        'body',
        rbox(lerp(x0 - 0.08, x1 + 0.08, i / 4), y + h / 2, s * (zz + 0.028), 0.05, h - 0.03, 0.02, 0.008),
      );
    for (const x of [x0 - 0.5, x1 + 0.45])
      put('body', 'chrome', rbox(x, y + 0.05, s * (zz + 0.03), 0.035, 0.09, 0.02, 0.008));
  }
  put('body', 'body', box(x1 + 0.02, y + h / 2 - 0.04, 0, 0.045, h + 0.08, zz * 2));
  put('body', 'body', rbox(x1 + 0.02, y + h, 0, 0.065, 0.035, zz * 2, 0.012));
  put('body', 'body', box(x0 - 0.02, y + h / 2, 0, 0.04, h, zz * 2));
  for (const z of [-0.62, -0.31, 0, 0.31, 0.62])
    put('body', 'rack', cyl(x0 - 0.01, y + h + 0.24, z, 0.013, 0.013, 0.5, 'y', false, 8));
  put('body', 'rack', cyl(x0 - 0.01, y + h + 0.49, 0, 0.018, 0.018, 1.4, 'z', false, 8));
}

// Spare wheel on the tailgate.
export function spare({ c, d, put }) {
  const y0 = d.y0,
    rx = d.tailX;
  if (d.spare) {
    const R = tireR(c) * 0.96,
      x = rx - 0.12,
      y = y0 + 0.62,
      g = new T.TorusGeometry(R - 0.1, 0.1, 12, 36);
    g.scale(1, 1, 0.95);
    g.rotateY(PI / 2);
    g.translate(x, y, 0);
    put('body', 'tire', g);
    put('body', 'rim', cyl(x - 0.02, y, 0, R - 0.17, R - 0.17, 0.09, 'x', false, 32));
    put('body', 'trim', cyl(x - 0.07, y, 0, 0.05, 0.05, 0.03, 'x'));
    put('body', 'trim', box(x + 0.06, y, 0, 0.14, 0.12, 0.12));
  }
}

// Roof rack and cargo box.
export function roofGear({ c, d, put }) {
  const ry = roofTop;
  if (c.top != 'none') {
    const [a, b] = d.rack,
      len = a - b,
      mx = (a + b) / 2,
      zz = TOP(0.5, 1).z - 0.02,
      top = ry(mx) + 0.055;
    for (const s of [1, -1]) {
      put('body', 'rack', rbox(mx, top, s * zz, len, 0.03, 0.035, 0.012));
      for (const x of [a - 0.08, b + 0.08])
        put('body', 'rack', box(x, (top + roofY(x)) / 2 - 0.005, s * zz, 0.07, top - roofY(x) + 0.02, 0.03));
    }
    const n = c.top == 'box' ? 2 : d.sedan ? 4 : 6;
    for (let i = 0; i < n; i++)
      put(
        'body',
        'rack',
        rbox(
          lerp(a - 0.12, b + 0.12, n > 1 ? i / (n - 1) : 0),
          top + 0.02,
          0,
          0.05,
          0.025,
          zz * 2 + 0.1,
          0.01,
        ),
      );
    if (c.top == 'box')
      put(
        'body',
        'gloss',
        grid(28, 24, (p, b2) => {
          const g = b2 * PI * 2,
            k = Math.pow(sin(max(0.0001, min(0.9999, p)) * PI), 0.22),
            q = (v) => Math.sign(v) * Math.pow(abs(v), 0.45);
          return new T.Vector3(
            mx + lerp(0.45, -0.45, p) * min(1.75, len + 0.35),
            top + 0.17 + 0.13 * k * q(sin(g)),
            0.34 * k * q(cos(g)),
          );
        }),
      );
    else {
      for (const x of [a - 0.05, b + 0.05])
        put('body', 'rack', rbox(x, top + 0.075, 0, 0.025, 0.025, zz * 2 + 0.06, 0.01));
      put('lights', 'trim', box(a - 0.01, top + 0.065, 0, 0.04, 0.06, 0.8));
      for (let i = -3; i <= 3; i++)
        put('lights', 'lens', cyl(a + 0.015, top + 0.065, i * 0.11, 0.024, 0.024, 0.01, 'x'));
    }
  }
}
