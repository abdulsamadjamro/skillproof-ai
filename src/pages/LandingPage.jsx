import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Briefcase,
  FileSearch,
  Target,
  Bot,
  Mic,
  BarChart3,
  CheckCircle2,
  Building2,
  GraduationCap,
  ChevronDown,
  Lock,
  MessageCircle,
  Mail,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { PublicFooter } from '../components/layout/PublicFooter';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Counter } from '../components/ui/Counter';
import { ChartTooltip } from '../components/charts/ChartTooltip';
import {
  BRAND,
  INDUSTRY_DEMAND_TRENDS,
  PRICING_PLANS,
  LANDING_FAQS,
  PLACEHOLDER_TESTIMONIALS,
} from '../data/mockData';

const CORE_SIX_FEATURES = [
  {
    id: 'collab',
    num: '01',
    title: 'Student–Company Collaboration',
    summary:
      'Match verified student builders directly with scoped engineering sprints, paid internships, and deliverable-backed fellowships.',
    bullets: ['Verified skill matching', 'Scoped sprint deliverables', 'Direct company pipeline'],
    icon: Briefcase,
    route: '/opportunities',
    metric: '92% signal precision',
  },
  {
    id: 'resume',
    num: '02',
    title: 'AI Resume Analyzer',
    summary:
      'Parse PDF and DOCX resumes safely to audit ATS structure, extract technical entities, and generate quantitative impact rewrites.',
    bullets: ['PDF & DOCX text extraction', '4-axis ATS & impact scoring', 'Before/after rewrite diffs'],
    icon: FileSearch,
    route: '/resume-analyzer',
    metric: '4-axis audit engine',
  },
  {
    id: 'skill-gap',
    num: '03',
    title: 'AI Career & Skill Gap Analyzer',
    summary:
      'Benchmark verified student competencies against live target role matrices and generate prioritized verification roadmaps.',
    bullets: ['Role benchmark radar', 'Competency delta table', 'Milestone proof tracker'],
    icon: Target,
    route: '/skill-gap',
    metric: 'Role-calibrated deltas',
  },
  {
    id: 'mentor',
    num: '04',
    title: 'AI Mentors & Voice Assistant',
    summary:
      'Persistent AI career architects supporting both structured text guidance and browser Web Speech API voice interaction.',
    bullets: ['3 specialized mentor personas', 'Web Speech voice input/output', 'Conversation history'],
    icon: Bot,
    route: '/ai-mentor',
    metric: 'Text & Web Speech',
  },
  {
    id: 'interview',
    num: '05',
    title: 'AI Interview Preparation',
    summary:
      'Role-calibrated technical, system design, and behavioral interview simulations with structured rubric grading.',
    bullets: ['Timed interview studio', 'Rubric-graded feedback', 'Reference strong answers'],
    icon: Mic,
    route: '/interview-prep',
    metric: 'Rubric-graded prep',
  },
  {
    id: 'analytics',
    num: '06',
    title: 'Industry Skill Demand Analytics',
    summary:
      'Track rising technical competencies, regional demand trajectories, and compensation premiums from stored telemetry.',
    bullets: ['Region & sector filters', 'Demand trajectory charts', 'Transparent source labels'],
    icon: BarChart3,
    route: '/analytics',
    metric: 'Market telemetry',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Audit & Baseline',
    description:
      'Upload resumes and academic artifacts to establish an objective competency baseline across core engineering domains.',
  },
  {
    step: '02',
    title: 'Verify & Close Gaps',
    description:
      'Follow prioritized skill-gap roadmaps, AI mentor coaching, and rubric-graded interview labs to convert claims into proof.',
  },
  {
    step: '03',
    title: 'Match with Industry',
    description:
      'Partner companies filter talent by verified readiness scores rather than keyword-stuffed resumes—inviting top candidates into sprints.',
  },
  {
    step: '04',
    title: 'Institutional Telemetry',
    description:
      'Universities monitor isolated cohort readiness and market demand shifts to keep academic programs aligned with industry.',
  },
];

