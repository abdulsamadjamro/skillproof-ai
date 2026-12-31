// Clearly labeled frontend preview data for Part 1.
// Designed to map cleanly to Part 2 REST/GraphQL API schemas.

export const BRAND = {
  name: 'SkillProof AI',
  tagline: 'Your Skills. Your Proof. Your Future.',
  description: 'An AI-powered career intelligence and student-industry collaboration platform.',
  whatsappLocal: '03042839101',
  whatsappInternational: '923042839101',
  whatsappUrl: 'https://wa.me/923042839101',
  contactEmail: 'abdulsamadjamro786@gmail.com',
  emailUrl: 'mailto:abdulsamadjamro786@gmail.com',
  enterpriseEmail: 'abdulsamadjamro786@gmail.com',
};

export const DEMO_USERS = {
  student: {
    id: 'usr_stu_01',
    role: 'student',
    name: 'Aarav Mehta',
    email: 'aarav.mehta@university.edu.demo',
    title: 'B.S. Computer Science & AI · Class of 2026',
    university: 'Demo Institute of Technology',
    location: 'San Francisco Bay Area / Remote',
    readinessScore: 84,
    verifiedSkillsCount: 14,
    targetRole: 'Full-Stack AI Engineer',
    avatarInitials: 'AM',
    plan: 'Student Pro (Preview)',
    github: 'github.com/aarav-demo',
    linkedin: 'linkedin.com/in/aarav-demo',
    bio: 'Building distributed TypeScript services and applied LLM evaluation pipelines. Focused on bridging academic ML research with production-grade systems.',
  },
  company: {
    id: 'usr_cmp_01',
    role: 'company',
    name: 'Elena Rostova',
    email: 'elena@meridian-labs.demo',
    title: 'VP of Engineering Talent',
    companyName: 'Meridian Systems (Preview Partner)',
    location: 'New York, NY',
    avatarInitials: 'ER',
    plan: 'Company Growth (Preview)',
  },
  university: {
    id: 'usr_uni_01',
    role: 'university',
    name: 'Dr. Marcus Vance',
    email: 'm.vance@providence-tech.demo',
    title: 'Dean of Career Intelligence & Outcomes',
    institutionName: 'Demo Engineering University',
    location: 'Boston, MA',
    avatarInitials: 'MV',
    plan: 'University Enterprise (Preview)',
  },
  admin: {
    id: 'usr_adm_01',
    role: 'admin',
    name: 'Sora Takahashi',
    email: 'sora@skillproof.internal.demo',
    title: 'Platform Operations & Trust Lead',
    avatarInitials: 'ST',
    plan: 'Internal Admin',
  },
};

export const STUDENT_READINESS_TREND = [
  { month: 'Jul', readiness: 61, marketAvg: 54 },
  { month: 'Aug', readiness: 66, marketAvg: 55 },
  { month: 'Sep', readiness: 70, marketAvg: 57 },
  { month: 'Oct', readiness: 75, marketAvg: 58 },
  { month: 'Nov', readiness: 79, marketAvg: 60 },
  { month: 'Dec', readiness: 84, marketAvg: 61 },
];

export const STUDENT_SKILLS = [
  { name: 'TypeScript & React', level: 88, target: 90, verified: true, proof: 'Production Capstone Audit' },
  { name: 'Python & FastAPI', level: 82, target: 85, verified: true, proof: 'Automated Code Evaluation' },
  { name: 'LLM Orchestration & RAG', level: 76, target: 88, verified: true, proof: 'Vector Pipeline Benchmark' },
  { name: 'System Design & Cloud', level: 64, target: 85, verified: false, proof: 'In Progress' },
  { name: 'SQL & Data Modeling', level: 79, target: 80, verified: true, proof: 'Schema Optimization Task' },
  { name: 'CI/CD & Observability', level: 58, target: 78, verified: false, proof: 'Recommended Next' },
];

