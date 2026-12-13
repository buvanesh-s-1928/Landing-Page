/**
 * Page-level motion: Lenis smooth scrolling wired into GSAP ScrollTrigger, the hero
 * headline reveal, section headline reveals, the layer explode, and the nav state.
 * Everything here is skipped under prefers-reduced-motion.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);
if (import.meta.env.DEV) (window as unknown as { __ST?: typeof ScrollTrigger }).__ST = ScrollTrigger;

const root = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const NAV_OFFSET = -72;

/* --------------------------------------------------------------- scrolling */
let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.11, smoothWheel: true, anchors: { offset: NAV_OFFSET }, autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}
(window as unknown as { __lenis?: Lenis | null }).__lenis = lenis;

// Keep the mobile menu from scrolling the page behind it.
new MutationObserver(() => {
  if (!lenis) return;
  if (root.classList.contains('menu-open')) lenis.stop(); else lenis.start();
}).observe(root, { attributes: true, attributeFilter: ['class'] });

/* --------------------------------------------------------------- nav state */
const nav = document.querySelector<HTMLElement>('[data-nav]');
const setScrolled = () => nav?.classList.toggle('is-scrolled', window.scrollY > 8);
setScrolled();
window.addEventListener('scroll', setScrolled, { passive: true });

const links = new Map<string, HTMLAnchorElement>();
document.querySelectorAll<HTMLAnchorElement>('[data-navlink]').forEach((a) => links.set(a.dataset.navlink!, a));
links.forEach((a, id) => {
  const section = document.getElementById(id);
  if (!section) return;
  ScrollTrigger.create({
    trigger: section,
    start: 'top 45%',
    end: 'bottom 45%',
    onToggle: (self) => {
      if (self.isActive) {
        links.forEach((l) => l.removeAttribute('aria-current'));
        a.setAttribute('aria-current', 'true');
      } else if (a.getAttribute('aria-current')) {
        a.removeAttribute('aria-current');
      }
    },
  });
});

/* ------------------------------------------------------------- hero reveal */
const heroTitle = document.querySelector<HTMLElement>('[data-hero-title]');
const heroIns = gsap.utils.toArray<HTMLElement>('[data-hero-in]');
const fontsReady = Promise.race([
  document.fonts?.ready ?? Promise.resolve(),
  new Promise((r) => setTimeout(r, 1200)),
]);

fontsReady.then(() => {
  if (!heroTitle) return;
  // If the CSS safety net has already shown the headline (slow network), don't hide it again.
  const late = performance.now() > 1250;
  if (reduced || late) {
    gsap.set([heroTitle, ...heroIns], { autoAlpha: 1 });
    return;
  }
  SplitText.create(heroTitle, {
    type: 'lines',
    mask: 'lines',
    linesClass: 'split-line',
    autoSplit: true,
    onSplit(self) {
      gsap.set(heroTitle, { autoAlpha: 1 });
      return gsap.from(self.lines, { yPercent: 108, duration: 1.05, ease: 'expo.out', stagger: 0.09, delay: 0.05 });
    },
  });
  gsap.fromTo(heroIns, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, delay: 0.42 });
});

/* --------------------------------------------- chapter words, in sequence */
// A chapter's words arrive together: its label, the headline line by line, then the paragraph line by
// line, then any details. Each split is undone once it has played, so the text is plain again.
if (!reduced) {
  root.classList.add('text-motion');
  fontsReady.then(() => {
    gsap.utils.toArray<HTMLElement>('.section-head, .faq__head, .try__copy, .proof__words').forEach((group) => {
      const heading = group.querySelector<HTMLElement>('h2');
      const paras = Array.from(group.querySelectorAll<HTMLElement>('.t-lead, .chap__d, .try__alt, .faq__more'));
      const rows = Array.from(group.querySelectorAll<HTMLElement>('.proof__facts > div, .proof__orig'));
      const split = (el: HTMLElement) =>
        // aria off for paragraphs: their links must stay reachable while split
        SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'split-line', aria: el === heading ? 'auto' : 'none' });
      const splits = [...(heading ? [heading] : []), ...paras].map(split);
      const tl = gsap.timeline({ paused: true, onComplete: () => splits.forEach((x) => x.revert()) });
      splits.forEach((x, i) => {
        const isHeading = i === 0 && !!heading;
        tl.from(x.lines, {
          yPercent: 110,
          duration: isHeading ? 0.95 : 0.8,
          ease: 'expo.out',
          stagger: isHeading ? 0.09 : 0.065,
        }, isHeading ? 0.08 : 0.3 + (i - 1) * 0.18);
      });
      if (rows.length) tl.from(rows, { autoAlpha: 0, x: -18, duration: 0.7, ease: 'expo.out', stagger: 0.09 }, 0.6);
      // trigger on the section: the proof and FAQ words are sticky, so their own position moves
      const section = group.closest('section') ?? group;
      ScrollTrigger.create({
        trigger: section,
        start: section.classList.contains('proof') ? 'top 58%' : 'top 70%',
        once: true,
        onEnter: () => { group.classList.add('is-in'); tl.play(); },
      });
    });
    ScrollTrigger.refresh();
  });
}

