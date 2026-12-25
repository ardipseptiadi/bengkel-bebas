// How a car drives. A two-wheel ("bicycle") model with a tire curve, so it can slide.
import { clamp, lerp } from '../../lib/util.js';
import { BRAKES, SUSPENSION } from '../../vehicles/car/performance.js';
import { app } from '../app.js';
import { readControls } from './controls.js';
import { CAR_SIZE, advance, car, score, speed } from './motion.js';
const { sin, cos, min, max, abs, atan2, sign } = Math;

const GEARS = [3.7, 2.15, 1.45, 1.06, 0.82],
  REVERSE = -3.6;
const EV_GEARS = [1.21],
  EV_REVERSE = -1.21;
const G = 9.81,
  FRONT_WEIGHT = 0.52,
  REAR_WEIGHT = 0.48;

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
  advance(dt, sus, CAR_SIZE, sp);
  Object.assign(V, { thr: gas, brk: brake, hb: handbrake, spinR: tires.spin && gas });
  const degrees = abs(slip) * 57.3;
  score(dt, degrees > 11 && sp > 4.5 && V.vx > 0 ? degrees * sp * 1.2 : 0);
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
