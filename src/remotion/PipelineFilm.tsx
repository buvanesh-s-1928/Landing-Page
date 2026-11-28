import { memo } from 'react';
import { AbsoluteFill, Easing, interpolate, interpolateColors, useCurrentFrame } from 'remotion';
import specksData from '../data/specks.json';
import { arrowPath, arrows, geometry, geoPath, SHEET, texts, type Geo, type Layer } from '../lib/bh001';
import { fitCirclePratt, fitLineTLS, noisyArc, noisyLine, type Pt } from '../lib/fit';

/**
 * "Watch the solver work": a 22 s programmatic film of the BH-001 rebuild.
 * Rendered live in the page with @remotion/player, and renderable to MP4 with
 * `npm run film:render` for Product Hunt / LinkedIn.
 *
 * The line and circle fits shown here are computed for real (TLS, Pratt) on sampled points.
 */

export const FILM = { fps: 30, width: 1280, height: 720, durationInFrames: 660 } as const;

export const CHAPTERS = [
  { id: 'scan', label: 'Scan', title: 'Raw scan', desc: 'Torn paper, a coffee ring, folds and scan noise.', from: 0 },
  { id: 'clean', label: 'Clean', title: 'Clean', desc: '1D lookup table: stains and specks gone in under 3.0 s.', from: 90 },
  { id: 'lines', label: 'Fit lines', title: 'Fit straight edges', desc: 'Total least squares, perpendicular error, any angle.', from: 180 },
  { id: 'arcs', label: 'Fit arcs', title: 'Fit true arcs', desc: 'Pratt’s circle fit: one entity per curve, no guessing.', from: 300 },
  { id: 'close', label: 'Close', title: 'Close contours', desc: 'Closed 2D profiles, ready for laser and CNC CAM.', from: 420 },
  { id: 'layer', label: 'Layer', title: 'Layer', desc: 'Object, center, hidden and dimension layers.', from: 510 },
  { id: 'export', label: 'Export', title: 'Export', desc: 'DXF R2018, layered SVG and CAD Sketch JSON.', from: 585 },
] as const;

export type FilmProps = { scanSrc?: string; cleanSrc?: string };

const W = FILM.width;
const H = FILM.height;
const INK = '#121416';
const RED = '#d7352a';
const BLUE = '#2350e0';
const GREEN = '#1e8f3e';
const INK2 = '#41474c';
const FONT = "'Archivo Variable', Archivo, 'Helvetica Neue', Arial, sans-serif";
const MONO = "'IBM Plex Mono', ui-monospace, Menlo, Consolas, monospace";

const ease = Easing.bezier(0.65, 0, 0.35, 1);
const c01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (f: number, a: number, b: number) => c01((f - a) / (b - a));
const stag = (f: number, a: number, b: number, i: number, n: number, dur: number) => {
  const span = Math.max(0, b - a - dur);
  const s = a + (n <= 1 ? 0 : (span * i) / (n - 1));
  return c01((f - s) / dur);
};

/* -------------------------------------------------------------- camera */
const CAM = [
  { f: 0, cx: 470, cy: 372, s: 1.32 },
  { f: 176, cx: 470, cy: 372, s: 1.32 },
  { f: 198, cx: 300, cy: 500, s: 2.9 },
  { f: 290, cx: 300, cy: 500, s: 2.9 },
  { f: 312, cx: 428, cy: 334, s: 2.15 },
  { f: 410, cx: 428, cy: 334, s: 2.15 },
  { f: 434, cx: 455, cy: 378, s: 1.36 },
  { f: 500, cx: 455, cy: 378, s: 1.36 },
  { f: 528, cx: 479, cy: 556, s: 0.655 },
  { f: 586, cx: 479, cy: 556, s: 0.655 },
  { f: 610, cx: 790, cy: 556, s: 0.6 },
  { f: 660, cx: 790, cy: 556, s: 0.6 },
];
function camAt(f: number) {
  for (let i = 0; i < CAM.length - 1; i++) {
    const a = CAM[i];
    const b = CAM[i + 1];
    if (f <= b.f) {
      const t = ease(c01((f - a.f) / (b.f - a.f)));
      return { cx: a.cx + (b.cx - a.cx) * t, cy: a.cy + (b.cy - a.cy) * t, s: a.s * Math.pow(b.s / a.s, t) };
    }
  }
  return CAM[CAM.length - 1];
}

