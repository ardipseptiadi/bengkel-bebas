// Checks the vehicle and option data for mistakes that are easy to make when adding things.
// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { CARS } from '../src/vehicles/car/designs/index.js';
import * as carOptions from '../src/vehicles/car/options.js';
import * as carPresets from '../src/vehicles/car/presets.js';
import * as carPerformance from '../src/vehicles/car/performance.js';
import { BIKES } from '../src/vehicles/bike/designs/index.js';
import * as bikeOptions from '../src/vehicles/bike/options.js';
import * as bikePresets from '../src/vehicles/bike/presets.js';
import * as bikePerformance from '../src/vehicles/bike/performance.js';
import { DEFAULT, DESIGNS, kindOf, repair } from '../src/vehicles/index.js';

const words = (s) => s.split(' ');
const KINDS = {
  car: {
    ...carOptions,
    ...carPresets,
    ...carPerformance,
    designs: CARS,
    fields: words('name blurb era mass belt roof low top lamp head tail doors seats'),
  },
  bike: {
    ...bikeOptions,
    ...bikePresets,
    ...bikePerformance,
    designs: BIKES,
    fields: words(
      'name blurb era icon body mass lamp tailX track front rear head grip seat pegs rider pivot saddle tail plate rack screen fender signalFront signalRear exhaust stickers lean agility voice mid',
    ),
  },
};

function checkBuild({ DEFAULTS, GROUPS }, build, where) {
  for (const [key, value] of Object.entries(build)) {
    assert.ok(key in DEFAULTS, `${where}: unknown option "${key}"`);
    const g = GROUPS.find((g) => g.key == key);
    if (g?.options)
      assert.ok(
        g.options.some(([id]) => id === value),
        `${where}: ${key} cannot be "${value}"`,
      );
    if (g?.range)
      assert.ok(value >= g.range[0] && value <= g.range[1], `${where}: ${key} ${value} is out of range`);
  }
}

for (const [kind, K] of Object.entries(KINDS)) {
  const { DEFAULTS, GROUPS, TABS, PRESETS, designs, factory, specs } = K;

  test(`${kind}: every option has a default, a unique key and complete hints`, () => {
    assert.equal(new Set(GROUPS.map((g) => g.key)).size, GROUPS.length);
    for (const g of GROUPS) {
      assert.ok(g.key in DEFAULTS, `no default for "${g.key}"`);
      if (g.hints) for (const [id] of g.options) assert.ok(g.hints[id], `no hint for ${g.key} "${id}"`);
    }
    for (const t of TABS) assert.equal(t.view.length, 5, `tab ${t.id} needs a camera view`);
  });

  test(`${kind}: defaults, factory builds and styles only use values that exist`, () => {
    checkBuild(K, DEFAULTS, 'defaults');
    for (const id in designs) checkBuild(K, designs[id].def, id);
    for (const p of PRESETS) checkBuild(K, p.build, p.name);
    for (let i = 0; i < 50; i++) checkBuild(K, K.randomBuild(), 'random build');
  });

  test(`${kind}: every design is complete and drivable`, () => {
    for (const [id, d] of Object.entries(designs)) {
      for (const key of K.fields) assert.ok(d[key] != null, `${id} has no ${key}`);
      assert.ok(d.axf > d.axr, `${id}: front axle must be ahead of the rear`);
      for (const e of ['stock', 'bore', 'swap']) {
        assert.ok(d.eng.names[e], `${id}: no name for engine ${e}`);
        const s = specs({ ...factory(id), engine: e });
        for (const k of ['P', 'Q', 'm', 'mu'])
          assert.ok(s[k] > 0 && Number.isFinite(s[k]), `${id} ${e}: bad ${k}`);
      }
      const power = (engine) => specs({ ...factory(id), engine }).P;
      assert.ok(
        power('stock') < power('bore') && power('bore') < power('swap'),
        `${id}: upgrades must add power`,
      );
    }
  });
}

test('every motorcycle has gears or an automatic, and all three exhausts', () => {
  for (const d of Object.values(BIKES)) {
    assert.ok(d.cvt || d.gears?.length, `${d.id}: needs gears or cvt`);
    for (const e of ['stock', 'sport', 'full'])
      assert.ok(d.exhaust[e].can.length, `${d.id}: no ${e} exhaust`);
  }
});

test('electric cars ignore turbo and exhaust', () => {
  const { engine } = carPerformance,
    { factory } = carOptions;
  for (const d of Object.values(CARS).filter((d) => d.ev))
    assert.equal(
      engine({ ...factory(d.id), turbo: 'big', exhaust: 'full' }).tq(3000),
      engine(factory(d.id)).tq(3000),
    );
});

test('vehicle ids are unique across cars and motorcycles', () => {
  assert.equal(Object.keys(DESIGNS).length, Object.keys(CARS).length + Object.keys(BIKES).length);
  assert.equal(kindOf('jdm').id, 'car');
  assert.equal(kindOf('bebek').id, 'bike');
});

test('old saved builds are repaired', () => {
  assert.equal(repair({ car: 'gone' }).car, DEFAULT);
  assert.equal(repair({ car: 'jdm', paint: '#123456' }).paint, '#123456');
  assert.equal(repair({}).susp, carOptions.DEFAULTS.susp);
  const bike = repair({ car: 'sport', wing: 'roof', paint: '#123456' });
  assert.equal(bike.paint, '#123456');
  assert.equal(bike.cover, 'full');
  assert.ok(!('wing' in bike));
});
