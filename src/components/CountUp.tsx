'use client';
import { useEffect, useRef } from 'react';
import { animate, useInView } from 'framer-motion';

// Counts up to values like "700+" or "282x" the first time they scroll into view.
// The real value is what the server renders and what screen readers get.
export default function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });

  useEffect(() => {
    const el = ref.current;
    const match = value.match(/^(\d+)(.*)$/);
    if (!inView || !el || !match) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const controls = animate(0, Number(match[1]), {
      duration: 1.4,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (n) => {
        el.textContent = `${Math.round(n)}${match[2]}`;
      }
    });
    return () => {
      controls.stop();
      el.textContent = value;
    };
  }, [inView, value]);

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden="true">{value}</span>
    </>
  );
}
