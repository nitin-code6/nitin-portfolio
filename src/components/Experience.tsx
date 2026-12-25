'use client';

import { useState } from 'react';
import Image from 'next/image';
import Tilt from './Tilt';
import CertificateModal, { type Certificate } from './CertificateModal';
import Words from './Words';
import styles from './Experience.module.css';

interface TimelineItem {
  title: string;
  place: string;
  date: string;
  summary: string;
  points?: string[];
  note?: string;
}

const timeline: TimelineItem[] = [
  {
    title: 'DevOps Intern',
    place: 'Youth Dreamers Foundation (YDF)',
    date: 'Sep 2026 to now',
    summary: 'Building a bridge that lets AI assistants work inside Moodle, an online learning platform.',
    points: ['Prototyping an MCP server that connects LLM clients and AI agents to Moodle LMS through structured tools.']
  },
  {
    title: 'Web Development Intern',
    place: 'Unified Mentor, remote',
    date: 'May to Jul 2026',
    summary: 'Built and launched FerryFlow, which runs ferry schedules and bookings, and built Rentora, a home rental platform.',
    points: [
      'Real-time state synchronization across ferry scheduling screens using Socket.IO.',
      'RESTful APIs in Express.js for booking management and route tracking.',
      'Rentora: four user roles, live chat, and maintenance SLA tracking.',
      'Query optimization and error handling to prevent scheduling race conditions.'
    ]
  },
  {
    title: 'B.Tech. in Civil Engineering, minor in Entrepreneurship and Business Analytics',
    place: 'National Institute of Technology, Calicut',
    date: '2023 to 2027',
    note: 'CGPA: 8',
    summary:
      'Final year. Taught myself software alongside the degree: distributed computing, operating systems, networks, and databases.'
  },
  {
    title: 'Senior Secondary (12th Science), BSEB',
    place: 'Inter College Pipra Nauranga, Bihar',
    date: '2021 to 2022',
    note: '90%',
    summary: 'Distinction in Mathematics and Physics.'
  }
];

interface CertificateItem {
  title: string;
  issuer: string;
  highlight: string;
  detail: string;
  certificate: Certificate;
}

const certificates: CertificateItem[] = [
  {
    title: 'Introduction to Algorithms and Analysis',
    issuer: 'NPTEL, IIT Kharagpur',
    highlight: 'Top 1% in India, Elite + Gold',
    detail: 'Scored 92% in the 12-week course, including 70.5/75 in the proctored exam.',
    certificate: {
      image: '/certificates/nptel-algorithms-and-analysis.jpg',
      pdf: '/certificates/nptel-algorithms-and-analysis.pdf',
      width: 1600,
      height: 1132
    }
  },
  {
    title: 'Foundations of Machine Learning',
    issuer: 'NPTEL, IIT Hyderabad',
    highlight: 'Only 18 certified out of 1500+',
    detail: 'Only 18 candidates were certified out of 1500+ registered across India.',
    certificate: {
      image: '/certificates/nptel-foundations-of-machine-learning.jpg',
      pdf: '/certificates/nptel-foundations-of-machine-learning.pdf',
      width: 1600,
      height: 1132
    }
  }
];

const honors = [
  { title: 'Foundation For Excellence (FFE) Scholar', detail: 'A nationwide, merit-based engineering fellowship.' },
  { title: '700+ coding problems solved', detail: 'On LeetCode and GeeksForGeeks.' },
  { title: '1700+ rating on GeeksForGeeks', detail: 'For competitive problem solving.' },
  { title: '100 Days of Code', detail: 'One problem a day, shared publicly on X.' },
  { title: 'LeetCode SQL 50 badge', detail: 'Fifty database challenges, from joins to window queries.' }
];

export default function Experience() {
  const [open, setOpen] = useState<CertificateItem | null>(null);

  return (
    <section id="experience" className="section" aria-label="Experience, education and honors">
      <div className="container">
        <div className="sectionHead words">
          <h2><Words text={"Experience and education"} /></h2>
        </div>

        <ol className={styles.timeline}>
          {timeline.map((item) => (
            <li key={item.title} className={`${styles.entry} reveal`}>
              <p className={styles.date}>{item.date}</p>
              <div className={styles.body}>
                <h3>{item.title}</h3>
                <p className={styles.place}>
                  {item.place}
                  {item.note && <strong> {item.note}</strong>}
                </p>
                <p className={styles.summary}>{item.summary}</p>
                {item.points && (
                  <ul className={`${styles.points} cascade`}>
                    {item.points.map((point) => <li key={point}>{point}</li>)}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>

        <h3 className={styles.subhead}>Certificates and honors</h3>
        <div className={styles.honorsLayout}>
          <div className={`${styles.certificates} reveal`}>
            {certificates.map((item) => (
              <Tilt key={item.title} max={9} className={styles.certCard}>
                <div className={`${styles.certImage} depth2`}>
                  <Image
                    src={item.certificate.image}
                    alt=""
                    width={item.certificate.width}
                    height={item.certificate.height}
                    sizes="(max-width: 639px) 84vw, (max-width: 1023px) 46vw, 32vw"
                  />
                </div>
                <p className={styles.certHighlight}>{item.highlight}</p>
                <h4>{item.title}</h4>
                <p className={styles.certDetail}>{item.issuer}. {item.detail}</p>
                <button
                  type="button"
                  className={styles.certButton}
                  onClick={() => setOpen(item)}
                  aria-label={`View certificate: ${item.title}`}
                >
                  View certificate
                </button>
              </Tilt>
            ))}
          </div>

          <ul className={`${styles.honors} cascade`}>
            {honors.map((h) => (
              <li key={h.title}>
                <strong>{h.title}</strong>
                <span>{h.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {open && (
        <CertificateModal
          title={open.title}
          issuer={open.issuer}
          certificate={open.certificate}
          onClose={() => setOpen(null)}
        />
      )}
    </section>
  );
}
