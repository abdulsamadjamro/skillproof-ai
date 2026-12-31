import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { GraduationCap, Download, TrendingUp, Users, Building2 } from 'lucide-react';
import { PageTransition } from '../../components/ui/PageTransition';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Counter } from '../../components/ui/Counter';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { DataTable } from '../../components/ui/Table';
import { ChartTooltip } from '../../components/charts/ChartTooltip';
import { UNIVERSITY_DEPARTMENTS } from '../../data/mockData';
import { useAppState } from '../../context/AppStateContext';

export function UniversityDashboard() {
  const { addToast } = useAppState();

  const deptColumns = [
    {
      key: 'dept',
      header: 'Department',
      render: (d) => <span className="font-medium text-[#F8FAFC]">{d.dept}</span>,
    },
    {
      key: 'students',
      header: 'Cohort Size',
      render: (d) => <span className="font-mono-num text-[#94A3B8]">{d.students}</span>,
    },
    {
      key: 'readiness',
      header: 'Readiness',
      render: (d) => (
        <div className="flex items-center gap-2">
          <span className="font-mono-num text-[#F8FAFC]">{d.readiness}%</span>
          <ProgressBar value={d.readiness} tone="violet" className="w-20" />
        </div>
      ),
    },
    {
      key: 'placedRate',
      header: 'Placement',
      align: 'right',
      render: (d) => <Badge tone="emerald">{d.placedRate}%</Badge>,
    },
  ];

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-800/80">
        <div>
          <span className="text-xs font-mono-num uppercase tracking-wider text-[#8B5CF6]">
            University Institutional Portal
          </span>
          <h1 className="font-display text-2xl font-bold text-[#F8FAFC] mt-1">
            Cohort Readiness & Outcomes Intelligence
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Demo Engineering University · Strictly isolated institutional telemetry and curriculum advisories.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          icon={Download}
          onClick={() => addToast('Exported accreditation readiness report (CSV Preview)', 'success')}
        >
          Export Accreditation Report
        </Button>
      </div>

      {/* Institutional KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 border border-slate-800/90 rounded-xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-slate-800/90 bg-[#111827]">
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Enrolled Cohort</span>
            <Users className="w-4 h-4 text-[#8B5CF6]" />
          </div>
          <p className="font-mono-num text-2xl font-bold text-[#F8FAFC] mt-2">
            <Counter value={1975} />
          </p>
          <p className="text-[11px] text-[#94A3B8] mt-1">Across 5 departments</p>
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Mean Cohort Readiness</span>
            <GraduationCap className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-mono-num text-2xl font-bold text-[#F8FAFC] mt-2">
            <Counter value={81} suffix="%" />
          </p>
          <p className="text-[11px] text-emerald-400 mt-1">+7.2% vs. prior semester</p>
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Authorized Sprints</span>
            <Building2 className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <p className="font-mono-num text-2xl font-bold text-[#F8FAFC] mt-2">
            <Counter value={64} />
          </p>
          <p className="text-[11px] text-[#94A3B8] mt-1">Active partner tracks</p>
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Placement Velocity</span>
            <TrendingUp className="w-4 h-4 text-[#8B5CF6]" />
          </div>
          <p className="font-mono-num text-2xl font-bold text-[#F8FAFC] mt-2">
            <Counter value={83} suffix="%" />
          </p>
          <p className="text-[11px] text-[#94A3B8] mt-1">Within 60d of graduation</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-5">
            <CardHeader
              title="Department Readiness & Verification Rates"
              subtitle="Cross-faculty skill readiness, verified portfolios, and placement"
            />
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={UNIVERSITY_DEPARTMENTS}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
                  <XAxis dataKey="dept" stroke="#64748B" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#64748B" fontSize={11} />
                  <Tooltip content={<ChartTooltip unit="%" />} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="readiness" name="Readiness" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="verifiedRate" name="Verified" fill="#38BDF8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="placedRate" name="Placement" fill="#10B981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <DataTable columns={deptColumns} data={UNIVERSITY_DEPARTMENTS} />
        </div>

        <Card className="lg:col-span-5 p-5">
          <CardHeader
            title="Curriculum Gap Advisories"
            subtitle="Targeted lab updates aligned to market demand"
          />
          <div className="space-y-3.5">
            {[
              {
                dept: 'Computer Science',
                gap: 'Cloud Observability & OpenTelemetry',
                impact: 'Affects 38% of graduating seniors',
                coverage: 62,
              },
              {
                dept: 'Data Science & AI',
                gap: 'Deterministic RAG Evaluation & Guardrails',
                impact: 'High employer demand (+64% YoY)',
                coverage: 74,
              },
              {
                dept: 'Electrical & Comp Eng',
                gap: 'CI/CD Hardware-in-Loop Testing',
                impact: 'Affects 44% of embedded cohort',
                coverage: 55,
              },
            ].map((adv) => (
              <div key={adv.dept} className="rounded-lg bg-[#0D1220] border border-slate-800 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <Badge tone="violet">{adv.dept}</Badge>
                  <span className="font-mono-num text-[#94A3B8]">{adv.coverage}% covered</span>
                </div>
                <p className="text-sm font-medium text-[#F8FAFC]">{adv.gap}</p>
                <p className="text-[11px] text-[#94A3B8]">{adv.impact}</p>
                <ProgressBar value={adv.coverage} tone="sky" />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </PageTransition>
  );
}
