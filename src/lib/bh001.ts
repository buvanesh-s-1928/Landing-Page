/**
 * BH-001 bearing housing: the rebuilt 2D drawing as real geometry (LINE / ARC / CIRCLE),
 * traced from the ZAiFi CAD output for the BH-001 scan.
 *
 * Coordinates are in the output image's pixel space. The sheet crop starts at (22, 8),
 * so every consumer renders inside `translate(-22 -8)` on a 958 × 1412 viewBox.
 * Angles are degrees in screen space (y down): an arc runs a0 → a1 with a1 > a0,
 * which is clockwise on screen. `rev` draws it the other way (for pen-continuous replay).
 *
 * TODO (optional): swap in the engine's own layered SVG export for a 1:1 file.
 */

export const SHEET = { w: 958, h: 1412, ox: 22, oy: 8 } as const;

export type Layer = 'object' | 'thin' | 'hidden' | 'center' | 'dim' | 'hatch' | 'border';
export type View = 'front' | 'top' | 'section' | 'sheet';

interface Base {
  id: string;
  layer: Layer;
  view: View;
  /** Nominal value shown when inspected, e.g. "R 50.000". */
  info?: string;
}
export interface LineE extends Base { t: 'line'; x1: number; y1: number; x2: number; y2: number }
export interface ArcE extends Base { t: 'arc'; cx: number; cy: number; r: number; a0: number; a1: number; rev?: boolean }
export interface CircleE extends Base { t: 'circle'; cx: number; cy: number; r: number }
export interface ArrowE { t: 'arrow'; id: string; layer: 'dim'; view: View; x: number; y: number; dx: number; dy: number }
export interface TextE {
  t: 'text';
  id: string;
  layer: 'dimtext' | 'label' | 'note';
  view: View;
  x: number;
  y: number;
  s: string;
  size: number;
  anchor?: 'start' | 'middle' | 'end';
  weight?: number;
}
export type Geo = LineE | ArcE | CircleE;

let seq = 0;
const id = (v: View) => `${v[0]}${(seq++).toString(36)}`;

const L = (view: View, layer: Layer, x1: number, y1: number, x2: number, y2: number, info?: string): LineE =>
  ({ t: 'line', id: id(view), view, layer, x1, y1, x2, y2, info });
const A = (view: View, layer: Layer, cx: number, cy: number, r: number, a0: number, a1: number, opts: { rev?: boolean; info?: string } = {}): ArcE =>
  ({ t: 'arc', id: id(view), view, layer, cx, cy, r, a0, a1, rev: opts.rev, info: opts.info });
const C = (view: View, layer: Layer, cx: number, cy: number, r: number, info?: string): CircleE =>
  ({ t: 'circle', id: id(view), view, layer, cx, cy, r, info });
const AR = (view: View, x: number, y: number, dx: number, dy: number): ArrowE => {
  const m = Math.hypot(dx, dy) || 1;
  return { t: 'arrow', id: id(view), layer: 'dim', view, x, y, dx: dx / m, dy: dy / m };
};
const T = (view: View, layer: TextE['layer'], x: number, y: number, s: string, size: number, anchor: TextE['anchor'] = 'middle', weight = 700): TextE =>
  ({ t: 'text', id: id(view), view, layer, x, y, s, size, anchor, weight });

