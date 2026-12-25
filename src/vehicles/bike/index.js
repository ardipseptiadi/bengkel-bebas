// Everything the game uses from the motorcycle code. See ../index.js for what each name means.
import { bodyLift } from './build.js';
import { BIKES } from './designs/index.js';
import { ps } from '../engine.js';

export const id = 'bike',
  name = 'Motorcycles';
export { BIKES as DESIGNS } from './designs/index.js';
export { DEFAULTS, TABS, GROUPS, LIVE_KEYS, DYNO_VIEW, factory } from './options.js';
export { PRESETS, randomBuild } from './presets.js';
export { engine, specs } from './performance.js';
export { buildBike as build } from './build.js';
export { materials } from './materials.js';
export { applyColors } from './skin.js';
export { stance, rest, animate, drivenWheels } from './motion.js';
export { ps };

export const silhouette = (id) =>
  `<svg viewBox="0 0 100 41"><path d="${BIKES[id].icon}"/><circle cx="24" cy="31" r="8.5"/><circle cx="77" cy="31" r="8.5"/></svg>`;
export const clearance = (c) => Math.round((0.15 + bodyLift(c, BIKES[c.car])) * 1000);

export const ui = {
  zoom: [0.24, 1.2],
  photo: { near: 0.62, far: 0.8, y: 0.55 },
  chartMin: 0,
  decimals: 1,
  hint: 'Hold Gas, slide Steer to lean. Hold Wheelie to lift the front.',
  third: 'Wheelie',
  score: 'Stunt',
  bestKey: 'best-bike',
  camera: { near: 4.1, portrait: 4.7, far: 6.8, height: 1.75, farHeight: 2.6, lookAt: 0.85, ahead: 0.6 },
};