export const RECENT_ACTIVITY = [
  {
    id: 'act_1',
    type: 'resume',
    title: 'AI Resume Audit completed (v4.2)',
    detail: 'Score improved from 79 to 87 (+8 pts) after quantifying latency gains.',
    time: '2 hours ago',
    status: 'positive',
  },
  {
    id: 'act_2',
    type: 'application',
    title: 'Shortlisted for Applied AI Engineering Sprint',
    detail: 'Meridian Systems (Preview) reviewed your verified TypeScript & RAG portfolio.',
    time: 'Yesterday',
    status: 'positive',
  },
  {
    id: 'act_3',
    type: 'interview',
    title: 'Completed System Design Mock Session',
    detail: 'Scored 82/100 on Distributed Caching & Rate Limiting rubric.',
    time: '3 days ago',
    status: 'neutral',
  },
  {
    id: 'act_4',
    type: 'skill',
    title: 'Skill Gap Milestone: Kubernetes Telemetry',
    detail: '2 of 4 verification labs remaining for Cloud Native badge.',
    time: '5 days ago',
    status: 'pending',
  },
];

export const RECOMMENDED_NEXT_STEPS = [
  {
    id: 'step_1',
    title: 'Close System Design gap (+14% match impact)',
    description: 'Complete the Distributed Rate Limiter architectural proof to unlock 6 senior-track fellowships.',
    cta: 'Open Skill Gap Roadmap',
    route: '/skill-gap',
    priority: 'High Impact',
  },
  {
    id: 'step_2',
    title: 'Apply to 2 high-match industry sprints closing this week',
    description: '92% and 89% verified skill alignment based on your current competency matrix.',
    cta: 'Review Opportunities',
    route: '/opportunities',
    priority: '92% Match',
  },
  {
    id: 'step_3',
    title: 'Practice Behavioral Leadership Rubric',
    description: 'AI Interview Coach detected concise STAR framing opportunity on conflict resolution prompts.',
    cta: 'Launch Interview Prep',
    route: '/interview-prep',
    priority: '15 min',
  },
];

