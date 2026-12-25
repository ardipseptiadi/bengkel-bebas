// Small drawing of a rim design for its button.
const { PI, sin, cos } = Math;

const STYLE = {
  spoke: [18, 1],
  five: [5, 4],
  mesh: [10, 1.8],
  star: [5, 2.2],
  disc: [0, 1],
};
export function rimIcon(id) {
  const [n, width] = STYLE[id];
  const at = (a, r) => `${(20 + cos(a) * r).toFixed(1)} ${(20 + sin(a) * r).toFixed(1)}`;
  let lines = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * PI;
    if (id == 'spoke') lines += `<path d="M${at(a + 1, 4)}L${at(a, 16)}"/>`;
    else if (id == 'star')
      lines += `<path d="M${at(a, 4)}L${at(a, 9)}L${at(a - 0.35, 16)}M${at(a, 9)}L${at(a + 0.35, 16)}"/>`;
    else lines += `<path d="M${at(a, 3)}L${at(a, 16)}"/>`;
  }
  const face = id == 'disc' ? '<circle cx="20" cy="20" r="14" fill="currentColor" opacity=".55"/>' : '';
  return `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="${width}"><circle cx="20" cy="20" r="17" stroke-width="3"/>${face}${lines}<circle cx="20" cy="20" r="4" fill="currentColor" stroke="none"/></svg>`;
}