/* ------------------------------------- proof: vellum slides over the scan */
const proof = document.querySelector<HTMLElement>('[data-proof]');
if (proof) {
  const stage = proof.querySelector<HTMLElement>('.proof__stage')!;
  const c01 = (v: number) => Math.max(0, Math.min(1, v));
  const ease = (t: number) => t * t * (3 - 2 * t);
  const set = (p: number) => {
    const v = ease(c01((p - 0.08) / 0.55));
    const lift = Math.sin(Math.PI * c01((p - 0.6) / 0.35));
    stage.style.setProperty('--vx', `${(115 * (1 - v)).toFixed(2)}%`);
    stage.style.setProperty('--vr', `${(6 * (1 - v) + 0.5).toFixed(2)}deg`);
    stage.style.setProperty('--sr', `${(-3 + 1.6 * v).toFixed(2)}deg`);
    stage.style.setProperty('--lift', lift.toFixed(3));
  };
  if (reduced) set(0.7);
  else {
    const proxy = { p: 0 };
    gsap.to(proxy, {
      p: 1, ease: 'none', onUpdate: () => set(proxy.p),
      scrollTrigger: {
        trigger: proof, start: 'top top', scrub: 0.8,
        // stop before the next sheet starts sliding over (the negative margin on #bottleneck)
        end: () => {
          const next = document.getElementById('bottleneck');
          const overlap = next ? Math.max(0, -parseFloat(getComputedStyle(next).marginTop) || 0) : 0;
          return `+=${Math.max(1, proof.offsetHeight - window.innerHeight - overlap)}`;
        },
      },
    });
  }
}

/* --------------------------------------- cost: the four methods are dealt */
const cards = gsap.utils.toArray<HTMLElement>('[data-methods] .method');
if (cards.length && !reduced) {
  cards.forEach((card, i) => {
    gsap.from(card, {
      y: 140 + i * 30, x: -60 + i * 10, rotate: -10 + i * 5, autoAlpha: 0, ease: 'none',
      scrollTrigger: { trigger: '[data-methods]', start: `top ${96 - i * 4}%`, end: `top ${52 - i * 4}%`, scrub: 0.8 },
    });
  });
}

/* ------------------------------------------------- pricing: stamp the free row */
const stamp = document.querySelector<HTMLElement>('.stamp');
if (stamp && !reduced) {
  gsap.from(stamp, {
    scale: 2.2, autoAlpha: 0, rotate: 8, duration: 0.5, ease: 'back.out(2.2)',
    scrollTrigger: { trigger: stamp, start: 'top 80%', once: true },
  });
}

