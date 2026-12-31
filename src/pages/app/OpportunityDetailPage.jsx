import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  MapPin,
  Clock,
  Calendar,
  ShieldCheck,
  Users,
  Send,
} from 'lucide-react';
import { PageTransition } from '../../components/ui/PageTransition';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Modal } from '../../components/ui/Modal';
import { useAppState } from '../../context/AppStateContext';

export function OpportunityDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    opportunities,
    savedOpportunityIds,
    toggleSaveOpportunity,
    applications,
    applyToOpportunity,
  } = useAppState();

  const opp = opportunities.find((o) => o.id === id) || opportunities[0];
  const isSaved = savedOpportunityIds.includes(opp.id);
  const existingApp = applications.find((a) => a.opportunityId === opp.id);

  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [coverNote, setCoverNote] = useState(
    'Attaching my verified TypeScript/FastAPI benchmarks and Resume v4.2. Excited to contribute to your evaluation pipeline deliverables.'
  );
  const [attachResume, setAttachResume] = useState(true);
  const [attachSkillGraph, setAttachSkillGraph] = useState(true);

  const handleSubmitApplication = (e) => {
    e.preventDefault();
    const ok = applyToOpportunity(opp, coverNote);
    if (ok) {
      setApplyModalOpen(false);
    }
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/opportunities"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Opportunities
        </Link>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={Bookmark}
            onClick={() => toggleSaveOpportunity(opp.id)}
          >
            {isSaved ? 'Saved' : 'Save'}
          </Button>
          {existingApp ? (
            <Button variant="outline" size="sm" onClick={() => navigate('/applications')}>
              Status: {existingApp.status}
            </Button>
          ) : (
            <Button variant="primary" size="sm" icon={Send} onClick={() => setApplyModalOpen(true)}>
              Apply with Verified Proof
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Opportunity Details */}
        <div className="lg:col-span-8 space-y-5">
          <Card className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <Badge tone="emerald">{opp.matchScore}% Verified Match</Badge>
              <Badge tone="violet">{opp.type}</Badge>
              <Badge tone="neutral">{opp.domain}</Badge>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">{opp.title}</h1>
            <p className="text-sm text-indigo-300 mt-1">
              {opp.company} · <span className="text-slate-400">{opp.companyType}</span>
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800 text-xs">
              <div>
                <p className="text-slate-500 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> Location
                </p>
                <p className="text-slate-200 font-medium mt-1">{opp.location}</p>
              </div>
              <div>
                <p className="text-slate-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Duration
                </p>
                <p className="text-slate-200 font-medium mt-1">{opp.duration}</p>
              </div>
              <div>
                <p className="text-slate-500 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Deadline
                </p>
                <p className="text-slate-200 font-medium mt-1">{opp.deadline}</p>
              </div>
              <div>
                <p className="text-slate-500 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> Compensation
                </p>
                <p className="font-mono-num text-emerald-300 font-semibold mt-1">{opp.stipend}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <CardHeader title="Collaboration Scope & Summary" />
            <p className="text-sm text-slate-300 leading-relaxed">{opp.summary}</p>

            <h4 className="font-display text-sm font-semibold text-white mt-6 mb-3">
              Key Technical Deliverables
            </h4>
            <ul className="space-y-2.5">
              {opp.deliverables.map((del) => (
                <li key={del} className="flex items-start gap-2.5 text-sm text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <span>{del}</span>
                </li>
              ))}
            </ul>

            <h4 className="font-display text-sm font-semibold text-white mt-6 mb-3">
              Verified Competency Requirements
            </h4>
            <div className="flex flex-wrap gap-2">
              {opp.skillsRequired.map((s) => (
                <span
                  key={s}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200"
                >
                  {s}
                </span>
              ))}
            </div>
          </Card>
        </div>

        {/* Match Signal Breakdown Sidebar */}
        <div className="lg:col-span-4 space-y-5">
          <Card className="p-6">
            <CardHeader
              title="AI Match Breakdown"
              subtitle="Calibrated against your SkillProof graph"
              action={<ShieldCheck className="w-4 h-4 text-emerald-400" />}
            />
            <div className="space-y-4">
              {opp.matchBreakdown.map((item) => (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300">{item.label}</span>
                    <span className="font-mono-num text-white font-semibold">{item.score}%</span>
                  </div>
                  <ProgressBar value={item.score} tone="indigo" />
                </div>
              ))}
            </div>
            <div className="mt-6 pt-4 border-t border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Current Applicants</span>
                <span className="font-mono-num text-slate-200">{opp.applicants}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Target Level</span>
                <span className="text-slate-200">{opp.level}</span>
              </div>
              {existingApp ? (
                <Button
                  variant="secondary"
                  className="w-full mt-2"
                  onClick={() => navigate('/applications')}
                >
                  View Submitted Application
                </Button>
              ) : (
                <Button
                  variant="primary"
                  className="w-full mt-2"
                  icon={Send}
                  onClick={() => setApplyModalOpen(true)}
                >
                  Submit Application
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Application Interface Modal */}
      <Modal
        open={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        title={`Apply to ${opp.company}`}
        subtitle={opp.title}
      >
        <form onSubmit={handleSubmitApplication} className="space-y-4">
          <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5 space-y-2.5">
            <p className="text-xs font-medium text-slate-200">Verified Attachments</p>
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={attachSkillGraph}
                onChange={(e) => setAttachSkillGraph(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-indigo-500"
              />
              Attach Cryptographic SkillProof Matrix ({opp.matchScore}% Fit)
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={attachResume}
                onChange={(e) => setAttachResume(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-indigo-500"
              />
              Attach Audited Resume v4.2 (ATS Score: 93%)
            </label>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Engineering Pitch / Cover Note
            </label>
            <textarea
              rows={4}
              required
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setApplyModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" icon={Send}>
              Confirm & Submit
            </Button>
          </div>
        </form>
      </Modal>
    </PageTransition>
  );
}
