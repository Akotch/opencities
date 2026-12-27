// Cotonou's landmarks: original shapes, drawn from OpenStreetMap's outlines, published sizes and openly licensed photos on Wikimedia Commons.
// The recent monuments are plain on purpose: Benin's copyright law has no exception for works in public places. See places/bj/cotonou/LESSONS.md.
// Run with: node site/scripts/art/cotonou.mjs OUT_FOLDER
// Then put each on the map with npm run landmark. The commands are printed.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ShapeUtils, Vector2 } from "three";
import { cross, dot, glb, round, shape, sub } from "./tools.mjs";

const { PI, cos, sin, min, max } = Math, out = process.argv[2] ?? "/tmp/cotonou";
mkdirSync(out, { recursive: true });
/** A flat piece with straight sides and no dents, turned so that it faces `way`. */
const face = (s, m, points, way) => { for (let i = 1; i + 1 < points.length; i++) { const t = [points[0], points[i], points[i + 1]], n = cross(sub(t[1], t[0]), sub(t[2], t[0])); s.tri(m, ...(dot(n, way) >= 0 ? t : [t[0], t[2], t[1]])); } };
const photo = (name) => `"${name}"`;

/** Notre-Dame de Miséricorde. `u` runs from the front to the choir, `v` to the left of someone looking at the front, both in meters. */
function cathedral() {
  const s = shape(), RED = "brick #a63c38", CREAM = "plaster #e6d9c2", ROOF = "roof #6e5450", SHEET = "roof #a5a29d", DARK = "glass #2d2a2a", TRIM = "paint #a8322f", BAND = 0.25;
  const P = (u, v, y) => [-24.8 + 0.968 * u - 0.25 * v, y, 7 - 0.25 * u - 0.968 * v], W = (u, v) => [0.968 * u - 0.25 * v, 0, -0.25 * u - 0.968 * v];
  /** A striped wall from `a` to `b`, given as [u, v]. `half(y)` narrows it to a gable, as a share of its length. */
  const wall = (a, b, y0, y1, way, share = () => 1) => { const at = (t, y) => { const k = 0.5 + (t - 0.5) * share(y); return P(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, y); }; for (let i = 0; y0 + i * BAND < y1 - 0.01; i++) { const p = y0 + i * BAND, q = min(y1, p + BAND); face(s, i % 2 ? RED : CREAM, [at(0, p), at(1, p), at(1, q), at(0, q)], way); } };
  /** An opening with a round top and a fan of red and cream stones around it, on the wall that runs from `a` in direction `d`. */
  const arch = (a, d, way, x, w, sill, spring, fan) => {
    const on = (dx, y, off) => P(a[0] + d[0] * (x + dx) + way[0] * off, a[1] + d[1] * (x + dx) + way[1] * off, y), r = w / 2, N = 14, W3 = W(...way), c = (k, R, off) => on(-R * cos((k / N) * PI), spring + R * sin((k / N) * PI), off);
    face(s, DARK, [on(-r, sill, 0.1), on(r, sill, 0.1), ...Array.from({ length: N + 1 }, (_, k) => c(N - k, r, 0.1))], W3);
    for (let k = 0; k < N; k++) face(s, k % 2 ? CREAM : RED, [c(k, r, 0.08), c(k + 1, r, 0.08), c(k + 1, r + fan, 0.08), c(k, r + fan, 0.08)], W3);
  };
  const slit = (a, d, way, x, w, y0, y1) => face(s, DARK, [[-w / 2, y0], [w / 2, y0], [w / 2, y1], [-w / 2, y1]].map(([dx, y]) => P(a[0] + d[0] * (x + dx) + way[0] * 0.09, a[1] + d[1] * (x + dx) + way[1] * 0.09, y)), W(...way));
  const block = (m, u, v, w, d, y0, y1, top = 1) => { const ring = (k, y) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => P(u + (i * w * k) / 2, v + (j * d * k) / 2, y)); s.skin(m, [ring(1, y0), ring(top, y1)], { base: true }); };
  const E = 8.75, G = 13.25, H = 8.5, L = 40.3, front = [-1, 0], left = [0, 1], right = [0, -1];
  // The nave, its gable and its roof.
  wall([0, -H], [0, H], 0, E, W(...front)); wall([0, -H], [0, H], E, G, W(...front), (y) => max(0, (G - y) / (G - E)));
  for (const f of [1, -1]) { const way = f > 0 ? left : right; wall([0, f * H], [L, f * H], 0, E, W(...way)); for (let i = 0; i < 7; i++) { const x = 3 + i * 3.7; if (f > 0 && x > 19 && x < 27) continue; arch([0, f * H], [1, 0], way, x, 1.9, 1.3, 3.1, 0.7); face(s, TRIM, [[-0.5, 5.6], [0.5, 5.6], [0.5, 6.9], [-0.5, 6.9]].map(([d, y]) => P(x + d, f * (H + 0.12), y)), W(...way)); } }
  wall([L, -H], [L, H], 0, E, W(1, 0));
  const O = H + 0.45, D = E - 0.2, R = G - 0.15;
  for (const f of [1, -1]) face(s, ROOF, [P(0.35, f * O, D), P(L + 0.4, f * O, D), P(L - 5, 0, R), P(0.35, 0, R)], [0, 1, 0]);
  face(s, ROOF, [P(L + 0.4, O, D), P(L + 0.4, -O, D), P(L - 5, 0, R)], [0, 1, 0]);
  s.bar("roof #b9b6b0", P(0.4, 0, R + 0.05), P(L - 5, 0, R + 0.05), 0.5, 0.12);
  for (const f of [1, -1]) { s.bar(TRIM, P(0.05, f * (H - 0.2), E + 0.15), P(0.05, 0, G + 0.12), 0.6, 0.35); block(RED, 0.1, f * (H + 0.05), 1, 1, 0, 9.5); for (let y = 0; y < 9.4; y += 0.5) block(CREAM, 0.1, f * (H + 0.05), 1.03, 1.03, y, y + 0.25); block(TRIM, 0.1, f * (H + 0.05), 1.15, 1.15, 9.5, 9.85); block(CREAM, 0.1, f * (H + 0.05), 0.9, 0.9, 9.85, 10.7, 0.45); }
  // The front: three doors, a statue's niche, an eight-sided window and small openings.
  arch([0, 0], left, front, 0, 1.9, 0, 1.9, 2); for (const x of [-6.3, 6.3]) arch([0, 0], left, front, x, 1.7, 0, 1.7, 0.75);
  { const ring = (r, off) => Array.from({ length: 8 }, (_, k) => P(-off, r * cos(((k + 0.5) / 4) * PI), 8 + r * sin(((k + 0.5) / 4) * PI))); face(s, CREAM, ring(1.2, 0.07), W(...front)); face(s, DARK, ring(1, 0.1), W(...front)); }
  slit([0, 0], left, front, 0, 0.75, 4.9, 6.4); block(CREAM, -0.2, 0, 0.3, 0.4, 5, 6.2); for (const [x, y] of [[-3.3, 6.1], [3.3, 6.1], [-3.3, 9.7], [3.3, 9.7]]) face(s, DARK, [[0, -0.32], [0.32, 0], [0, 0.32], [-0.32, 0]].map(([d, h]) => P(-0.1, x + d, y + h)), W(...front));
  [0.8, 0.8, 1.6, 0.8, 0.8].forEach((h, i) => slit([0, 0], left, front, (i - 2) * 1.2, 0.2, 10.6, 10.6 + h));
  s.bar(CREAM, P(0, 0, G), P(0, 0, G + 1.75), 0.32); s.bar(CREAM, P(0, -0.7, G + 1.15), P(0, 0.7, G + 1.15), 0.32);
  // The two arms, lower, under hipped roofs of metal sheets.
  for (const [v0, v1] of [[H, 19.6], [-H, -26.8]]) {
    const u0 = 29.2, u1 = L, e = 6, f = Math.sign(v0), a = 0.35, way = f > 0 ? left : right;
    wall([u0, v0], [u0, v1], 0, e, W(...front)); wall([u1, v0], [u1, v1], 0, e, W(1, 0)); wall([u0, v1], [u1, v1], 0, e, W(...way));
    const mid = (u0 + u1) / 2, top = 8.4, end = v1 - f * 5;
    face(s, SHEET, [P(u0 - a, v0, e), P(u0 - a, v1 + f * a, e), P(mid, end, top), P(mid, v0, top)], [0, 1, 0]); face(s, SHEET, [P(u1 + a, v0, e), P(u1 + a, v1 + f * a, e), P(mid, end, top), P(mid, v0, top)], [0, 1, 0]); face(s, SHEET, [P(u0 - a, v1 + f * a, e), P(u1 + a, v1 + f * a, e), P(mid, end, top)], [0, 1, 0]);
    const n = Math.round((Math.abs(v1 - v0) - 2) / 3.6); for (let i = 0; i < n; i++) arch([u0, v0 + f * (2.6 + i * 3.6)], left, front, 0, 1.7, 1, 2.7, 0.6);
  }
  // The bell tower, beside the nave on its left.
  { const u = 23, v = H + 2.75, T = 28;
    for (const [w, y0, y1] of [[5.3, 0, 10.5], [5.1, 10.5, 19], [4.9, 19, T]]) { const h = w / 2; for (const [a, b, way] of [[[u - h, v - h], [u - h, v + h], front], [[u + h, v - h], [u + h, v + h], [1, 0]], [[u - h, v + h], [u + h, v + h], left], [[u - h, v - h], [u + h, v - h], right]]) wall(a, b, y0, y1, W(...way)); block(CREAM, u, v, w + 0.12, w + 0.12, y1 - 0.25, y1); }
    for (const [way, d] of [[front, left], [left, [1, 0]], [[1, 0], left], [right, [1, 0]]]) for (const [y0, y1, w] of [[12.5, 15.2, 5.1], [21.3, 24, 4.9]]) for (const x of [-0.75, 0.75]) slit([u + (way[0] * w) / 2, v + (way[1] * w) / 2], d, way, x, 0.24, y0, y1);
    for (const [way, d] of [[front, left], [left, [1, 0]]]) { const a = [u + way[0] * 2.65, v + way[1] * 2.65]; arch(a, d, way, 0, 1.9, 0, 0.9, 0.9); slit(a, d, way, 0, 0.24, 6, 8.2); }
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) block(CREAM, u + x * 2.25, v + y * 2.25, 0.5, 0.5, T, T + 1.2);
    for (const f of [-1, 1]) for (let i = -3; i <= 3; i++) { block(CREAM, u + f * 2.3, v + i * 0.62, 0.2, 0.22, T, T + 1); block(CREAM, u + i * 0.62, v + f * 2.3, 0.22, 0.2, T, T + 1); }
    for (const f of [-1, 1]) { block(CREAM, u + f * 2.3, v, 0.3, 4.9, T + 0.95, T + 1.2); block(CREAM, u, v + f * 2.3, 4.9, 0.3, T + 0.95, T + 1.2); }
    block("concrete #9c968c", u, v, 2.4, 2.4, T, T + 3.7, 0.24); s.bar("concrete #8b857b", P(u, v, T + 3.6), P(u, v, T + 5.6), 0.28); s.bar("concrete #8b857b", P(u, v - 0.7, T + 4.85), P(u, v + 0.7, T + 4.85), 0.28);
  }
  return s;
}

