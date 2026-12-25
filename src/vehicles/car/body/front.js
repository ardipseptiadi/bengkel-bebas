// Grille and front bumper.
import * as T from '../../../../vendor/three.module.min.js';
import { LOW } from '../shape.js';
import { panel, sub, sweep } from '../panels.js';
import { cyl } from '../../../lib/geometry.js';

// Grille, intake and bumper styles.
export function front({ c, d, put, both, trim }) {
  const y0 = d.y0;
  const race = c.front == 'race',
    gq = d.grille,
    iq = d.intake;
  if (d.bumper && !race) {
    put(
      'body',
      d.bumper,
      panel(
        LOW,
        [
          [-0.3, 0.03],
          [0.3, 0.03],
          [0.3, d.bt || 0.36],
          [-0.3, d.bt || 0.36],
        ],
        0.006,
        0.04,
        60,
        6,
      ),
    );
    put(
      'body',
      d.bumper,
      panel(
        LOW,
        [
          [0.71, 0.03],
          [1.29, 0.03],
          [1.29, d.bt || 0.35],
          [0.71, d.bt || 0.35],
        ],
        0.006,
        0.04,
        60,
        6,
      ),
    );
  }
  if (gq) {
    put('body', trim, panel(LOW, gq, 0.005, 0.08, 30, 8));
    put(
      'body',
      c.grille == 'body' ? 'body' : 'gloss',
      panel(LOW, sub(gq, 0.03, 0.97, 0.07, 0.93), 0.008, 0.08, 30, 8),
    );
    if (c.grille != 'body')
      for (let i = 0; i < d.bars; i++) {
        const b = (i + 1) / (d.bars + 1);
        put('body', trim, panel(LOW, sub(gq, 0.03, 0.97, b - 0.035, b + 0.035), 0.013, 0.3, 30, 2));
      }
  }
  if (d.bar)
    put(
      'lights',
      'drl',
      panel(
        LOW,
        [
          [-d.head[0][0], d.bar - 0.012],
          [d.head[0][0], d.bar - 0.012],
          [d.head[0][0], d.bar + 0.012],
          [-d.head[0][0], d.bar + 0.012],
        ],
        0.008,
        0.2,
        40,
        2,
      ),
    );
  const iR = race
    ? [
        [-0.17, 0.06],
        [0.17, 0.06],
        [0.19, 0.46],
        [-0.19, 0.46],
      ]
    : iq;
  put('body', 'gloss', panel(LOW, iR, 0.009, 0.14, 34, 8));
  for (let i = 1; i < (race ? 5 : 3); i++)
    put(
      'body',
      'trim',
      panel(
        LOW,
        sub(iR, 0.04, 0.96, i / (race ? 5 : 3) - 0.03, i / (race ? 5 : 3) + 0.03),
        0.014,
        0.3,
        30,
        2,
      ),
    );
  both('body', 'gloss', LOW, fogPatch(c), 0.01, 0.15, 10, 8);
  const sp = (m, o, th = 0.018, a = 0.31, y = -0.012) =>
    put(
      'body',
      m,
      sweep(
        LOW,
        -a,
        a,
        0.04,
        [
          [-0.06, y],
          [o, y],
          [o, y - th * 0.7],
          [o - 0.02, y - th],
          [-0.06, y - th],
        ],
        60,
      ),
    );
  if (c.front == 'lip') sp('trim', 0.05, 0.035);
  if (race) {
    sp('carbon', 0.1, 0.02);
    for (const s of [1, -1]) {
      for (const t of [0.36, 0.52]) {
        const p = LOW(0.25, t),
          g = new T.BoxGeometry(0.2, 0.008, 0.1);
        g.rotateZ(0.25);
        g.rotateY(s * 0.5);
        g.translate(p.x - 0.03, p.y, s * (p.z + 0.02));
        put('body', 'carbon', g);
      }
      put('body', 'chrome', cyl(LOW(0, 0.05).x - 0.02, y0 + 0.03, s * 0.35, 0.006, 0.006, 0.12, 'y'));
    }
  }
  if (c.front == 'touring') {
    sp('chrome', 0.045, 0.03);
    both(
      'body',
      'chrome',
      LOW,
      [
        [0.18, 0.13],
        [0.265, 0.13],
        [0.275, 0.16],
        [0.18, 0.16],
      ],
      0.013,
      0.3,
      10,
      2,
    );
  }
}

// Where the fog lights sit in the bumper.
export const fogPatch = (c) =>
  c.front == 'race'
    ? [
        [0.21, 0.12],
        [0.27, 0.12],
        [0.275, 0.46],
        [0.225, 0.42],
      ]
    : [
        [0.18, 0.17],
        [0.245, 0.17],
        [0.255, 0.34],
        [0.185, 0.32],
      ];
