// Geometry helpers shared by every vehicle and prop. Units are metres.
import * as T from '../../vendor/three.module.min.js';
const { PI } = Math;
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
