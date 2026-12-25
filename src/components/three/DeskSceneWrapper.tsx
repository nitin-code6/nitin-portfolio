'use client';
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import styles from './DeskScene.module.css';

const DeskScene = dynamic(() => import('./DeskScene'), { ssr: false });

// If WebGL is missing or a texture fails, the picture of the desk simply stays
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const FIRST_SIGNS = ['pointermove', 'touchstart', 'scroll', 'keydown'] as const;

// A still picture of the desk arrives with the page. The live 3D version replaces it once the visitor
// starts to move, so it never slows down loading. With data saving on, the picture is all they download.
export default function DeskSceneWrapper({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (connection?.saveData) return;
    const controller = new AbortController();
    const start = () => {
      controller.abort();
      setLive(true);
    };
    for (const name of FIRST_SIGNS) window.addEventListener(name, start, { passive: true, signal: controller.signal });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className} data-ready={ready}>
      <Image
        src="/desk/desk-with-wall.webp"
        alt="A 3D model of Nitin's desk: his apps on the monitor, a framed photo, a server rack, an NPTEL certificate, and books on DSA, system design and applied AI."
        width={2120}
        height={1462}
        sizes="(min-aspect-ratio: 21/20) 60vw, 100vw"
        preload
        className={styles.picture}
      />
      <div className={styles.live} aria-hidden="true">
        {live && (
          <SceneBoundary>
            <DeskScene active={active} onReady={onReady} />
          </SceneBoundary>
        )}
        <p className={styles.hint}>Click an object to explore</p>
      </div>
    </div>
  );
}
