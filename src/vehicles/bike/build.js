// Builds a motorcycle model from the player's choices (c) and the bike's design.
//
// Groups, from outside in, so that every movement stays independent:
//   root > lean (over to the side) > pitch (wheelie about the rear tire, or stoppie about the front)
//     > shell     frame, engine and bodywork, on the springs
//     > chassis   swingarm and stand
//     > steer     fork, handlebar and front wheel, turning about the steering axis
//     > rear wheel, rider
import * as T from '../../../vendor/three.module.min.js';
import { merge } from '../../lib/geometry.js';
import { fork, rearEnd, sideStand } from './body/chassis.js';
import { handlebar, luggage, seat, signals, tailLight, windshield } from './body/controls.js';
import { exhaust } from './body/engine.js';
import { wheel, wheelSize } from './body/wheels.js';
import { BIKES, DEFAULT_BIKE } from './designs/index.js';
import { buildRider } from './rider.js';
import { stance } from './motion.js';

const bodywork = (t) => t.d.body(t);
// Add a new part by writing a function like these and listing it here.
const PARTS = [
  bodywork,
  seat,
  handlebar,
  fork,
  rearEnd,
  sideStand,
  exhaust,
  windshield,
  tailLight,
  signals,
  luggage,
];
const NO_SHADOW = new Set(['glass', 'seam', 'beam', 'lens', 'dial']);

// How much higher the body sits than drawn, from wheel size and ride height.
export function bodyLift(c, d) {
  const stock = { rimSize: 0, tire: 'stock' };
  const mean = (b) => (wheelSize(b, d.front).R + wheelSize(b, d.rear).R) / 2;
  return mean(c) - mean(stock) + c.ride / 1000;
}

export function buildBike(c, M) {
  const d = BIKES[c.car] || BIKES[DEFAULT_BIKE],
    front = wheelSize(c, d.front),
    rear = wheelSize(c, d.rear),
    dy = bodyLift(c, d),
    ax = d.axr - c.stretch / 1000;
  M.U.mid.value = d.mid;

  const root = new T.Group(),
    lean = new T.Group(),
    pitch = new T.Group(),
    steer = new T.Group(),
    groups = { body: new T.Group(), chassis: new T.Group(), bars: new T.Group(), fork: new T.Group() };
  root.add(lean);
  lean.add(pitch);
  pitch.add(groups.body, groups.chassis, steer);
  steer.add(groups.bars, groups.fork);
  groups.bars.position.y = dy;

  // Geometry is collected per group, tag and material, then merged.
  // The tag is the workshop tab that opens when the player taps that part.
  const collect = (group) => {
    const parts = {};
    return {
      put: (tag, mat, g) => ((parts[tag] ??= {})[mat] ??= []).push(g),
      finish() {
        for (const tag in parts)
          for (const m in parts[tag]) {
            const mesh = new T.Mesh(merge(parts[tag][m]), M[m]);
            mesh.userData.tag = tag;
            mesh.castShadow = !NO_SHADOW.has(m);
            group.add(mesh);
          }
      },
    };
  };
  const bins = Object.fromEntries(Object.entries(groups).map(([k, g]) => [k, collect(g)]));
  // front, rear = wheel sizes; ax = rear axle x; dy = body lift. Parts in 'body' and 'bars' are lifted for you.
  const tools = {
    c,
    d,
    front,
    rear,
    ax,
    dy,
    put: (tag, mat, g, group = 'body') => bins[group].put(tag, mat, g),
  };
  for (const part of PARTS) part(tools);
  for (const k in bins) bins[k].finish();

  const wheels = [
    [front, d.axf, steer, true],
    [rear, ax, pitch, false],
  ].map(([size, x, parent, isFront]) => {
    const spin = new T.Group(),
      bin = collect(spin);
    wheel((mat, g) => bin.put('wheels', mat, g), c, size, isFront);
    bin.finish();
    spin.position.set(x, size.R, 0);
    parent.add(spin);
    return { spin, R: size.R, s: 1 };
  });

  const rider = buildRider(c, d, M);
  rider.position.y = dy;
  rider.visible = false;
  pitch.add(rider);

  // The steering axis runs from the steering head to the front axle.
  const top = new T.Vector3(d.head[0], d.head[1] + dy, 0),
    axis = top
      .clone()
      .sub(new T.Vector3(d.axf, front.R, 0))
      .normalize();
  root.userData = {
    shell: groups.body,
    wheels,
    design: d,
    lean,
    pitch,
    steer,
    rider,
    dy,
    top,
    axis,
    axr: ax,
    mount: pitch,
  };
  stance(root);
  return root;
}
