import { memo } from 'react';
import { arrows, arrowPath, geometry, geoPath, SHEET, texts, type Layer, type View } from '../../lib/bh001';

type Props = {
  layers?: readonly Layer[];
  views?: readonly View[];
  text?: boolean;
  arrowsOn?: boolean;
  className?: string;
  viewBox?: string;
  /** Paint a white sheet behind the drawing. */
  paper?: boolean;
  /** Tag paths with their replay order (data-o) for line-draw animations. */
  ordered?: boolean;
  title?: string;
};

/** The BH-001 drawing rendered from geometry, never from pixels. */
export const Drawing = memo(function Drawing({
  layers,
  views,
  text = true,
  arrowsOn = true,
  className = '',
  viewBox,
  paper = false,
  ordered = false,
  title,
}: Props) {
  const keepLayer = (l: Layer) => !layers || layers.includes(l);
  const keepView = (v: View) => !views || views.includes(v);
  const showDims = keepLayer('dim');

  return (
    <svg
      className={`dwg ${className}`}
      viewBox={viewBox ?? `0 0 ${SHEET.w} ${SHEET.h}`}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {paper && <rect x="0" y="0" width={SHEET.w} height={SHEET.h} fill="var(--sheet)" />}
      <g transform={`translate(${-SHEET.ox} ${-SHEET.oy})`}>
        {geometry.map((g, i) =>
          keepLayer(g.layer) && keepView(g.view) ? (
            <path key={g.id} d={geoPath(g)} className={`k-${g.layer}`} data-o={ordered ? i : undefined} pathLength={ordered ? 1 : undefined} />
          ) : null,
        )}
        {arrowsOn && showDims &&
          arrows.map((a) => (keepView(a.view) ? <path key={a.id} d={arrowPath(a)} className="k-arrow" /> : null))}
        {text &&
          texts.map((t) => {
            if (!keepView(t.view)) return null;
            if (t.layer === 'dimtext' && !showDims) return null;
            if (t.layer !== 'dimtext' && layers && !layers.includes('border')) return null;
            return (
              <text
                key={t.id}
                x={t.x}
                y={t.y}
                fontSize={t.size}
                fontWeight={t.weight}
                textAnchor={t.anchor}
                className={t.layer === 'dimtext' ? 'k-dimtext' : undefined}
              >
                {t.s}
              </text>
            );
          })}
      </g>
    </svg>
  );
});

export default Drawing;
