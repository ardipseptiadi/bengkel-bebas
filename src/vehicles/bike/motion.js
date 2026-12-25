// Moves the parts of a motorcycle model. Cheap enough to run every frame.

export function stance(model) {
  model.userData.shell.position.y = model.userData.dy;
}

function turnBars({ steer, axis, top }, angle) {
  steer.quaternion.setFromAxisAngle(axis, -angle);
  steer.position.copy(top).sub(top.clone().applyQuaternion(steer.quaternion));
  steer.updateMatrix();
}
// Turns the pitch group by angle about a point on the ground.
function tip(pitch, angle, x) {
  pitch.rotation.z = angle;
  pitch.position.set(x - x * Math.cos(angle), -x * Math.sin(angle), 0);
}

// Parked in the garage: upright, no rider.
export function rest(model) {
  const u = model.userData;
  u.lean.rotation.x = 0;
  tip(u.pitch, 0, 0);
  turnBars(u, 0);
  u.shell.rotation.set(0, 0, 0);
  u.rider.visible = false;
}

// Follows the physics state V. wheelie > 0 lifts the front, < 0 the rear.
export function animate(model, c, V, dt) {
  const u = model.userData,
    [front, rear] = u.wheels;
  stance(model);
  u.lean.rotation.x = V.lean;
  tip(u.pitch, V.wheelie, V.wheelie > 0 ? u.axr : u.design.axf);
  u.shell.position.y += V.h;
  u.shell.rotation.z = V.pitch;
  turnBars(u, V.steer);
  front.spin.rotation.z -= (dt * V.vx) / front.R;
  rear.spin.rotation.z -= ((dt * V.vx) / rear.R) * (V.lock ? 0 : V.spinR ? 1.8 : 1);
  u.rider.visible = true;
  u.rider.position.y = u.dy + V.h;
  u.rider.userData.reach(u.steer, u.dy);
}

export const drivenWheels = (model) => model.userData.wheels.slice(1);
