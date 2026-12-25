// Ride height, wheel position and camber. Cheap enough to run every frame.
import { CARS, DEFAULT_CAR } from './designs/index.js';
import { tireR } from './wheels.js';
const { PI } = Math;

export function stance(root, c, comp = [0, 0, 0, 0]) {
  const d = root.userData.design,
    R = tireR(c),
    W = c.width / 1000,
    cam = (c.camber * PI) / 180;
  root.userData.shell.position.y = c.ride / 1000 + (R - 0.3 - (d.ta || 0));
  root.userData.wheels.forEach((w, i) => {
    const zo = d.track + (c.flare == 'wide' ? 0.055 : 0) + c.offset / 1000;
    w.steer.position.set(w.x, R + comp[i], w.s * (zo - W / 2));
    w.cam.rotation.x = -w.s * cam;
    w.R = R;
  });
}

// Ground clearance in mm.
export function clearance(c) {
  return Math.round(
    ((CARS[c.car] || CARS[DEFAULT_CAR]).y0 -
      0.065 +
      c.ride / 1000 +
      (tireR(c) - 0.3 - (CARS[c.car]?.ta || 0)) -
      (c.front == 'race' ? 0.03 : c.front == 'stock' ? 0 : 0.02) +
      0.03) *
      1000,
  );
}
