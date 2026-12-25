// The night parking lot.
import * as T from '../../vendor/three.module.min.js';
import { tex, noise, M, glow, B, C, radial, sign } from './props.js';
const { PI, sin, cos } = Math;

// Size (half length and width) and what is on it: bumps [x, z, length], light poles [x, z], photo spots.
export const LOT = {
  x: 46,
  z: 31,
  bumps: [
    [-20, -12, 12],
    [18, 8, 12],
  ],
  poles: [
    [-30, -10],
    [0, -10],
    [30, -10],
    [-30, 12],
    [0, 12],
    [30, 12],
  ],
  spots: [
    { x: -34, z: -20.5, n: 'Mural wall' },
    { x: 9, z: -20.5, n: 'Warung tent' },
    { x: 36, z: 21, n: 'City view' },
  ],
};
export function lotEnv(r) {
  const s = new T.Scene();
  s.background = new T.Color('#0c1424');
  const gr = new T.Mesh(new T.CircleGeometry(60, 24), new T.MeshBasicMaterial({ color: '#1b1a1c' }));
  gr.rotation.x = -PI / 2;
  gr.position.y = -1;
  s.add(gr);
  const h = new T.Mesh(
    new T.CylinderGeometry(50, 50, 9, 24, 1, true),
    new T.MeshBasicMaterial({ color: '#4a3527', side: T.BackSide }),
  );
  h.position.y = 2;
  s.add(h);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 2 * PI,
      m = new T.Mesh(
        new T.BoxGeometry(5, 1.4, 2.4),
        new T.MeshBasicMaterial({ color: new T.Color(i % 3 ? '#ffd6a0' : '#dfeeff').multiplyScalar(16) }),
      );
    m.position.set(cos(a) * 22, 13 + (i % 2) * 4, sin(a) * 22);
    m.lookAt(0, 0, 0);
    s.add(m);
  }
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * 2 * PI + 0.2,
      m = new T.Mesh(
        new T.PlaneGeometry(6, 2),
        new T.MeshBasicMaterial({
          color: new T.Color(['#ffb060', '#ff5a4a', '#8fd8ff', '#ffe9c0'][i % 4]).multiplyScalar(2.4),
        }),
      );
    m.position.set(cos(a) * 45, 3 + (i % 3), sin(a) * 45);
    m.lookAt(0, 2, 0);
    s.add(m);
  }
  const p = new T.PMREMGenerator(r),
    t = p.fromScene(s, 0.01).texture;
  p.dispose();
  return t;
}

