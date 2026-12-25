// Switching between the garage, the dyno and the test lot.
import { $, $$ } from '../lib/util.js';
import { app } from './app.js';
import { focus, resize } from './camera.js';
import { cancelRun } from './dyno.js';
import { enterLot, leaveLot, loadLot, lotLoaded } from './drive/index.js';
import { closePhoto, currentView } from './photo.js';
import { garageScene, rig, setSurroundings } from './scene.js';
import { applyQuality } from './settings.js';
import { hush, startAudio } from './sound.js';
import { pose } from './vehicle.js';
import { drawWorkshop } from './workshop.js';

export async function setMode(mode) {
  if (mode == app.mode && !app.photo) return;
  if (app.photo) closePhoto();
  cancelRun();
  const driving = mode == 'drive';
  if (driving && !lotLoaded()) {
    $('#lmsg').textContent = 'Driving to the test lot…';
    $('#load').hidden = false;
    $('#load').style.opacity = 1;
    await new Promise((r) => setTimeout(r, 60)); // let the message appear first
    loadLot();
    applyQuality();
    $('#load').hidden = true;
  }
  app.mode = mode;
  hush();
  setSurroundings(driving);
  garageScene.userData.dyno.visible = mode == 'dyno';
  $('#hud').hidden = !driving;
  $('#sheet').hidden = driving;
  $('#undo').hidden = driving;
  $$('#modes button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m == mode));
  app.model.userData.shell.rotation.set(0, 0, 0);
  app.model.userData.wheels.forEach((w) => (w.steer.rotation.y = 0));
  if (driving) enterLot();
  else {
    leaveLot();
    rig.position.set(0, 0, 0);
    rig.rotation.y = 0;
    focus(currentView());
  }
  rig.updateMatrixWorld(true);
  pose();
  drawWorkshop();
  resize();
}
$('#modes').onclick = (e) => {
  const m = e.target.dataset.m;
  if (m) {
    startAudio();
    setMode(m);
  }
};
