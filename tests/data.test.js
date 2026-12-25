// Checks the car and option data for mistakes that are easy to make when adding things.
// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { CARS } from '../src/vehicles/car/designs/index.js';
import { DEFAULTS, GROUPS, TABS, factory, repair } from '../src/vehicles/car/options.js';
import { PRESETS, randomBuild } from '../src/vehicles/car/presets.js';
import { engine, specs } from '../src/vehicles/car/performance.js';

function checkBuild(build, where) {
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

test('every option has a default, a unique key and complete hints', () => {
  assert.equal(new Set(GROUPS.map((g) => g.key)).size, GROUPS.length);
  for (const g of GROUPS) {
    assert.ok(g.key in DEFAULTS, `no default for "${g.key}"`);
    if (g.hints) for (const [id] of g.options) assert.ok(g.hints[id], `no hint for ${g.key} "${id}"`);
  }
  for (const t of TABS) assert.equal(t.view.length, 5, `tab ${t.id} needs a camera view`);
});

test('defaults, factory cars and styles only use values that exist', () => {
  checkBuild(DEFAULTS, 'defaults');
  for (const id in CARS) checkBuild(CARS[id].def, id);
  for (const p of PRESETS) checkBuild(p.build, p.name);
  for (let i = 0; i < 50; i++) checkBuild(randomBuild(), 'random build');
});

test('every car is complete and drivable', () => {
  for (const [id, d] of Object.entries(CARS)) {
    for (const key of [
      'name',
      'blurb',
      'era',
      'mass',
      'belt',
      'roof',
      'low',
      'top',
      'lamp',
      'head',
      'tail',
      'doors',
      'seats',
    ])
      assert.ok(d[key], `${id} has no ${key}`);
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

test('electric cars ignore turbo and exhaust', () => {
  for (const d of Object.values(CARS).filter((d) => d.ev))
    assert.equal(
      engine({ ...factory(d.id), turbo: 'big', exhaust: 'full' }).tq(3000),
      engine(factory(d.id)).tq(3000),
    );
});

test('old saved builds are repaired', () => {
  assert.equal(repair({ car: 'gone' }).car, DEFAULTS.car);
  assert.equal(repair({ car: 'jdm', paint: '#123456' }).paint, '#123456');
  assert.equal(repair({}).susp, DEFAULTS.susp);
});
