/**
 * Small, deterministic geometry helpers used by the demos on the page.
 * Same seed in, same picture out: no randomness at render time.
 */

export type Pt = [number, number];

/** Mulberry32 PRNG. */
export function rng(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Standard normal sample (Box–Muller). */
export function gauss(r: () => number) {
  let u = 0;
  let v = 0;
  while (u === 0) u = r();
  while (v === 0) v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/**
 * Total least squares line fit: minimises perpendicular distance, so vertical
 * and near-vertical edges fit as well as horizontal ones.
 */
export function fitLineTLS(pts: Pt[]) {
  const n = pts.length;
  let mx = 0;
  let my = 0;
  for (const [x, y] of pts) { mx += x; my += y; }
  mx /= n; my /= n;
  let sxx = 0; let syy = 0; let sxy = 0;
  for (const [x, y] of pts) {
    const dx = x - mx; const dy = y - my;
    sxx += dx * dx; syy += dy * dy; sxy += dx * dy;
  }
  const theta = 0.5 * Math.atan2(2 * sxy, sxx - syy);
  const dir: Pt = [Math.cos(theta), Math.sin(theta)];
  const nrm: Pt = [-dir[1], dir[0]];
  let t0 = Infinity; let t1 = -Infinity; let ss = 0;
  const res = pts.map(([x, y]) => {
    const t = (x - mx) * dir[0] + (y - my) * dir[1];
    if (t < t0) t0 = t;
    if (t > t1) t1 = t;
    const r = (x - mx) * nrm[0] + (y - my) * nrm[1];
    ss += r * r;
    return r;
  });
  return {
    cx: mx, cy: my, dir, nrm, res,
    start: [mx + dir[0] * t0, my + dir[1] * t0] as Pt,
    end: [mx + dir[0] * t1, my + dir[1] * t1] as Pt,
    rms: Math.sqrt(ss / n),
  };
}

/**
 * Pratt's algebraic circle fit (1987), solved with Newton's method as in Chernov's
 * reference implementation. Non-iterative in spirit, stable, and needs no initial guess.
 */
export function fitCirclePratt(pts: Pt[]) {
  const n = pts.length;
  let mx = 0; let my = 0;
  for (const [x, y] of pts) { mx += x; my += y; }
  mx /= n; my /= n;
  let Mxx = 0; let Myy = 0; let Mxy = 0; let Mxz = 0; let Myz = 0; let Mzz = 0;
  for (const [x0, y0] of pts) {
    const x = x0 - mx; const y = y0 - my; const z = x * x + y * y;
    Mxy += x * y; Mxx += x * x; Myy += y * y; Mxz += x * z; Myz += y * z; Mzz += z * z;
  }
  Mxx /= n; Myy /= n; Mxy /= n; Mxz /= n; Myz /= n; Mzz /= n;
  const Mz = Mxx + Myy;
  const covXY = Mxx * Myy - Mxy * Mxy;
  const Mxz2 = Mxz * Mxz; const Myz2 = Myz * Myz;
  const A2 = 4 * covXY - 3 * Mz * Mz - Mzz;
  const A1 = Mzz * Mz + 4 * covXY * Mz - Mxz2 - Myz2 - Mz * Mz * Mz;
  const A0 = Mxz2 * Myy + Myz2 * Mxx - Mzz * covXY - 2 * Mxz * Myz * Mxy + Mz * Mz * covXY;
  const A22 = A2 + A2;
  let xnew = 0; let ynew = 1e20;
  for (let i = 0; i < 20; i++) {
    const yold = ynew;
    ynew = A0 + xnew * (A1 + xnew * (A2 + 4 * xnew * xnew));
    if (Math.abs(ynew) > Math.abs(yold)) { xnew = 0; break; }
    const Dy = A1 + xnew * (A22 + 16 * xnew * xnew);
    const xold = xnew;
    xnew = xold - ynew / Dy;
    if (Math.abs((xnew - xold) / xnew) < 1e-12) break;
    if (xnew < 0) xnew = 0;
  }
  const det = xnew * xnew - xnew * Mz + covXY;
  const cx = (Mxz * (Myy - xnew) - Myz * Mxy) / det / 2;
  const cy = (Myz * (Mxx - xnew) - Mxz * Mxy) / det / 2;
  const r = Math.sqrt(cx * cx + cy * cy + Mz + 2 * xnew);
  let ss = 0;
  for (const [x, y] of pts) {
    const d = Math.hypot(x - (cx + mx), y - (cy + my)) - r;
    ss += d * d;
  }
  return { cx: cx + mx, cy: cy + my, r, rms: Math.sqrt(ss / n) };
}

/** Points scattered around a straight stroke, like ink pixels on a scanned edge. */
export function noisyLine(a: Pt, b: Pt, count: number, sigma: number, seed: number): Pt[] {
  const r = rng(seed);
  const dx = b[0] - a[0]; const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len; const ny = dx / len;
  const wobble = r() * Math.PI * 2;
  return Array.from({ length: count }, (_, i) => {
    const t = (i + r() * 0.8) / count;
    const off = gauss(r) * sigma + Math.sin(t * Math.PI * 2 + wobble) * sigma * 0.9;
    return [a[0] + dx * t + nx * off, a[1] + dy * t + ny * off] as Pt;
  });
}

/** Points scattered around a circular stroke, with optional gaps where the ink broke up. */
export function noisyArc(cx: number, cy: number, r: number, a0: number, a1: number, count: number, sigma: number, seed: number, gaps: Array<[number, number]> = []): Pt[] {
  const rand = rng(seed);
  const pts: Pt[] = [];
  for (let i = 0; i < count; i++) {
    const deg = a0 + ((a1 - a0) * (i + rand() * 0.8)) / count;
    const norm = ((deg % 360) + 360) % 360;
    if (gaps.some(([g0, g1]) => norm >= g0 && norm <= g1)) continue;
    const rr = r + gauss(rand) * sigma;
    const rad = (deg * Math.PI) / 180;
    pts.push([cx + rr * Math.cos(rad), cy + rr * Math.sin(rad)]);
  }
  return pts;
}

/**
 * What a raster auto-tracer hands back for a scanned circle: one jittery polyline of
 * `segments` straight pieces, broken where the ink is faint, plus traced stain blobs.
 */
export function tracerSoup(cx: number, cy: number, r: number, segments = 48, seed = 11) {
  const rand = rng(seed);
  const breaks = new Set([9, 10, 27, 41]);
  const runs: Pt[][] = [];
  let run: Pt[] = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2 + (rand() - 0.5) * 0.05;
    const rr = r + gauss(rand) * 1.4 + Math.sin(i * 1.7) * 0.9;
    const p: Pt = [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
    if (breaks.has(i)) {
      if (run.length > 1) runs.push(run);
      run = [p];
      continue;
    }
    run.push(p);
  }
  if (run.length > 1) runs.push(run);
  const blob = (bx: number, by: number, br: number, k: number): Pt[] =>
    Array.from({ length: k + 1 }, (_, i) => {
      const a = (i / k) * Math.PI * 2;
      const rr = br * (0.72 + rand() * 0.5);
      return [bx + rr * Math.cos(a), by + rr * Math.sin(a)] as Pt;
    });
  const stains = [blob(cx - r * 0.34, cy - r * 0.22, r * 0.07, 9), blob(cx + r * 0.42, cy + r * 0.3, r * 0.05, 7), blob(cx + r * 1.08, cy - r * 0.55, r * 0.06, 8)];
  return { runs, stains, segments };
}

export const polyPath = (pts: Pt[], close = false) =>
  pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join('') + (close ? 'Z' : '');
