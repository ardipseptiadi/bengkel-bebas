// Rims, tires and brakes.
import * as T from '../../../vendor/three.module.min.js';
import { lerp } from '../../lib/util.js';
import { cyl, rbox, merge } from '../../lib/geometry.js';
import { AXF, AXR } from './shape.js';
import { CARS } from './designs/index.js';
const { PI, sin, cos, min } = Math;

// r = how far the hub sits behind the spokes' outer end, l = depth of the lip.
const RIM = {
  steel: { r: 0, l: 0.02 },
  five: { r: 0.02, l: 0.03 },
  six: { r: 0.035, l: 0.04 },
  mesh: { r: 0.03, l: 0.045 },
  fan: { r: 0.045, l: 0.06 },
  dish: { r: 0.085, l: 0.1 },
  star: { r: 0.06, l: 0.075 },
};

// Tire outer radius.
export function tireR(c) {
  return (
    (CARS[c.car]?.ta || 0) +
    c.rimSize * 0.0127 +
    0.012 +
    { tall: 0.1, sport: 0.075, low: 0.055, slim: 0.04 }[c.profile]
  );
}
function spoke(R, w0, w1, th, face, hubZ, ang, fork = 0) {
  const s = new T.Shape(),
    r0 = 0.03,
    r1 = R - 0.008;
  s.moveTo(r0, -w0);
  s.quadraticCurveTo((r0 + r1) * 0.45, -w1 * 0.75, r1, -w1);
  s.lineTo(r1, w1);
  s.quadraticCurveTo((r0 + r1) * 0.45, w1 * 0.75, r0, w0);
  s.closePath();
  const g = new T.ExtrudeGeometry(s, {
    depth: th,
    bevelEnabled: true,
    bevelSize: 0.003,
    bevelThickness: 0.004,
    bevelSegments: 2,
    curveSegments: 5,
  });
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      k = (x - r0) / (r1 - r0);
    p.setZ(i, p.getZ(i) - th + lerp(hubZ, face, k * k * 0.55 + k * 0.45));
    if (fork) {
      p.setY(i, p.getY(i) + fork * k);
    }
  }
  g.computeVertexNormals();
  g.rotateZ(ang);
  return g;
}
function wheelGeo(c) {
  const R = c.rimSize * 0.0127,
    W = c.width / 1000,
    TR = tireR(c),
    d = RIM[c.rim],
    zo = W / 2,
    G = { tire: [], rim: [], lip: [], disc: [], trim: [], seam: [] };
  const lathe = (pts, n = 48) => {
    const g = new T.LatheGeometry(
      pts.map((p) => new T.Vector2(p[0], p[1])),
      n,
    );
    g.rotateX(PI / 2);
    return g;
  }; // axis y -> z
  const tw = c.profile == 'slim' ? W * 0.8 : W * 0.98,
    sh = min(0.03, (TR - R) * 0.5);
  G.tire.push(
    lathe(
      [
        [R - 0.004, -W / 2],
        [lerp(R, TR, 0.5), -W / 2 - 0.006],
        [TR - sh * 0.6, -tw / 2],
        [TR, -tw / 2 + sh],
        [TR, -0.022],
        [TR - 0.007, -0.02],
        [TR - 0.007, -0.012],
        [TR, -0.01],
        [TR, 0.01],
        [TR - 0.007, 0.012],
        [TR - 0.007, 0.02],
        [TR, 0.022],
        [TR, tw / 2 - sh],
        [TR - sh * 0.6, tw / 2],
        [lerp(R, TR, 0.5), W / 2 + 0.006],
        [R - 0.004, W / 2],
      ],
      56,
    ),
  );
  G.rim.push(
    lathe([
      [R, -zo],
      [R - 0.012, -zo + 0.02],
      [R - 0.03, -zo + 0.05],
      [R - 0.03, zo - d.l - 0.02],
      [R - 0.012, zo - d.l],
    ]),
  );
  G.lip.push(
    lathe([
      [R - 0.014, zo - d.l],
      [R - 0.008, zo - 0.012],
      [R + 0.003, zo],
      [R + 0.006, zo - 0.006],
    ]),
  );
  const f = zo - d.l + 0.004,
    h = f - d.r * 0.9,
    Ri = R - 0.012,
    add = (...a) => G.rim.push(spoke(...a));
  if (c.rim == 'steel') {
    G.rim.push(
      lathe([
        [0, f + 0.016],
        [0.05, f + 0.016],
        [0.075, f + 0.004],
        [R * 0.55, f + 0.012],
        [R * 0.9, f],
        [Ri, f - 0.006],
      ]),
    );
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 2 * PI,
        g = new T.CircleGeometry(0.013, 12);
      g.scale(1.6, 0.8, 1);
      g.translate(R * 0.76, 0, f + 0.0085);
      g.rotateZ(a);
      G.seam.push(g);
    }
  }
  if (c.rim == 'five') for (let i = 0; i < 5; i++) add(Ri, 0.022, 0.026, 0.022, f, h, (i / 5) * 2 * PI);
  if (c.rim == 'six') for (let i = 0; i < 6; i++) add(Ri, 0.017, 0.02, 0.028, f, h, (i / 6) * 2 * PI);
  if (c.rim == 'star')
    for (let i = 0; i < 5; i++) {
      add(Ri, 0.012, 0.008, 0.022, f, h, (i / 5) * 2 * PI, 0.034);
      add(Ri, 0.012, 0.008, 0.022, f, h, (i / 5) * 2 * PI, -0.034);
    }
  if (c.rim == 'mesh')
    for (let i = 0; i < 12; i++) {
      add(Ri, 0.005, 0.005, 0.016, f, h, (i / 12) * 2 * PI, 0.05);
      add(Ri, 0.005, 0.005, 0.016, f, h, (i / 12) * 2 * PI, -0.05);
    }
  if (c.rim == 'fan')
    for (let i = 0; i < 20; i++) add(Ri, 0.0035, 0.0085, 0.016, f, h, (i / 20) * 2 * PI, 0.012);
  if (c.rim == 'dish') for (let i = 0; i < 8; i++) add(Ri, 0.012, 0.014, 0.02, f, h, (i / 8) * 2 * PI);
  if (c.rim != 'steel') {
    G.rim.push(cyl(0, 0, h - 0.012, 0.05, 0.055, 0.026, 'z'));
    G.trim.push(cyl(0, 0, h + 0.004, 0.024, 0.026, 0.012, 'z'));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 2 * PI + 0.3;
      G.seam.push(cyl(cos(a) * 0.038, sin(a) * 0.038, h + 0.002, 0.005, 0.005, 0.004, 'z', false, 8));
    }
  }
  G.disc.push(
    cyl(
      0,
      0,
      zo - d.l - d.r - 0.055,
      min(R - 0.04, c.brake == 'big' ? 0.17 : 0.125),
      min(R - 0.04, c.brake == 'big' ? 0.17 : 0.125),
      0.018,
      'z',
      false,
      40,
    ),
  );
  return G;
}