/* ------------------------------------------------------------------ FRONT VIEW */
const front: Geo[] = [
  // outer contour, pen-continuous and clockwise from the bottom-left corner
  L('front', 'object', 174, 516, 174, 466),
  A('front', 'object', 179, 466, 5, 180, 270),
  L('front', 'object', 179, 461, 268.5, 461),
  A('front', 'object', 268.5, 447, 14, 0, 90, { rev: true, info: 'Fillet' }),
  L('front', 'object', 282.5, 447, 282.5, 358),
  A('front', 'object', 428.25, 358, 145.75, 180, 360, { info: 'R 50.000' }),
  L('front', 'object', 574, 358, 574, 447),
  A('front', 'object', 588, 447, 14, 90, 180, { rev: true, info: 'Fillet' }),
  L('front', 'object', 588, 461, 678, 461),
  A('front', 'object', 678, 466, 5, 270, 360),
  L('front', 'object', 683, 466, 683, 516),
  L('front', 'object', 683, 516, 174, 516, 'L 140.000'),
  // bore
  C('front', 'object', 428.5, 357.5, 91.5, 'Ø 50.000'),
  A('front', 'thin', 428.5, 357.5, 102, 104.5, 434.7),
  L('front', 'thin', 282.5, 461, 574, 461),
  // hidden: the two Ø14 through-holes
  L('front', 'hidden', 202.5, 461, 202.5, 516),
  L('front', 'hidden', 253.5, 461, 253.5, 516),
  L('front', 'hidden', 602, 461, 602, 516),
  L('front', 'hidden', 653, 461, 653, 516),
  // center lines
  L('front', 'center', 260, 357.5, 595, 357.5),
  L('front', 'center', 428.5, 186, 428.5, 530),
  L('front', 'center', 228, 442.5, 228, 530),
  L('front', 'center', 628.5, 442.5, 628.5, 530),
];

/* -------------------------------------------------------------------- TOP VIEW */
const top: Geo[] = [
  // base outline, R corners
  L('top', 'object', 181.5, 686.5, 675, 686.5),
  A('top', 'object', 675, 694.5, 8, 270, 360),
  L('top', 'object', 683, 694.5, 683, 897),
  A('top', 'object', 675, 897, 8, 0, 90),
  L('top', 'object', 675, 905, 181.5, 905),
  A('top', 'object', 181.5, 897, 8, 90, 180),
  L('top', 'object', 173.5, 897, 173.5, 694.5),
  A('top', 'object', 181.5, 694.5, 8, 180, 270),
  // body outline, R3 corners
  L('top', 'object', 291.5, 687, 565, 687),
  A('top', 'object', 565, 696, 9, 270, 360, { info: 'R 3.000' }),
  L('top', 'object', 574, 696, 574, 896),
  A('top', 'object', 565, 896, 9, 0, 90, { info: 'R 3.000' }),
  L('top', 'object', 565, 905, 291.5, 905),
  A('top', 'object', 291.5, 896, 9, 90, 180, { info: 'R 3.000' }),
  L('top', 'object', 282.5, 896, 282.5, 696),
  A('top', 'object', 291.5, 696, 9, 180, 270, { info: 'R 3.000' }),
  // through-holes
  C('top', 'object', 228, 795.5, 25.75, 'Ø 14.000'),
  C('top', 'object', 628.5, 795.5, 25.75, 'Ø 14.000'),
  // hidden bore edges
  L('top', 'hidden', 282.5, 723, 574, 723),
  L('top', 'hidden', 282.5, 868, 574, 868),
  L('top', 'hidden', 337.5, 687, 337.5, 905),
  L('top', 'hidden', 519, 687, 519, 905),
  // center lines
  L('top', 'center', 152.5, 795.5, 704, 795.5),
  L('top', 'center', 427.5, 664, 427.5, 926),
  L('top', 'center', 228, 757.5, 228, 834),
  L('top', 'center', 628.5, 757.5, 628.5, 834),
];