/** A plain standing figure in a long robe, with its arms at its sides. It is nobody in particular, and copies no sculptor's work. `y` is its foot and `h` its height. */
function figure(s, m, y, h, n = 28) {
  const oval = (w, d, t, x = 0) => Array.from({ length: n }, (_, i) => { const a = (-i / n) * 2 * PI; return [x + w * h * cos(a), y + t * h, d * h * sin(a)]; }), body = (list) => s.skin(m, list.map((r) => oval(r[1], r[2], r[0], r[3])));
  body([[0, 0.125, 0.1], [0.02, 0.122, 0.098], [0.2, 0.104, 0.084], [0.4, 0.094, 0.076], [0.52, 0.09, 0.07], [0.6, 0.074, 0.056], [0.68, 0.084, 0.062], [0.75, 0.1, 0.064], [0.8, 0.104, 0.056], [0.825, 0.08, 0.046], [0.84, 0.036, 0.034], [0.875, 0.03, 0.03]]);
  body([[0.865, 0.022, 0.024], [0.88, 0.04, 0.043], [0.91, 0.05, 0.054], [0.945, 0.052, 0.057], [0.975, 0.042, 0.046], [0.993, 0.022, 0.024], [1, 0.004, 0.004]]);
  for (const f of [1, -1]) body([[0.4, 0.014, 0.016, 0.13 * f * h], [0.44, 0.02, 0.021, 0.131 * f * h], [0.55, 0.021, 0.022, 0.13 * f * h], [0.68, 0.025, 0.026, 0.121 * f * h], [0.77, 0.029, 0.03, 0.108 * f * h], [0.805, 0.024, 0.026, 0.1 * f * h], [0.815, 0.01, 0.012, 0.095 * f * h]]);
}
const lamp = (s, x, z, h = 7) => { s.skin("metal #565b5e", [round(0.12, 0, 8, x, z), round(0.07, h, 8, x, z)]); s.skin("lamp #f0e4c4", [round(0.14, h, 8, x, z), round(0.3, h + 0.25, 8, x, z), round(0.14, h + 0.6, 8, x, z)]); };

