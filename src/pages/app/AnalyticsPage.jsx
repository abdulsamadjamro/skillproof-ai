import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { TrendingUp, Globe2, Briefcase, Database } from 'lucide-react';
import { PageTransition } from '../../components/ui/PageTransition';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Counter } from '../../components/ui/Counter';
import { SelectField } from '../../components/ui/Select';
import { DataTable } from '../../components/ui/Table';
import { ChartTooltip } from '../../components/charts/ChartTooltip';
import { INDUSTRY_DEMAND_TRENDS, TOP_RISING_SKILLS } from '../../data/mockData';

export function AnalyticsPage() {
  const [region, setRegion] = useState('North America');
  const [sector, setSector] = useState('All Tech');
  const [timeframe, setTimeframe] = useState('18M');

  const multiplier = useMemo(() => {
    let m = 1;
    if (region === 'Europe & UK') m *= 0.92;
    if (region === 'Global Remote') m *= 1.08;
    if (sector === 'AI Infrastructure') m *= 1.12;
    return m;
  }, [region, sector]);

  const adjustedTrends = useMemo(() => {
    const base = timeframe === '6M' ? INDUSTRY_DEMAND_TRENDS.slice(-3) : INDUSTRY_DEMAND_TRENDS;
    return base.map((row) => ({
      ...row,
      aiSystems: Math.round(row.aiSystems * multiplier),
      fullStack: Math.round(row.fullStack * multiplier),
      cloudSec: Math.round(row.cloudSec * multiplier),
      dataEng: Math.round(row.dataEng * multiplier),
    }));
  }, [multiplier, timeframe]);

  const skillColumns = [
    {
      key: 'skill',
      header: 'Skill Competency',
      render: (row) => <span className="font-medium text-[#F8FAFC]">{row.skill}</span>,
    },
    {
      key: 'growth',
      header: 'YoY Growth',
      render: (row) => (
        <span className="font-mono-num text-emerald-400 font-semibold">+{row.growth}%</span>
      ),
    },
    {
      key: 'openings',
      header: 'Tracked Roles',
      render: (row) => (
        <span className="font-mono-num text-[#94A3B8]">{row.openings.toLocaleString()}</span>
      ),
    },
    {
      key: 'avgPremium',
      header: 'Offer Premium',
      render: (row) => <Badge tone="blue">{row.avgPremium}</Badge>,
    },
    {
      key: 'source',
      header: 'Data Source',
      align: 'right',
      render: () => <Badge tone="amber">seeded_demo</Badge>,
    },
  ];

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-800/80">
        <div>
          <span className="text-xs font-mono-num uppercase tracking-wider text-[#38BDF8]">
            Module 06 · Industry Skill Demand Analytics
          </span>
          <h1 className="font-display text-2xl font-bold text-[#F8FAFC] mt-1">
            Market Demand Intelligence Terminal
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Macro hiring velocity and rising competencies from stored skill-demand records (Seeded Demo Dataset).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <SelectField
            ariaLabel="Filter by region"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            options={['North America', 'Europe & UK', 'Global Remote']}
            className="w-40"
          />
          <SelectField
            ariaLabel="Filter by sector"
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            options={['All Tech', 'AI Infrastructure', 'Fintech & Cloud']}
            className="w-40"
          />
          <div className="inline-flex p-1 rounded-lg bg-[#0D1220] border border-slate-800">
            {['6M', '18M'].map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                  timeframe === tf ? 'bg-[#182235] text-[#F8FAFC]' : 'text-[#94A3B8]'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 border border-slate-800/90 rounded-xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-slate-800/90 bg-[#111827]">
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Top Velocity Skill</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-display text-lg font-bold text-[#F8FAFC] mt-2">AI Eval & Guardrails</p>
          <p className="font-mono-num text-xs text-emerald-400 mt-1">+64% YoY</p>
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Indexed Openings</span>
            <Briefcase className="w-4 h-4 text-[#8B5CF6]" />
          </div>
          <p className="font-mono-num text-2xl font-bold text-[#F8FAFC] mt-2">
            <Counter value={Math.round(93200 * multiplier)} />
          </p>
          <p className="text-[11px] text-[#94A3B8] mt-1">{region} · {sector}</p>
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Verified Salary Lift</span>
            <Database className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <p className="font-mono-num text-2xl font-bold text-[#F8FAFC] mt-2">+18.4%</p>
          <p className="text-[11px] text-[#94A3B8] mt-1">Seeded demo benchmark</p>
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Remote Sprint Share</span>
            <Globe2 className="w-4 h-4 text-[#8B5CF6]" />
          </div>
          <p className="font-mono-num text-2xl font-bold text-[#F8FAFC] mt-2">47%</p>
          <p className="text-[11px] text-[#94A3B8] mt-1">Hybrid / Remote roles</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-5">
          <CardHeader
            title="Domain Demand Trajectory"
            subtitle={`Quarterly indexed demand across core technical tracks (${region})`}
          />
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={adjustedTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
                <XAxis dataKey="quarter" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip content={<ChartTooltip unit=" idx" />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area type="monotone" dataKey="aiSystems" name="AI & RAG" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.18} />
                <Area type="monotone" dataKey="dataEng" name="Data Eng" stroke="#38BDF8" fill="#38BDF8" fillOpacity={0.1} />
                <Area type="monotone" dataKey="fullStack" name="Full-Stack" stroke="#6366F1" fill="transparent" />
                <Area type="monotone" dataKey="cloudSec" name="Cloud Sec" stroke="#10B981" fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5">
          <CardHeader title="Top Rising Skills (% YoY)" subtitle="Highest hiring acceleration" />
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={TOP_RISING_SKILLS} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" horizontal={false} />
                <XAxis type="number" stroke="#64748B" fontSize={11} />
                <YAxis type="category" dataKey="skill" width={140} stroke="#94A3B8" fontSize={11} />
                <Tooltip content={<ChartTooltip unit="%" />} />
                <Bar dataKey="growth" name="YoY Growth" fill="#38BDF8" radius={[0, 4, 4, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Stored Skill-Demand Records Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
            Skill Demand Telemetry Records
          </h2>
          <Badge tone="amber">Source: Seeded Demo</Badge>
        </div>
        <DataTable columns={skillColumns} data={TOP_RISING_SKILLS} />
      </div>
    </PageTransition>
  );
}
