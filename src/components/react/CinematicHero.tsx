import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Drawing from './Drawing';
import { SHEET, type Layer } from '../../lib/bh001';
import { usePrefersReducedMotion } from './hooks';
import { SITE } from '../../config';

gsap.registerPlugin(ScrollTrigger);

/**
 * The workflow IS the hero. One sticky stage, scrubbed by scroll:
 *   torn scan -> scanner clean (Three.js) -> vectors drawn -> vellum layers lift apart -> files slide out.
 * Everything is driven from a single progress value; no React re-render per frame.
 */

const SCAN = '/bh-001/scan-aligned.webp';
const CLEAN = '/bh-001/scan-cleaned.webp';

const LAYERS: Array<{ key: string; name: string; color: string; layers: Layer[] }> = [
  { key: 'object', name: 'Outline', color: 'var(--l-object)', layers: ['object', 'thin', 'hatch', 'border'] },
  { key: 'center', name: 'Center lines', color: 'var(--red)', layers: ['center'] },
  { key: 'hidden', name: 'Hidden lines', color: 'var(--blue)', layers: ['hidden'] },
  { key: 'dim', name: 'Sizes', color: 'var(--green)', layers: ['dim'] },
];

const STEPS = [
  { t: 'Clean', d: 'Coffee stains, folds and over 4,000 specks are removed in under 3 seconds. You do not need to clean the scan first.' },
  { t: 'Redraw', d: 'Every straight edge becomes one clean line, and every curve a true circle or arc. Nothing is guessed.' },
  { t: 'Sort', d: 'Outlines, center lines, hidden lines and sizes each go on their own layer, so you can switch them on or off.' },
  { t: 'Download', d: 'You get DXF, SVG and JSON files. The DXF opens straight in AutoCAD and other CAD software.' },
];

const FILES = [
  { name: 'BH-001.dxf', sub: 'For your CAD software' },
  { name: 'BH-001.svg', sub: 'For viewing and printing' },
  { name: 'BH-001.json', sub: 'For your own programs' },
];

/** Scroll length of the hero story: the track, less the extra screen over which the next sheet slides in. */
const travel = (root: HTMLElement) => {
  const next = document.querySelector<HTMLElement>('.proof');
  const overlap = next ? Math.max(0, -parseFloat(getComputedStyle(next).marginTop) || 0) : 0;
  return Math.max(1, root.offsetHeight - window.innerHeight - overlap);
};

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const seg = (p: number, a: number, b: number) => c01((p - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
const stageAt = (p: number) => (p < 0.07 ? 0 : p < 0.27 ? 1 : p < 0.5 ? 2 : p < 0.79 ? 3 : 4);

/* ------------------------------------------------------------- scanner shader */
type GL = { set: (line: number, laser: number) => void; resize: () => void; dispose: () => void };

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const FRAG = `
precision highp float;
uniform sampler2D uScan; uniform sampler2D uClean;
uniform float uLine; uniform float uLaser; uniform float uTime; uniform vec2 uRes;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  float y = 1.0 - vUv.y;
  vec4 s = texture2D(uScan, vUv);
  vec4 c = texture2D(uClean, vUv);
  float px = 1.0 / uRes.y;
  float j = (hash(vec2(floor(vUv.x * uRes.x / 3.0), floor(uTime * 30.0))) - 0.5) * 3.0 * px;
  float k = smoothstep(uLine + 1.5 * px + j, uLine - 1.5 * px + j, y);
  vec4 col = mix(s, c, k);
  float fresh = 1.0 - clamp((uLine - y) / 0.08, 0.0, 1.0);
  col.rgb = mix(col.rgb, col.rgb * vec3(1.0, 0.9, 0.88), fresh * k * 0.5 * uLaser);
  float d = abs(y - uLine) * uRes.y;
  float beam = exp(-d * d / 3.0) + exp(-d / 16.0) * 0.38;
  col.rgb = mix(col.rgb, vec3(0.843, 0.208, 0.165), clamp(beam * uLaser, 0.0, 1.0) * step(0.02, col.a));
  gl_FragColor = col;
}`;

async function createGL(canvas: HTMLCanvasElement): Promise<GL | null> {
  const THREE = await import('three');
  let renderer: InstanceType<typeof THREE.WebGLRenderer>;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, premultipliedAlpha: false, powerPreference: 'low-power' });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const loader = new THREE.TextureLoader();
  const [scan, clean] = await Promise.all([loader.loadAsync(SCAN), loader.loadAsync(CLEAN)]);
  for (const t of [scan, clean]) {
    t.colorSpace = THREE.NoColorSpace;
    t.minFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
    t.premultiplyAlpha = false;
  }
  const uniforms = {
    uScan: { value: scan }, uClean: { value: clean }, uLine: { value: 0 }, uLaser: { value: 0 },
    uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) },
  };
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false });
  const plane = new THREE.PlaneGeometry(2, 2);
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(plane, material));
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const draw = () => renderer.render(scene, camera);
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
    draw();
  };
  resize();
  return {
    set(line, laser) {
      uniforms.uLine.value = line;
      uniforms.uLaser.value = laser;
      uniforms.uTime.value = performance.now() / 1000;
      draw();
    },
    resize,
    dispose() { plane.dispose(); material.dispose(); scan.dispose(); clean.dispose(); renderer.dispose(); },
  };
}

