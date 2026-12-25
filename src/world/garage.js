// The workshop. userData: dyno = rollers and frame, rollers and fan = parts that spin.
import * as T from '../../vendor/three.module.min.js';
import { tex, noise, M, glow, B, C, sign } from './props.js';
const { PI } = Math;

export function garageEnv(r) {
  const s = new T.Scene(),
    g = new T.Mesh(
      new T.BoxGeometry(16, 7, 12),
      [0, 1, 2, 3, 4, 5].map(
        (i) =>
          new T.MeshBasicMaterial({
            side: T.BackSide,
            color: ['#4a4237', '#2c4a46', '#3a3833', '#26241f', '#40403a', '#33504c'][i],
          }),
      ),
    );
  g.position.y = 3;
  s.add(g);
  const L = (w, d, x, y, z, k, c = '#fff', rx = PI / 2, ry = 0) => {
    const m = new T.Mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }),
    );
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, 0);
    s.add(m);
  };
  for (const z of [-3.4, 0, 3.4]) L(10, 0.5, 0, 5.6, z, z ? 13 : 9, '#fff6e6');
  L(5, 2.4, -7.8, 2, 0, 2.2, '#ffd9a0', 0, PI / 2);
  L(6, 0.5, 7.8, 3.4, 0, 7, '#eaf6ff', 0, PI / 2);
  L(9, 0.25, 0, 2.2, 5.9, 4, '#fff', 0, 0);
  L(9, 0.25, 0, 2.2, -5.9, 4, '#fff', 0, 0);
  const p = new T.PMREMGenerator(r),
    t = p.fromScene(s, 0.012).texture;
  p.dispose();
  return t;
}
export function garage() {
  const g = new T.Group(),
    lamps = glow('#fff8ea', 1.6);
  const floor = new T.Mesh(
    new T.PlaneGeometry(15, 12),
    new T.MeshStandardMaterial({
      roughness: 0.34,
      metalness: 0.05,
      envMapIntensity: 0.55,
      map: tex(1024, 820, (x, w, h) => {
        x.fillStyle = '#6d6e6b';
        x.fillRect(0, 0, w, h);
        noise(x, w, h, 9000, 0.05);
        x.strokeStyle = 'rgba(30,30,30,.45)';
        x.lineWidth = 2;
        for (let i = 1; i < 5; i++) {
          x.beginPath();
          x.moveTo((i * w) / 5, 0);
          x.lineTo((i * w) / 5, h);
          x.stroke();
        }
        for (let i = 1; i < 4; i++) {
          x.beginPath();
          x.moveTo(0, (i * h) / 4);
          x.lineTo(w, (i * h) / 4);
          x.stroke();
        }
        x.strokeStyle = '#e9b21a';
        x.lineWidth = 9;
        x.strokeRect(w * 0.27, h * 0.29, w * 0.46, h * 0.42);
        for (let i = 0; i < 9; i++) {
          x.fillStyle = 'rgba(15,15,15,.1)';
          x.beginPath();
          x.ellipse(
            Math.random() * w,
            Math.random() * h,
            20 + Math.random() * 40,
            14 + Math.random() * 20,
            0,
            0,
            7,
          );
          x.fill();
        }
      }),
    }),
  );
  floor.rotation.x = -PI / 2;
  floor.receiveShadow = true;
  g.add(floor);
  const wall = (w, rep) =>
    new T.MeshStandardMaterial({
      roughness: 0.85,
      map: tex(1024, 512, (x, W, H) => {
        x.fillStyle = '#e8dfc8';
        x.fillRect(0, 0, W, H);
        x.fillStyle = '#12766e';
        x.fillRect(0, H * 0.66, W, H * 0.34);
        x.fillStyle = '#d9432f';
        x.fillRect(0, H * 0.645, W, H * 0.02);
        noise(x, W, H, 6000, 0.05);
        for (let i = 0; i < 24; i++) {
          const a = Math.random() * W;
          const q = x.createLinearGradient(0, 0, 0, H * 0.4);
          q.addColorStop(0, 'rgba(80,60,30,.16)');
          q.addColorStop(1, 'rgba(80,60,30,0)');
          x.fillStyle = q;
          x.fillRect(a, 0, 5 + Math.random() * 26, H * 0.4);
        }
      }),
    });
  const wm = wall();
  const W = (w, x, z, ry) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, 4.6), wm);
    m.position.set(x, 2.3, z);
    m.rotation.y = ry;
    m.receiveShadow = true;
    g.add(m);
  };
  W(15, 0, -6, 0);
  W(15, 0, 6, PI);
  W(12, 7.5, 0, -PI / 2);
  W(12, -7.5, 0, PI / 2);
  const ceil = new T.Mesh(new T.PlaneGeometry(15, 12), M('#3b3a36', 0.95));
  ceil.rotation.x = PI / 2;
  ceil.position.y = 4.6;
  g.add(ceil);
  for (let i = -3; i <= 3; i++) B(g, M('#54524b', 0.7, 0.3), 0.12, 0.22, 12, i * 2.2, 4.45, 0);
  for (const z of [-3.2, 0, 3.2])
    for (const x of [-3, 0, 3]) {
      B(g, lamps, 2.2, 0.05, 0.12, x, 4.1, z);
      B(g, M('#ddd', 0.5), 2.3, 0.05, 0.22, x, 4.15, z);
    }
  // roller door behind the car
  const door = new T.Mesh(
    new T.PlaneGeometry(4.6, 3.3),
    new T.MeshStandardMaterial({
      roughness: 0.5,
      metalness: 0.5,
      map: tex(256, 512, (x, w, h) => {
        for (let i = 0; i < 32; i++) {
          const q = x.createLinearGradient(0, i * 16, 0, i * 16 + 16);
          q.addColorStop(0, '#7b8287');
          q.addColorStop(0.5, '#b9c0c4');
          q.addColorStop(1, '#555b60');
          x.fillStyle = q;
          x.fillRect(0, i * 16, w, 16);
        }
      }),
    }),
  );
  door.rotation.y = PI / 2;
  door.position.set(-7.45, 1.65, 0);
  g.add(door);
  // sign, cabinets, tyres, compressor, posters
  const sg = new T.Mesh(
    new T.PlaneGeometry(4.4, 1.05),
    new T.MeshStandardMaterial({
      map: sign(4.4, 1.05, '#d9432f', '#fff3d6', 'BENGKEL BEBAS', 'Modif sesukamu'),
      roughness: 0.5,
    }),
  );
  sg.position.set(0, 3.35, -5.97);
  g.add(sg);
  const s2 = sg.clone();
  s2.rotation.y = PI;
  s2.position.z = 5.97;
  g.add(s2);
  const red = M('#c23a26', 0.32, 0.3),
    dk = M('#1f2122', 0.6),
    st = M('#a7acae', 0.3, 0.9);
  const cab = (x, z, ry) => {
    const k = new T.Group();
    B(k, red, 1.3, 1.0, 0.55, 0, 0.62, 0);
    for (let i = 0; i < 5; i++) {
      B(k, dk, 1.2, 0.012, 0.02, 0, 0.25 + i * 0.18, 0.275);
      B(k, st, 0.9, 0.022, 0.03, 0, 0.32 + i * 0.18, 0.29);
    }
    B(k, dk, 1.36, 0.05, 0.6, 0, 1.14, 0);
    for (const a of [-0.5, 0.5]) C(k, dk, 0.07, 0.07, 0.05, a, 0.06, 0.1).rotation.x = PI / 2;
    k.position.set(x, 0, z);
    k.rotation.y = ry;
    g.add(k);
  };
  cab(-3, -5.6, 0);
  cab(-1.6, -5.6, 0);
  cab(3.4, 5.6, PI);
  cab(7.1, -1.6, -PI / 2);
  const tg = new T.TorusGeometry(0.24, 0.09, 10, 28),
    tm = M('#19191a', 0.9),
    rm = M('#b9bdc0', 0.3, 0.9);
  const tyre = (x, y, z, flat, ry = 0) => {
    const t = new T.Mesh(tg, tm);
    t.position.set(x, y, z);
    const d = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.05, 18), rm);
    d.position.copy(t.position);
    if (flat) {
      t.rotation.x = PI / 2;
    } else {
      t.rotation.y = ry;
      d.rotation.set(PI / 2, 0, 0);
      if (ry) d.rotation.set(0, 0, PI / 2);
    }
    t.scale.z = 1.25;
    g.add(t, d);
  };
  for (let i = 0; i < 4; i++) {
    tyre(4.3, 0.12 + i * 0.22, -5.4, true);
    tyre(5, 0.12 + i * 0.22, -5.4, true);
    if (i < 3) tyre(-4.8, 0.12 + i * 0.22, 5.3, true);
  }
  for (let j = 0; j < 2; j++) {
    B(g, st, 3.2, 0.04, 0.5, 3.6, 1.75 + j * 0.75, -5.72);
    for (let i = 0; i < 5; i++) tyre(2.3 + i * 0.64, 2.1 + j * 0.75, -5.7, false);
  }
  C(g, M('#e9a91a', 0.4, 0.2), 0.3, 0.3, 1.1, 6.7, 0.6, 3.6).rotation.x = PI / 2;
  B(g, dk, 0.4, 0.3, 0.4, 6.7, 1.05, 3.6);
  B(g, M('#6b4a2d', 0.8), 2.4, 0.08, 0.7, -1.6, 0.92, 5.55);
  for (const x of [-2.7, -0.5]) B(g, dk, 0.08, 0.9, 0.6, x, 0.45, 5.55);
  B(g, dk, 0.5, 0.35, 0.35, -2, 1.14, 5.6);
  B(g, M('#2a6fb0', 0.5), 0.35, 0.22, 0.3, -1, 1.07, 5.6);
  const post = (x, z, ry, a, b, t) => {
    const m = new T.Mesh(
      new T.PlaneGeometry(0.8, 1.1),
      new T.MeshStandardMaterial({
        roughness: 0.6,
        map: tex(256, 352, (c, w, h) => {
          c.fillStyle = a;
          c.fillRect(0, 0, w, h);
          c.fillStyle = b;
          c.beginPath();
          c.arc(w / 2, h * 0.46, 82, 0, 7);
          c.fill();
          c.fillStyle = a;
          c.beginPath();
          c.arc(w / 2, h * 0.46, 50, 0, 7);
          c.fill();
          c.fillStyle = b;
          for (let i = 0; i < 5; i++) {
            c.save();
            c.translate(w / 2, h * 0.46);
            c.rotate((i * 2 * PI) / 5);
            c.fillRect(-7, 0, 14, 56);
            c.restore();
          }
          c.textAlign = 'center';
          c.font = '900 44px "Sofia Sans Extra Condensed",Impact';
          c.fillText(t, w / 2, h * 0.92);
        }),
      }),
    );
    m.position.set(x, 2.45, z);
    m.rotation.y = ry;
    g.add(m);
  };
  post(-4.4, -5.96, 0, '#f0b323', '#14312f', 'CEPER ITU SENI');
  post(-5.4, -5.96, 0, '#14595a', '#f4e6c4', 'OLI & KOPI');
  post(3.2, 5.96, PI, '#d9432f', '#fff3d6', 'RAPI WANGI');
  post(7.46, 2, -PI / 2, '#f0b323', '#14312f', 'CEPER ITU SENI');
  // dyno rollers under the driven wheels
  const dy = new T.Group();
  B(dy, M('#2a2c2e', 0.5, 0.5), 1.15, 0.015, 2.5, -1.37, 0.009, 0);
  const rl = [];
  for (const x of [-1.37 - 0.2, -1.37 + 0.2]) {
    const r = new T.Mesh(
      new T.CylinderGeometry(0.1, 0.1, 2.2, 28),
      new T.MeshStandardMaterial({
        metalness: 0.8,
        roughness: 0.4,
        map: tex(256, 32, (c, w, h) => {
          c.fillStyle = '#8d9396';
          c.fillRect(0, 0, w, h);
          c.fillStyle = '#4b5053';
          for (let i = 0; i < 16; i++) c.fillRect(i * 16, 0, 7, h);
        }),
      }),
    );
    r.rotation.x = PI / 2;
    r.position.set(x, -0.055, 0);
    dy.add(r);
    rl.push(r);
  }
  for (const s of [1, -1]) {
    const b = B(dy, M('#e9a91a', 0.6), 1.5, 0.03, 0.05, -2.75, 0.2, s * 0.5);
    b.rotation.z = 0.22;
    C(dy, st, 0.05, 0.05, 0.06, -3.45, 0.03, s * 0.5);
  }
  const fan = new T.Group();
  B(fan, M('#22688f', 0.5, 0.2), 0.4, 0.9, 1.2, 0, 0.55, 0);
  const bl = new T.Group();
  for (let i = 0; i < 5; i++) {
    const m = B(bl, dk, 0.02, 0.36, 0.12, 0, 0.0, 0);
    m.geometry.translate(0, 0.2, 0);
    m.rotation.x = (i * 2 * PI) / 5;
  }
  bl.position.set(-0.21, 0.58, 0);
  fan.add(bl);
  fan.position.set(3.4, 0, 0);
  dy.add(fan);
  g.add(dy);
  const sun = new T.DirectionalLight('#fff4e0', 1.5);
  sun.position.set(1.5, 6, 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 1, far: 10 });
  sun.shadow.radius = 6;
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.02;
  g.add(sun, sun.target, new T.HemisphereLight('#fff6e4', '#53564f', 1.1));
  g.userData = { dyno: dy, rollers: rl, fan: bl };
  return g;
}
