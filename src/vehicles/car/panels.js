// Everything on the body is a patch laid on one of the surfaces in shape.js.
// A patch q is [bottomStart, bottomEnd, topEnd, topStart], each a [u,t] pair.
import * as T from '../../../vendor/three.module.min.js';
import { lerp } from '../../lib/util.js';
import { grid } from '../../lib/geometry.js';
import { D, ARCHY, sideZ } from './shape.js';
const { PI, sin, cos, min, max, hypot } = Math;

// The whole surface, closed over the top.
export function hull(S, cap = 8) {
  const us = [];
  const seg = (a, b, n) => {
    for (let i = 0; i < n; i++) us.push(lerp(a, b, i / n));
  };
  seg(0, 0.2, 8);
  seg(0.2, 0.3, 10);
  seg(0.3, 0.7, 30);
  seg(0.7, 0.8, 8);
  seg(0.8, 1, 6);
  const half = us.slice();
  us.push(1);
  for (let i = half.length - 1; i >= 0; i--) us.push(2 - half[i]);
  const nt = 26,
    ts = [];
  for (let i = 0; i <= nt; i++) ts.push(i / nt);
  for (let i = 1; i <= cap; i++) ts.push(1 + i / cap);
  const g = grid(us.length - 1, ts.length - 1, (i, j) => {
    const p = S(us[Math.round(i * (us.length - 1))], ts[Math.round(j * (ts.length - 1))]);
    p.a = us[Math.round(i * (us.length - 1))] / 2;
    p.b = ts[Math.round(j * (ts.length - 1))] / 2;
    return p;
  });
  // weld the seam normals at u=0
  const n = g.attributes.normal,
    m = ts.length,
    L = (us.length - 1) * m;
  for (let j = 0; j < m; j++) {
    const x = n.getX(j) + n.getX(L + j),
      y = n.getY(j) + n.getY(L + j),
      k = hypot(x, y) || 1;
    n.setXYZ(j, x / k, y / k, 0);
    n.setXYZ(L + j, x / k, y / k, 0);
  }
  return g;
}
// Outward normal of surface S at (u,t).
export function nrm(S, u, t) {
  const e = 0.004,
    a = S(u + e, t).sub(S(u - e, t)),
    b = S(u, min(t + e, 2)).sub(S(u, max(0, t - e)));
  return b.cross(a).normalize();
}

// Patch q raised by off; r = corner rounding 0..0.5; nu, nv = detail.
export function panel(S, q, off = 0.004, r = 0.1, nu = 20, nv = 10) {
  return grid(nu, nv, (a, b) => {
    let e = min(b, 1 - b) / max(r, 1e-4);
    e = e < 1 ? (1 - Math.sqrt(1 - (1 - e) * (1 - e))) * r * 0.45 : 0;
    const k = lerp(e, 1 - e, a),
      u = lerp(lerp(q[0][0], q[1][0], k), lerp(q[3][0], q[2][0], k), b),
      t = lerp(lerp(q[0][1], q[1][1], k), lerp(q[3][1], q[2][1], k), b);
    const p = S(u, t).addScaledVector(nrm(S, u, t), off);
    p.a = u / 2;
    p.b = t / 2;
    return p;
  });
}
// The same patch on the left side of the car.
export const mirQ = (q) => q.map(([u, t]) => [-u, t]);
// Point inside patch q, a across and b up, both 0..1.
export const at = (q, a, b) => [
  lerp(lerp(q[0][0], q[1][0], a), lerp(q[3][0], q[2][0], a), b),
  lerp(lerp(q[0][1], q[1][1], a), lerp(q[3][1], q[2][1], a), b),
];
// Smaller patch inside q.
export const sub = (q, a0, a1, b0, b1) => [at(q, a0, b0), at(q, a1, b0), at(q, a1, b1), at(q, a0, b1)];

// Seam along [u,t] points.
export function line(S, pts, w = 0.007, off = 0.0025) {
  const P = pts.map(([u, t]) => S(u, t).addScaledVector(nrm(S, u, t), off)),
    N = pts.map(([u, t]) => nrm(S, u, t)),
    n = P.length;
  return grid(n - 1, 1, (a, b) => {
    const i = Math.round(a * (n - 1)),
      d = P[min(n - 1, i + 1)]
        .clone()
        .sub(P[max(0, i - 1)])
        .cross(N[i])
        .normalize();
    return P[i].clone().addScaledVector(d, (b - 0.5) * w);
  });
}

// Cross-section prof ([[out,up]...]) swept along the body edge from u0 to u1.
export function sweep(S, u0, u1, t, prof, n = 40) {
  const m = prof.length;
  return grid(n, m, (a, b) => {
    const u = lerp(u0, u1, a),
      j = Math.round(b * m) % m,
      p = S(u, t),
      q = S(u + 0.002, t).sub(S(u - 0.002, t));
    const o = new T.Vector3(q.z, 0, -q.x).normalize();
    const taper = min(1, min(a, 1 - a) * 14 + 0.25);
    p.x -= o.x * -prof[j][0] * taper;
    p.z -= o.z * -prof[j][0] * taper;
    p.y += prof[j][1];
    p.a = a * n * 0.5;
    p.b = (j / m) * 2;
    return p;
  });
}

// Band around a wheel arch.
export function arch(cx, side, r0, r1, out0, out1, a0 = -0.24, a1 = PI + 0.24, n = 36) {
  const rows = [
    [r0, -0.05],
    [r0, out1],
    [lerp(r0, r1, 0.45), out1 * 0.98],
    [r1, out0],
  ];
  return grid(n, 3, (a, b) => {
    const [r, o] = rows[Math.round(b * 3)],
      g = lerp(a0, a1, a),
      x = cx + cos(g) * r,
      y = max(D.y0, ARCHY + sin(g) * r);
    const p = new T.Vector3(x, y, (sideZ(x, y) + o) * side);
    p.a = a * 12;
    p.b = b * 2;
    return p;
  });
}
