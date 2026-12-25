// The kinds of vehicle in the game. Game code asks for the kind of a build and uses only the names below,
// so cars and motorcycles need no special cases outside their own folders and game/drive/.
//
// Every kind has:
//   id, name                     name is shown on the switch in the workshop
//   DESIGNS                      the vehicles, by id. Ids are unique across all kinds.
//   DEFAULTS, TABS, GROUPS, LIVE_KEYS, DYNO_VIEW, factory(id)       options, see car/options.js
//   PRESETS, randomBuild()       styles
//   engine(c), specs(c), ps      performance figures, see car/performance.js
//   materials(), applyColors(M, c)
//   build(c, M)                  the 3D model
//   stance(model, c)             ride height and wheel position
//   rest(model)                  back to parked
//   animate(model, c, V, dt)     follow the physics state V, see game/drive/motion.js
//   drivenWheels(model)          the wheels that turn on the dyno
//   clearance(c), silhouette(id)
//   ui                           camera distances and wording
import * as car from './car/index.js';
import * as bike from './bike/index.js';

export const KINDS = [car, bike];
export const DESIGNS = Object.assign({}, ...KINDS.map((k) => k.DESIGNS));
export const DEFAULT = car.DEFAULTS.car;
export const kindOf = (id) => KINDS.find((k) => k.DESIGNS[id]) || car;
export const factory = (id) => kindOf(id).factory(id);

// Fills gaps in a build from storage, drops options that no longer exist, and replaces a vehicle that is gone.
export function repair(build) {
  const { DEFAULTS } = kindOf(build.car),
    c = {};
  for (const key in DEFAULTS) c[key] = build[key] ?? DEFAULTS[key];
  if (!DESIGNS[c.car]) c.car = DEFAULT;
  return c;
}
