// The driving camera: close, far, or on the bumper.
import * as T from '../../../vendor/three.module.min.js';
import { clamp, lerp } from '../../lib/util.js';
import { app } from '../app.js';
import { camera } from '../scene.js';
import { car as V, speed } from './motion.js';
const { PI, sin, cos, min, atan2 } = Math;

const BUMPER = 2;
let shot = 0,
  snap = false; // snap = jump into place instead of gliding
const place = new T.Vector3(),
  target = new T.Vector3();
export const snapCamera = () => {
  snap = true;
};
export function nextCamera() {
  shot = (shot + 1) % 3;
  snap = true;
}

// Dragging looks around the car; the camera swings back behind it after 1.5 s.
let around = PI,
  draggedAt = 0;
export const orbitDrag = {
  pointers: new Map(),
  turn(angle) {
    around += angle;
    draggedAt = performance.now();
  },
};
export const lookBehind = () => {
  around = PI;
};

export function chase(dt) {
  const c = cos(V.yaw),
    s = sin(V.yaw);
  if (!orbitDrag.pointers.size && performance.now() - draggedAt > 1500)
    around = lerp(around, PI, min(1, dt * 2.5));
  if (shot == BUMPER) {
    const front = app.design.lamp[0] + 0.3;
    camera.position.set(V.x + c * front, 0.62, V.z - s * front);
    camera.lookAt(V.x + c * 10, 0.7, V.z - s * 10);
    if (V.lean) camera.rotateZ(-V.lean * 0.6);
    return;
  }
  const C = app.kind.ui.camera,
    dist = (shot ? C.far : innerWidth < innerHeight ? C.portrait : C.near) + speed() * 0.05,
    height = shot ? C.farHeight : C.height;
  const drift = V.vx > 3 ? clamp(atan2(V.vy, V.vx), -0.7, 0.7) * 0.45 : 0,
    a = V.yaw - drift + around; // look into the slide
  target.set(V.x + cos(a) * dist, height, V.z - sin(a) * dist);
  if (snap) {
    place.copy(target);
    snap = false;
  }
  place.lerp(target, 1 - Math.exp(-dt * 9));
  camera.position.copy(place);
  camera.lookAt(V.x + c * C.ahead * -cos(around), C.lookAt, V.z + s * C.ahead * cos(around));
}