// Adds the four wheels to root. Each is steer > cam > spin, so steering, camber and rolling stay independent.
export function addWheels(root, c, M) {
  const W = wheelGeo(c),
    geos = {};
  for (const m in W) if (W[m].length) geos[m] = merge(W[m]);
  const cg =
    c.brake != 'stock'
      ? merge([rbox(-0.105 - (c.brake == 'big' ? 0.03 : 0), 0.03, 0, 0.07, 0.15, 0.07, 0.02)])
      : null;
  for (const [x, s] of [
    [AXF, 1],
    [AXF, -1],
    [AXR, 1],
    [AXR, -1],
  ]) {
    const steer = new T.Group(),
      cam = new T.Group(),
      spin = new T.Group();
    steer.add(cam);
    cam.add(spin);
    for (const m in geos) {
      const k = new T.Mesh(geos[m], M[m]);
      k.userData.tag = 'wheels';
      k.castShadow = m == 'tire';
      spin.add(k);
    }
    if (cg) {
      const k = new T.Mesh(cg, M.cal);
      k.position.z = c.width / 2000 - RIM[c.rim].l - RIM[c.rim].r - 0.055;
      k.userData.tag = 'power';
      cam.add(k);
    }
    if (s < 0) cam.rotation.y = PI;
    root.add(steer);
    root.userData.wheels.push({ steer, cam, spin, x, s });
  }
}
