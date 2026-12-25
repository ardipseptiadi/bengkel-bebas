// Tire smoke, exhaust soot, sparks and skid marks.
import * as T from '../../../vendor/three.module.min.js';
import { radial } from '../../world/props.js';
const { hypot } = Math;

const PUFFS = 46;
const MARKS = 700,
  FLOATS = 18; // skid mark segments kept, and floats per segment (two triangles)
const puffs = [];
let nextPuff = 0;
let marks,
  nextMark = 0,
  lastWheels = null;

export function addEffects(lot) {
  const smoke = new T.SpriteMaterial({
    map: radial,
    color: '#cfc8bd',
    transparent: true,
    depthWrite: false,
    opacity: 0,
  });
  for (let i = 0; i < PUFFS; i++) {
    const s = new T.Sprite(smoke.clone());
    s.visible = false;
    lot.add(s);
    puffs.push({ s, left: 0 });
  }
  const g = new T.BufferGeometry();
  g.setAttribute(
    'position',
    new T.BufferAttribute(new Float32Array(MARKS * FLOATS), 3).setUsage(T.DynamicDrawUsage),
  );
  marks = new T.Mesh(
    g,
    new T.MeshBasicMaterial({
      color: '#08080a',
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
  marks.frustumCulled = false;
  lot.add(marks);
}

export function puff(x, z, color, size = 0.6, life = 1) {
  const p = puffs[nextPuff++ % PUFFS];
  p.left = p.life = life;
  p.size = size;
  p.s.visible = true;
  p.s.material.color.set(color);
  p.s.position.set(x + (Math.random() - 0.5) * 0.3, 0.2, z + (Math.random() - 0.5) * 0.3);
}
export function stepPuffs(dt) {
  for (const p of puffs)
    if (p.left > 0) {
      p.left -= dt;
      const age = 1 - p.left / p.life;
      p.s.scale.setScalar(p.size * (1 + age * 3.4));
      p.s.position.y += dt * 0.5;
      p.s.material.opacity = p.size < 0.2 ? p.left / p.life : 0.24 * (1 - age); // sparks are small and bright, smoke is faint
      if (p.left <= 0) p.s.visible = false;
    }
}

// Draws skid marks from the last wheel positions to these ([[x,z],[x,z]]). The oldest are overwritten.
export function skidTo(wheels) {
  const A = marks.geometry.attributes.position,
    y = 0.018;
  if (lastWheels)
    wheels.forEach(([x1, z1], i) => {
      const [x0, z0] = lastWheels[i],
        dx = x1 - x0,
        dz = z1 - z0,
        l = hypot(dx, dz) || 1,
        ox = (-dz / l) * 0.09,
        oz = (dx / l) * 0.09;
      A.array.set(
        [
          x0 + ox,
          y,
          z0 + oz,
          x1 + ox,
          y,
          z1 + oz,
          x0 - ox,
          y,
          z0 - oz,
          x1 + ox,
          y,
          z1 + oz,
          x1 - ox,
          y,
          z1 - oz,
          x0 - ox,
          y,
          z0 - oz,
        ],
        (nextMark++ % MARKS) * FLOATS,
      );
    });
  A.needsUpdate = true;
  lastWheels = wheels;
}
export function endSkid() {
  lastWheels = null;
}
