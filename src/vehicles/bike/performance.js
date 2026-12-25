// Turns a motorcycle build into figures: engine curve, weight and grip. Change the balance of the game here.
import { peaks, piston } from '../engine.js';
import { BIKES } from './designs/index.js';

// extra kg
const MASS = {
  engine: { stock: 0, bore: 1, swap: 4 },
  exhaust: { stock: 0, sport: -2.5, full: -1 },
  brake: { stock: 0, sport: -0.5, big: 2.5 },
  tire: { slim: -2, stock: 0, fat: 3 },
  carry: { none: 0, rack: 2, top: 6, side: 14 },
  screen: { none: 0, small: 0.5, tall: 1.5 },
  cover: { full: 0, naked: -6 },
};
export const RIDER = 68; // kg
const GRIP = { eco: 0.82, sport: 0.98, semi: 1.15 };
const WIDTH_GRIP = { slim: -0.07, stock: 0, fat: 0.05 };
export const AGILITY = { slim: 1.2, stock: 1, fat: 0.85 }; // how quickly it leans, by tire width
export const SPROCKET = { short: 0.86, stock: 1, tall: 1.16 }; // speed in every gear
export const SUSPENSION = {
  stock: { bump: 1.7, spring: 70, damping: 7, lean: 0.0075 },
  sport: { bump: 2.1, spring: 120, damping: 12, lean: 0.0045 },
  coil: { bump: 2.6, spring: 190, damping: 16, lean: 0.0025 },
};
export const BRAKES = { stock: 0.7, sport: 0.88, big: 1.02 };

export function engine(c) {
  const { eng } = BIKES[c.car],
    k0 = 6300 / eng.stock[2];
  let [T, pk, red] = eng[c.engine],
    lo = 1,
    hi = 1;
  if (c.intake == 'sport') hi *= 1.03;
  if (c.intake == 'race') ((hi *= 1.08), (lo *= 0.94));
  if (c.exhaust == 'sport') hi *= 1.05;
  if (c.exhaust == 'full') hi *= 1.07;
  if (c.ecu == 'map') ((T *= 1.05), (red += 200 / k0));
  if (c.ecu == 'race') ((T *= 1.06), (pk += 500 / k0), (red += 600 / k0), (lo *= 0.9));
  const tq = piston({ T, pk, red, k0, lo, hi });
  return { na: tq, tq, mul: () => 0, red, lag: 0.35 };
}

// See ../car/performance.js for the names.
export function specs(c) {
  const e = engine(c);
  let m = BIKES[c.car].mass + c.rimSize * 0.8 + c.stretch * 0.012;
  for (const key in MASS) m += MASS[key][c[key]];
  const mu = GRIP[c.compound] + WIDTH_GRIP[c.tire] - c.ride * 0.0002;
  return { ...peaks(e), m, mu, e };
}
