// Every car in the game, in picker order. To add one: copy a design file, import it, add it to the list.
//
// Lengths are metres: x = forward, y = up. Patches on the body use [u,t]:
//   u runs 0 (front centre) > .2-.3 (front corner) > .7-.8 (rear corner) > 1 (rear centre)
//   t runs 0 (bottom) > 1 (top edge)
//
// Fields every design needs:
//   id, name, blurb, era        shown in the picker (id is saved in players' browsers, so never rename it)
//   def                         factory choices that differ from DEFAULTS in ../options.js
//   mass                        kg
//   axf, axr, ay, ar            front and rear axle x, wheel arch height and radius
//   belt, roof                  [x, height] points along the beltline and the roof
//   doors, pillars, seats       x positions, front to back
//   grille, intake, head, tail  patches: [bottomStart, bottomEnd, topEnd, topStart]
//   eng                         stock, bore, swap: [torque Nm, rpm of peak torque, redline], plus their names
// Optional: ev, sedan, clad, sooty, bed, spare, floatD, strip, turn, garnish, bumper.
import diesel from './diesel.js';
import jdm from './jdm.js';
import euro from './euro.js';
import mpv from './mpv.js';
import city from './city.js';
import suv from './suv.js';
import hot from './hot.js';
import pick from './pick.js';
import jip from './jip.js';
import ev from './ev.js';

export const CARS = Object.fromEntries(
  [diesel, jdm, euro, mpv, city, suv, hot, pick, jip, ev].map((d) => [d.id, d]),
);
export const DEFAULT_CAR = 'diesel';
