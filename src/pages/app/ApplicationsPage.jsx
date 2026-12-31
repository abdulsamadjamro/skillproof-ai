import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Trash2, ArrowUpRight, Search, CheckCircle2 } from 'lucide-react';
import { PageTransition } from '../../components/ui/PageTransition';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Tabs } from '../../components/ui/Tabs';
import { DataTable } from '../../components/ui/Table';
import { EmptyState } from '../../components/ui/EmptyState';
import { useAppState } from '../../context/AppStateContext';

const STATUS_TONES = {
  Submitted: 'sky',
  'Under Review': 'violet',
  Interviewing: 'emerald',
  Offer: 'emerald',
};

export function ApplicationsPage() {
  const { applications, updateApplicationStatus, withdrawApplication } = useAppState();
  const [statusTab, setStatusTab] = useState('All');
  const [query, setQuery] = useState('');

  const tabs = [
    { id: 'All', label: 'All', count: applications.length },
    {
      id: 'Submitted',
      label: 'Submitted',
      count: applications.filter((a) => a.status === 'Submitted').length,
    },
    {
      id: 'Under Review',
      label: 'Under Review',
      count: applications.filter((a) => a.status === 'Under Review').length,
    },
    {
      id: 'Interviewing',
      label: 'Interviewing',
      count: applications.filter((a) => a.status === 'Interviewing').length,
    },
  ];

  const filtered = applications.filter((a) => {
    if (statusTab !== 'All' && a.status !== statusTab) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        a.opportunityTitle.toLowerCase().includes(q) ||
        a.company.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const columns = [
    {
      key: 'role',
      header: 'Opportunity & Partner',
      render: (app) => (
        <div>
          <Link
            to={`/opportunities/${app.opportunityId}`}
            className="font-semibold text-[#F8FAFC] hover:text-[#38BDF8]"
          >
            {app.opportunityTitle}
          </Link>
          <p className="text-[11px] text-[#94A3B8] mt-0.5">
            {app.company} · Applied {app.appliedAt}
          </p>
        </div>
      ),
    },
    {
      key: 'match',
      header: 'Match',
      render: (app) => <Badge tone="emerald">{app.matchScore}%</Badge>,
    },
    {
      key: 'status',
      header: 'Stage',
      render: (app) => (
        <div className="space-y-1">
          <Badge tone={STATUS_TONES[app.status] || 'neutral'} dot>
            {app.status}
          </Badge>
          <p className="text-[11px] text-[#64748B] max-w-xs truncate">{app.nextStep}</p>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Manage',
      align: 'right',
      render: (app) => (
        <div className="inline-flex items-center gap-2">
          <select
            value={app.status}
            onChange={(e) => updateApplicationStatus(app.id, e.target.value)}
            aria-label="Update application stage"
            className="px-2.5 py-1.5 rounded-lg bg-[#0D1220] border border-slate-800 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#8B5CF6]"
          >
            <option value="Submitted">Submitted</option>
            <option value="Under Review">Under Review</option>
            <option value="Interviewing">Interviewing</option>
            <option value="Offer">Offer</option>
          </select>
          <Link to={`/opportunities/${app.opportunityId}`}>
            <Button variant="secondary" size="xs" iconRight={ArrowUpRight}>
              Detail
            </Button>
          </Link>
          <Button
            variant="danger"
            size="xs"
            icon={Trash2}
            onClick={() => withdrawApplication(app.id)}
          >
            Withdraw
          </Button>
        </div>
      ),
    },
  ];

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-800/80">
        <div>
          <span className="text-xs font-mono-num uppercase tracking-wider text-[#8B5CF6]">
            Pipeline Tracking
          </span>
          <h1 className="font-display text-2xl font-bold text-[#F8FAFC] mt-1">
            Application Management
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Track submitted collaboration sprints, interview stages, and attached SkillProof verifications.
          </p>
        </div>

        <Link to="/opportunities">
          <Button variant="primary" size="sm" iconRight={ArrowUpRight}>
            Browse Opportunities
          </Button>
        </Link>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <Tabs tabs={tabs} activeTab={statusTab} onChange={setStatusTab} />

        <div className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search company or role..."
            className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#0D1220] border border-slate-800 text-xs text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#8B5CF6]"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        emptyState={
          <EmptyState
            icon={ClipboardList}
            title="No applications in this status"
            description="Submit an application from Verified Industry Opportunities to track it here."
            action={
              <Link to="/opportunities">
                <Button variant="outline" size="sm" icon={CheckCircle2}>
                  Explore Opportunities
                </Button>
              </Link>
            }
          />
        }
      />
    </PageTransition>
  );
}
