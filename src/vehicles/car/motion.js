// Moves the parts of a car model.
import { stance } from './stance.js';

export function rest(model) {
  model.userData.shell.rotation.set(0, 0, 0);
  for (const w of model.userData.wheels) w.steer.rotation.y = 0;
}

export function animate(model, c, V, dt) {
  const { shell, wheels } = model.userData;
  stance(model, c);
  shell.position.y += V.h;
  shell.rotation.set(-V.roll, 0, V.pitch);
  wheels.forEach((w, i) => {
    const rear = i > 1,
      turn = rear && V.hb ? 0 : (V.vx / w.R) * (rear && V.spinR ? 2.2 : 1);
    w.spin.rotation.z -= w.s * dt * turn;
    if (!rear) w.steer.rotation.y = -V.steer;
  });
}

export const drivenWheels = (model) => model.userData.wheels.slice(2);
