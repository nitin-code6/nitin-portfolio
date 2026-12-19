import { portfolioData } from '@/data/portfolioData';
import styles from './Skills.module.css';

export default function Skills() {
  return (
    <section id="skills" className="section" aria-label="Skills">
      <div className="container">
        <div className="sectionHead">
          <h2>What I work with</h2>
        </div>
        <dl className={styles.list}>
          {portfolioData.skills.map((group) => (
            <div key={group.name} className={`${styles.row} reveal`}>
              <dt className={styles.name}>{group.name}</dt>
              <dd className={styles.skills}>{group.skills.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