/* ------------------------------------------------------------------ hero */
export default function CinematicHero() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glRef = useRef<GL | null>(null);
  const pRef = useRef(0);
  const pathsRef = useRef<SVGPathElement[]>([]);
  const [stage, setStage] = useState(0);
  const [gl, setGl] = useState(false);
  const reduced = usePrefersReducedMotion();

  // collect the drawable geometry once, in replay order, across the four layer sheets
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const paths = Array.from(root.querySelectorAll<SVGPathElement>('.cine__layer path[data-o]'));
    paths.sort((a, b) => Number(a.dataset.o) - Number(b.dataset.o));
    for (const el of paths) {
      el.setAttribute('pathLength', '1');
      el.style.strokeDasharray = '1 1';
    }
    pathsRef.current = paths;
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const stageEl = stageRef.current;
    if (!root || !stageEl) return;
    let lastStage = -1;
    const drawn = new Float32Array(pathsRef.current.length).fill(-1);

    const apply = (p: number) => {
      pRef.current = p;
      // 1. scanner sweep
      const line = ease(seg(p, 0.06, 0.26)) * 1.02;
      const laser = line > 0.002 && line < 0.998 ? 1 : 0;
      glRef.current?.set(line, laser);
      // 2. vectors draw, raster lifts off, fresh paper settles
      const d = seg(p, 0.27, 0.48);
      const paths = pathsRef.current;
      const n = paths.length;
      for (let i = 0; i < n; i++) {
        const v = c01((d - (i / n) * 0.78) / 0.22);
        if (Math.abs(v - drawn[i]) > 0.002) {
          drawn[i] = v;
          paths[i].style.strokeDashoffset = String(1 - v);
        }
      }
      const fade = ease(seg(p, 0.38, 0.5));
      // 3. vellum layers lift apart, hold, settle
      const e = ease(seg(p, 0.5, 0.61)) * (1 - ease(seg(p, 0.72, 0.8)));
      // 4. files slide out
      const f = (j: number) => ease(seg(p, 0.81 + j * 0.035, 0.9 + j * 0.035));
      const s = stageEl.style;
      s.setProperty('--line', `${(line * 100).toFixed(2)}%`);
      s.setProperty('--laser', String(laser));
      s.setProperty('--fade', fade.toFixed(4));
      s.setProperty('--ann', ease(seg(p, 0.43, 0.5)).toFixed(4));
      s.setProperty('--tilt', (1 - ease(seg(p, 0.3, 0.48))).toFixed(4));
      s.setProperty('--e', e.toFixed(4));
      s.setProperty('--x', ease(seg(p, 0.8, 0.9)).toFixed(4));
      s.setProperty('--f0', f(0).toFixed(4));
      s.setProperty('--f1', f(1).toFixed(4));
      s.setProperty('--f2', f(2).toFixed(4));
      s.setProperty('--p', p.toFixed(4));
      const st = stageAt(p);
      if (st !== lastStage) { lastStage = st; setStage(st); }
    };

    if (reduced) {
      apply(0.66); // rebuilt and layered, at rest
      setStage(0);
      return;
    }

    apply(0);
    const proxy = { p: 0 };
    const tween = gsap.to(proxy, {
      p: 1,
      ease: 'none',
      onUpdate: () => apply(proxy.p),
      scrollTrigger: { trigger: root, start: 'top top', end: () => `+=${travel(root)}`, scrub: 0.7 },
    });
    return () => { tween.scrollTrigger?.kill(); tween.kill(); };
  }, [reduced]);

  // WebGL scanner: an enhancement, loaded after first paint
  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    const start = () => {
      if (!canvas || cancelled) return;
      createGL(canvas).then((g) => {
        if (cancelled) { g?.dispose(); return; }
        if (!g) return;
        glRef.current = g;
        const p = pRef.current;
        const line = ease(seg(p, 0.06, 0.26)) * 1.02;
        g.set(line, line > 0.002 && line < 0.998 ? 1 : 0);
        setGl(true);
      }).catch(() => {});
    };
    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    if (ric) ric(start, { timeout: 900 }); else setTimeout(start, 150);
    const ro = new ResizeObserver(() => {
      glRef.current?.resize();
      const p = pRef.current;
      const line = ease(seg(p, 0.06, 0.26)) * 1.02;
      glRef.current?.set(line, line > 0.002 && line < 0.998 ? 1 : 0);
    });
    if (canvas) ro.observe(canvas);
    return () => { cancelled = true; ro.disconnect(); glRef.current?.dispose(); glRef.current = null; };
  }, []);

  const jumpTo = (frac: number) => {
    const root = rootRef.current;
    if (!root) return;
    const top = root.getBoundingClientRect().top + window.scrollY;
    const y = top + travel(root) * frac;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } | null }).__lenis;
    if (lenis) lenis.scrollTo(y, { duration: 2.2 }); else window.scrollTo({ top: y, behavior: 'smooth' });
  };

  return (
    <div className={`cine${reduced ? ' is-static' : ''}`} ref={rootRef}>
      <div className="cine__stage" ref={stageRef} data-stage={stage}>
        {/* ---------------- words */}
        <div className="cine__words">
          <div className={`cine__cap cine__cap--intro${stage === 0 ? ' is-on' : ''}`} aria-hidden={stage !== 0} inert={stage !== 0}>
            <h1 id="hero-title" className="t-display cine__title">
              <span>Turn paper drawings into CAD files.</span>{' '}
              <span>No redrawing by hand.</span>
            </h1>
            <p className="cine__sub">Redrawing one by hand costs about $150 and takes 48 hours. Just upload a scan instead.</p>
            <div className="cine__ctas">
              <a className="btn btn--primary" href={SITE.appUrl}>Upload a drawing</a>
              <button type="button" className="btn btn--ghost" onClick={() => jumpTo(0.5)}>See how it works</button>
            </div>
            <p className="t-small cine__fine">Free to try in your browser. No sign-up. Files up to {SITE.maxUploadMB}&nbsp;MB.</p>
          </div>

          {STEPS.map((s, i) => (
            <div key={s.t} className={`cine__cap${stage === i + 1 ? ' is-on' : ''}`} aria-hidden={stage !== i + 1} inert={stage !== i + 1}>
              <p className="cine__n t-num">{String(i + 1).padStart(2, '0')} / 04</p>
              <h2 className="cine__h">{s.t}.</h2>
              <p className="cine__d">{s.d}</p>
              {i === 3 && (
                <div className="cine__ctas">
                  <a className="btn btn--primary" href={SITE.appUrl}>Upload a drawing</a>
                  <a className="btn btn--ghost" href="#proof">See before and after</a>
                </div>
              )}
            </div>
          ))}

          <ol className="cine__rail" aria-label="Rebuild stages">
            {STEPS.map((s, i) => (
              <li key={s.t} className={stage === i + 1 ? 'is-on' : stage > i + 1 ? 'is-done' : ''}>
                <button type="button" onClick={() => jumpTo([0.17, 0.4, 0.66, 0.92][i])}>{s.t}</button>
              </li>
            ))}
          </ol>
        </div>

        {/* ---------------- the sheet */}
        <div className="cine__table">
          <div className="cine__sheet" role="img" aria-label="A torn, coffee-stained drawing of a bearing housing is cleaned, redrawn as CAD lines and split into layers">
            <div className="cine__paper" />
            <div className={`cine__raster${gl ? ' is-gl' : ''}`}>
              <img className="cine__scan" src={SCAN} width={SHEET.w} height={SHEET.h} alt="" fetchPriority="high" decoding="async" draggable={false} />
              <img className="cine__clean" src={CLEAN} width={SHEET.w} height={SHEET.h} alt="" decoding="async" draggable={false} />
              <canvas ref={canvasRef} className="cine__gl" aria-hidden="true" />
              <div className="cine__laser" aria-hidden="true" />
            </div>
            {LAYERS.map((l, i) => (
              <div key={l.key} className={`cine__layer cine__layer--${l.key}`} style={{ ['--i' as string]: i }}>
                <Drawing layers={l.layers} ordered />
                <span className="cine__tab" style={{ ['--c' as string]: l.color }}>
                  <i aria-hidden="true" />{l.name}
                </span>
              </div>
            ))}
          </div>

          <div className="cine__files" aria-hidden={stage !== 4}>
            {FILES.map((f, j) => (
              <div key={f.name} className="cine__file" style={{ ['--j' as string]: j }}>
                <span className="t-mono">{f.name}</span>
                <span>{f.sub}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="cine__hint" aria-hidden="true">Scroll to see it happen</p>
        <div className="cine__progress" aria-hidden="true"><span /></div>
      </div>
    </div>
  );
}
