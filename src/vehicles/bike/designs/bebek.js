// Underbone: step-through frame, leg shields, long seat and a flat engine.
import * as T from '../../../../vendor/three.module.min.js';
import { ball, beam, grid, loft, pipe, rod } from '../../../lib/geometry.js';
import { curve } from '../../../lib/geometry.js';
import { dial } from '../body/controls.js';
import { underboneEngine } from '../body/engine.js';

function body(t) {
  const { put, c } = t;
  underboneEngine(t);
  // frame, seen when the panels are off
  put('body', 'gloss', beam([0.33, 0.8], [0.03, 0.53], 0.055, 0.055));
  put('body', 'gloss', beam([0.05, 0.54], [-0.3, 0.6], 0.045, 0.05));
  for (const s of [1, -1]) {
    put(
      'body',
      'gloss',
      pipe(
        [
          [-0.02, 0.5, s * 0.06],
          [-0.3, 0.63, s * 0.1],
          [-0.76, 0.68, s * 0.085],
        ],
        0.014,
      ),
    );
    put('body', 'gloss', rod([-0.08, 0.42, s * 0.07], [-0.4, 0.66, s * 0.095], 0.011));
  }
  // headset around the headlight
  put(
    'body',
    'body',
    loft(
      [
        [0.24, 0.93, 1.0, 0.07],
        [0.33, 0.9, 1.055, 0.12],
        [0.42, 0.9, 1.05, 0.125],
        [0.485, 0.925, 1.02, 0.09],
      ],
      { n: 2.5, round: [0.3, 0.12] },
    ),
    'bars',
  );
  for (const s of [1, -1])
    put(
      'body',
      'body',
      loft(
        [
          [0.27, 0.955, 1.0, 0.075],
          [0.33, 0.95, 1.02, 0.09],
          [0.38, 0.955, 1.0, 0.07],
        ],
        { z: s * 0.13, round: [0.4, 0.4] },
      ),
      'bars',
    );
  put('lights', 'chrome', ball(0.462, 0.972, 0, 0.036, 0.05, 0.092), 'bars');
  put('lights', 'lens', ball(0.468, 0.972, 0, 0.036, 0.043, 0.083), 'bars');
  put('lights', 'beam', ball(0.482, 0.972, 0, 0.026, 0.024, 0.04), 'bars');
  dial(put, 0.262, 1.035, 0, 0.05, 'bars');
  // rear fender
  put(
    'body',
    'trim',
    loft(
      [
        [-0.95, 0.52, 0.56, 0.05],
        [-0.86, 0.6, 0.65, 0.075],
        [-0.7, 0.62, 0.68, 0.075],
        [-0.4, 0.6, 0.66, 0.06],
      ],
      { n: 4, round: [0.05, 0.05] },
    ),
  );
  put(
    'body',
    'chrome',
    pipe(
      [
        [-0.5, 0.755, 0.12],
        [-0.7, 0.79, 0.13],
        [-0.86, 0.825, 0.075],
        [-0.86, 0.825, -0.075],
        [-0.7, 0.79, -0.13],
        [-0.5, 0.755, -0.12],
      ],
      0.0095,
    ),
  ); // grab rail
  if (c.cover == 'naked') {
    put(
      'body',
      'gloss',
      loft(
        [
          [-0.32, 0.56, 0.66, 0.05],
          [-0.18, 0.52, 0.68, 0.075],
          [-0.04, 0.52, 0.62, 0.05],
        ],
        { round: [0.3, 0.3] },
      ),
    ); // air box
    return;
  }
  // nose, tunnel cover, side covers
  put(
    'body',
    'body',
    loft(
      [
        [0.24, 0.72, 0.9, 0.055],
        [0.33, 0.67, 0.92, 0.085],
        [0.42, 0.67, 0.89, 0.075],
        [0.475, 0.7, 0.84, 0.045],
      ],
      { round: [0.25, 0.3], n: 2.6 },
    ),
  );
  put(
    'body',
    'body',
    loft(
      [
        [-0.02, 0.47, 0.585, 0.06],
        [0.1, 0.53, 0.66, 0.062],
        [0.22, 0.61, 0.77, 0.062],
        [0.33, 0.7, 0.88, 0.06],
      ],
      { round: [0.1, 0.1], n: 3 },
    ),
  );
  put(
    'body',
    'body',
    loft(
      [
        [-0.87, 0.7, 0.745, 0.055],
        [-0.72, 0.625, 0.75, 0.1],
        [-0.5, 0.535, 0.75, 0.13],
        [-0.25, 0.46, 0.725, 0.137],
        [-0.06, 0.45, 0.65, 0.115],
        [0.04, 0.48, 0.58, 0.075],
      ],
      { n: 2.8, round: [0.1, 0.2], belly: 0.62 },
    ),
  );
  for (const s of [1, -1]) {
    put(
      'body',
      'trim',
      loft(
        [
          [-0.42, 0.55, 0.58, 0.012],
          [-0.25, 0.5, 0.57, 0.018],
          [-0.08, 0.485, 0.55, 0.014],
        ],
        { z: s * 0.128, round: [0.2, 0.2] },
      ),
    );
    shield(put, s);
  }
}