/* ---------------------------------------------------------------- SECTION A-A */
const section: Geo[] = [
  // upper boss
  A('section', 'object', 764.5, 657, 7, 180, 270),
  L('section', 'object', 764.5, 650, 878, 650),
  A('section', 'object', 878, 657, 7, 270, 360),
  L('section', 'object', 885, 657, 885, 711.5),
  L('section', 'object', 757.5, 711.5, 757.5, 657),
  L('section', 'object', 782.5, 650, 782.5, 711.5),
  L('section', 'object', 859, 650, 859, 711.5),
  // body
  A('section', 'object', 750, 716.5, 5, 180, 270),
  L('section', 'object', 750, 711.5, 893.5, 711.5),
  A('section', 'object', 893.5, 716.5, 5, 270, 360),
  L('section', 'object', 898.5, 716.5, 898.5, 876),
  L('section', 'object', 745, 876, 745, 716.5),
  L('section', 'thin', 750.5, 716.5, 750.5, 842.5),
  L('section', 'thin', 893, 716.5, 893, 842.5),
  L('section', 'object', 745, 842.5, 898.5, 842.5),
  // lower walls and foot
  L('section', 'object', 780, 842.5, 780, 905),
  L('section', 'object', 862.5, 842.5, 862.5, 905),
  A('section', 'object', 740, 876, 5, 0, 90),
  A('section', 'object', 740, 888, 7, 180, 270),
  L('section', 'object', 733, 888, 733, 898),
  A('section', 'object', 740, 898, 7, 90, 180),
  L('section', 'object', 740, 905, 901.5, 905),
  A('section', 'object', 901.5, 898, 7, 0, 90),
  L('section', 'object', 908.5, 898, 908.5, 888),
  A('section', 'object', 901.5, 888, 7, 270, 360),
  L('section', 'object', 901.5, 881, 903.5, 881),
  A('section', 'object', 903.5, 876, 5, 90, 180),
  // center lines
  L('section', 'center', 719, 778, 922.5, 778),
  L('section', 'center', 820.5, 630, 820.5, 922),
];

/** 45° section hatching, clipped to the cut walls. Phase is global so neighbouring regions line up. */
function hatch(rects: Array<[number, number, number, number]>, spacing = 9): LineE[] {
  const out: LineE[] = [];
  for (const [x0, y0, x1, y1] of rects) {
    const cMin = Math.ceil((x0 + y0) / spacing) * spacing;
    for (let c = cMin; c <= x1 + y1; c += spacing) {
      const xa = Math.max(x0, c - y1);
      const xb = Math.min(x1, c - y0);
      if (xb - xa > 0.8) out.push(L('section', 'hatch', xa, c - xa, xb, c - xb));
    }
  }
  return out;
}
const hatching = hatch([
  [758.5, 653, 781.5, 710.5],
  [860, 653, 884, 710.5],
  [746, 843.5, 779, 904],
  [735, 883, 746, 904],
  [863.5, 843.5, 897.5, 904],
  [897.5, 883, 907, 904],
]);

