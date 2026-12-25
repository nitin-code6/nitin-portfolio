'use client';
import { useEffect, useRef } from 'react';
import Image from 'next/image';
import styles from './Portrait.module.css';

// The portrait and the glow behind it shift by different amounts as the mouse moves, which gives the
// flat picture some depth. Touch screens and visitors who prefer less motion get it still.
export default function Portrait({ className }: { className: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--x', String((e.clientX / window.innerWidth) * 2 - 1));
        el.style.setProperty('--y', String((e.clientY / window.innerHeight) * 2 - 1));
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div ref={ref} className={`${styles.frame} ${className}`}>
      <div className={styles.glow} />
      <div className={styles.reveal}>
        <Image
          src="/hero/portrait-faded.webp"
          alt="Portrait of Nitin Kumar, lit in blue from one side and coral from the other"
          width={1120}
          height={1400}
          sizes="(min-aspect-ratio: 21/20) 50vw, min(100vw, 60svh)"
          preload
          fetchPriority="high"
          className={styles.picture}
        />
      </div>
    </div>
  );
}
