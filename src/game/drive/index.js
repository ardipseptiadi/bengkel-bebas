// The test lot: runs the physics and shows the result.
import { $, clamp } from '../../lib/util.js';
import { LOT, lot } from '../../world/lot.js';
import { app } from '../app.js';
import { rig, scene } from '../scene.js';
import { sing } from '../sound.js';
import { toast } from '../toast.js';
import { brakeLights } from '../vehicle.js';
import { chase, lookBehind, nextCamera, snapCamera } from './chase.js';
import { addEffects, endSkid, puff, skidTo, stepPuffs } from './effects.js';
import { addObjects, resetCones, stepCones } from './objects.js';
import { stepBike } from './bike.js';
import { stepCar } from './car.js';
import { bestScore, car, resetCar, speed } from './motion.js';
export { car };
const { sin, cos, abs } = Math;

// How each kind of vehicle drives, and how far its rear tires sit from the middle.
const PHYSICS = {
  car: { step: stepCar, tires: [0.72, -0.72] },
  bike: { step: stepBike, tires: [0] },
};

let lotScene = null; // built on the first visit
export const lotLoaded = () => !!lotScene;
export function loadLot() {
  lotScene = lot();
  scene.add(lotScene);
  addEffects(lotScene);
  addObjects(lotScene);
}
export function enterLot() {
  lotScene.visible = true;
  restart();
  const { hint, third, score } = app.kind.ui;
  $('#hb').textContent = third;
  $('#drift span').textContent = score;
  toast(hint, 3200);
}
export function leaveLot() {
  if (lotScene) lotScene.visible = false;
}
function restart() {
  resetCar();
  endSkid();
  resetCones();
  lookBehind();
  snapCamera();
}

export function drive(dt) {
  const steps = Math.ceil(dt / 0.006),
    { step } = PHYSICS[app.kind.id];
  let skid = 0; // small steps keep the physics stable
  for (let i = 0; i < steps; i++) skid = step(dt / steps);
  rig.position.set(car.x, 0, car.z);
  rig.rotation.y = car.yaw;
  app.kind.animate(app.model, app.cfg, car, dt);
  trail(dt, skid);
  stepPuffs(dt);
  stepCones(dt);
  brakeLights(car.brk);
  sing(car.rpm, car.thr ? 1 : 0.12, car.boost, skid, car.scr);
  chase(dt);
  drawHud(dt);
}

// Skid marks, tire smoke and diesel soot.
function trail(dt, skid) {
  const V = car,
    d = app.design,
    c = cos(V.yaw),
    s = sin(V.yaw);
  if (skid > 0.3) {
    const rear = PHYSICS[app.kind.id].tires.map((q) => [V.x + c * d.axr + s * q, V.z - s * d.axr + c * q]);
    skidTo(rear);
    if (skid > 0.42 && Math.random() < dt * 50 * skid)
      puff(...rear[(Math.random() * rear.length) | 0], '#d8d0c4', 0.6 + skid * 0.5, 1.1);
  } else endSkid();
  if (
    d.sooty &&
    V.thr &&
    V.rpm < app.specs.e.red * 0.8 &&
    Math.random() < dt * (app.cfg.turbo == 'none' ? 7 : 16)
  ) {
    const x = d.tailX - 0.15;
    puff(V.x + c * x - s * 0.5, V.z - s * x - c * 0.5, '#17161a', 0.4, 1);
  }
}

let hudWait = 0;
function drawHud(dt) {
  if ((hudWait -= dt) >= 0) return;
  hudWait = 0.07;
  const V = car,
    sp = speed(),
    revs = V.rpm / app.specs.e.red,
    bar = $('#rev i').style;
  $('#kmh').textContent = Math.round(sp * 3.6);
  $('#gr').textContent =
    V.vx < -0.3 ? 'R' : app.design.ev ? 'electric' : app.design.cvt ? 'automatic' : 'gear ' + V.g;
  bar.transform = `scaleX(${clamp(revs, 0, 1)})`;
  bar.background = revs > 0.9 ? 'var(--red)' : '';
  $('#ds').textContent = Math.round(V.chain);
  $('#db').textContent = 'Best ' + bestScore();
  const atSpot = LOT.spots.some((q) => abs(V.x - q.x) < 3 && abs(V.z - q.z) < 2.2);
  $('#here').hidden = !(atSpot && sp < 1);
}

$('#cam').onclick = nextCamera;
$('#rst').onclick = restart;
