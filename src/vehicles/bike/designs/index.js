// Every motorcycle in the game, in picker order. To add one: copy a design file, import it, add it to the list.
//
// Lengths are metres: x = forward, y = up, z = right. The ground is y = 0.
//   id, name, blurb, era   shown in the picker (id is saved in players' browsers, so never rename it)
//   icon                   side view for the picker, drawn in a 100 x 41 box
//   def                    factory choices that differ from DEFAULTS in ../options.js
//   body(tools)            draws the bodywork; everything else is built from the figures below
//   lamp, tailX, track    headlight [x, y, z], rear end x and half width: for light, shadow and collisions
//   mass                   kg, without rider
//   axf, axr               front and rear axle x
//   front, rear            wheels: rim size in inches, tire width, tire height
//   head                   [x, y] of the steering head
//   grip                   [x, y, z] of the right-hand grip
//   seat, pegs             [x, y] where the rider sits, [x, y, z] of the right foot
//   rider                  how far the rider leans forward, in degrees
//   tail, plate            [x, y] of the tail light and the license plate
//   fender                 front fender: a0, a1 = angles where it starts and ends, w = extra width, deep = side height;
//                          own = the design draws the stock one itself
//   pivot                  [x, y] of the swingarm pivot
//   forkCover, chainCase    true for a painted fork and an enclosed chain
//   stickers               the Racing stickers graphic, drawn as seen from the right side, see ../stickers.js
//   exhaust                pipes: mat = finish of the stock one, path = header pipe points, can = [start, end] of the silencer, r = its thickness
//   gears                  km/h at the redline in each gear; or cvt = top speed of an automatic
//   lean, agility          how far (degrees) and how quickly it leans
//   voice                  engine note: lower is higher pitched
//   eng                    stock, bore, swap: [torque Nm, rpm of peak torque, redline], plus their names
import bebek from './bebek.js';
import matic from './matic.js';
import sport from './sport.js';

export const BIKES = Object.fromEntries([bebek, matic, sport].map((d) => [d.id, d]));
export const DEFAULT_BIKE = 'bebek';
