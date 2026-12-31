import React from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  ShieldCheck,
  Target,
  FileSearch,
  Briefcase,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Bookmark,
  Bot,
} from 'lucide-react';
import { PageTransition } from '../../components/ui/PageTransition';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Counter } from '../../components/ui/Counter';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { DataTable } from '../../components/ui/Table';
import { ChartTooltip } from '../../components/charts/ChartTooltip';
import { useAppState } from '../../context/AppStateContext';
import {
  STUDENT_READINESS_TREND,
  STUDENT_SKILLS,
  RECENT_ACTIVITY,
  RECOMMENDED_NEXT_STEPS,
  RESUME_ANALYSIS_PRESET,
} from '../../data/mockData';

export function StudentDashboard() {
  const {
    studentProfile,
    opportunities,
    savedOpportunityIds,
    toggleSaveOpportunity,
    applications,
  } = useAppState();

  const skillColumns = [
    {
      key: 'name',
      header: 'Competency',
      render: (row) => (
        <div>
          <p className="font-medium text-[#F8FAFC]">{row.name}</p>
          <p className="text-[11px] text-[#64748B]">{row.proof}</p>
        </div>
      ),
    },
    {
      key: 'level',
      header: 'Proficiency',
      render: (row) => (
        <div className="w-32 space-y-1">
          <div className="flex justify-between font-mono-num text-[11px]">
            <span className="text-[#F8FAFC]">{row.level}%</span>
            <span className="text-[#64748B]">/{row.target}%</span>
          </div>
          <ProgressBar value={row.level} tone={row.verified ? 'violet' : 'sky'} />
        </div>
      ),
    },
    {
      key: 'verified',
      header: 'Status',
      align: 'right',
      render: (row) => (
        <Badge tone={row.verified ? 'emerald' : 'amber'}>
          {row.verified ? 'Verified' : 'Gap Target'}
        </Badge>
      ),
    },
  ];

  return (
    <PageTransition className="space-y-6">
      {/* Header */}
      <div className="px-demo-welcome flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-3xl font-bold text-[#F8FAFC]">
              Welcome back, {studentProfile.name.split(' ')[0]}
            </h1>
            <Badge tone="emerald" dot>Verified Profile</Badge>
          </div>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            {studentProfile.title} · {studentProfile.university}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/ai-mentor">
            <Button variant="secondary" size="sm" icon={Bot}>
              Ask AI Mentor
            </Button>
          </Link>
          <Link to="/resume-analyzer">
            <Button variant="primary" size="sm" icon={FileSearch}>
              Run Resume Audit
            </Button>
          </Link>
        </div>
      </div>

      <section className="px-demo-journey"><div><span className="px-kicker"><ShieldCheck size={15}/> Career journey</span><h2>Make progress you can prove.</h2><p>Build your profile, explore your skill gaps and take the next step.</p><div className="px-hero-actions"><Link to="/passport" className="sp-btn">SkillProof Passport <ShieldCheck size={16}/></Link><Link to="/ai-center" className="sp-btn sp-secondary">AI command center <ArrowRight size={16}/></Link><Link to="/onboarding" className="sp-btn sp-secondary">Personalize workspace</Link></div></div><div className="px-journey-icon"><ShieldCheck size={90}/></div></section>
      {/* Top Metric Strip */}
      <div className="px-demo-metrics grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Career Readiness</span>
            <ShieldCheck className="w-4 h-4 text-[#8B5CF6]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono-num text-2xl font-bold text-[#F8FAFC]">
              <Counter value={studentProfile.readinessScore} suffix="%" />
            </span>
            <Badge tone="emerald" className="ml-auto">+8 pts / 30d</Badge>
          </div>
          <ProgressBar value={studentProfile.readinessScore} className="mt-3" />
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Resume ATS Signal</span>
            <FileSearch className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono-num text-2xl font-bold text-[#F8FAFC]">
              <Counter value={RESUME_ANALYSIS_PRESET.overallScore} suffix="/100" />
            </span>
            <Badge tone="sky" className="ml-auto">Top 11%</Badge>
          </div>
          <p className="text-[11px] text-[#64748B] mt-3 truncate">{RESUME_ANALYSIS_PRESET.fileName}</p>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Target Role</span>
            <Target className="w-4 h-4 text-[#8B5CF6]" />
          </div>
          <p className="font-display text-base font-semibold text-[#F8FAFC] mt-2 truncate">
            {studentProfile.targetRole}
          </p>
          <p className="text-[11px] text-[#94A3B8] mt-2">
            14 verified competency proofs
          </p>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Applications</span>
            <Briefcase className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono-num text-2xl font-bold text-[#F8FAFC]">
              <Counter value={applications.length} />
            </span>
            <Badge tone="neutral" className="ml-auto">{savedOpportunityIds.length} Saved</Badge>
          </div>
          <Link
            to="/applications"
            className="text-[11px] text-[#38BDF8] hover:underline mt-3 inline-flex items-center gap-1"
          >
            Manage pipeline <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Asymmetric 8/4 Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Columns: Trajectory + Skill Table + Next Steps */}
        <div className="lg:col-span-8 space-y-6">
          <Card className="p-5">
            <CardHeader
              title="Readiness Trajectory"
              subtitle="6-month verified score vs. cohort baseline"
              action={
                <Link to="/skill-gap" className="text-xs text-[#38BDF8] hover:underline">
                  Skill Gap Analyzer →
                </Link>
              }
            />
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={STUDENT_READINESS_TREND}>
                  <defs>
                    <linearGradient id="stuReadiness" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
                  <XAxis dataKey="month" stroke="#64748B" fontSize={11} tickLine={false} />
                  <YAxis domain={[40, 100]} stroke="#64748B" fontSize={11} tickLine={false} />
                  <Tooltip content={<ChartTooltip unit="%" />} />
                  <Area
                    type="monotone"
                    dataKey="readiness"
                    name="Your Readiness"
                    stroke="#8B5CF6"
                    strokeWidth={2}
                    fill="url(#stuReadiness)"
                  />
                  <Area
                    type="monotone"
                    dataKey="marketAvg"
                    name="Cohort Median"
                    stroke="#38BDF8"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    fill="transparent"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                Verified Competency Matrix
              </h2>
              <Link to="/skill-gap" className="text-xs text-[#8B5CF6] hover:underline">
                View full roadmap →
              </Link>
            </div>
            <DataTable columns={skillColumns} data={STUDENT_SKILLS} />
          </div>

          <Card className="p-5">
            <CardHeader
              title="Recommended Next Steps"
              subtitle="Highest-leverage actions calibrated to your target role"
            />
            <div className="divide-y divide-slate-800/70">
              {RECOMMENDED_NEXT_STEPS.map((step) => (
                <div
                  key={step.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge tone="violet">{step.priority}</Badge>
                      <h4 className="text-sm font-medium text-[#F8FAFC]">{step.title}</h4>
                    </div>
                    <p className="text-xs text-[#94A3B8] mt-1">{step.description}</p>
                  </div>
                  <Link to={step.route} className="shrink-0">
                    <Button variant="outline" size="xs" iconRight={ArrowRight}>
                      {step.cta}
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right 4 Columns: Opportunities + Activity */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="p-5">
            <CardHeader
              title="Matched Opportunities"
              subtitle="Top industry sprints for your profile"
              action={
                <Link to="/opportunities" className="text-xs text-[#38BDF8] hover:underline">
                  All →
                </Link>
              }
            />
            <div className="space-y-3">
              {opportunities.slice(0, 3).map((opp) => {
                const saved = savedOpportunityIds.includes(opp.id);
                return (
                  <div
                    key={opp.id}
                    className="rounded-lg bg-[#0D1220] border border-slate-800 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="emerald">{opp.matchScore}% Match</Badge>
                      <button
                        type="button"
                        onClick={() => toggleSaveOpportunity(opp.id)}
                        aria-label={saved ? 'Unsave' : 'Save'}
                        className={`p-1.5 rounded-md border cursor-pointer ${
                          saved
                            ? 'bg-[#8B5CF6]/15 border-[#8B5CF6]/40 text-[#C4B5FD]'
                            : 'border-slate-800 text-[#64748B] hover:text-[#F8FAFC]'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <Link
                      to={`/opportunities/${opp.id}`}
                      className="block text-xs font-semibold text-[#F8FAFC] hover:text-[#38BDF8]"
                    >
                      {opp.title}
                    </Link>
                    <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
                      <span>{opp.company}</span>
                      <Link to={`/opportunities/${opp.id}`} className="text-[#38BDF8] inline-flex items-center gap-0.5">
                        Open <ArrowUpRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="p-5">
            <CardHeader title="Recent Activity" subtitle="Latest verification events" />
            <div className="space-y-3.5">
              {RECENT_ACTIVITY.map((act) => (
                <div key={act.id} className="flex items-start gap-2.5 pb-3 border-b border-slate-800/70 last:border-0 last:pb-0">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      act.status === 'positive'
                        ? 'text-emerald-400'
                        : act.status === 'pending'
                        ? 'text-amber-400'
                        : 'text-[#38BDF8]'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#F8FAFC]">{act.title}</p>
                    <p className="text-[11px] text-[#94A3B8] mt-0.5 leading-relaxed">{act.detail}</p>
                    <p className="text-[10px] text-[#64748B] mt-1">{act.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </PageTransition>
  );
}
