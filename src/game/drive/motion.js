// Shared by everything that drives: where the vehicle is, what it bumps into, and scoring.
// Vehicle frame: forward = +vx, right = +vy, w = turn rate to the right.
import { clamp, lerp } from '../../lib/util.js';
import { store } from '../../lib/store.js';
import { LOT } from '../../world/lot.js';
import { app } from '../app.js';
import { thud } from '../sound.js';
import { toast } from '../toast.js';
import { hitCones, obstacles } from './objects.js';
import { puff } from './effects.js';
const { sin, cos, min, max, abs, hypot, sign } = Math;

// radius = size of the two circles that collide with things; front, rear = how far they sit in from the ends;
// cones = how close a cone must be to get knocked over.
export const CAR_SIZE = { radius: 0.88, front: 0.72, rear: 0.85, cones: 1.05 };
export const BIKE_SIZE = { radius: 0.42, front: 0.3, rear: 0.35, cones: 0.6 };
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
  lean: 0,
  wheelie: 0,
};

// The vehicle in motion. x, z, yaw = place in the world; vx, vy, w = speed; ax, ay = acceleration;
// rpm, g (gear), shift (time left in a gear change), boost; steer = wheel angle;
// roll, pitch, h, vh = body movement on its springs; scr = scraping; chain, grace = trick being scored;
// thr, brk, hb = pedals; spinR = rear wheels spinning; lock = rear wheel locked;
// lean, wheelie = angles of a motorcycle in radians.
export const car = { ...START, steer: 0, roll: 0, pitch: 0, ax: 0, ay: 0, shift: 0, scr: 0 };
export const resetCar = () => Object.assign(car, START);
export const speed = () => hypot(car.vx, car.vy);

// Walls, poles, parked cars and cones.
function collide(c, s, size) {
  const V = car,
    d = app.design;
  // Pushed out by depth along the normal (nx, nz); ox = where on the vehicle it was hit.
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
  for (const ox of [d.lamp[0] - size.front, d.tailX + size.rear]) {
    const x = V.x + c * ox,
      z = V.z - s * ox,
      X = LOT.x - size.radius,
      Z = LOT.z - size.radius;
    if (x > X) hit(-1, 0, x - X, ox);
    if (x < -X) hit(1, 0, -X - x, ox);
    if (z > Z) hit(0, -1, z - Z, ox);
    if (z < -Z) hit(0, 1, -Z - z, ox);
    for (const [ax, az, r] of obstacles) {
      const dx = x - ax,
        dz = z - az,
        dist = hypot(dx, dz),
        depth = size.radius + r - dist;
      if (depth > 0 && dist > 0.01) hit(dx / dist, dz / dist, depth, ox);
    }
    hitCones(x, z, V.vx * c + V.vy * s, -V.vx * s + V.vy * c, size.cones);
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
        app.kind.clearance(app.cfg) < 80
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

// Moves the vehicle and handles everything it runs into. sp = speed at the start of the step.
export function advance(dt, sus, size, sp) {
  const V = car,
    c = cos(V.yaw),
    s = sin(V.yaw);
  V.x += (V.vx * c + V.vy * s) * dt;
  V.z += (-V.vx * s + V.vy * c) * dt;
  V.yaw -= V.w * dt;
  collide(c, s, size);
  speedBumps(dt, c, s, sp, sus);
  springs(dt, sus);
}

export const bestScore = () => store.get(app.kind.ui.bestKey, 0);

// Adds points per second while a trick lasts. It ends .7 s after the points stop, or on a hard hit.
export function score(dt, points) {
  const V = car;
  if (points > 0) {
    V.chain += points * dt;
    V.grace = 0.7;
    return;
  }
  if (!V.chain || (V.grace -= dt) >= 0) return;
  const total = Math.round(V.chain),
    { bestKey, score: name } = app.kind.ui;
  V.chain = 0;
  if (total <= 60) return;
  if (total > bestScore()) {
    store.set(bestKey, total);
    toast(`New best ${name.toLowerCase()}: ${total}`);
  } else toast(`${name} ${total}`);
}
