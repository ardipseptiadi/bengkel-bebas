// Turns a build into figures: engine curves, weight and grip. Change the balance of the game here.
import { CARS } from './designs/index.js';
const { min, max } = Math;

// extra kg
const MASS = {
  engine: { stock: 0, bore: 4, swap: 45 },
  turbo: { none: 0, small: 16, big: 24 },
  exhaust: { stock: 0, sport: -3, full: 6 },
  brake: { stock: 0, sport: 4, big: 11 },
  top: { none: 0, rack: 18, box: 34 },
};
const GRIP = { eco: 0.8, sport: 0.95, semi: 1.1 };
// grip = how sharply the tires respond, bump = kick from speed bumps, lean = body roll and dive
export const SUSPENSION = {
  stock: { grip: 0, bump: 1.5, spring: 60, damping: 6, lean: 0.011 },
  sport: { grip: 0.8, bump: 2.1, spring: 110, damping: 11, lean: 0.006 },
  coil: { grip: 1.4, bump: 2.8, spring: 190, damping: 15, lean: 0.003 },
};
// share of the available grip that the brakes can use
export const BRAKES = { stock: 0.82, sport: 1, big: 1.15 };

// Returns:
//   na(rpm)   torque without boost, Nm       mul(rpm)  extra share from the turbo at full boost
//   tq(rpm)   total torque, Nm               red       redline        lag   seconds for boost to build
export function engine(c) {
  const car = CARS[c.car],
    ev = car.ev;
  if (ev) c = { ...c, turbo: 'none', exhaust: 'stock' };
  // The curves are written for a 6300 rpm engine; k0 stretches them to this one.
  const k0 = 6300 / car.eng.stock[2];
  let [T, pk, red] = car.eng[c.engine],
    lo = 1,
    hi = 1; // peak torque, its rpm, redline, gain at low and high revs
  if (c.ecu == 'map') {
    T *= 1.06;
    red += 200 / k0;
  }
  if (c.ecu == 'race') {
    T *= 1.07;
    pk += 700 / k0;
    red += 900 / k0;
    lo = 0.88;
  }
  if (c.exhaust == 'sport') hi = 1.05;
  if (c.exhaust == 'full') {
    hi = 1.09;
    lo *= 0.95;
  }
  const motor = (r) => (r <= pk ? T : ((T * pk) / r) * (1 - 0.12 * max(0, (r - pk) / (red - pk))));
  const piston = (r) => {
    const a = r < pk ? 1 - 0.2 * (((pk - r) * k0) / 2700) ** 2 : 1 - 0.115 * (((r - pk) * k0) / 1800) ** 2,
      k = min(1, max(0, (r - 1500) / (red - 1500)));
    return max(0, T * a * (lo + (hi - lo) * k));
  };
  const s = (x) => 1 / (1 + Math.exp(-x));
  const boost = {
    none: () => 0,
    small: (r) => 0.42 * s((r - 2300) / 300) * (1 - 0.22 * max(0, (r - 4500) / 2500)),
    big: (r) => 0.95 * s((r - 4050) / 330) - 0.05,
  }[c.turbo];
  const na = ev ? motor : piston,
    mul = (r) => boost(r * k0);
  return { na, mul, red, tq: (r) => na(r) * (1 + mul(r)), lag: c.turbo == 'big' ? 1.1 : 0.35 };
}

// Power in PS from torque in Nm at rpm.
export const ps = (torque, rpm) => (torque * rpm) / 7023;

// P, Q = peak power (PS) and torque (Nm); Pr, Qr = their rpm; m = kg; mu = grip; e = engine
export function specs(c) {
  const e = engine(c),
    car = CARS[c.car];
  let P = 0,
    Pr = 0,
    Q = 0,
    Qr = 0;
  for (let r = 1500; r <= e.red; r += 50) {
    const t = e.tq(r),
      p = ps(t, r);
    if (p > P) {
      P = p;
      Pr = r;
    }
    if (t > Q) {
      Q = t;
      Qr = r;
    }
  }
  const m =
    car.mass +
    (c.rimSize - 15) * 5 +
    (c.width - 185) * 0.16 +
    MASS.engine[c.engine] +
    (car.ev ? 0 : MASS.turbo[c.turbo] + MASS.exhaust[c.exhaust]) +
    MASS.brake[c.brake] +
    MASS.top[c.top] +
    (c.hood == 'carbon' ? -7 : 0) +
    (c.flare == 'wide' ? 14 : 0) +
    (c.wing == 'gt' ? 6 : 0) +
    (c.front == 'race' ? 4 : 0);
  // wide tires and a low ride grip more; heavy camber and stretched tires grip less
  const mu =
    GRIP[c.compound] +
    (c.width - 185) * 0.0007 -
    0.0045 * max(0, c.camber - 2.5) ** 1.6 -
    (c.profile == 'slim' ? 0.06 : 0) -
    c.ride * 0.0002;
  return { P, Pr, Q, Qr, m, mu, e };
}