/* ----------------------------------------------------------------- DIMENSIONS */
const dimLines: LineE[] = [
  // front: 100
  L('front', 'dim', 228, 162, 628, 162), L('front', 'dim', 228, 152, 228, 437.5), L('front', 'dim', 628, 152, 628, 437.5),
  // front: 140
  L('front', 'dim', 174, 559, 683, 559), L('front', 'dim', 174, 522, 174, 568), L('front', 'dim', 683, 522, 683, 568),
  // front: 70 and 15
  L('front', 'dim', 79, 212, 79, 516), L('front', 'dim', 68, 212, 380, 212), L('front', 'dim', 68, 516, 168, 516),
  L('front', 'dim', 129, 461, 129, 516), L('front', 'dim', 120, 461, 168, 461),
  // front: leaders and Ø50
  L('front', 'dim', 682, 193.5, 639, 193.5), L('front', 'dim', 639, 193.5, 537.5, 260),
  L('front', 'dim', 347.5, 390, 511, 323.5),
  L('front', 'dim', 755, 400, 722, 400), L('front', 'dim', 722, 400, 658, 457),
  // top: 60 and 40
  L('top', 'dim', 78.5, 686.5, 78.5, 905), L('top', 'dim', 70, 686.5, 168.5, 686.5), L('top', 'dim', 70, 905, 168.5, 905),
  L('top', 'dim', 130, 723, 130, 868), L('top', 'dim', 121, 723, 276, 723), L('top', 'dim', 121, 868, 276, 868),
  // top: 30 / 80 / 30 and 140
  L('top', 'dim', 173.5, 945.5, 683, 945.5),
  L('top', 'dim', 173.5, 910, 173.5, 996), L('top', 'dim', 282.5, 910, 282.5, 953.5),
  L('top', 'dim', 574, 910, 574, 953.5), L('top', 'dim', 683, 910, 683, 996),
  L('top', 'dim', 173.5, 988.5, 683, 988.5),
  // top: R3 leader
  L('top', 'dim', 654, 643.5, 619, 643.5), L('top', 'dim', 619, 643.5, 577, 685),
  // section: Ø50, 70, 40, 60
  L('section', 'dim', 757.5, 613.5, 885, 613.5), L('section', 'dim', 757.5, 605, 757.5, 642.5), L('section', 'dim', 885, 605, 885, 642.5),
  L('section', 'dim', 944, 650, 944, 905), L('section', 'dim', 890, 650, 954, 650), L('section', 'dim', 914, 905, 954, 905),
  L('section', 'dim', 780, 945.5, 862.5, 945.5), L('section', 'dim', 780, 910, 780, 953.5), L('section', 'dim', 862.5, 910, 862.5, 953.5),
  L('section', 'dim', 733, 988.5, 908.5, 988.5), L('section', 'dim', 733, 911, 733, 996), L('section', 'dim', 908.5, 911, 908.5, 996),
];

export const arrows: ArrowE[] = [
  AR('front', 228, 162, -1, 0), AR('front', 628, 162, 1, 0),
  AR('front', 174, 559, -1, 0), AR('front', 683, 559, 1, 0),
  AR('front', 79, 212, 0, -1), AR('front', 79, 516, 0, 1),
  AR('front', 129, 461, 0, -1), AR('front', 129, 516, 0, 1),
  AR('front', 537.5, 260, -101.5, 66.5),
  AR('front', 347.5, 390, -163.5, 66.5), AR('front', 511, 323.5, 163.5, -66.5),
  AR('front', 658, 457, -64, 57),
  AR('top', 78.5, 686.5, 0, -1), AR('top', 78.5, 905, 0, 1),
  AR('top', 130, 723, 0, -1), AR('top', 130, 868, 0, 1),
  AR('top', 173.5, 945.5, -1, 0), AR('top', 282.5, 945.5, 1, 0), AR('top', 282.5, 945.5, -1, 0),
  AR('top', 574, 945.5, 1, 0), AR('top', 574, 945.5, -1, 0), AR('top', 683, 945.5, 1, 0),
  AR('top', 173.5, 988.5, -1, 0), AR('top', 683, 988.5, 1, 0),
  AR('top', 577, 685, -42, 41.5),
  AR('section', 757.5, 613.5, -1, 0), AR('section', 885, 613.5, 1, 0),
  AR('section', 944, 650, 0, -1), AR('section', 944, 905, 0, 1),
  AR('section', 780, 945.5, -1, 0), AR('section', 862.5, 945.5, 1, 0),
  AR('section', 733, 988.5, -1, 0), AR('section', 908.5, 988.5, 1, 0),
];

/* ------------------------------------------------------------- TITLE BLOCK */
const border: LineE[] = [
  L('sheet', 'border', 65, 1087, 930, 1087), L('sheet', 'border', 930, 1087, 930, 1362),
  L('sheet', 'border', 930, 1362, 65, 1362), L('sheet', 'border', 65, 1362, 65, 1087),
  L('sheet', 'border', 483, 1087, 483, 1362),
  L('sheet', 'border', 483, 1167, 930, 1167), L('sheet', 'border', 483, 1232, 930, 1232), L('sheet', 'border', 483, 1298, 930, 1298),
  L('sheet', 'border', 712, 1232, 712, 1298), L('sheet', 'border', 763, 1298, 763, 1362),
  // view-label underlines
  L('front', 'border', 348.5, 612.5, 508.5, 612.5),
  L('top', 'border', 364, 1041.5, 492.5, 1041.5),
  L('section', 'border', 732.5, 1041.5, 909, 1041.5),
  L('sheet', 'border', 83, 1131, 174, 1131),
];

