// Main body, wheel wells, windows and cabin.
import * as T from '../../../../vendor/three.module.min.js';
import { D, LOW, TOP, belt, roofY, AXF, AXR, ARCHY, ARCHR } from '../shape.js';
import { hull, panel, mirQ, sub } from '../panels.js';
import { grid, box, rbox } from '../../../lib/geometry.js';
import { lerp } from '../../../lib/util.js';
const { PI, min, max } = Math;

// Painted body and roof.
export function shell({ c, put }) {
  put('paint', 'body', hull(LOW));
  put('paint', 'cap', hull(TOP));
  if (!c.lite) put('paint', 'liner', hull(TOP));
}

// Floor and wheel wells.
export function underside({ d, put }) {
  const y0 = d.y0;
  put('body', 'well', box((AXF + AXR) / 2, y0 + 0.1, 0, AXF - AXR - 0.85, 0.18, 1.5));
  put('body', 'well', box((AXF + AXR) / 2, y0 + 0.18, 0, AXF - AXR + 0.9, 0.34, 0.8));
  for (const x of [AXF, AXR])
    for (const s of [1, -1]) {
      const w = new T.CylinderGeometry(ARCHR + 0.004, ARCHR + 0.004, 0.42, 40, 1, true);
      w.rotateX(PI / 2);
      w.translate(x, ARCHY, s * 0.62);
      const e = new T.CircleGeometry(ARCHR + 0.004, 32);
      e.translate(x, ARCHY, s * 0.42);
      for (const q of [w, e]) {
        const a = q.attributes.position;
        for (let i = 0; i < a.count; i++) a.setY(i, max(y0 + 0.01, a.getY(i)));
        put('body', 'well', q);
      }
    }
}

// Window openings. Each one is also cut out of the roof shell through an alpha map, so you can see inside.
// Windscreen, rear glass and side windows.
export function windows({ c, d, put, both, X, F, B, M }) {
  const cuts = [],
    cut = (q, m) => {
      cuts.push(q);
      if (m) cuts.push(mirQ(q));
    };
  const cq = (a, t0, t1, k = 0.97) => [
      [-a, t0],
      [a, t0],
      [a * k, t1],
      [-a * k, t1],
    ],
    rq = (a, t0, t1) => [
      [1 - a, t0],
      [1 + a, t0],
      [1 + a * 0.98, t1],
      [1 - a * 0.98, t1],
    ];
  cut(cq(0.2, ...d.ws));
  cut(rq(0.19, ...d.rw));
  put('paint', 'frame', panel(TOP, cq(0.212, d.ws[0] - 0.03, d.ws[1] + 0.03), 0.007, 0.03, 40, 12));
  put('paint', 'glass', panel(TOP, cq(0.2, ...d.ws), 0.01, 0.05, 40, 12));
  put('paint', 'frame', panel(TOP, rq(0.205, d.rw[0] - 0.03, d.rw[1] + 0.03), 0.007, 0.05, 34, 10));
  put('paint', 'glass', panel(TOP, rq(0.19, ...d.rw), 0.01, 0.07, 34, 10));
  const [t0, t1] = d.win,
    sg = (a, b, e, f, p, q) => [
      [X(a, p), p],
      [X(b, p), p],
      [X(e, q), q],
      [X(f, q), q],
    ];
  both(
    'paint',
    'frame',
    TOP,
    sg(
      F(t0 - 0.05) - 0.02,
      B(t0 - 0.05) + 0.05,
      B(t1 + 0.05) + 0.03,
      F(t1 + 0.05) - 0.01,
      t0 - 0.05,
      t1 + 0.05,
    ),
    0.007,
    0.05,
    46,
    14,
  );
  if (d.floatD)
    both(
      'paint',
      'gloss',
      TOP,
      [
        [0.68, t0 - 0.02],
        [0.79, t0 + 0.02],
        [0.79, t1 + 0.04],
        [0.69, t1 + 0.02],
      ],
      0.009,
      0.05,
      14,
      8,
    );
  {
    const px = [null, ...d.pillars, null];
    for (let i = 0; i < px.length - 1; i++) {
      const a = px[i],
        b = px[i + 1],
        lo0 = B(t0) + 0.1,
        lo1 = B(t1) + 0.07,
        hi0 = F(t0) - 0.09,
        hi1 = F(t1) - 0.05;
      const f0 = a == null ? hi0 : a - 0.03,
        f1 = a == null ? hi1 : min(hi1, a - 0.03),
        r0 = b == null ? lo0 : b + 0.03,
        r1 = b == null ? lo1 : max(lo1, b + 0.03);
      if (f0 - r0 > 0.08) {
        const q = sg(f0, r0, min(r1, f1 - 0.02), f1, t0, t1);
        both('paint', 'glass', TOP, q, 0.01, 0.05, 18, 14);
        cut(q, 1);
      }
    }
  }
  {
    const h = c.lite ? null : holeTex(d.id, cuts);
    for (const m of ['cap', 'frame', 'liner']) {
      M[m].alphaMap = h;
      M[m].needsUpdate = true;
    }
  }
  // chrome or black line under the side windows
  const trimM = c.finish == 'matte' || c.grille != 'chrome' ? 'gloss' : 'chrome';
  both(
    'paint',
    trimM,
    TOP,
    sg(
      F(t0 - 0.05) - 0.03,
      B(t0 - 0.05) + 0.05,
      B(t0 - 0.02) + 0.05,
      F(t0 - 0.02) - 0.03,
      t0 - 0.055,
      t0 - 0.03,
    ),
    0.013,
    0.02,
    40,
    2,
  );
}

