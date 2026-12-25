// Geometry helpers shared by every vehicle and prop. Units are metres.
import * as T from '../../vendor/three.module.min.js';
const { PI, sin, cos, min, max, abs, sign, sqrt } = Math;
function geo(pos, uv, idx) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Surface from f(a,b), both 0..1. Set p.a / p.b on the returned point to override its texture coordinates.
export function grid(nu, nv, f, flip) {
  const p = [],
    uv = [],
    ix = [];
  for (let i = 0; i <= nu; i++)
    for (let j = 0; j <= nv; j++) {
      const q = f(i / nu, j / nv);
      p.push(q.x, q.y, q.z);
      uv.push(q.a ?? i / nu, q.b ?? j / nv);
      if (i < nu && j < nv) {
        const a = i * (nv + 1) + j,
          b = a + nv + 1;
        flip ? ix.push(a, b, a + 1, b, b + 1, a + 1) : ix.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  return geo(p, uv, ix);
}

// Boxes and cylinders are given by centre, then size.
export const box = (x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) => {
  const g = new T.BoxGeometry(w, h, d);
  g.applyMatrix4(
    new T.Matrix4().compose(
      new T.Vector3(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
      new T.Vector3(1, 1, 1),
    ),
  );
  return g;
};
export const cyl = (x, y, z, r0, r1, h, ax = 'y', open = false, s = 24) => {
  const g = new T.CylinderGeometry(r0, r1, h, s, 1, open);
  if (ax == 'x') g.rotateZ(PI / 2);
  if (ax == 'z') g.rotateX(PI / 2);
  g.translate(x, y, z);
  return g;
};
// Box with rounded edges.
export const rbox = (x, y, z, w, h, d, r) => {
  const s = new T.Shape(),
    a = w / 2 - r,
    b = h / 2 - r;
  s.absarc(a, b, r, 0, PI / 2);
  s.absarc(-a, b, r, PI / 2, PI);
  s.absarc(-a, -b, r, PI, 1.5 * PI);
  s.absarc(a, -b, r, 1.5 * PI, 2 * PI);
  const g = new T.ExtrudeGeometry(s, {
    depth: d - 2 * r * 0.6,
    bevelEnabled: true,
    bevelSize: r * 0.6,
    bevelThickness: r * 0.6,
    bevelSegments: 4,
    curveSegments: 6,
    bevelOffset: -r * 0.6,
  });
  g.translate(x, y, z - d / 2 + r * 0.6);
  return g;
};

// Joins geometries into one, so each material costs a single draw call. Disposes the inputs.
export function merge(list) {
  const p = [],
    n = [],
    u = [];
  for (let g of list) {
    const h = g.index ? g.toNonIndexed() : g;
    const a = h.attributes;
    for (const v of a.position.array) p.push(v);
    for (const v of a.normal.array) n.push(v);
    if (a.uv) for (const v of a.uv.array) u.push(v);
    else for (let i = 0; i < a.position.count; i++) u.push(0, 0);
    g.dispose();
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  return g;
}

// Smooth curve through sorted [x, y] points, as a function of x.
export function curve(p) {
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

// Rounded body lying along x. stations are [x, bottom, top, half width] and are joined smoothly.
//   z      sideways position         n      squareness: 2 = oval, higher = boxier
//   round  how much of each end is rounded off, as a share of the length
//   belly  height of the widest point, 0 = bottom, 1 = top
export function loft(stations, { z = 0, n = 2.4, round = [0.12, 0.12], belly = 0.5, nu = 28, nv = 28 } = {}) {
  const at = [1, 2, 3].map((k) => curve(stations.map((s) => [s[0], s[k]]))),
    x0 = stations[0][0],
    x1 = stations.at(-1)[0],
    bend = (v) => sign(v) * abs(v) ** (2 / n),
    end = (t, r) => (t >= r ? 1 : sqrt(max(0, 1 - (1 - t / r) ** 2)));
  return grid(nu, nv, (a, b) => {
    const t = 0.5 - 0.5 * cos(a * PI),
      x = x0 + (x1 - x0) * t,
      [lo, hi, w] = at.map((f) => f(x)),
      k = min(end(t, round[0]), end(1 - t, round[1])),
      mid = lo + (hi - lo) * belly,
      g = (b * 2 - 0.5) * PI,
      s = bend(sin(g));
    return new T.Vector3(x, mid + s * k * (s > 0 ? hi - mid : mid - lo), z + w * k * bend(cos(g)));
  });
}
// Round pipe through [x, y, z] points.
export const pipe = (points, r, sides = 10, closed = false) =>
  new T.TubeGeometry(
    new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(...p)),
      closed,
      'catmullrom',
      0.5,
    ),
    points.length < 3 ? 1 : points.length * 8,
    r,
    sides,
    closed,
  );
// Cylinder from p to q, r0 thick at p and r1 at q.
export function rod(p, q, r0, r1 = r0, sides = 14) {
  const a = new T.Vector3(...p),
    d = new T.Vector3(...q).sub(a),
    g = new T.CylinderGeometry(r1, r0, d.length(), sides);
  g.translate(0, d.length() / 2, 0);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()));
  g.translate(a.x, a.y, a.z);
  return g;
}
// Rounded beam from [x, y] to [x, y], h high and w wide, centred on z.
export function beam([x0, y0], [x1, y1], h, w, z = 0) {
  const l = Math.hypot(x1 - x0, y1 - y0),
    g = rbox(0, 0, 0, l + h * 0.6, h, w, min(h, w) * 0.3);
  g.rotateZ(Math.atan2(y1 - y0, x1 - x0));
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, z);
  return g;
}
// Ellipsoid.
export function ball(x, y, z, rx, ry = rx, rz = rx) {
  const g = new T.SphereGeometry(1, 22, 16);
  g.scale(rx, ry, rz);
  g.translate(x, y, z);
  return g;
}
