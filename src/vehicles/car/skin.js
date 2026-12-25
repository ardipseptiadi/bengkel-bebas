// Applies the player's colours and finishes to the car materials. No geometry changes here.
import * as T from '../../../vendor/three.module.min.js';

const FINISH = {
  gloss: { metalness: 0, roughness: 0.35 },
  metal: { metalness: 0.55, roughness: 0.38 },
  pearl: { metalness: 0.25, roughness: 0.32 },
  matte: { metalness: 0.15, roughness: 0.62 },
  chrome: { metalness: 1, roughness: 0.06 },
};
const TINT = {
  light: { color: '#5d706d', opacity: 0.42 },
  dark: { color: '#131918', opacity: 0.8 },
  limo: { color: '#030404', opacity: 0.965 },
  blue: { color: '#2a66b8', opacity: 0.9 },
};

export const roofColor = (c) => (c.roof == 'body' ? c.paint : c.roof == 'c2' ? c.c2 : c.roof);

// Gives a paint material one of the finishes above.
export function paintFinish(m, finish) {
  const pearl = finish == 'pearl';
  Object.assign(m, FINISH[finish], {
    clearcoat: finish == 'matte' ? 0 : 1,
    iridescence: pearl ? 1 : 0,
    iridescenceIOR: 1.7,
    iridescenceThicknessRange: [180, 420],
  });
  m.needsUpdate = true;
}
// Dark and white rims look painted, the rest metal.
const WHITE = new T.Color('#f2f2ee');
export function rimFinish(m) {
  const flat = m.color.getHSL({}).l < 0.25 || m.color.equals(WHITE);
  m.metalness = flat ? 0.25 : 0.85;
  m.roughness = flat ? 0.3 : 0.22;
}
export function setPlate(M, text) {
  if (M.plateText == text) return;
  M.plateText = text;
  M.plate.map?.dispose();
  M.plate.map = plateTexture(text || ' ');
  M.plate.needsUpdate = true;
}

export function applyColors(M, c) {
  for (const m of [M.body, M.roof, M.cap]) paintFinish(m, c.finish);
  M.body.color.set(c.paint);
  M.roof.color.set(roofColor(c));
  M.cap.color.copy(M.roof.color);
  M.U.c2.value.set(c.c2);
  M.U.liv.value = +c.livery;
  M.glass.color.set(TINT[c.tint].color);
  M.glass.opacity = TINT[c.tint].opacity;
  M.glass.metalness = c.tint == 'blue' ? 0.9 : 0.3;
  M.rim.color.set(c.rimCol);
  rimFinish(M.rim);
  if (c.lipCol == 'same') {
    M.lip.color.copy(M.rim.color);
    M.lip.metalness = M.rim.metalness;
    M.lip.roughness = M.rim.roughness;
  } else {
    M.lip.color.set('#e6e9ec');
    M.lip.metalness = 1;
    M.lip.roughness = 0.08;
  }
  M.cal.color.set(c.cal);
  M.beam.color.set(c.headCol);
  M.beam.emissive.set(c.headCol);
  setPlate(M, c.plate);
}

function plateTexture(t) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const x = c.getContext('2d');
  x.fillStyle = '#f5f5f1';
  x.fillRect(0, 0, 512, 160);
  x.strokeStyle = '#111';
  x.lineWidth = 6;
  x.strokeRect(8, 8, 496, 144);
  x.fillStyle = '#111';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = '700 116px "Sofia Sans Extra Condensed",Impact,sans-serif';
  x.fillText(t.toUpperCase(), 256, 86, 460);
  const m = new T.CanvasTexture(c);
  m.colorSpace = T.SRGBColorSpace;
  m.anisotropy = 8;
  return m;
}
