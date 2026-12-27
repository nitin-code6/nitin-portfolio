'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { portfolioData, type ProjectItem } from '@/data/portfolioData';
import ProjectGallery from './ProjectGallery';
import ReaderSwitch from './ReaderSwitch';
import Words from './Words';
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

// The native dialog handles focus, Escape and stacking
function ProjectSheet({ project, onClose }: { project: ProjectItem; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog?.close();
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={`paper ${styles.sheet}`}
      aria-labelledby="project-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.sheetBody}>
        <div className={styles.sheetHead}>
          <h3 id="project-title">{project.title}</h3>
          <button type="button" onClick={onClose} className={styles.close} aria-label="Close project details">
            <X size={20} />
          </button>
        </div>
        <p className={styles.outcome}>{project.tagline}</p>
        <dl className={styles.details}>
          <div>
            <dt>Result</dt>
            <dd>{project.measurableOutcome}</dd>
          </div>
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
          <div>
            <dt>Built with</dt>
            <dd>{project.tech.join(', ')}</dd>
          </div>
        </dl>
      </div>
    </dialog>
  );
}

export default function Projects() {
  const [open, setOpen] = useState<ProjectItem | null>(null);
  const [category, setCategory] = useState<Category>('all');
  const [showAll, setShowAll] = useState(false);

  const matching = others.filter((p) => category === 'all' || p.category === category);
  const listed = showAll ? matching : matching.slice(0, FIRST_VISIBLE);

  return (
    <section id="projects" className="section" aria-label="Projects">
      <div className="container">
        <div className="headRow">
          <div className="sectionHead words">
            <h2><Words text={"Selected work"} /></h2>
            <p><Words from={2} text={"Six projects to explore. Drag to look around, then open one."} /></p>
          </div>
          <ReaderSwitch />
        </div>

        <ProjectGallery projects={featured} onOpen={setOpen} />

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

        <ul className={`${styles.list} cascade`}>
          {listed.map((p) => (
            <li key={p.id}>
              <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className={styles.item}>
                <span className={styles.itemTitle}>
                  <span>
                    {p.title}
                    {p.inProgress && <span className={styles.itemStatus}> In progress</span>}
                  </span>
                  <ArrowUpRight size={18} className={styles.itemArrow} aria-hidden="true" />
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

      {open && <ProjectSheet project={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
