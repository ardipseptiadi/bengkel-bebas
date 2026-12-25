// Skirts, fenders, hoods and spoilers.
import * as T from '../../../../vendor/three.module.min.js';
import { D, LOW, TOP, belt, roofY, AXF, AXR, ARCHY, ARCHR, sideZ, hoodY } from '../shape.js';
import { sweep, arch } from '../panels.js';
import { grid, box, cyl, rbox } from '../../../lib/geometry.js';
import { lerp } from '../../../lib/util.js';
const { PI, sin, cos, max, abs } = Math;

// Side skirts.
export function skirts({ c, put, L }) {
  const rA = AXR + ARCHR + 0.05;
  if (c.side != 'stock') {
    const cb = c.side == 'carbon',
      o = cb ? 0.075 : 0.035;
    for (const s of [1, -1]) {
      const a = L(AXF - ARCHR - 0.06, 0.06),
        b = L(rA + 0.01, 0.06);
      put(
        'body',
        cb ? 'carbon' : 'body',
        sweep(
          LOW,
          s * (s > 0 ? a : b),
          s * (s > 0 ? b : a),
          0.1,
          cb
            ? [
                [-0.05, -0.06],
                [o, -0.08],
                [o, -0.094],
                [-0.05, -0.1],
              ]
            : [
                [-0.006, 0.05],
                [o, -0.02],
                [o, -0.09],
                [-0.05, -0.1],
              ],
          30,
        ),
      );
    }
  }
}

// Fender flares and widebody.
export function flares({ c, put }) {
  if (c.flare != 'none') {
    const w = c.flare == 'wide',
      m = w && c.flareMat == 'body' ? 'body' : 'trim';
    for (const s of [1, -1])
      for (const x of [AXF, AXR]) {
        put('body', m, arch(x, s, ARCHR + 0.001, ARCHR + (w ? 0.12 : 0.06), 0.002, w ? 0.075 : 0.028));
        if (w)
          for (let i = 0; i < 7; i++) {
            const a = lerp(0.15, PI - 0.15, i / 6),
              r = ARCHR + 0.095,
              px = x + cos(a) * r,
              py = ARCHY + sin(a) * r;
            put(
              'body',
              'chrome',
              cyl(px, py, s * (sideZ(px, py) + 0.022), 0.008, 0.008, 0.008, 'z', false, 8),
            );
          }
      }
  }
}

// Carbon hood and hood scoop.
export function hood({ c, put }) {
  const hA = TOP(0, 0.02).x + 0.05,
    hB = LOW(0, 1).x - 0.03;
  if (c.hood == 'carbon')
    put(
      'body',
      'carbon',
      grid(
        16,
        22,
        (a, b) => {
          const x = lerp(hA, hB, a),
            W = lerp(0.68, 0.55, a * a),
            z = lerp(-W, W, b),
            p = new T.Vector3(x, hoodY(x, z) + 0.005, z);
          p.a = x * 8;
          p.b = z * 8;
          return p;
        },
        true,
      ),
    );
  if (c.hood == 'scoop') {
    const a0 = lerp(hA, hB, 0.12),
      a1 = lerp(hA, hB, 0.62),
      q = (b) => Math.pow(max(0, sin(b * PI)), 0.35);
    put(
      'body',
      'body',
      grid(
        12,
        14,
        (a, b) => {
          const x = lerp(a0, a1, a),
            z = lerp(-0.2, 0.2, b);
          return new T.Vector3(x, hoodY(x, z) - 0.004 + 0.06 * q(b) * Math.pow(a, 0.6), z);
        },
        true,
      ),
    );
    put(
      'body',
      'seam',
      grid(1, 14, (a, b) => {
        const z = lerp(-0.2, 0.2, b);
        return new T.Vector3(a1 + 0.001, hoodY(a1, z) - 0.006 + a * 0.058 * q(b), z);
      }),
    );
  }
}

// Roof spoiler, trunk lip and GT wing.
export function spoiler({ c, d, put }) {
  const rr = TOP(1, 1),
    wz = TOP(0.75, 1).z + 0.02,
    ry = roofTop,
    tail = LOW(1, 1).x;
  if (c.wing == 'roof' && d.bed) {
    const b = d.bed;
    put('body', 'body', rbox(b.x1 - 0.05, belt(-1.5) + b.h + 0.075, 0, 0.2, 0.03, d.track * 2, 0.012));
  } else if (c.wing == 'roof') {
    if (d.sedan) {
      const x0 = tail + 0.17,
        W = 0.7;
      put(
        'body',
        'body',
        grid(8, 24, (a, b) => {
          const z = lerp(-W, W, b),
            e = 1 - Math.pow(abs(b * 2 - 1), 6) * 0.5;
          return new T.Vector3(lerp(x0, x0 - 0.21 * e, a), belt(-2.1) + 0.025 + 0.075 * a * a * e, z);
        }),
      );
      put(
        'body',
        'trim',
        grid(1, 24, (a, b) => {
          const z = lerp(-W, W, b),
            e = 1 - Math.pow(abs(b * 2 - 1), 6) * 0.5;
          return new T.Vector3(
            x0 - 0.21 * e + a * 0.05,
            belt(-2.1) + 0.025 + 0.075 * e * (1 - a) - 0.01 * a,
            z,
          );
        }),
      );
    } else {
      const e = (b) => 1 - Math.pow(abs(b * 2 - 1), 6) * 0.35,
        y = (z) => ry(rr.x, z);
      put(
        'body',
        'roof',
        grid(8, 24, (a, b) => {
          const z = lerp(-wz, wz, b);
          return new T.Vector3(lerp(rr.x + 0.12, rr.x - 0.27 * e(b), a), y(z) - 0.012 + 0.01 * a, z);
        }),
      );
      put(
        'body',
        'trim',
        grid(2, 24, (a, b) => {
          const z = lerp(-wz, wz, b);
          return new T.Vector3(lerp(rr.x - 0.27 * e(b), rr.x - 0.08, a), y(z) - 0.002 - 0.06 * a, z);
        }),
      );
    }
  }
  if (c.wing == 'gt') {
    const low = d.sedan || d.bed,
      base = d.bed ? belt(-1.5) + d.bed.h + 0.05 : d.sedan ? belt(-1.95) + 0.02 : ry(rr.x),
      wy = base + (low ? 0.3 : 0.17),
      wx = low ? tail + 0.1 : rr.x - 0.08,
      g = new T.Shape();
    g.moveTo(0.13, 0);
    g.quadraticCurveTo(0.08, 0.035, -0.13, 0.045);
    g.quadraticCurveTo(0.04, 0, 0.13, 0);
    const e = new T.ExtrudeGeometry(g, { depth: 1.5, bevelEnabled: false, curveSegments: 10 });
    e.translate(wx, wy, -0.75);
    put('body', 'carbon', e);
    for (const s of [1, -1]) {
      put('body', 'carbon', box(wx, wy + 0.01, s * 0.755, 0.32, 0.15, 0.008));
      put(
        'body',
        'rack',
        box(wx + 0.04, (wy + base) / 2, s * 0.42, 0.12, wy - base + 0.06, 0.012, 0, 0, 0.15),
      );
    }
  }
}

// Height of the crowned roof at (x, z).
export const roofTop = (x, z = 0) => roofY(x) + D.top.crown * (1 - (z / 0.6) ** 2);