export const OPPORTUNITIES = [
  {
    id: 'opp_101',
    title: 'Applied AI Evaluation Pipeline Fellowship',
    company: 'Meridian Systems (Preview)',
    companyType: 'Enterprise AI Infrastructure',
    location: 'Remote / Hybrid (San Francisco)',
    type: 'Industry Sprint',
    duration: '12 Weeks',
    stipend: '$3,400 / mo',
    matchScore: 92,
    deadline: 'Dec 18, 2026',
    applicants: 28,
    verifiedOnly: true,
    domain: 'AI Engineering',
    level: 'Senior Undergrad / Grad',
    skillsRequired: ['TypeScript & React', 'Python & FastAPI', 'LLM Orchestration & RAG', 'SQL & Data Modeling'],
    summary:
      'Collaborate directly with Meridian’s Applied ML team to design deterministic evaluation harnesses and latency telemetry dashboards for enterprise RAG workflows.',
    deliverables: [
      'Build an automated regression benchmark suite comparing retrieval precision across 4 chunking strategies.',
      'Ship a React + Recharts trace explorer for latency and token cost anomalies.',
      'Present technical architecture review to VP of Engineering.',
    ],
    matchBreakdown: [
      { label: 'Core Stack Alignment', score: 95 },
      { label: 'Verified Proof Depth', score: 90 },
      { label: 'Domain Readiness', score: 89 },
    ],
  },
  {
    id: 'opp_102',
    title: 'Full-Stack Financial Telemetry Intern',
    company: 'Northstar Ledger (Preview)',
    companyType: 'Fintech Infrastructure',
    location: 'New York, NY (Hybrid)',
    type: 'Paid Internship',
    duration: '10 Weeks',
    stipend: '$4,200 / mo',
    matchScore: 89,
    deadline: 'Dec 22, 2026',
    applicants: 41,
    verifiedOnly: true,
    domain: 'Full-Stack',
    level: 'Junior / Senior',
    skillsRequired: ['TypeScript & React', 'SQL & Data Modeling', 'System Design & Cloud'],
    summary:
      'Architect real-time settlement monitoring views and anomaly alerts for high-throughput payment rails using React, WebSockets, and PostgreSQL.',
    deliverables: [
      'Implement sub-second streaming ledger table with deterministic filtering.',
      'Design idempotent webhook retry inspector.',
    ],
    matchBreakdown: [
      { label: 'Core Stack Alignment', score: 92 },
      { label: 'Verified Proof Depth', score: 88 },
      { label: 'Domain Readiness', score: 86 },
    ],
  },
  {
    id: 'opp_103',
    title: 'Cloud Observability & CI/CD Capstone Partner',
    company: 'Vektor Cloud (Preview)',
    companyType: 'Developer Platforms',
    location: 'Remote (Global)',
    type: 'Capstone Project',
    duration: '8 Weeks',
    stipend: '$2,000 Grant',
    matchScore: 78,
    deadline: 'Jan 05, 2027',
    applicants: 19,
    verifiedOnly: false,
    domain: 'Cloud & DevOps',
    level: 'All Years',
    skillsRequired: ['System Design & Cloud', 'CI/CD & Observability', 'Python & FastAPI'],
    summary:
      'Partner with Vektor’s platform reliability engineers to instrument OpenTelemetry trace propagation across containerized microservices.',
    deliverables: [
      'Configure automated Canary rollback triggers using Prometheus metrics.',
      'Author reliability runbook and latency SLA dashboard.',
    ],
    matchBreakdown: [
      { label: 'Core Stack Alignment', score: 76 },
      { label: 'Verified Proof Depth', score: 81 },
      { label: 'Domain Readiness', score: 77 },
    ],
  },
  {
    id: 'opp_104',
    title: 'Enterprise Design Systems & Accessibility Resident',
    company: 'Kinetix Studio (Preview)',
    companyType: 'B2B SaaS Product',
    location: 'Austin, TX / Remote',
    type: 'Co-Op Fellowship',
    duration: '16 Weeks',
    stipend: '$3,600 / mo',
    matchScore: 85,
    deadline: 'Jan 12, 2027',
    applicants: 34,
    verifiedOnly: true,
    domain: 'Product Engineering',
    level: 'Junior / Senior',
    skillsRequired: ['TypeScript & React', 'CI/CD & Observability'],
    summary:
      'Audit and expand an enterprise React component library with WCAG 2.2 AA compliance, keyboard navigation telemetry, and motion tokens.',
    deliverables: [
      'Deliver 12 accessible data-table and command-palette primitives.',
      'Integrate visual regression checks into CI.',
    ],
    matchBreakdown: [
      { label: 'Core Stack Alignment', score: 91 },
      { label: 'Verified Proof Depth', score: 84 },
      { label: 'Domain Readiness', score: 80 },
    ],
  },
  {
    id: 'opp_105',
    title: 'Clinical NLP Data Validation Research Sprint',
    company: 'Helix BioCompute (Preview)',
    companyType: 'HealthTech AI',
    location: 'Boston, MA',
    type: 'Research Collaboration',
    duration: '12 Weeks',
    stipend: '$3,800 / mo',
    matchScore: 81,
    deadline: 'Jan 20, 2027',
    applicants: 23,
    verifiedOnly: true,
    domain: 'Data & ML',
    level: 'Senior / Masters',
    skillsRequired: ['Python & FastAPI', 'LLM Orchestration & RAG', 'SQL & Data Modeling'],
    summary:
      'Develop verifiable entity-extraction benchmarks and hallucination guardrails for structured biomedical literature synthesis.',
    deliverables: [
      'Build precision/recall evaluation suite on de-identified clinical abstracts.',
      'Publish reproducible benchmark report.',
    ],
    matchBreakdown: [
      { label: 'Core Stack Alignment', score: 84 },
      { label: 'Verified Proof Depth', score: 80 },
      { label: 'Domain Readiness', score: 79 },
    ],
  },
];

export const INITIAL_APPLICATIONS = [
  {
    id: 'app_201',
    opportunityId: 'opp_102',
    opportunityTitle: 'Full-Stack Financial Telemetry Intern',
    company: 'Northstar Ledger (Preview)',
    status: 'Interviewing',
    appliedAt: 'Nov 24, 2026',
    matchScore: 89,
    nextStep: 'Technical Architecture Walkthrough · Dec 09, 2:00 PM',
    notes: 'Shared verified TypeScript & PostgreSQL query optimization proof.',
  },
  {
    id: 'app_202',
    opportunityId: 'opp_104',
    opportunityTitle: 'Enterprise Design Systems & Accessibility Resident',
    company: 'Kinetix Studio (Preview)',
    status: 'Under Review',
    appliedAt: 'Nov 29, 2026',
    matchScore: 85,
    nextStep: 'Engineering hiring manager review in progress',
    notes: 'Included accessible modal and keyboard navigation component repo.',
  },
  {
    id: 'app_203',
    opportunityId: 'opp_105',
    opportunityTitle: 'Clinical NLP Data Validation Research Sprint',
    company: 'Helix BioCompute (Preview)',
    status: 'Submitted',
    appliedAt: 'Dec 02, 2026',
    matchScore: 81,
    nextStep: 'Awaiting initial verification screen',
    notes: 'Attached AI Resume v4.2 and RAG benchmark report.',
  },
];

