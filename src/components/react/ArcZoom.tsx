import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { polyPath, tracerSoup } from '../../lib/fit';
import { usePrefersReducedMotion } from './hooks';

gsap.registerPlugin(ScrollTrigger);

const R = 100; // the Ø50 bore, 4 units per mm
const SPAN = 300; // view size at 100%
const FOCUS_DEG = -35;
const FX = R * Math.cos((FOCUS_DEG * Math.PI) / 180);
const FY = R * Math.sin((FOCUS_DEG * Math.PI) / 180);

function viewBox(z: number) {
  const size = SPAN / z;
  const k = (z - 1) / 3;
  const cx = FX * k;
  const cy = FY * k;
  return `${(cx - size / 2).toFixed(3)} ${(cy - size / 2).toFixed(3)} ${size.toFixed(3)} ${size.toFixed(3)}`;
}

/** Dimension arrowhead with its tip on the circle, kept the same size on screen at any zoom. */
function arrowAt(z: number) {
  const t = (FOCUS_DEG * Math.PI) / 180;
  const dx = Math.cos(t);
  const dy = Math.sin(t);
  const len = 15 / z;
  const half = 4.4 / z;
  const bx = FX - dx * len;
  const by = FY - dy * len;
  const px = -dy * half;
  const py = dx * half;
  return `M${FX.toFixed(3)} ${FY.toFixed(3)}L${(bx + px).toFixed(3)} ${(by + py).toFixed(3)}L${(bx - px).toFixed(3)} ${(by - py).toFixed(3)}Z`;
}

function Grid({ id }: { id: string }) {
  return (
    <>
      <defs>
        <pattern id={`${id}-minor`} width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M10 0H0V10" className="arcz__grid-minor" vectorEffect="non-scaling-stroke" />
        </pattern>
        <pattern id={`${id}-major`} width="50" height="50" patternUnits="userSpaceOnUse">
          <rect width="50" height="50" fill={`url(#${id}-minor)`} />
          <path d="M50 0H0V50" className="arcz__grid-major" vectorEffect="non-scaling-stroke" />
        </pattern>
      </defs>
      <rect x="-400" y="-400" width="800" height="800" fill={`url(#${id}-major)`} />
    </>
  );
}

export default function ArcZoom() {
  const uid = useId().replace(/:/g, '');
  const rootRef = useRef<HTMLDivElement>(null);
  const userTook = useRef(false);
  const [z, setZ] = useState(1);
  const reduced = usePrefersReducedMotion();
  const soup = useMemo(() => tracerSoup(0, 0, R, 48, 11), []);
  const vertexCount = soup.runs.reduce((s, r) => s + r.length, 0);

  // Without the scroll-driven zoom, open straight on the proof: the 400% view.
  useEffect(() => {
    if (reduced && !userTook.current) setZ(4);
  }, [reduced]);

  useEffect(() => {
    if (reduced || !rootRef.current) return;
    const st = ScrollTrigger.create({
      trigger: rootRef.current,
      start: 'top 70%',
      end: 'center 38%',
      scrub: true,
      onUpdate: (self) => {
        if (userTook.current) return;
        const p = self.progress;
        const eased = p * p * (3 - 2 * p);
        setZ(1 + 3 * eased);
      },
    });
    return () => st.kill();
  }, [reduced]);

  const vb = viewBox(z);
  const pct = Math.round(z * 100);
  const mark = 3.2 / z; // constant on-screen size for vertex grips
  const label = 12 / z;

  return (
    <div className="arcz" ref={rootRef}>
      <div className="arcz__panels">
        <figure className="arcz__panel sheet">
          <figcaption className="arcz__head">
            <span className="arcz__name">Typical tracing tool</span>
            <span className="arcz__pct t-num">{pct}%</span>
          </figcaption>
          <svg className="arcz__svg" viewBox={vb} role="img" aria-label="A circle traced as 48 short, broken lines, with stain loops traced too">
            <Grid id={`${uid}a`} />
            {soup.stains.map((s, i) => (
              <path key={`s${i}`} d={polyPath(s, true)} className="arcz__soup arcz__soup--stain" vectorEffect="non-scaling-stroke" />
            ))}
            {soup.runs.map((run, i) => (
              <path key={`r${i}`} d={polyPath(run)} className="arcz__soup" vectorEffect="non-scaling-stroke" />
            ))}
            {z > 1.6 &&
              soup.runs.flat().map(([x, y], i) => (
                <rect key={`v${i}`} x={x - mark} y={y - mark} width={mark * 2} height={mark * 2} className="arcz__vertex" vectorEffect="non-scaling-stroke" />
              ))}
          </svg>
          <dl className="arcz__facts">
            <div><dt>Saved as</dt><dd>Short lines (polyline)</dd></div>
            <div><dt>Pieces</dt><dd className="t-num">{soup.segments} short lines, {soup.runs.length} broken parts, {vertexCount} points, {soup.stains.length} traced stains</dd></div>
            <div><dt>On a CNC</dt><dd>Many small stop-start moves</dd></div>
          </dl>
        </figure>

        <figure className="arcz__panel sheet">
          <figcaption className="arcz__head">
            <span className="arcz__name">ZAiFi CAD</span>
            <span className="arcz__pct t-num">{pct}%</span>
          </figcaption>
          <svg className="arcz__svg" viewBox={vb} role="img" aria-label="One true circle with its center mark and diameter line">
            <Grid id={`${uid}b`} />
            <path d="M-118 0H118M0 -118V118" className="arcz__center" vectorEffect="non-scaling-stroke" />
            <circle cx="0" cy="0" r={R} className="arcz__arc" vectorEffect="non-scaling-stroke" />
            <path d={`M${(-FX).toFixed(2)} ${(-FY).toFixed(2)}L${FX.toFixed(2)} ${FY.toFixed(2)}`} className="arcz__dim" vectorEffect="non-scaling-stroke" />
            <path d={arrowAt(z)} className="arcz__arrow" />
            <text x={-30} y={-26} className="arcz__label" fontSize={label} style={{ opacity: z < 2.2 ? 1 : 0 }}>Ø50</text>
            <circle cx={FX} cy={FY} r={mark * 1.6} className="arcz__snap" vectorEffect="non-scaling-stroke" style={{ opacity: z > 2.4 ? 1 : 0 }} />
          </svg>
          <dl className="arcz__facts">
            <div><dt>Saved as</dt><dd>One circle</dd></div>
            <div><dt>Pieces</dt><dd className="t-num">1 circle, Ø50.000, measured from the ink</dd></div>
            <div><dt>On a CNC</dt><dd>Smooth arc moves (G02/G03)</dd></div>
          </dl>
        </figure>
      </div>

      <div className="arcz__ctrl">
        <label htmlFor={`${uid}-zoom`}>Zoom</label>
        <input
          id={`${uid}-zoom`}
          type="range"
          min={100}
          max={400}
          step={1}
          value={pct}
          onChange={(e) => { userTook.current = true; setZ(Number(e.target.value) / 100); }}
          className="arcz__range"
          style={{ ['--fill' as string]: `${((z - 1) / 3) * 100}%` }}
          aria-valuetext={`${pct} percent`}
        />
        <output htmlFor={`${uid}-zoom`} className="t-num">{pct}%</output>
      </div>
    </div>
  );
}
