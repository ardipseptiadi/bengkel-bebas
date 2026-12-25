// Front fork, swingarm, shocks, chain and stand.
import * as T from '../../../../vendor/three.module.min.js';
import { ball, beam, cyl, pipe, rbox, rod } from '../../../lib/geometry.js';
import { caliperRadius, discZ, fender } from './wheels.js';
const { PI, sin, cos } = Math;

export function fork({ c, d, put, front, dy }) {
  const [hx, hy] = d.head,
    top = [hx, hy + dy],
    dx = d.axf - hx,
    drop = front.R - top[1],
    at = (k, forward = 0) => [hx + dx * k + forward, top[1] + drop * k], // along the fork, 0 = top, 1 = axle
    z = discZ(front.w) + 0.03,
    sides = d.scooterFork ? [] : [1, -1];
  const covered = d.forkCover && c.cover == 'full'; // the front cover hides the top
  const thick = d.usdFork ? 0.027 : 0.017;
  for (const s of sides) {
    const zs = s * z,
      p = (k) => [...at(k), zs];
    if (d.usdFork) {
      put('stance', 'fork', rod(p(-0.02), p(0.62), thick), 'fork');
      put('stance', 'chrome', rod(p(0.6), p(0.92), 0.02), 'fork');
      put('stance', 'dark', rod(p(0.88), p(1.04), 0.026, 0.024), 'fork');
    } else {
      put('stance', 'fork', rod(p(covered ? 0.38 : 0.05), p(0.6), thick), 'fork');
      put('stance', 'engine', rod(p(0.52), p(1.03), 0.024, 0.026), 'fork');
      if (covered) put('body', 'trim', rod(p(0.38), p(0.6), 0.03, 0.028), 'fork');
      else put('stance', 'seam', rod(p(0.5), p(0.54), 0.026), 'fork');
    }
  }
  if (d.scooterFork) {
    // a tube inside the front column, then one arm down the left side of the wheel
    const low = [hx + 0.12, front.R * 2 + 0.035];
    put('stance', 'dark', rod([hx, top[1], 0], [...low, 0], 0.024), 'fork');
    put(
      'stance',
      'dark',
      pipe(
        [
          [...low, 0],
          [low[0] + 0.02, low[1] - 0.02, -z],
          [d.axf - 0.03, front.R, -z],
        ],
        0.02,
      ),
      'fork',
    );
  } else {
    for (const k of covered ? [] : [0.02, 0.27])
      put('stance', 'dark', beam(at(k, -0.035), at(k, 0.02), 0.03, z * 2 + 0.05), 'fork');
    put('stance', 'dark', rod([...at(covered ? 0.1 : -0.05), 0], [...at(0.3), 0], 0.022), 'fork');
  }
  put('stance', 'chrome', cyl(d.axf, front.R, 0, 0.011, 0.011, z * 2 + 0.07, 'z'), 'fork');
  // calipers behind the fork leg
  const r = caliperRadius(c, front.rim),
    a = PI * 0.8;
  for (const s of c.brake == 'big' ? [-1, 1] : [-1]) {
    const g = rbox(0, 0, 0, 0.04, 0.085, 0.045, 0.012);
    g.rotateZ(a - PI);
    g.translate(d.axf + cos(a) * r, front.R + sin(a) * r, s * (discZ(front.w) + 0.004));
    put('power', c.brake == 'stock' ? 'dark' : 'cal', g, 'fork');
  }
  if (c.fender != 'none' && !(d.fender.own && c.fender == 'stock')) {
    const short = c.fender == 'short',
      f = d.fender;
    put(
      'body',
      f.mat || 'body',
      fender(
        [d.axf, front.R],
        front.R + 0.022,
        front.w + f.w,
        short ? 0.9 : f.a0,
        short ? 2.5 : f.a1,
        f.deep,
      ),
      'fork',
    );
    if (!d.scooterFork)
      for (const s of [1, -1])
        put(
          'body',
          'dark',
          rod([...at(0.56), s * z], [d.axf - 0.03, front.R * 1.95, s * (front.w / 2)], 0.006),
          'fork',
        );
  }
}

const coil = (p, q, r, wire, turns = 8) => {
  const a = new T.Vector3(...p),
    dir = new T.Vector3(...q).sub(a),
    l = dir.length(),
    turn = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize()),
    points = [];
  for (let i = 0; i <= turns * 12; i++) {
    const g = (i / 12) * 2 * PI,
      v = new T.Vector3(cos(g) * r, (i / (turns * 12)) * l, sin(g) * r).applyQuaternion(turn).add(a);
    points.push(v);
  }
  return new T.TubeGeometry(new T.CatmullRomCurve3(points), turns * 14, wire, 6);
};
export function shock(put, c, p, q) {
  const at = (k) => p.map((v, i) => v + (q[i] - v) * k);
  put('stance', 'dark', rod(p, at(0.5), 0.016), 'chassis');
  put('stance', 'chrome', rod(at(0.4), q, 0.009), 'chassis');
  put('stance', 'spring', coil(at(0.1), at(0.88), 0.027, 0.0052), 'chassis');
  for (const k of [0.09, 0.89]) put('stance', 'dark', rod(at(k), at(k + 0.02), 0.033), 'chassis');
  if (c.susp == 'coil') {
    const g = at(0.92);
    put(
      'stance',
      'fork',
      rod([g[0] - 0.04, g[1] - 0.09, g[2]], [g[0] - 0.045, g[1] + 0.02, g[2]], 0.017),
      'chassis',
    );
  }
}

