'use client';

import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react';

interface TiltProps {
  children: ReactNode;
  className?: string;
  /** Largest rotation in degrees. Keep it low on large or text-heavy cards. */
  max?: number;
  style?: CSSProperties;
}

const canTilt = () =>
  window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches;

/**
 * 3D hover card. The outer element stays still and is what we measure, so the
 * card can't jitter as it rotates. Writes CSS variables directly, so moving the
 * mouse never re-renders React. Does nothing on touch or with reduced motion.
 */
export default function Tilt({ children, className = '', max = 7, style }: TiltProps) {
  const innerRef = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !canTilt()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));

    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const el = innerRef.current;
      if (!el) return;
      el.dataset.active = 'true';
      el.style.setProperty('--rx', `${(0.5 - py) * 2 * max}deg`);
      el.style.setProperty('--ry', `${(px - 0.5) * 2 * max}deg`);
      el.style.setProperty('--gx', `${px * 100}%`);
      el.style.setProperty('--gy', `${py * 100}%`);
    });
  };

  const handleLeave = () => {
    cancelAnimationFrame(frame.current);
    const el = innerRef.current;
    if (!el) return;
    delete el.dataset.active;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return (
    <div className="tilt" onPointerMove={handleMove} onPointerLeave={handleLeave}>
      <div ref={innerRef} className={`tiltInner ${className}`} style={style}>
        {children}
      </div>
    </div>
  );
}
