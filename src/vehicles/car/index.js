// Everything the game uses from the car code. See ../index.js for what each name means.
export const id = 'car',
  name = 'Cars';
export { CARS as DESIGNS } from './designs/index.js';
export { DEFAULTS, TABS, GROUPS, LIVE_KEYS, DYNO_VIEW, factory } from './options.js';
export { PRESETS, randomBuild } from './presets.js';
export { engine, specs } from './performance.js';
export { ps } from '../engine.js';
export { buildCar as build } from './build.js';
export { materials } from './materials.js';
export { applyColors, roofColor } from './skin.js';
export { stance, clearance } from './stance.js';
export { rest, animate, drivenWheels } from './motion.js';
export { silhouette } from './silhouette.js';

export const ui = {
  zoom: [0.4, 1.7], // closest and furthest
  photo: { near: 1.05, far: 1.35, y: 0.7 }, // starting distance on tall and wide screens, and height
  chartMin: 160, // the dyno chart shows at least this much
  decimals: 0,
  hint: 'Hold Gas, slide Steer. Handbrake starts a drift.',
  third: 'Handbrake', // the button next to gas and brake
  score: 'Drift',
  bestKey: 'best', // where the best score is saved
  camera: { near: 6, portrait: 6.9, far: 9, height: 2.15, farHeight: 3.3, lookAt: 0.95, ahead: 1.1 },
};
