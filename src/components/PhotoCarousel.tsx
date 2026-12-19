'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useInView, useReducedMotion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { photos } from '@/data/photos';
import styles from './PhotoCarousel.module.css';

const TURN = 360 / photos.length;

// Framed photos on the faces of a slowly turning prism. It waits while you hover, can be
// paused, only turns while on screen, and stays still for visitors who prefer less motion.
export default function PhotoCarousel() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduced = useReducedMotion();
  // Counts up without wrapping, so the last photo turns on to the first instead of rewinding
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);

  const current = step % photos.length;
  const turning = inView && !paused && !hovered && !reduced;

  useEffect(() => {
    if (!turning) return;
    const timer = setTimeout(() => setStep((s) => s + 1), 3800);
    return () => clearTimeout(timer);
  }, [turning, step]);

  return (
    <div
      ref={ref}
      className={styles.carousel}
      role="group"
      aria-label="Photos of Nitin"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <div className={styles.stage}>
        <div className={styles.prism} style={{ transform: `rotateY(${-TURN * step}deg)` }}>
          {photos.map((photo, i) => (
            <div
              key={photo.src}
              className={styles.face}
              style={{ transform: `rotateY(${TURN * i}deg) translateZ(var(--depth))` }}
              aria-hidden={i !== current}
            >
              <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 599px) 62vw, 25vw" />
            </div>
          ))}
        </div>
      </div>

      <div className={styles.controls}>
        {photos.map((photo, i) => (
          <button
            key={photo.src}
            type="button"
            className={styles.dot}
            aria-label={`Show photo ${i + 1} of ${photos.length}`}
            aria-current={i === current}
            onClick={() => setStep(step + ((i - current + photos.length) % photos.length))}
          />
        ))}
        {!reduced && (
          <button
            type="button"
            className={styles.pause}
            onClick={() => setPaused(!paused)}
            aria-label={paused ? 'Start rotating photos' : 'Pause rotating photos'}
          >
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
        )}
      </div>
    </div>
  );
}
