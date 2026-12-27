export interface ProjectItem {
  id: string;
  title: string;
  role: string;
  category: 'ai' | 'distributed' | 'systems';
  tagline: string;
  /** The same thing, said to an engineer */
  engineerLine?: string;
  whyItMatters: string;
  measurableOutcome: string;
  problem: string;
  architecture: string;
  solution: string;
  tech: string[];
  liveUrl?: string;
  githubUrl: string;
  verifiedBadge?: string;
  /** Shown on the 3D stage, in data order. Everything else goes in the compact list. */
  featured?: boolean;
  image?: { src: string; alt: string };
  /** Unfinished, or the code isn't public yet. Labelled in the list and shown last. */
  inProgress?: boolean;
}

export interface SkillGroup {
  name: string;
  description: string;
  skills: string[];
}

export interface PortfolioData {
  hero: {
    name: string;
    role: string;
    pitch: string;
    statusBadge: string;
    location: string;
    socials: {
      github: string;
      linkedin: string;
      twitter: string;
      email: string;
    };
  };
  proofStrip: {
    label: string;
    value: string;
    detail: string;
    link?: string;
  }[];
  projects: ProjectItem[];
  skills: SkillGroup[];
  about: {
    paragraphs: string[];
  };
  education: {
    degree: string;
    institution: string;
    period: string;
    grade: string;
    note: string;
  }[];
  experience: {
    role: string;
    organization: string;
    period: string;
    summary: string;
  }[];
}

