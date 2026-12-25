// Everything the player can change on a motorcycle. Works the same way as ../car/options.js.
import { BIKES, DEFAULT_BIKE } from './designs/index.js';
import { rimIcon } from './rimIcon.js';

const design = (c) => BIKES[c.car];

export const DEFAULTS = {
  car: DEFAULT_BIKE, // which bike; the key is shared with cars
  rim: 'spoke',
  rimSize: 0,
  tire: 'stock',
  compound: 'eco',
  rimCol: '#c9ccd0',
  ride: 0,
  stretch: 0,
  susp: 'stock',
  forkCol: 'silver',
  springCol: '#17191b',
  cover: 'full',
  bar: 'stock',
  seat: 'stock',
  seatCol: '#1a1b1d',
  mirror: 'stock',
  fender: 'stock',
  screen: 'none',
  carry: 'none',
  plate: 'B 3 BAS',
  headCol: '#ffe3b0',
  tail: 'stock',
  signal: 'stock',
  glow: 'off',
  paint: '#d5d8da',
  finish: 'gloss',
  livery: 0,
  c2: '#17191b',
  engine: 'stock',
  intake: 'stock',
  ecu: 'stock',
  exhaust: 'stock',
  sprocket: 'stock',
  brake: 'stock',
  cal: '#c1121f',
};

export const factory = (id) => ({ ...DEFAULTS, ...BIKES[id].def, car: id });

const PAINTS = [
  '#f4f4f0',
  '#d5d8da',
  '#6e7479',
  '#111315',
  '#b3121d',
  '#e8591a',
  '#f0b323',
  '#1f6f4a',
  '#8fc7b5',
  '#0f7f83',
  '#1b4fa0',
  '#101f4a',
  '#6b2c74',
  '#d9c7a3',
];