/** The figure stands in the paved square that OpenStreetMap draws, Place de l'Amazone. It gives the monument's place, size and color, and nothing of the sculptor's design. */
function amazon() {
  const s = shape(), up = (m, list, n = 48) => s.skin(m, list.map(([y, r]) => round(r, y, n)));
  // The square, a little lighter in its lanes, with a curb. [east, north] of the monument.
  const west = (n) => (n > -24 ? -46.5 : -46), PAVE = ["stone #c9bca3", "stone #bcae94"];
  for (let i = 0; i < 11; i++) { const n0 = -89 + i * 17, n1 = min(97, n0 + 17); s.box(PAVE[i % 2], 1.6, -(n0 + n1) / 2, 95.4, n1 - n0, 0, 0.12); }
  for (const x of [west(0), 49.6]) s.box("stone #e2dccd", x, -4, 0.5, 186, 0, 0.28); for (const z of [-97, 89]) if (z > 0) s.box("stone #e2dccd", 1.6, z, 95.4, 0.5, 0, 0.28);
  up("stone #d8cfbd", [[0.05, 17], [0.2, 17]]); up("stone #a99b82", [[0.2, 15.6], [0.24, 15.6]]);
  // Round steps up to the plinth.
  for (let i = 0; i < 5; i++) up(i % 2 ? "stone #c7bca8" : "stone #d6ccba", [[0.2, 10.5 - i * 0.7], [0.4 + i * 0.2, 10.5 - i * 0.7]]);
  up("ashlar #bdb29d", [[1.1, 6.6], [1.4, 6.6], [1.5, 6.2], [2.6, 6], [2.7, 6.4], [3, 6.4]]);
  figure(s, "metal #7a5836", 3, 30);
  for (const x of [-36, 40]) for (let n = -75; n <= 85; n += 32) lamp(s, x, -n);
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 4) * PI; s.box("lamp #f0e4c4", 13.6 * cos(a), 13.6 * sin(a), 0.6, 0.6, 0.2, 0.5); }
  return s;
}

/** The star with ten corners that OpenStreetMap draws, as [east, north] around its middle. */
const STAR = [[-22.5, -13.6], [-4.4, -10.1], [6, -25.2], [8.2, -7.7], [26.7, -1.2], [9.3, 5.2], [10.7, 25.1], [-2.3, 11.2], [-20.3, 16.2], [-11.3, 0.1]];
function star() {
  const s = shape(), RED = "paint #b8322c", PALE = "concrete #c25f56", ring = (k, y, tip = 0) => STAR.map(([x, n], i) => [x * k, y + (i % 2 ? 0 : tip), -n * k]);
  // The round plaza under the trees, with two steps at its edge, and a paved path to each inner corner of the star.
  for (const [r0, r1, h, m] of [[60, 58.6, 0.16, "stone #cfc4ae"], [58.6, 57.2, 0.32, "stone #ddd4c1"]]) s.skin(m, [round(r0, 0, 72), round(r0, h, 72), round(r1, h, 72), round(r1, 0, 72)], { cap: false });
  s.skin("stone #c4b79d", [round(33, 0, 60), round(33, 0.1, 60)]);
  STAR.forEach(([x, n], i) => { if (!(i % 2)) return; const d = Math.hypot(x, n), ux = x / d, uz = -n / d, w = 2.2, at = (r, f, y) => [ux * r - uz * w * f, y, uz * r + ux * w * f]; face(s, "stone #d3c8b2", [at(30, -1, 0.14), at(30, 1, 0.14), at(57.4, 1, 0.14), at(57.4, -1, 0.14)], [0, 1, 0]); for (const f of [1, -1]) lamp(s, ux * 44 - uz * 3.4 * f, uz * 44 + ux * 3.4 * f, 6); });
  s.skin(PALE, [ring(1.12, 0), ring(0.98, 0.7)]); s.skin(RED, [ring(0.95, 0.7), ring(0.95, 1.9)], { cap: false }); s.skin("concrete #cbbfae", [ring(0.94, 0.6), ring(0.94, 0.9)]);
  s.skin(RED, [ring(0.7, 4.6, 0.8), ring(0.82, 4.9, 0.9), ring(0.82, 5.9, 1.1)], { base: true });
  STAR.forEach(([x, n], i) => { for (const k of i % 2 ? [0.62] : [0.3, 0.52]) s.skin(RED, [round(0.2, 0.9, 8, x * k, -n * k), round(0.2, 5, 8, x * k, -n * k)]); });
  // Fluted red walls: thin upright ribs along the low wall and the roof's edge.
  STAR.forEach(([x, n], i) => { const [x2, n2] = STAR[(i + 1) % STAR.length], long = Math.hypot(x2 - x, n2 - n); for (const [k, y0, y1, step] of [[0.955, 0.75, 1.92, 1.1], [0.825, 4.95, 5.95, 1.1]]) { const c = Math.floor((long * k) / step); for (let j = 1; j < c; j++) { const t = j / c, px = (x + (x2 - x) * t) * k, pz = -(n + (n2 - n) * t) * k, tip = y0 > 3 ? (i % 2 ? t : 1 - t) : 0; s.bar("paint #9f2a25", [px, y0 + tip * 0.9, pz], [px, y1 + tip * 1.1, pz], 0.16); } } });
  s.box("plaster #e4ddd0", 0, 0, 7, 7, 0.9, 4.7); for (const [x, z, w, d] of [[0, 3.53, 1.4, 0.06], [0, -3.53, 1.4, 0.06], [3.53, 0, 0.06, 1.4], [-3.53, 0, 0.06, 1.4]]) s.box("paint #8f2a26", x, z, w, d, 0.95, 3.2);
  const pylon = [[0.9, 3.3], [6, 2.7], [12, 2.05], [20, 1.6], [31, 1.35]]; s.skin("stone #ddd5c6", pylon.map(([y, r]) => round(r * 1.3, y, 4)));
  for (let y = 7; y < 31; y += 1.5) { let i = 0; while (pylon[i + 1][0] < y) i++; const [p, q] = [pylon[i], pylon[i + 1]], r = (p[1] + ((q[1] - p[1]) * (y - p[0])) / (q[0] - p[0])) * 1.3 + 0.012; s.skin("stone #bfb6a5", [round(r, y, 4), round(r, y + 0.07, 4)]); }
  s.skin("stone #cdc4b3", [round(2.05, 30.7, 4), round(2.05, 31.2, 4)], { base: true });
  figure(s, "copper #6f7a5e", 31.2, 8.6, 18);
  return s;
}

