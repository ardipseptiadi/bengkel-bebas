// The body surfaces of a car, worked out from its design.
// Points on a surface are addressed as (u,t): see designs/index.js for the convention.
// Car space: +x forward, +y up, +z right side.
import * as T from '../../../vendor/three.module.min.js';
import { lerp } from '../../lib/util.js';
import { CARS, DEFAULT_CAR } from './designs/index.js';
const { PI, sin, cos, min, max, abs, hypot } = Math;

// The car being built. useDesign() sets these; every body part reads them.
export let D; // its design
export let LOW, TOP; // surfaces (u,t) => point: lower body, and glasshouse
export let belt, roofY; // x => height of the beltline, and of the roof
export let AXF, AXR, ARCHY, ARCHR; // front and rear axle x, wheel arch centre height and radius

function crv(p) {
  // smooth curve through sorted [x,y] points
  const n = p.length,
    m = p.map((q, i) => {
      const a = p[max(0, i - 1)],
        b = p[min(n - 1, i + 1)];
      return (b[1] - a[1]) / (b[0] - a[0]);
    });
  return (x) => {
    if (x <= p[0][0]) return p[0][1];
    if (x >= p[n - 1][0]) return p[n - 1][1];
    let i = 0;
    while (x > p[i + 1][0]) i++;
    const h = p[i + 1][0] - p[i][0],
      s = (x - p[i][0]) / h,
      s2 = s * s,
      s3 = s2 * s;
    return (
      (2 * s3 - 3 * s2 + 1) * p[i][1] +
      (s3 - 2 * s2 + s) * h * m[i] +
      (3 * s2 - 2 * s3) * p[i + 1][1] +
      (s3 - s2) * h * m[i + 1]
    );
  };
}
function ring(u, o) {
  let k, a;
  if (u < 0.2) {
    k = u / 0.2;
    return [o.xf - o.bf * k * k, k * (o.w - o.fz)];
  }
  if (u < 0.3) {
    a = ((u - 0.2) * 10 * PI) / 2;
    return [o.xf - o.bf - o.fx * (1 - cos(a)), o.w - o.fz + o.fz * sin(a)];
  }
  if (u < 0.7) {
    k = (u - 0.3) / 0.4;
    return [lerp(o.xf - o.bf - o.fx, o.xr + o.br + o.rx, k), o.w];
  }
  if (u < 0.8) {
    a = ((u - 0.7) * 10 * PI) / 2;
    return [o.xr + o.br + o.rx * (1 - sin(a)), o.w - o.rz + o.rz * cos(a)];
  }
  k = (1 - u) / 0.2;
  return [o.xr + o.br * k * k, k * (o.w - o.rz)];
}
function surface(d) {
  // t 0..1 = wall, 1..2 = closing cap
  return (u, t) => {
    let s = 1;
    if (u < 0) {
      u = -u;
      s = -1;
    }
    if (u > 1) {
      u = 2 - u;
      s = -s;
    }
    const w = min(t, 1),
      r = ring(u, {
        xf: d.xf(w),
        xr: d.xr(w),
        w: d.w(w),
        bf: d.bf,
        br: d.br,
        fx: d.fx,
        fz: d.fz,
        rx: d.rx,
        rz: d.rz,
      });
    let x = r[0],
      z = r[1],
      y = lerp(d.y0(x), d.y1(x), d.yt(w));
    if (t > 1) {
      const k = t - 1,
        cx = max(d.cap[0], min(d.cap[1], x));
      x = lerp(x, cx, k);
      z = lerp(z, 0, k);
      y = d.y1(x) + d.crown * (1 - (1 - k) * (1 - k));
    }
    return new T.Vector3(x, y, z * s);
  };
}
const cache = {};
export function useDesign(id) {
  const d = CARS[id] || CARS[DEFAULT_CAR];
  const c = (cache[d.id] ??= (() => {
    const b = crv(d.belt),
      ry = crv(d.roof),
      S = (o, y0, y1) => surface({ ...o, xf: crv(o.xf), xr: crv(o.xr), w: crv(o.w), yt: crv(o.yt), y0, y1 });
    return { b, ry, low: S(d.low, () => d.y0, b), top: S(d.top, (x) => b(x) - 0.03, ry) };
  })());
  D = d;
  LOW = c.low;
  TOP = c.top;
  belt = c.b;
  roofY = c.ry;
  AXF = d.axf;
  AXR = d.axr;
  ARCHY = d.ay;
  ARCHR = d.ar;
  return d;
}

// u of the point at length x along the right side, at height t.
export function uAt(S, x, t) {
  let a = 0.2,
    b = 0.8;
  for (let i = 0; i < 18; i++) {
    const m = (a + b) / 2;
    S(m, t).x > x ? (a = m) : (b = m);
  }
  return (a + b) / 2;
}
// Half width of the lower body at (x, y).
export function sideZ(x, y) {
  const t = max(0, min(1, (y - D.y0) / (belt(x) - D.y0)));
  return LOW(uAt(LOW, x, t), t).z;
}
export function hoodY(x, z) {
  // height of the bonnet cap under (x,z)
  z = abs(z);
  let k;
  const cx = D.low.cap[1];
  if (x <= cx) {
    k = 1 - z / LOW(uAt(LOW, x, 1), 1).z;
  } else {
    const g = Math.atan2(z, x - cx);
    let a = 0,
      b = 0.45;
    for (let i = 0; i < 16; i++) {
      const m = (a + b) / 2,
        p = LOW(m, 1);
      Math.atan2(p.z, p.x - cx) < g ? (a = m) : (b = m);
    }
    const p = LOW(a, 1);
    k = 1 - hypot(z, x - cx) / hypot(p.z, p.x - cx);
  }
  k = max(0, min(1, k));
  return belt(x) + D.low.crown * (1 - (1 - k) * (1 - k));
}