export function lot() {
  const g = new T.Group(),
    { x: X, z: Z } = LOT;
  const S = 2048,
    px = S / (2 * X),
    H = Math.round(2 * Z * px);
  const gt = tex(S, H, (c) => {
    c.fillStyle = '#34353a';
    c.fillRect(0, 0, S, H);
    noise(c, S, H, 52000, 0.09);
    for (let i = 0; i < 26; i++) {
      c.fillStyle = `rgba(${i % 2 ? '18,18,22' : '74,74,80'},.16)`;
      c.beginPath();
      c.ellipse(
        Math.random() * S,
        Math.random() * H,
        40 + Math.random() * 170,
        20 + Math.random() * 80,
        Math.random() * 3,
        0,
        7,
      );
      c.fill();
    }
    c.strokeStyle = '#d8d8d2';
    c.lineWidth = 3.2;
    c.globalAlpha = 0.8;
    for (const [z0, z1] of [
      [-30, -25],
      [25, 30],
    ])
      for (let x = -42; x <= 42; x += 2.8) {
        c.beginPath();
        c.moveTo((x + X) * px, (z0 + Z) * px);
        c.lineTo((x + X) * px, (z1 + Z) * px);
        c.stroke();
      }
    c.fillStyle = '#d8d8d2';
    const ar = (x, z, d) => {
      c.save();
      c.translate((x + X) * px, (z + Z) * px);
      c.scale(d * px, px);
      c.fillRect(-1.6, -0.09, 2.2, 0.18);
      c.beginPath();
      c.moveTo(0.5, -0.45);
      c.lineTo(1.6, 0);
      c.lineTo(0.5, 0.45);
      c.fill();
      c.restore();
    };
    for (const x of [-34, -8, 24]) (ar(x, -18, 1), ar(x, 18, -1));
    c.strokeStyle = '#e9b21a';
    c.lineWidth = 4;
    c.beginPath();
    c.arc((0 + X) * px, (1 + Z) * px, 8.5 * px, 0, 7);
    c.stroke();
    c.setLineDash([18, 14]);
    c.beginPath();
    c.moveTo(0, (-22.6 + Z) * px);
    c.lineTo(S, (-22.6 + Z) * px);
    c.stroke();
    c.setLineDash([]);
    for (const s of LOT.spots) {
      c.strokeStyle = '#ff5a3c';
      c.lineWidth = 5;
      c.strokeRect((s.x - 3.2 + X) * px, (s.z - 1.7 + Z) * px, 6.4 * px, 3.4 * px);
      c.fillStyle = '#ff5a3c';
      c.font = `900 ${1.1 * px}px "Sofia Sans Extra Condensed",Impact`;
      c.textAlign = 'center';
      c.fillText('FOTO DI SINI', (s.x + X) * px, (s.z + 0.4 + Z) * px);
    }
    c.globalAlpha = 1;
    for (const [x, z] of LOT.poles) {
      const q = c.createRadialGradient((x + X) * px, (z + Z) * px, 0, (x + X) * px, (z + Z) * px, 15 * px);
      q.addColorStop(0, 'rgba(255,196,120,.5)');
      q.addColorStop(0.4, 'rgba(255,180,100,.2)');
      q.addColorStop(1, 'rgba(255,170,90,0)');
      c.fillStyle = q;
      c.fillRect(0, 0, S, H);
    }
  });
  const f = new T.Mesh(
    new T.PlaneGeometry(2 * X, 2 * Z),
    new T.MeshStandardMaterial({ map: gt, roughness: 0.62, envMapIntensity: 0.7 }),
  );
  f.rotation.x = -PI / 2;
  g.add(f);
  const out = new T.Mesh(new T.PlaneGeometry(400, 400), M('#101319', 1));
  out.rotation.x = -PI / 2;
  out.position.y = -0.05;
  g.add(out);
  // sky + city
  const sky = new T.Mesh(
    new T.CylinderGeometry(150, 150, 90, 40, 1, true),
    new T.MeshBasicMaterial({
      side: T.BackSide,
      fog: false,
      map: tex(2048, 512, (c, w, h) => {
        const q = c.createLinearGradient(0, 0, 0, h);
        q.addColorStop(0, '#060b18');
        q.addColorStop(0.55, '#14213c');
        q.addColorStop(0.85, '#4b3550');
        q.addColorStop(1, '#a8603c');
        c.fillStyle = q;
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 260; i++) {
          c.fillStyle = `rgba(255,255,255,${Math.random() * 0.7})`;
          c.fillRect(Math.random() * w, Math.random() * h * 0.6, 1.5, 1.5);
        }
        for (let l = 0; l < 2; l++)
          for (let x = 0; x < w;) {
            const bw = 18 + Math.random() * 46,
              bh = (l ? 30 : 60) + Math.random() * (l ? 60 : 120);
            c.fillStyle = l ? '#0b0f1a' : '#141a2b';
            c.fillRect(x, h - bh, bw, bh);
            for (let a = x + 3; a < x + bw - 4; a += 5)
              for (let b = h - bh + 5; b < h - 4; b += 7)
                if (Math.random() < 0.24) {
                  c.fillStyle = ['#ffd58a', '#ffbf6b', '#cfe6ff'][(Math.random() * 3) | 0];
                  c.globalAlpha = 0.35 + Math.random() * 0.5;
                  c.fillRect(a, b, 2.4, 3);
                  c.globalAlpha = 1;
                }
            x += bw + Math.random() * 8;
          }
      }),
    }),
  );
  sky.position.y = 38;
  g.add(sky);
  // poles
  const pm = M('#5a5f63', 0.5, 0.6),
    hl = glow('#ffdca8', 2.2),
    beam = new T.MeshBasicMaterial({
      map: radial,
      color: '#ffc47a',
      transparent: true,
      opacity: 0.55,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
  for (const [x, z] of LOT.poles) {
    C(g, pm, 0.08, 0.12, 8, x, 4, z, 10);
    C(g, M('#e9b21a', 0.7), 0.28, 0.32, 0.8, x, 0.4, z, 12);
    B(g, pm, 2.6, 0.08, 0.08, x, 8, z);
    for (const s of [1, -1]) {
      B(g, hl, 0.7, 0.06, 0.3, x + s * 1.2, 7.94, z);
      const p = new T.Sprite(beam);
      p.scale.set(3.4, 3.4, 1);
      p.position.set(x + s * 1.2, 7.9, z);
      g.add(p);
    }
  }
  // speed bumps
  const bt = tex(256, 32, (c, w, h) => {
    for (let i = 0; i < 16; i++) {
      c.fillStyle = i % 2 ? '#e9b21a' : '#1a1a1a';
      c.fillRect(i * 16, 0, 16, h);
    }
  });
  for (const [x, z, l] of LOT.bumps) {
    const k = new T.Group();
    const cg = new T.CylinderGeometry(0.42, 0.42, l, 24, 1);
    cg.rotateX(PI / 2);
    const mm = new T.Mesh(cg, new T.MeshStandardMaterial({ map: bt, roughness: 0.7 }));
    mm.scale.y = 0.18;
    k.add(mm);
    k.position.set(x, 0, z);
    g.add(k);
    bt.wrapS = bt.wrapT = T.RepeatWrapping;
    bt.rotation = PI / 2;
    bt.repeat.set(2, 1);
  }
  // kerbs/walls
  const kb = M('#8a857a', 0.9);
  B(g, kb, 2 * X + 1, 0.5, 0.4, 0, 0.25, Z + 0.2);
  B(g, kb, 0.4, 0.5, 2 * Z, X + 0.2, 0.25, 0);
  B(g, kb, 0.4, 0.5, 2 * Z, -X - 0.2, 0.25, 0);
  B(g, kb, 2 * X + 1, 0.35, 0.4, 0, 0.17, -Z - 0.2);
  for (let x = -X; x <= X; x += 4) B(g, pm, 0.06, 1.1, 0.06, x, 1, Z + 0.2);
  for (const y of [1.05, 1.5]) B(g, pm, 2 * X, 0.05, 0.05, 0, y, Z + 0.2);
  // shop-houses (ruko)
  const shops = [
    ['TOKO MAJU', '#1f7a72', '#fff3d6'],
    ['KOPI SENJA', '#f0b323', '#14312f'],
    ['BENGKEL BEBAS', '#d9432f', '#fff3d6'],
    ['FOTOKOPI 24 JAM', '#2659a5', '#fff'],
    ['MARTABAK', '#f3e4bd', '#b32a1c'],
    ['BAKSO URAT', '#b32a1c', '#ffe39a'],
    ['CUCI MOBIL', '#2a86a8', '#fff'],
  ];
  shops.forEach(([n, a, b], i) => {
    const x = -39 + i * 13;
    const ft = tex(512, 460, (c, w, h) => {
      c.fillStyle = ['#8f8473', '#7a8a88', '#9b7f68'][i % 3];
      c.fillRect(0, 0, w, h);
      for (let r = 0; r < 2; r++)
        for (let k = 0; k < 4; k++) {
          const on = Math.random() < 0.6;
          c.fillStyle = '#3a332c';
          c.fillRect(24 + k * 122, 24 + r * 110, 98, 76);
          c.fillStyle = on ? '#ffcf87' : '#1a2230';
          c.fillRect(30 + k * 122, 30 + r * 110, 86, 64);
          c.fillStyle = '#3a332c';
          c.fillRect(71 + k * 122, 30 + r * 110, 4, 64);
        }
      c.fillStyle = '#ffe6b8';
      c.fillRect(20, 330, w - 40, 130);
      const q = c.createLinearGradient(0, 330, 0, 460);
      q.addColorStop(0, 'rgba(255,240,205,1)');
      q.addColorStop(1, 'rgba(190,120,60,1)');
      c.fillStyle = q;
      c.fillRect(20, 330, w - 40, 130);
      c.fillStyle = '#4a3a2a';
      for (let k = 0; k < 5; k++) c.fillRect(20 + k * 117, 330, 8, 130);
      for (let k = 0; k < 30; k++) {
        c.fillStyle = ['#7a3b28', '#305a58', '#9b7a2a', '#443'][k % 4];
        c.fillRect(34 + Math.random() * 430, 400 + Math.random() * 30, 14 + Math.random() * 24, 30);
      }
    });
    const fr = new T.MeshStandardMaterial({
        map: ft,
        emissiveMap: ft,
        emissive: '#fff',
        emissiveIntensity: 0.42,
        roughness: 0.9,
      }),
      sd = M('#2b2927', 0.9);
    const h = 9 + ((i * 7) % 3);
    const m = new T.Mesh(new T.BoxGeometry(12.6, h, 8), [sd, sd, sd, sd, fr, sd]);
    m.position.set(x, h / 2, -Z - 9);
    g.add(m);
    const st = sign(9, 1.5, a, b, n),
      s = new T.Mesh(new T.PlaneGeometry(10.5, 1.6), new T.MeshBasicMaterial({ map: st }));
    s.position.set(x, h * 0.31 + 0.75, -Z - 4.6);
    g.add(s);
    B(g, M(a, 0.8), 12, 0.12, 1.6, x, h * 0.29 - 0.1, -Z - 4.3);
  });
  // mural wall by the first photo spot
  const mu = new T.Mesh(new T.BoxGeometry(12, 3.4, 0.3), M('#777'));
  mu.material = new T.MeshStandardMaterial({
    roughness: 0.8,
    emissive: '#fff',
    emissiveIntensity: 0.35,
    map: tex(1024, 290, (c, w, h) => {
      const cs = ['#12766e', '#f0b323', '#d9432f', '#f4e6c4'];
      c.fillStyle = cs[0];
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) {
        c.fillStyle = cs[1 + (i % 3)];
        c.beginPath();
        c.arc(i * 130, h, 120 - (i % 3) * 26, PI, 0);
        c.fill();
        c.fillStyle = cs[(i + 2) % 4];
        c.beginPath();
        c.arc(i * 130, h, 66 - (i % 3) * 14, PI, 0);
        c.fill();
      }
      c.fillStyle = '#0c2f2d';
      c.fillRect(0, h * 0.2, w, h * 0.4);
      c.fillStyle = '#fff3d6';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `900 ${h * 0.38}px "Sofia Sans Extra Condensed",Impact`;
      c.fillText('PULANG BAWA CERITA', w / 2, h * 0.41);
    }),
  });
  mu.material.emissiveMap = mu.material.map;
  mu.position.set(-34, 1.7, -25.2);
  g.add(mu);
  // warung tent
  const tn = new T.Group();
  const bn = tex(1024, 256, (c, w, h) => {
    c.fillStyle = '#fff3cf';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#c22d1d';
    c.fillRect(0, 0, w, 26);
    c.fillRect(0, h - 26, w, 26);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#c22d1d';
    c.font = '900 130px "Sofia Sans Extra Condensed",Impact';
    c.fillText('PECEL LELE & AYAM', w / 2, h * 0.45);
    c.fillStyle = '#12766e';
    c.font = '800 46px "Sofia Sans"';
    c.fillText('Nasi uduk • Es teh manis', w / 2, h * 0.77);
  });
  const bm = new T.MeshBasicMaterial({ map: bn, side: T.DoubleSide });
  const b1 = new T.Mesh(new T.PlaneGeometry(6, 1.5), bm);
  b1.position.set(0, 1.5, 1.6);
  tn.add(b1);
  const rf = B(tn, M('#2a5fb0', 0.8, 0, { side: T.DoubleSide }), 6.4, 0.06, 4, 0, 2.7, 0);
  rf.rotation.x = 0.1;
  for (const x of [-3, 3]) for (const z of [-1.6, 1.6]) C(tn, pm, 0.03, 0.03, 2.7, x, 1.35, z, 8);
  const bb = new T.Sprite(
    new T.SpriteMaterial({
      map: radial,
      color: '#ffd489',
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  );
  bb.scale.set(5, 4, 1);
  bb.position.set(0, 2, 0);
  tn.add(bb);
  for (const x of [-1.8, 0, 1.8]) C(tn, M('#c22d1d', 0.6), 0.16, 0.13, 0.42, x, 0.21, 2.2, 12);
  tn.position.set(9, 0, -26);
  g.add(tn);
  // palms
  const tr = M('#4d3d2c', 0.95),
    lf = M('#1d3b22', 0.9, 0, { side: T.DoubleSide });
  const leaf = new T.PlaneGeometry(0.55, 3, 1, 6);
  {
    const p = leaf.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) + 1.5;
      p.setXYZ(i, p.getX(i) * (1 - y / 3.3), 0.5 * y - 0.24 * y * y, y);
    }
    leaf.computeVertexNormals();
  }
  for (const [x, z] of [
    [-44, 26],
    [-22, 33],
    [2, 33],
    [24, 33],
    [44, 28],
    [48, -8],
    [-48, 4],
    [48, 12],
    [-49, -16],
  ]) {
    C(g, tr, 0.12, 0.2, 6.5, x, 3.2, z, 8);
    for (let i = 0; i < 9; i++) {
      const l = new T.Mesh(leaf, lf);
      l.position.set(x, 6.4, z);
      l.rotation.y = (i / 9) * 2 * PI + x;
      g.add(l);
    }
  }
  const moon = new T.DirectionalLight('#ffdcae', 1.5);
  moon.position.set(10, 16, 8);
  g.add(moon, new T.HemisphereLight('#8fa3cf', '#4a3a2c', 1.25));
  return g;
}
export function cone() {
  const g = new T.Group(),
    o = M('#f2541b', 0.55, 0, { emissive: '#f2541b', emissiveIntensity: 0.18 }),
    w = M('#fff', 0.5);
  C(g, o, 0.035, 0.17, 0.62, 0, 0.34, 0, 16);
  C(g, w, 0.088, 0.123, 0.16, 0, 0.36, 0, 16);
  B(g, o, 0.42, 0.04, 0.42, 0, 0.02, 0);
  return g;
}
