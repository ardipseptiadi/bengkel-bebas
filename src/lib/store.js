// Saved data in this browser. Falls back quietly when storage is blocked.
//   car = current build, cars = last build of each car, slots = saved builds,
//   best = best drift, mute = sound off, q = graphics quality
const PREFIX = 'bb-';
export const store = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(PREFIX + key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {}
  },
};
