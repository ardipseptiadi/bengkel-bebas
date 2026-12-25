// How a motorcycle rides. It balances itself: steering asks for a turn, the bike leans to match,
// and the lean decides how fast it turns. Ask for more than the tires can hold and the rear slides.
import { clamp, lerp } from '../../lib/util.js';
import { AGILITY, BRAKES, RIDER, SPROCKET, SUSPENSION } from '../../vehicles/bike/performance.js';
import { app } from '../app.js';
import { readControls } from './controls.js';
import { BIKE_SIZE, advance, car, score, speed } from './motion.js';
const { tan, min, max, abs, atan, atan2, sign, sqrt, PI } = Math;

const G = 9.81,
  DEG = PI / 180,
  LOCK = 0.5, // furthest the front wheel turns
  MAX_WHEELIE = 50 * DEG,
  MAX_STOPPIE = 13 * DEG,
  RPM_TO_POWER = 0.105 * 0.9; // rpm to rad/s, less what the drive train loses

// Advances the bike by dt seconds and returns how hard it is skidding, 0 to 1.
export function stepBike(dt) {
  const V = car,
    { steer, gas, brake, handbrake: lift } = readControls(),
    c = app.cfg,
    d = app.design,
    m = app.specs.m + RIDER,
    grip = app.specs.mu * G, // the most the tires can do, m/s²
    base = d.axf - d.axr + c.stretch / 1000,
    v = abs(V.vx),
    sp = speed(),
    slip = v > 2 ? atan2(V.vy, v) : 0;

  // speeding up and slowing down
  const wanted = engineForce(dt, gas) / m,
    drive = min(wanted, grip * 0.88),
    spin = gas && wanted > grip * 0.95 && v < 12,
    backing = V.vx < 0.4 && brake && !gas, // walks backwards
    stop = brake && !backing ? grip * BRAKES[c.brake] : gas ? 0 : 0.7;
  V.ax = backing
    ? (-1.3 - V.vx) * 4
    : drive - sign(V.vx) * min(stop, v / dt) - (V.vx * v * 0.3 + V.vx * 3) / m;

  // leaning into the turn; a front wheel in the air barely steers
  const air = clamp(1 - V.wheelie / (30 * DEG), 0.25, 1),
    most = min(d.lean * DEG, atan(app.specs.mu * 1.02)),
    tightest = (v * tan(LOCK)) / base, // turn rate at full lock
    turn = steer * air * min(tightest, (G * tan(most)) / max(v, 0.5)),
    quick = d.agility * AGILITY[c.tire] * (1 - c.stretch / 700);
  V.lean = lerp(V.lean, atan((turn * v) / G), min(1, dt * quick));
  const held = clamp(1.4 - abs(slip) * 1.6, 0, 1); // keeps a slide from becoming a spin
  V.w = clamp((G * tan(V.lean)) / max(v, 0.5), -tightest, tightest) * held * (V.vx < 0 ? -1 : 1);
  const wheel = clamp(atan((V.w * base) / max(v, 1.2)) - slip * 0.8, -LOCK, LOCK);
  V.steer = lerp(V.steer, v < 0.6 ? steer * LOCK * 0.8 : wheel, min(1, dt * 9));

  // sideways grip: power and a locked rear wheel use it up
  const lock = !!(brake && !backing && v > 5 && abs(V.lean) > 0.55 * most),
    side = grip * 1.04 * (lock ? 0.5 : sqrt(1 - 0.45 * (drive / grip) ** 2));
  V.vx += (V.ax + V.vy * V.w) * dt;
  V.vy += (clamp(-V.vy * 11, -side, side) - V.vx * V.w) * dt;
  if (!gas && !backing && v < 0.05) V.vx = 0;
  if (v < 1) V.vy *= 1 - min(1, dt * 10);

  V.wheelie = tip(dt, { gas, brake, lift, drive, stop, lock, v });
  advance(dt, SUSPENSION[c.susp], BIKE_SIZE, sp);
  Object.assign(V, { thr: gas, brk: brake, hb: lift, spinR: spin, lock });

  // points for wheelies, stoppies, slides and deep leans
  const up = V.wheelie / DEG,
    over = abs(V.lean) / DEG,
    slide = abs(slip) / DEG;
  const points =
    (up > 12 ? up * 0.8 : 0) +
    (up < -5 ? -up * 1.5 : 0) +
    (slide > 9 ? slide : 0) +
    (over > 36 ? (over - 30) * 0.5 : 0);
  score(dt, sp > 4 ? points * sp : 0);
  return max(lock ? 0.6 : 0, spin ? 0.6 : 0, abs(slip) > 0.14 ? min(1, abs(slip) * 2.6) : 0);
}

// Front wheel up under power (> 0), or rear wheel up under braking (< 0).
function tip(dt, { gas, brake, lift, drive, stop, lock, v }) {
  const long = 1 - app.cfg.stretch / 500; // a long swingarm keeps the front down
  let target = 0;
  if (gas && lift && v > 1.5) target = clamp((drive / G) * 1.75 + 0.3, 0, 1) * MAX_WHEELIE * long;
  else if (gas && drive > 6) target = (drive - 6) * 3.2 * DEG * long;
  else if (brake && v > 4 && !lock && abs(car.lean) < 0.25)
    target = -clamp((stop / G - 0.72) * 2.6, 0, 1) * MAX_STOPPIE;
  const rate = abs(target) > abs(car.wheelie) ? 3 : 5,
    angle = lerp(car.wheelie, target, min(1, dt * rate));
  return abs(angle) < 0.002 ? 0 : angle;
}

// Push at the rear wheel in N, through the gearbox or the automatic belt drive.
function engineForce(dt, gas) {
  const V = car,
    { e } = app.specs,
    d = app.design,
    v = abs(V.vx),
    ratio = SPROCKET[app.cfg.sprocket];
  if (d.cvt) {
    // the belt holds the engine near its best revs, then lets it climb at the top end
    const top = (d.cvt * ratio) / 3.6,
      revs = max(gas ? e.red * 0.76 : 1500, (v / top) * e.red);
    V.g = 1;
    V.rpm = lerp(V.rpm, min(revs, e.red), min(1, dt * 7));
    return gas && v < top ? (e.tq(V.rpm) * V.rpm * RPM_TO_POWER) / max(v, 7 * ratio) : 0;
  }
  const top = (gear) => (d.gears[gear - 1] * ratio) / 3.6, // speed at the redline
    revs = (v / top(V.g)) * e.red;
  V.shift = max(0, V.shift - dt);
  V.rpm = lerp(V.rpm, clamp(revs, gas ? e.red * 0.5 : 1300, e.red), min(1, dt * 14));
  if (!V.shift) {
    if (revs > e.red * 0.97 && V.g < d.gears.length) {
      V.g++;
      V.shift = 0.12;
    } else if (V.g > 1 && v < top(V.g - 1) * (gas ? 0.62 : 0.5)) {
      V.g--;
      V.shift = 0.06;
    }
  }
  if (!gas || V.shift || revs > e.red) return 0;
  return (e.tq(V.rpm) * e.red * RPM_TO_POWER) / top(V.g);
}
