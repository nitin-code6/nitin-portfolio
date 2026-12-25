'use client';
import { useCallback, useEffect, useRef } from 'react';
import { RotateCcw } from 'lucide-react';
import styles from './LatencyRace.module.css';

// Measured on CodeArena's submission endpoint, in milliseconds
const RUNS = [
  { name: 'Before', how: 'code runs inside the request', ms: 4748 },
  { name: 'After', how: 'code runs from a queue', ms: 176 }
];

const format = (ms: number) => `${Math.round(ms).toLocaleString('en-US')} ms`;

// Replays one request before and after the fix at real speed, so the difference is felt and not just read.
// It plays each time it comes into view, and again from the button. The finished state is what the server sends.
export default function LatencyRace() {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  // Draws both rows as they stand this long after the start, and says whether either is still going
  const show = useCallback((elapsed: number) => {
    let running = false;
    for (const row of ref.current?.querySelectorAll<HTMLElement>('[data-ms]') ?? []) {
      const total = Number(row.dataset.ms);
      const now = Math.min(elapsed, total);
      running ||= now < total;
      row.dataset.done = String(now === total);
      row.style.setProperty('--done', String(now / total));
      row.querySelector('[data-time]')!.textContent = format(now);
    }
    return running;
  }, []);

  const play = useCallback(() => {
    cancelAnimationFrame(frame.current);
    const started = performance.now();
    const tick = () => {
      if (show(performance.now() - started)) frame.current = requestAnimationFrame(tick);
    };
    tick();
  }, [show]);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let armed = true;
    const check = () => {
      const { top, bottom } = el.getBoundingClientRect();
      const seen = top < window.innerHeight * 0.95 && bottom > 0 && getComputedStyle(el).visibility === 'visible';
      if (seen && armed) play();
      if (!seen) {
        cancelAnimationFrame(frame.current);
        show(0);
      }
      armed = !seen;
    };
    // Scroll-driven styles are a frame behind the scroll event, so each look waits for them to settle
    let look = 0;
    const lookSoon = () => {
      cancelAnimationFrame(look);
      look = requestAnimationFrame(() => {
        look = requestAnimationFrame(check);
      });
    };
    lookSoon();
    window.addEventListener('scroll', lookSoon, { passive: true });
    return () => {
      cancelAnimationFrame(look);
      window.removeEventListener('scroll', lookSoon);
      cancelAnimationFrame(frame.current);
    };
  }, [play, show]);

  return (
    <div className={styles.race} ref={ref} role="group" aria-label="One CodeArena submission, before and after">
      <p className={styles.title}>
        The same request, at real speed
        <button type="button" onClick={play} className={styles.again}>
          <RotateCcw size={15} /> Run again
        </button>
      </p>
      {RUNS.map((run) => (
        <div key={run.name} className={styles.run} data-ms={run.ms} data-done="true">
          <p className={styles.name}>
            <strong>{run.name}</strong> {run.how}
          </p>
          <p className={styles.time}>
            <span className="sr-only">{format(run.ms)}</span>
            <span aria-hidden="true" data-time>{format(run.ms)}</span>
          </p>
          <div className={styles.track}>
            <div className={styles.bar} />
          </div>
        </div>
      ))}
    </div>
  );
}
