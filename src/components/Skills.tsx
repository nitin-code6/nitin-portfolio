'use client';

import { portfolioData } from '@/data/portfolioData';
import Tilt from './Tilt';
import styles from './Skills.module.css';

export default function Skills() {
  const { skills } = portfolioData;

  // Tripled set ensures track is over 4500px wide, completely eliminating any blank gaps on wide/4K screens
  const extendedSkills = [...skills, ...skills, ...skills];

  const renderCard = (group: typeof skills[0], key: string, isCopy: boolean) => {
    const isExploring = group.name.includes('Exploring');
    return (
      <div key={key} className={isCopy ? styles.copy : styles.cardSlot} aria-hidden={isCopy || undefined}>
      <Tilt max={9} className={`${styles.categoryCard} ${isExploring ? styles.exploringCard : ''}`}>
        <div className={`${styles.cardHeaderRow} depth2`}>
          <h3 className={styles.categoryTitle}>{group.name}</h3>
          {isExploring && (
            <span className={styles.exploringCardPill}>
              <span className={styles.cardPulseDot} />
              <span>Active R&amp;D</span>
            </span>
          )}
        </div>
        <p className={styles.groupDesc}>{group.description}</p>

        <div className={`${styles.skillTags} depth1`}>
          {group.skills.map((skill, sIdx) => {
            const isHighlight = skill === 'DevOps' || skill === 'Agentic AI';
            return (
              <span
                key={sIdx}
                className={`${styles.tag} ${isHighlight ? styles.highlightTag : ''}`}
              >
                {skill}
              </span>
            );
          })}
        </div>
      </Tilt>
      </div>
    );
  };

  return (
    <section id="skills" className={`section ${styles.skillsSection}`} aria-label="Technical Skills">
      <div className="container">
        <div className={styles.header}>
          <h2 className="sectionTitle">
            Technical <span className="text-gradient">Arsenal</span>
          </h2>
          <p>
            The languages, frameworks, and infrastructure I use across backends, AI pipelines, and systems work.
          </p>
        </div>

        {/* Single-Row Circular Moving Track */}
        <div className={styles.carouselContainer} role="region" aria-label="Skills circular carousel">
          <div className={styles.track}>
            <div className={styles.group}>
              {extendedSkills.map((group, idx) => renderCard(group, `group1-${idx}`, idx >= skills.length))}
            </div>
            <div className={`${styles.group} ${styles.copy}`} aria-hidden="true">
              {extendedSkills.map((group, idx) => renderCard(group, `group2-${idx}`, true))}
            </div>
          </div>
        </div>

        {/* Micro-Interaction Hint */}
        <div className={styles.hintRow}>
          <span className={styles.hintDot} />
          <span className={styles.hintMouse}>Hover any card to pause</span>
          <span className={styles.hintTouch}>Swipe to see more</span>
        </div>
      </div>
    </section>
  );
}
