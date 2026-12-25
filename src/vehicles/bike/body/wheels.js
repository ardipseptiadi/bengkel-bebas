// Rims, tires and brake discs. Built around the axle; the wheel turns about z.
import * as T from '../../../../vendor/three.module.min.js';
import { beam, cyl, pipe, rbox, rod } from '../../../lib/geometry.js';
const { PI, sin, cos } = Math;

const WIDTH = { slim: 0.72, stock: 1, fat: 1.28 };
const HEIGHT = { slim: 0.68, stock: 1, fat: 1.08 };

// Sizes of a wheel for this build: R = tire radius, rim = rim radius, w = tire width.
export function wheelSize(c, [inches, width, height]) {
  const rim = (inches + c.rimSize) * 0.0127;
  return { rim, R: rim + height * HEIGHT[c.tire], w: width * WIDTH[c.tire] };
}

const lathe = (points, n = 56) => {
  const g = new T.LatheGeometry(
    points.map((p) => new T.Vector2(...p)),
    n,
  );
  g.rotateX(PI / 2);
  return g;
};
const spin = (g, a) => (g.rotateZ(a), g);

export function wheel(put, c, { rim, R, w }, front) {
  // tire with a round profile and a few grooves
  const tire = [];
  for (let i = 0; i <= 18; i++) {
    const a = (i / 18) * PI,
      groove = c.compound != 'semi' && (i == 7 || i == 11) ? 0.004 : 0;
    tire.push([rim + (R - rim) * sin(a) ** 0.75 - groove, (-cos(a) * w) / 2]);
  }
  put('tire', lathe(tire));
  const h = w * 0.36,
    hub = front ? 0.032 : 0.045;
  put(
    'rim',
    lathe([
      [rim + 0.004, -h],
      [rim - 0.012, -h + 0.006],
      [rim - 0.017, 0],
      [rim - 0.012, h - 0.006],
      [rim + 0.004, h],
    ]),
  );
  put('dark', cyl(0, 0, 0, hub, hub, h * 2 + 0.05, 'z'));
  const r1 = rim - 0.012;
  if (c.rim == 'spoke') {
    for (const s of [1, -1])
      for (let i = 0; i < 18; i++) {
        const a = ((i + (s > 0 ? 0 : 0.5)) / 18) * 2 * PI,
          b = a + (i % 2 ? 0.95 : -0.95);
        put(
          'chrome',
          rod(
            [cos(b) * hub, sin(b) * hub, s * (h + 0.015)],
            [cos(a) * r1, sin(a) * r1, s * h * 0.3],
            0.0017,
            0.0017,
            5,
          ),
        );
      }
    for (const s of [1, -1]) put('chrome', cyl(0, 0, s * (h + 0.014), hub + 0.008, hub + 0.008, 0.005, 'z'));
  }
  const arm = (a0, a1, r0, r2, t, d) =>
    put('rim', beam([cos(a0) * r0, sin(a0) * r0], [cos(a1) * r2, sin(a1) * r2], t, d));
  const deep = Math.max(0.022, h * 1.1);
  if (c.rim == 'five')
    for (let i = 0; i < 5; i++) arm((i / 5) * 2 * PI, (i / 5) * 2 * PI + 0.12, 0.02, r1, 0.026, deep);
  if (c.rim == 'mesh')
    for (let i = 0; i < 10; i++) arm((i / 10) * 2 * PI, (i / 10) * 2 * PI, 0.02, r1, 0.011, deep);
  if (c.rim == 'star')
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 2 * PI;
      arm(a, a, 0.02, rim * 0.5, 0.022, deep);
      for (const s of [1, -1]) arm(a, a + s * 0.3, rim * 0.48, r1, 0.013, deep * 0.85);
    }
  if (c.rim == 'disc') {
    for (const s of [1, -1])
      put(
        'rim',
        lathe([
          [0.03, s * (h * 0.9 + 0.012)],
          [rim * 0.45, s * (h * 0.9 + 0.012)],
          [r1, s * h * 0.75],
        ]),
      );
    for (let i = 0; i < 8; i++)
      for (const s of [1, -1])
        put(
          'seam',
          spin(cyl(rim * 0.72, 0, s * (h * 0.84 + 0.004), 0.013, 0.013, 0.006, 'z'), (i / 8) * 2 * PI),
        );
  }
  // brake discs: left side in front, or both; one small one at the back
  const size = (c.brake == 'big' ? 0.76 : c.brake == 'sport' ? 0.7 : 0.6) * rim * (front ? 1 : 0.8),
    wave = c.brake == 'stock' ? 0 : 0.004;
  for (const s of front && c.brake == 'big' ? [-1, 1] : [-1]) {
    const z = s * discZ(w),
      shape = new T.Shape(),
      hole = new T.Path();
    for (let i = 0; i <= 80; i++) {
      const a = (i / 80) * 2 * PI,
        r = size + wave * sin(a * 10);
      shape[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r);
      hole[i ? 'lineTo' : 'moveTo'](cos(a) * size * 0.68, sin(a) * size * 0.68);
    }
    shape.holes.push(hole);
    const g = new T.ExtrudeGeometry(shape, { depth: 0.004, bevelEnabled: false });
    g.translate(0, 0, z - 0.002);
    put('disc', g);
    for (let i = 0; i < 5; i++)
      put('dark', spin(rbox(size * 0.42, 0, z, size * 0.62, 0.014, 0.005, 0.002), (i / 5) * 2 * PI));
  }
}
// How far the disc and caliper sit from the middle of the wheel.
export const discZ = (w) => w * 0.36 + 0.026;
export const caliperRadius = (c, rim) => (c.brake == 'big' ? 0.68 : c.brake == 'sport' ? 0.62 : 0.52) * rim;

// Curved fender over a wheel of radius R, from angle a0 (front) to a1 (rear), w wide.
export function fender([x, y], R, w, a0, a1, deep = 0.035) {
  const rows = [];
  for (let i = 0; i <= 10; i++) {
    const k = (i / 10) * 2 - 1;
    rows.push([(k * w) / 2, -deep * Math.abs(k) ** 3]);
  }
  const p = [],
    idx = [],
    n = 40;
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      a = a0 + (a1 - a0) * t,
      narrow = Math.min(1, 0.55 + 4 * Math.min(t, 1 - t));
    rows.forEach(([z, d], j) => {
      p.push(x + cos(a) * (R + d), y + sin(a) * (R + d), z * narrow);
      if (i < n && j < 10) {
        const q = i * 11 + j;
        idx.push(q, q + 11, q + 1, q + 1, q + 11, q + 12);
      }
    });
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
export { pipe };