export const RESUME_ANALYSIS_PRESET = {
  fileName: 'Aarav_Mehta_AI_Engineer_2026.pdf',
  overallScore: 87,
  atsCompatibility: 93,
  impactScore: 82,
  skillDensity: 89,
  clarityScore: 85,
  percentile: 'Top 11% for Full-Stack AI Engineer',
  extractedSkills: [
    { name: 'TypeScript', category: 'Language', confidence: 98, verified: true },
    { name: 'React 18 / Next.js', category: 'Frontend', confidence: 96, verified: true },
    { name: 'Python / FastAPI', category: 'Backend', confidence: 94, verified: true },
    { name: 'PostgreSQL / pgvector', category: 'Data', confidence: 89, verified: true },
    { name: 'RAG & Eval Harnesses', category: 'AI Systems', confidence: 86, verified: true },
    { name: 'Docker & GitHub Actions', category: 'DevOps', confidence: 79, verified: false },
    { name: 'Kubernetes', category: 'Cloud', confidence: 62, verified: false },
  ],
  recommendations: [
    {
      id: 'rec_1',
      severity: 'high',
      section: 'Experience · Distributed Systems Lab',
      issue: 'Bullet lacks quantitative latency or throughput outcome.',
      original: 'Built a caching layer in Python and Redis for student analytics API.',
      improved:
        'Architected a Redis write-through caching layer for FastAPI analytics endpoints, cutting p95 response latency by 64% (410ms to 148ms) across 12k daily queries.',
      impactGain: '+4 pts',
    },
    {
      id: 'rec_2',
      severity: 'medium',
      section: 'Technical Skills Matrix',
      issue: 'Unverified cloud orchestration claim lowers recruiter trust index.',
      original: 'Listed Kubernetes under core production skills without linked artifact.',
      improved:
        'Move Kubernetes to "Working Knowledge" or complete SkillProof Cloud Telemetry lab to attach cryptographic proof link.',
      impactGain: '+3 pts',
    },
    {
      id: 'rec_3',
      severity: 'low',
      section: 'Executive Summary',
      issue: 'Opening statement is slightly generic for AI Product roles.',
      original: 'Motivated CS student passionate about software engineering and AI.',
      improved:
        'Final-year CS engineer specializing in TypeScript interfaces and deterministic LLM evaluation pipelines, with 4 verified industry-audited builds.',
      impactGain: '+2 pts',
    },
  ],
};

