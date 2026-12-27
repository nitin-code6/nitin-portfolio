import type { IconType } from 'react-icons';
import {
  SiApachekafka, SiCplusplus, SiDocker, SiExpress, SiGit, SiGithubactions, SiJavascript, SiKubernetes, SiLanggraph, SiLinux,
  SiModelcontextprotocol, SiMongodb, SiNodedotjs, SiPostgresql, SiPython, SiPytorch, SiRedis, SiRender, SiSocketdotio, SiSqlite, SiTypescript
} from 'react-icons/si';
import { portfolioData } from '@/data/portfolioData';
import SkillGroup from './SkillGroup';
import Words from './Words';
import styles from './Skills.module.css';

const LOGOS: Record<string, IconType> = {
  'Node.js': SiNodedotjs,
  'Express.js': SiExpress,
  'Apache Kafka': SiApachekafka,
  Redis: SiRedis,
  'Socket.IO': SiSocketdotio,
  LangGraph: SiLanggraph,
  MCP: SiModelcontextprotocol,
  FastMCP: SiModelcontextprotocol,
  pgvector: SiPostgresql,
  PyTorch: SiPytorch,
  'C++20': SiCplusplus,
  TypeScript: SiTypescript,
  JavaScript: SiJavascript,
  Python: SiPython,
  MongoDB: SiMongodb,
  PostgreSQL: SiPostgresql,
  SQLite: SiSqlite,
  Docker: SiDocker,
  'Linux CLI': SiLinux,
  Git: SiGit,
  'Render PaaS': SiRender,
  Kubernetes: SiKubernetes,
  'CI/CD Actions': SiGithubactions
};

// How the projects spell a skill, where that differs from the key
const ALSO: Record<string, string[]> = {
  'Express.js': ['Express', 'Express 5'],
  'Hybrid RAG': ['RRF', 'BM25'],
  'LLD & Patterns': ['Design Patterns', 'SOLID Design', 'Strategy Pattern', 'Systems LLD']
};

function projectsUsing(skill: string) {
  const names = [skill, ...(ALSO[skill] ?? [])];
  return portfolioData.projects
    .filter((p) => p.tech.some((t) => names.includes(t)))
    .map((p) => ({ title: p.title, url: p.githubUrl }))
    .slice(0, 5);
}

export default function Skills() {
  return (
    <section id="skills" className="section" aria-label="Skills">
      <div className="container">
        <div className="sectionHead words">
          <h2><Words text={"What I work with"} /></h2>
          <p><Words from={4} text={"Press a key to see where I used it."} /></p>
        </div>
        <dl className={styles.list}>
          {portfolioData.skills.map((group) => (
            <SkillGroup
              key={group.name}
              name={group.name}
              note={group.description}
              className={`${styles.row} reveal`}
              keysClass={`${styles.keys} cascade`}
            >
              {group.skills.map((skill) => {
                const Logo = LOGOS[skill];
                const projects = projectsUsing(skill);
                const face = (
                  <>
                    {Logo && <Logo size={18} aria-hidden="true" />}
                    {skill}
                  </>
                );
                return projects.length ? (
                  <button key={skill} type="button" className={styles.key} aria-pressed="false" data-use={JSON.stringify({ skill, projects })}>
                    {face}
                  </button>
                ) : (
                  <span key={skill} className={`${styles.key} ${styles.quiet}`}>{face}</span>
                );
              })}
            </SkillGroup>
          ))}
        </dl>
      </div>
    </section>
  );
}
