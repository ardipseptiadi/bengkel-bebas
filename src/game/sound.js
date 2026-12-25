// Engine, turbo, tire and scraping sounds, all synthesised.
import { app } from './app.js';
const { min, abs } = Math;

let ac, snd;
// Starts sound. Browsers only allow this after a tap or key press.
export function startAudio() {
  if (ac) {
    ac.resume?.();
    return;
  }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    return;
  }
  const g = ac.createGain(),
    f = ac.createBiquadFilter(),
    sh = ac.createWaveShaper();
  g.gain.value = 0;
  f.type = 'lowpass';
  f.Q.value = 1.2;
  const cv = new Float32Array(257);
  for (let i = 0; i < 257; i++) cv[i] = Math.tanh((i / 128 - 1) * 2.4);
  sh.curve = cv;
  const o = [
    ['sawtooth', 1, 0.42],
    ['square', 0.5, 0.28],
    ['sawtooth', 2.01, 0.14],
  ].map(([t, m, v]) => {
    const o = ac.createOscillator(),
      k = ac.createGain();
    o.type = t;
    k.gain.value = v;
    o.connect(k).connect(sh);
    o.start();
    return { o, m };
  });
  sh.connect(f).connect(g).connect(ac.destination);
  const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const ns = (fr, q) => {
    const s = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain();
    s.buffer = b;
    s.loop = true;
    f.type = 'bandpass';
    f.frequency.value = fr;
    f.Q.value = q;
    g.gain.value = 0;
    s.connect(f).connect(g).connect(ac.destination);
    s.start();
    return { f, g };
  };
  snd = { g, f, o, sk: ns(950, 5), tb: ns(5200, 9), sc: ns(420, 1) };
}

// Call every frame. load, boost, skid and scrape run from 0 to 1.
export function sing(rpm, load, boost = 0, skid = 0, scrape = 0) {
  if (!snd) return;
  const t = ac.currentTime,
    v = (app.muted ? 0 : 1) * (app.design.ev ? 0.4 : 1),
    ex = { stock: 0.5, sport: 0.8, full: 1 }[app.cfg.exhaust];
  snd.o.forEach((o) =>
    o.o.frequency.setTargetAtTime((rpm / (app.design.voice ?? (app.design.ev ? 16 : 30))) * o.m, t, 0.03),
  );
  snd.f.frequency.setTargetAtTime(260 + rpm * 0.16 + load * 1300 * ex, t, 0.05);
  snd.g.gain.setTargetAtTime(v * (rpm ? (0.035 + 0.075 * load) * ex + 0.01 : 0), t, 0.05);
  snd.tb.g.gain.setTargetAtTime(v * boost * 0.035, t, 0.08);
  snd.tb.f.frequency.setTargetAtTime(3000 + boost * 4200, t, 0.1);
  snd.sk.g.gain.setTargetAtTime(v * skid * 0.13, t, 0.05);
  snd.sc.g.gain.setTargetAtTime(v * scrape * 0.3, t, 0.02);
}
export const hush = () => sing(0, 0);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    hush();
    ac?.suspend?.();
  } else ac?.resume?.();
});

// Thud when hitting something at speed v.
let lastThud = 0;
export function thud(v) {
  const n = performance.now();
  if (n - lastThud > 250 && snd && !app.muted) {
    lastThud = n;
    const o = ac.createOscillator(),
      g = ac.createGain();
    o.frequency.setValueAtTime(110, ac.currentTime);
    o.frequency.exponentialRampToValueAtTime(38, ac.currentTime + 0.16);
    g.gain.setValueAtTime(min(0.5, abs(v) * 0.06), ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.2);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + 0.22);
  }
}