export const TABS = [
  { id: 'cars', name: 'Vehicles', view: [0.75, 0.14, 0.6, 0, 0.52] },
  { id: 'pre', name: 'Styles', view: [0.75, 0.16, 0.6, 0, 0.52] },
  {
    id: 'wheels',
    name: 'Wheels',
    view: [1.1, 0.08, 0.5, 0.1, 0.4],
    groups: [
      {
        key: 'rim',
        name: 'Rim design',
        icon: rimIcon,
        options: [
          ['spoke', 'Spokes'],
          ['five', 'Five'],
          ['mesh', 'Ten'],
          ['star', 'Split'],
          ['disc', 'Disc'],
        ],
      },
      {
        key: 'rimCol',
        name: 'Rim color',
        live: true,
        colors: ['#c9ccd0', '#f2f2ee', '#1a1b1d', '#d2a441', '#c1121f', '#1b4fa0', '#e8591a', '#4b5058'],
      },
      { key: 'rimSize', name: 'Rim size', range: [-2, 2, 1], unit: ' inch', help: 'Compared with stock.' },
      {
        key: 'tire',
        name: 'Tire width',
        options: [
          ['slim', 'Slim'],
          ['stock', 'Stock'],
          ['fat', 'Fat'],
        ],
        hints: {
          slim: 'The Thailook classic. Light, but grips less.',
          stock: 'Balanced.',
          fat: 'More grip, slower to lean.',
        },
      },
      {
        key: 'compound',
        name: 'Tire type',
        live: true,
        options: [
          ['eco', 'Eco'],
          ['sport', 'Sport'],
          ['semi', 'Semi-slick'],
        ],
        hints: { eco: 'Low grip, easy to slide.', sport: 'Balanced.', semi: 'Leans the furthest.' },
      },
    ],
  },
  {
    id: 'stance',
    name: 'Stance',
    view: [1.35, 0.06, 0.58, -0.05, 0.48],
    groups: [
      {
        key: 'ride',
        name: 'Ride height',
        range: [-80, 60, 5],
        unit: ' mm',
        help: 'Very low looks great but scrapes on speed bumps.',
      },
      {
        key: 'stretch',
        name: 'Longer swingarm',
        range: [0, 200, 10],
        unit: ' mm',
        help: 'Steadier under power, but slower to turn and harder to wheelie.',
      },
      {
        key: 'susp',
        name: 'Suspension',
        options: [
          ['stock', 'Comfort'],
          ['sport', 'Sport'],
          ['coil', 'Racing'],
        ],
        hints: {
          stock: 'Soft, dives under braking.',
          sport: 'Firmer and flatter.',
          coil: 'Stiff, with gas canisters.',
        },
      },
      {
        key: 'forkCol',
        name: 'Fork finish',
        live: true,
        options: [
          ['silver', 'Chrome'],
          ['gold', 'Gold'],
          ['black', 'Black'],
        ],
      },
      {
        key: 'springCol',
        name: 'Spring color',
        live: true,
        colors: ['#17191b', '#c9ccd0', '#c1121f', '#f0b323', '#1b4fa0', '#f2f2ee'],
      },
    ],
  },
  {
    id: 'body',
    name: 'Body',
    view: [0.6, 0.18, 0.6, 0, 0.55],
    groups: [
      {
        key: 'cover',
        name: 'Bodywork',
        showIf: (c) => design(c).cover,
        options: [
          ['full', 'Full'],
          ['naked', 'Stripped'],
        ],
        hints: { full: 'All panels fitted.', naked: 'Panels off, frame and engine on show. Saves weight.' },
      },
      {
        key: 'bar',
        name: 'Handlebar',
        options: [
          ['stock', 'Stock'],
          ['clip', 'Low clip-on'],
          ['high', 'High'],
          ['wide', 'Wide'],
        ],
      },
      {
        key: 'seat',
        name: 'Seat',
        options: [
          ['stock', 'Stock'],
          ['slim', 'Slim'],
          ['tour', 'Touring'],
        ],
      },
      {
        key: 'seatCol',
        name: 'Seat color',
        live: true,
        colors: ['#1a1b1d', '#5b3720', '#8a5a34', '#7d1d1d', '#d9d2c0'],
      },
      {
        key: 'mirror',
        name: 'Mirrors',
        options: [
          ['stock', 'Stock'],
          ['end', 'Bar end'],
          ['none', 'None'],
        ],
      },
      {
        key: 'fender',
        name: 'Front fender',
        options: [
          ['stock', 'Stock'],
          ['short', 'Short'],
          ['none', 'None'],
        ],
      },
      {
        key: 'screen',
        name: 'Windshield',
        options: [
          ['none', 'None'],
          ['small', 'Small'],
          ['tall', 'Tall'],
        ],
      },
      {
        key: 'carry',
        name: 'Luggage',
        options: [
          ['none', 'None'],
          ['rack', 'Rack'],
          ['top', 'Top box'],
          ['side', 'Three boxes'],
        ],
      },
      { key: 'plate', name: 'License plate', live: true, text: true },
    ],
  },
  {
    id: 'lights',
    name: 'Lights',
    view: [0.3, 0.12, 0.45, 0.3, 0.7],
    groups: [
      {
        key: 'headCol',
        name: 'Light color',
        live: true,
        colors: ['#ffe3b0', '#ffffff', '#cfe4ff', '#ffd230', '#7fb2ff'],
      },
      {
        key: 'tail',
        name: 'Tail light',
        options: [
          ['stock', 'Stock'],
          ['smoke', 'Smoked'],
          ['bar', 'LED bar'],
        ],
      },
      {
        key: 'signal',
        name: 'Turn signals',
        options: [
          ['stock', 'Stock'],
          ['mini', 'Mini'],
          ['none', 'None'],
        ],
      },
      {
        key: 'glow',
        name: 'Underglow',
        live: true,
        colors: ['off', '#19b7ff', '#ff2f6d', '#37e07a', '#ffb020', '#9a5bff', '#ffffff'],
      },
    ],
  },
  {
    id: 'paint',
    name: 'Paint',
    view: [0.9, 0.2, 0.6, 0, 0.55],
    groups: [
      { key: 'paint', name: 'Body color', live: true, colors: PAINTS, custom: true },
      {
        key: 'finish',
        name: 'Finish',
        live: true,
        options: [
          ['gloss', 'Gloss'],
          ['metal', 'Metallic'],
          ['pearl', 'Pearl'],
          ['matte', 'Matte'],
          ['chrome', 'Chrome'],
        ],
      },
      {
        key: 'livery',
        name: 'Graphics',
        live: true,
        options: [
          [0, 'None'],
          [1, 'Two-tone'],
          [2, 'Center stripe'],
          [3, 'Slash'],
          [4, 'Side line'],
          [5, 'Racing stickers'],
        ],
      },
      { key: 'c2', name: 'Second color', live: true, colors: PAINTS, custom: true },
    ],
  },
  {
    id: 'power',
    name: 'Engine',
    view: [1.2, 0.1, 0.45, 0, 0.42],
    groups: [
      {
        key: 'engine',
        name: 'Engine',
        live: true,
        options: [
          ['stock', 'Stock'],
          ['bore', 'Bore-up'],
          ['swap', 'Race engine'],
        ],
        optionNames: (c) => design(c).eng.names,
        hints: {
          stock: 'Factory engine for this bike.',
          bore: 'More torque everywhere.',
          swap: 'Built to rev. The strongest, and the heaviest.',
        },
      },
      {
        key: 'intake',
        name: 'Intake',
        live: true,
        options: [
          ['stock', 'Stock'],
          ['sport', 'Open filter'],
          ['race', 'Race throttle'],
        ],
        hints: {
          stock: 'Quiet and easy.',
          sport: 'A little more at high revs.',
          race: 'Most top end. Gives up some low-end torque.',
        },
      },
      {
        key: 'ecu',
        name: 'Ignition',
        live: true,
        options: [
          ['stock', 'Stock'],
          ['map', 'Remap'],
          ['race', 'Race map'],
        ],
        hints: {
          stock: 'Factory limits.',
          map: 'More power, same manners.',
          race: 'Raises the rev limit but gives up low-end torque.',
        },
      },
      {
        key: 'exhaust',
        name: 'Exhaust',
        options: [
          ['stock', 'Stock'],
          ['sport', 'Racing'],
          ['full', 'High twin'],
        ],
        hints: {
          stock: 'Quiet.',
          sport: 'Louder with more top end.',
          full: 'Loudest, tucked up under the tail.',
        },
      },
      {
        key: 'sprocket',
        name: 'Gearing',
        live: true,
        options: [
          ['short', 'Quick'],
          ['stock', 'Stock'],
          ['tall', 'Fast'],
        ],
        hints: {
          short: 'Harder launches and easier wheelies, lower top speed.',
          stock: 'Balanced.',
          tall: 'Higher top speed, gentler launches.',
        },
      },
      {
        key: 'brake',
        name: 'Brakes',
        options: [
          ['stock', 'Stock'],
          ['sport', 'Wave disc'],
          ['big', 'Twin discs'],
        ],
        hints: {
          stock: 'Fine for daily use.',
          sport: 'Stops harder.',
          big: 'Strong enough to lift the rear wheel.',
        },
      },
      {
        key: 'cal',
        name: 'Caliper color',
        live: true,
        colors: ['#c1121f', '#f0b323', '#1b4fa0', '#1f6f4a', '#eeeeea', '#17191b'],
        showIf: (c) => c.brake != 'stock',
      },
    ],
  },
];

export const DYNO_VIEW = [2.2, 0.16, 0.68, -0.1, 0.5];
export const GROUPS = TABS.flatMap((t) => t.groups || []);
export const LIVE_KEYS = new Set(GROUPS.filter((g) => g.live).map((g) => g.key));
