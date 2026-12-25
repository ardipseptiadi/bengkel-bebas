// Underbone in the style of a 1990s family bebek: slim body sweeping up to the tail, open leg shields, flat engine.
import * as T from '../../../../vendor/three.module.min.js';
import { ball, beam, curve, grid, loft, pipe, rod } from '../../../lib/geometry.js';
import { dial } from '../body/controls.js';
import { underboneEngine } from '../body/engine.js';
import { fender } from '../body/wheels.js';

// Curves through [t, x, y, z] points, as one function of t.
const path = (points) => {
  const f = [1, 2, 3].map((k) => curve(points.map((p) => [p[0], p[k]])));
  return (t) => new T.Vector3(...f.map((g) => g(t)));
};
// Leg shield: from its front edge to its rear edge, top (0) to bottom (1). It opens outwards to the rear.
const SHIELD_FRONT = path([
  [0, 0.375, 0.87, 0.06],
  [0.2, 0.43, 0.74, 0.1],
  [0.4, 0.445, 0.6, 0.115],
  [0.6, 0.415, 0.46, 0.125],
  [0.8, 0.33, 0.31, 0.125],
  [1, 0.2, 0.17, 0.11],
]);
const SHIELD_REAR = path([
  [0, 0.27, 0.875, 0.07],
  [0.2, 0.215, 0.74, 0.15],
  [0.4, 0.16, 0.59, 0.195],
  [0.6, 0.115, 0.45, 0.21],
  [0.8, 0.09, 0.32, 0.195],
  [1, 0.165, 0.165, 0.14],
]);
const wing = (a, b, s, out = 0) => {
  const p = SHIELD_FRONT(b).lerp(SHIELD_REAR(b), a);
  p.z = s * (p.z + 0.022 * Math.sin(a * Math.PI) + out);
  return p;
};
// Front cover between the shields, over the steering column. [height, front x, half width]
const COVER_X = curve([
    [0.56, 0.44],
    [0.64, 0.495],
    [0.72, 0.505],
    [0.8, 0.465],
    [0.89, 0.395],
  ]),
  COVER_W = curve([
    [0.56, 0.085],
    [0.64, 0.115],
    [0.72, 0.112],
    [0.8, 0.092],
    [0.89, 0.062],
  ]);

function body(t) {
  const { put, c } = t;
  underboneEngine(t);
  frame(put);
  headset(put);
  if (c.fender == 'stock') frontFender(t);
  rearFender(t);
  for (const s of [1, -1])
    // grab rail
    put(
      'body',
      'fork',
      pipe(
        [
          [-0.44, 0.625, s * 0.132],
          [-0.62, 0.71, s * 0.138],
          [-0.8, 0.785, s * 0.125],
          [-0.92, 0.84, s * 0.085],
          [-0.945, 0.85, 0],
        ],
        0.0115,
      ),
    );
  if (c.cover == 'naked') {
    put(
      'body',
      'gloss',
      loft(
        [
          [-0.32, 0.52, 0.62, 0.05],
          [-0.18, 0.47, 0.64, 0.075],
          [-0.04, 0.47, 0.57, 0.05],
        ],
        { round: [0.3, 0.3] },
      ),
    ); // air box
    return;
  }
  // slim side body, low at the footrests and rising to the tail
  put(
    'body',
    'body',
    loft(
      [
        [-0.94, 0.69, 0.745, 0.045],
        [-0.8, 0.635, 0.74, 0.088],
        [-0.58, 0.535, 0.69, 0.122],
        [-0.36, 0.42, 0.61, 0.142],
        [-0.17, 0.35, 0.55, 0.148],
        [0, 0.325, 0.51, 0.148],
        [0.13, 0.335, 0.49, 0.14],
      ],
      { n: 3.6, round: [0.06, 0.03], nu: 44 },
    ),
  );
  // black covers: under the seat, and over the frame between the rider's legs
  put(
    'body',
    'trim',
    loft(
      [
        [-0.78, 0.69, 0.765, 0.075],
        [-0.5, 0.6, 0.75, 0.122],
        [-0.22, 0.48, 0.71, 0.125],
        [-0.06, 0.45, 0.62, 0.1],
        [0, 0.46, 0.54, 0.08],
      ],
      { n: 3.2, round: [0.05, 0.12] },
    ),
  );
  put(
    'body',
    'trim',
    loft(
      [
        [-0.06, 0.42, 0.515, 0.075],
        [0.08, 0.46, 0.585, 0.078],
        [0.2, 0.56, 0.735, 0.072],
        [0.3, 0.7, 0.875, 0.062],
        [0.36, 0.78, 0.9, 0.05],
      ],
      { n: 3.2, round: [0.08, 0.1] },
    ),
  );
  // front cover
  put(
    'body',
    'body',
    grid(24, 28, (a, b) => {
      const y = 0.56 + 0.33 * a,
        k = b * 2 - 1;
      return new T.Vector3(COVER_X(y) - 0.075 * Math.abs(k) ** 2.6, y, k * COVER_W(y));
    }),
  );
  for (const s of [1, -1]) {
    put(
      'body',
      'body',
      grid(16, 36, (a, b) => wing(a, b, s)),
    );
    put(
      'body',
      'trim',
      grid(16, 36, (a, b) => wing(a, b, s, -0.007)),
    );
    const edge = [];
    for (let i = 0; i <= 18; i++) edge.push(wing(1, i / 18, s, -0.003).toArray());
    put('body', 'body', pipe(edge, 0.0055, 8));
    put(
      'body',
      'chrome',
      pipe(
        [
          [0.19, 0.78, s * 0.045],
          [0.08, 0.64, s * 0.06],
          [-0.02, 0.555, s * 0.06],
        ],
        0.0045,
        8,
      ),
    ); // basket rail
  }
  for (let i = 0; i < 5; i++) {
    const k = i / 4;
    put(
      'body',
      'chrome',
      rod(
        [0.17 - 0.18 * k, 0.755 - 0.19 * k, -0.055],
        [0.17 - 0.18 * k, 0.755 - 0.19 * k, 0.055],
        0.0035,
        0.0035,
        8,
      ),
    );
  }
}

