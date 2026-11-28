import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { motion } from 'motion/react';

type Row = [code: string, value: string, note?: string];

const DXF_ROWS: Row[] = [
  ['0', 'SECTION'], ['2', 'HEADER'],
  ['9', '$ACADVER'], ['1', 'AC1032', 'AutoCAD 2018 format'],
  ['9', '$INSUNITS'], ['70', '4', 'millimetres'],
  ['0', 'ENDSEC'],
  ['0', 'SECTION'], ['2', 'ENTITIES'],
  ['0', 'CIRCLE', 'Ø14 through-hole'], ['8', 'OBJECT', 'layer'],
  ['10', '20.0', 'center x'], ['20', '30.0', 'center y'], ['40', '7.0', 'radius'],
  ['0', 'ARC', 'R3 corner'], ['8', 'OBJECT'],
  ['10', '107.0'], ['20', '57.0'], ['40', '3.0'],
  ['50', '0.0', 'start angle'], ['51', '90.0', 'end angle'],
  ['0', 'ENDSEC'],
];

function Svg() {
  return (
    <pre className="fmt__code"><code>
      <span className="c-tag">&lt;svg</span> <span className="c-attr">viewBox</span>=<span className="c-str">"0 0 140 60"</span> <span className="c-attr">width</span>=<span className="c-str">"140mm"</span><span className="c-tag">&gt;</span>{'\n'}
      {'  '}<span className="c-tag">&lt;g</span> <span className="c-attr">id</span>=<span className="c-str">"OBJECT"</span> <span className="c-attr">stroke</span>=<span className="c-str">"#121416"</span><span className="c-tag">&gt;</span>{'\n'}
      {'    '}<span className="c-tag">&lt;circle</span> <span className="c-attr">cx</span>=<span className="c-str">"20"</span> <span className="c-attr">cy</span>=<span className="c-str">"30"</span> <span className="c-attr">r</span>=<span className="c-str">"7"</span><span className="c-tag">/&gt;</span>{'\n'}
      {'    '}<span className="c-tag">&lt;path</span> <span className="c-attr">d</span>=<span className="c-str">"M30 60H107A3 3 0 0 0 110 57…"</span><span className="c-tag">/&gt;</span>{'\n'}
      {'  '}<span className="c-tag">&lt;/g&gt;</span>{'\n'}
      {'  '}<span className="c-tag">&lt;g</span> <span className="c-attr">id</span>=<span className="c-str">"CENTER"</span> <span className="c-attr">stroke</span>=<span className="c-str">"#d7352a"</span><span className="c-tag">&gt;</span>…<span className="c-tag">&lt;/g&gt;</span>{'\n'}
      {'  '}<span className="c-tag">&lt;g</span> <span className="c-attr">id</span>=<span className="c-str">"HIDDEN"</span> <span className="c-attr">stroke</span>=<span className="c-str">"#2350e0"</span><span className="c-tag">&gt;</span>…<span className="c-tag">&lt;/g&gt;</span>{'\n'}
      {'  '}<span className="c-tag">&lt;g</span> <span className="c-attr">id</span>=<span className="c-str">"DIMENSION"</span> <span className="c-attr">stroke</span>=<span className="c-str">"#1e8f3e"</span><span className="c-tag">&gt;</span>…<span className="c-tag">&lt;/g&gt;</span>{'\n'}
      <span className="c-tag">&lt;/svg&gt;</span>
    </code></pre>
  );
}

