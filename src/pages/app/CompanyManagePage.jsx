import React, { useState } from 'react';
import { Plus, Building2, Save, Users, CheckCircle2 } from 'lucide-react';
import { PageTransition } from '../../components/ui/PageTransition';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { InputField } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { useAppState } from '../../context/AppStateContext';

export function CompanyManagePage() {
  const { opportunities, createOpportunity, addToast } = useAppState();
  const [createOpen, setCreateOpen] = useState(false);

  const [companyInfo, setCompanyInfo] = useState({
    name: 'Meridian Systems (Preview Partner)',
    sector: 'Enterprise AI Infrastructure',
    hq: 'New York / San Francisco',
    website: 'https://meridian.example',
    mission:
      'Building deterministic observability and evaluation systems for enterprise AI workflows.',
  });

  const [newOpp, setNewOpp] = useState({
    title: '',
    type: 'Industry Sprint',
    domain: 'AI Engineering',
    location: 'Remote / Hybrid',
    duration: '10 Weeks',
    stipend: '$3,500 / mo',
    deadline: 'Feb 15, 2027',
    summary: '',
    skillsText: 'TypeScript & React, Python & FastAPI, System Design',
  });

  const handleSaveCompany = (e) => {
    e.preventDefault();
    addToast('Company partner profile saved (Preview)', 'success');
  };

  const handleCreateOpp = (e) => {
    e.preventDefault();
    if (!newOpp.title.trim()) return;
    createOpportunity({
      title: newOpp.title,
      company: companyInfo.name,
      companyType: companyInfo.sector,
      type: newOpp.type,
      domain: newOpp.domain,
      location: newOpp.location,
      duration: newOpp.duration,
      stipend: newOpp.stipend,
      deadline: newOpp.deadline,
      level: 'Junior / Senior',
      summary:
        newOpp.summary ||
        'Collaborate with engineering leads on production-grade verification deliverables.',
      skillsRequired: newOpp.skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setCreateOpen(false);
    setNewOpp({ ...newOpp, title: '', summary: '' });
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge tone="sky">Partner Management</Badge>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-2">
            Company Profile & Opportunity Management
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Configure organization details and publish verified collaboration sprints to the student marketplace.
          </p>
        </div>

        <Button variant="primary" size="sm" icon={Plus} onClick={() => setCreateOpen(true)}>
          Create Opportunity
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Company Profile Editor */}
        <Card className="lg:col-span-5 p-6">
          <CardHeader
            title="Organization Profile"
            subtitle="Displayed on all published sprints"
            action={<Building2 className="w-4 h-4 text-indigo-400" />}
          />
          <form onSubmit={handleSaveCompany} className="space-y-4">
            <InputField
              label="Company Name"
              value={companyInfo.name}
              onChange={(e) => setCompanyInfo({ ...companyInfo, name: e.target.value })}
            />
            <InputField
              label="Industry Sector"
              value={companyInfo.sector}
              onChange={(e) => setCompanyInfo({ ...companyInfo, sector: e.target.value })}
            />
            <InputField
              label="Headquarters"
              value={companyInfo.hq}
              onChange={(e) => setCompanyInfo({ ...companyInfo, hq: e.target.value })}
            />
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Engineering Overview
              </label>
              <textarea
                rows={3}
                value={companyInfo.mission}
                onChange={(e) => setCompanyInfo({ ...companyInfo, mission: e.target.value })}
                className="w-full rounded-xl bg-slate-950/70 border border-slate-800 p-3 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <Button type="submit" variant="secondary" size="sm" icon={Save}>
              Save Organization Details
            </Button>
          </form>
        </Card>

        {/* Active Listings Table */}
        <Card className="lg:col-span-7 p-6">
          <CardHeader
            title="Published Opportunities"
            subtitle={`${opportunities.length} active postings in marketplace`}
          />
          <div className="space-y-3">
            {opportunities.map((opp) => (
              <div
                key={opp.id}
                className="rounded-xl bg-slate-900/65 border border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Badge tone="emerald">Active</Badge>
                    <Badge tone="neutral">{opp.type}</Badge>
                    <span className="text-[11px] text-slate-500">Due {opp.deadline}</span>
                  </div>
                  <h4 className="text-sm font-semibold text-white mt-1.5">{opp.title}</h4>
                  <p className="text-xs text-slate-400">
                    {opp.location} · {opp.stipend}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="inline-flex items-center gap-1 text-xs font-mono-num text-slate-300">
                    <Users className="w-3.5 h-3.5 text-indigo-400" />
                    {opp.applicants} applicants
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Create Opportunity Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Publish New Industry Opportunity"
        subtitle="New listings immediately appear in the Student Collaboration marketplace."
      >
        <form onSubmit={handleCreateOpp} className="space-y-4">
          <InputField
            label="Opportunity Title"
            required
            value={newOpp.title}
            onChange={(e) => setNewOpp({ ...newOpp, title: e.target.value })}
            placeholder="e.g., Distributed Telemetry Engineering Sprint"
          />
          <div className="grid grid-cols-2 gap-3">
            <InputField
              label="Type"
              value={newOpp.type}
              onChange={(e) => setNewOpp({ ...newOpp, type: e.target.value })}
            />
            <InputField
              label="Domain"
              value={newOpp.domain}
              onChange={(e) => setNewOpp({ ...newOpp, domain: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <InputField
              label="Duration"
              value={newOpp.duration}
              onChange={(e) => setNewOpp({ ...newOpp, duration: e.target.value })}
            />
            <InputField
              label="Stipend"
              value={newOpp.stipend}
              onChange={(e) => setNewOpp({ ...newOpp, stipend: e.target.value })}
            />
            <InputField
              label="Deadline"
              value={newOpp.deadline}
              onChange={(e) => setNewOpp({ ...newOpp, deadline: e.target.value })}
            />
          </div>
          <InputField
            label="Required Skills (comma separated)"
            value={newOpp.skillsText}
            onChange={(e) => setNewOpp({ ...newOpp, skillsText: e.target.value })}
          />
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Scope Summary</label>
            <textarea
              rows={3}
              value={newOpp.summary}
              onChange={(e) => setNewOpp({ ...newOpp, summary: e.target.value })}
              placeholder="Describe the engineering problem and deliverables..."
              className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" icon={Plus}>
              Publish Opportunity
            </Button>
          </div>
        </form>
      </Modal>
    </PageTransition>
  );
}
