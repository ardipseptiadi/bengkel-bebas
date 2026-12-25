// Small helpers used everywhere.
export const $ = (s) => document.querySelector(s);
export const $$ = (s) => [...document.querySelectorAll(s)];
export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
// n values of f(k), with k going evenly from 0 to 1.
export const run = (n, f) => [...Array(n)].map((_, i) => f(i / (n - 1)));