export const CAREER_ROLES_GAP = [
  {
    id: 'role_ai_eng',
    title: 'Full-Stack AI Engineer',
    salaryBand: '$142k – $185k',
    demandGrowth: '+38% YoY',
    readiness: 84,
    skills: [
      { skill: 'TypeScript / React', current: 88, required: 85 },
      { skill: 'Python / FastAPI', current: 82, required: 85 },
      { skill: 'LLM & RAG Eval', current: 76, required: 90 },
      { skill: 'System Design', current: 64, required: 85 },
      { skill: 'Cloud / CI/CD', current: 58, required: 80 },
      { skill: 'SQL / Vector DB', current: 79, required: 82 },
    ],
    roadmap: [
      {
        id: 'rm_1',
        week: 'Weeks 1–2',
        title: 'Distributed Rate Limiter & Queue Architecture',
        skill: 'System Design',
        effort: '8 hrs',
        completed: true,
        outcome: 'Verified blueprint + load-test report',
      },
      {
        id: 'rm_2',
        week: 'Weeks 3–4',
        title: 'Deterministic RAG Evaluation & Guardrail Lab',
        skill: 'LLM & RAG Eval',
        effort: '10 hrs',
        completed: false,
        outcome: 'Raises role readiness from 84% to 90%',
      },
      {
        id: 'rm_3',
        week: 'Weeks 5–6',
        title: 'OpenTelemetry & Zero-Downtime Container Deployments',
        skill: 'Cloud / CI/CD',
        effort: '9 hrs',
        completed: false,
        outcome: 'Unlocks Cloud Native Verification Badge',
      },
    ],
  },
  {
    id: 'role_ml_sys',
    title: 'Applied ML Systems Engineer',
    salaryBand: '$155k – $205k',
    demandGrowth: '+44% YoY',
    readiness: 74,
    skills: [
      { skill: 'TypeScript / React', current: 88, required: 60 },
      { skill: 'Python / FastAPI', current: 82, required: 92 },
      { skill: 'LLM & RAG Eval', current: 76, required: 94 },
      { skill: 'System Design', current: 64, required: 90 },
      { skill: 'Cloud / CI/CD', current: 58, required: 88 },
      { skill: 'SQL / Vector DB', current: 79, required: 85 },
    ],
    roadmap: [
      {
        id: 'rm_4',
        week: 'Weeks 1–3',
        title: 'GPU Inference Batching & vLLM Serving Lab',
        skill: 'LLM & RAG Eval',
        effort: '14 hrs',
        completed: false,
        outcome: 'Throughput benchmark verification',
      },
      {
        id: 'rm_5',
        week: 'Weeks 4–6',
        title: 'Feature Store & Streaming Evaluation Pipeline',
        skill: 'System Design',
        effort: '12 hrs',
        completed: false,
        outcome: 'Closes +16% readiness delta',
      },
    ],
  },
  {
    id: 'role_prod_eng',
    title: 'Product & Design Systems Engineer',
    salaryBand: '$130k – $168k',
    demandGrowth: '+24% YoY',
    readiness: 91,
    skills: [
      { skill: 'TypeScript / React', current: 88, required: 92 },
      { skill: 'Python / FastAPI', current: 82, required: 70 },
      { skill: 'LLM & RAG Eval', current: 76, required: 72 },
      { skill: 'System Design', current: 64, required: 78 },
      { skill: 'Cloud / CI/CD', current: 58, required: 74 },
      { skill: 'SQL / Vector DB', current: 79, required: 75 },
    ],
    roadmap: [
      {
        id: 'rm_6',
        week: 'Weeks 1–2',
        title: 'WCAG 2.2 Accessibility & Keyboard State Machines',
        skill: 'TypeScript / React',
        effort: '6 hrs',
        completed: true,
        outcome: '95% match for senior product fellowships',
      },
    ],
  },
];

export const MENTOR_PERSONAS = [
  {
    id: 'architect',
    name: 'Dr. Aria Chen (AI Career Architect)',
    specialty: 'Skill Strategy & Portfolio Verification',
    status: 'Online · Low Latency Voice Ready',
  },
  {
    id: 'interviewer',
    name: 'Marcus Sterling (Principal Staff Coach)',
    specialty: 'System Design & Technical Bar Raising',
    status: 'Online · Rubric Mode Active',
  },
  {
    id: 'recruiter',
    name: 'Elena Vance (Executive Talent Strategist)',
    specialty: 'Resume Positioning & Compensation Prep',
    status: 'Online · ATS Calibration Ready',
  },
];

export const INITIAL_MENTOR_CONVERSATIONS = [
  {
    id: 'conv_1',
    personaId: 'architect',
    title: 'Closing the System Design gap before Dec 18',
    updatedAt: 'Today, 2:14 PM',
    messages: [
      {
        id: 'm_1',
        sender: 'user',
        time: '2:12 PM',
        text: 'I want to hit 90%+ readiness for the Meridian Applied AI Fellowship before December 18. What is the highest-leverage work I should do this week?',
      },
      {
        id: 'm_2',
        sender: 'assistant',
        time: '2:12 PM',
        text: 'Based on your verified SkillProof graph, your TypeScript (88) and FastAPI (82) scores already exceed Meridian’s baseline. Your single highest-leverage delta is **System Design & Cloud Observability (currently 64 vs. 85 target)**.\n\n1. Complete the **Deterministic RAG Evaluation Lab** (estimated 10 hrs) to push AI Systems from 76 to 88.\n2. Attach latency percentile benchmarks to your resume Experience section.\n3. Run one 20-minute System Design voice simulation focusing on caching invalidation.',
      },
    ],
  },
  {
    id: 'conv_2',
    personaId: 'recruiter',
    title: 'Quantifying capstone impact for fintech roles',
    updatedAt: 'Yesterday',
    messages: [
      {
        id: 'm_3',
        sender: 'user',
        time: 'Yesterday',
        text: 'How should I frame my university capstone so Northstar Ledger recruiters take it seriously?',
      },
      {
        id: 'm_4',
        sender: 'assistant',
        time: 'Yesterday',
        text: 'Lead with **verification metrics and failure-mode resilience** rather than course names. Emphasize idempotency, p95 query latency, and automated test coverage, and embed your SkillProof cryptographic audit link directly beside the project header.',
      },
    ],
  },
];

