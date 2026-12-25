// Engine maths shared by cars and motorcycles.
const { min, max } = Math;

// Torque curve of a piston engine: peak torque T at rpm pk, up to redline red.
// lo and hi are the gain at low and high revs. The curve is written for a 6300 rpm engine; k0 stretches it.
export const piston =
  ({ T, pk, red, k0, lo = 1, hi = 1 }) =>
  (r) => {
    const a = r < pk ? 1 - 0.2 * (((pk - r) * k0) / 2700) ** 2 : 1 - 0.115 * (((r - pk) * k0) / 1800) ** 2,
      k = min(1, max(0, (r - 1500) / (red - 1500)));
    return max(0, T * a * (lo + (hi - lo) * k));
  };

// Power in PS from torque in Nm at rpm.
export const ps = (torque, rpm) => (torque * rpm) / 7023;

// Peak power P (PS) at Pr rpm, and peak torque Q (Nm) at Qr rpm, of an engine.
export function peaks(e) {
  let P = 0,
    Pr = 0,
    Q = 0,
    Qr = 0;
  for (let r = 1500; r <= e.red; r += 50) {
    const t = e.tq(r),
      p = ps(t, r);
    if (p > P) {
      P = p;
      Pr = r;
    }
    if (t > Q) {
      Q = t;
      Qr = r;
    }
  }
  return { P, Pr, Q, Qr };
}
