// Photo mode.
import { $ } from '../lib/util.js';
import { app } from './app.js';
import { focus, resize, view, want } from './camera.js';
import { canvas, render } from './scene.js';
import { snapCamera } from './drive/chase.js';
import { releaseTouch } from './drive/controls.js';
import { hush } from './sound.js';
import { toast } from './toast.js';
import { skin } from './vehicle.js';

// Shares the photo where the device can, otherwise downloads it.
async function shareOrDownload({ filename, data }) {
  const file = new File([data], filename, { type: 'image/jpeg' });
  if (navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(data);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 9000);
}
// Inside a Claude artifact, saving goes through the host page instead.
let saver = window.claude ? null : { save: shareOrDownload };
window.claude
  ?.use?.('downloads')
  .then((d) => {
    saver = d;
    $('#save').hidden = !d;
  })
  .catch(() => {});

// Camera view for the current mode and tab.
export const currentView = () =>
  app.mode == 'dyno' ? app.kind.DYNO_VIEW : app.kind.TABS.find((t) => t.id == app.tab).view;

export function openPhoto() {
  const { near, far, y } = app.kind.ui.photo;
  app.photo = true;
  hush();
  releaseTouch();
  $('#top').hidden = $('#sheet').hidden = $('#hud').hidden = true;
  $('#pm').hidden = false;
  $('#save').hidden = !saver;
  Object.assign(want, { az: 0.7, el: 0.14, d: innerWidth > innerHeight ? far : near, tx: 0, ty: y });
  Object.assign(view, want);
  resize();
  toast(saver ? 'Drag to frame your shot' : 'Drag to frame, then take a screenshot');
}
export function closePhoto() {
  app.photo = false;
  $('#pm').hidden = true;
  $('#top').hidden = false;
  $('#sheet').hidden = app.mode == 'drive';
  $('#hud').hidden = app.mode != 'drive';
  snapCamera();
  focus(currentView());
  resize();
}

$('#snap').onclick = openPhoto;
$('#here').onclick = openPhoto;
$('#pback').onclick = closePhoto;
$('#phead').onclick = () => {
  app.lights = !app.lights;
  skin();
};
$('#save').onclick = () => {
  render();
  canvas.toBlob(
    async (data) => {
      try {
        await saver.save({ filename: 'bengkel-bebas.jpg', data });
        toast('Photo saved');
      } catch {
        toast('Photo not saved');
      }
    },
    'image/jpeg',
    0.93,
  );
};
