'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, X } from 'lucide-react';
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

function ProjectCard({ project, onOpen }: { project: ProjectItem; onOpen: () => void }) {
  return (
    <Tilt className={styles.card} max={5}>
      {project.image && (
        <div className={`${styles.shot} ${project.liveUrl || project.id === 'autoapply' ? '' : styles.diagram}`} data-framed>
          <Image
            src={project.image.src}
            alt={project.image.alt}
            fill
            sizes="(max-width: 759px) 84vw, 52vw"
            className={styles.shotImage}
          />
        </div>
      )}
      <div className={styles.cardText}>
        <h3 className={styles.cardTitle}>{project.title}</h3>
        <p className={styles.tagline}>{project.tagline}</p>
        <div className={styles.actions}>
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={`btn btn-primary ${styles.action}`}>
              Open live app <ArrowUpRight size={17} />
            </a>
          )}
          <button type="button" onClick={onOpen} className={`btn btn-outline ${styles.action}`} aria-label={`How it works: ${project.title}`}>
            How it works
          </button>
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`btn btn-outline ${styles.codeLink}`}
            aria-label={`${project.title} code on GitHub`}
          >
            <FaGithub size={18} />
          </a>
        </div>
      </div>
    </Tilt>
  );
}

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
        <p className={styles.outcome}>{project.measurableOutcome}</p>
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
        <div className="sectionHead">
          <h2>Selected work</h2>
          <p>Six projects that show how I build. Open a live app, or see how each one works.</p>
        </div>

        <ul className={styles.work}>
          {featured.map((project) => (
            <li key={project.id} className="reveal">
              <ProjectCard project={project} onOpen={() => setOpen(project)} />
            </li>
          ))}
        </ul>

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

        <ul className={styles.list}>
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
