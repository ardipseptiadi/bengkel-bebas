// How the car drives. A two-wheel ("bicycle") model with a tire curve, so it can slide.
// Car frame: forward = +vx, right = +vy, w = turn rate to the right.
import { clamp, lerp } from '../../lib/util.js';
import { store } from '../../lib/store.js';
import { BRAKES, SUSPENSION, clearance } from '../../vehicles/car/index.js';
import { LOT } from '../../world/lot.js';
import { app } from '../app.js';
import { thud } from '../sound.js';
import { toast } from '../toast.js';
import { hitCones, obstacles } from './objects.js';
import { puff } from './effects.js';
import { readControls } from './controls.js';
const { sin, cos, min, max, abs, hypot, atan2, sign } = Math;

const GEARS = [3.7, 2.15, 1.45, 1.06, 0.82],
  REVERSE = -3.6;
const EV_GEARS = [1.21],
  EV_REVERSE = -1.21;
const G = 9.81,
  FRONT_WEIGHT = 0.52,
  REAR_WEIGHT = 0.48;
const RADIUS = 0.88; // of the two circles, front and rear, that collide with things
const START = {
  x: -4,
  z: -19.5,
  yaw: 0,
  vx: 0,
  vy: 0,
  w: 0,
  g: 1,
  rpm: 900,
  boost: 0,
  h: 0,
  vh: 0,
  chain: 0,
};

// The car in motion. x, z, yaw = place in the world; vx, vy, w = speed; ax, ay = acceleration;
// rpm, g (gear), shift (time left in a gear change), boost; steer = wheel angle;
// roll, pitch, h, vh = body movement on its springs; scr = scraping; chain, grace = drift being scored;
// thr, brk, hb = pedals; spinR = rear wheels spinning.
export const car = { ...START, steer: 0, roll: 0, pitch: 0, ax: 0, ay: 0, shift: 0, scr: 0 };
export const resetCar = () => Object.assign(car, START);
export const speed = () => hypot(car.vx, car.vy);

// Advances the car by dt seconds and returns how hard it is skidding, 0 to 1.
export function stepCar(dt) {
  const V = car,
    input = readControls(),
    { gas, brake, handbrake } = input,
    sus = SUSPENSION[app.cfg.susp];
  const sp = speed(),
    slip = abs(V.vx) > 2 ? atan2(V.vy, abs(V.vx)) : 0;
  steer(dt, input.steer, sp, slip);
  const engine = drivetrain(dt, gas, brake);
  const tires = grip(dt, engine, brake, handbrake, sus);
  const c = cos(V.yaw),
    s = sin(V.yaw);
  V.x += (V.vx * c + V.vy * s) * dt;
  V.z += (-V.vx * s + V.vy * c) * dt;
  V.yaw -= V.w * dt;
  collide(c, s);
  speedBumps(dt, c, s, sp, sus);
  springs(dt, sus);
  Object.assign(V, { thr: gas, brk: brake, hb: handbrake, spinR: tires.spin && gas });
  scoreDrift(dt, abs(slip) * 57.3, sp);
  return max(
    abs(tires.rearSlip) > 0.16 && sp > 3 ? min(1, abs(tires.rearSlip) * 2) : 0,
    tires.spin && gas && sp < 14 ? 0.6 : 0,
    handbrake && sp > 2 ? 0.7 : 0,
  );
}

// Less lock at speed, and some automatic countersteer in a slide.
function steer(dt, input, sp, slip) {
  const V = car,
    lock = 0.6 / (1 + sp * 0.028),
    assist = clamp(slip * 0.75, -0.45, 0.45) * (V.vx > 0 ? 1 : 0);
  V.steer += clamp(clamp(input * lock + assist, -0.68, 0.68) - V.steer, -dt * 4.2, dt * 4.2);
}