// Seen when the panels are off.
function frame(put) {
  put('body', 'gloss', beam([0.33, 0.8], [0.03, 0.5], 0.055, 0.055));
  put('body', 'gloss', beam([0.05, 0.51], [-0.3, 0.56], 0.045, 0.05));
  for (const s of [1, -1]) {
    put(
      'body',
      'gloss',
      pipe(
        [
          [-0.02, 0.47, s * 0.06],
          [-0.3, 0.59, s * 0.095],
          [-0.78, 0.7, s * 0.075],
        ],
        0.014,
      ),
    );
    put('body', 'gloss', rod([-0.08, 0.4, s * 0.07], [-0.4, 0.61, s * 0.09], 0.011));
  }
  put('body', 'trim', rod([0.35, 0.82, 0], [0.33, 0.95, 0], 0.056, 0.05));
}

// Handlebar cover: headlight below, dark visor over the dials.
function headset(put) {
  put(
    'body',
    'body',
    loft(
      [
        [0.21, 0.955, 1.01, 0.07],
        [0.28, 0.915, 1.04, 0.115],
        [0.36, 0.89, 1.035, 0.136],
        [0.43, 0.888, 1.0, 0.13],
        [0.455, 0.892, 0.99, 0.122],
      ],
      { n: 4, round: [0.2, 0.03], belly: 0.5 },
    ),
    'bars',
  );
  put(
    'body',
    'gloss',
    loft(
      [
        [0.225, 1.03, 1.09, 0.075],
        [0.3, 1.015, 1.088, 0.105],
        [0.39, 0.995, 1.045, 0.115],
        [0.485, 0.975, 0.997, 0.1],
      ],
      { n: 4, round: [0.1, 0.05], belly: 0.3 },
    ),
    'bars',
  );
  for (const s of [1, -1])
    put('body', 'trim', rod([0.29, 0.985, s * 0.09], [0.255, 0.993, s * 0.2], 0.034, 0.021, 18), 'bars');
  put(
    'lights',
    'fork',
    loft(
      [
        [0.42, 0.89, 0.98, 0.13],
        [0.462, 0.896, 0.98, 0.121],
      ],
      { n: 5, round: [0.05, 0.05] },
    ),
    'bars',
  );
  put(
    'lights',
    'lens',
    loft(
      [
        [0.44, 0.896, 0.976, 0.122],
        [0.475, 0.904, 0.974, 0.11],
        [0.487, 0.915, 0.97, 0.095],
      ],
      { n: 4.5, round: [0.1, 0.2] },
    ),
    'bars',
  );
  put('lights', 'beam', ball(0.474, 0.938, 0, 0.022, 0.026, 0.045), 'bars');
  dial(put, 0.232, 1.05, 0, 0.05, 'bars');
}

// Long pointed front fender: centre line, half width and how far the sides hang down.
const FENDER = path([
  [0, 0.395, -0.17, 0.045],
  [0.14, 0.42, -0.07, 0.056],
  [0.32, 0.5, 0.015, 0.064],
  [0.52, 0.63, 0.052, 0.066],
  [0.7, 0.755, 0.038, 0.059],
  [0.87, 0.87, -0.012, 0.038],
  [1, 0.945, -0.055, 0.006],
]);
function frontFender({ put, front }) {
  put(
    'body',
    'body',
    grid(44, 16, (a, b) => {
      const p = FENDER(a),
        n = FENDER(Math.min(1, a + 0.01))
          .sub(FENDER(Math.max(0, a - 0.01)))
          .normalize(),
        k = b * 2 - 1,
        drop = 0.075 * Math.abs(k) ** 2.6 * Math.min(1, p.z / 0.05);
      return new T.Vector3(p.x + n.y * drop, front.R * 2 + p.y - n.x * drop, k * p.z);
    }),
    'fork',
  );
}