/** Three round halls with slanted tops, joined by a curved front. The middles are of the arcs on OpenStreetMap. */
function congress() {
  const s = shape(), WHITE = "plaster #e8e3d8", PALE = "plaster #dcd5c7", WOOD = "stone #a58a6b", DARK = "paint #4c5357", N = 48;
  const hall = (x, n, r, high, toward) => { // `toward` is the compass direction of the low side.
    const a = (toward * PI) / 180, dx = sin(a), dn = cos(a), tilt = (k, p) => high - 1.6 * (1 + (p[0] - x) / (r * k) * dx + (-p[2] - n) / (r * k) * dn), at = (k, y) => round(r * k, 0, N, x, -n).map((p) => [p[0], y ?? tilt(k, p), p[2]]);
    const slope = (k, drop) => round(r * k, 0, N, x, -n).map((p) => [p[0], high - 1.6 - 1.6 * (((p[0] - x) * dx + (-p[2] - n) * dn) / (r * 0.82)) - drop, p[2]]);
    s.skin(PALE, [at(1.03, 0), at(1.03, 1.2)]); s.skin(WHITE, [at(1, 1.2), slope(0.82, 0), slope(0.77, 0), slope(0.75, 0.5)]);
    s.skin("paint #8a5a48", [slope(0.48, 0.45), slope(0.48, -0.1), slope(0.43, -0.1)], { cap: false }); s.skin("metal #8a7750", [slope(0.43, 0.2), slope(0.42, 0.15)]);
    // Openings low in the wall, in groups, lying on its slope.
    const on = (i, y) => { const g = (i / N) * 2 * PI, x0 = x + r * cos(g), n0 = n + r * sin(g), rim = high - 1.6 - 1.6 * ((r * 0.82 * cos(g) * dx + r * 0.82 * sin(g) * dn) / (r * 0.82)), k = 1 - (0.18 * (y - 1.2)) / (rim - 1.2) + 0.008; return [x + (x0 - x) * k, y, -(n + (n0 - n) * k)]; };
    for (let i = 0; i < N; i++) if (i % 6 < 4) s.quad(DARK, on(i + 0.08, 2.1), on(i + 0.92, 2.1), on(i + 0.92, 3.7), on(i + 0.08, 3.7));
    for (let i = 0; i < N; i++) s.tri(DARK, on(i + 0.15, 6.3), on(i + 0.85, 6.3), on(i + 0.5, 7.2));
  };
  const C = [6.348202, 2.404802], K = 111320 * cos((C[0] * PI) / 180), spot = (lat, lon, e = 0, n = 0) => [(lon - C[1]) * K + e, (lat - C[0]) * 110574 + n];
  const west = spot(6.348372, 2.404452, 3.5, -3), east = spot(6.348323, 2.405698, -2.5, 0.6), south = spot(6.347666, 2.405083, -1, 10), mid = spot(6.34825, 2.40502, 1.5, 15.4);
  hall(...west, 14.5, 13, 45); hall(...east, 14.2, 13, 315); hall(...south, 25.5, 15.5, 0);
  // The building between the halls: straight wings, and a forecourt cut out of its front in a half circle, under a thin roof on tall posts.
  const arc = (r, n) => Array.from({ length: n + 1 }, (_, i) => { const a = PI + (i / n) * PI; return [mid[0] + r * cos(a), mid[1] + r * sin(a)]; });
  const body = (m, r, y0, y1) => {
    const p = [[-23, 25], ...arc(r, 40).map(([x, n]) => [x, n]), [86, 26], [85.3, 3.3], [48.8, -31.7], [6.8, -39], [-33.2, 1.5]], q = [p[0], [mid[0] - r, 25], ...p.slice(1, 42), [mid[0] + r, 25], ...p.slice(42)].reverse(), flat = q.map(([x, n]) => new Vector2(x, n)), up = ([x, n], y) => [x, y, -n], turn = ShapeUtils.area(flat) > 0 ? q : [...q].reverse();
    turn.forEach((a, i) => { const b = turn[(i + 1) % turn.length]; s.quad(m, up(a, y0), up(b, y0), up(b, y1), up(a, y1)); });
    for (const t of ShapeUtils.triangulateShape(turn.map(([x, n]) => new Vector2(x, n)), [])) { const three = t.map((i) => turn[i]); face(s, m, three.map((c) => up(c, y1)), [0, 1, 0]); face(s, m, three.map((c) => up(c, y0)), [0, -1, 0]); }
  };
  body(PALE, 21.5, 0, 1.2); body(WHITE, 27.5, 1.2, 7.6); body(WHITE, 22, 7.6, 8.7);
  const inside = (i, n, r, y) => { const a = PI + (i / n) * PI; return [mid[0] + r * cos(a), y, -(mid[1] + r * sin(a))]; };
  for (let i = 0; i <= 14; i++) { const p = inside(i + 0.5, 15, 23.6, 0); s.skin(WOOD, [round(0.45, 1.2, 8, p[0], p[2]), round(0.45, 7.6, 8, p[0], p[2])]); }
  // Its wall: dark doors below, and a grid of small openings above.
  const hole = (i, n, y0, y1) => face(s, DARK, [inside(i + 0.14, n, 27.4, y0), inside(i + 0.86, n, 27.4, y0), inside(i + 0.86, n, 27.4, y1), inside(i + 0.14, n, 27.4, y1)], (([x, , z]) => [mid[0] - x, 0, -mid[1] - z])(inside(i + 0.5, n, 27.4, 0)));
  for (let i = 1; i < 29; i++) hole(i, 30, 1.3, 3.7); for (let i = 3; i < 87; i++) for (const y of [4.5, 5.45, 6.4]) hole(i, 90, y, y + 0.65);
  return s;
}