// Leg shield: one wing each side, swept back from the nose.
const REACH = curve([
    [0, 0.09],
    [0.25, 0.165],
    [0.6, 0.185],
    [0.85, 0.15],
    [1, 0.075],
  ]),
  FRONT = curve([
    [0, 0.27],
    [0.3, 0.36],
    [0.7, 0.43],
    [1, 0.425],
  ]);
const wing = (a, b, s, out = 0) =>
  new T.Vector3(
    FRONT(a) - 0.055 * b - 0.13 * b * b + out,
    0.3 + 0.55 * a - 0.035 * b * a,
    s * (0.05 + REACH(a) * b),
  );
function shield(put, s) {
  put(
    'body',
    'body',
    grid(24, 14, (a, b) => wing(a, b, s, 0.004)),
  );
  put(
    'body',
    'trim',
    grid(24, 14, (a, b) => wing(a, b * 0.985, s, -0.006)),
  );
  const edge = [];
  for (let i = 0; i <= 14; i++) edge.push(wing(i / 14, 1, s).toArray());
  put('body', 'body', pipe(edge, 0.0065, 8));
}

export default {
  id: 'bebek',
  name: 'Bebek 125',
  blurb: 'Everyday underbone',
  era: 'Underbone',
  def: { paint: '#b3121d', finish: 'metal', c2: '#111315', livery: 4 },
  icon: 'M9 17L14 13L45 14L50 20L58 19L66 9L64 5L69 4L75 9L78 18L71 28L60 31L36 31L30 24Z',
  body,
  lamp: [0.5, 0.97, 0],
  tailX: -0.9,
  track: 0.28,
  mass: 105,
  cover: true,
  chainCase: true,
  axf: 0.63,
  axr: -0.61,
  front: [17, 0.072, 0.062],
  rear: [17, 0.084, 0.07],
  head: [0.36, 0.88],
  grip: [0.255, 0.995, 0.3],
  seat: [-0.27, 0.79],
  pegs: [0.06, 0.27, 0.19],
  rider: 6,
  pivot: [-0.1, 0.36],
  shockTop: [-0.44, 0.67],
  engine: [0.05, 0.35],
  fender: { a0: 0.35, a1: 2.75, w: 0.045, deep: 0.045 },
  saddle: [
    [
      [-0.8, 0.742, 0.8, 0.09],
      [-0.6, 0.735, 0.808, 0.125],
      [-0.42, 0.72, 0.785, 0.13],
      [-0.2, 0.7, 0.775, 0.125],
      [-0.03, 0.635, 0.7, 0.085],
    ],
  ],
  tail: [-0.885, 0.72],
  plate: [-0.96, 0.6],
  rack: [-0.78, 0.86],
  screen: [0.45, 1.03, 0.14],
  signalFront: [0.43, 0.955, 0.135],
  signalRear: [-0.87, 0.67, 0.1],
  exhaust: {
    path: [
      [0.33, 0.37, 0.02],
      [0.36, 0.28, 0.06],
      [0.22, 0.2, 0.12],
      [-0.05, 0.2, 0.14],
    ],
    stock: {
      can: [
        [
          [-0.2, 0.22, 0.155],
          [-0.82, 0.33, 0.17],
        ],
      ],
      r: 0.036,
    },
    sport: {
      can: [
        [
          [-0.24, 0.24, 0.165],
          [-0.6, 0.38, 0.185],
        ],
      ],
      r: 0.045,
    },
    full: {
      can: [
        [
          [-0.52, 0.56, 0.17],
          [-0.86, 0.66, 0.17],
        ],
        [
          [-0.52, 0.56, -0.17],
          [-0.86, 0.66, -0.17],
        ],
      ],
      r: 0.036,
      paths: [
        [
          [0.33, 0.37, 0.02],
          [0.35, 0.28, 0.08],
          [0.15, 0.25, 0.14],
          [-0.2, 0.38, 0.17],
          [-0.5, 0.55, 0.17],
        ],
        [
          [-0.1, 0.33, 0.1],
          [-0.2, 0.4, -0.16],
          [-0.5, 0.55, -0.17],
        ],
      ],
    },
  },
  gears: [40, 64, 88, 112],
  lean: 44,
  agility: 5.2,
  voice: 44,
  mid: 0.6,
  eng: {
    stock: [9.8, 5000, 9000],
    bore: [13.2, 5000, 9200],
    swap: [17.8, 6400, 10500],
    names: { stock: '125 stock', bore: '150 bore-up', swap: '180 race' },
  },
};
