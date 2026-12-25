import type { IconType } from 'react-icons';
import {
  SiApachekafka, SiCplusplus, SiDocker, SiExpress, SiGit, SiGithubactions, SiJavascript, SiKubernetes, SiLanggraph, SiLinux,
  SiModelcontextprotocol, SiMongodb, SiNodedotjs, SiPostgresql, SiPython, SiPytorch, SiRedis, SiRender, SiSocketdotio, SiSqlite, SiTypescript
} from 'react-icons/si';
import { portfolioData } from '@/data/portfolioData';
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

export default function Skills() {
  return (
    <section id="skills" className="section" aria-label="Skills">
      <div className="container">
        <div className="sectionHead words">
          <h2><Words text={"What I work with"} /></h2>
          <p><Words from={4} text={"My tools, grouped by what they are for."} /></p>
        </div>
        <dl className={styles.list}>
          {portfolioData.skills.map((group) => (
            <div key={group.name} className={`${styles.row} reveal`}>
              <dt>
                <h3>{group.name}</h3>
                <p>{group.description}</p>
              </dt>
              <dd className={`${styles.keys} cascade`}>
                {group.skills.map((skill) => {
                  const Logo = LOGOS[skill];
                  return (
                    <span key={skill} className={styles.key}>
                      {Logo && <Logo size={18} aria-hidden="true" />}
                      {skill}
                    </span>
                  );
                })}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
