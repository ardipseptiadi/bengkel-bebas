// Fills in a full design from a few measurements, all in metres:
//   F, R    front and rear end of the car      hw      half width
//   Wb, Wt  windscreen base and top            Rb, Rt  rear glass base and top
//   tw      half width of the roof             ly      headlight height
//   y0      underside height                   nb      how far the nose slopes back
//   round   how rounded the nose and tail are (1 = normal, lower = boxier)
// Anything given explicitly wins over the calculated value.
export function design(o) {
  const { F, R, hw, nb = 0.07, Wb, Wt, Rb, Rt, tw } = o,
    k = o.round || 1;
  return {
    sedan: false,
    strip: null,
    turn: null,
    garnish: null,
    bumper: null,
    win: [0.12, 0.81],
    ws: [0.1, 0.86],
    rw: [0.15, 0.82],
    mid: (o.y0 + o.belt[1][1]) / 2,
    track: hw - 0.012,
    lampR: 0.04,
    plateF: 0.34,
    plateR: 0.6,
    hatch: 0.5,
    lamp: [F - 0.1, o.ly, hw - 0.24],
    tailX: R,
    ...o,
    low: {
      xf: [
        [0, F - 0.07],
        [0.1, F - 0.01],
        [0.4, F],
        [0.48, F - nb * 0.7],
        [0.9, F - nb - 0.03 * k],
        [1, F - nb - 0.11 * k],
      ],
      xr: [
        [0, R + 0.07],
        [0.12, R + 0.01],
        [0.42, R],
        [0.48, R + 0.05],
        [0.92, R + 0.05],
        [1, R + 0.05 + 0.07 * k],
      ],
      w: [
        [0, hw - 0.055],
        [0.1, hw - 0.015],
        [0.38, hw - 0.004],
        ...(o.modern
          ? [
              [0.6, hw - 0.012],
              [0.69, hw],
              [0.735, hw - 0.03],
              [0.93, hw - 0.038],
            ]
          : [
              [0.68, hw],
              [0.75, hw - 0.018],
              [0.93, hw - 0.028],
            ]),
        [1, hw - 0.08],
      ],
      yt: [
        [0, 0],
        [0.915, 0.945],
        [1, 1],
      ],
      bf: 0.12,
      br: 0.05,
      fx: 0.28,
      fz: 0.21,
      rx: 0.15,
      rz: 0.14,
      cap: [R + 0.35, F - 0.55],
      crown: 0.035,
      ...o.low,
    },
    top: {
      xf: [
        [0, Wb],
        [0.89, Wt],
        [1, Wt - 0.17],
      ],
      xr: [
        [0, Rb],
        [0.87, Rt],
        [1, Rt + 0.15],
      ],
      w: [
        [0, hw - 0.055],
        [0.89, tw],
        [1, tw - 0.1],
      ],
      yt: [
        [0, 0],
        [0.88, 0.93],
        [1, 1],
      ],
      bf: 0.12,
      br: 0.05,
      fx: 0.12,
      fz: 0.09,
      rx: 0.11,
      rz: 0.1,
      cap: [Rt + 0.3, Wt - 0.35],
      crown: 0.02,
      ...o.top,
    },
  };
}
