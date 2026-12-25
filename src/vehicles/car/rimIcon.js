// Small drawing of a rim design for its button.
const { PI, sin, cos } = Math;

export function rimIcon(id) {
  const n = { steel: 12, five: 5, six: 6, star: 5, mesh: 12, fan: 20, dish: 8 }[id],
    r = id == 'dish' ? 12 : 17;
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * PI,
      q = (b, l) => `${20 + cos(b) * l} ${20 + sin(b) * l}`;
    if (id == 'steel')
      s += `<circle cx="${20 + cos(a) * 12.5}" cy="${20 + sin(a) * 12.5}" r="1.6" fill="currentColor"/>`;
    else if (id == 'star' || id == 'mesh') {
      const d = id == 'star' ? 0.3 : 0.26;
      s += `<path d="M${q(a, 4)}L${q(a - d, r)}M${q(a, 4)}L${q(a + d, r)}"/>`;
    } else s += `<path d="M${q(a, 3)}L${q(a + (id == 'fan' ? 0.2 : 0), r)}"/>`;
  }
  return `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="${{ five: 4.5, six: 3.2, star: 2, mesh: 1.1, fan: 1.4, dish: 2.6 }[id] || 1.5}"><circle cx="20" cy="20" r="18" stroke-width="2"/>${id == 'dish' ? '<circle cx="20" cy="20" r="12.5" stroke-width="1"/>' : ''}${s}<circle cx="20" cy="20" r="3" fill="currentColor" stroke="none"/></svg>`;
}