export const INTERVIEW_QUESTION_BANK = {
  'Full-Stack AI Engineer': [
    {
      id: 'iq_1',
      type: 'System Design',
      difficulty: 'Senior-Track',
      question:
        'Design an evaluation and observability pipeline for an enterprise RAG assistant handling 5,000 queries/minute. How do you detect retrieval drift without blocking user latency?',
      hint: 'Consider asynchronous shadow evaluation, trace sampling, embedding cosine-distance drift, and deterministic golden-set regression.',
      sampleStrongAnswer:
        'I would decouple online serving from offline evaluation via an asynchronous event stream (Kafka). User responses stream immediately with lightweight guardrails, while 10% sampled traces flow to an evaluation worker computing groundedness, context recall, and p95 latency against a curated golden dataset.',
    },
    {
      id: 'iq_2',
      type: 'Technical',
      difficulty: 'Core',
      question:
        'When building a real-time collaborative React dashboard backed by streaming API updates, how do you prevent render thrashing while keeping numerical telemetry accurate?',
      hint: 'Mention batching state updates, virtualization, requestAnimationFrame throttling, and memoized selectors.',
      sampleStrongAnswer:
        'Buffer incoming WebSocket frames in a mutable ref and flush to React state on a 100–250ms cadence or animation frame. Combine window virtualization for long tables with stable key structures and CSS tabular-nums to eliminate layout shift.',
    },
    {
      id: 'iq_3',
      type: 'Behavioral',
      difficulty: 'Leadership',
      question:
        'Tell me about a time you disagreed with a teammate or stakeholder on a technical architecture decision under a tight deadline. How did you resolve it?',
      hint: 'Use the STAR framework: Situation, Task, Action (objective benchmarks/tradeoffs), Result.',
      sampleStrongAnswer:
        'During our capstone sprint, a teammate proposed a custom NoSQL schema while I advocated for PostgreSQL with pgvector. Instead of debating opinions, I built a 2-hour prototype benchmarking our exact hybrid filter queries, showing 3x simpler joins and lower tail latency, which aligned the team quickly.',
    },
  ],
  'Product & Design Systems Engineer': [
    {
      id: 'iq_4',
      type: 'Technical',
      difficulty: 'Core',
      question:
        'How do you architect an accessible Modal/Dialog primitive in React that handles focus trapping, Escape dismissal, nested portals, and reduced-motion preferences?',
      hint: 'Cover aria-modal, focus restoration on unmount, inert background handling, and Framer Motion MotionConfig.',
      sampleStrongAnswer:
        'Store the previously focused element on open, trap Tab/Shift+Tab inside the portal container, set aria-modal="true" and aria-labelledby, handle Escape via a stack-aware listener for nested dialogs, and respect prefers-reduced-motion via MotionConfig.',
    },
    {
      id: 'iq_5',
      type: 'Behavioral',
      difficulty: 'Collaboration',
      question:
        'Describe how you balance visual polish and strict delivery timelines when partnering with product designers.',
      hint: 'Highlight token systems, progressive enhancement, and clear tradeoff communication.',
      sampleStrongAnswer:
        'By anchoring components to shared design tokens early, 80% of polish is automatic. When timelines compress, I ship accessible core states first and isolate bespoke micro-interactions behind clean motion wrappers.',
    },
  ],
};

export const INDUSTRY_DEMAND_TRENDS = [
  { quarter: 'Q1 25', aiSystems: 68, fullStack: 74, cloudSec: 62, dataEng: 70 },
  { quarter: 'Q2 25', aiSystems: 75, fullStack: 76, cloudSec: 66, dataEng: 73 },
  { quarter: 'Q3 25', aiSystems: 84, fullStack: 79, cloudSec: 71, dataEng: 77 },
  { quarter: 'Q4 25', aiSystems: 91, fullStack: 81, cloudSec: 76, dataEng: 82 },
  { quarter: 'Q1 26', aiSystems: 98, fullStack: 83, cloudSec: 81, dataEng: 85 },
  { quarter: 'Q2 26', aiSystems: 106, fullStack: 85, cloudSec: 86, dataEng: 89 },
];

