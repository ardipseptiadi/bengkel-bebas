// Things standing in the lot: parked cars, poles and cones.
import * as T from '../../../vendor/three.module.min.js';
import {
  DEFAULTS,
  PRESETS,
  buildCar,
  factory,
  materials,
  roofColor,
  stance,
} from '../../vehicles/car/index.js';
import { LOT, cone } from '../../world/lot.js';
import { shadow } from '../scene.js';
const { PI, sin, cos, max, min, hypot, atan2, abs } = Math;

// x, z, facing (1 or -1), car, style (null = factory)
const PARKED = [
  [-24.5, 27.4, -1, 'mpv', 'VIP Ceper'],
  [-13.3, 27.4, 1, 'diesel', 'Retro Two-tone'],
  [-7.7, 27.4, 1, 'city', null],
  [9.1, 27.4, -1, 'suv', 'Daily Clean'],
  [20.3, 27.4, 1, 'pick', 'Touring Mudik'],
  [25.9, 27.4, -1, 'jip', null],
  [-19, -27.4, 1, 'hot', null],
  [24, -27.4, -1, 'ev', 'Touring Mudik'],
];

export const obstacles = []; // solid circles: [x, z, radius]
const cones = []; // x0, z0 = where it belongs; vx, vz, vy = speed; y = height; tilt = how far it has tipped over

export function addObjects(lot) {
  const place = (x, z) => {
    const m = cone();
    m.position.set(x, 0, z);
    lot.add(m);
    cones.push({ m, x, z, x0: x, z0: z, vx: 0, vz: 0, vy: 0, y: 0, tilt: 0, hit: false });
  };
  for (let i = 0; i < 8; i++) place(-16 + i * 5.2, 15.5); // slalom
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * PI;
    place(cos(a) * 3.2, 1 + sin(a) * 3.2);
  } // ring

  for (const [x, z, facing, id, style] of PARKED) {
    const c = {
      ...(style ? { ...DEFAULTS, ...PRESETS.find((p) => p.name == style).build } : factory(id)),
      car: id,
      lite: true,
    };
    const m = parkedCar(c);
    m.position.set(x, 0, z);
    m.rotation.y = (facing * PI) / 2;
    lot.add(m);
    for (const o of [-1.35, 0, 1.35]) obstacles.push([x, z + o, 0.92]);
  }
  for (const [x, z] of LOT.poles) obstacles.push([x, z, 0.35]);
  // warung tent: poles, then stools
  for (const x of [6, 12]) obstacles.push([x, -24.4, 0.3]);
  for (const x of [7.2, 9, 10.8]) obstacles.push([x, -23.8, 0.3]);
  for (let x = -39; x <= -29; x += 2) obstacles.push([x, -25.2, 0.9]); // along the mural wall
}

function parkedCar(c) {
  const M = materials();
  M.body.color.set(c.paint);
  M.roof.color.set(roofColor(c));
  M.cap.color.copy(M.roof.color);
  M.rim.color.set(c.rimCol);
  M.U.c2.value.set(c.c2);
  M.U.liv.value = c.livery;
  M.glass.transparent = false;
  M.glass.depthWrite = true;
  M.glass.color.set('#0a0d0d'); // nothing to see inside
  M.beam.color.set('#9aa');
  M.beam.emissiveIntensity = M.drl.emissiveIntensity = 0;
  M.tailLed.emissiveIntensity = 0.1;
  M.tail.emissiveIntensity = 0.12;
  M.plate.color.set('#ddd');
  const model = buildCar(c, M);
  stance(model, c);
  const s = new T.Mesh(shadow.geometry, shadow.material);
  s.rotation.copy(shadow.rotation);
  s.position.y = 0.012;
  model.add(s);
  return model;
}

export function resetCones() {
  for (const k of cones) {
    Object.assign(k, { x: k.x0, z: k.z0, vx: 0, vz: 0, vy: 0, y: 0, tilt: 0, hit: false });
    k.m.rotation.set(0, 0, 0);
    k.m.position.set(k.x, 0, k.z);
  }
}

// Knocks over cones near (x, z), hit at world speed (wx, wz).
export function hitCones(x, z, wx, wz) {
  for (const k of cones) {
    const dx = k.x - x,
      dz = k.z - z,
      d = hypot(dx, dz),
      v = hypot(wx, wz);
    if (d >= 1.05 || k.y >= 0.6 || v <= 0.4) continue;
    k.vx = wx * 0.9 + (dx / d) * v * 0.4;
    k.vz = wz * 0.9 + (dz / d) * v * 0.4;
    k.vy = 1.2 + v * 0.16;
    k.hit = true;
  }
}

export function stepCones(dt) {
  for (const k of cones) {
    if (!k.hit || (k.y <= 0 && hypot(k.vx, k.vz) <= 0.1)) continue;
    k.vy -= 9.8 * dt;
    k.y = max(0, k.y + k.vy * dt);
    if (k.y == 0) {
      k.vx *= 1 - dt * 5;
      k.vz *= 1 - dt * 5;
      k.vy = abs(k.vy) > 1 ? -k.vy * 0.3 : 0;
    }
    k.x += k.vx * dt;
    k.z += k.vz * dt;
    k.tilt = min(1, k.tilt + dt * 4);
    k.m.position.set(k.x, k.y + 0.14, k.z);
    k.m.rotation.set(0, -atan2(k.vz, k.vx), (-k.tilt * PI) / 2);
  }
}