export const texts: TextE[] = [
  T('front', 'dimtext', 428, 162, '100', 19), T('front', 'dimtext', 428, 559, '140', 19),
  T('front', 'dimtext', 79, 365, '70', 19), T('front', 'dimtext', 130, 489, '15', 19),
  T('front', 'dimtext', 688, 195, 'R50', 19, 'start'), T('front', 'dimtext', 470, 339, 'Ø50', 19),
  T('front', 'dimtext', 761, 400, '2 x Ø14 THRU', 18, 'start'),
  T('top', 'dimtext', 79, 795, '60', 19), T('top', 'dimtext', 130, 795, '40', 19),
  T('top', 'dimtext', 228, 945.5, '30', 19), T('top', 'dimtext', 428, 945.5, '80', 19), T('top', 'dimtext', 628, 945.5, '30', 19),
  T('top', 'dimtext', 428, 988.5, '140', 19), T('top', 'dimtext', 660, 643.5, 'R3', 19, 'start'),
  T('section', 'dimtext', 821, 613.5, 'Ø50', 19), T('section', 'dimtext', 944, 778, '70', 19),
  T('section', 'dimtext', 821, 945.5, '40', 19), T('section', 'dimtext', 821, 988.5, '60', 19),
  T('front', 'label', 428, 600, 'FRONT VIEW', 22, 'middle', 800),
  T('top', 'label', 428, 1029, 'TOP VIEW', 22, 'middle', 800),
  T('section', 'label', 821, 1029, 'SECTION A-A', 22, 'middle', 800),
  T('sheet', 'label', 792, 62, 'MAT: CI', 18, 'start'),
  T('sheet', 'label', 792, 113, 'QTY: 1', 18, 'start'),
  T('sheet', 'note', 83, 1120, 'NOTES :', 18, 'start', 800),
  T('sheet', 'note', 83, 1178, '1. ALL DIMENSIONS ARE IN mm.', 16.5, 'start', 560),
  T('sheet', 'note', 83, 1236, '2. GENERAL TOLERANCE ±0.5', 16.5, 'start', 560),
  T('sheet', 'note', 83, 1295, '3. REMOVE SHARP EDGES', 16.5, 'start', 560),
  T('sheet', 'note', 497, 1111, 'PART NAME:', 13.5, 'start', 560),
  T('sheet', 'note', 705, 1143, 'BEARING HOUSING', 20, 'middle', 800),
  T('sheet', 'note', 497, 1200, 'MATERIAL:', 13.5, 'start', 560),
  T('sheet', 'note', 748, 1200, 'CAST IRON', 18, 'middle', 800),
  T('sheet', 'note', 497, 1266, 'SCALE:', 13.5, 'start', 560),
  T('sheet', 'note', 628, 1266, '1:1', 17, 'middle', 800),
  T('sheet', 'note', 726, 1266, 'DATE:', 13.5, 'start', 560),
  T('sheet', 'note', 865, 1266, '—', 17, 'middle', 700),
  T('sheet', 'note', 497, 1331, 'DRG. NO.:', 13.5, 'start', 560),
  T('sheet', 'note', 664, 1331, 'BH-001', 17, 'middle', 800),
  T('sheet', 'note', 777, 1331, 'REV.:', 13.5, 'start', 560),
  T('sheet', 'note', 875, 1331, 'A', 17, 'middle', 800),
];

/** All stroked geometry, in replay order: outlines first, then construction, annotation and the title block. */
export const geometry: Geo[] = [...front, ...top, ...section, ...hatching, ...dimLines, ...border];

