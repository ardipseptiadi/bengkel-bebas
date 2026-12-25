// The workshop panel: tabs, options, styles and saved cars. Its contents come from vehicles/car/options.js.
import { $, esc } from '../lib/util.js';
import { store } from '../lib/store.js';
import {
  CARS,
  DEFAULTS,
  GROUPS,
  PRESETS,
  TABS,
  factory,
  randomBuild,
  repair,
  silhouette,
} from '../vehicles/car/index.js';
import { app } from './app.js';
import { focus } from './camera.js';
import { clearRuns, drawChart } from './dyno.js';
import { toast } from './toast.js';
import { canUndo, change, undo } from './vehicle.js';

const DYNO_TAB = 'power'; // options shown under the dyno chart
const findTab = (id) => TABS.find((t) => t.id == id) || TABS[0];
const lastBuilds = store.get('cars', {}); // each car keeps its own build
const slots = store.get('slots', [null, null, null]);
const icons = {};

/* ---------- drawing ---------- */
const sliderText = (g, v) => (g.prefix && v ? g.prefix : '') + v + g.unit;

function groupHTML(g) {
  if (g.showIf && !g.showIf(app.cfg)) return '';
  const value = app.cfg[g.key],
    attrs = (x) => `data-k="${g.key}" data-v="${x}" aria-pressed="${String(value) == String(x)}"`;
  if (g.options) {
    const names = g.optionNames?.(app.cfg);
    const chips = g.options
      .map(
        ([id, label]) =>
          `<button ${attrs(id)} ${g.icon ? 'class="rim"' : ''}>${g.icon ? g.icon(id) : ''}${names?.[id] || label}</button>`,
      )
      .join('');
    return `<div class="g"><h3>${g.name}</h3><div class="row">${chips}</div>${g.hints ? `<p class="h">${g.hints[value]}</p>` : ''}</div>`;
  }
  if (g.colors) {
    const swatches = g.colors
      .map((c) =>
        c == 'off'
          ? `<button ${attrs(c)}>Off</button>`
          : `<button class="sw" ${attrs(c)} style="background:${c}" aria-label="${g.name} ${c}"></button>`,
      )
      .join('');
    const custom = g.custom
      ? `<label class="sw"><input type="color" data-c="${g.key}" value="${esc(value)}" aria-label="Custom ${g.name}"></label>`
      : '';
    return `<div class="g"><h3>${g.name}</h3><div class="row">${swatches}${custom}</div></div>`;
  }
  if (g.range) {
    const [min, max, step] = g.range;
    return `<div class="g"><h3><label for="r-${g.key}">${g.name}</label><output>${sliderText(g, value)}</output></h3><input type="range" id="r-${g.key}" data-r="${g.key}" min="${min}" max="${max}" step="${step}" value="${value}">${g.help ? `<p class="h">${g.help}</p>` : ''}</div>`;
  }
  return `<div class="g"><h3><label for="plate">${g.name}</label></h3><input type="text" id="plate" maxlength="11" value="${esc(value)}" autocomplete="off" spellcheck="false"></div>`;
}

const carsHTML = () =>
  `<div class="cars">${Object.values(CARS)
    .map(
      (c) =>
        `<button data-car="${c.id}" aria-pressed="${c.id == app.cfg.car}">${(icons[c.id] ??= silhouette(c.id))}<b>${c.name}</b><span>${c.blurb}</span><em>${c.era}</em></button>`,
    )
    .join('')}</div>`;

const styleHTML = (id, color, name, blurb) =>
  `<button data-p="${id}" style="--k:${color}"><b>${name}</b><span>${blurb}</span></button>`;

function slotHTML(s, i) {
  const label = s
    ? esc((CARS[s.car] || CARS[DEFAULTS.car]).name + ', ' + (s.plate || 'no plate'))
    : 'Empty slot ' + (i + 1);
  return `<div class="row" style="margin-bottom:7px;align-items:center"><span style="flex:1"><i style="display:inline-block;width:18px;height:18px;border-radius:50%;vertical-align:-4px;margin-right:8px;background:${s ? esc(s.paint) : '#0002'}"></i>${label}</span>${s ? `<button data-l="${i}">Load</button>` : ''}<button data-sv="${i}">${s ? 'Replace' : 'Save here'}</button></div>`;
}

