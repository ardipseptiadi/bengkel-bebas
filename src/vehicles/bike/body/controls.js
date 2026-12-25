// Handlebar, mirrors, windshield, lights, seat, luggage and plate.
import * as T from '../../../../vendor/three.module.min.js';
import { ball, beam, cyl, grid, loft, pipe, rbox, rod } from '../../../lib/geometry.js';
const { PI } = Math;

// Where the grips end up: change from the design's grip position.
const BAR = {
  stock: [0, 0, 0],
  clip: [0.05, -0.075, -0.02],
  high: [-0.05, 0.1, 0.01],
  wide: [0.02, 0.03, 0.07],
};
export const gripAt = (c, d) => d.grip.map((v, i) => v + BAR[c.bar][i]);

export function handlebar({ c, d, put }) {
  const [gx, gy, gz] = gripAt(c, d),
    [hx, hy] = d.head;
  for (const s of [1, -1]) {
    const inner = [gx + 0.035, gy + 0.005, s * (gz - 0.13)];
    put(
      'body',
      'fork',
      pipe(
        [
          [hx, hy + 0.03, s * 0.012],
          [hx - 0.005, Math.max(hy + 0.04, gy - 0.01), s * 0.06],
          inner,
          [gx, gy, s * (gz + 0.055)],
        ],
        0.011,
      ),
      'bars',
    );
    put(
      'body',
      'seam',
      rod([gx + 0.012, gy + 0.002, s * (gz - 0.055)], [gx - 0.004, gy, s * (gz + 0.06)], 0.0165),
      'bars',
    );
    put('body', 'dark', rbox(gx + 0.022, gy + 0.004, s * (gz - 0.085), 0.04, 0.038, 0.045, 0.008), 'bars');
    put(
      'body',
      'chrome',
      pipe(
        [
          [gx + 0.05, gy + 0.002, s * (gz - 0.075)],
          [gx + 0.075, gy - 0.004, s * (gz - 0.01)],
          [gx + 0.05, gy - 0.012, s * (gz + 0.065)],
        ],
        0.0055,
        8,
      ),
      'bars',
    );
    if (c.mirror == 'none') continue;
    const end = c.mirror == 'end',
      m = end ? [gx - 0.01, gy + 0.075, s * (gz + 0.095)] : [gx + 0.02, gy + 0.2, s * (gz + 0.035)];
    put(
      'body',
      'chrome',
      pipe(
        [
          end ? [gx - 0.002, gy, s * (gz + 0.062)] : [gx + 0.03, gy + 0.02, s * (gz - 0.08)],
          end ? [gx, gy + 0.03, s * (gz + 0.085)] : [gx + 0.05, gy + 0.12, s * (gz - 0.03)],
          m,
        ],
        0.0045,
        8,
      ),
      'bars',
    );
    put(
      'body',
      'trim',
      ball(m[0] + 0.008, m[1], m[2], 0.014, end ? 0.036 : 0.04, end ? 0.036 : 0.06),
      'bars',
    );
    const face = new T.CircleGeometry(1, 24);
    face.scale(end ? 0.032 : 0.053, end ? 0.032 : 0.034, 1);
    face.rotateY(-PI / 2);
    face.translate(m[0] - 0.0065, m[1], m[2]);
    put('body', 'chrome', face, 'bars');
  }
}

// Round dial facing the rider.
export function dial(put, x, y, z, r, group) {
  const tilt = (g) => (g.rotateZ(0.9), g.translate(x, y, z), g);
  put('body', 'dark', tilt(cyl(0, 0, 0, r, r * 0.9, 0.03)), group);
  put('body', 'dial', tilt(cyl(0, 0.0165, 0, r * 0.86, r * 0.86, 0.002)), group);
  put('body', 'cal', tilt(rbox(r * 0.25, 0.019, r * 0.1, r * 0.8, 0.003, 0.004, 0.001)), group);
}

// Headlight facing forward: a chrome ring with the beam behind glass.
export function roundLight(put, x, y, r, group) {
  put('lights', 'chrome', cyl(x - 0.012, y, 0, r + 0.009, r + 0.003, 0.03, 'x', false, 40), group);
  put('lights', 'lens', ball(x - 0.002, y, 0, 0.02, r, r), group);
  put('lights', 'beam', ball(x + 0.004, y, 0, 0.019, r * 0.55, r * 0.55), group);
}