/* ------------------------------------------------- precomputed geometry */
const front = geometry.filter((g) => g.view === 'front');
const frontObj = front.filter((g) => g.layer === 'object' || g.layer === 'thin');
const contour = frontObj.slice(0, 12);
const baseLeft = contour[0];
const arch = contour[5];
const baseBottom = contour[11];
const bore = frontObj.find((g) => g.t === 'circle')!;
const demo = new Set([baseLeft.id, arch.id, baseBottom.id, bore.id]);
const restLines = frontObj.filter((g) => g.t === 'line' && !demo.has(g.id));
const restCurves = frontObj.filter((g) => g.t !== 'line' && !demo.has(g.id));
const frontHC = front.filter((g) => g.layer === 'hidden' || g.layer === 'center');
const rest = geometry.filter((g) => g.view !== 'front' || g.layer === 'dim' || g.layer === 'border');

const contourD = contour
  .map((g, i) => (i === 0 ? geoPath(g) : geoPath(g).replace(/^M[^A-Z]+/i, '')))
  .join('') + 'Z';
const boreD = geoPath(bore);

const ptsBottom = noisyLine([174, 516], [683, 516], 90, 2.1, 21);
const fitBottom = fitLineTLS(ptsBottom);
const ptsLeft = noisyLine([174, 517], [174, 463], 22, 1.6, 22);
const fitLeft = fitLineTLS(ptsLeft);
const ptsBore = noisyArc(428.5, 357.5, 91.5, 0, 360, 150, 2.3, 23, [[62, 88], [198, 214]]);
const fitBore = fitCirclePratt(ptsBore);
const ptsArch = noisyArc(428.25, 358, 145.75, 182, 358, 96, 2.5, 24);
const fitArch = fitCirclePratt(ptsArch);

const BINS = 14;
const speckBins: string[] = Array.from({ length: BINS }, () => '');
for (const [x, y] of specksData.points as Array<[number, number]>) {
  const b = Math.min(BINS - 1, Math.floor((x / SHEET.w) * BINS));
  speckBins[b] += `M${(x - 2.2).toFixed(1)} ${y.toFixed(1)}a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0`;
}
const wipeAt = (x: number) => 96 + (x / SHEET.w) * 70;

const LAYER_COLOR: Record<Layer, string> = {
  object: INK, thin: INK, hatch: INK, border: INK, hidden: BLUE, center: RED, dim: GREEN,
};

const DXF = `  0\nSECTION\n  2\nENTITIES\n  0\nARC\n  8\nOBJECT\n 40\n50.0\n  0\nCIRCLE\n  8\nOBJECT\n 40\n25.0\n  0\nENDSEC\n  0\nEOF`;

/* ----------------------------------------------------------- primitives */
function Ent({ g, p, color, w, s }: { g: Geo; p: number; color: string; w: number; s: number }) {
  if (p <= 0) return null;
  return (
    <path
      d={geoPath(g)}
      pathLength={1}
      strokeDasharray="1 1"
      strokeDashoffset={1 - p}
      stroke={color}
      strokeWidth={w / s}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

const Dots = memo(function Dots({ pts, r }: { pts: Pt[]; r: number }) {
  return (
    <path
      d={pts.map(([x, y]) => `M${(x - r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`).join('')}
      fill={INK}
      fillOpacity={0.55}
    />
  );
});

function Card({ x, y, title, sub, o, dy }: { x: number; y: number; title: string; sub: string; o: number; dy: number }) {
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y + dy, width: 400, padding: '16px 20px', background: '#fff',
        border: `1.5px solid ${INK}`, opacity: o, fontFamily: FONT,
      }}
    >
      <div style={{ fontFamily: MONO, fontSize: 22, color: INK, fontWeight: 500 }}>{title}</div>
      <div style={{ fontSize: 18, color: INK2, marginTop: 4 }}>{sub}</div>
    </div>
  );
}