/* ------------------------------------------------ closing title card */
// The wordmark goes through the product: stained scrap -> scan -> CAD construction -> finished drawing.
const fin = document.querySelector<HTMLElement>('[data-fin]');
if (fin) {
  const $ = <T extends Element>(s: string) => fin.querySelector<T>(s)!;
  const svg = $<SVGSVGElement>('.fin__svg');
  const wobble = $<SVGFEDisplacementMapElement>('[data-fin-wobble]');
  const dirty = $<SVGRectElement>('[data-fin-dirty]');
  const clean = $<SVGRectElement>('[data-fin-clean]');
  const datum = $<SVGRectElement>('[data-fin-datum]');
  const laser = $<SVGLineElement>('[data-fin-laser]');
  const scrapG = $<SVGGElement>('[data-fin-scrap]');
  const hand = $<SVGGElement>('[data-fin-hand]');
  const cons = $<SVGGElement>('[data-fin-cons]');
  const fillG = $<SVGGElement>('[data-fin-fill]');
  const dims = $<SVGGElement>('[data-fin-dims]');
  const cadFill = $<SVGGElement>('[data-fin-cadfill]');
  const outlines = Array.from(fin.querySelectorAll<SVGPathElement>('[data-fin-outline] path'));
  const cadOutlines = Array.from(fin.querySelectorAll<SVGPathElement>('[data-fin-cadoutline] path'));
  const grips = Array.from(fin.querySelectorAll<SVGGElement>('[data-fin-grips] > g'));
  const cap = $<HTMLElement>('[data-fin-cap]');
  const tb = $<HTMLElement>('[data-fin-tb]');
  const c01 = (v: number) => Math.max(0, Math.min(1, v));
  const seg = (p: number, a: number, b: number) => c01((p - a) / (b - a));
  const ease = (t: number) => t * t * (3 - 2 * t);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
  const CAPS: Array<[number, string]> = [[0, 'An old drawing.'], [0.1, 'Scanning it.'], [0.36, 'Redrawing it.'], [0.56, 'Adding sizes.'], [0.84, 'ZAiFi CAD.']];
  let lastCap = '';

  const apply = (p: number) => {
    // camera: close on the scrap, then pull back to the full sheet
    const cam = ease(seg(p, 0, 0.55));
    svg.style.transform = `scale(${lerp(1.3, 1, cam).toFixed(4)}) rotate(${lerp(-2.6, 0, ease(seg(p, 0.04, 0.45))).toFixed(3)}deg)`;
    // scan: a vertical laser crosses left to right; behind it stains go and the ink straightens
    const sweep = ease(seg(p, 0.1, 0.34));
    const lx = lerp(-260, 2600, sweep);
    laser.setAttribute('x1', String(lx));
    laser.setAttribute('x2', String(lx));
    laser.style.opacity = sweep > 0.001 && sweep < 0.999 ? '1' : '0';
    dirty.setAttribute('x', String(lx));
    clean.setAttribute('width', String(lx + 400));
    const straight = ease(seg(p, 0.12, 0.4));
    wobble.setAttribute('scale', (48 * (1 - straight)).toFixed(2));
    hand.style.setProperty('--hand-ink', mix([38, 52, 94], [18, 20, 22], straight));
    scrapG.style.opacity = String(1 - ease(seg(p, 0.36, 0.5)));
    hand.style.opacity = String(1 - ease(seg(p, 0.42, 0.56)));
    // construction: datums and center marks, then outlines drawn letter by letter, grips, dimensions
    datum.setAttribute('width', String(lerp(0, 4200, ease(seg(p, 0.34, 0.5)))));
    cons.style.opacity = String(1 - 0.6 * ease(seg(p, 0.84, 0.95)));
    const d = seg(p, 0.38, 0.58);
    outlines.forEach((el, i) => { el.style.strokeDashoffset = String(1 - c01((d - i * 0.14) / 0.44)); });
    grips.forEach((g, i) => { g.style.opacity = String(ease(seg(p, 0.46 + i * 0.025, 0.54 + i * 0.025)) * (1 - 0.75 * ease(seg(p, 0.84, 0.95)))); });
    dims.style.opacity = String(ease(seg(p, 0.56, 0.66)) * (1 - 0.5 * ease(seg(p, 0.88, 0.98))));
    fillG.style.opacity = String(ease(seg(p, 0.66, 0.8)));
    const cd = seg(p, 0.7, 0.84);
    cadOutlines.forEach((el, i) => { el.style.strokeDashoffset = String(1 - c01((cd - i * 0.2) / 0.6)); });
    cadFill.style.opacity = String(ease(seg(p, 0.8, 0.9)));
    // title block and caption
    const t = ease(seg(p, 0.86, 0.97));
    tb.style.opacity = String(t);
    tb.style.transform = `translateY(${((1 - t) * 24).toFixed(1)}px)`;
    const c = CAPS.reduce((acc, [at, text]) => (p >= at ? text : acc), '');
    if (c !== lastCap) { lastCap = c; cap.textContent = c; }
  };

  if (reduced) {
    apply(1);
  } else {
    apply(0);
    const proxy = { p: 0 };
    gsap.to(proxy, {
      p: 1,
      ease: 'none',
      onUpdate: () => apply(proxy.p),
      scrollTrigger: { trigger: fin, start: 'top top', end: 'bottom bottom', scrub: 0.8 },
    });
    ScrollTrigger.create({ trigger: fin, start: 'top 10%', toggleClass: { targets: '[data-nav]', className: 'is-away' } });
  }
}

/* ------------------------------------------- recalc after islands hydrate */
let refreshTimer = 0;
const refreshSoon = () => {
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 220);
};
window.addEventListener('load', refreshSoon);
const main = document.getElementById('main');
if (main) new ResizeObserver(refreshSoon).observe(main);
