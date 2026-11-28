import { useEffect, useId, useState } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import { usePrefersReducedMotion } from './hooks';

const MIN = 10;
const MAX = 10000;
const RATE = 150;

/** Log-scale slider position (0..1000) to a round drawing count. */
function countAt(pos: number) {
  const raw = MIN * Math.pow(MAX / MIN, pos / 1000);
  const step = raw < 100 ? 5 : raw < 1000 ? 25 : raw < 5000 ? 100 : 250;
  return Math.max(MIN, Math.min(MAX, Math.round(raw / step) * step));
}
const posFor = (n: number) => Math.round((Math.log(n / MIN) / Math.log(MAX / MIN)) * 1000);
const usd = (v: number) => `$${Math.round(v).toLocaleString('en-US')}`;

/** The archive, drawn as a pile of paper: one sheet per slice of the log scale. Seeded, so it never jumps. */
const PILE = Array.from({ length: 34 }, (_, i) => {
  const r = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  const u = r - Math.floor(r);
  const r2 = Math.sin(i * 78.233 + 1.7) * 43758.5453;
  const v = r2 - Math.floor(r2);
  return { dx: Math.round((u - 0.5) * 22), rot: +((v - 0.5) * 7).toFixed(2), tone: ['#fbf9f3', '#f1e9d8', '#e9dcc0', '#f6f2e8'][i % 4] };
});

export default function CostCalculator() {
  const id = useId();
  const [pos, setPos] = useState(posFor(500));
  const n = countAt(pos);
  const cost = n * RATE;
  const shown = 2 + Math.round((pos / 1000) * (PILE.length - 2));
  const reduced = usePrefersReducedMotion();
  const mv = useMotionValue(cost);
  const text = useTransform(mv, usd);

  useEffect(() => {
    if (reduced) { mv.set(cost); return; }
    const controls = animate(mv, cost, { duration: 0.55, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [cost, mv, reduced]);

  return (
    <div className="calc sheet">
      <div className="calc__top">
        <label htmlFor={`${id}-range`} className="calc__label">Drawings in your archive</label>
        <output htmlFor={`${id}-range`} className="calc__n t-num">{n.toLocaleString('en-US')}</output>
      </div>
      <input
        id={`${id}-range`}
        className="calc__range"
        type="range"
        min={0}
        max={1000}
        step={1}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-valuetext={`${n.toLocaleString('en-US')} drawings`}
        style={{ ['--fill' as string]: `${pos / 10}%` }}
      />
      <div className="calc__scale t-num" aria-hidden="true">
        <span>10</span><span>100</span><span>1,000</span><span>10,000</span>
      </div>
      <div className="calc__pile" aria-hidden="true">
        {PILE.map((s, i) => (
          <span
            key={i}
            className={`calc__sheet${i < shown ? ' is-on' : ''}`}
            style={{ ['--i' as string]: i, ['--dx' as string]: `${s.dx}px`, ['--rot' as string]: `${s.rot}deg`, ['--tone' as string]: s.tone }}
          />
        ))}
      </div>
      <div className="calc__result">
        <span className="calc__cap">Cost to redraft them by hand</span>
        <motion.span className="calc__cost t-num" aria-live="polite">{text}</motion.span>
      </div>
      <p className="calc__fine">At the going rate of $150 and 48 hours per 2D drawing.</p>
    </div>
  );
}