/* -------------------------------------------------------------- film */
export function PipelineFilm({ scanSrc = '/bh-001/scan-aligned.webp', cleanSrc = '/bh-001/scan-cleaned.webp' }: FilmProps) {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const s = cam.s;
  const tx = W / 2 - cam.cx * s;
  const ty = H / 2 - cam.cy * s;

  const chapterIndex = CHAPTERS.reduce((acc, c, i) => (f >= c.from ? i : acc), 0);
  const chapter = CHAPTERS[chapterIndex];
  const cardIn = chapterIndex === 0 ? prog(f, 4, 16) : prog(f, chapter.from, chapter.from + 12);

  // rasters
  const wipeX = interpolate(f, [96, 166], [0, SHEET.w], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const rawOpacity = f < 170 ? 1 : 0;
  const cleanOpacity = f < 96 ? 0 : interpolate(f, [190, 215, 500, 522], [1, 0.42, 0.42, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // layer colours
  const tone = (l: Layer) => interpolateColors(f, [540, 566], [INK, LAYER_COLOR[l]]);
  const strokeW = (l: Layer) => (l === 'object' ? 2.6 : l === 'thin' || l === 'hatch' ? 1.2 : 1.35);

  // fits
  const bottomPts = Math.round(ptsBottom.length * prog(f, 196, 216));
  const leftPts = Math.round(ptsLeft.length * prog(f, 214, 226));
  const bottomLine = prog(f, 218, 240);
  const leftLine = prog(f, 232, 248);
  const residualO = interpolate(f, [222, 232, 262, 274], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ptsFadeLines = 1 - prog(f, 270, 290);
  const borePts = Math.round(ptsBore.length * prog(f, 312, 332));
  const boreFit = prog(f, 334, 358);
  const archPts = Math.round(ptsArch.length * prog(f, 350, 366));
  const archFit = prog(f, 368, 392);
  const ptsFadeArcs = 1 - prog(f, 398, 414);

  const showFitLabel = f >= 214 && f < 296 ? 'lines' : f >= 330 && f < 418 ? 'arcs' : null;
  const fitLabelO = showFitLabel === 'lines' ? prog(f, 214, 224) * (1 - prog(f, 286, 296)) : showFitLabel === 'arcs' ? prog(f, 330, 340) * (1 - prog(f, 408, 418)) : 0;

  const traceP = prog(f, 436, 480);
  const fillO = interpolate(f, [468, 490, 505, 520], [0, 0.16, 0.16, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const restP = (i: number, n: number) => stag(f, 512, 548, i, n, 10);
  const textO = prog(f, 530, 548);
  const legendO = prog(f, 548, 566) * (1 - prog(f, 586, 598));

  return (
    <AbsoluteFill style={{ backgroundColor: '#eef1f0', fontFamily: FONT, overflow: 'hidden' }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <pattern id="film-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0V24" fill="none" stroke="#dfe4e5" strokeWidth="1" />
          </pattern>
          <clipPath id="film-wipe">
            <rect x="0" y="0" width={wipeX} height={SHEET.h} />
          </clipPath>
        </defs>
        <rect width={W} height={H} fill="url(#film-grid)" />

        <g transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})`}>
          <rect x="0" y="0" width={SHEET.w} height={SHEET.h} fill="#fff" stroke="#c9d0d2" strokeWidth={1 / s} />
          {rawOpacity > 0 && <image href={scanSrc} x="0" y="0" width={SHEET.w} height={SHEET.h} preserveAspectRatio="none" />}
          {cleanOpacity > 0 && (
            <image href={cleanSrc} x="0" y="0" width={SHEET.w} height={SHEET.h} preserveAspectRatio="none" clipPath="url(#film-wipe)" opacity={cleanOpacity} />
          )}

          {/* specks, flagged then cleared by the wipe */}
          {f < 172 &&
            speckBins.map((d, b) => {
              const cx = ((b + 0.5) / BINS) * SHEET.w;
              const o = prog(f, 14 + b * 3.4, 22 + b * 3.4) * (1 - prog(f, wipeAt(cx), wipeAt(cx) + 6));
              return o > 0 ? <path key={b} d={d} fill={RED} opacity={o} /> : null;
            })}
          {f >= 96 && f < 168 && (
            <rect x={wipeX - 1.5 / s} y="0" width={3 / s} height={SHEET.h} fill={RED} />
          )}

          <g transform={`translate(${-SHEET.ox} ${-SHEET.oy})`}>
            {/* close: tint the closed profile */}
            {fillO > 0 && <path d={contourD + boreD} fill={RED} fillOpacity={fillO} fillRule="evenodd" stroke="none" />}

            {/* fitted straight edges */}
            {ptsFadeLines > 0 && f < 300 && (
              <g opacity={ptsFadeLines}>
                <Dots pts={ptsBottom.slice(0, bottomPts)} r={1.5} />
                <Dots pts={ptsLeft.slice(0, leftPts)} r={1.5} />
                {residualO > 0 && (
                  <g stroke={RED} strokeWidth={1.2 / s} opacity={residualO}>
                    {ptsBottom.map(([x, y], i) => {
                      const r = fitBottom.res[i];
                      return <line key={i} x1={x} y1={y} x2={x - r * fitBottom.nrm[0]} y2={y - r * fitBottom.nrm[1]} />;
                    })}
                    {ptsLeft.map(([x, y], i) => {
                      const r = fitLeft.res[i];
                      return <line key={`l${i}`} x1={x} y1={y} x2={x - r * fitLeft.nrm[0]} y2={y - r * fitLeft.nrm[1]} />;
                    })}
                  </g>
                )}
              </g>
            )}
            {bottomLine > 0 && (
              <line
                x1={fitBottom.start[0]} y1={fitBottom.start[1]}
                x2={fitBottom.start[0] + (fitBottom.end[0] - fitBottom.start[0]) * bottomLine}
                y2={fitBottom.start[1] + (fitBottom.end[1] - fitBottom.start[1]) * bottomLine}
                stroke={f < 300 ? RED : INK} strokeWidth={2.6 / s} strokeLinecap="round" opacity={f < 296 ? 1 : 0}
              />
            )}
            {leftLine > 0 && (
              <line
                x1={fitLeft.start[0]} y1={fitLeft.start[1]}
                x2={fitLeft.start[0] + (fitLeft.end[0] - fitLeft.start[0]) * leftLine}
                y2={fitLeft.start[1] + (fitLeft.end[1] - fitLeft.start[1]) * leftLine}
                stroke={RED} strokeWidth={2.6 / s} strokeLinecap="round" opacity={f < 296 ? 1 : 0}
              />
            )}

            {/* fitted circle and arch */}
            {f >= 300 && ptsFadeArcs > 0 && (
              <g opacity={ptsFadeArcs}>
                <Dots pts={ptsBore.slice(0, borePts)} r={1.4} />
                <Dots pts={ptsArch.slice(0, archPts)} r={1.4} />
              </g>
            )}
            {boreFit > 0 && f < 420 && (
              <g>
                <circle
                  cx={fitBore.cx} cy={fitBore.cy} r={fitBore.r} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - boreFit}
                  fill="none" stroke={RED} strokeWidth={2.4 / s} transform={`rotate(-90 ${fitBore.cx} ${fitBore.cy})`}
                />
                <path
                  d={`M${fitBore.cx - 14} ${fitBore.cy}H${fitBore.cx + 14}M${fitBore.cx} ${fitBore.cy - 14}V${fitBore.cy + 14}`}
                  stroke={RED} strokeWidth={1.6 / s} opacity={prog(f, 350, 358)}
                />
              </g>
            )}
            {archFit > 0 && f < 420 && (
              <path
                d={geoPath({ ...arch, cx: fitArch.cx, cy: fitArch.cy, r: fitArch.r } as Geo)}
                pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - archFit}
                fill="none" stroke={RED} strokeWidth={2.4 / s} strokeLinecap="round"
              />
            )}

            {/* the rebuilt front view, entity by entity */}
            <Ent g={baseBottom} p={f >= 296 ? 1 : 0} color={tone('object')} w={2.6} s={s} />
            <Ent g={baseLeft} p={f >= 296 ? 1 : 0} color={tone('object')} w={2.6} s={s} />
            {restLines.map((g, i) => (
              <Ent key={g.id} g={g} p={stag(f, 254, 298, i, restLines.length, 12)} color={tone(g.layer)} w={strokeW(g.layer)} s={s} />
            ))}
            <Ent g={bore} p={f >= 418 ? 1 : 0} color={tone('object')} w={2.6} s={s} />
            <Ent g={arch} p={f >= 418 ? 1 : 0} color={tone('object')} w={2.6} s={s} />
            {restCurves.map((g, i) => (
              <Ent key={g.id} g={g} p={stag(f, 392, 418, i, restCurves.length, 10)} color={tone(g.layer)} w={strokeW(g.layer)} s={s} />
            ))}
            {frontHC.map((g, i) => (
              <Ent key={g.id} g={g} p={stag(f, 404, 420, i, frontHC.length, 8)} color={tone(g.layer)} w={strokeW(g.layer)} s={s} />
            ))}

            {/* close: trace the outer profile */}
            {traceP > 0 && f < 512 && (
              <path
                d={contourD} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - traceP}
                fill="none" stroke={RED} strokeWidth={6 / s} strokeOpacity={0.55 * (1 - prog(f, 496, 510))} strokeLinejoin="round"
              />
            )}

            {/* everything else arrives with the layer pass */}
            {f >= 510 && rest.map((g, i) => (
              <Ent key={g.id} g={g} p={restP(i, rest.length)} color={tone(g.layer)} w={strokeW(g.layer)} s={s} />
            ))}
            {textO > 0 && (
              <g opacity={textO}>
                {arrows.map((a) => <path key={a.id} d={arrowPath(a)} fill={tone('dim')} />)}
                {texts.map((t) => (
                  <text
                    key={t.id} x={t.x} y={t.y} fontSize={t.size} fontWeight={t.weight} textAnchor={t.anchor}
                    dominantBaseline="central" fill={INK} fontFamily={FONT}
                    style={t.layer === 'dimtext' ? { paintOrder: 'stroke', stroke: '#fff', strokeWidth: 7, strokeLinejoin: 'round' } : undefined}
                  >
                    {t.s}
                  </text>
                ))}
              </g>
            )}
          </g>
        </g>
      </svg>

      {/* stage card */}
      <div
        style={{
          position: 'absolute', left: 36, top: 32, padding: '16px 22px 16px', background: 'rgba(255,255,255,0.97)',
          border: `1.5px solid ${INK}`, maxWidth: 520, opacity: cardIn, transform: `translateY(${(1 - cardIn) * 8}px)`,
        }}
      >
        <div style={{ fontSize: 15, letterSpacing: '0.07em', textTransform: 'uppercase', fontWeight: 650, fontStretch: '78%', color: RED }}>
          BH-001 / {chapter.label}
        </div>
        <div style={{ fontSize: 38, lineHeight: 1.08, fontWeight: 540, letterSpacing: '-0.02em', color: INK, marginTop: 6 }}>{chapter.title}</div>
        <div style={{ fontSize: 20, lineHeight: 1.35, color: INK2, marginTop: 6 }}>{chapter.desc}</div>
      </div>

      {/* live fit readout */}
      {fitLabelO > 0 && (
        <div
          style={{
            position: 'absolute', left: 36, bottom: 32, padding: '12px 16px', background: INK, color: '#fff',
            fontFamily: MONO, fontSize: 19, lineHeight: 1.5, opacity: fitLabelO,
          }}
        >
          {showFitLabel === 'lines' ? (
            <>
              <div>TLS base edge  rms {fitBottom.rms.toFixed(2)} px  n={ptsBottom.length}</div>
              <div>TLS side edge  rms {fitLeft.rms.toFixed(2)} px  n={ptsLeft.length}</div>
            </>
          ) : (
            <>
              <div>Pratt bore  r {fitBore.r.toFixed(2)} px  rms {fitBore.rms.toFixed(2)} px</div>
              <div>Pratt arch  r {fitArch.r.toFixed(2)} px  rms {fitArch.rms.toFixed(2)} px</div>
            </>
          )}
        </div>
      )}

      {/* layer legend */}
      {legendO > 0 && (
        <div style={{ position: 'absolute', right: 40, top: 220, display: 'grid', gap: 12, opacity: legendO, fontSize: 21, color: INK }}>
          {[['Object', INK], ['Center', RED], ['Hidden', BLUE], ['Dimension', GREEN]].map(([name, color]) => (
            <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#fff', padding: '8px 14px', border: '1px solid #c9d0d2' }}>
              <span style={{ width: 28, height: 4, background: color }} />
              {name}
            </div>
          ))}
        </div>
      )}

      {/* export */}
      {f >= 590 && (
        <>
          <Card x={830} y={150} title="BH-001.dxf" sub="AutoCAD DXF R2018 (AC1032)" o={prog(f, 596, 610)} dy={(1 - prog(f, 596, 610)) * 18} />
          <Card x={830} y={250} title="BH-001.svg" sub="ASME color-coded layered SVG" o={prog(f, 604, 618)} dy={(1 - prog(f, 604, 618)) * 18} />
          <Card x={830} y={350} title="BH-001.json" sub="CAD Sketch JSON" o={prog(f, 612, 626)} dy={(1 - prog(f, 612, 626)) * 18} />
          <pre
            style={{
              position: 'absolute', left: 830, top: 460, width: 400, margin: 0, padding: '12px 16px', background: INK, color: '#d9dee1',
              fontFamily: MONO, fontSize: 15, lineHeight: 1.32, height: 196, overflow: 'hidden', opacity: prog(f, 618, 628),
              columnCount: 2, columnGap: 24,
            }}
          >
            {DXF.slice(0, Math.floor(DXF.length * prog(f, 622, 656)))}
          </pre>
        </>
      )}
    </AbsoluteFill>
  );
}

export default PipelineFilm;
