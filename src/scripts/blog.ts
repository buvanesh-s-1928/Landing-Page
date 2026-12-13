/** Small behaviour for the blog: draw figures on arrival, layer filter, reading progress, article contents. */
const figures = document.querySelectorAll('.draw');
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }),
  { rootMargin: '0px 0px -8% 0px' },
);
figures.forEach((el) => io.observe(el));

const buttons = document.querySelectorAll<HTMLButtonElement>('.layers-bar button');
buttons.forEach((b) => b.addEventListener('click', () => {
  const cat = b.dataset.cat ?? '';
  buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  document.querySelectorAll<HTMLElement>('.sheets .psheet').forEach((s) => {
    s.hidden = cat !== '' && s.dataset.cat !== cat;
    if (!s.hidden) s.classList.add('in');
  });
}));

const nav = document.querySelector('[data-nav]');
const bar = document.querySelector<HTMLElement>('.progress');
const body = document.querySelector<HTMLElement>('.post-body');
const heads = [...document.querySelectorAll<HTMLElement>('.post-body h2')];
const links = [...document.querySelectorAll<HTMLAnchorElement>('.toc a')];
const onBlog = document.body.querySelector('[data-blog]');

function onScroll() {
  if (onBlog) nav?.classList.toggle('is-scrolled', scrollY > 8);
  if (bar && body) {
    const r = body.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
    bar.style.setProperty('--p', String(p));
    bar.classList.toggle('on', p > 0 && p < 1);
    const label = bar.querySelector('b');
    if (label) label.textContent = `${Math.round(p * 100)}%`;
  }
  if (links.length) {
    let i = 0;
    heads.forEach((h, n) => { if (h.getBoundingClientRect().top < innerHeight * 0.35) i = n; });
    links.forEach((a, n) => (n === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();
