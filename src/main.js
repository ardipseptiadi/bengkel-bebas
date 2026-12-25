// Entry point. Signs and license plates are painted with the web fonts, so those load first (2.5 s at most).
const load = Promise.all(
  ['900 40px "Sofia Sans Extra Condensed"', '700 40px "Sofia Sans"'].map((f) => document.fonts?.load(f)),
).catch(() => {});
await Promise.race([load, new Promise((r) => setTimeout(r, 2500))]);
try {
  const { start } = await import('./game/start.js');
  await start();
} catch (e) {
  document.querySelector('#lmsg').textContent =
    'The game could not start on this browser. ' + (e?.message || '');
}