// Automatic gearbox, revs and turbo. force = push at the rear wheels in N.
function drivetrain(dt, gas, brake) {
  const V = car,
    e = app.specs.e,
    ev = app.design.ev,
    gears = ev ? EV_GEARS : GEARS,
    wheel = app.model.userData.wheels[2].R;
  const finalDrive = (4.2 * e.red) / 6500,
    reverse = V.vx < 0.6 && brake && !gas,
    throttle = reverse ? 0.45 : gas;
  const ratio = reverse ? (ev ? EV_REVERSE : REVERSE) : gears[min(V.g, gears.length) - 1];
  const wheelRpm = (abs(V.vx) / wheel) * abs(ratio) * finalDrive * 9.55;
  V.shift = max(0, V.shift - dt);
  const target = max(wheelRpm, throttle ? e.red * (app.cfg.turbo == 'big' ? 0.62 : 0.42) : 900);
  V.rpm = lerp(V.rpm, min(target, e.red), min(1, dt * 12));
  if (!reverse && !V.shift) {
    if (wheelRpm > e.red * 0.97 && V.g < gears.length) {
      V.g++;
      V.shift = 0.16;
    } else if (V.g > 1 && wheelRpm < e.red * 0.42 * (throttle ? 1 : 0.8)) {
      V.g--;
      V.shift = 0.08;
    }
  }
  V.boost += ((throttle ? e.mul(V.rpm) : 0) - V.boost) * min(1, dt / (throttle ? e.lag * 0.6 : 0.15));
  const cut = V.shift || (V.rpm >= e.red * 0.999 && wheelRpm > e.red); // no drive while shifting or on the limiter
  return {
    reverse,
    throttle,
    force: cut ? 0 : (throttle * e.na(V.rpm) * (1 + V.boost) * ratio * finalDrive * 0.86) / wheel,
  };
}

// Tire forces, and the movement they cause.
function grip(dt, { reverse, throttle, force }, brake, handbrake, sus) {
  const V = car,
    { m, mu } = app.specs,
    base = app.design.axf - app.design.axr,
    a = base * REAR_WEIGHT,
    b = base * FRONT_WEIGHT;
  const front = m * G * FRONT_WEIGHT,
    rear = m * G * REAR_WEIGHT,
    rearMax = mu * rear;
  let braking =
    (brake && !reverse ? mu * m * G * BRAKES[app.cfg.brake] * 0.85 : 0) + (throttle ? 0 : m * 0.35);
  const spin = abs(force) > rearMax * 1.02,
    F = clamp(force, -rearMax, rearMax);
  if (handbrake) braking += rearMax * 0.55;
  const Fx = F - sign(V.vx) * min(braking, (abs(V.vx) * m) / dt) - V.vx * abs(V.vx) * 0.62 - V.vx * 14; // minus air drag and rolling resistance
  // sideways force rises with slip angle, then drops off: that is what lets the car slide
  const stiffness = 4.6 + sus.grip,
    curve = (x) => sin(1.45 * Math.atan(x * stiffness)),
    vv = max(2, abs(V.vx));
  const frontSlip = atan2(V.vy + a * V.w, vv) - V.steer * sign(V.vx || 1),
    rearSlip = atan2(V.vy - b * V.w, vv);
  const rearSide =
    rearMax * (handbrake ? 0.38 : Math.sqrt(max(0.16, 1 - (F / rearMax) ** 2 * (spin ? 0.8 : 0.5)))); // power uses up side grip
  const Ff = -mu * front * curve(frontSlip),
    Fr = -rearSide * curve(rearSlip);
  V.ax = Fx / m;
  V.ay = (Ff * cos(V.steer) + Fr) / m;
  V.vx += (V.ax + V.vy * V.w) * dt;
  V.vy += (V.ay - V.vx * V.w) * dt;
  V.w += ((a * Ff * cos(V.steer) - b * Fr) / (m * 1.95)) * dt;
  V.w *= 1 - dt * 0.35;
  // at walking pace, simply follow the front wheels
  const slow = clamp(1 - (abs(V.vx) - 1) / 3, 0, 1) * min(1, dt * 14);
  V.w = lerp(V.w, (V.vx * Math.tan(V.steer)) / base, slow);
  V.vy *= 1 - slow;
  if (!throttle && abs(V.vx) < 0.05) V.vx = 0;
  return { spin, rearSlip };
}

