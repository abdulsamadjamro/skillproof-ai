import React, { useState } from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Target, CheckCircle2, Circle, TrendingUp, Clock } from 'lucide-react';
import { PageTransition } from '../../components/ui/PageTransition';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { ChartTooltip } from '../../components/charts/ChartTooltip';
import { CAREER_ROLES_GAP } from '../../data/mockData';
import { useAppState } from '../../context/AppStateContext';

export function SkillGapPage() {
  const [selectedRoleId, setSelectedRoleId] = useState(CAREER_ROLES_GAP[0].id);
  const { completedRoadmapIds, toggleRoadmapMilestone } = useAppState();

  const role = CAREER_ROLES_GAP.find((r) => r.id === selectedRoleId) || CAREER_ROLES_GAP[0];
  const completedInRole = role.roadmap.filter((item) =>
    completedRoadmapIds.includes(item.id)
  ).length;

  return (
    <PageTransition className="space-y-6">
      <div className="pb-5 border-b border-slate-800/80">
        <span className="text-xs font-mono-num uppercase tracking-wider text-[#38BDF8]">
          Module 03 · AI Career & Skill Gap Analyzer
        </span>
        <h1 className="font-display text-2xl font-bold text-[#F8FAFC] mt-1">
          Career Benchmark & Skill Gap Analyzer
        </h1>
        <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
          Select a target role to compare verified competencies against industry benchmarks and track closure milestones.
        </p>
      </div>

      {/* Role Selector Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 border border-slate-800/90 rounded-xl overflow-hidden divide-y md:divide-y-0 md:divide-x divide-slate-800/90 bg-[#111827]">
        {CAREER_ROLES_GAP.map((item) => {
          const active = item.id === role.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedRoleId(item.id)}
              className={`text-left p-5 transition-colors cursor-pointer ${
                active ? 'bg-[#182235]' : 'hover:bg-[#141C2E]'
              }`}
            >
              <div className="flex items-center justify-between">
                <Target className={`w-4 h-4 ${active ? 'text-[#8B5CF6]' : 'text-[#64748B]'}`} />
                <Badge tone={item.readiness >= 85 ? 'emerald' : 'amber'}>
                  {item.readiness}% Ready
                </Badge>
              </div>
              <h3 className="font-display text-sm sm:text-base font-semibold text-[#F8FAFC] mt-3">
                {item.title}
              </h3>
              <div className="flex items-center justify-between text-xs text-[#94A3B8] mt-2">
                <span className="font-mono-num">{item.salaryBand}</span>
                <span className="text-emerald-400 inline-flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> {item.demandGrowth}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Radar + Bar Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-6 p-5">
          <CardHeader
            title="Competency Footprint Radar"
            subtitle={`Verified Profile vs. ${role.title}`}
          />
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={role.skills}>
                <PolarGrid stroke="rgba(148,163,184,0.16)" />
                <PolarAngleAxis dataKey="skill" stroke="#94A3B8" fontSize={11} />
                <PolarRadiusAxis domain={[0, 100]} stroke="#475569" fontSize={10} />
                <Radar
                  name="Verified Level"
                  dataKey="current"
                  stroke="#8B5CF6"
                  fill="#8B5CF6"
                  fillOpacity={0.28}
                />
                <Radar
                  name="Role Benchmark"
                  dataKey="required"
                  stroke="#38BDF8"
                  fill="#38BDF8"
                  fillOpacity={0.12}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-6 p-5">
          <CardHeader
            title="Gap Delta by Competency"
            subtitle="Current proficiency vs. role requirement"
          />
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={role.skills}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
                <XAxis dataKey="skill" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis domain={[0, 100]} stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip content={<ChartTooltip unit="%" />} />
                <Bar dataKey="current" name="Your Level" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="required" name="Required Target" fill="#38BDF8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Skill Comparison & Closure Roadmap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 p-5">
          <CardHeader title="Competency Delta Matrix" subtitle="Exact gap per domain" />
          <div className="space-y-4">
            {role.skills.map((s) => {
              const delta = s.current - s.required;
              return (
                <div key={s.skill} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#F8FAFC] font-medium">{s.skill}</span>
                    <span
                      className={`font-mono-num font-semibold ${
                        delta >= 0 ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    >
                      {s.current}% / {s.required}% ({delta >= 0 ? `+${delta}` : delta})
                    </span>
                  </div>
                  <ProgressBar
                    value={s.current}
                    tone={delta >= 0 ? 'emerald' : delta > -15 ? 'sky' : 'amber'}
                  />
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-7 p-5">
          <CardHeader
            title="Personalized Closure Roadmap"
            subtitle={`Verification milestones (${completedInRole}/${role.roadmap.length} completed)`}
            action={<Badge tone="violet">{role.title}</Badge>}
          />
          <div className="space-y-3">
            {role.roadmap.map((step) => {
              const done = completedRoadmapIds.includes(step.id);
              return (
                <div
                  key={step.id}
                  onClick={() => toggleRoadmapMilestone(step.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleRoadmapMilestone(step.id);
                    }
                  }}
                  className={`rounded-lg border p-4 flex items-start gap-3.5 transition-colors cursor-pointer ${
                    done
                      ? 'bg-emerald-950/15 border-emerald-500/35'
                      : 'bg-[#0D1220] border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="mt-0.5">
                    {done ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#64748B]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-num text-[11px] text-[#38BDF8]">{step.week}</span>
                      <Badge tone="neutral">{step.skill}</Badge>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B] ml-auto">
                        <Clock className="w-3 h-3" /> {step.effort}
                      </span>
                    </div>
                    <h4
                      className={`text-sm font-semibold mt-1 ${
                        done ? 'text-[#94A3B8] line-through' : 'text-[#F8FAFC]'
                      }`}
                    >
                      {step.title}
                    </h4>
                    <p className="text-xs text-[#94A3B8] mt-1">Outcome: {step.outcome}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </PageTransition>
  );
}
