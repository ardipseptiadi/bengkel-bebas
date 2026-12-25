// The dyno: runs the engine through its revs and draws the chart.
import { $ } from '../lib/util.js';
import { engine, factory, ps } from '../vehicles/car/index.js';
import { app } from './app.js';
import { garageScene } from './scene.js';
import { hush, sing, startAudio } from './sound.js';
const { min, max } = Math;

let dyn = null; // the pull in progress: r = rpm, pts = measured [rpm, torque], ph = 1 once it is slowing down
let runs = []; // finished pulls

// Curve of the unmodified car, for comparison.
const stockOf = () => {
  const e = engine(factory(app.cfg.car)),
    p = [];
  for (let r = 1500; r <= e.red; r += 50) p.push([r, e.tq(r)]);
  return p;
};
$('#run').onclick = () => {
  startAudio();
  if (dyn) return;
  dyn = { r: 1200, t: 0, pts: [], e: app.specs.e, ph: 0 };
  $('#run').disabled = true;
  $('#dres').textContent = 'Pulling…';
};
const peak = (p) =>
  p.reduce(
    (a, [r, t]) => {
      const h = ps(t, r);
      if (h > a.p) ((a.p = h), (a.pr = r));
      if (t > a.t) ((a.t = t), (a.tr = r));
      return a;
    },
    { p: 0, t: 0 },
  );
export function drawChart() {
  const c = $('#chart'),
    stockRun = stockOf(),
    w = c.clientWidth,
    h = c.clientHeight;
  if (!w) return;
  const k = min(2, devicePixelRatio);
  c.width = w * k;
  c.height = h * k;
  const x = c.getContext('2d');
  x.scale(k, k);
  x.font = '600 12px "Sofia Sans",sans-serif';
  const cur = dyn?.pts ?? runs.at(-1)?.pts ?? [],
    prev = dyn ? runs.at(-1)?.pts : runs.at(-2)?.pts;
  const all = [...cur, ...(prev || stockRun)],
    top =
      Math.ceil((max(160, app.specs.P, app.specs.Q, ...all.map(([r, t]) => max(t, ps(t, r)))) * 1.12) / 50) *
      50,
    rm = app.specs.e.red > 9500 ? 12500 : app.specs.e.red > 5600 ? 8800 : 5600,
    X = (r) => 34 + ((r - 1500) / (rm - 1500)) * (w - 40),
    Y = (v) => h - 18 - (v / top) * (h - 26);
  x.strokeStyle = '#13302e22';
  x.fillStyle = '#4c5f55';
  x.lineWidth = 1;
  for (let v = 0; v <= top; v += top > 250 ? 100 : 50) {
    x.beginPath();
    x.moveTo(34, Y(v));
    x.lineTo(w - 4, Y(v));
    x.stroke();
    x.fillText(v, 4, Y(v) + 4);
  }
  for (let r = 2000; r <= rm - 400; r += rm > 9500 ? 2000 : 1000) x.fillText(r / 1000 + 'k', X(r) - 6, h - 4);
  const ln = (p, f, c, lw, d = []) => {
    if (p.length < 2) return;
    x.strokeStyle = c;
    x.lineWidth = lw;
    x.setLineDash(d);
    x.beginPath();
    p.forEach(([r, t], i) => (i ? x.lineTo(X(r), Y(f(t, r))) : x.moveTo(X(r), Y(f(t, r)))));
    x.stroke();
    x.setLineDash([]);
  };
  const P = (t, r) => ps(t, r),
    Q = (t) => t,
    o = prev || stockRun;
  ln(o, P, '#cf3a2677', 1.5, [4, 4]);
  ln(o, Q, '#0f7f8377', 1.5, [4, 4]);
  ln(cur, P, '#cf3a26', 3);
  ln(cur, Q, '#0f7f83', 3);
  x.fillStyle = '#cf3a26';
  x.fillText('Power (PS)', 40, 13);
  x.fillStyle = '#0f7f83';
  x.fillText('Torque (Nm)', 112, 13);
  x.fillStyle = '#4c5f55';
  x.fillText(prev ? 'dashed: last run' : 'dashed: stock', 190, 13);
}
export function stepDyno(dt) {
  const run = dyn;
  run.t += dt;
  if (!run.ph) {
    const k = run.e.tq(run.r) / 150;
    run.r += (dt * (700 + 520 * k) * run.e.red) / 6300;
    const t = run.e.tq(run.r) * (1 + (Math.random() - 0.5) * 0.008);
    if (run.r >= 1500) run.pts.push([run.r, t]);
    sing(run.r, 1, run.e.mul(run.r));
    if (run.r >= run.e.red) {
      run.ph = 1;
      const a = peak(run.pts);
      const b = runs.length ? peak(runs.at(-1).pts) : null;
      runs.push({ pts: run.pts });
      $('#dres').textContent =
        `${Math.round(a.p)} PS at ${Math.round(a.pr / 50) * 50} rpm, ${Math.round(a.t)} Nm.` +
        (b ? ` ${a.p >= b.p ? '+' : '−'}${Math.abs(Math.round(a.p) - Math.round(b.p))} PS vs last run.` : '');
    }
    drawChart();
  } else {
    run.r -= dt * 2600;
    sing(max(900, run.r), 0.05);
    if (run.r < 1000) {
      dyn = null;
      hush();
      $('#run').disabled = false;
      drawChart();
    }
  }
  const v = (run.r / 900) * dt * 6;
  app.model.userData.wheels.forEach((w, i) => {
    if (i > 1) w.spin.rotation.z -= v * w.s;
  });
  garageScene.userData.rollers.forEach((r) => (r.rotation.y += v * 3));
  garageScene.userData.fan.rotation.x += dt * 18;
  app.model.userData.shell.rotation.x = ((Math.random() - 0.5) * 0.0022 * run.r) / 3000;
  app.model.userData.shell.rotation.z = run.ph ? 0 : 0.006;
  app.dirty = 2;
}

export const dynoRunning = () => !!dyn;
export function cancelRun() {
  if (dyn) {
    dyn = null;
    $('#run').disabled = false;
  }
}
// Earlier runs mean nothing once the player switches cars.
export function clearRuns() {
  runs = [];
}