/** An open bowl around the running track, with a main stand on the west side and four floodlights. */
function stadium() {
  const s = shape(), CLAY = "concrete #b98468", PALE = "concrete #d8cbb8", YELLOW = "paint #d5a63a", REDS = "paint #b8493a", GREEN = "paint #3f8058", STEEL = "metal #a9adb0", N = 32, HALF = 46;
  const oval = (r, y) => [...Array.from({ length: N + 1 }, (_, i) => { const a = (i / N) * PI; return [r * cos(a), y, -HALF - r * sin(a)]; }), ...Array.from({ length: N + 1 }, (_, i) => { const a = PI + (i / N) * PI; return [r * cos(a), y, HALF - r * sin(a)]; })];
  const band = (color, r0, y0, r1, y1, way) => { const a = oval(r0, y0), b = oval(r1, y1); a.forEach((p, i) => { const j = (i + 1) % a.length, x = (p[0] + a[j][0]) / 2, z = (p[2] + a[j][2]) / 2, c = typeof color === "function" ? color(x, z) : color, out = [x, 0, z - Math.sign(z) * min(HALF, Math.abs(z))]; face(s, c, [p, a[j], b[j], b[i]], way === 0 ? [0, 1, 0] : out.map((v) => v * way)); }); };
  s.skin("stone #a8573f", [oval(42, 0), oval(42, 0.25)]); s.skin("stone #6c9450", [oval(32.5, 0.2), oval(32.5, 0.32)]);
  band(PALE, 47, 0, 47, 2.2, -1);
  const ROWS = 14; for (let i = 0; i < ROWS; i++) { const r = 47 + i * 1.5, y = 2.2 + i * 0.5, seat = (x, z) => (z < -HALF && x < 0 ? GREEN : i < 5 ? REDS : YELLOW); band(seat, r, y, r + 1.5, y, 0); band(PALE, r + 1.5, y, r + 1.5, y + 0.5, -1); }
  band(CLAY, 68, 9.2, 69, 9.2, 0); band(CLAY, 69, 7.8, 69, 9.2, 1); band(CLAY, 62.5, 6, 69, 7.8, 1); band("plaster #c9a78c", 62.5, 0, 62.5, 6, 1);
  for (const f of [1, -1]) for (let i = 0; i <= 22; i++) { const a = (i / 22) * PI, x = cos(a), z = -f * sin(a), c = -f * HALF; s.bar(CLAY, [62.5 * x, 0, c + 62.5 * z], [68.4 * x, 8, c + 68.4 * z], 0.7, 1.4); }
  for (let i = 0; i <= 10; i++) { const z = -HALF + i * 9.2; for (const f of [1, -1]) s.bar(CLAY, [f * 62.5, 0, z], [f * 68.4, 8, z], 0.7, 1.4); }
  // The main stand.
  s.box("plaster #c9a78c", -67, 0, 12, 84, 0, 12.6); for (let i = 0; i < 56; i++) s.box(CLAY, -73.3, -41.2 + i * 1.5, 0.6, 0.5, 2, 9.6); s.box(PALE, -73.3, 0, 0.7, 84, 9.6, 10.2); s.box("glass #4a5257", -73.05, 0, 0.12, 80, 10.8, 12); s.box(CLAY, -65, 0, 20, 88, 13.2, 14.2); s.box("glass #4a5257", -61, 0, 0.3, 78, 9.8, 12.4);
  for (let i = 0; i <= 8; i++) s.box(PALE, -57, -42 + i * 10.5, 0.5, 0.5, 9, 13.2);
  for (const [x, z] of [[-68, -92], [-68, 92], [68, -92], [68, 92]]) {
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) s.bar(STEEL, [x + i * 1.6, 0, z + j * 1.6], [x + i * 1.3, 32, z + j * 1.3], 0.32); for (let y = 4; y <= 32; y += 4) for (const f of [-1, 1]) { s.bar(STEEL, [x - 1.5, y, z + f * 1.5], [x + 1.5, y, z + f * 1.5], 0.2); s.bar(STEEL, [x + f * 1.5, y, z - 1.5], [x + f * 1.5, y, z + 1.5], 0.2); }
    s.box(STEEL, x, z, 5, 5, 32, 32.4); for (let r = 0; r < 4; r++) { s.bar(STEEL, [x - 3, 33.2 + r * 1.4, z], [x + 3, 33.2 + r * 1.4, z], 0.25); for (let i = -2; i <= 2; i++) s.box("lamp #e9e5d6", x + i * 1.25, z, 0.8, 0.8, 33.2 + r * 1.4, 34 + r * 1.4); }
  }
  return s;
}

/** Outlines from OpenStreetMap, as [lat, lon], turned into [east, north] in meters around a spot. */
const MAP = JSON.parse(readFileSync(new URL("cotonou-outlines.json", import.meta.url), "utf8"));
const from = (lat, lon) => { const k = 111320 * cos((lat * PI) / 180); return (line) => line.map(([a, b]) => [(b - lon) * k, (a - lat) * 111320]); };
const ringOf = (line) => { const l = line.length > 1 && Math.hypot(line[0][0] - line.at(-1)[0], line[0][1] - line.at(-1)[1]) < 0.3 ? line.slice(0, -1) : line; return ShapeUtils.area(l.map(([x, n]) => new Vector2(x, n))) > 0 ? l : [...l].reverse(); };
const at3 = ([x, n], y) => [x, y, -n];
/** Walls and a flat top over an outline of any shape. */
function block(s, wall, top, line, y0, y1, under = false) {
  const l = ringOf(line), flat = ShapeUtils.triangulateShape(l.map(([x, n]) => new Vector2(x, n)), []);
  if (wall) l.forEach((a, i) => { const b = l[(i + 1) % l.length]; s.quad(wall, at3(a, y0), at3(b, y0), at3(b, y1), at3(a, y1)); });
  for (const t of flat) { face(s, top, t.map((i) => at3(l[i], y1)), [0, 1, 0]); if (under) face(s, top, t.map((i) => at3(l[i], y0)), [0, -1, 0]); }
}
/** The outline moved in by `d` meters, for corners that are close to square. */
const inset = (line, d) => { const l = ringOf(line), n = l.length; return l.map((p, i) => { const a = l[(i + n - 1) % n], b = l[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), n1 = [-u[1] / lu, u[0] / lu], n2 = [-v[1] / lv, v[0] / lv], k = 1 + n1[0] * n2[0] + n1[1] * n2[1]; return k < 0.35 ? [p[0] + n1[0] * d, p[1] + n1[1] * d] : [p[0] + ((n1[0] + n2[0]) * d) / k, p[1] + ((n1[1] + n2[1]) * d) / k]; }); };
/** Openings along every wall of an outline, `step` apart. */
function openings(s, m, line, y0, y1, step, wide, off = 0.06, least = 3) {
  const l = ringOf(line); l.forEach((a, i) => { const b = l[(i + 1) % l.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor((len - 0.8) / step); if (len < least || n < 1) return; const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], o = [u[1] * off, -u[0] * off]; for (let k = 0; k < n; k++) { const c = len / 2 + (k - (n - 1) / 2) * step, P = (t, y) => at3([a[0] + u[0] * t + o[0], a[1] + u[1] * t + o[1]], y); s.quad(m, P(c - wide / 2, y0), P(c + wide / 2, y0), P(c + wide / 2, y1), P(c - wide / 2, y1)); } });
}
/** A flat strip along a line, for a runway or taxiway. */
const strip = (s, m, line, wide, y) => { for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.2) continue; const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], o = [(-u[1] * wide) / 2, (u[0] * wide) / 2], e = i + 2 < line.length ? wide * 0.12 : 0; face(s, m, [at3([a[0] + o[0], a[1] + o[1]], y), at3([a[0] - o[0], a[1] - o[1]], y), at3([b[0] - o[0] + u[0] * e, b[1] - o[1] + u[1] * e], y), at3([b[0] + o[0] + u[0] * e, b[1] + o[1] + u[1] * e], y)], [0, 1, 0]); } };

