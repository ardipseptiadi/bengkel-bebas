// Seams, handles, mirrors, trim and plates.
import * as T from '../../../../vendor/three.module.min.js';
import { LOW, TOP, belt, AXF, AXR, ARCHY, ARCHR, sideZ } from '../shape.js';
import { arch } from '../panels.js';
import { box, rbox } from '../../../lib/geometry.js';
import { lerp, run } from '../../../lib/util.js';
const { PI, max, abs } = Math;

// Lines around the doors, hood and trunk.
export function seams({ d, L, lines, both, put }) {
  const y0 = d.y0,
    rA = AXR + ARCHR + 0.05;
  const [dA, dB, dC] = d.doors,
    ts = (t) => lerp(0.1, 0.98, t);
  lines(run(12, (k) => [L(dA, ts(k)), ts(k)]));
  lines(run(12, (k) => [L(dB, ts(k)), ts(k)]));
  lines(run(16, (k) => [L(lerp(dA, rA + 0.02, k), 0.1), 0.1]));
  if (dC != null)
    lines(
      run(14, (k) => {
        const t = ts(k),
          y = lerp(y0, belt(dC), t),
          q = y - ARCHY,
          w = ARCHR + 0.05,
          ax = abs(q) < w ? AXR + Math.sqrt(w * w - q * q) : -9;
        return [L(max(dC, ax), t), t];
      }),
    );
  lines(
    run(14, (k) => [0.215 * k, 0.93]),
    0.008,
  );
  lines(
    run(8, (k) => [lerp(0.215, L(dA + 0.12, 1), k), lerp(0.93, 1.05, k * k)]),
    0.008,
  );
  if (d.hatch < 0.95)
    lines(
      run(12, (k) => [lerp(0.8, 1, k), d.hatch]),
      0.008,
    );
  lines(
    run(8, (k) => [0.8, lerp(d.hatch, 0.99, k)]),
    0.008,
  );
  if (!d.sedan && !d.bed)
    lines(
      run(12, (k) => [0.755, lerp(0.1, 0.85, k)]),
      0.008,
      0.009,
      TOP,
    );
  if (d.strip) {
    both(
      'body',
      'trim',
      LOW,
      [
        [L(AXF - ARCHR - 0.03, 0.4), d.strip[0]],
        [L(rA + 0.0, 0.4), d.strip[0]],
        [L(rA + 0.0, 0.4), d.strip[1]],
        [L(AXF - ARCHR - 0.03, 0.4), d.strip[1]],
      ],
      0.012,
      0.001,
      40,
      2,
    );
  }
}

// Door handles, mirrors, arch lips, cladding and wipers.
export function sideDetails({ c, d, put, both, L, X, Y, F }) {
  const [, dB, dC] = d.doors;
  for (const s of [1, -1]) {
    const h = (x) => {
      const y = Y(x, 0.86),
        z = sideZ(x, y);
      put(
        'paint',
        c.grille == 'chrome' && !(d.id == 'jdm') ? 'chrome' : 'body',
        rbox(x, y, s * (z + 0.018), 0.18, 0.026, 0.022, 0.011),
      );
      put('paint', 'seam', box(x, y - 0.002, s * z, 0.12, 0.042, 0.008));
    };
    h(dB + 0.17);
    if (dC != null) h(dC + 0.14);
    const sq = ['diesel', 'pick', 'jip'].includes(d.id),
      mx = F(0.1) - 0.06,
      my = belt(mx) + 0.09,
      mz = TOP(X(mx, 0.1), 0.1).z,
      m = sq ? rbox(0, 0, 0, 0.09, 0.16, 0.2, 0.025) : new T.SphereGeometry(1, 20, 14);
    if (!sq) m.scale(0.07, 0.062, 0.105);
    m.translate(mx, my + 0.02, s * (mz + 0.15));
    put('paint', sq ? 'trim' : 'roof', m);
    put('paint', 'trim', box(mx + 0.02, my - 0.035, s * (mz + 0.045), 0.06, 0.03, 0.14));
    const g = new T.CircleGeometry(1, 20);
    g.scale(0.085, sq ? 0.065 : 0.048, 1);
    g.rotateY(-PI / 2);
    g.translate(mx - (sq ? 0.047 : 0.068), my + 0.02, s * (mz + 0.155));
    put('paint', 'chrome', g);
    for (const x of [AXF, AXR])
      put(
        'body',
        'trim',
        arch(x, s, ARCHR - 0.012, ARCHR + (d.clad ? 0.055 : 0.012), 0.001, d.clad ? 0.016 : 0.006),
      );
  }
  if (d.clad)
    both(
      'body',
      'trim',
      LOW,
      [
        [L(AXF - ARCHR - 0.04, 0.02), 0.01],
        [L(AXR + ARCHR + 0.04, 0.02), 0.01],
        [L(AXR + ARCHR + 0.05, 0.17), 0.17],
        [L(AXF - ARCHR - 0.05, 0.17), 0.17],
      ],
      0.01,
      0.05,
      40,
      4,
    );
  {
    const p = TOP(0, d.ws[0]);
    for (const z of [-0.15, 0.42]) {
      const g = new T.BoxGeometry(0.014, 0.012, 0.52);
      g.rotateY(0.08);
      g.translate(p.x - 0.005, p.y + 0.012, z);
      put('paint', 'trim', g);
    }
  }
}

// License plates.
export function plates({ d, put }) {
  for (const [S, u, t, s] of [
    [LOW, 0, d.plateF, 1],
    [LOW, 1, d.plateR, -1],
  ]) {
    const p = S(u, t),
      g = new T.PlaneGeometry(0.43, 0.135);
    g.rotateY((s * PI) / 2);
    g.translate(p.x + s * 0.032, p.y, 0);
    put('body', 'plate', g);
    put('body', 'trim', box(p.x + s * 0.02, p.y, 0, 0.02, 0.15, 0.45));
  }
}
