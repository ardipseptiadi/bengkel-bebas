// Retro scooter: pressed-steel body, flat floor, wide leg shield and rounded engine covers.
import * as T from '../../../../vendor/three.module.min.js';
import { ball, curve, grid, loft, pipe, rbox, rod } from '../../../lib/geometry.js';
import { dial, roundLight } from '../body/controls.js';

const WIDTH = curve([
    [0, 0.17],
    [0.15, 0.225],
    [0.5, 0.25],
    [0.8, 0.225],
    [1, 0.12],
  ]),
  CENTRE = curve([
    [0, 0.36],
    [0.15, 0.425],
    [0.4, 0.545],
    [0.7, 0.47],
    [1, 0.38],
  ]);
const shield = (a, b, out = 0) =>
  new T.Vector3(
    CENTRE(a) - 0.11 * Math.abs(b) ** 2.4 + out,
    0.27 + 0.62 * a - 0.05 * a ** 4 * b * b,
    b * WIDTH(a),
  );

function body({ put }) {
  // leg shield with a chrome edge
  put(
    'body',
    'body',
    grid(30, 28, (a, b) => shield(a, b * 2 - 1, 0.006)),
  );
  put(
    'body',
    'body',
    grid(30, 28, (a, b) => shield(a, (b * 2 - 1) * 0.99, -0.01)),
  );
  const edge = [];
  for (let i = 0; i <= 16; i++) edge.push(shield(i / 16, 1, -0.002).toArray());
  for (let i = 1; i < 8; i++) edge.push(shield(1, 1 - i / 4, -0.002).toArray());
  for (let i = 16; i >= 0; i--) edge.push(shield(i / 16, -1, -0.002).toArray());
  put('body', 'chrome', pipe(edge, 0.0075, 8));
  // steering column cover with a horn grille; built lying down, then stood up
  const column = loft(
    [
      [0.5, -0.57, -0.42, 0.03],
      [0.62, -0.535, -0.38, 0.045],
      [0.78, -0.468, -0.34, 0.05],
      [0.94, -0.41, -0.31, 0.05],
    ],
    { round: [0.05, 0.08], n: 2.6 },
  );
  column.rotateZ(Math.PI / 2);
  put('body', 'body', column);
  for (let i = 0; i < 4; i++) {
    const y = 0.555 + i * 0.026;
    put('body', 'chrome', rbox(0.566 - (y - 0.555) * 0.42, y, 0, 0.012, 0.009, 0.06, 0.003));
  }
  put(
    'body',
    'body',
    loft(
      [
        [0.265, 0.56, 0.78, 0.125],
        [0.33, 0.53, 0.8, 0.15],
        [0.42, 0.51, 0.81, 0.15],
      ],
      { n: 5, round: [0.15, 0.05] },
    ),
  ); // glove box
  put('body', 'seam', rbox(0.264, 0.72, 0, 0.006, 0.02, 0.05, 0.003));
  // floor
  put(
    'body',
    'body',
    loft(
      [
        [-0.16, 0.235, 0.325, 0.19],
        [0.1, 0.23, 0.31, 0.215],
        [0.4, 0.24, 0.325, 0.18],
      ],
      { n: 6, round: [0.03, 0.08] },
    ),
  );
  put(
    'body',
    'trim',
    loft(
      [
        [-0.09, 0.3, 0.32, 0.16],
        [0.1, 0.3, 0.318, 0.185],
        [0.31, 0.3, 0.325, 0.16],
      ],
      { n: 8, round: [0.03, 0.03] },
    ),
  );
  for (const z of [-0.12, -0.06, 0, 0.06, 0.12])
    put('body', 'seam', rod([-0.07, 0.32, z], [0.29, 0.322, z], 0.004, 0.004, 6));
  // tail section, cut away underneath to show the engine
  put(
    'body',
    'body',
    loft(
      [
        [-0.9, 0.52, 0.62, 0.06],
        [-0.8, 0.46, 0.715, 0.125],
        [-0.6, 0.43, 0.76, 0.15],
        [-0.35, 0.4, 0.75, 0.145],
        [-0.18, 0.3, 0.72, 0.13],
        [-0.06, 0.24, 0.62, 0.12],
      ],
      { n: 2.8, round: [0.12, 0.1], belly: 0.55 },
    ),
  );
  for (const s of [1, -1])
    // rounded side cover
    put(
      'body',
      'body',
      loft(
        [
          [-0.9, 0.52, 0.6, 0.03],
          [-0.76, 0.42, 0.68, 0.075],
          [-0.54, 0.4, 0.705, 0.1],
          [-0.36, 0.43, 0.67, 0.08],
          [-0.24, 0.5, 0.6, 0.03],
        ],
        { z: s * 0.125, round: [0.2, 0.2], n: 2.3, belly: 0.42 },
      ),
    );
  put(
    'body',
    'chrome',
    pipe(
      [
        [-0.55, 0.745, 0.13],
        [-0.76, 0.785, 0.12],
        [-0.86, 0.79, 0.05],
        [-0.86, 0.79, -0.05],
        [-0.76, 0.785, -0.12],
        [-0.55, 0.745, -0.13],
      ],
      0.008,
    ),
  ); // grab rail
  // headset
  put(
    'body',
    'body',
    loft(
      [
        [0.27, 0.955, 1.02, 0.07],
        [0.35, 0.92, 1.065, 0.115],
        [0.43, 0.92, 1.085, 0.115],
        [0.5, 0.945, 1.075, 0.085],
      ],
      { round: [0.3, 0.08], n: 2.4 },
    ),
    'bars',
  );
  for (const s of [1, -1])
    put('body', 'body', rod([0.335, 0.99, s * 0.08], [0.29, 1.0, s * 0.215], 0.042, 0.024, 20), 'bars');
  put('body', 'body', ball(0.365, 0.925, 0, 0.055, 0.04, 0.055), 'bars');
  roundLight(put, 0.505, 1.01, 0.066, 'bars');
  dial(put, 0.3, 1.05, 0, 0.052, 'bars');
}