/** The ten office buildings of the ministries, each with a ground floor and five more, and the lower building with the car park. */
function ministries() {
  const s = shape(), STONE = "ashlar #d3cdc0", ROOF = "stone #c3bdb0", GLASS = "glass #35525a", DARK = "stone #6f675c", p = from(6.351138, 2.404572), F = 3.75, G = 4.2;
  const all = MAP.ministry.map(p); block(s, null, "stone #6f8f50", p(MAP.campus[0]), 0, 0.12); for (const n of [36.7, -36.7]) s.box("stone #cfc8b9", 11, -n, 178, 80, 0, 0.2);
  for (const l of all) {
    block(s, GLASS, DARK, inset(l, 1.6), 0, G + 5 * F);
    for (let i = 0; i < 5; i++) block(s, STONE, STONE, inset(l, i % 2 ? 0.5 : 0), G + i * F - 0.4, G + i * F + 1.35, true);
    openings(s, "metal #4b5557", inset(l, 1.6), 0.2, G - 0.6, 3, 0.35, 0.05);
  }
  // A thick flat roof runs over each row, across the gaps between its buildings.
  for (const south of [true, false]) { const row = all.filter((l) => l[0][1] < 0 === south).flat(), x = row.map((q) => q[0]), n = row.map((q) => q[1]), [w, e, a, b] = [min(...x) - 1.5, max(...x) + 1.5, min(...n), max(...n)], T = G + 5 * F; const edge = south ? [a - 2.5, a + 17] : [b - 17, b + 2.5]; block(s, STONE, ROOF, [[w, edge[0]], [e, edge[0]], [e, edge[1]], [w, edge[1]]], T, T + 1.9, true); for (const l of all.filter((l) => l[0][1] < 0 === south)) block(s, STONE, ROOF, inset(l, 0.8), T, T + 1.2, true); }
  const car = p(MAP.parking[0]); block(s, "concrete #a49b8d", ROOF, inset(car, 1), 0, 15); block(s, "metal #dfe0dc", "metal #e4e4df", inset(car, -1.2), 15.2, 15.9, true); for (let i = 0; i < 4; i++) block(s, STONE, STONE, car, i * 3.7 + (i ? -0.3 : 0), i * 3.7 + 1.1, true); openings(s, GLASS, inset(car, 1), 12.3, 14.4, 3.4, 2.9);
  return s;
}

/** Erevan: a long, low shop with orange walls, a paved car park and a round sign on a pole, without any brand's name. */
function erevan() {
  const s = shape(), ORANGE = "plaster #b9472b", DEEP = "plaster #9d3a24", GLASS = "glass #37484a", l = from(6.348944, 2.386937)(MAP.erevan[0]);
  block(s, ORANGE, "roof #b7b3ab", l, 0, 8.6); block(s, DEEP, "roof #a7a39b", inset(l, 0.9), 8.4, 8.75);
  openings(s, GLASS, l, 0.5, 4.6, 5.2, 3.6, 0.07, 12); openings(s, DEEP, l, 7.7, 8.1, 5.2, 5.1, 0.05, 12);
  const south = min(...l.map((q) => q[1])); for (let i = 0; i < 9; i++) s.box("glass #3c5458", 12 + i * 2.4, -(south - 0.9), 2.2, 1.8, 0, 4.4); s.box(ORANGE, 21.6, -(south - 1.6), 25, 3.6, 4.4, 5.6);
  s.skin("metal #575d5f", [round(0.45, 0, 12, -45, -(south - 24)), round(0.45, 11, 12, -45, -(south - 24))]); s.skin("paint #e9e8e2", [round(2.6, 11, 28, -45, -(south - 24)), round(2.8, 14.4, 28, -45, -(south - 24))], { base: true });
  return s;
}

/** The airport's runway, taxiways and apron as OpenStreetMap draws them. A model reaches at most 500 m, so the field is cut into pieces that meet. */
const TAR = "stone #5b5a5b", PAVE = "stone #6d6a66", WHITE = "paint #e8e6df", YELLOW = "paint #d6b23c";
/** The parts of a line that lie between `d0` and `d1` meters along it. */
const cutLine = (line, d0, d1) => { const out = []; let d = 0; for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), t0 = max(0, (d0 - d) / len), t1 = min(1, (d1 - d) / len); if (t1 > t0) { const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; if (!out.length) out.push(at(t0)); out.push(at(t1)); } d += len; } return out; };
const RUN = (() => { const r = MAP.runway[0], p = from(...r[0]), [[x0, n0], [x1, n1]] = [p([r[0]])[0], p([r.at(-1)])[0]]; return { len: Math.hypot(x1 - x0, n1 - n0) }; })();
/** The middle of a piece of the runway, from `t` 0 to 1 along it. */
const spotOn = (t) => { const r = MAP.runway[0]; return [r[0][0] + (r.at(-1)[0] - r[0][0]) * t, r[0][1] + (r.at(-1)[1] - r[0][1]) * t].map((v) => +v.toFixed(6)); };
const runway = (piece) => () => {
  const s = shape(), spot = spotOn((piece + 0.5) / 3), p = from(...spot), r = p(MAP.runway[0]), [a, b] = [r[0], r.at(-1)], len = RUN.len, u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], o = [-u[1], u[0]], lo = (piece * len) / 3, hi = ((piece + 1) * len) / 3;
  const on = (d, side) => [a[0] + u[0] * d + o[0] * side, a[1] + u[1] * d + o[1] * side], line = (d0, d1, side, wide) => { const [x, y] = [max(lo, d0), min(hi, d1)]; if (y > x) strip(s, WHITE, [on(x, side), on(y, side)], wide, 0.42); };
  strip(s, TAR, [on(lo, 0), on(hi, 0)], 45, 0.32); for (const side of [-21.6, 21.6]) line(0, len, side, 0.9); for (let d = 90; d + 30 < len - 90; d += 50) line(d, d + 30, 0, 0.9);
  for (const end of [0, 1]) { const both = (d0, d1, side, wide) => (end ? line(len - d1, len - d0, side, wide) : line(d0, d1, side, wide)); for (let i = 0; i < 6; i++) for (const side of [-1, 1]) both(6, 36, side * (2.6 + i * 3.4), 1.8); for (const side of [-9, 9]) both(400, 445, side, 7); }
  for (const i of piece === 0 ? [7, 8] : piece === 2 ? [6, 9] : []) { const l = p(MAP.taxi[i]); strip(s, PAVE, l, 20, 0.26); strip(s, YELLOW, l, 0.5, 0.36); }
  return s;
};
const FIELD = [6.35352, 2.38311];
function apron() {
  const s = shape(), p = from(...FIELD), near = (l) => l.every(([x, n]) => Math.abs(x) < 480 && Math.abs(n) < 480);
  for (const l of MAP.apron) block(s, null, PAVE, p(l), 0, 0.22);
  for (const i of [0, 1, 2, 3, 4, 5]) { const l = p(MAP.taxi[i]); if (!near(l)) continue; strip(s, PAVE, l, 20, 0.26); strip(s, YELLOW, l, 0.5, 0.36); }
  return s;
}
function terminal() {
  const s = shape(), WALL = "plaster #d0a284", ROOF = "roof #b9b4aa", GLASS = "glass #37454b", p = from(6.35317, 2.384837);
  MAP.terminal.forEach((l, i) => { const h = [9.5, 6.5, 7.5, 8, 9][i], q = p(l); block(s, WALL, ROOF, q, 0, h); openings(s, GLASS, q, 0.6, 4.4, 4.6, 3.7, 0.07, 5); if (h > 7) openings(s, GLASS, q, 5.3, 6.9, 4.6, 3.7, 0.07, 5); block(s, "plaster #bb8b6d", ROOF, inset(q, -0.35), h, h + 0.7, true); });
  for (const l of MAP.roof) { const q = p(l), [c, d] = [q[1], q.at(-2)]; block(s, "metal #d9d6cf", "metal #cfccc5", q, 5.4, 5.9, true); for (let i = 0; i <= 8; i++) { const x = c[0] + ((d[0] - c[0]) * i) / 8, n = c[1] + ((d[1] - c[1]) * i) / 8; s.skin("metal #8e9291", [round(0.22, 0, 10, x, -n), round(0.22, 5.4, 10, x, -n)]); } }
  for (const l of MAP.hangar) block(s, "metal #c3c5c2", "roof #a9aba8", p(l), 0, 11);
  return s;
}

