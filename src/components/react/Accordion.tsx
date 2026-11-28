import { useId, useState } from 'react';
import { motion } from 'motion/react';
import { usePrefersReducedMotion } from './hooks';

type Item = { title: string; summary?: string; body: string | string[] };

/**
 * Answers stay in the server-rendered HTML even when collapsed (good for search and
 * AI crawlers); closed panels are inert so keyboard and screen readers skip them.
 */
export default function Accordion({ items, variant = 'faq', defaultOpen = -1 }: { items: Item[]; variant?: 'faq' | 'notes'; defaultOpen?: number }) {
  const uid = useId().replace(/:/g, '');
  const [open, setOpen] = useState<number>(defaultOpen);
  const reduced = usePrefersReducedMotion();

  return (
    <div className={`acc acc--${variant}`}>
      {items.map((it, i) => {
        const isOpen = open === i;
        const paras = Array.isArray(it.body) ? it.body : [it.body];
        return (
          <div key={i} className={`acc__item${isOpen ? ' is-open' : ''}`}>
            <h3 className="acc__h">
              <button
                type="button"
                id={`${uid}-b${i}`}
                className="acc__btn"
                aria-expanded={isOpen}
                aria-controls={`${uid}-p${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
              >
                <span className="acc__title">
                  {it.title}
                  {it.summary && <span className="acc__summary">{it.summary}</span>}
                </span>
                <span className="acc__icon" aria-hidden="true">
                  <svg viewBox="0 0 16 16"><path d="M2 8h12" /><path className="acc__v" d="M8 2v12" /></svg>
                </span>
              </button>
            </h3>
            <motion.div
              id={`${uid}-p${i}`}
              role="region"
              aria-labelledby={`${uid}-b${i}`}
              className="acc__panel"
              initial={false}
              animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
              transition={reduced ? { duration: 0 } : { height: { duration: 0.42, ease: [0.16, 1, 0.3, 1] }, opacity: { duration: 0.25 } }}
              style={{ overflow: 'hidden' }}
              inert={!isOpen}
            >
              <div className="acc__body">
                {paras.map((p, j) => <p key={j}>{p}</p>)}
              </div>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
