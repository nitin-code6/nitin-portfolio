'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Network, Cpu, Database, ArrowRight, CheckCircle2, AlertTriangle, Layers, Server, ShieldAlert } from 'lucide-react';
import styles from './SystemDesign.module.css';

interface ArchitectureFlowStep {
  name: string;
  role: string;
  detail: string;
  tech: string;
  invariant: string;
}

interface SystemArchitecture {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  icon: 'network' | 'ai' | 'database';
  problemStatement: string;
  highLevelArchitecture: string;
  flowSteps: ArchitectureFlowStep[];
  engineeringTradeoffs: {
    decision: string;
    reason: string;
    alternativeRejected: string;
  }[];
  resilienceMechanisms: string[];
}

const systems: SystemArchitecture[] = [
  {
    id: 'codearena',
    title: 'CodeArena: Asynchronous Online Judge',
    subtitle: 'Queue-backed code execution and an event-driven social feed, kept off the request path.',
    badge: 'Distributed Systems & Queues',
    icon: 'network',
    problemStatement: 'Waiting for a sandbox inside the HTTP request kept each submission open for several seconds. The measured baseline was 0.2 req/s at 4,748 ms, and slow submissions held back unrelated API traffic.',
    highLevelArchitecture: 'The API validates, deduplicates, and queues each submission, then returns 202 Accepted. Bull workers run the code through Judge0 and verdicts stream back over SSE. Ingestion now measures 56.4 req/s at 176 ms. Social actions take a separate path through Kafka.',
    flowSteps: [
      {
        name: '1. Main API',
        role: 'Ingestion & Validation',
        detail: 'Checks the JWT, applies an atomic Redis Lua rate limit, and compares the idempotency key and SHA-256 payload hash before queueing.',
        tech: 'Express.js / Node.js',
        invariant: 'A reused key with a different payload returns 409 Conflict'
      },
      {
        name: '2. Bull Queue',
        role: 'Durable Job Buffering',
        detail: 'Persists jobs in Redis so a process restart does not lose them. Failed jobs retry up to 3 times, starting with a 2-second backoff.',
        tech: 'Bull + Redis',
        invariant: 'Deterministic job IDs prevent duplicate execution'
      },
      {
        name: '3. Submission Workers',
        role: 'Sandboxed Execution',
        detail: 'Workers fetch the hidden test cases, submit them to Judge0 as a batch, and combine the results into a verdict with runtime and memory.',
        tech: 'Judge0 / Node.js Workers',
        invariant: 'Concurrency capped at 5 by default; untrusted code never runs on the API host'
      },
      {
        name: '4. SSE Verdict Stream',
        role: 'Real-Time Results',
        detail: 'Results are stored in MongoDB, cached in Redis for an hour, and published over Redis Pub/Sub to the open SSE connection.',
        tech: 'Server-Sent Events / Redis Pub/Sub',
        invariant: 'Status polling endpoint remains available as a fallback'
      },
      {
        name: '5. Kafka Social Events',
        role: 'Feed & Notifications',
        detail: 'Votes, comments, and posts are published as events. Separate feed and notification consumer groups process the same stream independently.',
        tech: 'Apache Kafka',
        invariant: 'Notifications are deduplicated and saved for offline users'
      }
    ],
    engineeringTradeoffs: [
      {
        decision: 'Server-Sent Events (SSE) over WebSockets',
        reason: 'Client-bound unidirectional telemetry is simpler, traverses firewalls without proxy issues, and reconnects automatically natively.',
        alternativeRejected: 'Full duplex WebSockets (unnecessary protocol overhead for evaluation updates)'
      },
      {
        decision: 'Bull + Redis over an In-Memory Queue',
        reason: 'Jobs survive a crash or restart, and retries, backoff, and worker limits come built in. The cost is Redis as an extra dependency.',
        alternativeRejected: 'In-memory queue (pending submissions are lost on restart)'
      }
    ],
    resilienceMechanisms: [
      'Circuit breakers around Judge0 and Gemini',
      'Retries with exponential backoff on failed execution jobs',
      'Fallback to status polling if the SSE connection drops'
    ]
  },
  {
    id: 'batterylife',
    title: 'BatteryLife-AI: Deep Learning EV Battery Telemetry',
    subtitle: 'LSTM-VAE pipeline for degradation forecasting, SOH estimation, and anomaly detection.',
    badge: 'Applied AI & Temporal ML',
    icon: 'ai',
    problemStatement: 'Lithium-ion battery degradation is non-linear and sensitive to ambient thermal fluctuations and discharge spikes. Standard rule-based BMS systems fail to detect early internal cell resistance drift before critical failures.',
    highLevelArchitecture: 'A deep generative sequence pipeline. Time-series battery telemetry is windowed and passed through a Bidirectional LSTM-VAE network. The model maps multi-parameter curves into a regularized latent space, estimating State of Health (SOH) and detecting micro-anomalies through reconstruction error.',
    flowSteps: [
      {
        name: '1. BMS Telemetry Stream',
        role: 'High-Frequency Ingestion',
        detail: 'Collects voltage, current, cell temperatures, and discharge rates sampled across continuous drive cycles.',
        tech: 'TypeScript / REST Telemetry',
        invariant: 'Raw sensor readings cleaned & outlier-clipped'
      },
      {
        name: '2. Sliding Window Extractor',
        role: 'Temporal Normalization',
        detail: 'Transforms sequential sensor readings into overlapping sliding windows (T=64 time steps) normalized via rolling z-scores.',
        tech: 'NumPy / Pandas Pipelines',
        invariant: 'Uniform feature vectors preserving charge dynamics'
      },
      {
        name: '3. LSTM-VAE Network',
        role: 'Latent Space Modeling',
        detail: 'Bi-LSTM encoder compresses input into variational mean (μ) and log-variance (σ). The decoder reconstructs expected normal degradation.',
        tech: 'PyTorch / LSTM-VAE',
        invariant: 'Continuous latent manifold regularized with KL-Divergence'
      },
      {
        name: '4. Anomaly Thresholding',
        role: 'Early Fault Discovery',
        detail: 'Computes Mean Squared Error (MSE) between actual and reconstructed cycles. Spikes above dynamic 3σ threshold trigger thermal run-away warnings.',
        tech: 'Statistical Inference',
        invariant: 'Unsupervised anomaly detection without labeled fault data'
      },
      {
        name: '5. SOH & RUL Prognostics',
        role: 'Remaining Useful Life',
        detail: 'Fits latent decay trajectory against exponential capacity degradation to predict cycles remaining before battery hits 80% capacity threshold.',
        tech: 'Analytical Curve Modeling',
        invariant: 'Predictive maintenance alert issued weeks in advance'
      }
    ],
    engineeringTradeoffs: [
      {
        decision: 'Variational Autoencoder (VAE) over Classical Regression',
        reason: 'VAE handles multi-modal sensor noise and provides probabilistic uncertainty bounds on battery health rather than a brittle point estimate.',
        alternativeRejected: 'Linear Regression / Static Coulomb Counting (drifts heavily with temperature)'
      },
      {
        decision: 'Synthetic Aging Trajectories',
        reason: 'Enables model training across millions of simulated battery lifecycles when physical multi-year physical test data is scarce.',
        alternativeRejected: 'Waiting for 5+ years of live laboratory cell degradation'
      }
    ],
    resilienceMechanisms: [
      'Sliding sensor validation to reject noisy thermocouple drops',
      'Confidence score metrics on every RUL forecast',
      'Dynamic threshold recalibration based on ambient climate'
    ]
  },
  {
    id: 'citeflow',
    title: 'CiteFlow: Hybrid RAG with Verified Citations',
    subtitle: 'Multi-tenant retrieval that checks its own citations and refuses weak answers.',
    badge: 'Retrieval & Applied AI',
    icon: 'database',
    problemStatement: 'Vector search misses exact terms and keyword search misses meaning. Most RAG pipelines also generate an answer when retrieval found nothing useful, and never check whether the cited passage supports the claim.',
    highLevelArchitecture: 'Dense and BM25 searches run over only the chunks a user may see, then merge by rank. If retrieval confidence is below 0.35, the system answers "I don\'t know" without calling the generator. Otherwise an LLM judge scores every citation against its source.',
    flowSteps: [
      {
        name: '1. Ingestion',
        role: 'Chunking & Dedup',
        detail: 'Loads PDF, HTML, Markdown, or text, splits it with a fixed, recursive, or semantic chunker, and drops near-duplicate chunks at 0.95 cosine similarity or above.',
        tech: 'Python / OpenAI Embeddings',
        invariant: 'Identical re-uploads are skipped by SHA-256 hash'
      },
      {
        name: '2. Tenant Filter',
        role: 'Access Control',
        detail: 'Works out which chunks the caller may see before any search runs, so another user\'s documents can never take up a place in the results.',
        tech: 'FastAPI / JWT',
        invariant: 'Filtering happens before top-K, not after'
      },
      {
        name: '3. Hybrid Search',
        role: 'Retrieval & Fusion',
        detail: 'Takes the top 20 from dense cosine search and the top 20 from BM25, then merges them with Reciprocal Rank Fusion and an optional reranker.',
        tech: 'RRF / BM25 + NumPy',
        invariant: 'Ranks are fused, so raw scores never need calibrating'
      },
      {
        name: '4. Confidence Gate',
        role: 'Refusal',
        detail: 'Combines the top score with the average of the results. Below the threshold, the request stops here and no generation tokens are spent.',
        tech: 'Python',
        invariant: 'Confidence under 0.35 always returns "I don\'t know"'
      },
      {
        name: '5. Citation Judge',
        role: 'Verification',
        detail: 'The generator marks claims with [N]. A separate LLM call compares each citation with its passage, and the share supported becomes part of the final confidence score.',
        tech: 'LLM-as-Judge / OpenAI',
        invariant: 'A judge error counts as unsupported, never as a pass'
      }
    ],
    engineeringTradeoffs: [
      {
        decision: 'Rank Fusion over Score Blending',
        reason: 'Cosine scores and BM25 scores sit on different scales. Using only the rank avoids tuning a normalizer for each query.',
        alternativeRejected: 'Min-max or z-score normalization (unstable across queries)'
      },
      {
        decision: 'In-Process Index over a Vector Database',
        reason: 'Exact cosine search in NumPy suits a single node with tens of thousands of chunks and needs no extra service. It would need replacing for millions of vectors.',
        alternativeRejected: 'A hosted vector database (more to run than this scale needs)'
      }
    ],
    resilienceMechanisms: [
      'LLM calls retry with exponential backoff on timeouts and network errors',
      'Index files are written to a temp file, then swapped in atomically',
      'A corrupt index file is set aside for inspection instead of overwritten'
    ]
  }
];

