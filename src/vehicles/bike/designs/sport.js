// Modern Italian-style superbike: closed fairing with side vents, slit headlights and a short, high tail.
import * as T from '../../../../vendor/three.module.min.js';
import { ball, beam, curve, cyl, grid, loft, rbox, rod } from '../../../lib/geometry.js';
import { dial, roundLight } from '../body/controls.js';
import { vTwin } from '../body/engine.js';

// Side fairing, from its front edge (a = 0) to its rear edge (a = 1), top (b = 0) to bottom (b = 1).
const line = (points) => [0, 1, 2].map((k) => curve(points.map((p) => [p[0], p[k + 1]])));
const FRONT = line([
    [0, 0.7, 0.85, 0.14],
    [0.22, 0.6, 0.75, 0.195],
    [0.5, 0.47, 0.55, 0.2],
    [0.8, 0.385, 0.31, 0.15],
    [1, 0.3, 0.18, 0.05],
  ]),
  REAR = line([
    [0, 0.16, 0.87, 0.17],
    [0.22, 0.02, 0.73, 0.205],
    [0.5, 0, 0.51, 0.215],
    [0.8, -0.17, 0.29, 0.17],
    [1, -0.27, 0.18, 0.055],
  ]);
const skin = (a, b, s, out = 0) => {
  const [x, y, z] = [0, 1, 2].map((k) => FRONT[k](b) * (1 - a) + REAR[k](b) * a);
  return new T.Vector3(x, y, s * (z + 0.035 * Math.sin(a * Math.PI) * Math.sin(b * Math.PI) + out));
};
// Piece of that surface; lean slants it.
const panel = (s, [a0, a1], [b0, b1], out, lean = 0) =>
  grid(16, 24, (a, b) => skin(a0 + (a1 - a0) * a + lean * (b - 0.5), b0 + (b1 - b0) * b, s, out));

function body(t) {
  const { put, c } = t;
  vTwin(t);
  frame(put);
  // tank
  put(
    'body',
    'body',
    loft(
      [
        [-0.17, 0.775, 0.85, 0.085],
        [-0.05, 0.775, 0.94, 0.125],
        [0.08, 0.77, 1.025, 0.165],
        [0.2, 0.775, 1.055, 0.185],
        [0.31, 0.79, 1.02, 0.165],
        [0.4, 0.82, 0.95, 0.11],
      ],
      { n: 2.9, round: [0.08, 0.14], belly: 0.5 },
    ),
  );
  put('body', 'chrome', cyl(0.16, 1.05, 0, 0.034, 0.038, 0.012, 'y', false, 32));
  // tail: short, rising, open underneath
  put(
    'body',
    'body',
    loft(
      [
        [-0.8, 1.015, 1.055, 0.04],
        [-0.7, 0.95, 1.055, 0.085],
        [-0.56, 0.88, 0.99, 0.115],
        [-0.42, 0.82, 0.885, 0.12],
        [-0.2, 0.745, 0.8, 0.1],
      ],
      { n: 3.2, round: [0.04, 0.1], belly: 0.62 },
    ),
  );
  put(
    'body',
    'trim',
    loft(
      [
        [-0.76, 0.975, 1.02, 0.055],
        [-0.55, 0.835, 0.9, 0.08],
        [-0.2, 0.68, 0.76, 0.085],
      ],
      { n: 4, round: [0.04, 0.1] },
    ),
  );
  dial(put, 0.46, 0.99, 0, 0.045, 'bars');
  put('body', 'dark', rbox(0.38, 0.95, 0, 0.09, 0.02, 0.17, 0.008), 'bars');
  if (c.cover == 'naked') {
    roundLight(put, 0.6, 0.88, 0.082);
    put('lights', 'gloss', ball(0.545, 0.88, 0, 0.06, 0.086, 0.09));
    put('body', 'dark', rbox(0.46, 0.84, 0, 0.14, 0.03, 0.08, 0.01));
    put('body', 'dark', rbox(0.45, 0.62, 0, 0.035, 0.24, 0.26, 0.012)); // radiator
    return;
  }
  fairing(put);
}

