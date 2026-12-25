// Starts the game and runs the frame loop. Loaded by main.js once the fonts are ready.
import { $ } from '../lib/util.js';
import * as cars from '../vehicles/car/index.js';
import { KINDS, repair } from '../vehicles/index.js';
import { app } from './app.js';
import { orbit, view, want } from './camera.js';
import { drive, car as V } from './drive/index.js';
import { inp, key } from './drive/controls.js';
import { dynoRunning, stepDyno } from './dyno.js';
import './gestures.js';
import { setMode } from './modes.js';
import { render, renderer, rig } from './scene.js';
import { applyQuality, watchFrameRate } from './settings.js';
import { change, rebuild, restore } from './vehicle.js';
import { drawWorkshop, openTab } from './workshop.js';

const driving = () => app.mode == 'drive' && !app.photo;
const calm = matchMedia('(prefers-reduced-motion:reduce)');

function step(dt) {
  if (driving()) return drive(dt);
  if (dynoRunning() && !app.photo) stepDyno(dt);
  app.idle += dt;
  const browsing = (app.tab == 'pre' || app.tab == 'cars') && app.mode == 'garage' && !app.photo;
  if (browsing && app.idle > 5 && !calm.matches) want.az += dt * 0.12; // slow turntable
  rig.updateMatrixWorld();
  orbit(dt);
}

let last = 0;
function loop(time) {
  requestAnimationFrame(loop);
  const seconds = (time - last) / 1000;
  last = time;
  if (document.hidden || window.__hold) return; // tests set __hold to step the game themselves
  step(Math.min(0.05, Math.max(0.001, seconds)));
  if (driving() || app.dirty > 0) {
    app.dirty--;
    render();
    if (app.mode == 'drive') watchFrameRate(seconds);
  }
}

export async function start() {
  // Inside a Claude artifact: keep the build when the page is updated live.
  const hot = window.claude?.hot;
  hot?.snapshot(() => ({ cfg: app.cfg, tab: app.tab }));
  hot?.ready?.((d) => {
    if (d?.cfg) {
      app.tab = d.tab || app.tab;
      restore(repair(d.cfg));
      drawWorkshop();
    }
  });

  rebuild();
  await setMode('garage');
  Object.assign(view, want, { vis: view.vis });
  applyQuality();
  step(0.016);
  render();
  window.__ok = 1;
  $('#load').style.opacity = 0;
  setTimeout(() => {
    $('#load').hidden = true;
  }, 400);
  // Open the page with #debug to reach the game from the console as __g.
  if (location.hash == '#debug')
    window.__g = {
      V,
      inp,
      key,
      setMode,
      setTab: openTab,
      change,
      step,
      render,
      view,
      want,
      cfg: () => app.cfg,
      info: renderer.info,
      app,
      KINDS,
      CARS: cars.DESIGNS,
      ...cars,
    };
  requestAnimationFrame(loop);
}
