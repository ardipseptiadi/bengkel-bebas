// The state shared by the game modules. Anything only one module needs stays in that module.
import { store } from '../lib/store.js';
import { DEFAULT, DESIGNS, factory, kindOf, repair } from '../vehicles/index.js';

const cfg = repair(store.get('car', null) || factory(DEFAULT));
export const app = {
  cfg, // the current build: one value per option key
  // cars or motorcycles: everything the game needs to know about the current kind of vehicle
  get kind() {
    return kindOf(this.cfg.car);
  },
  design: DESIGNS[cfg.car], // fixed data of the current vehicle
  specs: kindOf(cfg.car).specs(cfg), // power, weight and grip of the build
  model: null, // its 3D model
  mode: '', // garage, dyno or drive
  photo: false, // photo mode, on top of any mode
  tab: 'cars', // open workshop tab
  lights: true,
  muted: store.get('mute', false),
  quality: store.get('q', null) ?? ((navigator.hardwareConcurrency || 4) < 6 ? 'low' : 'high'),
  dirty: 10, // frames left to draw; outside driving the game only draws after a change
  idle: 0, // seconds since the player last touched something
};
