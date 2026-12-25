// Side-view icon for the car picker, drawn from the real body shape.
import { lerp } from '../../lib/util.js';
import { D, LOW, TOP, belt, roofY, useDesign } from './shape.js';
const { max } = Math;

export function silhouette(id) {
  const keep = D;
  useDesign(id);
  const p = [],
    P = (v) => p.push([v.x, v.y]);
  for (let t = 0; t <= 1; t += 0.1) P(LOW(1, t));
  if (D.bed) {
    p.push([D.bed.x1, belt(-1.5) + D.bed.h], [D.bed.x0, belt(-1.5) + D.bed.h]);
  }
  for (let t = 0.05; t <= 1; t += 0.1) P(TOP(1, t));
  for (let k = 0; k <= 8; k++) {
    const x = lerp(TOP(1, 1).x, TOP(0, 1).x, k / 8);
    p.push([x, roofY(x) + 0.02]);
  }
  for (let t = 0.95; t > 0; t -= 0.1) P(TOP(0, t));
  {
    const a = TOP(0, 0.05).x,
      b = LOW(0, 1).x;
    for (let k = 0; k <= 4; k++) {
      const x = lerp(a, b, k / 4);
      p.push([x, belt(x) + 0.03]);
    }
  }
  for (let t = 1; t >= -0.01; t -= 0.1) P(LOW(0, max(0, t)));
  const X = (x) => (50 + x * 19.5).toFixed(1),
    Y = (y) => (39 - y * 19.5).toFixed(1),
    r = (0.3 + (D.ta || 0)) * 19.5;
  const o =
    `<path d="M${p.map(([x, y]) => X(x) + ' ' + Y(y)).join('L')}Z"/>` +
    [D.axf, D.axr]
      .map((x) => `<circle cx="${X(x)}" cy="${(39 - r).toFixed(1)}" r="${r.toFixed(1)}"/>`)
      .join('');
  if (keep) useDesign(keep.id);
  return `<svg viewBox="0 0 100 41">${o}</svg>`;
}