/** The central bank's tower: pale stone piers with gold glass between them. */
function bank() {
  const s = shape(), STONE = "ashlar #ddd3bd", GOLD = "glass #b08a3a", DARK = "glass #6b5526", l = from(6.353473, 2.426703)(MAP.tower[0]), H = 62.4;
  block(s, STONE, "concrete #bdb5a4", l, 0, H); block(s, STONE, "concrete #aaa292", inset(l, 2.4), H, 64);
  // The wide middle of each face, floor by floor, and a narrow row of windows on both sides.
  const x = l.map((q) => q[0]), n = l.map((q) => q[1]), E = max(...x), W2 = min(...x), N = max(...n), S = min(...n);
  for (const [ax, sign] of [["x", 1], ["x", -1], ["n", 1], ["n", -1]]) {
    const edge = ax === "x" ? (sign > 0 ? E : W2) : sign > 0 ? N : S, mid = ax === "x" ? (N + S) / 2 : (E + W2) / 2, put = (m, c, w, y0, y1, out) => (ax === "x" ? s.box(m, edge + sign * (out / 2 - 0.05), -(mid + c), out, w, y0, y1) : s.box(m, mid + c, -(edge + sign * (out / 2 - 0.05)), w, out, y0, y1));
    for (let f = 0; f < 15; f++) { const y = 5 + f * 3.78; for (let i = -2; i <= 2; i++) put(GOLD, i * 1.7, 1.45, y, y + 3.2, 0.3); for (const c of [-7, 7]) put(DARK, c, 1.3, y + 0.5, y + 2.8, 0.3); }
    for (const c of [-9, -5.2, 5.2, 9]) put(STONE, c, 1.5, 0, H + 0.6, 0.7);
  }
  s.bar("metal #8d8f8e", [2, 64, 0], [2, 70, 0], 0.18);
  return s;
}

/** The church of Saint Michel: a pink front, a high nave between low aisles, and wide arms at the far end. */
function saintMichel() {
  const s = shape(), PINK = "plaster #d9bdc8", MINT = "plaster #cbd0bb", ROOF = "roof #a3906f", LOW = "roof #a79a80", DARK = "glass #3a4143", WHITE = "paint #ecebe6", F = [22, -25.5], d = [-0.61, 0.79], v = [-0.79, -0.61];
  const P = (a, b, y) => [F[0] + d[0] * a + v[0] * b, y, -(F[1] + d[1] * a + v[1] * b)], dir = (a, b) => [d[0] * a + v[0] * b, 0, -(d[1] * a + v[1] * b)];
  /** A hall under a ridged roof, from `a0` to `a1` along the nave and `b0` to `b1` across it. */
  const hall = (a0, a1, b0, b1, eave, ridge, along, wall, roof, front = wall) => {
    const m = along ? (b0 + b1) / 2 : (a0 + a1) / 2, e = 0.6;
    for (const [c, t, way] of [[b0, "b", -1], [b1, "b", 1]]) face(s, wall, [P(a0, c, 0), P(a1, c, 0), P(a1, c, eave), P(a0, c, eave)], dir(0, way)), void t; face(s, front, [P(a0, b0, 0), P(a0, b1, 0), P(a0, b1, eave), P(a0, b0, eave)], dir(-1, 0)); face(s, wall, [P(a1, b0, 0), P(a1, b1, 0), P(a1, b1, eave), P(a1, b0, eave)], dir(1, 0));
    if (along) { face(s, front, [P(a0, b0, eave), P(a0, b1, eave), P(a0, m, ridge)], dir(-1, 0)); face(s, wall, [P(a1, b0, eave), P(a1, b1, eave), P(a1, m, ridge)], dir(1, 0)); for (const c of [b0 - e, b1 + e]) for (const up of [1, -1]) face(s, roof, [P(a0 - e, c, eave - 0.1), P(a1 + e, c, eave - 0.1), P(a1 + e, m, ridge + 0.15), P(a0 - e, m, ridge + 0.15)], [0, up, 0]); }
    else { for (const c of [a0 - e, a1 + e]) for (const up of [1, -1]) face(s, roof, [P(c, b0 - e, eave - 0.1), P(c, b1 + e, eave - 0.1), P(m, b1 - 5, ridge), P(m, b0 + 5, ridge)], [0, up, 0]); for (const [c, i] of [[b0 - e, b0 + 5], [b1 + e, b1 - 5]]) face(s, roof, [P(a0 - e, c, eave - 0.1), P(a1 + e, c, eave - 0.1), P(m, i, ridge)], [0, 1, 0]); }
  };
  hall(0, 30, -10.5, 10.5, 5, 6.4, true, MINT, LOW, PINK); hall(-0.05, 44, -6.6, 6.6, 9.6, 13, true, MINT, ROOF, PINK); hall(29, 44, -30, 29, 8.6, 12, false, MINT, ROOF); hall(44, 52, -8, 8, 7.6, 10.5, true, MINT, ROOF);
  const panel = (m, b, w, y0, y1) => face(s, m, [P(-0.14, b - w / 2, y0), P(-0.14, b + w / 2, y0), P(-0.14, b + w / 2, y1), P(-0.14, b - w / 2, y1)], dir(-1, 0));
  panel(WHITE, 0, 0.6, 8.4, 11.6); panel(WHITE, 0, 2, 10.3, 10.9); for (const b of [-8, -5, -1.6, 1.6, 5, 8]) panel(DARK, b, 2.2, 0, 2.9); for (const b of [-3, -2.4, 2.4, 3]) panel("paint #b56a86", b, 0.35, 5.4, 7.4);
  face(s, DARK, Array.from({ length: 20 }, (_, i) => P(-0.16, 0.95 * cos((i / 10) * PI), 6.5 + 0.95 * sin((i / 10) * PI))), dir(-1, 0)); { const c = [[-3.4, -4.8], [-3.4, 4.8], [0, 4.8], [0, -4.8]]; for (const y of [3.3, 3.6]) face(s, "concrete #c9c4b8", c.map(([a, b]) => P(a, b, y)), [0, y > 3.4 ? 1 : -1, 0]); face(s, "concrete #c9c4b8", [P(-3.4, -4.8, 3.3), P(-3.4, 4.8, 3.3), P(-3.4, 4.8, 3.6), P(-3.4, -4.8, 3.6)], dir(-1, 0)); for (const b of [-4.4, 4.4]) s.bar(PINK, P(-3.1, b, 0), P(-3.1, b, 3.3), 0.4); }
  for (const f of [1, -1]) for (let i = 0; i < 5; i++) { const b = f * (13.4 + i * 3.4), r = 1.25, ring = Array.from({ length: 13 }, (_, k) => P(28.9, b + r * cos((k / 12) * PI), 2 + r * sin((k / 12) * PI))); face(s, DARK, [P(28.9, b - r, 0.8), P(28.9, b + r, 0.8), ...ring], dir(-1, 0)); }
  return s;
}