const stylesHTML = () =>
  `<div class="g"><h3>Start from a style, then make it yours</h3><div class="pre">${PRESETS.map((p, i) => styleHTML(i, p.build.paint, p.name, p.blurb)).join('')}${styleHTML(-1, factory(app.cfg.car).paint, 'Factory Stock', 'As it left the factory')}${styleHTML('r', 'conic-gradient(#cf3a26,#f0b323,#0f7f83,#cf3a26)', 'Surprise me', 'Random mix of parts')}</div></div><div class="g"><h3>Your saved cars</h3>${slots.map(slotHTML).join('')}<p class="h">Saved in this browser on this device.</p></div>`;

export function drawWorkshop() {
  const dyno = app.mode == 'dyno',
    tab = findTab(dyno ? DYNO_TAB : app.tab);
  $('#dy').hidden = !dyno;
  $('#tabs').hidden = dyno;
  $('#tabs').innerHTML = TABS.map(
    (t) => `<button role="tab" data-t="${t.id}" aria-selected="${t.id == app.tab}">${t.name}</button>`,
  ).join('');
  $('#opts').innerHTML =
    tab.id == 'cars' ? carsHTML() : tab.id == 'pre' ? stylesHTML() : tab.groups.map(groupHTML).join('');
  $('#undo').disabled = !canUndo();
  if (dyno) drawChart();
}
function redrawInPlace() {
  const o = $('#opts'),
    top = o.scrollTop;
  drawWorkshop();
  o.scrollTop = top;
}

export function openTab(id) {
  app.tab = id;
  drawWorkshop();
  $('#opts').scrollTop = 0;
  $(`#tabs [data-t=${id}]`)?.scrollIntoView({ block: 'nearest', inline: 'center' });
  focus(findTab(id).view);
}

/* ---------- input ---------- */
function switchCar(id) {
  if (id == app.cfg.car) return;
  clearRuns();
  lastBuilds[app.cfg.car] = { ...app.cfg };
  store.set('cars', lastBuilds);
  change(repair(lastBuilds[id] || factory(id)));
}
function applyStyle(id) {
  if (id == 'r') return change(randomBuild());
  const base = id == '-1' ? factory(app.cfg.car) : { ...DEFAULTS, car: app.cfg.car };
  change({ ...base, plate: app.cfg.plate, ...PRESETS[+id]?.build });
}
function saveSlot(i) {
  slots[i] = { ...app.cfg };
  store.set('slots', slots);
  toast('Car saved');
}

$('#tabs').onclick = (e) => {
  const t = e.target.closest('[data-t]');
  if (t) openTab(t.dataset.t);
};
$('#opts').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.car) switchCar(d.car);
  else if (d.k) change({ [d.k]: typeof DEFAULTS[d.k] == 'number' ? +d.v : d.v });
  else if (d.p) applyStyle(d.p);
  else if (d.l) {
    clearRuns();
    change(repair(slots[+d.l]));
  } else if (d.sv) saveSlot(+d.sv);
  redrawInPlace();
};
$('#opts').oninput = (e) => {
  const t = e.target,
    d = t.dataset;
  if (d.r) {
    change({ [d.r]: +t.value }, d.r);
    t.closest('.g').querySelector('output').textContent = sliderText(
      GROUPS.find((g) => g.key == d.r),
      +t.value,
    );
  } else if (d.c) change({ [d.c]: t.value }, d.c);
  else if (t.id == 'plate') change({ plate: t.value.toUpperCase() }, 'plate');
};
$('#undo').onclick = () => {
  const car = app.cfg.car;
  if (undo()) {
    if (app.cfg.car != car) clearRuns();
    redrawInPlace();
  }
};
$('#sheet').addEventListener('pointerdown', () => {
  app.idle = 0;
});
