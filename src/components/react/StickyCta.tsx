import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { safeStorage } from './hooks';
import { SITE } from '../../config';

const KEY = 'zf-sticky-dismissed';

/** A small, dismissible reminder once the hero is out of view; hides near the upload section. */
export default function StickyCta() {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    setDismissed(safeStorage()?.getItem(KEY) === '1');
    const hero = document.getElementById('top');
    // stay out of the way of the upload section, the footer and the closing title card
    const quiet = [document.getElementById('try'), document.querySelector('.foot'), document.querySelector('[data-fin]')].filter(Boolean) as Element[];
    const visible = new Set<Element>();
    let pastHero = false;
    const update = () => setShow(pastHero && visible.size === 0);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === hero) pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
        else if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target);
      }
      update();
    }, { threshold: 0 });
    if (hero) io.observe(hero);
    quiet.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const close = () => {
    setDismissed(true);
    try { safeStorage()?.setItem(KEY, '1'); } catch { /* private mode */ }
  };

  return (
    <AnimatePresence>
      {show && !dismissed && (
        <motion.aside
          className="sticky"
          aria-label="Try ZAiFi CAD"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="sticky__text">
            <b>Got a stained drawing?</b>
            <span>Get a clean copy free. No sign-up.</span>
          </p>
          <a className="btn btn--primary btn--sm" href={SITE.appUrl}>Upload a drawing</a>
          <button type="button" className="sticky__close" onClick={close} aria-label="Dismiss">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg>
          </button>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
