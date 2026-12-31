import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { ShieldCheck, Activity, CheckCircle2, AlertTriangle, Server } from 'lucide-react';
import { PageTransition } from '../../components/ui/PageTransition';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Counter } from '../../components/ui/Counter';
import { DataTable } from '../../components/ui/Table';
import { ChartTooltip } from '../../components/charts/ChartTooltip';
import { useAppState } from '../../context/AppStateContext';

const SYSTEM_TELEMETRY = [
  { hour: '08:00', latencyMs: 142, audits: 410 },
  { hour: '10:00', latencyMs: 158, audits: 690 },
  { hour: '12:00', latencyMs: 164, audits: 820 },
  { hour: '14:00', latencyMs: 151, audits: 760 },
  { hour: '16:00', latencyMs: 139, audits: 590 },
  { hour: '18:00', latencyMs: 134, audits: 480 },
];

const INITIAL_QUEUE = [
  {
    id: 'vq_1',
    entity: 'Meridian Systems (Preview Partner)',
    type: 'Company Verification',
    submitted: '2h ago',
    risk: 'Low',
    status: 'Pending',
  },
  {
    id: 'vq_2',
    entity: 'Demo Engineering University',
    type: 'Institutional SSO Domain',
    submitted: '5h ago',
    risk: 'Low',
    status: 'Pending',
  },
  {
    id: 'vq_3',
    entity: 'Vektor Cloud Capstone #103',
    type: 'Sprint Rubric Audit',
    submitted: 'Yesterday',
    risk: 'Medium',
    status: 'Pending',
  },
];

export function AdminDashboard() {
  const { addToast } = useAppState();
  const [queue, setQueue] = useState(INITIAL_QUEUE);

  const resolveItem = (id, decision) => {
    setQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: decision } : item))
    );
    addToast(
      `Verification item marked as ${decision}`,
      decision === 'Approved' ? 'success' : 'warning'
    );
  };

  const queueColumns = [
    {
      key: 'entity',
      header: 'Entity / Submission',
      render: (item) => (
        <div>
          <p className="font-medium text-[#F8FAFC]">{item.entity}</p>
          <p className="text-[11px] text-[#94A3B8]">
            {item.type} · {item.submitted}
          </p>
        </div>
      ),
    },
    {
      key: 'risk',
      header: 'Risk',
      render: (item) => (
        <Badge tone={item.risk === 'Low' ? 'emerald' : 'amber'}>{item.risk}</Badge>
      ),
    },
    {
      key: 'status',
      header: 'State',
      render: (item) => (
        <Badge
          tone={
            item.status === 'Approved'
              ? 'emerald'
              : item.status === 'Flagged'
              ? 'rose'
              : 'amber'
          }
        >
          {item.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Decision',
      align: 'right',
      render: (item) =>
        item.status === 'Pending' ? (
          <div className="inline-flex items-center gap-1.5">
            <Button
              variant="primary"
              size="xs"
              icon={CheckCircle2}
              onClick={() => resolveItem(item.id, 'Approved')}
            >
              Approve
            </Button>
            <Button
              variant="danger"
              size="xs"
              onClick={() => resolveItem(item.id, 'Flagged')}
            >
              Flag
            </Button>
          </div>
        ) : (
          <span className="text-[11px] text-[#64748B]">Resolved</span>
        ),
    },
  ];

  return (
    <PageTransition className="space-y-6">
      <div className="pb-5 border-b border-slate-800/80">
        <span className="text-xs font-mono-num uppercase tracking-wider text-rose-400">
          Platform Governance
        </span>
        <h1 className="font-display text-2xl font-bold text-[#F8FAFC] mt-1">
          Admin & Trust Operations Dashboard
        </h1>
        <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
          Monitor AI evaluation health, partner verification queues, and platform compliance telemetry.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 border border-slate-800/90 rounded-xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-slate-800/90 bg-[#111827]">
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Verified Accounts</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-mono-num text-2xl font-bold text-[#F8FAFC] mt-2">
            <Counter value={14820} />
          </p>
          <p className="text-[11px] text-emerald-400 mt-1">99.4% verification integrity</p>
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Daily AI Audits</span>
            <Activity className="w-4 h-4 text-[#8B5CF6]" />
          </div>
          <p className="font-mono-num text-2xl font-bold text-[#F8FAFC] mt-2">
            <Counter value={3750} />
          </p>
          <p className="text-[11px] text-[#94A3B8] mt-1">Resume, Skill Gap & Interview</p>
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Inference p95 Latency</span>
            <Server className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <p className="font-mono-num text-2xl font-bold text-[#F8FAFC] mt-2">148ms</p>
          <p className="text-[11px] text-emerald-400 mt-1">Within 200ms SLA</p>
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Pending Trust Reviews</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <p className="font-mono-num text-2xl font-bold text-[#F8FAFC] mt-2">
            {queue.filter((q) => q.status === 'Pending').length}
          </p>
          <p className="text-[11px] text-[#94A3B8] mt-1">Requires governance sign-off</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-5 p-5">
          <CardHeader
            title="AI Evaluation Throughput"
            subtitle="Hourly verification volume & latency"
          />
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={SYSTEM_TELEMETRY}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
                <XAxis dataKey="hour" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="audits"
                  name="AI Audits"
                  stroke="#8B5CF6"
                  fill="#8B5CF6"
                  fillOpacity={0.22}
                />
                <Area
                  type="monotone"
                  dataKey="latencyMs"
                  name="p95 Latency (ms)"
                  stroke="#38BDF8"
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="lg:col-span-7 space-y-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
              Verification & Moderation Queue
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Approve or flag organization & sprint submissions
            </p>
          </div>
          <DataTable columns={queueColumns} data={queue} />
        </div>
      </div>
    </PageTransition>
  );
}
