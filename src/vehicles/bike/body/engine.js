// Engines and exhausts.
import { beam, cyl, pipe, rbox, rod } from '../../../lib/geometry.js';
const { sin, cos } = Math;

// Finned cylinder leaving (x, y) at an angle, with its head on top.
function cylinder(put, x, y, angle, length, w, z = 0) {
  const at = (k) => [x + cos(angle) * k, y + sin(angle) * k],
    slab = (k, t, size, mat) => {
      const g = rbox(0, 0, 0, t, size, size * 1.05, Math.min(t, size) * 0.3);
      g.rotateZ(angle);
      g.translate(...at(k), z);
      put('power', mat, g);
    };
  slab(length * 0.4, length * 0.8, w * 0.72, 'dark');
  for (let k = 0.12; k < 0.78; k += 0.11) slab(length * k, 0.007, w, 'engine');
  slab(length * 0.94, length * 0.24, w * 0.92, 'engine');
}

export function underboneEngine({ put, d }) {
  const [x, y] = d.engine;
  put('power', 'engine', rbox(x, y, 0, 0.27, 0.17, 0.17, 0.045));
  put('power', 'engine', rbox(x - 0.03, y - 0.035, 0, 0.3, 0.13, 0.2, 0.04));
  cylinder(put, x + 0.1, y + 0.02, 0.12, 0.2, 0.125);
  for (const [s, r, mat] of [
    [1, 0.075, 'engine'],
    [-1, 0.085, 'engine'],
  ]) {
    put('power', mat, cyl(x - 0.03, y - 0.005, s * 0.11, r, r + 0.012, 0.03, 'z', false, 36));
    put('power', 'chrome', cyl(x - 0.03, y - 0.005, s * 0.127, 0.022, 0.022, 0.006, 'z'));
  }
  put('power', 'dark', beam([x - 0.02, y + 0.12], [x + 0.13, y + 0.12], 0.045, 0.05)); // carburetor
}

export function vTwin({ put, d }) {
  const [x, y] = d.engine;
  put('power', 'engine', rbox(x, y, 0, 0.34, 0.2, 0.22, 0.05));
  put('power', 'engine', rbox(x + 0.02, y - 0.08, 0, 0.25, 0.1, 0.18, 0.035));
  cylinder(put, x + 0.1, y + 0.02, 0.35, 0.27, 0.15, 0.015);
  cylinder(put, x - 0.03, y + 0.05, 1.85, 0.27, 0.15, -0.015);
  put('power', 'dark', cyl(x - 0.05, y, 0.125, 0.085, 0.095, 0.035, 'z', false, 40)); // clutch
  for (let i = 0; i < 6; i++)
    put(
      'power',
      'chrome',
      cyl(x - 0.05 + cos(i * 1.047) * 0.055, y + sin(i * 1.047) * 0.055, 0.146, 0.008, 0.008, 0.008, 'z'),
    );
  put('power', 'dark', cyl(x + 0.1, y, -0.12, 0.07, 0.075, 0.03, 'z', false, 36));
}

export function exhaust({ c, d, put }) {
  const e = d.exhaust[c.exhaust],
    header = d.exhaust.path || [];
  for (const path of e.paths || [[...header, e.can[0][0]]]) put('power', 'chrome', pipe(path, 0.016, 12));
  const mat = { stock: d.exhaust.mat || 'chrome', sport: 'engine', full: 'carbon' }[c.exhaust];
  for (const [p, q] of e.can) {
    const at = (k) => p.map((v, i) => v + (q[i] - v) * k);
    put('power', 'chrome', rod(at(-0.12), at(0.05), 0.015, e.r));
    put('power', mat, rod(at(0.04), at(0.95), e.r, e.r * (c.exhaust == 'stock' ? 0.92 : 1.05), 28));
    for (const k of [0.06, 0.9]) put('power', 'chrome', rod(at(k), at(k + 0.04), e.r * 1.07, e.r * 1.07, 28));
    put('power', 'chrome', rod(at(0.95), at(1.01), e.r * 0.95, e.r * 0.6, 28));
    put('power', 'seam', rod(at(1), at(1.02), e.r * 0.5, e.r * 0.5, 20));
  }
}
