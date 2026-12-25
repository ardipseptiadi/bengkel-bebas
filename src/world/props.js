// Helpers and textures shared by the garage and the parking lot.
import * as T from '../../vendor/three.module.min.js';

export function tex(w, h, f, rep) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  if (rep) {
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(...rep);
  }
  return t;
}
export const noise = (x, w, h, n, a) => {
  for (let i = 0; i < n; i++) {
    x.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`;
    const s = Math.random() * 3 + 1;
    x.fillRect(Math.random() * w, Math.random() * h, s, s);
  }
};
export const M = (c, r = 0.8, m = 0, o = {}) =>
  new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
export const glow = (c, i = 1) =>
  new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), toneMapped: true });
export const B = (g, m, w, h, d, x, y, z, ry = 0) => {
  const k = new T.Mesh(new T.BoxGeometry(w, h, d), m);
  k.position.set(x, y, z);
  k.rotation.y = ry;
  g.add(k);
  return k;
};
export const C = (g, m, r0, r1, h, x, y, z, s = 20) => {
  const k = new T.Mesh(new T.CylinderGeometry(r0, r1, h, s), m);
  k.position.set(x, y, z);
  g.add(k);
  return k;
};
export const blob = tex(128, 256, (x, w, h) => {
  x.filter = 'blur(13px)';
  x.fillStyle = '#000';
  x.fillRect(26, 26, w - 52, h - 52);
});
export const radial = tex(128, 128, (x, w) => {
  const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,.42)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, w, w);
});
export const sign = (w, h, bg, fg, txt, sub, font = '900') =>
  tex(1024, Math.round((1024 * h) / w), (x, W, H) => {
    x.fillStyle = bg;
    x.fillRect(0, 0, W, H);
    x.strokeStyle = fg;
    x.lineWidth = 8;
    x.strokeRect(14, 14, W - 28, H - 28);
    x.fillStyle = fg;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    let s = H * (sub ? 0.55 : 0.7);
    x.font = `${font} ${s}px "Sofia Sans Extra Condensed",Impact,sans-serif`;
    while (x.measureText(txt).width > W - 90) {
      s -= 4;
      x.font = `${font} ${s}px "Sofia Sans Extra Condensed",Impact,sans-serif`;
    }
    x.fillText(txt, W / 2, H * (sub ? 0.42 : 0.53));
    if (sub) {
      x.font = `700 ${H * 0.17}px "Sofia Sans",sans-serif`;
      x.fillText(sub, W / 2, H * 0.8);
    }
  });
