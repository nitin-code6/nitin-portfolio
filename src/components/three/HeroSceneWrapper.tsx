'use client';
import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';

const DistributedSystemScene = dynamic(() => import('./DistributedSystemScene'), { ssr: false });

// Positioned by the parent, so the orbits stay centred on the portrait at every screen size
export default function HeroSceneWrapper({ className }: { className?: string }) {
  const [inView, setInView] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className={className} aria-hidden="true">
      {inView && <DistributedSystemScene />}
    </div>
  );
}