function frame(put) {
  for (const s of [1, -1]) {
    put('body', 'dark', beam([0.37, 0.87], [0.08, 0.755], 0.085, 0.028, s * 0.085));
    put('body', 'dark', beam([0.08, 0.755], [-0.13, 0.6], 0.09, 0.03, s * 0.105));
    put('body', 'dark', beam([-0.13, 0.62], [-0.17, 0.36], 0.08, 0.03, s * 0.11));
    put('body', 'dark', rod([-0.1, 0.72, s * 0.08], [-0.62, 0.9, s * 0.05], 0.013));
    put('body', 'dark', rod([-0.14, 0.56, s * 0.1], [-0.5, 0.84, s * 0.055], 0.011));
    put(
      'body',
      'trim',
      loft(
        [
          [-0.2, 0.68, 0.78, 0.012],
          [0, 0.6, 0.8, 0.018],
          [0.2, 0.72, 0.83, 0.014],
        ],
        { z: s * 0.12, round: [0.2, 0.2] },
      ),
    );
  }
}

function fairing(put) {
  // nose
  put(
    'body',
    'body',
    loft(
      [
        [0.38, 0.82, 1.0, 0.19],
        [0.52, 0.785, 0.995, 0.195],
        [0.66, 0.775, 0.95, 0.17],
        [0.78, 0.785, 0.893, 0.12],
        [0.88, 0.8, 0.84, 0.045],
      ],
      { n: 3.4, round: [0.02, 0.05], belly: 0.35 },
    ),
  );
  put(
    'body',
    'gloss',
    loft(
      [
        [0.6, 0.765, 0.79, 0.1],
        [0.78, 0.772, 0.8, 0.085],
        [0.865, 0.79, 0.81, 0.035],
      ],
      { n: 3 },
    ),
  ); // chin
  for (const s of [1, -1]) {
    // slit headlight with a daytime light line above it
    const lamp = (mat, l, h, x, y, z) => {
      const g = ball(0, 0, 0, l, h, 0.012);
      g.rotateZ(-0.3);
      g.rotateY(s * 0.62);
      g.translate(x, y, s * z);
      put('lights', mat, g);
    };
    lamp('gloss', 0.095, 0.022, 0.775, 0.85, 0.112);
    lamp('beam', 0.055, 0.009, 0.782, 0.843, 0.12);
    lamp('drl', 0.088, 0.004, 0.778, 0.864, 0.116);
    put('body', 'body', panel(s, [0, 1], [0, 1], 0));
    put('body', 'trim', panel(s, [0.005, 0.995], [0, 1], -0.007)); // inside face
    put('body', 'gloss', panel(s, [0.34, 0.5], [0.34, 0.6], 0.004, -0.32)); // vents
    put('body', 'gloss', panel(s, [0.6, 0.74], [0.38, 0.6], 0.004, -0.32));
    put('body', 'gloss', panel(s, [0.5, 0.86], [0.13, 0.19], 0.004, 0.05));
  }
  put(
    'body',
    'body',
    loft(
      [
        [-0.2, 0.165, 0.2, 0.05],
        [0.04, 0.16, 0.22, 0.09],
        [0.28, 0.17, 0.24, 0.06],
      ],
      { round: [0.1, 0.2] },
    ),
  ); // keel
  put('body', 'dark', rbox(0.45, 0.63, 0, 0.03, 0.25, 0.33, 0.012)); // radiator
}

