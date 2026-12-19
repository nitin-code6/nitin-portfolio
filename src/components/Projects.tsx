'use client';
import { useRef, useState, type TouchEvent } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import { portfolioData, type ProjectItem } from '@/data/portfolioData';
import Tilt from './Tilt';
import styles from './Projects.module.css';

type Category = 'all' | ProjectItem['category'];

const featured = portfolioData.projects.filter((p) => p.featured);
// Finished work first
const others = portfolioData.projects
  .filter((p) => !p.featured)
  .sort((a, b) => Number(!!a.inProgress) - Number(!!b.inProgress));

const FILTERS: { id: Category; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI' },
  { id: 'distributed', label: 'Backend' },
  { id: 'systems', label: 'Systems' }
];

const FIRST_VISIBLE = 6;

// Cards swing in from the side they were waiting on
const slide = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 140, z: -220, rotateY: dir * -32 }),
  center: { opacity: 1, x: 0, z: 0, rotateY: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -140, z: -220, rotateY: dir * 32 })
};

function FeaturedCard({ project, isOpen, onToggle }: { project: ProjectItem; isOpen: boolean; onToggle: () => void }) {
  return (
    <Tilt className={styles.card} max={4}>
      <div className={styles.cardMain}>
        {project.image && (
          <div className={`${styles.shot} depth2`}>
            <Image
              src={project.image.src}
              alt={project.image.alt}
              fill
              sizes="(max-width: 900px) 92vw, 42vw"
              className={styles.shotImage}
            />
          </div>
        )}

        <div className={`${styles.cardText} depth1`}>
          <h3 className={styles.cardTitle}>{project.title}</h3>
          <p className={styles.tagline}>{project.tagline}</p>
          <p className={styles.outcome}>{project.measurableOutcome}</p>
          <p className={styles.tech}>{project.tech.slice(0, 6).join(', ')}</p>

          <div className={styles.actions}>
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={`btn btn-primary ${styles.action}`}>
                Open live app <ArrowUpRight size={16} />
              </a>
            )}
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className={`btn btn-outline ${styles.action}`}>
              <FaGithub size={16} /> Code
            </a>
            <button type="button" onClick={onToggle} className={styles.detailsBtn} aria-expanded={isOpen}>
              {isOpen ? 'Hide details' : 'How it works'}
              <ChevronDown size={16} className={isOpen ? styles.chevronOpen : undefined} />
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <dl className={styles.details}>
          <div>
            <dt>Problem</dt>
            <dd>{project.problem}</dd>
          </div>
          <div>
            <dt>Solution</dt>
            <dd>{project.solution}</dd>
          </div>
          <div>
            <dt>Pipeline</dt>
            <dd dangerouslySetInnerHTML={{ __html: project.architecture }} />
          </div>
        </dl>
      )}
    </Tilt>
  );
}

function SideCard({ project, side, onClick }: { project: ProjectItem; side: 'left' | 'right'; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${styles.sideCard} ${side === 'left' ? styles.sideLeft : styles.sideRight}`}
      aria-label={`${side === 'left' ? 'Previous' : 'Next'} project: ${project.title}`}
    >
      {project.image && <Image src={project.image.src} alt="" fill sizes="25vw" className={styles.sideImage} />}
      <span className={styles.sideTitle}>{project.title}</span>
    </button>
  );
}

export default function Projects() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);
  const [category, setCategory] = useState<Category>('all');
  const [showAll, setShowAll] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const total = featured.length;
  const active = featured[index];

  const goTo = (next: number, dir: number) => {
    setDirection(dir);
    setIndex((next + total) % total);
  };
  const next = () => goTo(index + 1, 1);
  const prev = () => goTo(index - 1, -1);

  const onTouchStart = (e: TouchEvent) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  // Only a clearly sideways swipe changes project, so vertical scrolling still works
  const onTouchEnd = (e: TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0) next();
    else prev();
  };

  const matching = others.filter((p) => category === 'all' || p.category === category);
  const listed = showAll ? matching : matching.slice(0, FIRST_VISIBLE);

  return (
    <section id="projects" className="section" aria-label="Projects">
      <div className="container">
        <div className={styles.headRow}>
          <div className="sectionHead">
            <h2>Selected work</h2>
            <p>Six projects that show how I build. Open a live app, or see how each one works.</p>
          </div>
          <div className={styles.controls}>
            <span className={styles.counter} aria-live="polite">
              {index + 1} / {total}
              <span className="sr-only">: {active.title}</span>
            </span>
            <button type="button" onClick={prev} className={styles.arrow} aria-label="Previous project">
              <ChevronLeft size={20} />
            </button>
            <button type="button" onClick={next} className={styles.arrow} aria-label="Next project">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* 3D stage: the neighbouring projects wait at an angle on either side */}
        <div className={`${styles.stage} reveal`} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <SideCard project={featured[(index - 1 + total) % total]} side="left" onClick={prev} />
          <SideCard project={featured[(index + 1) % total]} side="right" onClick={next} />

          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={active.id}
              className={styles.activeSlide}
              custom={direction}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <FeaturedCard
                project={active}
                isOpen={openId === active.id}
                onToggle={() => setOpenId(openId === active.id ? null : active.id)}
              />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className={styles.moreHead}>
          <h3>More projects</h3>
          <div className={styles.filters} role="group" aria-label="Filter projects">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setCategory(f.id)}
                className={styles.filter}
                aria-pressed={category === f.id}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <ul className={styles.grid}>
          {listed.map((p) => (
            <li key={p.id} className="reveal">
              <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className={styles.item}>
                <span className={styles.itemTitle}>
                  <span>
                    {p.title}
                    {p.inProgress && <span className={styles.itemStatus}> In progress</span>}
                  </span>
                  <ArrowUpRight size={16} className={styles.itemArrow} aria-hidden="true" />
                </span>
                <span className={styles.itemText}>{p.tagline}</span>
              </a>
            </li>
          ))}
        </ul>

        {matching.length > FIRST_VISIBLE && (
          <button type="button" onClick={() => setShowAll(!showAll)} className={`btn btn-outline ${styles.showAll}`}>
            {showAll ? 'Show fewer' : `Show all ${matching.length}`}
          </button>
        )}
      </div>
    </section>
  );
}
