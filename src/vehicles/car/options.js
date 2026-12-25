// Everything the player can change, as shown in the workshop.
//
// To add an option: add its default to DEFAULTS, add a group to a tab, then use c.<key>
// where it matters (a body part, skin.js or performance.js). Saved builds pick up new defaults.
//
// A tab has groups, plus a camera view: [angle, height angle, distance, target x, target y].
// A group has a key and a name, and one of:
//   options  [value, label] chips; hints = text per value; optionNames(c) = labels that depend on the car
//   colors   swatches; custom adds a free colour picker
//   range    slider [min, max, step], with unit, prefix and help
//   text     a text box
// and optionally:
//   showIf(c)  hide the group unless true
//   live       changing it only needs new colours, stance or figures. Leave it out if the 3D model must be rebuilt.
import { CARS, DEFAULT_CAR } from './designs/index.js';
import { rimIcon } from './rimIcon.js';

const isEV = (c) => CARS[c.car].ev;

export const DEFAULTS = {
  car: DEFAULT_CAR,
  rim: 'steel',
  rimSize: 15,
  width: 185,
  profile: 'tall',
  offset: -10,
  camber: 0.5,
  ride: 0,
  compound: 'eco',
  rimCol: '#c9ccd0',
  lipCol: 'silver',
  front: 'stock',
  rear: 'stock',
  side: 'stock',
  flare: 'none',
  flareMat: 'black',
  hood: 'stock',
  wing: 'none',
  top: 'none',
  grille: 'chrome',
  head: 'stock',
  headCol: '#ffe3b0',
  tail: 'stock',
  fog: 0,
  glow: 'off',
  paint: '#d5d8da',
  finish: 'metal',
  livery: 0,
  c2: '#17191b',
  roof: 'body',
  tint: 'light',
  plate: 'B 3 BAS',
  cal: '#c1121f',
  engine: 'stock',
  turbo: 'none',
  ecu: 'stock',
  exhaust: 'stock',
  susp: 'stock',
  brake: 'stock',
};

// A car as it left the factory.
export const factory = (id) => ({ ...DEFAULTS, ...CARS[id].def, car: id });

// Fills gaps in a build from storage, and replaces a car that no longer exists.
export function repair(c) {
  c = { ...DEFAULTS, ...c };
  if (!CARS[c.car]) c.car = DEFAULT_CAR;
  return c;
}

