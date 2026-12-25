// The test lot: runs the physics and shows the result.
import { $, clamp } from '../../lib/util.js';
import { stance } from '../../vehicles/car/index.js';
import { LOT, lot } from '../../world/lot.js';
import { app } from '../app.js';
import { rig, scene } from '../scene.js';
import { sing } from '../sound.js';
import { toast } from '../toast.js';
import { brakeLights } from '../vehicle.js';
import { chase, lookBehind, nextCamera, snapCamera } from './chase.js';
import { addEffects, endSkid, puff, skidTo, stepPuffs } from './effects.js';
import { addObjects, resetCones, stepCones } from './objects.js';
import { car, resetCar, speed, stepCar } from './physics.js';
export { car };
const { sin, cos, abs } = Math;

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
  toast('Hold Gas, slide Steer. Handbrake starts a drift.', 3200);
}
export function leaveLot() {
  if (lotScene) lotScene.visible = false;
}
function restart() {
  resetCar();
  resetCones();
  lookBehind();
  snapCamera();
}

export function drive(dt) {
  const steps = Math.ceil(dt / 0.006);
  let skid = 0; // small steps keep the physics stable
  for (let i = 0; i < steps; i++) skid = stepCar(dt / steps);
  moveModel(dt);
  trail(dt, skid);
  stepPuffs(dt);
  stepCones(dt);
  brakeLights(car.brk);
  sing(car.rpm, car.thr ? 1 : 0.12, car.boost, skid, car.scr);
  chase(dt);
  drawHud(dt);
}

function moveModel(dt) {
  const V = car,
    { shell, wheels } = app.model.userData;
  rig.position.set(V.x, 0, V.z);
  rig.rotation.y = V.yaw;
  stance(app.model, app.cfg);
  shell.position.y += V.h;
  shell.rotation.set(-V.roll, 0, V.pitch);
  wheels.forEach((w, i) => {
    const rear = i > 1,
      turn = rear && V.hb ? 0 : (V.vx / w.R) * (rear && V.spinR ? 2.2 : 1);
    w.spin.rotation.z -= w.s * dt * turn;
    if (!rear) w.steer.rotation.y = -V.steer;
  });
}

// Skid marks, tire smoke and diesel soot.
function trail(dt, skid) {
  const V = car,
    d = app.design,
    c = cos(V.yaw),
    s = sin(V.yaw);
  if (skid > 0.3) {
    const rear = [1, -1].map((q) => [V.x + c * d.axr + s * q * 0.72, V.z - s * d.axr + c * q * 0.72]);
    skidTo(rear);
    if (skid > 0.42 && Math.random() < dt * 50 * skid)
      puff(...rear[(Math.random() * 2) | 0], '#d8d0c4', 0.6 + skid * 0.5, 1.1);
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
  $('#gr').textContent = V.vx < -0.3 ? 'R' : app.design.ev ? 'electric' : 'gear ' + V.g;
  bar.transform = `scaleX(${clamp(revs, 0, 1)})`;
  bar.background = revs > 0.9 ? 'var(--red)' : '';
  $('#ds').textContent = Math.round(V.chain);
  $('#db').textContent = 'Best ' + app.best;
  const atSpot = LOT.spots.some((q) => abs(V.x - q.x) < 3 && abs(V.z - q.z) < 2.2);
  $('#here').hidden = !(atSpot && sp < 1);
}

$('#cam').onclick = nextCamera;
$('#rst').onclick = restart;