const CREDIT = "Drawn in code by site/scripts/art/cotonou.mjs. The place and outline are from OpenStreetMap.", list = {
  cathedral: [cathedral, "w443576927", "Notre-Dame de Miséricorde", "6.356368, 2.439196", `${CREDIT} No height is published. The bell tower of about 34 m, the nave of about 13 m, the windows and the colors are estimated from ${photo("Cathédrale Notre-Dame-de-Miséricorde de Cotonou, Bénin 07.jpg")}, ${photo("... 08.jpg")} and ${photo("... 15.jpg")} by Rachad sanoussi and ${photo("Cathédrale Notre-Dame de Cotonou.jpg")} by Saliousoft, all CC BY-SA 4.0 on Wikimedia Commons. The tower's exact spot beside the nave is estimated too.`],
  amazon: [amazon, "n10769040405", "Amazon Monument", "6.34895, 2.40755", `${CREDIT} The statue is 30 m tall without its plinth, as the government says at https://www.gouv.bj/monument/monument-amazone/. It is a plain figure on purpose, because recent sculptures can't be copied. The paved square around it is from OpenStreetMap, and the plinth of 3 m, the steps and the lamps are estimated.`, undefined, true],
  star: [star, "w520665863", "Étoile Rouge", "6.371454, 2.409818", `${CREDIT} No height is published. The pylon of about 31 m and the figure of about 9 m are worked out from the size of the round island in ${photo("Place de Etoile rouge.jpg")}, and the rest, with the round plaza, is estimated from ${photo("Étoile rouge à Cotonou.jpg")} and ${photo("Une vue de l'Étoile rouge à Cotonou.jpg")}, all on Wikimedia Commons. The figure is plain on purpose, and keeps the overall height but not the pose.`, undefined, true],
  congress: [congress, "r11289109", "Palais des Congrès", "6.348202, 2.404802", `${CREDIT} No height is published. The halls of about 13 to 15 m and the front are estimated from ${photo("Palais Des Congres De Cotonou.jpg")}, ${photo("Palais des congrès Cotonou.jpg")} and ${photo("Palais des congrès de Cotonou Bénin 01.jpg")} on Wikimedia Commons, and kept simple on purpose.`, "r11289105,r11289106,r11289107,r11289108"],
  stadium: [stadium, "w1301709209", "Stade de l'Amitié", "6.38606, 2.37947", `${CREDIT} The map has the running track, and not the stands around it, so their width (kept inside the houses around them), the main stand on the west side, the heights and the floodlights are estimated from ${photo("Vue de face du stade Général Mathieu KéréKou à cotonou au Bénin.jpg")} and ${photo("Stade de l'amitié de Cotonou.jpg")} on Wikimedia Commons.`],
  ministries: [ministries, "w1475569326", "Cité Ministérielle", "6.351138, 2.404572", `${CREDIT} The government gives ten buildings with a ground floor and five more, at https://www.gouv.bj/article/2851/. About 25 m is estimated from that. Colors, roof and lawns were checked in ${photo("Tour cycliste du Bénin 2026 - Grand prix de Cotonou 90.jpg")} on Wikimedia Commons and the government's video at https://www.youtube.com/watch?v=em2SQpe10Rw. Kept simple on purpose.`, "w1475569327,w1475569328,w1475569329,w1475569330,w1475569331,w1475569332,w1475569333,w1475569334,w1475569335,w1475569336", false, true],
  erevan: [erevan, "w81766299", "Erevan", "6.348944, 2.386937", `${CREDIT} The map says eight floors, but photos show one tall floor, so about 9 m is estimated from ${photo("Centre commercial Erevan de Cotonou 01.jpg")} and ${photo("Centre commercial Erevan de Cotonou 06.jpg")} on Wikimedia Commons. The sign is left blank.`],
  airport: [terminal, "w273487965", "Cotonou Airport", "6.35317, 2.384837", `${CREDIT} No height is published, so all are estimated. The walls are from ${photo("Façade principale de l'aéroport international de Cotonou.jpg")} on Wikimedia Commons.`, "w1188157148,w1188158768,w1188158769,w771780936,w418135815,w418139766,w418139778", true, true],
  apron: [apron, "w273487959", "Cotonou Airport apron", FIELD.join(", "), `${CREDIT} The width of the taxiways is estimated.`, undefined, true, true],
  ...Object.fromEntries([["east", "w31820848"], ["middle", "w1188151234"], ["west", "w1188151254"]].map(([side, id], i) => [`runway-${side}`, [runway(i), id, `Cotonou Airport runway, ${side}`, spotOn((i + 0.5) / 3).join(", "), `${CREDIT} It is 45 m wide on the map. The markings are estimated.`, undefined, true, true]])),
  bank: [bank, "w822608986", "BCEAO Tower", "6.353473, 2.426703", `${CREDIT} It is 64 m tall and has 16 floors, as the Skyscraper Center says. The front is estimated from ${photo("BCEAO tower Cotonou, Benin.jpg")} on Wikimedia Commons, and kept simple on purpose.`],
  michel: [saintMichel, "w418393458", "Saint Michel Church", "6.366567, 2.427923", `${CREDIT} No height is published. About 13 m, the roofs and the colors are estimated from ${photo("Église Saint Michel Gbeto de Cotonou, Benin 01.jpg")} and ${photo("Église Saint Michel Gbeto de Cotonou, Benin 03.jpg")} on Wikimedia Commons.`],
};
for (const [file, [draw, id, name, at, notes, replaces, open, hollow]] of Object.entries(list)) {
  const s = draw(), path = join(out, `${file}.glb`); writeFileSync(path, glb(s));
  console.log(["npm", "run", "landmark", "--", "places/bj/cotonou", path, "--building", id, "--name", name, "--by", "Akotch", "--source", "https://www.openstreetmap.org/copyright", "--license", "ODbL-1.0", "--at", at, "--notes", notes, ...(replaces ? ["--replaces", replaces] : []), ...(open ? ["--open"] : []), ...(hollow ? ["--hollow"] : [])].map((a) => (/^[\w./:-]+$/.test(a) ? a : `'${a.replace(/'/g, `'\\''`)}'`)).join(" "));
}
