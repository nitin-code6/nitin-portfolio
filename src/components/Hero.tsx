'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowDown, Mail } from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import DeskSceneWrapper from './three/DeskSceneWrapper';
import CountUp from './CountUp';
import { portfolioData } from '@/data/portfolioData';
import styles from './Hero.module.css';

const rise = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const }
};

export default function Hero() {
  const { hero, proofStrip } = portfolioData;

  const socials = [
    { href: hero.socials.github, label: 'GitHub profile', icon: <FaGithub size={19} /> },
    { href: hero.socials.linkedin, label: 'LinkedIn profile', icon: <FaLinkedin size={19} /> },
    { href: hero.socials.twitter, label: 'X profile', icon: <FaXTwitter size={19} /> },
    { href: hero.socials.email, label: 'Send email', icon: <Mail size={19} /> }
  ];

  return (
    <section aria-label="Introduction">
      <div className={styles.hero}>
        <DeskSceneWrapper className={styles.scene} />
        <div className={`container ${styles.inner}`}>
          <motion.div {...rise} className={styles.text}>
            <h1 className={styles.name}>{hero.name}</h1>
            <p className={styles.role}>{hero.role}, {hero.location}</p>
            <p className={styles.pitch}>{hero.pitch}</p>

            <div className={styles.actions}>
              <Link href="#projects" className={`btn btn-primary ${styles.cta}`}>
                See my work <ArrowDown size={16} />
              </Link>
              <Link href="#contact" className={`btn btn-outline ${styles.cta}`}>
                Get in touch
              </Link>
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
            <p className={styles.status}>{hero.statusBadge}</p>
          </motion.div>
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