export function windshield({ c, d, put }) {
  if (c.screen == 'none') return;
  const [x, y, w, rake = 0.45] = d.screen,
    h = c.screen == 'tall' ? 0.42 : 0.2,
    top = w * (c.screen == 'tall' ? 0.95 : 0.7);
  put(
    'body',
    'glass',
    grid(14, 20, (a, b) => {
      const k = b * 2 - 1,
        half = w + (top - w) * a - 0.05 * a ** 6;
      return new T.Vector3(x - a * h * rake - 0.09 * k * k, y + a * h - 0.05 * a * k ** 4, k * half);
    }),
    d.screenOn || 'bars',
  );
  for (const s of [1, -1])
    put(
      'body',
      'chrome',
      rod([x - 0.03, y - 0.03, s * w * 0.4], [x - 0.02, y + 0.05, s * w * 0.5], 0.005),
      d.screenOn || 'bars',
    );
}

export function seat({ c, d, put }) {
  const k = { stock: 1, slim: 0.45, tour: 1.5 }[c.seat],
    wide = { stock: 1, slim: 0.86, tour: 1.12 }[c.seat];
  for (const part of d.saddle)
    put(
      'body',
      'saddle',
      loft(
        part.map(([x, lo, hi, w]) => [x, lo, lo + (hi - lo) * k, w * wide]),
        { n: 3, round: [0.1, 0.16], belly: 0.35 },
      ),
    );
  if (c.seat == 'tour') {
    const [x, , hi] = d.saddle[0][0];
    put('body', 'saddle', rbox(x + 0.02, hi + 0.12, 0, 0.05, 0.16, 0.2, 0.024));
  }
}

export function tailLight({ c, d, put }) {
  const [x, y] = d.tail;
  put(
    'lights',
    c.tail == 'smoke' ? 'gloss' : 'tail',
    ball(x, y, 0, 0.028, c.tail == 'bar' ? 0.014 : 0.03, 0.062),
  );
  if (c.tail == 'bar') put('lights', 'tailLed', rbox(x - 0.018, y, 0, 0.02, 0.012, 0.15, 0.005));
  else for (const z of [-0.03, 0, 0.03]) put('lights', 'tailLed', ball(x - 0.02, y, z, 0.009, 0.009, 0.01));
  // bracket and plate
  const [px, py] = d.plate;
  put('body', 'trim', beam([x + 0.03, y - 0.02], [px + 0.012, py - 0.02], 0.02, 0.09));
  const g = new T.PlaneGeometry(0.25, 0.079);
  g.rotateY(-PI / 2);
  g.rotateZ(-0.2);
  g.translate(px - 0.006, py, 0);
  put('body', 'plate', g);
  const back = rbox(0, 0, 0, 0.008, 0.09, 0.262, 0.003);
  back.rotateZ(-0.2);
  back.translate(px, py, 0);
  put('body', 'trim', back);
}

export function signals({ c, d, put }) {
  if (c.signal == 'none') return;
  const k = c.signal == 'mini' ? 0.55 : 1;
  for (const [[x, y, z], group] of [
    [d.signalFront, d.signalOn || 'bars'],
    [d.signalRear, 'body'],
  ])
    for (const s of [1, -1]) {
      const reach = z + 0.045 * k;
      put('lights', 'dark', rod([x, y, s * (z - 0.05)], [x, y, s * reach], 0.006), group);
      put('lights', 'amber', ball(x, y, s * reach, 0.026 * k, 0.019 * k, 0.03 * k), group);
    }
}

export function luggage({ c, d, put }) {
  if (c.carry == 'none') return;
  const [x, y] = d.rack;
  for (const s of [1, -1])
    put(
      'body',
      'rack',
      pipe(
        [
          [x + 0.24, y - 0.05, s * 0.09],
          [x + 0.14, y, s * 0.09],
          [x - 0.12, y, s * 0.08],
        ],
        0.008,
      ),
    );
  for (let i = 0; i < 4; i++)
    put('body', 'rack', rod([x + 0.12 - i * 0.075, y, -0.09], [x + 0.12 - i * 0.075, y, 0.09], 0.006));
  const crate = (cx, cy, cz, w, h, z) => {
    put('body', 'gloss', rbox(cx, cy, cz, w, h, z, 0.045));
    put('body', 'engine', rbox(cx, cy + h * 0.12, cz, w + 0.004, 0.012, z + 0.004, 0.005));
    put('lights', 'tail', rbox(cx - w / 2, cy + h * 0.02, cz, 0.008, 0.03, z * 0.6, 0.003));
  };
  if (c.carry != 'rack') crate(x - 0.03, y + 0.16, 0, 0.36, 0.29, 0.4);
  if (c.carry == 'side') for (const s of [1, -1]) crate(x + 0.06, y - 0.19, s * 0.29, 0.36, 0.27, 0.18);
}
