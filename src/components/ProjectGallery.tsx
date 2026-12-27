'use client';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import type { ProjectItem } from '@/data/portfolioData';
import styles from './ProjectGallery.module.css';

const ANGLE = 40; // degrees between neighbours on the curve
const RADIUS = 1.12; // of the curve, in card widths

const wrap = (n: number, size: number) => ((n % size) + size) % size;

// Where a card stands when `position` is at the front. The others stand around you like the walls of a
// room, each turned your way, and sink into the mist the further round they are.
function place(i: number, position: number, count: number, spread: number) {
  const offset = wrap(i - position + count / 2, count) - count / 2;
  const turn = offset * ANGLE * spread;
  const rad = (turn * Math.PI) / 180;
  const away = Math.abs(offset);
  const round = (n: number) => Number(n.toFixed(3));
  return {
    transform: `translate3d(calc(var(--card) * ${round(Math.sin(rad) * RADIUS)}), 0, calc(var(--card) * ${round((Math.cos(rad) - 1) * RADIUS)})) rotateY(${round(-turn * 0.8)}deg)`,
    opacity: round(Math.max(0, Math.min(1, 2.1 - away))),
    '--mist': round(Math.min(1, away * 0.5)),
    zIndex: Math.round(10 - away * 2)
  };
}

// The featured projects stand on a slow curve. Drag, swipe, use the arrows, or click one to bring it forward.
export default function ProjectGallery({ projects, onOpen }: { projects: ProjectItem[]; onOpen: (p: ProjectItem) => void }) {
  const count = projects.length;
  const [current, setCurrent] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  // Unbounded, so the last project leads on to the first instead of spinning all the way back
  const motion = useRef({ position: 0, target: 0, spread: 1, frame: 0, last: 0 });
  const drag = useRef<{ x: number; from: number; moved: boolean } | null>(null);

  const draw = useCallback(() => {
    const { position, spread } = motion.current;
    cards.current.forEach((card, i) => {
      if (!card) return;
      const { '--mist': mist, ...style } = place(i, position, count, spread);
      Object.assign(card.style, style);
      card.style.setProperty('--mist', String(mist));
    });
  }, [count]);

  // Eases towards the target and stops, so nothing runs while the gallery is still
  const run = useCallback(() => {
    const m = motion.current;
    cancelAnimationFrame(m.frame);
    m.last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - m.last) / 1000);
      m.last = now;
      const ease = 1 - Math.exp(-dt * (drag.current ? 18 : 4.2));
      m.position += (m.target - m.position) * ease;
      m.spread += (1 - m.spread) * (1 - Math.exp(-dt * 2.6));
      const settled = Math.abs(m.target - m.position) < 0.0005 && 1 - m.spread < 0.001;
      if (settled) Object.assign(m, { position: m.target, spread: 1 });
      draw();
      if (!settled) m.frame = requestAnimationFrame(step);
    };
    m.frame = requestAnimationFrame(step);
  }, [draw]);

  const go = useCallback(
    (target: number) => {
      const m = motion.current;
      m.target = target;
      setCurrent(wrap(Math.round(target), count));
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        m.position = target;
        draw();
      } else run();
    },
    [count, draw, run]
  );

  // The shortest way round to a given project
  const goTo = (i: number) => {
    const from = Math.round(motion.current.target);
    go(from + (wrap(i - from + count / 2, count) - count / 2));
  };

  // The cards fan out from one stack the first time the gallery comes into view
  useEffect(() => {
    const el = stage.current;
    const m = motion.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    m.spread = 0;
    draw();
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        run();
      },
      { threshold: 0.35 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(m.frame);
    };
  }, [draw, run]);

  const onPointerDown = (e: PointerEvent) => {
    if (e.button === 0) drag.current = { x: e.clientX, from: motion.current.target, moved: false };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    if (e.pointerType === 'mouse') {
      e.currentTarget.style.setProperty('--x', String(((e.clientX - box.left) / box.width) * 2 - 1));
      e.currentTarget.style.setProperty('--y', String(((e.clientY - box.top) / box.height) * 2 - 1));
    }
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (!d.moved) return;
    motion.current.target = d.from - dx / (cards.current[0]!.offsetWidth * 0.72);
    run();
  };

  const onPointerUp = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved) {
      drag.current = null;
      return;
    }
    // A short flick is enough to move one along
    const dx = e.clientX - d.x;
    const target = motion.current.target;
    const nearest = Math.round(target);
    drag.current = null;
    go(nearest === d.from && Math.abs(dx) > 40 ? d.from - Math.sign(dx) : nearest);
    // The click that ends a drag is not a choice
    window.addEventListener('click', (c) => c.stopPropagation(), { capture: true, once: true });
    setTimeout(() => window.dispatchEvent(new MouseEvent('click')), 0);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by) return;
    e.preventDefault();
    go(Math.round(motion.current.target) + by);
  };

  return (
    <div className={styles.gallery} role="group" aria-label="Featured projects" onKeyDown={onKeyDown}>
      <div
        ref={stage}
        className={styles.stage}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={(e) => {
          e.currentTarget.style.setProperty('--x', '0');
          e.currentTarget.style.setProperty('--y', '0');
        }}
      >
        <div className={styles.floor} />
        <div className={styles.curve}>
          {projects.map((project, i) => (
            <button
              key={project.id}
              ref={(el) => {
                cards.current[i] = el;
              }}
              type="button"
              className={styles.card}
              style={place(i, 0, count, 1) as CSSProperties}
              tabIndex={-1}
              data-front={i === current}
              onClick={() => (i === current ? onOpen(project) : goTo(i))}
              aria-label={i === current ? `Details of ${project.title}` : `Bring ${project.title} forward`}
            >
              {project.image && (
                <Image
                  src={project.image.src}
                  alt={project.image.alt}
                  fill
                  sizes="(max-width: 759px) 78vw, 46rem"
                  draggable={false}
                  className={project.liveUrl || project.id === 'autoapply' ? styles.shot : `${styles.shot} ${styles.diagram}`}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.controls}>
        <button type="button" className={styles.arrow} onClick={() => go(Math.round(motion.current.target) - 1)} aria-label="Previous project">
          <ArrowLeft size={20} />
        </button>
        <ul className={styles.names}>
          {projects.map((project, i) => (
            <li key={project.id}>
              <button type="button" onClick={() => goTo(i)} aria-current={i === current} className={styles.name}>
                {project.title}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className={styles.arrow} onClick={() => go(Math.round(motion.current.target) + 1)} aria-label="Next project">
          <ArrowRight size={20} />
        </button>
      </div>

      {/* All of them are in the page; only the one at the front can be seen or reached */}
      <div className={styles.captions}>
        {projects.map((project, i) => (
          <div key={project.id} className={styles.caption} data-front={i === current}>
            <h3>{project.title}</h3>
            <p className="for-everyone">{project.tagline}</p>
            <p className="for-engineers">{project.engineerLine ?? project.tagline}</p>
            <div className={styles.actions}>
              {project.liveUrl && (
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={`btn btn-primary ${styles.action}`}>
                  Open live app <ArrowUpRight size={17} />
                </a>
              )}
              <button type="button" onClick={() => onOpen(project)} className="btn btn-outline" aria-label={`How it works: ${project.title}`}>
                How it works
              </button>
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`btn btn-outline ${styles.code}`}
                aria-label={`${project.title} code on GitHub`}
              >
                <FaGithub size={18} />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
