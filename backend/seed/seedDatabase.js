import bcrypt from 'bcryptjs';
import { ENV } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { SUBSCRIPTION_PLANS } from '../config/plans.js';
import { UniversityInstitution } from '../models/UniversityInstitution.js';
import { User } from '../models/User.js';
import { Opportunity } from '../models/Opportunity.js';
import { Application } from '../models/Application.js';
import { ResumeAnalysis } from '../models/ResumeAnalysis.js';
import { SkillGapReport } from '../models/SkillGapReport.js';
import { MentorConversation } from '../models/MentorConversation.js';
import { InterviewSession } from '../models/InterviewSession.js';
import { SkillDemandRecord } from '../models/SkillDemandRecord.js';
import { Subscription } from '../models/Subscription.js';

export async function seedDemoData({ quiet = false } = {}) {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    if (!quiet) console.log('Database already contains seeded documents. Skipping duplicate seed.');
    return { skipped: true };
  }

  const demoPasswordHash = await bcrypt.hash('DemoPass#2026', 12);
  const adminPassword = ENV.seedAdminPassword || 'ChangeMeBeforeProd!2026';
  const adminPasswordHash = await bcrypt.hash(adminPassword, 12);

  // 1. Universities (2 distinct institutions for strict isolation)
  const [uniAlpha, uniBeta] = await UniversityInstitution.insertMany([
    {
      name: 'Demo Institute of Technology',
      domain: 'alpha-tech.edu.demo',
      location: 'Karachi / Global',
      licenseStatus: 'active',
      contractTier: 'institutional_enterprise',
      seatLimit: 2500,
      departments: [
        { name: 'Computer Science', readiness: 84, verifiedRate: 79, placedRate: 86, studentsCount: 640 },
        { name: 'Data Science & AI', readiness: 86, verifiedRate: 84, placedRate: 89, studentsCount: 320 },
      ],
    },
    {
      name: 'Pacific Engineering University (Demo)',
      domain: 'pacific-eng.edu.demo',
      location: 'Lahore / Global',
      licenseStatus: 'active',
      contractTier: 'institutional_standard',
      seatLimit: 1200,
      departments: [
        { name: 'Software Engineering', readiness: 77, verifiedRate: 72, placedRate: 79, studentsCount: 410 },
      ],
    },
  ]);

  // 2. Users (Admin, Companies, University Admins, Students)
  const adminUser = await User.create({
    name: 'Sora Takahashi',
    email: ENV.seedAdminEmail,
    passwordHash: adminPasswordHash,
    role: 'admin',
    isEmailVerified: true,
    profile: { title: 'Platform Operations & Trust Lead' },
  });

  const [companyOne, companyTwo] = await User.insertMany([
    {
      name: 'Elena Rostova',
      email: 'company1@meridian.demo',
      passwordHash: demoPasswordHash,
      role: 'company',
      isEmailVerified: true,
      profile: {
        companyName: 'Meridian Systems (Preview)',
        sector: 'Enterprise AI Infrastructure',
        location: 'Remote / Global',
      },
    },
    {
      name: 'Liam Carter',
      email: 'company2@northstar.demo',
      passwordHash: demoPasswordHash,
      role: 'company',
      isEmailVerified: true,
      profile: {
        companyName: 'Northstar Ledger (Preview)',
        sector: 'Fintech Infrastructure',
        location: 'New York / Remote',
      },
    },
  ]);

  await UniversityInstitution.findByIdAndUpdate(uniAlpha._id, {
    authorizedCompanies: [companyOne._id, companyTwo._id],
  });

  const [uniAdminAlpha, uniAdminBeta] = await User.insertMany([
    {
      name: 'Dr. Marcus Vance',
      email: 'uni.alpha@alpha-tech.edu.demo',
      passwordHash: demoPasswordHash,
      role: 'university',
      universityId: uniAlpha._id,
      isEmailVerified: true,
      profile: {
        title: 'Dean of Career Intelligence',
        university: uniAlpha.name,
      },
    },
    {
      name: 'Prof. Nadia Karim',
      email: 'uni.beta@pacific-eng.edu.demo',
      passwordHash: demoPasswordHash,
      role: 'university',
      universityId: uniBeta._id,
      isEmailVerified: true,
      profile: {
        title: 'Director of Placement Analytics',
        university: uniBeta.name,
      },
    },
  ]);

  await UniversityInstitution.findByIdAndUpdate(uniAlpha._id, { adminUserId: uniAdminAlpha._id });
  await UniversityInstitution.findByIdAndUpdate(uniBeta._id, { adminUserId: uniAdminBeta._id });

  const [studentOne, studentTwo, studentThree] = await User.insertMany([
    {
      name: 'Aarav Mehta',
      email: 'student1@alpha-tech.edu.demo',
      passwordHash: demoPasswordHash,
      role: 'student',
      universityId: uniAlpha._id,
      isEmailVerified: true,
      profile: {
        title: 'B.S. Computer Science & AI · Class of 2026',
        university: uniAlpha.name,
        department: 'Computer Science',
        targetRole: 'Full-Stack AI Engineer',
        readinessScore: 84,
        verifiedSkills: [
          { name: 'TypeScript & React', level: 88, target: 90, verified: true, proof: 'Capstone Audit' },
          { name: 'Python & FastAPI', level: 82, target: 85, verified: true, proof: 'API Eval' },
          { name: 'LLM Orchestration & RAG', level: 76, target: 88, verified: true, proof: 'RAG Benchmark' },
          { name: 'System Design & Cloud', level: 64, target: 85, verified: false, proof: 'In Progress' },
        ],
      },
    },
    {
      name: 'Zainab Tariq',
      email: 'student2@alpha-tech.edu.demo',
      passwordHash: demoPasswordHash,
      role: 'student',
      universityId: uniAlpha._id,
      isEmailVerified: true,
      profile: {
        title: 'B.S. Data Science · Class of 2026',
        university: uniAlpha.name,
        department: 'Data Science & AI',
        targetRole: 'Applied ML Systems Engineer',
        readinessScore: 89,
        verifiedSkills: [
          { name: 'Python & FastAPI', level: 91, target: 90, verified: true, proof: 'Model Serving Audit' },
          { name: 'SQL & Data Modeling', level: 86, target: 85, verified: true, proof: 'Schema Lab' },
        ],
      },
    },
    {
      name: 'Devon Brooks',
      email: 'student3@pacific-eng.edu.demo',
      passwordHash: demoPasswordHash,
      role: 'student',
      universityId: uniBeta._id,
      isEmailVerified: true,
      profile: {
        title: 'B.S. Software Engineering · Class of 2027',
        university: uniBeta.name,
        department: 'Software Engineering',
        targetRole: 'Product & Design Systems Engineer',
        readinessScore: 79,
        verifiedSkills: [
          { name: 'TypeScript & React', level: 85, target: 90, verified: true, proof: 'UI Library Audit' },
        ],
      },
    },
  ]);

  // 3. Opportunities (5 records linked to companies)
  const opportunities = await Opportunity.insertMany([
    {
      title: 'Applied AI Evaluation Pipeline Fellowship',
      companyName: 'Meridian Systems (Preview)',
      companyId: companyOne._id,
      companyType: 'Enterprise AI Infrastructure',
      description:
        'Collaborate with Meridian Applied ML engineers to build deterministic RAG evaluation harnesses and latency telemetry dashboards.',
      deliverables: [
        'Automated retrieval regression suite across 4 chunking strategies',
        'React + Recharts trace explorer for latency anomalies',
      ],
      requiredSkills: ['TypeScript & React', 'Python & FastAPI', 'LLM Orchestration & RAG'],
      domain: 'AI Engineering',
      type: 'Industry Sprint',
      location: 'Remote / Hybrid',
      duration: '12 Weeks',
      stipend: 'Rs. 120,000 / mo',
      deadline: 'Dec 18, 2026',
      status: 'open',
      universityId: uniAlpha._id,
    },
    {
      title: 'Full-Stack Financial Telemetry Intern',
      companyName: 'Northstar Ledger (Preview)',
      companyId: companyTwo._id,
      companyType: 'Fintech Infrastructure',
      description:
        'Architect real-time settlement monitoring dashboards and webhook retry inspectors for payment rails.',
      deliverables: ['Sub-second streaming ledger table', 'Idempotent webhook debugger'],
      requiredSkills: ['TypeScript & React', 'SQL & Data Modeling', 'System Design & Cloud'],
      domain: 'Full-Stack',
      type: 'Paid Internship',
      location: 'Remote / New York',
      duration: '10 Weeks',
      stipend: 'Rs. 145,000 / mo',
      deadline: 'Dec 22, 2026',
      status: 'open',
    },
    {
      title: 'Cloud Observability & CI/CD Capstone Partner',
      companyName: 'Meridian Systems (Preview)',
      companyId: companyOne._id,
      companyType: 'Enterprise AI Infrastructure',
      description:
        'Instrument OpenTelemetry trace propagation and automated canary rollback triggers across containerized microservices.',
      deliverables: ['Prometheus canary rollback rules', 'Reliability SLA dashboard'],
      requiredSkills: ['System Design & Cloud', 'CI/CD & Observability', 'Python & FastAPI'],
      domain: 'Cloud & DevOps',
      type: 'Capstone Project',
      location: 'Remote (Global)',
      duration: '8 Weeks',
      stipend: 'Rs. 90,000 Grant',
      deadline: 'Jan 05, 2027',
      status: 'open',
    },
    {
      title: 'Enterprise Design Systems & Accessibility Resident',
      companyName: 'Northstar Ledger (Preview)',
      companyId: companyTwo._id,
      companyType: 'Fintech Infrastructure',
      description:
        'Audit and expand an enterprise React design system with WCAG 2.2 AA compliance and keyboard navigation telemetry.',
      deliverables: ['12 accessible data primitives', 'Visual regression CI suite'],
      requiredSkills: ['TypeScript & React', 'CI/CD & Observability'],
      domain: 'Product Engineering',
      type: 'Co-Op Fellowship',
      location: 'Remote',
      duration: '16 Weeks',
      stipend: 'Rs. 110,000 / mo',
      deadline: 'Jan 12, 2027',
      status: 'open',
    },
    {
      title: 'Vector Search Relevance Benchmark Sprint',
      companyName: 'Meridian Systems (Preview)',
      companyId: companyOne._id,
      companyType: 'Enterprise AI Infrastructure',
      description:
        'Benchmark hybrid BM25 + dense vector retrieval pipelines on multi-domain technical corpora.',
      deliverables: ['Reproducible precision/recall benchmark report'],
      requiredSkills: ['Python & FastAPI', 'LLM Orchestration & RAG', 'SQL & Data Modeling'],
      domain: 'Data & ML',
      type: 'Research Collaboration',
      location: 'Remote',
      duration: '10 Weeks',
      stipend: 'Rs. 105,000 / mo',
      deadline: 'Jan 20, 2027',
      status: 'open',
    },
  ]);

  // 4. Applications (4 records linking Students -> Opportunities -> Companies -> Universities)
  await Application.insertMany([
    {
      studentId: studentOne._id,
      studentName: studentOne.name,
      email: studentOne.email,
      opportunityId: opportunities[0]._id,
      companyId: companyOne._id,
      universityId: uniAlpha._id,
      resumeLink: 'https://skillproof.example/resumes/aarav-v4.pdf',
      coverNote: 'Attaching verified TypeScript & RAG pipeline benchmarks.',
      matchScore: 92,
      status: 'Interviewing',
      nextStep: 'Technical Architecture Walkthrough',
    },
    {
      studentId: studentOne._id,
      studentName: studentOne.name,
      email: studentOne.email,
      opportunityId: opportunities[1]._id,
      companyId: companyTwo._id,
      universityId: uniAlpha._id,
      resumeLink: 'https://skillproof.example/resumes/aarav-v4.pdf',
      coverNote: 'Strong SQL & React telemetry background.',
      matchScore: 89,
      status: 'Under Review',
      nextStep: 'Hiring manager rubric check',
    },
    {
      studentId: studentTwo._id,
      studentName: studentTwo.name,
      email: studentTwo.email,
      opportunityId: opportunities[4]._id,
      companyId: companyOne._id,
      universityId: uniAlpha._id,
      resumeLink: 'https://skillproof.example/resumes/zainab-ml.pdf',
      coverNote: 'Published hybrid search benchmark on academic corpus.',
      matchScore: 94,
      status: 'Offer',
      nextStep: 'Sprint onboarding packet issued',
    },
    {
      studentId: studentThree._id,
      studentName: studentThree.name,
      email: studentThree.email,
      opportunityId: opportunities[3]._id,
      companyId: companyTwo._id,
      universityId: uniBeta._id,
      resumeLink: 'https://skillproof.example/resumes/devon-ui.pdf',
      coverNote: 'Accessible component library maintainer.',
      matchScore: 86,
      status: 'Submitted',
      nextStep: 'Initial portfolio review',
    },
  ]);

  // 5. Supporting AI Feature Records
  await ResumeAnalysis.insertMany([
    {
      userId: studentOne._id,
      fileName: 'Aarav_Mehta_AI_Engineer_2026.pdf',
      targetRole: 'Full-Stack AI Engineer',
      overallScore: 87,
      atsCompatibility: 93,
      impactScore: 82,
      skillDensity: 89,
      clarityScore: 85,
      percentile: 'Seeded Demo Benchmark · Top 11%',
      extractedSkills: [
        { name: 'TypeScript', category: 'Language', confidence: 98, verified: true },
        { name: 'React', category: 'Frontend', confidence: 96, verified: true },
        { name: 'Python / FastAPI', category: 'Backend', confidence: 94, verified: true },
      ],
      recommendations: [
        {
          id: 'rec_seed_1',
          severity: 'high',
          section: 'Experience',
          issue: 'Quantify p95 latency reduction on Redis caching layer.',
          original: 'Built a caching layer in Python and Redis.',
          improved: 'Architected Redis write-through caching cutting p95 latency by 64%.',
          impactGain: '+4 pts',
        },
      ],
      aiMode: 'demo_fallback',
    },
  ]);

  await SkillGapReport.create({
    userId: studentOne._id,
    targetRole: 'Full-Stack AI Engineer',
    readinessScore: 84,
    salaryBand: '$142k – $185k / Competitive Local',
    demandGrowth: '+38% YoY',
    skillsComparison: [
      { skill: 'TypeScript & React', current: 88, required: 85, delta: 3 },
      { skill: 'Python & FastAPI', current: 82, required: 85, delta: -3 },
      { skill: 'LLM Orchestration & RAG', current: 76, required: 90, delta: -14 },
      { skill: 'System Design & Cloud', current: 64, required: 85, delta: -21 },
    ],
    roadmap: [
      {
        id: 'rm_seed_1',
        week: 'Weeks 1–2',
        title: 'Distributed Rate Limiter & Queue Architecture',
        skill: 'System Design & Cloud',
        effort: '8 hrs',
        completed: true,
        outcome: 'Verified blueprint + load-test report',
      },
      {
        id: 'rm_seed_2',
        week: 'Weeks 3–4',
        title: 'Deterministic RAG Evaluation Lab',
        skill: 'LLM Orchestration & RAG',
        effort: '10 hrs',
        completed: false,
        outcome: 'Raises readiness from 84% to 90%',
      },
    ],
    aiMode: 'demo_fallback',
  });

  await MentorConversation.create({
    userId: studentOne._id,
    personaId: 'architect',
    title: 'Closing System Design gap before sprint deadline',
    messages: [
      {
        sender: 'user',
        text: 'What is the highest-leverage skill I should verify this week?',
        aiMode: 'user_input',
      },
      {
        sender: 'assistant',
        text: 'Prioritize System Design & Cloud Observability (currently 64 vs. 85 target) via the Distributed Rate Limiter architectural proof.',
        aiMode: 'demo_fallback',
      },
    ],
  });

  await InterviewSession.create({
    userId: studentOne._id,
    targetRole: 'Full-Stack AI Engineer',
    interviewType: 'System Design',
    averageScore: 84,
    status: 'completed',
    entries: [
      {
        question: 'Design an asynchronous RAG evaluation pipeline for 5,000 RPM.',
        questionType: 'System Design',
        difficulty: 'Senior-Track',
        answer: 'Stream user responses immediately while sampling 10% of traces to an offline Kafka evaluation worker.',
        overallScore: 84,
        rubric: [
          { metric: 'Technical Depth', score: 86 },
          { metric: 'Architecture Clarity', score: 83 },
        ],
        strengths: 'Decouples online latency from offline drift checks.',
        improvement: 'Specify dead-letter queue retry policies.',
        sampleStrongAnswer: 'Pair async trace sampling with golden-set regression alerts.',
        aiMode: 'demo_fallback',
      },
    ],
  });

  // 6. Industry Skill Demand Records (explicitly marked seeded_demo)
  await SkillDemandRecord.insertMany([
    { skill: 'AI Eval & Guardrails', category: 'aiSystems', region: 'North America', sector: 'AI Infrastructure', quarter: 'Q1 26', demandIndex: 98, yoyGrowth: 64, openingsCount: 14200, avgPremium: '+22%', dataSource: 'seeded_demo', isSeededDemo: true },
    { skill: 'Vector & Hybrid Search', category: 'aiSystems', region: 'Global Remote', sector: 'AI Infrastructure', quarter: 'Q2 26', demandIndex: 106, yoyGrowth: 52, openingsCount: 11800, avgPremium: '+19%', dataSource: 'seeded_demo', isSeededDemo: true },
    { skill: 'TypeScript Full-Stack', category: 'fullStack', region: 'North America', sector: 'All Tech', quarter: 'Q1 26', demandIndex: 83, yoyGrowth: 41, openingsCount: 28900, avgPremium: '+14%', dataSource: 'seeded_demo', isSeededDemo: true },
    { skill: 'Design Systems & A11y', category: 'fullStack', region: 'Europe & UK', sector: 'All Tech', quarter: 'Q2 26', demandIndex: 85, yoyGrowth: 29, openingsCount: 9600, avgPremium: '+11%', dataSource: 'seeded_demo', isSeededDemo: true },
    { skill: 'OpenTelemetry & Cloud', category: 'cloudSec', region: 'North America', sector: 'Fintech & Cloud', quarter: 'Q1 26', demandIndex: 81, yoyGrowth: 38, openingsCount: 16400, avgPremium: '+18%', dataSource: 'seeded_demo', isSeededDemo: true },
    { skill: 'Zero-Trust Auth & IAM', category: 'cloudSec', region: 'Europe & UK', sector: 'Fintech & Cloud', quarter: 'Q2 26', demandIndex: 86, yoyGrowth: 35, openingsCount: 12300, avgPremium: '+17%', dataSource: 'seeded_demo', isSeededDemo: true },
    { skill: 'Streaming Data Pipelines', category: 'dataEng', region: 'Global Remote', sector: 'All Tech', quarter: 'Q1 26', demandIndex: 85, yoyGrowth: 33, openingsCount: 15100, avgPremium: '+16%', dataSource: 'seeded_demo', isSeededDemo: true },
    { skill: 'PostgreSQL & pgvector', category: 'dataEng', region: 'North America', sector: 'AI Infrastructure', quarter: 'Q2 26', demandIndex: 89, yoyGrowth: 37, openingsCount: 17500, avgPremium: '+15%', dataSource: 'seeded_demo', isSeededDemo: true },
  ]);

  // 7. Subscriptions
  await Subscription.insertMany([
    {
      userId: studentOne._id,
      universityId: uniAlpha._id,
      planId: 'student_pro',
      billingCycle: 'monthly',
      pricePkr: SUBSCRIPTION_PLANS.student_pro.priceMonthlyPkr,
      status: 'active',
      aiCreditsBalance: 150,
      paymentGatewayConfigured: false,
      paymentProvider: 'none',
    },
    {
      userId: studentTwo._id,
      universityId: uniAlpha._id,
      planId: 'student_free',
      billingCycle: 'monthly',
      pricePkr: 0,
      status: 'active',
      aiCreditsBalance: 15,
      paymentGatewayConfigured: false,
      paymentProvider: 'none',
    },
    {
      userId: companyOne._id,
      planId: 'company_pro',
      billingCycle: 'monthly',
      pricePkr: SUBSCRIPTION_PLANS.company_pro.priceMonthlyPkr,
      status: 'active',
      aiCreditsBalance: 400,
      paymentGatewayConfigured: false,
      paymentProvider: 'none',
    },
    {
      userId: uniAdminAlpha._id,
      universityId: uniAlpha._id,
      planId: 'university_annual',
      billingCycle: 'custom_annual_contract',
      pricePkr: 0,
      status: 'active',
      aiCreditsBalance: 2500,
      paymentGatewayConfigured: false,
      paymentProvider: 'none',
    },
  ]);

  if (!quiet) {
    console.log('Seeded SkillProof AI MongoDB database successfully (30+ related documents).');
  }
  return { skipped: false, adminEmail: adminUser.email };
}

const isDirectSeed =
  process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('seedDatabase.js');

if (isDirectSeed) {
  connectDB()
    .then(() => seedDemoData())
    .then(() => disconnectDB())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