export const TOP_RISING_SKILLS = [
  { skill: 'AI Eval & Guardrails', growth: 64, avgPremium: '+22%', openings: 14200 },
  { skill: 'TypeScript Full-Stack', growth: 41, avgPremium: '+14%', openings: 28900 },
  { skill: 'OpenTelemetry & Cloud', growth: 38, avgPremium: '+18%', openings: 16400 },
  { skill: 'Vector & Hybrid Search', growth: 52, avgPremium: '+19%', openings: 11800 },
  { skill: 'Design Systems & A11y', growth: 29, avgPremium: '+11%', openings: 9600 },
  { skill: 'Zero-Trust Auth & IAM', growth: 35, avgPremium: '+17%', openings: 12300 },
];

export const UNIVERSITY_DEPARTMENTS = [
  { dept: 'Computer Science', readiness: 82, verifiedRate: 78, placedRate: 86, students: 640 },
  { dept: 'Data Science & AI', readiness: 85, verifiedRate: 84, placedRate: 89, students: 320 },
  { dept: 'Electrical & Comp Eng', readiness: 76, verifiedRate: 71, placedRate: 79, students: 410 },
  { dept: 'Product & HCI', readiness: 79, verifiedRate: 75, placedRate: 82, students: 215 },
  { dept: 'Business Analytics', readiness: 73, verifiedRate: 68, placedRate: 74, students: 390 },
];

export const COMPANY_CANDIDATES = [
  {
    id: 'cand_1',
    name: 'Aarav Mehta',
    university: 'Demo Institute of Technology',
    readiness: 84,
    match: 92,
    topSkills: ['TypeScript', 'FastAPI', 'RAG Eval'],
    status: 'Verified Top 10%',
    gradYear: 2026,
  },
  {
    id: 'cand_2',
    name: 'Lina Lindqvist',
    university: 'Nordic Polytechnic (Demo)',
    readiness: 91,
    match: 95,
    topSkills: ['Distributed Systems', 'Go', 'Kubernetes'],
    status: 'Verified Top 5%',
    gradYear: 2026,
  },
  {
    id: 'cand_3',
    name: 'Devon Brooks',
    university: 'Metro State Engineering (Demo)',
    readiness: 79,
    match: 86,
    topSkills: ['React', 'Design Systems', 'Playwright'],
    status: 'Verified Portfolio',
    gradYear: 2027,
  },
  {
    id: 'cand_4',
    name: 'Priya Nair',
    university: 'Pacific Tech University (Demo)',
    readiness: 88,
    match: 90,
    topSkills: ['PyTorch', 'Vector DB', 'Python'],
    status: 'Verified Top 10%',
    gradYear: 2026,
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif_1',
    category: 'Applications',
    title: 'Shortlisted for Northstar Ledger Interview',
    message: 'Your verified Full-Stack Financial Telemetry application moved to Interviewing.',
    time: '35m ago',
    unread: true,
    link: '/applications',
  },
  {
    id: 'notif_2',
    category: 'AI Insights',
    title: 'New Skill Demand Surge: AI Evaluation Harnesses (+64% YoY)',
    message: 'Your current target role prioritizes RAG verification metrics. View updated demand telemetry.',
    time: '3h ago',
    unread: true,
    link: '/analytics',
  },
  {
    id: 'notif_3',
    category: 'Mentors',
    title: 'Dr. Aria Chen left a new roadmap recommendation',
    message: 'Suggested 10-hour deterministic RAG lab before Dec 18 sprint deadline.',
    time: 'Yesterday',
    unread: false,
    link: '/ai-mentor',
  },
  {
    id: 'notif_4',
    category: 'System',
    title: 'Resume v4.2 cryptographic proof synced',
    message: 'Your ATS score (93/100) and verified skill matrix are up to date.',
    time: '2 days ago',
    unread: false,
    link: '/resume-analyzer',
  },
];