const PAINTS = [
  '#f4f4f0',
  '#d5d8da',
  '#6e7479',
  '#111315',
  '#b3121d',
  '#e8591a',
  '#f0b323',
  '#1f6f4a',
  '#0f7f83',
  '#1b4fa0',
  '#101f4a',
  '#6b2c74',
  '#6d4a2f',
  '#d9c7a3',
];
export const TABS = [
  { id: 'cars', name: 'Cars', view: [0.75, 0.2, 1, 0, 0.75] },
  { id: 'pre', name: 'Styles', view: [0.75, 0.25, 1, 0, 0.75] },
  {
    id: 'wheels',
    name: 'Wheels',
    view: [1.0, 0.12, 0.72, 1.05, 0.42],
    groups: [
      {
        key: 'rim',
        name: 'Rim design',
        icon: rimIcon,
        options: [
          ['steel', 'Steel'],
          ['five', 'Five'],
          ['six', 'Six'],
          ['star', 'Star'],
          ['mesh', 'Mesh'],
          ['fan', 'Fan'],
          ['dish', 'Deep dish'],
        ],
      },
      {
        key: 'rimCol',
        live: true,
        name: 'Rim color',
        colors: ['#c9ccd0', '#f2f2ee', '#1a1b1d', '#8a6a3a', '#d2a441', '#c1121f', '#23514f', '#4b5058'],
      },
      {
        key: 'lipCol',
        live: true,
        name: 'Rim lip',
        options: [
          ['silver', 'Polished'],
          ['same', 'Same as rim'],
        ],
      },
      { key: 'rimSize', name: 'Rim size', range: [14, 20, 1], unit: ' inch' },
      {
        key: 'width',
        name: 'Tire width',
        range: [165, 275, 10],
        unit: ' mm',
        help: 'Wider tires grip more but weigh more.',
      },
      {
        key: 'profile',
        name: 'Tire sidewall',
        options: [
          ['tall', 'Tall'],
          ['sport', 'Sport'],
          ['low', 'Low'],
          ['slim', 'Stretched'],
        ],
        hints: {
          tall: 'Soft over bumps.',
          sport: 'Good all-round choice.',
          low: 'Sharper look, rides lower.',
          slim: 'Narrow tread on a wide rim. Looks sharp, grips less.',
        },
      },
      {
        key: 'compound',
        live: true,
        name: 'Tire type',
        options: [
          ['eco', 'Eco'],
          ['sport', 'Sport'],
          ['semi', 'Semi-slick'],
        ],
        hints: {
          eco: 'Low grip, easy to slide.',
          sport: 'Balanced.',
          semi: 'Sticks to the road, harder to drift.',
        },
      },
    ],
  },
  {
    id: 'stance',
    name: 'Stance',
    view: [1.25, 0.08, 1.12, 0, 0.6],
    groups: [
      {
        key: 'ride',
        live: true,
        name: 'Ride height',
        range: [-125, 60, 5],
        unit: ' mm',
        help: 'Very low looks great but scrapes on speed bumps.',
      },
      {
        key: 'camber',
        live: true,
        name: 'Camber',
        range: [0, 12, 0.5],
        unit: '°',
        prefix: '-',
        help: 'A little camber helps cornering. A lot of it loses grip.',
      },
      {
        key: 'offset',
        live: true,
        name: 'Wheel position',
        range: [-40, 60, 5],
        unit: ' mm',
        help: 'Pushes the wheels in or out of the fenders.',
      },
      {
        key: 'susp',
        live: true,
        name: 'Suspension',
        options: [
          ['stock', 'Comfort'],
          ['sport', 'Sport'],
          ['coil', 'Coilover'],
        ],
        hints: {
          stock: 'Soft, leans in corners.',
          sport: 'Firmer and flatter.',
          coil: 'Stiff, quick to respond, bouncy on bumps.',
        },
      },
    ],
  },
  {
    id: 'body',
    name: 'Body',
    view: [0.62, 0.28, 1, 0, 0.75],
    groups: [
      {
        key: 'front',
        name: 'Front bumper',
        options: [
          ['stock', 'Stock'],
          ['lip', 'Lip'],
          ['touring', 'Chrome lip'],
          ['race', 'Racing'],
        ],
      },
      {
        key: 'side',
        name: 'Side skirts',
        options: [
          ['stock', 'Stock'],
          ['skirt', 'Painted'],
          ['carbon', 'Carbon blade'],
        ],
      },
      {
        key: 'rear',
        name: 'Rear bumper',
        options: [
          ['stock', 'Stock'],
          ['diff', 'Diffuser'],
          ['race', 'Carbon racing'],
        ],
      },
      {
        key: 'flare',
        name: 'Fenders',
        options: [
          ['none', 'Stock'],
          ['slim', 'Slim flares'],
          ['wide', 'Widebody'],
        ],
      },
      {
        key: 'flareMat',
        name: 'Widebody finish',
        options: [
          ['black', 'Black'],
          ['body', 'Painted'],
        ],
        showIf: (c) => c.flare == 'wide',
      },
      {
        key: 'hood',
        name: 'Hood',
        options: [
          ['stock', 'Stock'],
          ['carbon', 'Carbon'],
          ['scoop', 'Scoop'],
        ],
      },
      {
        key: 'wing',
        name: 'Spoiler',
        options: [
          ['none', 'None'],
          ['roof', 'Roof spoiler'],
          ['gt', 'GT wing'],
        ],
      },
      {
        key: 'top',
        name: 'On the roof',
        options: [
          ['none', 'Nothing'],
          ['rack', 'Roof rack'],
          ['box', 'Cargo box'],
        ],
      },
      {
        key: 'grille',
        name: 'Grille',
        options: [
          ['chrome', 'Chrome'],
          ['black', 'Black'],
          ['body', 'Smooth'],
        ],
      },
      { key: 'plate', live: true, name: 'License plate', text: true },
    ],
  },
  {
    id: 'lights',
    name: 'Lights',
    view: [0.28, 0.16, 0.8, 0.8, 0.65],
    groups: [
      {
        key: 'head',
        name: 'Headlights',
        options: [
          ['stock', 'Single'],
          ['twin', 'Twin projector'],
          ['thin', 'Slim LED'],
        ],
      },
      {
        key: 'headCol',
        live: true,
        name: 'Light color',
        colors: ['#ffe3b0', '#ffffff', '#cfe4ff', '#ffd230', '#7fb2ff'],
      },
      {
        key: 'fog',
        name: 'Fog lights',
        options: [
          [0, 'Off'],
          [1, 'On'],
        ],
      },
      {
        key: 'tail',
        name: 'Tail lights',
        options: [
          ['stock', 'Stock'],
          ['smoke', 'Smoked'],
          ['bar', 'LED bar'],
        ],
      },
      {
        key: 'glow',
        live: true,
        name: 'Underglow',
        colors: ['off', '#19b7ff', '#ff2f6d', '#37e07a', '#ffb020', '#9a5bff', '#ffffff'],
      },
    ],
  },
  {
    id: 'paint',
    name: 'Paint',
    view: [0.9, 0.3, 1, 0, 0.75],
    groups: [
      { key: 'paint', live: true, name: 'Body color', colors: PAINTS, custom: true },
      {
        key: 'finish',
        live: true,
        name: 'Finish',
        options: [
          ['gloss', 'Gloss'],
          ['metal', 'Metallic'],
          ['pearl', 'Pearl'],
          ['matte', 'Matte'],
          ['chrome', 'Chrome'],
        ],
      },
      {
        key: 'roof',
        live: true,
        name: 'Roof',
        options: [
          ['body', 'Body color'],
          ['#0b0c0d', 'Black'],
          ['#f1efe8', 'White'],
          ['c2', 'Second color'],
        ],
      },
      {
        key: 'livery',
        live: true,
        name: 'Graphics',
        options: [
          [0, 'None'],
          [1, 'Two-tone'],
          [2, 'Racing stripes'],
          [3, 'Slash'],
          [4, 'Side line'],
        ],
      },
      { key: 'c2', live: true, name: 'Second color', colors: PAINTS, custom: true },
      {
        key: 'tint',
        live: true,
        name: 'Window tint',
        options: [
          ['light', 'Light'],
          ['dark', 'Dark'],
          ['limo', 'Black'],
          ['blue', 'Blue mirror'],
        ],
      },
    ],
  },
  {
    id: 'power',
    name: 'Engine',
    view: [2.45, 0.2, 0.95, -0.3, 0.6],
    groups: [
      {
        key: 'engine',
        live: true,
        name: 'Engine',
        options: [
          ['stock', 'Stock'],
          ['bore', 'Bore-up'],
          ['swap', 'Engine swap'],
        ],
        optionNames: (c) => CARS[c.car].eng.names,
        hints: {
          stock: 'Factory engine for this car.',
          bore: 'More torque everywhere.',
          swap: 'Strongest without a turbo, adds 45 kg in front.',
        },
      },
      {
        key: 'turbo',
        live: true,
        name: 'Turbo',
        showIf: (c) => !isEV(c),
        options: [
          ['none', 'None'],
          ['small', 'Small'],
          ['big', 'Big'],
        ],
        hints: {
          none: 'Instant response.',
          small: 'Early boost, fades a little at high revs.',
          big: 'Lag below 4,000 rpm, then a big hit.',
        },
      },
      {
        key: 'ecu',
        live: true,
        name: 'ECU tune',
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
        showIf: (c) => !isEV(c),
        options: [
          ['stock', 'Stock'],
          ['sport', 'Sport'],
          ['full', 'Quad system'],
        ],
        hints: {
          stock: 'Quiet.',
          sport: 'Louder with more top end.',
          full: 'Loudest. Trades low-end torque for top end.',
        },
      },
      {
        key: 'brake',
        name: 'Brakes',
        options: [
          ['stock', 'Stock'],
          ['sport', 'Sport'],
          ['big', 'Big brake kit'],
        ],
        hints: {
          stock: 'Fine for daily use.',
          sport: 'Stops harder.',
          big: 'Strongest. Looks best behind 17 inch rims or larger.',
        },
      },
      {
        key: 'cal',
        live: true,
        name: 'Caliper color',
        colors: ['#c1121f', '#f0b323', '#1b4fa0', '#1f6f4a', '#eeeeea', '#17191b'],
        showIf: (c) => c.brake != 'stock',
      },
    ],
  },
];

export const DYNO_VIEW = [2.3, 0.2, 1.1, -0.2, 0.7];
export const GROUPS = TABS.flatMap((t) => t.groups || []);
export const LIVE_KEYS = new Set(GROUPS.filter((g) => g.live).map((g) => g.key));