export const portfolioData: PortfolioData = {
  hero: {
    name: "Nitin Kumar",
    role: "Backend and AI engineer",
    pitch: "I build the part of software you never see, the part that keeps it fast and working. On CodeArena, my coding platform, a submission used to take 4.7 seconds to go through. Now it takes 0.2.",
    statusBadge: "Open to 2027 roles",
    location: "NIT Calicut, India",
    socials: {
      github: "https://github.com/nitin-code6",
      linkedin: "https://www.linkedin.com/in/nitbit07/",
      twitter: "https://x.com/Nitin_5432",
      email: "mailto:nitbit710@gmail.com"
    }
  },
  proofStrip: [
    {
      label: "Coding problems solved",
      value: "700+",
      detail: "On LeetCode and GeeksForGeeks, rated 1700+",
      link: "https://github.com/nitin-code6"
    },
    {
      label: "Automated tests written",
      value: "177+",
      detail: "Across ReelFinder, RxGuard and SupportDesk",
      link: "https://github.com/nitin-code6/reelfinder-ai"
    },
    {
      label: "Live apps you can open",
      value: "4",
      detail: "Rentora, SupportDesk, ReelFinder and FerryFlow",
      link: "#projects"
    },
    {
      label: "More submissions handled",
      value: "282x",
      detail: "CodeArena, from 0.2 to 56.4 every second",
      link: "#system-design"
    }
  ],
  projects: [
    {
      id: "codearena",
      title: "CodeArena",
      role: "Asynchronous Online Judge & Developer Platform",
      category: "distributed",
      tagline: "A platform where people practise coding problems and see their results live.",
      engineerLine: "Queue-backed code judge and developer feed, with live verdicts over SSE.",
      whyItMatters: "Running sandboxed execution inside the HTTP request keeps every submission open for seconds and slows unrelated API traffic.",
      measurableOutcome: "Moving submissions to an async queue cut endpoint latency from 4,748 ms to 176 ms and raised ingestion throughput from 0.2 to 56.4 req/s (autocannon). Code execution itself continues in background workers.",
      problem: "The original design waited on Judge0 inside the submission request, so each request stayed open for the whole compile-and-run cycle.",
      architecture: "Client &rarr; Express API (validation, idempotency, rate limit) &rarr; Bull + Redis Queue &rarr; Submission Workers (x5) &rarr; Judge0 &rarr; MongoDB + SSE. Social events flow separately through Kafka to feed and notification consumers.",
      solution: "Submissions are deduplicated, queued, and acknowledged with 202 Accepted while workers run the code with retries and exponential backoff. Circuit breakers guard Judge0 and Gemini, and a separate service delivers Kafka-driven notifications over SSE.",
      tech: ["Node.js", "Express", "Redis", "Bull", "Apache Kafka", "Judge0", "SSE", "MongoDB"],
      githubUrl: "https://github.com/nitin-code6/codearena",
      verifiedBadge: "Bull Queue + Kafka",
      featured: true,
      image: { src: "/projects/codearena-light.webp", alt: "Chart of the CodeArena submission endpoint: latency fell from 4,748 ms to 176 ms, throughput rose from 0.2 to 56.4 requests per second" }
    },
    {
      id: "rentora",
      title: "Rentora",
      role: "Real-Time Property Rental Platform",
      category: "distributed",
      tagline: "Rent a home, book shared spaces and follow repairs, with live chat for everyone involved.",
      engineerLine: "MERN rentals with server-side overlap checks, Redis rate limiting and private Socket.IO rooms.",
      whyItMatters: "Tenants, landlords, and maintenance staff usually work across disconnected channels, so repairs stall and shared amenities get double-booked.",
      measurableOutcome: "Live on Netlify. Prevents overlapping bookings on the server and tracks maintenance against a 48-hour resolution target and a 90% completion KPI.",
      problem: "Hourly amenity slots and property rentals both need overlap checks, while repair progress stays invisible to the tenant who reported it.",
      architecture: "React 19 Client &rarr; Express 5 API (JWT, RBAC) &rarr; Booking Overlap Engine &rarr; MongoDB. Redis handles rate limits, token blacklist, and caching; Socket.IO handles chat and notifications.",
      solution: "Built sliding-window rate limiting on Redis sorted sets, short-lived access tokens with blacklisting on logout, and private Socket.IO rooms. Rate limiting fails open so a Redis outage does not take the app down.",
      tech: ["React 19", "Node.js", "Express 5", "MongoDB", "Redis", "Socket.IO", "Tailwind CSS", "Cloudinary"],
      liveUrl: "https://rentora231.netlify.app/",
      githubUrl: "https://github.com/nitin-code6/rentora",
      verifiedBadge: "Socket.IO • Netlify Live",
      featured: true,
      image: { src: "/projects/rentora.webp", alt: "Rentora home page" }
    },
    {
      id: "citeflow",
      title: "CiteFlow",
      role: "Multi-Tenant Hybrid RAG Engine",
      category: "ai",
      tagline: "Ask your documents a question and get an answer whose sources have been checked.",
      engineerLine: "Dense and BM25 search fused by rank, with every citation checked by an LLM judge.",
      whyItMatters: "A RAG answer is only useful if its sources really support it, and most pipelines never check.",
      measurableOutcome: "Verifies each [N] citation against its source text, and answers \"I don't know\" before generation when retrieval confidence falls below 0.35. CI enforces an 80% coverage gate.",
      problem: "Vector search misses exact terms, keyword search misses meaning, and generators still answer when retrieval finds nothing relevant.",
      architecture: "Document Ingestion (SHA-256 dedup) &rarr; Pluggable Chunking &rarr; Dense + BM25 Retrieval &rarr; Reciprocal Rank Fusion (k=60) &rarr; Reranker &rarr; Grounded Generation &rarr; LLM-as-Judge.",
      solution: "Rank-based fusion avoids calibrating scores across two retrievers. Results are filtered by user before top-K selection for tenant isolation, and new document versions are fully indexed before an atomic swap.",
      tech: ["Python", "FastAPI", "PostgreSQL", "BM25", "RRF", "OpenAI Embeddings", "Docker", "pytest"],
      githubUrl: "https://github.com/nitin-code6/CiteFlow",
      verifiedBadge: "Hybrid RAG • 80%+ Coverage",
      featured: true,
      image: { src: "/projects/citeflow-light.webp", alt: "CiteFlow pipeline: dense and BM25 search, rank fusion, a grounded answer, and an LLM judge that audits each citation" }
    },
    {
      id: "supportdesk",
      title: "SupportDesk",
      role: "AI Support Operations Platform",
      category: "ai",
      tagline: "Reads customer support tickets, sorts them by urgency and hands engineers a clear summary.",
      engineerLine: "FastAPI triage over rotating Groq and Gemini models, with structured escalations and 22 PyTests.",
      whyItMatters: "Engineers lose hours reviewing raw support tickets with missing reproduction steps, ambiguous logs, and manual context retrieval.",
      measurableOutcome: "22 passing PyTests; deployed live on Render with automated triage, root-cause diagnosis, and structured 1-click engineering escalations.",
      problem: "Unstructured customer tickets create communication friction between front-line support and core engineering teams, inflating MTTR.",
      architecture: "FastAPI Microservice Backend &rarr; Rotated Groq & Gemini LLM Pipeline &rarr; Automated Ticket Ingestion & Structured Escalation Generator &rarr; React 18 UI.",
      solution: "Engineered an intelligent triage pipeline that classifies ticket urgency, extracts reproducible context, and generates verified engineering summaries.",
      tech: ["FastAPI", "Python", "React 18", "TypeScript", "Tailwind CSS", "Docker", "Gemini AI", "Groq API"],
      liveUrl: "https://supportdesk-frontend-ecgs.onrender.com/",
      githubUrl: "https://github.com/nitin-code6/SupportDesk",
      verifiedBadge: "22 PyTests • Render Live",
      featured: true,
      image: { src: "/projects/supportdesk.webp", alt: "SupportDesk dashboard showing the team support queue" }
    },
    {
      id: "reelfinder",
      title: "ReelFinder AI",
      role: "Screenplay Viral Moment Extraction",
      category: "ai",
      tagline: "Reads a screenplay and finds the 20 to 60 second moments most likely to hook viewers.",
      engineerLine: "Screenplay parser and narrative tension scorer on FastAPI and PostgreSQL, covered by 86 tests.",
      whyItMatters: "Content teams manually parse hundreds of screenplay pages to identify promotional cuts for short-form social campaigns.",
      measurableOutcome: "86 passing unit & integration tests; deployed live on Render with automated narrative tension scoring and timestamped cut exports.",
      problem: "Locating high-engagement moments across multi-episode episodic screenplays requires significant manual editorial review.",
      architecture: "Screenplay Text Parser &rarr; Character & Entity Tracking &rarr; Narrative Tension & Cliffhanger Scorer &rarr; PostgreSQL Store &rarr; React 19 Frontend.",
      solution: "Built a screenplay analysis pipeline that parses scenes, identifies dramatic cliffhangers and twists, and outputs timestamped promo lists.",
      tech: ["Python", "FastAPI", "React 19", "PostgreSQL", "SQLAlchemy", "Tailwind", "LLMs"],
      liveUrl: "https://reelfinder-frontend.onrender.com/",
      githubUrl: "https://github.com/nitin-code6/reelfinder-ai",
      verifiedBadge: "86 Tests • Render Live",
      featured: true,
      image: { src: "/projects/reelfinder.webp", alt: "ReelFinder AI ranking promotional moments from a screenplay" }
    },
    {
      id: "autoapply",
      title: "AutoApply",
      role: "AI Job Search & Application Automation",
      category: "ai",
      tagline: "Finds jobs that fit your resume, fills in the forms and keeps track of recruiter replies.",
      engineerLine: "Rules plus a Gemini scorer feed a Manifest V3 extension, with per-user SQLite and reply detection.",
      whyItMatters: "Job seekers lose hours to listings that never fit and to retyping the same answers into every application form.",
      measurableOutcome: "Scores every role 0–100 against multiple resumes, applies through the user's own Chrome session without storing LinkedIn credentials, and moves Kanban cards when a recruiter replies.",
      problem: "Finding, filtering, applying, and following up happen in separate tools, with nothing linking a listing to its eventual reply.",
      architecture: "Public Job Search &rarr; Rules Filter + Gemini Scorer &rarr; Per-User SQLite &rarr; Chrome MV3 Extension (Easy Apply) &rarr; Gmail Outreach & Reply Detection &rarr; Kanban Tracker.",
      solution: "A FastAPI scheduler queues strong matches for a Manifest V3 extension that fills the forms. Unseen questions are asked once, in the app or over Telegram, then reused. Per-user API keys are encrypted and the database keeps rolling backups.",
      tech: ["Python", "FastAPI", "Playwright", "Chrome MV3", "Gemini", "Gmail API", "SQLite", "Docker"],
      githubUrl: "https://github.com/nitin-code6/AutoApply",
      verifiedBadge: "Chrome MV3 • CI Tested",
      featured: true,
      image: { src: "/projects/autoapply.webp", alt: "AutoApply landing page with scored job matches" }
    },
    {
      id: "hirepilot-ai",
      title: "HirePilot AI",
      role: "Multi-Agent Recruitment Platform",
      category: "ai",
      tagline: "LangGraph supervisor coordinating six hiring agents, with human approval on every key action.",
      whyItMatters: "Hiring teams want automation for repetitive work without handing publishing, outreach, or candidate decisions to a model.",
      measurableOutcome: "Routes requests across job, screening, candidate, interview, communication, and analytics agents, and keeps working on keyword rules when the LLM is unavailable.",
      problem: "Recruitment spans job posts, resume screening, scheduling, and email, and fully autonomous agents are too risky for decisions about people.",
      architecture: "React 18 Dashboard &rarr; FastAPI &rarr; LangGraph Supervisor (Groq or keyword routing) &rarr; Specialist Agents &rarr; MCP Tools &rarr; Human Approval Gate &rarr; Execution.",
      solution: "Approval gates cover job publishing, emails, interview scheduling, and status changes. Screening uses deterministic qualification matching with skill-gap explanations, and an MCP server exposes the recruitment tools.",
      tech: ["Python", "FastAPI", "LangGraph", "MCP", "Groq", "React 18", "PostgreSQL", "Redis"],
      githubUrl: "https://github.com/nitin-code6/HirePilot-AI",
      verifiedBadge: "LangGraph • MCP"
    },
    {
      id: "batterylife-ai",
      title: "BatteryLife-AI",
      role: "Applied Deep Learning & Anomaly Platform",
      category: "ai",
      tagline: "EV battery health platform using LSTM-VAE for degradation modeling and RUL forecasting.",
      whyItMatters: "Lithium-ion cell decay is non-linear and sensitive to thermal shifts; simple Coulomb-counting drifts and misses internal resistance degradation.",
      measurableOutcome: "Processes multi-channel battery telemetry through a Bidirectional LSTM-VAE to estimate State of Health (SOH) and detect micro-anomalies through reconstruction error.",
      problem: "Physical battery degradation testing requires 3–5 years of real-world drive cycles, making real-time health estimation hard without synthetic sequence modeling.",
      architecture: "BMS Sensor Telemetry (Voltage, Current, Temp) &rarr; Sliding Window Normalizer &rarr; Bi-LSTM Variational Autoencoder &rarr; Dynamic 3σ Anomaly Thresholding &rarr; Remaining Useful Life (RUL) Curve Fitting.",
      solution: "Trained an LSTM-VAE to generate synthetic aging trajectories, map operational parameters into a smooth latent manifold, and identify anomalous battery cycles weeks before failure.",
      tech: ["TypeScript", "Python", "PyTorch", "LSTM-VAE", "Time-Series ML", "Data Pipelines"],
      githubUrl: "https://github.com/nitin-code6/BatteryLife-AI",
      verifiedBadge: "LSTM-VAE Telemetry"
    },
    {
      id: "edgematch",
      title: "EdgeMatch",
      role: "Privacy-First Encrypted Chat",
      category: "distributed",
      tagline: "Anonymous matchmaking and end-to-end encrypted chat, with camera checks that stay on the device.",
      whyItMatters: "Anonymous chat apps often ask users to trust a server with their webcam images and message history.",
      measurableOutcome: "Runs face detection and classification entirely in the browser, relays only ciphertext, and stores no chat history. Only a small JSON result is ever sent.",
      problem: "Verification normally means uploading camera frames, and real-time matching has to handle abuse, skips, and repeat pairings.",
      architecture: "Webcam &rarr; MediaPipe + face-api (WASM, in browser) &rarr; Signed Session &rarr; Match Queue &rarr; ECDH Key Exchange &rarr; Socket.IO Ciphertext Relay.",
      solution: "Peers derive a shared key with Web Crypto ECDH. Redis meters filtered searches, recent partners are avoided, and three distinct reports pause an account for review. The README documents the limits of client-side verification and relay trust.",
      tech: ["TypeScript", "React 19", "Bun", "Express 5", "Socket.IO", "MongoDB", "Redis", "WebAssembly"],
      githubUrl: "https://github.com/nitin-code6/EdgeMatch-",
      verifiedBadge: "E2EE • On-Device ML"
    },
    {
      id: "rxguard",
      title: "RxGuard",
      role: "Clinical Medication Reconciliation",
      category: "distributed",
      tagline: "Finds conflicting medication records across clinics, hospitals, and patients.",
      whyItMatters: "When a clinic, a hospital discharge, and a patient each report a different medication list, a missed mismatch can cause harm.",
      measurableOutcome: "69 automated tests cover detection of dose mismatches, active-versus-stopped conflicts, and flagged drug combinations, with a full audit trail for each resolution.",
      problem: "Medication lists arrive from several sources in different formats, and overwriting old records destroys the history clinicians need.",
      architecture: "EMR / Discharge / Patient Lists &rarr; Normalizer &rarr; Append-Only Snapshots &rarr; Conflict Engine + Rules &rarr; MongoDB &rarr; Clinician Console.",
      solution: "Every ingest writes an immutable snapshot and compares it with earlier ones. Symmetric deduplication keys stop repeat alerts, and clinicians record the chosen source, the reason, and who resolved it.",
      tech: ["Python", "FastAPI", "MongoDB", "React 18", "Vite", "pytest"],
      githubUrl: "https://github.com/nitin-code6/RxGuard",
      verifiedBadge: "69 Tests • Audit Trail"
    },
    {
      id: "ferryflow",
      title: "FerryFlow",
      role: "Real-Time Fleet & Logistics Engine",
      category: "distributed",
      tagline: "Real-time ferry operations, seat booking, and passenger management.",
      whyItMatters: "Uncoordinated ferry ticketing causes terminal congestion, double bookings, and no live schedule visibility.",
      measurableOutcome: "Live on Netlify with separate admin, staff, and passenger roles, conflict-free seat booking, and Razorpay payments verified on the server.",
      problem: "Concurrent booking requests without atomic seat updates lead to double reservations on busy routes.",
      architecture: "React.js Client &rarr; Node.js/Express API (Zod validation, RBAC) &rarr; Atomic MongoDB Seat Booking &rarr; Socket.IO Broadcast. Redis holds refresh tokens and rate limits.",
      solution: "Atomic MongoDB operations prevent double reservations while Socket.IO keeps every client in sync. Auth uses short-lived access tokens with Redis-backed refresh tokens, and Playwright covers the booking and login flows.",
      tech: ["React.js", "Node.js", "Express", "MongoDB", "Socket.IO", "Redis", "Razorpay", "Playwright"],
      liveUrl: "https://ferryflow.netlify.app/",
      githubUrl: "https://github.com/nitin-code6/ferryflow",
      verifiedBadge: "Socket.IO • Netlify Live"
    },
    {
      id: "cognivault",
      title: "CogniVault",
      role: "Multi-Project Document Q&A Platform",
      category: "ai",
      tagline: "RAG over project PDFs, with an LLM router that picks retrieval, a tool call, or a direct answer.",
      whyItMatters: "Project knowledge is scattered across PDF reports and policies, and sending whole documents to an LLM is expensive and often exceeds its context limit.",
      measurableOutcome: "Routes each query to the right path, retrieves the top 3 chunks inside PostgreSQL, and ships with an evaluation script for relevance and faithfulness.",
      problem: "Manual search across long PDFs is slow, and general chat models cannot answer from private project documents.",
      architecture: "PDF Upload &rarr; Chunking (500 chars, 50 overlap) &rarr; PostgreSQL + pgvector &rarr; Gemini Query Router &rarr; RAG / Tool Call / Direct Answer.",
      solution: "Split a Node.js gateway with input guardrails from a Python and FastAPI AI service, and kept vectors in pgvector rather than adding a separate database at this scale.",
      tech: ["Python", "FastAPI", "Node.js", "React", "PostgreSQL", "pgvector", "Gemini", "Docker"],
      githubUrl: "https://github.com/nitin-code6/cognivault",
      verifiedBadge: "RAG • pgvector"
    },
    {
      id: "webscout",
      title: "WebScout",
      role: "Autonomous Web Agent",
      category: "ai",
      tagline: "ReAct agent that browses live sites, extracts data, and fills forms while streaming its steps.",
      whyItMatters: "Many online tasks have no API, so automating them means working with real, changing web pages.",
      measurableOutcome: "Turns a plain-language goal into browser actions and structured output, streaming each thought and action over WebSockets.",
      problem: "Scripted scrapers break when a selector changes, and they cannot decide what to do next on an unfamiliar page.",
      architecture: "Goal &rarr; GPT-4o Planner &rarr; ReAct Loop (Think, Act, Observe) &rarr; Playwright / Search / Extractor / Form Tools &rarr; Session + Pinecone Memory &rarr; WebSocket Stream.",
      solution: "Failed actions go back into the agent's context so it can try another approach. Short-term memory prevents loops within a task, and vector memory keeps useful solutions for later ones.",
      tech: ["Python", "FastAPI", "Playwright", "GPT-4o", "Pinecone", "WebSockets", "BeautifulSoup"],
      githubUrl: "https://github.com/nitin-code6/WebScout",
      verifiedBadge: "ReAct Agent • Playwright"
    },
    {
      id: "truckhub",
      title: "TruckHub",
      role: "B2B Freight & Load-Pooling Platform",
      category: "distributed",
      tagline: "Matches warehouse shipments to trucks and pools partial loads on shared routes.",
      whyItMatters: "Trucks that run part-empty raise costs for shippers and fleet owners and add avoidable emissions.",
      measurableOutcome: "Chooses between a dedicated truck and a shared load from weight, volume, and route, then estimates cost and CO₂ savings for each booking.",
      problem: "Shippers and fleet owners lack a shared view of spare truck capacity, so small shipments travel in mostly empty vehicles.",
      architecture: "React 18 + Redux Toolkit &rarr; Express 5 API (JWT, RBAC) &rarr; Load-Pooling Engine &rarr; Google Distance Matrix (Haversine fallback) &rarr; MongoDB.",
      solution: "Shipments above 70% of capacity get a full truck, and smaller ones are checked against remaining space on overlapping routes. Distance falls back to the Haversine formula when the Google API is unavailable.",
      tech: ["React 18", "Redux Toolkit", "Node.js", "Express 5", "MongoDB", "Google Distance Matrix", "Cloudinary"],
      githubUrl: "https://github.com/nitin-code6/TruckHub",
      verifiedBadge: "MERN • Load Pooling"
    },
    {
      id: "campusbaazar",
      title: "CampusBaazar",
      role: "Campus Peer-to-Peer Marketplace",
      category: "distributed",
      tagline: "Second-hand marketplace where students buy and sell within their own campus.",
      whyItMatters: "Graduating students discard books and furniture that juniors then buy new, and open marketplaces add shipping costs and trust problems.",
      measurableOutcome: "Covers the full flow from OTP-verified signup to listing, cart, and order tracking, with separate buyer, seller, and super-admin roles.",
      problem: "General marketplaces are not built for quick, in-person exchanges between verified students.",
      architecture: "React 19 + Redux Toolkit &rarr; Express 5 API &rarr; JWT & Email OTP &rarr; Redis Cache &rarr; MongoDB. Cloudinary stores listing images.",
      solution: "Super-admins approve sellers and moderate listings, Redis caches popular categories and frequent queries, and carts persist in the database across sessions.",
      tech: ["React 19", "Redux Toolkit", "Node.js", "Express 5", "MongoDB", "Redis", "Cloudinary"],
      githubUrl: "https://github.com/nitin-code6/CampusBaazar",
      verifiedBadge: "MERN • Redis Cache"
    },
    {
      id: "novadb-engine",
      title: "NovaDB Engine",
      role: "Relational Storage Engine in C++",
      category: "systems",
      tagline: "Relational storage engine in C++, with B+ tree indexing over paged files. Code not on GitHub yet.",
      whyItMatters: "Understanding memory-to-disk hierarchies, cache eviction, and logarithmic tree balancing is the foundation of high-performance database engineering.",
      measurableOutcome: "In progress. The design covers a B+ tree index, a buffer pool, and block-level storage; the code is not public yet.",
      problem: "In-memory maps do not survive process crashes, and naive file appending causes unindexed O(N) scan bottlenecks on disk.",
      architecture: "Key Evaluator &rarr; Templated B+ Tree Index Layer (Node Split / Merge) &rarr; Buffer Pool Manager (LRU Page Frames) &rarr; Block-Level Disk Storage Manager (4KB Paged Files).",
      solution: "Engineered a layered C++ architecture with frame pinning to prevent eviction of active traversal paths and disk-backed B+ tree index pages for efficient range queries.",
      tech: ["C++20", "B+ Tree", "Buffer Pool", "Disk Storage", "Systems Programming"],
      githubUrl: "https://github.com/nitin-code6/novadb-engine",
      verifiedBadge: "C++ B+ Tree",
      inProgress: true
    },
    {
      id: "cpulab",
      title: "CPU Scheduler (CPULab)",
      role: "OS Kernel Algorithm Simulator",
      category: "systems",
      tagline: "Interactive operating system CPU scheduling simulator with dynamic real-time Gantt charts.",
      whyItMatters: "Understanding low-level OS process scheduling, turnaround metrics, and context-switch latency is tough from textbook math alone.",
      measurableOutcome: "Visualizes Round Robin, SJF, and FCFS side by side with instant turnaround and waiting time metrics.",
      problem: "Static formula calculations make it challenging to analyze how algorithmic starvation, burst time variance, and quantum sizes impact CPU utilization.",
      architecture: "Simulation Engine &rarr; Ready/Wait/Execute Queue Dispatcher &rarr; 60fps Dynamic SVG Gantt Renderer &rarr; Statistical Latency Analytics.",
      solution: "Engineered an interactive client-side simulation suite with step-by-step cycle tracking, quantum tuning, and comparative scheduling metrics.",
      tech: ["JavaScript", "React", "SVG Canvas", "OS Algorithms", "CSS Modules"],
      githubUrl: "https://github.com/nitin-code6/OS-VISUALIZER",
      verifiedBadge: "OS Simulator"
    },
    {
      id: "devconnector",
      title: "DevConnector",
      role: "Full-Stack Developer Community & Portfolio Platform",
      category: "distributed",
      tagline: "MERN stack professional networking and portfolio showcase platform with secure JWT auth.",
      whyItMatters: "Full-stack development demands solid data normalization, relational mapping in document stores, and robust authentication guards.",
      measurableOutcome: "Comprehensive developer social platform featuring profiles, experience timelines, posts, discussions, and responsive UI.",
      problem: "Developers need a unified space to showcase credentials, repositories, and engage in technical discussions with peers.",
      architecture: "React.js Client &rarr; Express.js REST API &rarr; JWT Authentication Middleware &rarr; MongoDB / Mongoose Data Layer.",
      solution: "Engineered a full-featured MERN application with secure bcrypt password hashing, token verification, and optimistic UI updates.",
      tech: ["React", "Node.js", "Express", "MongoDB", "Mongoose", "JWT Auth", "REST APIs"],
      githubUrl: "https://github.com/nitin-code6/devconnector",
      verifiedBadge: "MERN Stack • JWT"
    },
    {
      id: "learnflow-mcp",
      title: "LearnFlow-MCP",
      role: "Learning Management System (In Progress)",
      category: "distributed",
      tagline: "Moodle-style LMS with role-based access, built in phases toward a FastMCP server.",
      whyItMatters: "AI assistants need secure, permission-scoped tools to work with real course data, which starts with a solid LMS API.",
      measurableOutcome: "The REST API, React frontend, and Docker setup are in place. The FastMCP server that will expose the LMS to AI agents is the next phase.",
      problem: "Traditional LMS platforms have no direct interface for AI agents, so every task means manual navigation through course pages.",
      architecture: "React Frontend &rarr; Node.js/Express REST API (JWT, RBAC) &rarr; Prisma &rarr; PostgreSQL. Planned: a Python FastMCP server on top of the REST API.",
      solution: "Built courses, lessons, progress tracking, and admin routes first, with development and production Docker Compose files, so the MCP layer can reuse the same API and permissions.",
      tech: ["React", "Node.js", "Express", "PostgreSQL", "Prisma", "Docker", "JWT Auth"],
      githubUrl: "https://github.com/nitin-code6/LearnFlow-MCP",
      verifiedBadge: "In Progress • Docker",
      inProgress: true
    },
    {
      id: "doculens",
      title: "DocuLens",
      role: "AI Document Intelligence & RAG Analyzer",
      category: "ai",
      tagline: "Question answering over documents using embeddings and vector search. Code not on GitHub yet.",
      whyItMatters: "Parsing complex PDF layouts, tables, and dense documentation requires reliable OCR and semantic chunking to avoid information loss.",
      measurableOutcome: "In progress. The plan covers document ingestion, semantic search, and answers grounded in the source; the code is not public yet.",
      problem: "Keyword-based search fails on complex technical questions that require conceptual synthesis across disparate pages.",
      architecture: "PDF Parser &rarr; Hierarchical Text Chunking &rarr; Vector Embeddings Store &rarr; Top-K Similarity Search &rarr; Contextual LLM Response.",
      solution: "Engineered a semantic RAG analyzer with overlap-aware chunking and cosine similarity retrieval for deep document QA.",
      tech: ["Python", "RAG", "Embeddings", "Vector DB", "LLMs", "LangChain"],
      githubUrl: "https://github.com/nitin-code6/DocuLens",
      verifiedBadge: "RAG Analyzer",
      inProgress: true
    },
    {
      id: "parkinglot-lld",
      title: "ParkingLot Manager",
      role: "Low-Level Design (LLD) Simulation in C++",
      category: "systems",
      tagline: "Clean, production-grade object-oriented parking facility management system.",
      whyItMatters: "Demonstrating mastery of SOLID principles, design patterns (Strategy, Factory), and concurrency safety is vital for systems engineering.",
      measurableOutcome: "Handles multi-tier polymorphic vehicle pricing, real-time ticket state transitions, and spot allocation with zero memory leaks.",
      problem: "Monolithic, tightly coupled architectures fail when business rules for vehicle pricing and spot allocation change dynamically.",
      architecture: "Vehicle Hierarchy &rarr; Spot Allocation Strategy (Nearest / First-Fit) &rarr; Dynamic Fee Calculator (Strategy Pattern) &rarr; Thread-Safe Ticket Manager.",
      solution: "Designed a modular C++ system applying Factory, Strategy, and Singleton patterns with clean separation of concerns.",
      tech: ["C++20", "OOP", "SOLID Design", "Design Patterns", "STL", "Low-Level Design"],
      githubUrl: "https://github.com/nitin-code6/ParkingLotManager",
      verifiedBadge: "C++ LLD • Design Patterns"
    },
    {
      id: "foodcart-lld",
      title: "FoodCart LLD",
      role: "Scalable Food Delivery Architecture in C++",
      category: "systems",
      tagline: "Low-level design of a food delivery system in C++. Code not on GitHub yet.",
      whyItMatters: "Handling complex order states, cart modifications, and dynamic delivery dispatch requires clean architectural decoupling.",
      measurableOutcome: "In progress. The design uses Strategy, Factory, and Singleton patterns for instant and scheduled orders; the code is not public yet.",
      problem: "Coupling order management with delivery scheduling leads to fragile code that cannot adapt to new payment or dispatch strategies.",
      architecture: "Restaurant Catalog &rarr; Cart State Machine &rarr; Pricing Strategy Engine &rarr; Order Dispatch Factory &rarr; Modular Notification Layer.",
      solution: "Implemented a layered LLD system in modern C++ utilizing clean abstractions, RAII, and object-oriented design patterns.",
      tech: ["C++", "STL", "Design Patterns", "Factory Pattern", "Strategy Pattern", "Systems LLD"],
      githubUrl: "https://github.com/nitin-code6/foodcart-lld",
      verifiedBadge: "C++ LLD • Strategy Pattern",
      inProgress: true
    },
    {
      id: "algocore",
      title: "AlgoCore",
      role: "Modular Data Structures & Algorithms Engine in C++",
      category: "systems",
      tagline: "C++ data structures library. Linked lists and an LRU cache so far.",
      whyItMatters: "Writing clean, tested, pointer-safe implementations of trees, graphs, and dynamic programming algorithms builds fundamental systems intuition.",
      measurableOutcome: "In progress. Singly and doubly linked lists and an LRU cache are implemented so far.",
      problem: "Standard algorithm libraries hide internal memory mechanics and execution trade-offs from engineers.",
      architecture: "Core Data Structures (Trie, Segment Tree, Disjoint Set) &rarr; Graph Algorithms (Dijkstra, Tarjan) &rarr; Interactive Execution CLI.",
      solution: "Built a structured C++ engine featuring templated data structures, comprehensive edge-case handling, and runtime telemetry.",
      tech: ["C++20", "Data Structures", "Graph Algorithms", "Dynamic Programming", "CLI", "Systems"],
      githubUrl: "https://github.com/nitin-code6/AlgoCore",
      verifiedBadge: "700+ DSA • C++20",
      inProgress: true
    }
  ],
  skills: [
    {
      name: "Backend and live systems",
      description: "The engine room: many people using an app at once, all kept in step.",
      skills: ["Node.js", "Express.js", "Apache Kafka", "Redis", "Bull", "Socket.IO", "SSE", "Judge0"]
    },
    {
      name: "Applied AI",
      description: "Search, assistants and predictions built on AI models.",
      skills: ["Hybrid RAG", "LangGraph", "MCP", "pgvector", "Playwright Agents", "PyTorch", "LSTM-VAE"]
    },
    {
      name: "Languages and foundations",
      description: "What I write in, and the thinking underneath.",
      skills: ["C++20", "TypeScript", "JavaScript", "Python", "Data Structures", "LLD & Patterns"]
    },
    {
      name: "Data and infrastructure",
      description: "Where information is kept, and how an app gets online.",
      skills: ["MongoDB", "PostgreSQL", "SQLite", "Redis", "Docker", "Linux CLI", "Git", "Render PaaS"]
    },
    {
      name: "Learning right now",
      description: "Running software at scale, and AI that works in teams.",
      skills: ["DevOps", "Agentic AI", "Kubernetes", "CI/CD Actions", "FastMCP", "Multi-Agent Workflows"]
    }
  ],
  about: {
    paragraphs: [
      "I am a final-year undergraduate at the National Institute of Technology, Calicut (NIT Calicut). Although my formal degree path began in Civil Engineering, my true passion lies in backend architecture, system design, and scalable software systems — a discipline I have pursued through thousands of hours of self-directed study, open-source development, and rigorous engineering practice.",
      "My work centers on high-concurrency backend engineering, system design, and practical full-stack solutions. I specialize in Node.js, the MERN stack, and distributed event-driven systems: message queues with Bull and Kafka, sandboxed code execution with Judge0, real-time telemetry over SSE/WebSockets, and test-driven API development.",
      "To date, I have solved 700+ Data Structures and Algorithms problems across LeetCode and GeeksForGeeks, deployed 4 live applications, and authored tested backend systems with over 170 automated tests. Currently, I am actively diving deeper into DevOps (Kubernetes, CI/CD pipelines, container orchestration) and Agentic AI (multi-agent workflows, FastMCP protocol, tool-calling systems) while targeting full-time software engineering opportunities in backend infrastructure, system design, and applied AI."
    ]
  },
  education: [
    {
      degree: "B.Tech. Undergraduate (Final Year)",
      institution: "National Institute of Technology, Calicut (NIT Calicut)",
      period: "2023 — 2027",
      grade: "CGPA: 8",
      note: "Transitioning focus into Software Systems & Distributed Engineering through self-driven computer science coursework."
    },
    {
      degree: "Senior Secondary (12th) — BSEB",
      institution: "Inter College Pipra Nauranga",
      period: "2021 — 2022",
      grade: "90%",
      note: "Focus in Mathematics and Physics."
    }
  ],
  experience: [
    {
      role: "Web Development Intern",
      organization: "Unified Mentor",
      period: "2026",
      summary: "Contributed to full-stack web applications, including the FerryFlow operations system and the Rentora rental platform. Handled frontend component architecture, backend API integrations, and real-time Socket.IO synchronization."
    }
  ]
};