export default {
  id: 'sport',
  name: 'Corsa 955',
  blurb: 'V-twin superbike',
  era: 'Superbike',
  def: {
    rim: 'star',
    paint: '#c40d14',
    c2: '#f4f4f0',
    rimCol: '#1a1b1d',
    compound: 'sport',
    forkCol: 'gold',
    springCol: '#f0b323',
    susp: 'sport',
    brake: 'big',
    cal: '#c1121f',
    screen: 'small',
    headCol: '#ffffff',
  },
  icon: 'M12 6L22 7L33 13L43 14L48 8L56 7L62 9L69 3L74 8L84 14L74 17L68 24L62 34L38 35L45 27L42 19L28 16Z',
  body,
  lamp: [0.8, 0.85, 0],
  tailX: -0.95,
  track: 0.3,
  mass: 192,
  cover: true,
  usdFork: true,
  arm: 'single',
  axf: 0.73,
  axr: -0.7,
  front: [17, 0.12, 0.084],
  rear: [17, 0.19, 0.104],
  head: [0.41, 0.93],
  grip: [0.37, 0.93, 0.28],
  seat: [-0.33, 0.85],
  pegs: [-0.26, 0.41, 0.17],
  rider: 38,
  pivot: [-0.17, 0.42],
  shockTop: [-0.2, 0.68],
  engine: [0.04, 0.42],
  fender: { a0: 0.7, a1: 2.75, w: 0.02, deep: 0.06 },
  saddle: [
    [
      [-0.46, 0.845, 0.925, 0.11],
      [-0.35, 0.8, 0.86, 0.13],
      [-0.22, 0.785, 0.845, 0.11],
      [-0.12, 0.79, 0.84, 0.07],
    ],
    [
      [-0.71, 1.03, 1.065, 0.055],
      [-0.6, 0.975, 1.03, 0.085],
      [-0.51, 0.93, 0.985, 0.09],
    ],
  ],
  tail: [-0.795, 1.02],
  plate: [-0.93, 0.8],
  rack: [-0.68, 1.1],
  screen: [0.67, 0.94, 0.15, 0.95],
  screenOn: 'body',
  signalFront: [0.6, 0.8, 0.19],
  signalOn: 'body',
  signalRear: [-0.86, 0.9, 0.07],
  stickers: {
    ribbons: [
      [
        'main',
        0.1,
        [
          [0.62, 0.72],
          [0.4, 0.6],
          [0.15, 0.36],
          [-0.25, 0.2],
        ],
      ],
      [
        'cool',
        0.04,
        [
          [0.56, 0.6],
          [0.38, 0.47],
          [0.15, 0.28],
          [-0.1, 0.19],
        ],
      ],
      [
        'warm',
        0.02,
        [
          [0.6, 0.79],
          [0.42, 0.7],
          [0.2, 0.5],
          [0, 0.34],
        ],
      ],
      [
        'main',
        0.05,
        [
          [-0.25, 0.79],
          [-0.45, 0.86],
          [-0.6, 0.94],
          [-0.8, 1.04],
        ],
      ],
      [
        'main',
        0.05,
        [
          [0.36, 0.9],
          [0.2, 0.93],
          [0.02, 0.89],
          [-0.14, 0.81],
        ],
      ],
    ],
    word: ['Corsa', 0.31, 0.7, 0.07, 0],
  },
  exhaust: {
    mat: 'engine',
    path: [
      [0.36, 0.5, 0.03],
      [0.3, 0.26, 0.05],
      [0.1, 0.19, 0.07],
      [-0.1, 0.2, 0.1],
    ],
    stock: {
      can: [
        [
          [-0.2, 0.215, 0.125],
          [-0.5, 0.265, 0.175],
        ],
      ],
      r: 0.062,
    }, // short belly box
    sport: {
      can: [
        [
          [-0.26, 0.25, 0.17],
          [-0.58, 0.42, 0.215],
        ],
      ],
      r: 0.052,
    },
    full: {
      can: [
        [
          [-0.44, 0.73, 0.115],
          [-0.74, 0.88, 0.125],
        ],
        [
          [-0.44, 0.73, -0.115],
          [-0.74, 0.88, -0.125],
        ],
      ],
      r: 0.046,
      paths: [
        [
          [-0.1, 0.72, 0.03],
          [-0.18, 0.62, 0.12],
          [-0.3, 0.64, 0.12],
          [-0.44, 0.73, 0.115],
        ],
        [
          [0.36, 0.5, 0.03],
          [0.3, 0.27, -0.05],
          [0, 0.21, -0.1],
          [-0.2, 0.4, -0.13],
          [-0.32, 0.64, -0.12],
          [-0.44, 0.73, -0.115],
        ],
      ],
    },
  },
  gears: [84, 120, 158, 196, 236, 275],
  lean: 54,
  agility: 4.8,
  voice: 52,
  mid: 0.72,
  eng: {
    stock: [102, 8500, 11500],
    bore: [119, 8500, 11500],
    swap: [128, 9600, 12500],
    names: { stock: '955 V-twin', bore: '1100 V-twin', swap: '1200 race' },
  },
};
