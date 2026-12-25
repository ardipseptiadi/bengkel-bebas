// Builds a car model from the player's choices (c) and the car's design.
import * as T from '../../../vendor/three.module.min.js';
import { merge } from '../../lib/geometry.js';
import { LOW, TOP, AXF, AXR, ARCHY, ARCHR, uAt, useDesign } from './shape.js';
import { panel, line, mirQ } from './panels.js';
import { shell, underside, windows, cabin } from './body/shell.js';
import { seams, sideDetails, plates } from './body/details.js';
import { front } from './body/front.js';
import { headlights, taillights } from './body/lights.js';
import { rear, exhaust } from './body/rear.js';
import { skirts, flares, hood, spoiler } from './body/aero.js';
import { bed, spare, roofGear } from './body/cargo.js';
import { addWheels } from './wheels.js';
import { stance } from './stance.js';

// Add a new body part by writing a function like these and listing it here.
const BODY = [
  shell,
  underside,
  windows,
  cabin,
  seams,
  sideDetails,
  front,
  headlights,
  taillights,
  rear,
  exhaust,
  skirts,
  flares,
  hood,
  bed,
  spare,
  spoiler,
  roofGear,
  plates,
];
const CASTS_SHADOW = new Set(['body', 'roof', 'trim', 'carbon']);

// c.lite skips the cabin and see-through windows, for parked cars.
export function buildCar(c, M) {
  const d = useDesign(c.car),
    root = new T.Group(),
    body = new T.Group();
  root.add(body);
  root.userData = { shell: body, wheels: [], design: d };
  M.U.arc.value.set(AXF, AXR, ARCHY, ARCHR);
  M.U.mid.value = d.mid;

  // Geometry is collected per tag and material, then merged.
  // The tag is the workshop tab that opens when the player taps that part.
  const parts = {},
    put = (tag, mat, g) => {
      ((parts[tag] ??= {})[mat] ??= []).push(g);
    };
  const tools = {
    c,
    d,
    M,
    put,
    // the same patch on both sides of the car
    both(tag, mat, S, q, ...r) {
      put(tag, mat, panel(S, q, ...r));
      put(tag, mat, panel(S, mirQ(q), ...r));
    },
    // the same seam on both sides of the car
    lines(pts, w, o, S = LOW) {
      put('paint', 'seam', line(S, pts, w, o));
      put('paint', 'seam', line(S, mirQ(pts), w, o));
    },
    L: (x, t) => uAt(LOW, x, t), // u at length x on the lower body
    X: (x, t) => uAt(TOP, x, t), // u at length x on the glasshouse
    Y: (x, t) => LOW(uAt(LOW, x, t), t).y, // height at length x on the lower body
    F: (t) => TOP(0.3, t).x, // front end of the side windows at height t
    B: (t) => TOP(0.7, t).x, // rear end of the side windows at height t
    trim: c.grille == 'chrome' ? 'chrome' : 'gloss',
  };
  for (const part of BODY) part(tools);

  for (const tag in parts)
    for (const m in parts[tag]) {
      const mesh = new T.Mesh(merge(parts[tag][m]), M[m]);
      mesh.userData.tag = tag;
      mesh.castShadow = CASTS_SHADOW.has(m);
      body.add(mesh);
    }
  addWheels(root, c, M);
  stance(root, c);
  return root;
}

export function disposeCar(root) {
  root.traverse((o) => o.geometry?.dispose());
}
