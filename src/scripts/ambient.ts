/**
 * Chapter transitions and background motion:
 *   - cutting-plane lines draw as a chapter arrives
 *   - the stage under a sliding sheet sinks back
 *   - background drawings appear, run only while on screen, and follow the scroll
 *   - paper things settle into place
 * Styles in styles/ambient.css. Under prefers-reduced-motion everything is simply shown, still.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const each = <T extends Element = HTMLElement>(s: string) => Array.from(document.querySelectorAll<T>(s));
/** Writes a 0..1 scroll progress between two ScrollTrigger positions into a CSS variable. */
const follow = (target: HTMLElement, name: string, vars: ScrollTrigger.Vars) => {
  const set = (self: ScrollTrigger) => target.style.setProperty(name, self.progress.toFixed(3));
  ScrollTrigger.create({ ...vars, onUpdate: set, onRefresh: set });
};

/* --------------------------------------------------------- cutting planes */
for (const cut of each('[data-cut]')) {
  if (reduced) cut.style.setProperty('--p', '1');
  else follow(cut, '--p', { trigger: cut, start: 'top 96%', end: 'top 58%' });
}

/* ------------------------------------------------- the sheet sliding over */
if (!reduced) {
  const pairs: Array<[string, string]> = [['.proof', '.hero-cine'], ['#bottleneck', '.proof']];
  for (const [over, under] of pairs) {
    const next = document.querySelector<HTMLElement>(over);
    const below = document.querySelector<HTMLElement>(under);
    if (next && below) follow(below, '--under', { trigger: next, start: 'top bottom', end: 'top top' });
  }
}

/* ----------------------------------------------------- background drawings */
const drawings = each('[data-amb]');
const loops = (el: Element, on: boolean) => {
  for (const svg of el.querySelectorAll<SVGSVGElement>('svg')) {
    if (on) svg.unpauseAnimations();
    else svg.pauseAnimations();
  }
};

if (reduced) {
  for (const amb of drawings) {
    amb.classList.add('is-seen');
    // a still frame near the end of each loop, where the circle or part is fully drawn
    for (const svg of amb.querySelectorAll<SVGSVGElement>('svg')) { svg.pauseAnimations(); svg.setCurrentTime(10.5); }
  }
} else {
  const watch = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) target.classList.add('is-seen');
      target.classList.toggle('is-live', isIntersecting);
      loops(target, isIntersecting);
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  for (const amb of drawings) {
    loops(amb, false);
    watch.observe(amb);
    if (amb.parentElement) follow(amb, '--sp', { trigger: amb.parentElement, start: 'top bottom', end: 'bottom top' });
  }
}

/* ------------------------------------------------- the air-gapped diagram */
const airgap = document.querySelector<HTMLElement>('.airgap');
const diagram = airgap?.querySelector<SVGSVGElement>('.airgap__svg');
if (airgap && diagram) {
  diagram.pauseAnimations();
  if (!reduced) {
    new IntersectionObserver(([entry]) => {
      airgap.classList.toggle('is-live', entry.isIntersecting);
      if (entry.isIntersecting) diagram.unpauseAnimations();
      else diagram.pauseAnimations();
    }, { threshold: 0.15 }).observe(airgap);
  }
}

/* ------------------------------------------- paper things settling in place */
// Done with the Web Animations API so no attribute changes on elements React hydrates later, and each
// element goes back to its own styles once it has landed.
if (!reduced && 'IntersectionObserver' in window) {
  const waiting = new Map<Element, Animation>();
  const land = (el: Element, order: number) => {
    const rise = waiting.get(el);
    if (!rise) return;
    settle.unobserve(el);
    waiting.delete(el);
    rise.effect?.updateTiming({ delay: Math.min(order, 6) * 70 });
    rise.onfinish = () => rise.cancel();
    rise.play();
  };
  const settle: IntersectionObserver = new IntersectionObserver((entries) => {
    let i = 0;
    for (const { target, isIntersecting } of entries) if (isIntersecting) land(target, i++);
  }, { rootMargin: '0px 0px -6% 0px' });
  // a jump (a nav link, a hard fling) can carry something past before it is ever seen arriving:
  // when scrolling stops, nothing on screen or above it may still be waiting
  ScrollTrigger.addEventListener('scrollEnd', () => {
    let i = 0;
    for (const el of [...waiting.keys()]) if (el.getBoundingClientRect().top < window.innerHeight * 0.94) land(el, i++);
  });
  const paper = '.calc, .arcz__panel, .fmt, .opens__label, .opens__list li, .airgap__fig, .airgap__facts > div, '
    + '.bom thead tr, .bom tbody tr, .bom__note, .acc__item, .up, .fig-caption, .foot .tb, .foot__legal';
  for (const el of each(paper)) {
    if (el.getBoundingClientRect().top < window.innerHeight * 0.95) continue; // never blink out what is in view
    const rise = el.animate(
      [{ opacity: 0, translate: '0 30px' }, { opacity: 1, translate: '0 0' }],
      { duration: 900, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'both' },
    );
    rise.pause();
    waiting.set(el, rise);
    settle.observe(el);
  }
}
