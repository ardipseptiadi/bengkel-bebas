// The player's vehicle: builds the model from app.cfg, applies changes, and keeps the undo history.
import { $ } from '../lib/util.js';
import { store } from '../lib/store.js';
import { DESIGNS } from '../vehicles/index.js';
import { app } from './app.js';
import { flares, garageScene, glow, rig, shadow, spot } from './scene.js';
const { max } = Math;

// One set of materials for each kind of vehicle, made when first needed.
const sets = {};
const materials = () => (sets[app.kind.id] ??= app.kind.materials());

// Colours and light states.
export function skin() {
  const c = app.cfg,
    on = app.lights ? 1 : 0,
    driving = app.mode == 'drive',
    M = materials();
  app.kind.applyColors(M, c);
  M.beam.emissiveIntensity = on * (driving ? 5 : 1.6);
  M.drl.emissiveIntensity = on * 2;
  brakeLights(false);
  spot.color.set(c.headCol);
  spot.intensity = driving && on ? 170 : 0;
  flares.forEach((f, i) => {
    f.material.color.set(c.headCol);
    f.visible = driving && !!on && (i == 0 || f.position.z != 0); // a motorcycle has one
  });
  glow.visible = c.glow != 'off' && !!on;
  if (glow.visible) glow.material.color.set(c.glow).multiplyScalar(driving ? 1.3 : 1.1);
  app.dirty = 3;
}
export function brakeLights(braking) {
  const M = materials();
  M.tailLed.emissiveIntensity = (app.lights ? (app.mode == 'drive' ? 2 : 2.5) : 0.1) + (braking ? 5 : 0);
  M.tail.emissiveIntensity = (app.lights ? 0.45 : 0) + (braking ? 1.5 : 0);
}

// Builds a new 3D model. Needed when a part changes shape.
export function rebuild() {
  if (app.model) {
    rig.add(spot, spot.target, ...flares); // rescue the lights from the old model
    rig.remove(app.model);
    app.model.traverse((o) => o.geometry?.dispose());
  }
  const d = (app.design = DESIGNS[app.cfg.car]),
    [x, y, z] = d.lamp;
  app.model = app.kind.build(app.cfg, materials());
  rig.add(app.model);
  // the headlight beam leans along with a motorcycle
  app.model.userData.mount?.add(spot, spot.target, ...flares);
  // fit the lights and ground shadow to this vehicle
  spot.position.set(x - 0.2, y + 0.1, 0);
  flares.forEach((f, i) => f.position.set(x + 0.03, y, z * (i ? -1 : 1)));
  const length = (x - d.tailX) / 4.25;
  for (const m of [shadow, glow]) {
    m.position.x = (x + d.tailX) / 2;
    m.scale.set(d.track / 0.85, length, 1);
  }
  garageScene.userData.dyno.position.x = d.axr + 1.37;
  pose();
}

// Updates stance, figures and colours without a new model.
export function pose() {
  app.kind.stance(app.model, app.cfg);
  app.specs = app.kind.specs(app.cfg);
  skin();
  showStats();
}

function showStats() {
  const s = app.specs,
    { ui, clearance } = app.kind;
  $('#stats').innerHTML = [
    [s.P.toFixed(s.P < 50 ? ui.decimals : 0), 'PS'],
    [s.Q.toFixed(s.Q < 50 ? ui.decimals : 0), 'Nm'],
    [Math.round(s.m), 'kg'],
    [max(0, clearance(app.cfg)), 'mm ground'],
  ]
    .map(([value, unit]) => `<div><b>${value}</b>${unit}</div>`)
    .join('');
}

const history = [];
let lastTime = 0,
  lastSource = '';
export const canUndo = () => history.length > 0;

// Changes one or more options. Quick changes from the same source (a slider being dragged) become one undo step.
export function change(options, source = '') {
  const now = performance.now();
  if (!(source && source == lastSource && now - lastTime < 900)) {
    history.push({ ...app.cfg });
    if (history.length > 60) history.shift();
  }
  lastTime = now;
  lastSource = source;
  if (options.car && options.car != app.cfg.car) app.cfg = { ...options };
  else Object.assign(app.cfg, options);
  store.set('car', app.cfg);
  if (Object.keys(options).every((k) => app.kind.LIVE_KEYS.has(k))) pose();
  else rebuild();
  $('#undo').disabled = false;
}

// Replaces the whole build without an undo step.
export function restore(cfg) {
  app.cfg = cfg;
  lastSource = '';
  store.set('car', cfg);
  rebuild();
}
export function undo() {
  const cfg = history.pop();
  if (cfg) restore(cfg);
  return !!cfg;
}
