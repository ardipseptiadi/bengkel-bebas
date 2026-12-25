// Everything the game uses from the car code. Game modules import from here only,
// so another kind of vehicle can offer the same functions.
export { CARS } from './designs/index.js';
export { DEFAULTS, TABS, GROUPS, LIVE_KEYS, DYNO_VIEW, factory, repair } from './options.js';
export { PRESETS, randomBuild } from './presets.js';
export { engine, ps, specs, SUSPENSION, BRAKES } from './performance.js';
export { buildCar, disposeCar } from './build.js';
export { materials } from './materials.js';
export { applyColors, roofColor } from './skin.js';
export { stance, clearance } from './stance.js';
export { silhouette } from './silhouette.js';