/** Entities a visitor can hover and snap to. */
export const inspectable = geometry.filter((g) => g.layer === 'object' || g.layer === 'thin' || g.layer === 'hidden' || g.layer === 'center');

export const LAYER_META: Record<Layer, { name: string; dxf: string }> = {
  object: { name: 'Object', dxf: 'OBJECT' },
  thin: { name: 'Object (thin)', dxf: 'OBJECT' },
  hidden: { name: 'Hidden', dxf: 'HIDDEN' },
  center: { name: 'Center', dxf: 'CENTER' },
  dim: { name: 'Dimension', dxf: 'DIM' },
  hatch: { name: 'Hatch', dxf: 'HATCH' },
  border: { name: 'Border', dxf: 'BORDER' },
};

/* ----------------------------------------------------------------- HELPERS */
const f = (n: number) => Math.round(n * 100) / 100;

export function arcPoint(cx: number, cy: number, r: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

export function geoPath(e: Geo): string {
  if (e.t === 'line') return `M${f(e.x1)} ${f(e.y1)}L${f(e.x2)} ${f(e.y2)}`;
  if (e.t === 'circle') {
    const { cx, cy, r } = e;
    return `M${f(cx + r)} ${f(cy)}A${r} ${r} 0 1 1 ${f(cx - r)} ${f(cy)}A${r} ${r} 0 1 1 ${f(cx + r)} ${f(cy)}`;
  }
  const [sx, sy] = arcPoint(e.cx, e.cy, e.r, e.rev ? e.a1 : e.a0);
  const [ex, ey] = arcPoint(e.cx, e.cy, e.r, e.rev ? e.a0 : e.a1);
  const large = e.a1 - e.a0 > 180 ? 1 : 0;
  return `M${f(sx)} ${f(sy)}A${e.r} ${e.r} 0 ${large} ${e.rev ? 0 : 1} ${f(ex)} ${f(ey)}`;
}

export function arrowPath(a: ArrowE, len = 15, half = 4.4): string {
  const bx = a.x - a.dx * len;
  const by = a.y - a.dy * len;
  const px = -a.dy * half;
  const py = a.dx * half;
  return `M${f(a.x)} ${f(a.y)}L${f(bx + px)} ${f(by + py)}L${f(bx - px)} ${f(by - py)}Z`;
}

/** Snap points for an entity, AutoCAD style: endpoint, midpoint, center, quadrant. */
export type Snap = { x: number; y: number; type: 'end' | 'mid' | 'center' | 'quad' };
export function snapsFor(e: Geo): Snap[] {
  if (e.t === 'line') {
    return [
      { x: e.x1, y: e.y1, type: 'end' },
      { x: e.x2, y: e.y2, type: 'end' },
      { x: (e.x1 + e.x2) / 2, y: (e.y1 + e.y2) / 2, type: 'mid' },
    ];
  }
  if (e.t === 'circle') {
    return [
      { x: e.cx, y: e.cy, type: 'center' },
      { x: e.cx + e.r, y: e.cy, type: 'quad' },
      { x: e.cx - e.r, y: e.cy, type: 'quad' },
      { x: e.cx, y: e.cy - e.r, type: 'quad' },
      { x: e.cx, y: e.cy + e.r, type: 'quad' },
    ];
  }
  const [sx, sy] = arcPoint(e.cx, e.cy, e.r, e.a0);
  const [ex, ey] = arcPoint(e.cx, e.cy, e.r, e.a1);
  const [mx, my] = arcPoint(e.cx, e.cy, e.r, (e.a0 + e.a1) / 2);
  return [
    { x: e.cx, y: e.cy, type: 'center' },
    { x: sx, y: sy, type: 'end' },
    { x: ex, y: ey, type: 'end' },
    { x: mx, y: my, type: 'mid' },
  ];
}

export const kindOf = (e: Geo) => (e.t === 'line' ? 'LINE' : e.t === 'arc' ? 'ARC' : 'CIRCLE');
