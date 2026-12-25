// The rider, shown on the test lot. Arms and legs bend to reach the grips and pegs, so any bike and handlebar fits.
import * as T from '../../../vendor/three.module.min.js';
import { ball, loft, merge, rod } from '../../lib/geometry.js';
import { gripAt } from './body/controls.js';
const { sin, cos, min, sqrt, PI } = Math;

const UPPER_ARM = 0.29,
  FOREARM = 0.28,
  THIGH = 0.43,
  SHIN = 0.44,
  TORSO = 0.5;
const UP = new T.Vector3(0, 1, 0);

// Lays a limb made along +y from a towards b.
function point(mesh, a, b) {
  mesh.position.copy(a);
  mesh.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
}
// Where an elbow or knee goes between a and b, bending towards bend.
function joint(a, b, l1, l2, bend) {
  const d = b.clone().sub(a),
    l = min(d.length(), (l1 + l2) * 0.999),
    k = (l1 * l1 - l2 * l2 + l * l) / (2 * l),
    h = sqrt(Math.max(0, l1 * l1 - k * k));
  d.normalize();
  const side = bend.clone().addScaledVector(d, -bend.dot(d)).normalize();
  return a.clone().addScaledVector(d, k).addScaledVector(side, h);
}

export function buildRider(c, d, M) {
  const root = new T.Group();
  const add = (mat, geos, tag = 'body') => {
    const m = new T.Mesh(merge(geos), M[mat]);
    m.castShadow = true;
    m.userData.tag = tag;
    root.add(m);
    return m;
  };
  const limb = (mat, l, r0, r1) =>
    add(mat, [rod([0, 0, 0], [0, l, 0], r0, r1, 14), ball(0, 0, 0, r0), ball(0, l, 0, r1)]);

  const lean = (d.rider * PI) / 180,
    hip = new T.Vector3(d.seat[0], d.seat[1] + 0.09, 0),
    along = (k, z = 0, out = 0) =>
      new T.Vector3(
        hip.x + sin(lean) * TORSO * k + cos(lean) * out,
        hip.y + cos(lean) * TORSO * k - sin(lean) * out,
        z,
      );
  // torso: built upright, then leaned
  const torso = loft(
    [
      [0, -0.085, 0.085, 0.15],
      [0.14, -0.08, 0.085, 0.14],
      [0.32, -0.1, 0.105, 0.18],
      [0.44, -0.095, 0.08, 0.19],
      [0.52, -0.05, 0.045, 0.1],
    ],
    { round: [0.12, 0.14], n: 2.4 },
  );
  torso.rotateZ(PI / 2);
  torso.rotateZ(-lean);
  torso.translate(hip.x, hip.y - 0.02, 0);
  add('jacket', [torso]);
  add('jeans', [ball(hip.x, hip.y - 0.02, 0, 0.125, 0.1, 0.155)]);
  const h = along(1.32, 0, 0.03 + d.rider * 0.0012);
  add('jacket', [rod(along(0.98).toArray(), h.toArray(), 0.055, 0.05)]);
  add('helmet', [
    ball(h.x, h.y + 0.03, 0, 0.135, 0.14, 0.118),
    ball(h.x + 0.05, h.y - 0.035, 0, 0.1, 0.075, 0.09),
  ]);
  add('visor', [ball(h.x + 0.045, h.y + 0.035, 0, 0.1, 0.052, 0.106)]);

  const arms = [1, -1].map((s) => ({
    s,
    shoulder: along(0.86, s * 0.175),
    upper: limb('jacket', UPPER_ARM, 0.056, 0.044),
    lower: limb('jacket', FOREARM, 0.044, 0.034),
    hand: add('leather', [ball(0, 0, 0, 0.045, 0.036, 0.048)]),
  }));
  for (const s of [1, -1]) {
    const [px, py, pz] = d.pegs,
      a = new T.Vector3(hip.x + 0.02, hip.y - 0.03, s * 0.09),
      ankle = new T.Vector3(px - 0.05, py + 0.085, s * (pz + 0.01)),
      knee = joint(a, ankle, THIGH, SHIN, new T.Vector3(1, 0.5, s * 0.22));
    point(limb('jeans', THIGH, 0.085, 0.06), a, knee);
    point(limb('jeans', SHIN, 0.06, 0.042), knee, ankle);
    const shoe = loft(
      [
        [-0.09, -0.045, 0.05, 0.04],
        [0.02, -0.045, 0.045, 0.045],
        [0.16, -0.045, 0.005, 0.042],
      ],
      { n: 3, round: [0.15, 0.2] },
    );
    shoe.translate(ankle.x + 0.02, ankle.y - 0.035, ankle.z);
    add('leather', [shoe]);
  }
  const grip = gripAt(c, d);
  // steer = the group that turns with the handlebar, whose bars sit dy higher than drawn
  root.userData.reach = (steer, dy) => {
    for (const { s, shoulder, upper, lower, hand } of arms) {
      const g = new T.Vector3(grip[0] + 0.012, grip[1] + 0.015 + dy, s * grip[2]).applyMatrix4(steer.matrix);
      g.y -= root.position.y;
      const elbow = joint(shoulder, g, UPPER_ARM, FOREARM, new T.Vector3(-0.25, -0.7, s * 0.8));
      point(upper, shoulder, elbow);
      point(lower, elbow, g);
      hand.position.copy(g);
    }
  };
  return root;
}
