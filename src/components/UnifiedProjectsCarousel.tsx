'use client';
import { useState, useRef, type TouchEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, 
  ExternalLink, 
  ChevronLeft, 
  ChevronRight, 
  ChevronDown, 
  Layers, 
  Brain, 
  Zap, 
  Cpu, 
  CheckCircle2, 
  AlertTriangle,
  ShieldCheck
} from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import { portfolioData, ProjectItem } from '@/data/portfolioData';
import Tilt from './Tilt';
import styles from './UnifiedProjectsCarousel.module.css';

// Cards swing in from the side they were waiting on
const slide = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 140, z: -220, rotateY: dir * -32 }),
  center: { opacity: 1, x: 0, z: 0, rotateY: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -140, z: -220, rotateY: dir * 32 })
};

function ProjectCard3D({ 
  project, 
  isExpanded, 
  onToggleExpand 
}: { 
  project: ProjectItem; 
  isExpanded: boolean; 
  onToggleExpand: () => void;
}) {
  return (
    <Tilt className={styles.projectCard} max={4}>
        {/* Card Header */}
        <div className={`${styles.cardHeader} depth2`}>
          <div className={styles.metaRow}>
            <span className={styles.categoryBadge}>{project.role}</span>
            {project.verifiedBadge && (
              <span className={styles.verifiedBadge}>
                <ShieldCheck size={13} /> {project.verifiedBadge}
              </span>
            )}
          </div>

          <h3 className={styles.projectTitle}>{project.title}</h3>
          <p className={styles.tagline}>{project.tagline}</p>
        </div>

        {/* Measurable Outcome / Why it Matters */}
        <div className={styles.outcomeBox}>
          <span className={styles.outcomeLabel}>Why This Matters & Outcome:</span>
          <p className={styles.outcomeText}>{project.measurableOutcome}</p>
        </div>

        {/* Tech Chips */}
        <div className={`${styles.techList} depth1`}>
          {project.tech.map((t, idx) => (
            <span key={idx} className={styles.techChip}>{t}</span>
          ))}
        </div>

        {/* Action Buttons */}
        <div className={`${styles.cardActions} depth1`}>
          <div className={styles.linkButtons}>
            {project.liveUrl && (
              <a 
                href={project.liveUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className={`btn btn-primary ${styles.liveBtn}`}
              >
                <Play size={14} fill="currentColor" /> Live Demo <ExternalLink size={13} />
              </a>
            )}
            <a 
              href={project.githubUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn btn-outline"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
            >
              <FaGithub size={16} /> Code
            </a>
          </div>

          {/* Expand Deep Dive Toggle */}
          <button 
            onClick={onToggleExpand}
            className={styles.expandBtn}
            aria-expanded={isExpanded}
          >
            <span>{isExpanded ? 'Hide Architecture' : 'Problem & Solution'}</span>
            <ChevronDown 
              size={16} 
              style={{ 
                transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.25s ease' 
              }} 
            />
          </button>
        </div>

        {/* Expandable Engineering Depth Accordion */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className={styles.deepDiveContainer}
            >
              <div className={styles.deepDiveContent}>
                <div className={styles.deepDiveSection}>
                  <span className={styles.deepDiveHeading}>
                    <AlertTriangle size={14} style={{ color: '#f59e0b' }} /> The Engineering Problem:
                  </span>
                  <p className={styles.deepDiveText}>{project.problem}</p>
                </div>

                <div className={styles.deepDiveSection}>
                  <span className={styles.deepDiveHeading}>
                    <Layers size={14} style={{ color: '#38bdf8' }} /> Architectural Pipeline:
                  </span>
                  <p className={styles.deepDiveText} dangerouslySetInnerHTML={{ __html: project.architecture }} />
                </div>

                <div className={styles.deepDiveSection}>
                  <span className={styles.deepDiveHeading}>
                    <CheckCircle2 size={14} style={{ color: '#10b981' }} /> Implementation & Tradeoffs:
                  </span>
                  <p className={styles.deepDiveText}>{project.solution}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
    </Tilt>
  );
}

export default function UnifiedProjectsCarousel() {
  const { projects } = portfolioData;
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'ai' | 'distributed' | 'systems'>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const aiCount = projects.filter(p => p.category === 'ai').length;
  const distCount = projects.filter(p => p.category === 'distributed').length;
  const sysCount = projects.filter(p => p.category === 'systems').length;

  const filtered = selectedCategory === 'all' 
    ? projects 
    : projects.filter(p => p.category === selectedCategory);

  // Safe index constraint
  const activeIndex = Math.min(currentIndex, Math.max(0, filtered.length - 1));

  const total = filtered.length;
  const prevProject = filtered[(activeIndex - 1 + total) % total];
  const nextProject = filtered[(activeIndex + 1) % total];

  const goTo = (index: number, dir: number) => {
    setDirection(dir);
    setCurrentIndex((index + total) % total);
  };
  const handleNext = () => goTo(activeIndex + 1, 1);
  const handlePrev = () => goTo(activeIndex - 1, -1);

  const handleTouchStart = (e: TouchEvent) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  // Only a clearly sideways swipe changes project, so vertical scrolling still works
  const handleTouchEnd = (e: TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0) handleNext();
    else handlePrev();
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') handleNext();
    if (e.key === 'ArrowLeft') handlePrev();
  };

  return (
    <section 
      id="projects" 
      className={`section ${styles.projectsSection}`} 
      onKeyDown={handleKeyDown}
      tabIndex={0}
      aria-label="Featured Projects Carousel"
    >
      <div className="container">
        {/* Section Header */}
        <div className={styles.sectionHeader}>
          <div className={styles.sectionPill}>
            <Layers size={14} />
            <span>Unified Engineering Showcase</span>
          </div>
          <h2 className={styles.title}>
            Featured <span className="text-gradient">Projects</span>
          </h2>
          <p className={styles.subtitle}>
            A curated showcase of scalable backend architectures, full-stack MERN & AI deployments, and distributed systems.
          </p>

          {/* Category Filter Pills */}
          <div className={styles.filterBar} role="tablist">
            <button
              onClick={() => { setSelectedCategory('all'); setCurrentIndex(0); }}
              className={`${styles.filterBtn} ${selectedCategory === 'all' ? styles.filterActive : ''}`}
              role="tab"
              aria-selected={selectedCategory === 'all'}
            >
              <Layers size={14} /> All Works ({projects.length})
            </button>
            <button
              onClick={() => { setSelectedCategory('ai'); setCurrentIndex(0); }}
              className={`${styles.filterBtn} ${selectedCategory === 'ai' ? styles.filterActive : ''}`}
              role="tab"
              aria-selected={selectedCategory === 'ai'}
            >
              <Brain size={14} /> AI & LLMs ({aiCount})
            </button>
            <button
              onClick={() => { setSelectedCategory('distributed'); setCurrentIndex(0); }}
              className={`${styles.filterBtn} ${selectedCategory === 'distributed' ? styles.filterActive : ''}`}
              role="tab"
              aria-selected={selectedCategory === 'distributed'}
            >
              <Zap size={14} /> Distributed & Backend ({distCount})
            </button>
            <button
              onClick={() => { setSelectedCategory('systems'); setCurrentIndex(0); }}
              className={`${styles.filterBtn} ${selectedCategory === 'systems' ? styles.filterActive : ''}`}
              role="tab"
              aria-selected={selectedCategory === 'systems'}
            >
              <Cpu size={14} /> Systems & LLD ({sysCount})
            </button>
          </div>
        </div>

        {/* Carousel Viewport */}
        <div className={styles.carouselContainer}>
          {/* Controls Bar */}
          <div className={styles.carouselControls}>
            <div className={styles.progressCounter}>
              Project <span className={styles.activeNum}>{String(activeIndex + 1).padStart(2, '0')}</span> of {String(filtered.length).padStart(2, '0')}
            </div>

            <div className={styles.navButtons}>
              <button 
                onClick={handlePrev}
                className={styles.arrowBtn}
                aria-label="Previous Project"
              >
                <ChevronLeft size={20} />
              </button>
              <button 
                onClick={handleNext}
                className={styles.arrowBtn}
                aria-label="Next Project"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          {/* 3D stage: the neighbouring projects wait at an angle on either side */}
          <div className={styles.stage} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
            <button
              type="button"
              onClick={handlePrev}
              className={`${styles.sideCard} ${styles.sideLeft}`}
              aria-label={`Previous project: ${prevProject.title}`}
            >
              <span className={styles.sideTitle}>{prevProject.title}</span>
              <span className={styles.sideRole}>{prevProject.role}</span>
            </button>
            <button
              type="button"
              onClick={handleNext}
              className={`${styles.sideCard} ${styles.sideRight}`}
              aria-label={`Next project: ${nextProject.title}`}
            >
              <span className={styles.sideTitle}>{nextProject.title}</span>
              <span className={styles.sideRole}>{nextProject.role}</span>
            </button>

            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.div
                key={`${selectedCategory}-${filtered[activeIndex].id}`}
                className={styles.activeSlide}
                custom={direction}
                variants={slide}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProjectCard3D
                  project={filtered[activeIndex]}
                  isExpanded={expandedId === filtered[activeIndex].id}
                  onToggleExpand={() => {
                    setExpandedId(expandedId === filtered[activeIndex].id ? null : filtered[activeIndex].id);
                  }}
                />
              </motion.div>
            </AnimatePresence>
          </div>
          <p className={styles.swipeHint}>Swipe to see more projects</p>

          {/* Dot Indicators */}
          <div className={styles.dotIndicators}>
            {filtered.map((p, idx) => (
              <button
                key={p.id}
                onClick={() => goTo(idx, idx > activeIndex ? 1 : -1)}
                className={`${styles.dot} ${idx === activeIndex ? styles.dotActive : ''}`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>

          {/* Direct GitHub All Repositories Link */}
          <div className={styles.githubStrip}>
            <p className={styles.githubStripText}>
              Want to see more? Explore all 30+ open-source repositories, system architectures, and algorithmic benchmarks.
            </p>
            <a 
              href="https://github.com/nitin-code6?tab=repositories" 
              target="_blank" 
              rel="noopener noreferrer" 
              className={`btn btn-outline ${styles.githubStripBtn}`}
            >
              <FaGithub size={16} /> View All 30+ Repositories on GitHub
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
