import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Users, Briefcase, ShieldCheck, Send, FolderKanban, Search } from 'lucide-react';
import { PageTransition } from '../../components/ui/PageTransition';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Counter } from '../../components/ui/Counter';
import { Modal } from '../../components/ui/Modal';
import { DataTable } from '../../components/ui/Table';
import { EmptyState } from '../../components/ui/EmptyState';
import { ChartTooltip } from '../../components/charts/ChartTooltip';
import { COMPANY_CANDIDATES } from '../../data/mockData';
import { useAppState } from '../../context/AppStateContext';

const PIPELINE_FUNNEL = [
  { stage: 'Matched', count: 148 },
  { stage: 'Verified', count: 84 },
  { stage: 'Shortlisted', count: 29 },
  { stage: 'Interview', count: 12 },
  { stage: 'Offers', count: 5 },
];

export function CompanyDashboard() {
  const { opportunities, addToast } = useAppState();
  const [inviteCandidate, setInviteCandidate] = useState(null);
  const [invitedIds, setInvitedIds] = useState([]);
  const [search, setSearch] = useState('');

  const filteredCandidates = useMemo(() => {
    if (!search.trim()) return COMPANY_CANDIDATES;
    const q = search.toLowerCase();
    return COMPANY_CANDIDATES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.university.toLowerCase().includes(q) ||
        c.topSkills.some((s) => s.toLowerCase().includes(q))
    );
  }, [search]);

  const handleSendInvite = (e) => {
    e.preventDefault();
    if (!inviteCandidate) return;
    setInvitedIds((prev) => [...prev, inviteCandidate.id]);
    addToast(`Invited ${inviteCandidate.name} to Applied AI Sprint`, 'success');
    setInviteCandidate(null);
  };

  const candidateColumns = [
    {
      key: 'name',
      header: 'Candidate',
      render: (c) => (
        <div>
          <p className="font-semibold text-[#F8FAFC]">{c.name}</p>
          <p className="text-[11px] text-[#94A3B8]">
            {c.university} · Class of {c.gradYear}
          </p>
        </div>
      ),
    },
    {
      key: 'skills',
      header: 'Verified Stack',
      render: (c) => (
        <div className="flex flex-wrap gap-1">
          {c.topSkills.map((s) => (
            <span
              key={s}
              className="px-2 py-0.5 rounded bg-[#0D1220] border border-slate-800 text-[10px] text-[#CBD5E1]"
            >
              {s}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'match',
      header: 'Match / Readiness',
      render: (c) => (
        <div className="flex items-center gap-2">
          <Badge tone="emerald">{c.match}% Match</Badge>
          <span className="font-mono-num text-[11px] text-[#94A3B8]">{c.readiness}/100</span>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (c) => {
        const invited = invitedIds.includes(c.id);
        return (
          <Button
            variant={invited ? 'secondary' : 'outline'}
            size="xs"
            disabled={invited}
            icon={Send}
            onClick={() => setInviteCandidate(c)}
          >
            {invited ? 'Invited' : 'Invite'}
          </Button>
        );
      },
    },
  ];

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-800/80">
        <div>
          <span className="text-xs font-mono-num uppercase tracking-wider text-[#38BDF8]">
            Company Partner Portal
          </span>
          <h1 className="font-display text-2xl font-bold text-[#F8FAFC] mt-1">
            Talent Pipeline & Collaboration Sprints
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Meridian Systems (Preview Partner) · Filter candidates by verified engineering signal.
          </p>
        </div>

        <Link to="/company/manage">
          <Button variant="primary" size="sm" icon={FolderKanban}>
            Manage Opportunities
          </Button>
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 border border-slate-800/90 rounded-xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-slate-800/90 bg-[#111827]">
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Active Sprints</span>
            <Briefcase className="w-4 h-4 text-[#8B5CF6]" />
          </div>
          <p className="font-mono-num text-2xl font-bold text-[#F8FAFC] mt-2">
            <Counter value={opportunities.length} />
          </p>
          <p className="text-[11px] text-emerald-400 mt-1">Open for student applications</p>
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Pre-Verified Candidates</span>
            <Users className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <p className="font-mono-num text-2xl font-bold text-[#F8FAFC] mt-2">
            <Counter value={84} />
          </p>
          <p className="text-[11px] text-[#94A3B8] mt-1">≥80% SkillProof readiness</p>
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Match Precision</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-mono-num text-2xl font-bold text-[#F8FAFC] mt-2">
            <Counter value={91} suffix="%" />
          </p>
          <p className="text-[11px] text-[#94A3B8] mt-1">Audit-backed filtering</p>
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Time-to-Shortlist</span>
            <Badge tone="emerald">-62%</Badge>
          </div>
          <p className="font-mono-num text-2xl font-bold text-[#F8FAFC] mt-2">48 hrs</p>
          <p className="text-[11px] text-[#94A3B8] mt-1">vs. 14d traditional screen</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-4 p-5">
          <CardHeader title="Verified Talent Funnel" subtitle="Quarter sprint conversion" />
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={PIPELINE_FUNNEL}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
                <XAxis dataKey="stage" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="count" name="Candidates" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                Top Matched Verified Students
              </h2>
              <p className="text-xs text-[#94A3B8]">Ranked by competency proof and rubric alignment</p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by skill or name..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#0D1220] border border-slate-800 text-xs text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>
          </div>

          <DataTable
            columns={candidateColumns}
            data={filteredCandidates}
            emptyState={
              <EmptyState
                icon={Users}
                title="No matching candidates"
                description="Adjust your skill or name filter to view verified student profiles."
                action={
                  <Button variant="ghost" size="xs" onClick={() => setSearch('')}>
                    Clear Filter
                  </Button>
                }
              />
            }
          />
        </div>
      </div>

      <Modal
        open={Boolean(inviteCandidate)}
        onClose={() => setInviteCandidate(null)}
        title={`Invite ${inviteCandidate?.name || ''} to Collaborate`}
        subtitle="Send an official verified sprint invitation"
      >
        <form onSubmit={handleSendInvite} className="space-y-4">
          <div className="rounded-lg bg-[#0D1220] border border-slate-800 p-3 text-xs text-[#CBD5E1]">
            Target Sprint: <strong>Applied AI Evaluation Pipeline Fellowship</strong>
          </div>
          <textarea
            rows={3}
            defaultValue="We reviewed your verified SkillProof telemetry and would love to invite you to fast-track into our Applied AI Sprint."
            className="w-full rounded-lg bg-[#0D1220] border border-slate-800 p-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#8B5CF6]"
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setInviteCandidate(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" icon={Send}>
              Send Invitation
            </Button>
          </div>
        </form>
      </Modal>
    </PageTransition>
  );
}