// Walls, poles, parked cars and cones.
function collide(c, s) {
  const V = car,
    d = app.design;
  // Pushed out by depth along the normal (nx, nz); ox = where on the car it was hit.
  const hit = (nx, nz, depth, ox) => {
    V.x += nx * depth;
    V.z += nz * depth;
    const wx = V.vx * c + V.vy * s,
      wz = -V.vx * s + V.vy * c,
      into = wx * nx + wz * nz;
    if (into >= 0) return;
    const k = -1.35 * into,
      ax = wx + nx * k,
      az = wz + nz * k;
    V.vx = (ax * c - az * s) * 0.96;
    V.vy = ax * s + az * c;
    V.w += clamp((nx * s + nz * c) * sign(ox) * -into * 0.18, -1.4, 1.4);
    if (into < -2.5) {
      V.vh += 0.4;
      V.chain = 0;
      thud(into);
    }
  };
  for (const ox of [d.lamp[0] - 0.72, d.tailX + 0.85]) {
    const x = V.x + c * ox,
      z = V.z - s * ox,
      X = LOT.x - RADIUS,
      Z = LOT.z - RADIUS;
    if (x > X) hit(-1, 0, x - X, ox);
    if (x < -X) hit(1, 0, -X - x, ox);
    if (z > Z) hit(0, -1, z - Z, ox);
    if (z < -Z) hit(0, 1, -Z - z, ox);
    for (const [ax, az, r] of obstacles) {
      const dx = x - ax,
        dz = z - az,
        dist = hypot(dx, dz),
        depth = RADIUS + r - dist;
      if (depth > 0 && dist > 0.01) hit(dx / dist, dz / dist, depth, ox);
    }
    hitCones(x, z, V.vx * c + V.vy * s, -V.vx * s + V.vy * c);
  }
}

function speedBumps(dt, c, s, sp, sus) {
  const V = car;
  V.scr = max(0, V.scr - dt * 3);
  for (const [bx, bz, length] of LOT.bumps)
    for (const axle of [app.design.axf, app.design.axr]) {
      const x = V.x + c * axle,
        z = V.z - s * axle;
      if (abs(x - bx) < 0.42 && abs(z - bz) < length / 2 + 0.6) V.vh += dt * min(sp, 9) * sus.bump;
      if (
        axle > 0 &&
        abs(V.x - bx) < 1.2 &&
        abs(V.z - bz) < length / 2 &&
        sp > 0.5 &&
        clearance(app.cfg) < 80
      ) {
        V.vx *= 1 - dt * 1.4;
        if (!V.scr) toast('Gasruk! Too low for speed bumps');
        V.scr = 1;
        if (Math.random() < 0.6) puff(V.x, V.z, '#ffb545', 0.12, 0.25);
      }
    }
}

function springs(dt, sus) {
  const V = car;
  V.vh += (-sus.spring * V.h - sus.damping * V.vh) * dt;
  V.h = clamp(V.h + V.vh * dt, -0.05, 0.12);
  V.roll = lerp(V.roll, V.ay * sus.lean, dt * 7);
  V.pitch = lerp(V.pitch, V.ax * sus.lean * 0.7, dt * 7);
}

// Points for angle and speed. A drift ends .7 s after the car straightens, or on a hard hit.
function scoreDrift(dt, degrees, sp) {
  const V = car;
  if (degrees > 11 && sp > 4.5 && V.vx > 0) {
    V.chain += degrees * sp * dt * 1.2;
    V.grace = 0.7;
    return;
  }
  if (!V.chain || (V.grace -= dt) >= 0) return;
  const score = Math.round(V.chain);
  V.chain = 0;
  if (score <= 60) return;
  if (score > app.best) {
    app.best = score;
    store.set('best', score);
    toast('New best drift: ' + score);
  } else toast('Drift ' + score);
}
