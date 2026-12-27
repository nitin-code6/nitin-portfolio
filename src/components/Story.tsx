'use client';
import { Fragment, useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, X } from 'lucide-react';
import LatencyRace from './LatencyRace';
import styles from './Story.module.css';

interface Chapter {
  title: string;
  line: string;
  /** Seconds before the next one. The last chapter stays. */
  seconds?: number;
  scene?: ReactNode;
}

const chapters: Chapter[] = [
  {
    title: 'I came to study civil engineering.',
    line: 'Then I walked into a coding workshop.',
    seconds: 5,
    scene: <p className={styles.figure}>2023</p>
  },
  {
    title: 'One problem a day, for 100 days.',
    line: 'I shared them all in public, and kept going past 700.',
    seconds: 5,
    scene: <p className={styles.figure}>700+</p>
  },
  {
    title: 'I learned to make slow things fast.',
    line: 'On CodeArena, a submission went from 4.7 seconds to 0.2.',
    seconds: 7,
    scene: <LatencyRace />
  },
  {
    title: 'I put it to the test.',
    line: 'Top 1% in India in Algorithms, and one of only 18 certified out of 1500+ in Machine Learning.',
    seconds: 6.5,
    scene: (
      <div className={styles.papers}>
        <Image src="/certificates/nptel-algorithms-and-analysis.jpg" alt="NPTEL certificate in Introduction to Algorithms and Analysis" width={1600} height={1132} sizes="24rem" />
        <Image src="/certificates/nptel-foundations-of-machine-learning.jpg" alt="NPTEL certificate in Foundations of Machine Learning" width={1600} height={1132} sizes="24rem" />
      </div>
    )
  },
  {
    title: 'Four of my apps are live today.',
    line: 'And I am a DevOps intern at Youth Dreamers Foundation.',
    seconds: 6.5,
    scene: (
      <div className={styles.papers}>
        <Image src="/projects/supportdesk.webp" alt="SupportDesk dashboard" width={1440} height={900} sizes="24rem" />
        <Image src="/projects/rentora.webp" alt="Rentora home page" width={1440} height={900} sizes="24rem" />
      </div>
    )
  },
  {
    title: 'What could we build together?',
    line: 'I am open to 2027 roles in backend, system design and applied AI.'
  }
];

const LAST = chapters.length - 1;

// A short film about how I got here. The sky goes from night to morning as it plays.
export default function Story({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const chapter = chapters[index];

  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      el?.close();
      document.body.style.overflow = '';
    };
  }, []);

  const go = useCallback((by: number) => setIndex((i) => Math.min(LAST, Math.max(0, i + by))), []);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else return;
    e.preventDefault();
  };

  return (
    <dialog
      ref={dialog}
      className={styles.story}
      data-chapter={index}
      data-playing={playing}
      style={{ '--at': index / LAST } as CSSProperties}
      aria-label="My story in 30 seconds"
      onKeyDown={onKeyDown}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className={styles.sky} aria-hidden="true">
        {chapters.map((c, i) => (
          <div key={c.title} data-on={i <= index} />
        ))}
        <span className={styles.stars} />
        <span className={styles.sun} />
        <svg className={styles.hills} viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path className={styles.far} d="M0 210C120 150 220 120 330 150S520 230 640 190 860 70 1010 110s250 120 430 60v150H0Z" />
          <path className={styles.near} d="M0 270c150-60 260-70 400-40s250 50 420 20 260-90 400-70 160 60 220 50v90H0Z" />
        </svg>
      </div>

      <div className={styles.top}>
        <ol className={styles.bars} aria-hidden="true">
          {chapters.map((c, i) => (
            <li key={c.title}>
              {/* The bar is the clock: when it fills, the next chapter begins */}
              <span
                key={i === index ? `now-${index}` : 'still'}
                data-state={i < index ? 'done' : i > index ? 'next' : c.seconds ? 'now' : 'done'}
                style={{ animationDuration: `${c.seconds ?? 0}s` }}
                onAnimationEnd={() => go(1)}
              />
            </li>
          ))}
        </ol>
        <button type="button" className={styles.round} onClick={onClose} aria-label="Close the story">
          <X size={20} />
        </button>
      </div>

      <div className={styles.chapter} key={index} data-solo={!chapter.scene}>
        <div aria-live="polite">
          <h2>
            {chapter.title.split(' ').map((word, i) => (
              <Fragment key={i}>
                <span className={styles.word} style={{ '--i': i } as CSSProperties}>{word}</span>{' '}
              </Fragment>
            ))}
          </h2>
          <p className={styles.line}>{chapter.line}</p>
          {index === LAST && (
            <div className={styles.end}>
              <a href="#contact" className="btn btn-primary" onClick={onClose}>Get in touch</a>
              <a href="#projects" className="btn btn-outline" onClick={onClose}>See my work</a>
            </div>
          )}
        </div>
        {chapter.scene && <div className={styles.scene}>{chapter.scene}</div>}
      </div>

      <div className={styles.controls}>
        <button type="button" className={styles.round} onClick={() => go(-1)} disabled={index === 0} aria-label="Previous chapter">
          <ChevronLeft size={22} />
        </button>
        {index === LAST ? (
          <button
            type="button"
            className={styles.round}
            onClick={() => {
              setIndex(0);
              setPlaying(true);
            }}
            aria-label="Watch again"
          >
            <RotateCcw size={18} />
          </button>
        ) : (
          <button type="button" className={`${styles.round} ${styles.hold}`} onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause' : 'Play'}>
            {playing ? <Pause size={18} /> : <Play size={18} />}
          </button>
        )}
        <button type="button" className={styles.round} onClick={() => go(1)} disabled={index === LAST} aria-label="Next chapter">
          <ChevronRight size={22} />
        </button>
      </div>
    </dialog>
  );
}