export default function SystemDesign() {
  const [selectedSys, setSelectedSys] = useState<string>(systems[0].id);
  const [activeStep, setActiveStep] = useState<number>(0);
  const activeSystem = systems.find((s) => s.id === selectedSys) || systems[0];

  return (
    <section id="system-design" className={`section ${styles.systemSection}`}>
      <div className="container">
        {/* Header */}
        <div className="sectionHead">
          <h2>How the systems work</h2>
          <p>Pick a system, then step through its pipeline to see what each part guarantees.</p>
        </div>

        {/* System Selector Tabs */}
        <div className={styles.systemTabs}>
          {systems.map((sys) => {
            const isSelected = sys.id === selectedSys;
            return (
              <button
                key={sys.id}
                onClick={() => {
                  setSelectedSys(sys.id);
                  setActiveStep(0);
                }}
                className={`${styles.sysTabBtn} ${isSelected ? styles.sysTabActive : ''}`}
              >
                <div className={styles.tabIconWrapper}>
                  {sys.icon === 'network' && <Network size={18} />}
                  {sys.icon === 'ai' && <Cpu size={18} />}
                  {sys.icon === 'database' && <Database size={18} />}
                </div>
                <div className={styles.tabTextCol}>
                  <div className={styles.tabHeadingRow}>
                    <span className={styles.tabHeading}>{sys.title.split(':')[0]}</span>
                  </div>
                  <span className={styles.tabBadge}>{sys.badge}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Blueprint panel: kept flat because it is dense reading */}
        <div className={styles.blueprintCard}>
          {/* Top Bar: Problem Statement & Summary */}
          <div className={styles.problemBanner}>
            <div className={styles.problemCol}>
              <div className={styles.cardHeaderBadge}>
                <AlertTriangle size={14} className={styles.alertIcon} />
                <span className={styles.problemBadgeLabel}>The Engineering Problem</span>
              </div>
              <p className={styles.problemText}>{activeSystem.problemStatement}</p>
            </div>
            <div className={styles.solutionCol}>
              <div className={styles.cardHeaderBadge}>
                <CheckCircle2 size={14} className={styles.checkIcon} />
                <span className={styles.solutionBadgeLabel}>Architectural Solution</span>
              </div>
              <p className={styles.solutionText}>{activeSystem.highLevelArchitecture}</p>
            </div>
          </div>

          {/* Interactive Pipeline Steps */}
          <div className={styles.pipelineArea}>
            <div className={styles.pipelineHeader}>
              <span className={styles.pipelineTitle}>
                <Layers size={16} /> End-to-End Data Flow Pipeline (select a step)
              </span>
              <span className={styles.stepCounter}>
                Step {activeStep + 1} of {activeSystem.flowSteps.length}
              </span>
            </div>

            {/* Step Bubbles Flow */}
            <div className={styles.flowTrack}>
              {activeSystem.flowSteps.map((step, idx) => {
                const isCurrent = idx === activeStep;
                return (
                  <div key={idx} className={styles.stepNodeContainer}>
                    <button
                      onClick={() => setActiveStep(idx)}
                      className={`${styles.stepNode} ${isCurrent ? styles.stepNodeActive : ''}`}
                    >
                      <div className={styles.stepNodeHeader}>
                        <span className={styles.stepNumber}>Step {idx + 1}</span>
                      </div>
                      <span className={styles.stepNodeTitle}>{step.name.split('. ')[1] || step.name}</span>
                      <span className={styles.stepTechMini}>{step.tech.split(' / ')[0]}</span>
                      <span className={styles.stepRole}>{step.role}</span>
                    </button>
                    {idx < activeSystem.flowSteps.length - 1 && (
                      <div className={styles.flowArrow}>
                        <ArrowRight size={16} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Active Step Deep-Dive Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeSystem.id}-${activeStep}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className={styles.stepDetailCard}
              >
                <div className={styles.stepDetailTop}>
                  <div>
                    <span className={styles.stepTechBadge}>{activeSystem.flowSteps[activeStep].tech}</span>
                    <h4 className={styles.stepDetailName}>
                      {activeSystem.flowSteps[activeStep].name} — {activeSystem.flowSteps[activeStep].role}
                    </h4>
                  </div>
                  <div className={styles.invariantBox}>
                    <div className={styles.invariantHeader}>
                      <ShieldAlert size={14} className={styles.invariantIcon} />
                      <span className={styles.invariantLabel}>Critical Invariant</span>
                    </div>
                    <span className={styles.invariantText}>{activeSystem.flowSteps[activeStep].invariant}</span>
                  </div>
                </div>
                <p className={styles.stepDetailDesc}>
                  {activeSystem.flowSteps[activeStep].detail}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <details className="readMore" key={activeSystem.id}>
            <summary>Trade-offs and failure handling</summary>
          {/* Bottom Grid: Engineering Tradeoffs & Resilience */}
          <div className={styles.tradeoffGrid}>
            <div className={styles.tradeoffCol}>
              <h4 className={styles.colHeader}>
                <Server size={16} /> Key Engineering Tradeoffs
              </h4>
              <div className={styles.tradeoffList}>
                {activeSystem.engineeringTradeoffs.map((item, idx) => (
                  <div key={idx} className={styles.tradeoffItem}>
                    <div className={styles.tradeoffDecision}>
                      <span className={styles.decisionLabel}>Decision:</span> {item.decision}
                    </div>
                    <div className={styles.tradeoffReason}>
                      <span className={styles.reasonLabel}>Rationale:</span> {item.reason}
                    </div>
                    <div className={styles.tradeoffRejected}>
                      <span className={styles.rejectedBadge}>Evaluated &amp; Rejected</span>
                      <span className={styles.rejectedText}>{item.alternativeRejected}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.resilienceCol}>
              <h4 className={styles.colHeader}>
                <ShieldAlert size={16} /> Fault-Tolerance &amp; Resilience
              </h4>
              <ul className={styles.resilienceList}>
                {activeSystem.resilienceMechanisms.map((mech, idx) => (
                  <li key={idx} className={styles.resilienceItem}>
                    <CheckCircle2 size={16} className={styles.resilienceIcon} />
                    <span>{mech}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          </details>
        </div>
      </div>
    </section>
  );
}