const holes = {};
function holeTex(id, qs) {
  return (holes[id] ??= (() => {
    const W = 2048,
      H = 256,
      c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, W, H);
    x.fillStyle = x.strokeStyle = '#000';
    x.lineJoin = 'round';
    x.lineWidth = 7;
    for (const q0 of qs)
      for (const o of [0, 2]) {
        const q = sub(q0, 0.03, 0.97, 0.06, 0.94);
        x.beginPath();
        q.forEach(([u, t], i) => x[i ? 'lineTo' : 'moveTo'](((u + o) / 2) * W, (1 - t / 2) * H));
        x.closePath();
        x.fill();
        x.stroke();
      }
    const t = new T.CanvasTexture(c);
    t.wrapS = T.RepeatWrapping;
    t.anisotropy = 4;
    return t;
  })());
}

// Shelf, dashboard, right-hand-drive wheel, seats and mirror.
export function cabin({ c, d, put }) {
  if (c.lite) return;
  const xa = TOP(0, 0.06).x - 0.06,
    xb = TOP(1, 0.06).x + 0.08,
    zw = TOP(0.5, 0.02).z - 0.05,
    by = (x) => belt(x) + D.low.crown;
  put(
    'paint',
    'dash',
    grid(
      16,
      6,
      (a, b) => {
        const x = lerp(xa, xb, a);
        return new T.Vector3(x, by(x) + 0.012, lerp(-zw, zw, b));
      },
      true,
    ),
  );
  const dx = TOP(0.3, 0.1).x - 0.12;
  put('paint', 'dash', rbox(dx, by(dx) + 0.03, 0, 0.34, 0.13, zw * 1.9, 0.05));
  put('paint', 'dash', rbox(dx - 0.12, by(dx) + 0.1, zw * 0.45, 0.12, 0.07, 0.3, 0.03));
  const sw = new T.TorusGeometry(0.155, 0.013, 8, 28);
  sw.rotateY(PI / 2);
  sw.rotateZ(0.38);
  sw.translate(dx - 0.25, by(dx) + 0.05, zw * 0.47);
  put('paint', 'dash', sw);
  d.seats.forEach((x, i) => {
    const y = by(x),
      rh = roofY(x) - y;
    for (const z of i == 0 ? [-0.46, 0.46] : [-0.52, 0, 0.52]) {
      const g = rbox(0, 0, 0, 0.13, min(0.5, rh * 0.85), i ? 0.42 : 0.46, 0.05);
      g.rotateZ(0.16);
      g.translate(x, y + min(0.25, rh * 0.42) - 0.12, z * zw);
      put('paint', 'seat', g);
      const k = rbox(0, 0, 0, 0.09, 0.13, 0.24, 0.04);
      k.rotateZ(0.12);
      k.translate(x - 0.05, y + min(0.42, rh * 0.72), z * zw);
      put('paint', 'seat', k);
    }
  });
  const m = TOP(0, 0.8);
  put('paint', 'dash', rbox(m.x - 0.12, m.y - 0.02, 0, 0.03, 0.06, 0.2, 0.012));
}