export function LandingPage() {
  const [heroTab, setHeroTab] = useState('readiness');
  const [benefitTab, setBenefitTab] = useState('students');
  const [analyticsSeries, setAnalyticsSeries] = useState('aiSystems');
  const [annualBilling, setAnnualBilling] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-h-screen bg-[#080B14] text-[#F8FAFC] flex flex-col">
      <PublicNavbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden border-b border-slate-800/80 bg-grid-architectural">
          <div className="absolute inset-0 hero-highlight-glow pointer-events-none" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20 lg:pt-20 lg:pb-24 relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-6 space-y-6"
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#111827] border border-slate-800 text-xs text-[#94A3B8]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#38BDF8]" />
                  <span>AI Career Intelligence & Student–Industry Platform</span>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F8FAFC] leading-[1.1]">
                  Your Skills.{' '}
                  <span className="bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8] bg-clip-text text-transparent">
                    Your Proof.
                  </span>{' '}
                  Your Future.
                </h1>

                <p className="text-sm sm:text-base text-[#94A3B8] max-w-xl leading-relaxed">
                  {BRAND.description} Replace unverified resume claims with structured competency audits, targeted skill-gap roadmaps, and proof-first industry collaboration.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link to="/dashboard">
                    <Button variant="primary" size="lg" iconRight={ArrowRight}>
                      Launch Workspace
                    </Button>
                  </Link>
                  <Link to="/signup">
                    <Button variant="secondary" size="lg">
                      Create Free Account
                    </Button>
                  </Link>
                  <a href="#features">
                    <Button variant="ghost" size="lg">
                      Explore 6 Modules
                    </Button>
                  </a>
                </div>

                <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-800/80 max-w-lg">
                  <div>
                    <p className="font-mono-num text-xl font-semibold text-[#F8FAFC]">
                      <Counter value={6} />
                    </p>
                    <p className="text-xs text-[#94A3B8] mt-0.5">Core AI Modules</p>
                  </div>
                  <div>
                    <p className="font-mono-num text-xl font-semibold text-[#F8FAFC]">
                      <Counter value={4} />
                    </p>
                    <p className="text-xs text-[#94A3B8] mt-0.5">Role Portals</p>
                  </div>
                  <div>
                    <p className="font-mono-num text-xl font-semibold text-[#38BDF8]">
                      Rs. 0
                    </p>
                    <p className="text-xs text-[#94A3B8] mt-0.5">Student Core Tier</p>
                  </div>
                </div>
              </motion.div>

              {/* HERO INTERACTIVE PRODUCT WORKSPACE PREVIEW */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-6"
              >
                <div className="rounded-xl border border-slate-800 bg-[#0D1220] shadow-2xl overflow-hidden">
                  {/* Window Top Bar */}
                  <div className="px-4 py-3 border-b border-slate-800 bg-[#111827] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                      <span className="ml-2 font-mono-num text-[11px] text-[#94A3B8]">
                        skillproof.app/workspace
                      </span>
                    </div>
                    <Badge tone="blue" dot>Interactive Preview</Badge>
                  </div>

                  {/* Preview Switcher Tabs */}
                  <div className="px-4 pt-3 border-b border-slate-800/80 flex items-center gap-1 bg-[#0D1220]">
                    {[
                      { id: 'readiness', label: '01 Readiness' },
                      { id: 'resume', label: '02 Resume Audit' },
                      { id: 'sprints', label: '03 Industry Sprints' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setHeroTab(t.id)}
                        className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
                          heroTab === t.id
                            ? 'border-[#8B5CF6] text-[#F8FAFC]'
                            : 'border-transparent text-[#94A3B8] hover:text-[#F8FAFC]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {/* Preview Body */}
                  <div className="p-5 space-y-4 min-h-[290px]">
                    {heroTab === 'readiness' && (
                      <>
                        <div className="flex items-center justify-between rounded-lg bg-[#111827] border border-slate-800 p-4">
                          <div>
                            <p className="text-[11px] uppercase tracking-wider text-[#94A3B8]">
                              Target Track · Full-Stack AI Engineer
                            </p>
                            <p className="font-mono-num text-3xl font-bold text-[#F8FAFC] mt-1">
                              84<span className="text-sm text-[#94A3B8] font-normal"> / 100</span>
                            </p>
                          </div>
                          <div className="text-right">
                            <Badge tone="emerald">+14 pts / 90d</Badge>
                            <p className="text-[11px] text-[#94A3B8] mt-1.5">Demo Telemetry</p>
                          </div>
                        </div>

                        <div className="space-y-2.5">
                          {[
                            { name: 'TypeScript & React', val: 88, target: 90, state: 'Verified' },
                            { name: 'Python & FastAPI', val: 82, target: 85, state: 'Verified' },
                            { name: 'System Design & Cloud', val: 64, target: 85, state: 'Gap Target' },
                          ].map((row) => (
                            <div
                              key={row.name}
                              className="rounded-lg bg-[#111827] border border-slate-800/90 px-3.5 py-2.5 flex items-center justify-between gap-4"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between text-xs mb-1.5">
                                  <span className="text-[#F8FAFC] font-medium">{row.name}</span>
                                  <span className="font-mono-num text-[#94A3B8]">
                                    {row.val}% / {row.target}%
                                  </span>
                                </div>
                                <div className="w-full h-1.5 rounded-full bg-[#182235] overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-[#8B5CF6]"
                                    style={{ width: `${row.val}%` }}
                                  />
                                </div>
                              </div>
                              <Badge tone={row.state === 'Verified' ? 'emerald' : 'amber'}>
                                {row.state}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {heroTab === 'resume' && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-3 gap-3">
                          {[
                            { label: 'Overall Score', val: '87/100' },
                            { label: 'ATS Parsing', val: '93%' },
                            { label: 'Impact Signal', val: '82%' },
                          ].map((m) => (
                            <div
                              key={m.label}
                              className="rounded-lg bg-[#111827] border border-slate-800 p-3"
                            >
                              <p className="text-[11px] text-[#94A3B8]">{m.label}</p>
                              <p className="font-mono-num text-lg font-semibold text-[#F8FAFC] mt-0.5">
                                {m.val}
                              </p>
                            </div>
                          ))}
                        </div>
                        <div className="rounded-lg bg-[#111827] border border-slate-800 p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-[#F8FAFC]">
                              AI Rewrite Diff · Distributed Systems Lab
                            </span>
                            <Badge tone="violet">+4 pts lift</Badge>
                          </div>
                          <p className="text-xs text-[#94A3B8] line-through">
                            Built a caching layer in Python and Redis for analytics API.
                          </p>
                          <p className="text-xs text-[#38BDF8]">
                            Architected Redis write-through caching for FastAPI endpoints, cutting p95 latency by 64% (410ms → 148ms).
                          </p>
                        </div>
                      </div>
                    )}

                    {heroTab === 'sprints' && (
                      <div className="space-y-2.5">
                        {[
                          {
                            title: 'Applied AI Evaluation Pipeline Fellowship',
                            company: 'Meridian Systems (Demo)',
                            stipend: 'Rs. 120,000 / mo',
                            match: '92% Match',
                          },
                          {
                            title: 'Full-Stack Financial Telemetry Intern',
                            company: 'Northstar Ledger (Demo)',
                            stipend: 'Rs. 145,000 / mo',
                            match: '89% Match',
                          },
                        ].map((opp) => (
                          <div
                            key={opp.title}
                            className="rounded-lg bg-[#111827] border border-slate-800 p-3.5 flex items-center justify-between gap-3"
                          >
                            <div>
                              <p className="text-xs font-semibold text-[#F8FAFC]">{opp.title}</p>
                              <p className="text-[11px] text-[#94A3B8] mt-0.5">
                                {opp.company} · <span className="text-emerald-400 font-mono-num">{opp.stipend}</span>
                              </p>
                            </div>
                            <Badge tone="emerald">{opp.match}</Badge>
                          </div>
                        ))}
                        <div className="pt-1 flex justify-end">
                          <Link
                            to="/opportunities"
                            className="text-xs text-[#38BDF8] hover:underline inline-flex items-center gap-1"
                          >
                            Browse all opportunities <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ECOSYSTEM OVERVIEW */}
        <section id="overview" className="py-20 border-b border-slate-800/80 bg-[#0D1220]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <span className="text-xs font-mono-num uppercase tracking-wider text-[#8B5CF6]">
                  Platform Architecture
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC] mt-2">
                  One verification infrastructure across three career stakeholders.
                </h2>
              </div>
              <p className="text-sm text-[#94A3B8] max-w-md">
                Connecting emerging technical talent, engineering hiring teams, and university career outcomes in one auditable system.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 border border-slate-800/90 rounded-xl overflow-hidden divide-y md:divide-y-0 md:divide-x divide-slate-800/90 bg-[#111827]">
              {[
                {
                  icon: Target,
                  title: 'Students & Builders',
                  desc: 'Audit resumes, benchmark real skill gaps, practice with voice AI coaches, and apply to verified sprints.',
                  link: '/dashboard',
                  cta: 'Student Workspace',
                },
                {
                  icon: Building2,
                  title: 'Engineering Companies',
                  desc: 'Publish scoped collaboration sprints and shortlist candidates by verified competency rather than resume noise.',
                  link: '/company',
                  cta: 'Company Portal',
                },
                {
                  icon: GraduationCap,
                  title: 'Universities & Deans',
                  desc: 'Monitor isolated cohort readiness scores, curriculum skill gaps, and graduate placement velocity.',
                  link: '/university',
                  cta: 'University Portal',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="p-7 flex flex-col justify-between hover:bg-[#141C2E] transition-colors">
                    <div>
                      <Icon className="w-5 h-5 text-[#38BDF8] mb-4" />
                      <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">{item.title}</h3>
                      <p className="text-sm text-[#94A3B8] mt-2 leading-relaxed">{item.desc}</p>
                    </div>
                    <Link
                      to={item.link}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B5CF6] hover:text-[#A78BFA] mt-6"
                    >
                      {item.cta} <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SIX CORE FEATURES */}
        <section id="features" className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <span className="text-xs font-mono-num uppercase tracking-wider text-[#38BDF8]">
                Six Core Intelligence Modules
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC] mt-2">
                Purpose-built workflows, not generic dashboards.
              </h2>
            </div>
            <Link to="/dashboard">
              <Button variant="outline" size="sm" iconRight={ArrowRight}>
                Open Full Workspace
              </Button>
            </Link>
          </div>

          <div className="space-y-4">
            {CORE_SIX_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <Link
                  key={feat.id}
                  to={feat.route}
                  className="group block rounded-xl border border-slate-800/90 bg-[#111827] hover:bg-[#131C2E] hover:border-slate-700 transition-all p-6"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    <div className="lg:col-span-5 flex items-start gap-4">
                      <div className="w-10 h-10 rounded-lg bg-[#182235] border border-slate-700/70 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5 text-[#8B5CF6]" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-num text-xs text-[#64748B]">{feat.num}</span>
                          <h3 className="font-display text-base sm:text-lg font-semibold text-[#F8FAFC] group-hover:text-[#38BDF8] transition-colors">
                            {feat.title}
                          </h3>
                        </div>
                        <p className="text-xs sm:text-sm text-[#94A3B8] mt-1.5 leading-relaxed">
                          {feat.summary}
                        </p>
                      </div>
                    </div>

                    <div className="lg:col-span-5 flex flex-wrap gap-2">
                      {feat.bullets.map((b) => (
                        <span
                          key={b}
                          className="px-2.5 py-1 rounded-md bg-[#0D1220] border border-slate-800 text-xs text-[#94A3B8]"
                        >
                          {b}
                        </span>
                      ))}
                    </div>

                    <div className="lg:col-span-2 flex items-center justify-between lg:justify-end gap-3">
                      <span className="font-mono-num text-xs text-[#38BDF8]">{feat.metric}</span>
                      <ArrowRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#F8FAFC] group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="py-20 border-y border-slate-800/80 bg-[#0D1220]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <span className="text-xs font-mono-num uppercase tracking-wider text-[#8B5CF6]">
                Methodology
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC] mt-2">
                From raw potential to verifiable industry signal.
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {HOW_IT_WORKS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-slate-800 bg-[#111827] p-6"
                >
                  <span className="font-mono-num text-lg font-semibold text-[#38BDF8]">
                    {item.step}
                  </span>
                  <h3 className="font-display text-base font-semibold text-[#F8FAFC] mt-3">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#94A3B8] mt-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* STUDENT & COMPANY BENEFITS */}
        <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-mono-num uppercase tracking-wider text-[#38BDF8]">
                Dual-Sided Value
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC] mt-1">
                Built for both emerging talent and technical hiring teams.
              </h2>
            </div>

            <div className="inline-flex p-1 rounded-lg bg-[#0D1220] border border-slate-800 self-start">
              <button
                type="button"
                onClick={() => setBenefitTab('students')}
                className={`px-4 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  benefitTab === 'students'
                    ? 'bg-[#182235] text-[#F8FAFC]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                Student Benefits
              </button>
              <button
                type="button"
                onClick={() => setBenefitTab('companies')}
                className={`px-4 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  benefitTab === 'companies'
                    ? 'bg-[#182235] text-[#F8FAFC]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                Company Benefits
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {(benefitTab === 'students'
              ? [
                  {
                    title: 'Objective Market Calibration',
                    desc: 'See exact readiness percentages against live role benchmarks instead of guessing from vague job postings.',
                  },
                  {
                    title: 'AI Coaching & Voice Prep',
                    desc: 'Practice technical and behavioral interviews anytime with structured rubric feedback and rewrite diffs.',
                  },
                  {
                    title: 'Proof-First Applications',
                    desc: 'Stand out to hiring managers with verified skill matrices and project deliverables.',
                  },
                ]
              : [
                  {
                    title: 'Pre-Verified Technical Signal',
                    desc: 'Evaluate candidates backed by audited competencies, interview rubrics, and real deliverables.',
                  },
                  {
                    title: 'Scoped Collaboration Sprints',
                    desc: 'Work with student engineers on real 8–12 week engineering challenges before full-time hiring.',
                  },
                  {
                    title: 'Zero Resume Noise',
                    desc: 'Filter student pipelines by verified skill thresholds and institutional cohorts.',
                  },
                ]
            ).map((b) => (
              <div
                key={b.title}
                className="rounded-xl border border-slate-800 bg-[#111827] p-6"
              >
                <CheckCircle2 className="w-5 h-5 text-[#8B5CF6] mb-3" />
                <h3 className="font-display text-base font-semibold text-[#F8FAFC]">{b.title}</h3>
                <p className="text-sm text-[#94A3B8] mt-2 leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* INDUSTRY ANALYTICS PREVIEW */}
        <section id="analytics-preview" className="py-20 border-y border-slate-800/80 bg-[#0D1220]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <span className="text-xs font-mono-num uppercase tracking-wider text-[#38BDF8]">
                Market Telemetry
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
                Track rising technical demand before hiring cycles peak.
              </h2>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                Explore seeded demonstration demand trajectories across AI systems, full-stack TypeScript, cloud security, and data engineering.
              </p>

              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'aiSystems', label: 'AI & RAG Systems' },
                  { id: 'fullStack', label: 'Full-Stack TS' },
                  { id: 'cloudSec', label: 'Cloud & Security' },
                  { id: 'dataEng', label: 'Data Engineering' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAnalyticsSeries(opt.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      analyticsSeries === opt.id
                        ? 'bg-[#182235] border-[#8B5CF6]/60 text-[#F8FAFC]'
                        : 'bg-[#111827] border-slate-800 text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <Link to="/analytics" className="inline-block pt-1">
                <Button variant="outline" size="sm" iconRight={ArrowUpRight}>
                  Open Industry Analytics
                </Button>
              </Link>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-xl border border-slate-800 bg-[#111827] p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm font-semibold text-[#F8FAFC]">
                      Skill Demand Velocity Index
                    </p>
                    <p className="text-xs text-[#94A3B8]">Seeded demonstration telemetry</p>
                  </div>
                  <Badge tone="blue">2025–2026</Badge>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={INDUSTRY_DEMAND_TRENDS}>
                      <defs>
                        <linearGradient id="enterpriseGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
                      <XAxis dataKey="quarter" stroke="#64748B" fontSize={12} tickLine={false} />
                      <YAxis stroke="#64748B" fontSize={12} tickLine={false} />
                      <Tooltip content={<ChartTooltip unit=" idx" />} />
                      <Area
                        type="monotone"
                        dataKey={analyticsSeries}
                        name="Demand Index"
                        stroke="#8B5CF6"
                        strokeWidth={2}
                        fill="url(#enterpriseGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PRICING COMPARISON */}
        <section id="pricing" className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="text-xs font-mono-num uppercase tracking-wider text-[#8B5CF6]">
                Plans & Licensing
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC] mt-2">
                Transparent PKR pricing for students, teams, and institutions.
              </h2>
            </div>

            <div className="inline-flex items-center p-1 rounded-lg bg-[#0D1220] border border-slate-800 self-start">
              <button
                type="button"
                onClick={() => setAnnualBilling(false)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                  !annualBilling ? 'bg-[#182235] text-[#F8FAFC]' : 'text-[#94A3B8]'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setAnnualBilling(true)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                  annualBilling ? 'bg-[#182235] text-[#F8FAFC]' : 'text-[#94A3B8]'
                }`}
              >
                Annual
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {PRICING_PLANS.map((plan) => {
              const price = annualBilling ? plan.annualPrice : plan.monthlyPrice;
              return (
                <div
                  key={plan.id}
                  className={`rounded-xl border p-6 flex flex-col justify-between bg-[#111827] ${
                    plan.highlighted ? 'border-[#8B5CF6]/60' : 'border-slate-800'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#94A3B8]">{plan.audience}</span>
                      {plan.highlighted && <Badge tone="violet">Recommended</Badge>}
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#F8FAFC] mt-2">
                      {plan.name}
                    </h3>
                    <div className="mt-4 flex items-baseline gap-1">
                      <span className="font-mono-num text-2xl font-bold text-[#F8FAFC]">
                        {price === null ? plan.customPriceLabel : `Rs. ${price.toLocaleString()}`}
                      </span>
                      {price !== null && <span className="text-xs text-[#94A3B8]">/ mo</span>}
                    </div>
                    <p className="text-xs text-[#94A3B8] mt-3 leading-relaxed">{plan.description}</p>
                    <ul className="mt-5 space-y-2 text-xs text-[#CBD5E1]">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#38BDF8] shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link to="/pricing" className="mt-6 block">
                    <Button
                      variant={plan.highlighted ? 'primary' : 'secondary'}
                      className="w-full"
                    >
                      {plan.cta}
                    </Button>
                  </Link>
                </div>
              );
            })}
          </div>
        </section>

        {/* DEMO TESTIMONIALS (CLEARLY LABELED) */}
        <section className="py-16 border-y border-slate-800/80 bg-[#0D1220]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <Badge tone="amber">Demo Persona Content</Badge>
                <h2 className="font-display text-2xl font-bold text-[#F8FAFC] mt-2">
                  Representative Ecosystem Perspectives
                </h2>
              </div>
              <p className="text-xs text-[#64748B]">
                Labeled demo quotes for platform preview purposes.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {PLACEHOLDER_TESTIMONIALS.map((t) => (
                <div key={t.id} className="rounded-xl border border-slate-800 bg-[#111827] p-6 flex flex-col justify-between">
                  <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">“{t.quote}”</p>
                  <div className="mt-5 pt-4 border-t border-slate-800">
                    <p className="text-xs font-semibold text-[#F8FAFC]">{t.author}</p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">{t.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ & SUPPORT CTA */}
        <section id="faq" className="py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-mono-num uppercase tracking-wider text-[#38BDF8]">FAQ</span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC] mt-2">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-2.5">
            {LANDING_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between text-left gap-4 cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span className="font-display text-sm sm:text-base font-medium text-[#F8FAFC]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#94A3B8] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#8B5CF6]' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="overflow-hidden"
                      >
                        <p className="px-5 pb-4 text-xs sm:text-sm text-[#94A3B8] leading-relaxed border-t border-slate-800/70 pt-3">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className="mt-14 rounded-xl border border-slate-800 bg-[#111827] p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-xl font-bold text-[#F8FAFC]">
                Ready to verify your career trajectory?
              </h3>
              <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
                Launch the interactive workspace or reach Samad AI Solutions directly.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link to="/dashboard">
                <Button variant="primary" iconRight={ArrowRight}>
                  Open Dashboard
                </Button>
              </Link>
              <a href={BRAND.whatsappUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="secondary" icon={MessageCircle}>
                  WhatsApp {BRAND.whatsappLocal}
                </Button>
              </a>
              <a href={BRAND.emailUrl}>
                <Button variant="outline" icon={Mail}>
                  Email Support
                </Button>
              </a>
              <Link to="/login">
                <Button variant="ghost" icon={Lock}>
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