function rearFender({ put, d, rear }) {
  put('body', 'trim', fender([d.axr, rear.R + 0.02], rear.R + 0.035, 0.13, 1.5, 2.72, 0.04));
  put(
    'body',
    'trim',
    loft(
      [
        [-0.93, 0.6, 0.72, 0.06],
        [-0.8, 0.58, 0.69, 0.075],
        [-0.5, 0.55, 0.62, 0.075],
      ],
      { n: 4, round: [0.1, 0.1] },
    ),
  );
}

export default {
  id: 'bebek',
  name: 'Bebek 125',
  blurb: 'Everyday underbone',
  era: 'Underbone',
  def: { paint: '#111315', c2: '#1668d8', livery: 5, springCol: '#c9ccd0' },
  forkCover: true,
  icon: 'M8 17L12 13L42 13L47 21L55 25L62 20L66 10L63 6L68 2L75 7L76 13L92 19L79 21L74 27L66 34L60 31L46 30L38 29L28 23Z',
  body,
  lamp: [0.48, 0.938, 0],
  tailX: -0.95,
  track: 0.28,
  mass: 105,
  cover: true,
  chainCase: true,
  axf: 0.63,
  axr: -0.61,
  front: [17, 0.07, 0.058],
  rear: [17, 0.08, 0.066],
  head: [0.36, 0.88],
  grip: [0.255, 0.995, 0.3],
  seat: [-0.28, 0.79],
  pegs: [0.02, 0.24, 0.19],
  rider: 6,
  pivot: [-0.12, 0.31],
  shockTop: [-0.51, 0.585],
  engine: [0, 0.28],
  fender: { a0: 1.2, a1: 2.75, w: 0.045, deep: 0.045, own: true },
  saddle: [
    [
      [-0.83, 0.755, 0.805, 0.1],
      [-0.64, 0.73, 0.822, 0.125],
      [-0.42, 0.69, 0.808, 0.136],
      [-0.22, 0.63, 0.795, 0.13],
      [-0.09, 0.59, 0.745, 0.105],
      [-0.02, 0.6, 0.66, 0.065],
    ],
  ],
  tail: [-0.94, 0.72],
  plate: [-1.0, 0.53],
  rack: [-0.8, 0.88],
  screen: [0.44, 1.05, 0.13],
  signalFront: [0.42, 0.935, 0.095],
  signalRear: [-0.92, 0.68, 0.1],
  // stickers, seen from the right: [color, width, points from front to back]
  stickers: {
    ribbons: [
      [
        'main',
        0.075,
        [
          [0.27, 0.3],
          [0.1, 0.335],
          [-0.08, 0.39],
          [-0.34, 0.515],
        ],
      ],
      [
        'silver',
        0.06,
        [
          [0.1, 0.47],
          [-0.12, 0.485],
          [-0.4, 0.575],
          [-0.93, 0.735],
        ],
      ],
      [
        'cool',
        0.042,
        [
          [0.19, 0.415],
          [0.02, 0.425],
          [-0.22, 0.485],
          [-0.6, 0.63],
        ],
      ],
      [
        'main',
        0.035,
        [
          [-0.1, 0.39],
          [-0.35, 0.465],
          [-0.6, 0.575],
          [-0.93, 0.7],
        ],
      ],
      [
        'warm',
        0.014,
        [
          [0.2, 0.275],
          [0.05, 0.33],
          [-0.15, 0.4],
          [-0.42, 0.5],
        ],
      ],
      [
        'silver',
        0.04,
        [
          [0.54, 0.73],
          [0.47, 0.71],
          [0.4, 0.75],
          [0.34, 0.83],
        ],
      ],
      [
        'main',
        0.035,
        [
          [0.54, 0.69],
          [0.47, 0.665],
          [0.39, 0.69],
          [0.31, 0.78],
        ],
      ],
      [
        'cool',
        0.016,
        [
          [0.52, 0.655],
          [0.45, 0.635],
          [0.37, 0.65],
          [0.3, 0.72],
        ],
      ],
    ],
    word: ['Bebas', -0.66, 0.638, 0.078, 0.4],
  },
  exhaust: {
    path: [
      [0.27, 0.3, 0.02],
      [0.3, 0.2, 0.06],
      [0.17, 0.155, 0.12],
      [-0.05, 0.19, 0.145],
    ],
    stock: {
      can: [
        [
          [-0.2, 0.225, 0.155],
          [-0.9, 0.345, 0.17],
        ],
      ],
      r: 0.045,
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
          [0.27, 0.3, 0.02],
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
  mid: 0.62,
  eng: {
    stock: [9.8, 5000, 9000],
    bore: [13.2, 5000, 9200],
    swap: [17.8, 6400, 10500],
    names: { stock: '125 stock', bore: '150 bore-up', swap: '180 race' },
  },
};