export default {
  id: 'matic',
  name: 'Skuter 150',
  blurb: 'Retro automatic scooter',
  era: 'Scooter',
  def: { rim: 'five', paint: '#8fc7b5', seatCol: '#8a5a34', c2: '#f4f4f0', rimCol: '#c9ccd0' },
  icon: 'M10 20L15 11L45 10L48 18L52 30L63 30L63 13L61 7L66 4L72 7L70 15L83 24L87 32L78 27L69 34L45 35L20 32Z',
  body,
  lamp: [0.53, 1.01, 0],
  tailX: -0.92,
  track: 0.34,
  mass: 118,
  scooterFork: true,
  arm: 'unit',
  axf: 0.66,
  axr: -0.6,
  front: [12, 0.115, 0.082],
  rear: [12, 0.125, 0.085],
  head: [0.35, 0.92],
  grip: [0.28, 1.0, 0.3],
  seat: [-0.27, 0.82],
  pegs: [0.18, 0.325, 0.12],
  rider: 2,
  pivot: [-0.24, 0.31],
  shockTop: [-0.6, 0.5],
  engine: [-0.2, 0.32],
  fender: { a0: 0.4, a1: 2.75, w: 0.08, deep: 0.13 },
  saddle: [
    [
      [-0.8, 0.76, 0.825, 0.11],
      [-0.6, 0.75, 0.86, 0.15],
      [-0.42, 0.74, 0.835, 0.16],
      [-0.22, 0.7, 0.835, 0.15],
      [-0.04, 0.63, 0.75, 0.1],
    ],
  ],
  tail: [-0.905, 0.62],
  plate: [-0.93, 0.48],
  rack: [-0.8, 0.84],
  screen: [0.42, 1.08, 0.13],
  signalFront: [0.43, 0.63, 0.2],
  signalOn: 'body',
  signalRear: [-0.86, 0.56, 0.12],
  stickers: {
    ribbons: [
      [
        'main',
        0.07,
        [
          [-0.2, 0.5],
          [-0.45, 0.5],
          [-0.65, 0.55],
          [-0.9, 0.62],
        ],
      ],
      [
        'cool',
        0.03,
        [
          [-0.15, 0.58],
          [-0.45, 0.565],
          [-0.65, 0.61],
          [-0.88, 0.67],
        ],
      ],
      [
        'main',
        0.05,
        [
          [0.55, 0.45],
          [0.5, 0.56],
          [0.46, 0.68],
          [0.38, 0.85],
        ],
      ],
      [
        'cool',
        0.025,
        [
          [0.5, 0.42],
          [0.46, 0.54],
          [0.42, 0.66],
          [0.35, 0.8],
        ],
      ],
      [
        'warm',
        0.012,
        [
          [0.15, 0.27],
          [-0.1, 0.27],
          [-0.15, 0.36],
          [-0.12, 0.6],
        ],
      ],
    ],
    word: ['Bebas', -0.55, 0.635, 0.06, 0.05],
  },
  exhaust: {
    mat: 'dark',
    path: [
      [-0.2, 0.24, 0.06],
      [-0.24, 0.17, 0.12],
      [-0.34, 0.16, 0.18],
    ],
    stock: {
      can: [
        [
          [-0.45, 0.19, 0.2],
          [-0.82, 0.25, 0.21],
        ],
      ],
      r: 0.05,
    },
    sport: {
      can: [
        [
          [-0.45, 0.2, 0.205],
          [-0.82, 0.33, 0.235],
        ],
      ],
      r: 0.043,
    },
    full: {
      can: [
        [
          [-0.45, 0.17, 0.2],
          [-0.86, 0.29, 0.225],
        ],
        [
          [-0.45, 0.26, 0.225],
          [-0.86, 0.39, 0.25],
        ],
      ],
      r: 0.034,
    },
  },
  cvt: 105,
  lean: 40,
  agility: 4.6,
  voice: 40,
  mid: 0.56,
  eng: {
    stock: [12.8, 5500, 8600],
    bore: [16.4, 5500, 8800],
    swap: [21.5, 6200, 9400],
    names: { stock: '150 stock', bore: '180 bore-up', swap: '220 race' },
  },
};
