// The "Racing stickers" graphic: tapering ribbons and a word, drawn once and projected onto both sides of the bike.
import * as T from '../../../vendor/three.module.min.js';
import { BIKES } from './designs/index.js';

const SIZE = 2048; // covers x -1 to 1 m; the upper half is the right side, the lower half the left side, y .1 to 1.1 m

export function blankStickers() {
  const t = new T.DataTexture(new Uint8Array(4), 1, 1);
  t.needsUpdate = true;
  return t;
}

// The rest of the color scheme follows from the second color.
function palette(c2) {
  const { h, s, l } = new T.Color(c2).getHSL({}, T.SRGBColorSpace),
    vivid = s < 0.15 ? 0 : Math.max(s, 0.75);
  const tone = (turn, light) => `hsl(${(h + turn) * 360 + 360} ${vivid * 100}% ${light * 100}%)`;
  return {
    main: c2,
    cool: tone(-0.2, 0.48),
    warm: tone(0.42, 0.55),
    silver: s < 0.15 && l > 0.7 ? '#8d959b' : '#d3d7da',
  };
}

let drawn = '';
export function drawStickers(uniform, c) {
  const key = c.car + c.c2;
  if (drawn == key) return;
  drawn = key;
  const canvas = document.createElement('canvas'),
    x = canvas.getContext('2d'),
    { ribbons, word } = BIKES[c.car].stickers,
    colors = palette(c.c2);
  canvas.width = canvas.height = SIZE;
  const px = SIZE / 2; // pixels per metre
  for (const side of [0, 1]) {
    x.setTransform(1, 0, 0, 1, 0, side * px);
    x.save();
    x.beginPath();
    x.rect(0, 0, SIZE, px);
    x.clip();
    for (const [color, width, points] of ribbons)
      ribbon(
        x,
        colors[color],
        width * px,
        points.map(([a, b]) => new T.Vector3((a + 1) * px, (1.1 - b) * px, 0)),
      );
    const [text, tx, ty, size, turn] = word;
    x.translate((tx + 1) * px, (1.1 - ty) * px);
    x.scale(side ? -1 : 1, 1); // reads the right way round on both sides
    x.rotate(side ? -turn : turn);
    x.font = `italic 900 ${size * px}px "Sofia Sans Extra Condensed",Impact,sans-serif`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.lineJoin = 'round';
    x.lineWidth = size * px * 0.2;
    x.strokeStyle = '#101214';
    x.strokeText(text, 0, 0);
    x.fillStyle = '#fff';
    x.fillText(text, 0, 0);
    x.restore();
  }
  const t = new T.CanvasTexture(canvas);
  t.colorSpace = T.SRGBColorSpace;
  t.premultiplyAlpha = true;
  t.anisotropy = 8;
  uniform.value.dispose();
  uniform.value = t;
}

// Pointed at both ends and widest in the middle.
function ribbon(x, color, width, points) {
  const line = new T.CatmullRomCurve3(points),
    n = 60,
    edge = (i, s) => {
      const t = i / n,
        p = line.getPoint(t),
        d = line.getTangent(t),
        w = (s * width * Math.sin(Math.PI * t) ** 0.8) / 2;
      return [p.x - d.y * w, p.y + d.x * w];
    };
  x.fillStyle = color;
  x.beginPath();
  for (let i = 0; i <= n; i++) x.lineTo(...edge(i, 1));
  for (let i = n; i >= 0; i--) x.lineTo(...edge(i, -1));
  x.fill();
}
