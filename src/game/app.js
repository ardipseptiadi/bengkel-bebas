// The state shared by the game modules. Anything only one module needs stays in that module.
import { store } from '../lib/store.js';
import { CARS, DEFAULTS, factory, repair, specs } from '../vehicles/car/index.js';

const cfg = repair(store.get('car', null) || factory(DEFAULTS.car));
export const app = {
  cfg, // the current build: one value per option key
  design: CARS[cfg.car], // fixed data of the current car
  specs: specs(cfg), // power, weight and grip of the build
  model: null, // its 3D model
  mode: '', // garage, dyno or drive
  photo: false, // photo mode, on top of any mode
  tab: 'cars', // open workshop tab
  lights: true,
  muted: store.get('mute', false),
  best: store.get('best', 0), // best drift
  quality: store.get('q', null) ?? ((navigator.hardwareConcurrency || 4) < 6 ? 'low' : 'high'),
  dirty: 10, // frames left to draw; outside driving the game only draws after a change
  idle: 0, // seconds since the player last touched something
};