export const PRICING_PLANS = [
  {
    id: 'student_free',
    name: 'Free Student',
    audience: 'Students',
    currencyLabel: 'Rs. ',
    monthlyPrice: 0,
    annualPrice: 0,
    description: 'Essential skill verification and career benchmarking for individual learners.',
    features: [
      'AI Resume Score & 3 monthly audits',
      'Core Skill-Gap Benchmarking',
      'Access to public industry opportunities',
      '15 monthly AI credits included',
    ],
    cta: 'Start Free',
    highlighted: false,
  },
  {
    id: 'student_pro',
    name: 'Student Pro',
    audience: 'Students',
    currencyLabel: 'Rs. ',
    monthlyPrice: 499,
    annualPrice: 415,
    description: 'Advanced AI coaching, voice interview simulations, and priority industry sprints.',
    features: [
      '50 monthly AI Resume & ATS audits',
      'AI Mentor & Voice Assistant (500 msgs/mo)',
      'Full AI Interview Prep + rubric grading',
      'Priority matching for paid industry sprints',
      '150 monthly AI credits included',
    ],
    cta: 'Select Student Pro',
    highlighted: true,
  },
  {
    id: 'company_pro',
    name: 'Company Pro',
    audience: 'Industry Partners',
    currencyLabel: 'Rs. ',
    monthlyPrice: 4999,
    annualPrice: 4165,
    description: 'Source pre-verified student engineers through real-world collaboration sprints.',
    features: [
      'Up to 25 active collaboration sprints',
      'Verified skill-based candidate matching',
      'Application pipeline & shortlisting tools',
      '400 monthly AI credits included',
    ],
    cta: 'Select Company Pro',
    highlighted: false,
  },
  {
    id: 'university_annual',
    name: 'University Institutional',
    audience: 'Institutions',
    currencyLabel: '',
    monthlyPrice: null,
    annualPrice: null,
    customPriceLabel: 'Custom',
    description: 'Annual institutional licensing with isolated cohort analytics and accreditation reporting.',
    features: [
      'Isolated department & cohort telemetry',
      'Skill-gap & placement outcomes dashboard',
      'Authorized industry collaboration oversight',
      'Custom annual contracts & SSO support',
    ],
    cta: 'Contact for Annual License',
    highlighted: false,
  },
];

export const AI_CREDIT_PACKAGES = [
  { id: 'credits_50', name: 'Starter AI Credit Pack', credits: 50, pricePkr: 250, label: 'Rs. 250' },
  { id: 'credits_200', name: 'Builder AI Credit Pack', credits: 200, pricePkr: 850, label: 'Rs. 850' },
  { id: 'credits_500', name: 'Accelerator AI Credit Pack', credits: 500, pricePkr: 1900, label: 'Rs. 1,900' },
];

export const LANDING_FAQS = [
  {
    q: 'How does SkillProof AI verify skills beyond self-reported resumes?',
    a: 'Every verified competency on SkillProof AI is backed by deterministic code audits, architectural rubrics, AI-proctored technical simulations, or completed industry sprint deliverables—giving employers auditable signal instead of keyword stuffing.',
  },
  {
    q: 'Is this platform built only for computer science students?',
    a: 'While engineering, AI, and data disciplines have the deepest automated telemetry today, SkillProof AI supports Product Design, HCI, Data Analytics, and Technical Product Management cohorts with tailored rubrics and industry collaborations.',
  },
  {
    q: 'How do universities use the Institutional Dashboard?',
    a: 'Deans and career centers gain real-time visibility into cohort readiness scores, emerging industry skill gaps across departments, and placement velocity—helping align curriculum updates with live market demand.',
  },
  {
    q: 'What is included in Part 1 vs. Part 2 of the platform?',
    a: 'This Part 1 release showcases the complete frontend product experience with clearly labeled preview data across all dashboards, AI workflows, and role portals. Live authentication, persistence, and inference APIs connect in Part 2.',
  },
];

export const PLACEHOLDER_TESTIMONIALS = [
  {
    id: 'test_1',
    quote:
      '[Placeholder Preview Quote] SkillProof turned my scattered GitHub repositories into a verified engineering profile. Three weeks after closing my system design gap, I matched into a paid AI telemetry sprint.',
    author: 'Representative Student Persona',
    role: 'Final-Year CS Undergraduate · Sample Profile',
  },
  {
    id: 'test_2',
    quote:
      '[Placeholder Preview Quote] Reviewing 400 unverified resumes used to stall our internship hiring. With SkillProof’s verified competency scores and rubric previews, we shortlisted finalists in 48 hours.',
    author: 'Representative Engineering Leader',
    role: 'VP of Engineering · Sample Industry Partner',
  },
  {
    id: 'test_3',
    quote:
      '[Placeholder Preview Quote] The institutional skill-gap heatmap showed us exactly where our graduating cohort trailed industry cloud requirements—allowing us to launch targeted labs mid-semester.',
    author: 'Representative Academic Dean',
    role: 'Career Outcomes Director · Sample University',
  },
];