function Json() {
  const k = (s: string) => <span className="c-attr">"{s}"</span>;
  const v = (s: string) => <span className="c-str">"{s}"</span>;
  return (
    <pre className="fmt__code"><code>
      {'{\n'}
      {'  '}{k('units')}: {v('mm')},{'\n'}
      {'  '}{k('entities')}: [{'\n'}
      {'    { '}{k('type')}: {v('circle')}, {k('layer')}: {v('OBJECT')},{'\n'}
      {'      '}{k('center')}: [<span className="c-num">20</span>, <span className="c-num">30</span>], {k('radius')}: <span className="c-num">7</span>{' },\n'}
      {'    { '}{k('type')}: {v('arc')}, {k('layer')}: {v('OBJECT')},{'\n'}
      {'      '}{k('center')}: [<span className="c-num">107</span>, <span className="c-num">57</span>], {k('radius')}: <span className="c-num">3</span>,{'\n'}
      {'      '}{k('start')}: <span className="c-num">0</span>, {k('end')}: <span className="c-num">90</span>{' },\n'}
      {'    { '}{k('type')}: {v('line')}, {k('layer')}: {v('CENTER')},{'\n'}
      {'      '}{k('start')}: [<span className="c-num">10</span>, <span className="c-num">30</span>], {k('end')}: [<span className="c-num">130</span>, <span className="c-num">30</span>]{' }\n'}
      {'  ]\n}'}
    </code></pre>
  );
}

function Dxf() {
  return (
    <div className="fmt__code fmt__dxf" role="table" aria-label="DXF group codes and values" data-lenis-prevent>
      <div className="fmt__dxf-head" role="row">
        <span role="columnheader">Code</span><span role="columnheader">Value</span><span role="columnheader">Meaning</span>
      </div>
      {DXF_ROWS.map(([code, value, note], i) => (
        <div key={i} className={`fmt__dxf-row${code === '0' ? ' is-entity' : ''}`} role="row">
          <span role="cell" className="c-num">{code}</span>
          <span role="cell">{value}</span>
          <span role="cell" className="c-note">{note ?? ''}</span>
        </div>
      ))}
    </div>
  );
}

const TABS: Array<{ id: string; label: string; file: string; lead: string; body: () => ReactNode }> = [
  {
    id: 'dxf',
    label: 'DXF R2018',
    file: 'BH-001.dxf',
    lead: 'The format every CAD and CAM package reads. Lines stay LINE, arcs stay ARC, circles stay CIRCLE, in millimetres.',
    body: Dxf,
  },
  {
    id: 'svg',
    label: 'Layered SVG',
    file: 'BH-001.svg',
    lead: 'Object, center, hidden and dimension lines on separate, color-coded layers, for documentation, the web and laser software.',
    body: Svg,
  },
  {
    id: 'json',
    label: 'Sketch JSON',
    file: 'BH-001.json',
    lead: 'The same geometry as structured data, for your own scripts, imports and automation.',
    body: Json,
  },
];

export default function OutputFormats() {
  const uid = useId().replace(/:/g, '');
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const tabsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const choose = (i: number) => { setTouched(true); setActive(i); };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % TABS.length;
    if (e.key === 'ArrowLeft') next = (i - 1 + TABS.length) % TABS.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = TABS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    choose(next);
    tabsRef.current[next]?.focus();
  };

  const tab = TABS[active];
  const Body = tab.body;

  return (
    <div className="fmt">
      <div className="fmt__tabs" role="tablist" aria-label="Output formats">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => { tabsRef.current[i] = el; }}
            id={`${uid}-tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-controls={`${uid}-panel`}
            tabIndex={i === active ? 0 : -1}
            className={`fmt__tab${i === active ? ' is-active' : ''}`}
            onClick={() => choose(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {t.label}
            {i === active && <motion.span layoutId={`${uid}-ink`} className="fmt__ink" transition={{ type: 'spring', stiffness: 520, damping: 40 }} />}
          </button>
        ))}
      </div>
      <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${tab.id}`} className="fmt__panel sheet">
        <div className="fmt__file">
          <span className="t-mono">{tab.file}</span>
          <span className="fmt__excerpt">Excerpt, simplified for reading</span>
        </div>
        <p className="fmt__lead">{tab.lead}</p>
        <motion.div key={tab.id} initial={touched ? { opacity: 0, y: 6 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}>
          <Body />
        </motion.div>
      </div>
    </div>
  );
}
