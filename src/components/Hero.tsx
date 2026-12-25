import { Fragment, type CSSProperties } from 'react';
import Link from 'next/link';
import { ArrowDown, Mail } from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import CountUp from './CountUp';
import LatencyRace from './LatencyRace';
import Portrait from './Portrait';
import { portfolioData } from '@/data/portfolioData';
import styles from './Hero.module.css';

// Every movement here is CSS, so the page never waits for a script. Browsers without scroll-driven
// animations, short screens and visitors who prefer less motion get it all laid out at once.
export default function Hero() {
  const { hero, proofStrip } = portfolioData;

  const socials = [
    { href: hero.socials.github, label: 'GitHub profile', icon: <FaGithub size={20} /> },
    { href: hero.socials.linkedin, label: 'LinkedIn profile', icon: <FaLinkedin size={20} /> },
    { href: hero.socials.twitter, label: 'X profile', icon: <FaXTwitter size={20} /> },
    { href: hero.socials.email, label: 'Send email', icon: <Mail size={20} /> }
  ];

  return (
    <section id="top" className={styles.section} aria-label="Introduction">
      {/* Taller than the screen: the hero holds still inside it while scrolling plays the next part */}
      <div className={styles.stage}>
        <div className={styles.hero}>
          {/* The portrait stands in front of the letters */}
          <h1 className={styles.name}>
            {hero.name.split(' ').map((word, i) => (
              <Fragment key={word}>
                {i > 0 && ' '}
                <span className={styles.nameWord}>
                  <span className={styles.nameRise}>{word}</span>
                </span>
              </Fragment>
            ))}
          </h1>
          <Portrait className={styles.portrait} />

          <div className={`container ${styles.body}`}>
            <div className={styles.lead}>
              <p className={styles.role}>{hero.role}, {hero.location}</p>
              <div className={styles.actions}>
                <Link href="#projects" className={`btn btn-primary ${styles.cta}`}>
                  See my work <ArrowDown size={17} />
                </Link>
                <Link href="#contact" className={`btn btn-outline ${styles.cta}`}>
                  Get in touch
                </Link>
              </div>
              <div className={styles.meta}>
                <p className={styles.status}>{hero.statusBadge}</p>
                <div className={styles.socials}>
                  {socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target={s.href.startsWith('http') ? '_blank' : undefined}
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className={styles.social}
                    >
                      {s.icon}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <p className={styles.pitch}>
              {hero.pitch.split(' ').map((word, i) => (
                <Fragment key={i}>
                  <span className={styles.pitchWord} style={{ '--i': i } as CSSProperties}>{word}</span>{' '}
                </Fragment>
              ))}
            </p>

            <div className={styles.race}>
              <LatencyRace />
            </div>
          </div>

          <p className={styles.cue} aria-hidden="true">
            Scroll <ArrowDown size={15} />
          </p>
        </div>
      </div>

      <div className="container">
        <dl className={styles.numbers}>
          {proofStrip.map((item) => (
            <div key={item.label} className={`${styles.number} reveal`}>
              <dt>{item.label}</dt>
              <dd className={styles.value}><CountUp value={item.value} /></dd>
              <dd className={styles.detail}>{item.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
