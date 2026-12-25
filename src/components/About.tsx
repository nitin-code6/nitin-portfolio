import PhotoCarousel from './PhotoCarousel';
import Words from './Words';
import styles from './About.module.css';

const steps = [
  {
    title: 'Algorithms',
    detail: 'A coding workshop pulled me in. I solved a problem a day for 100 days, in public, then kept going past 700.'
  },
  {
    title: 'Whole applications',
    detail: 'I built complete web apps, broke them, fixed them, and finished an internship shipping real features.'
  },
  {
    title: 'Applied AI',
    detail: 'Assistants that search, use tools and answer questions, with ordinary code checking what the AI says.'
  },
  {
    title: 'Learning now',
    detail: 'Running software at scale with Kubernetes and CI/CD, and AI agents that work together.'
  }
];

export default function About() {
  return (
    <section id="about" className="section" aria-label="About">
      <div className={`container ${styles.grid}`}>
        <div>
          <div className={`sectionHead words ${styles.head}`}>
            <h2><Words text={"From civil engineering to software"} /></h2>
          </div>
          <div className={`${styles.story} reveal`}>
            <p className={`${styles.lead} words`}>
              <Words text={"When I joined NIT Calicut as a Civil Engineering student, I didn't know that coding would become my life's passion."} />
            </p>
            <p>
              It started with a coding workshop. I was captivated by how any problem, no matter how intimidating, could be broken down into small pieces through pure logic. That spark led me to C++, data structures, and algorithms.
            </p>
            <details className="readMore">
              <summary>Read the full story</summary>
              <div className={styles.more}>
                <p>
                  To build discipline, I committed to solving at least one DSA problem every single day for 100 days, sharing my progress publicly on X. That consistency grew into 700+ problems solved across LeetCode and GeeksForGeeks.
                </p>
                <p>
                  Then a question pulled me beyond puzzles: how do the applications we use every day actually work under high traffic? I learned the MERN stack and Node.js, built architectures from scratch, broke them, fixed them, and earned my first web development internship.
                </p>
                <p>
                  When AI coding assistants emerged, my next question was how they reason, call tools, and generate precise code. That started my work in generative AI, from RAG pipelines to agents and practical AI applications.
                </p>
                <p>
                  My path has never followed a template. Each new skill started with a question, and every answer sparked another.
                </p>
              </div>
            </details>
          </div>
        </div>

        <div className={`${styles.photos} reveal`}>
          <PhotoCarousel />
        </div>

        <ol className={styles.steps}>
        {steps.map((step) => (
          <li key={step.title} className="reveal">
            <h3>{step.title}</h3>
            <p>{step.detail}</p>
          </li>
        ))}
        </ol>
      </div>
    </section>
  );
}