export function rearEnd({ c, d, put, rear, ax, dy }) {
  const axle = [ax, rear.R],
    [px, py] = d.pivot,
    pivot = [px, py + dy],
    z = rear.w / 2 + 0.045;
  put('stance', 'chrome', cyl(ax, rear.R, 0, 0.012, 0.012, z * 2 + 0.05, 'z'), 'chassis');
  if (d.arm == 'unit') {
    // scooter: engine and gearbox are the swingarm
    put(
      'power',
      'engine',
      beam([px + 0.02, pivot[1]], [ax - 0.01, rear.R + 0.015], 0.125, 0.075, -z - 0.01),
      'chassis',
    );
    put('power', 'dark', cyl(px - 0.04, pivot[1], -z - 0.052, 0.055, 0.055, 0.012, 'z'), 'chassis');
    put('power', 'dark', cyl(ax, rear.R + 0.01, -z - 0.052, 0.05, 0.05, 0.012, 'z'), 'chassis');
    shock(put, c, [ax + 0.0, d.shockTop[1] + dy, z + 0.01], [ax, rear.R + 0.02, z + 0.01]);
    return;
  }
  const single = d.arm == 'single',
    mat = single || d.chainCase || c.stretch > 60 ? 'engine' : 'dark';
  for (const s of single ? [-1] : [1, -1]) {
    put('stance', mat, beam(pivot, axle, single ? 0.085 : 0.042, single ? 0.06 : 0.026, s * z), 'chassis');
    if (!single) put('stance', 'dark', cyl(ax, rear.R, s * z, 0.03, 0.03, 0.034, 'z'), 'chassis');
  }
  put(
    'stance',
    mat,
    beam(
      [pivot[0] - 0.11, pivot[1] + (axle[1] - pivot[1]) * 0.2],
      [pivot[0] - 0.05, pivot[1] + (axle[1] - pivot[1]) * 0.1],
      0.04,
      z * 2,
    ),
    'chassis',
  );
  if (single) {
    put('stance', 'dark', cyl(ax, rear.R, -z, 0.055, 0.055, 0.075, 'z'), 'chassis');
    shock(put, c, [px - 0.02, pivot[1] + 0.25, 0.02], [px - 0.16, pivot[1] + 0.02, 0.02]);
  } else
    for (const s of [1, -1])
      shock(
        put,
        c,
        [d.shockTop[0], d.shockTop[1] + dy, s * (z + 0.012)],
        [ax + 0.05, rear.R + 0.045, s * (z + 0.012)],
      );
  // chain on the left, or a tidy case around it
  const cz = -z + 0.018,
    front = [px + 0.09, pivot[1] - 0.005],
    R = 0.078;
  if (d.chainCase)
    put('body', 'engine', beam([front[0], front[1]], [ax, rear.R], 0.09, 0.03, -z - 0.004), 'chassis');
  else {
    put('power', 'disc', cyl(ax, rear.R, cz, R, R, 0.006, 'z', false, 36), 'chassis');
    for (const s of [1, -1])
      put(
        'power',
        'seam',
        beam([front[0], front[1] + s * 0.03], [ax, rear.R + s * R], 0.011, 0.012, cz),
        'chassis',
      );
  }
  // rear caliper
  const g = rbox(
    ax + 0.02,
    rear.R + caliperRadius(c, rear.rim) * 0.8,
    -discZ(rear.w),
    0.05,
    0.04,
    0.035,
    0.01,
  );
  put('power', c.brake == 'stock' ? 'dark' : 'cal', g, 'chassis');
}

export function sideStand({ d, put }) {
  const [x, y] = d.pivot;
  put(
    'body',
    'dark',
    pipe(
      [
        [x + 0.03, y - 0.1, -0.12],
        [x - 0.02, 0.12, -0.17],
        [x - 0.05, 0.02, -0.235],
      ],
      0.009,
    ),
    'chassis',
  );
  put('body', 'dark', ball(x - 0.055, 0.012, -0.24, 0.03, 0.01, 0.02), 'chassis');
  for (const s of [1, -1]) {
    const [px, py, pz] = d.pegs;
    put('body', 'dark', rod([px, py, s * 0.09], [px, py, s * (pz + 0.05)], 0.011));
    put('body', 'seam', rod([px, py, s * (pz - 0.03)], [px, py, s * (pz + 0.055)], 0.017));
  }
}
