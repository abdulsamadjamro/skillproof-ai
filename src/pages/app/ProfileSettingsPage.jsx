import React, { useState } from 'react';
import { ShieldCheck, Save, Bell, Lock, User } from 'lucide-react';
import { PageTransition } from '../../components/ui/PageTransition';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { InputField } from '../../components/ui/Input';
import { Tabs } from '../../components/ui/Tabs';
import { useAppState } from '../../context/AppStateContext';
import { STUDENT_SKILLS } from '../../data/mockData';

export function ProfileSettingsPage() {
  const { studentProfile, setStudentProfile, addToast } = useAppState();
  const [tab, setTab] = useState('profile');
  const [form, setForm] = useState({ ...studentProfile });
  const [prefs, setPrefs] = useState({
    opportunityAlerts: true,
    mentorDigest: true,
    publicProofProfile: true,
    shareWithUniversities: true,
  });

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setStudentProfile(form);
    addToast('Student profile updated (Frontend Preview State)', 'success');
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge tone="indigo">Account & Identity</Badge>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-2">
            Student Profile & Settings
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your public SkillProof portfolio, verified credentials, and notification controls.
          </p>
        </div>

        <Tabs
          activeTab={tab}
          onChange={setTab}
          tabs={[
            { id: 'profile', label: 'Profile', icon: User },
            { id: 'preferences', label: 'Preferences', icon: Bell },
            { id: 'security', label: 'Privacy & Security', icon: Lock },
          ]}
        />
      </div>

      {tab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-7 p-6">
            <CardHeader title="Identity & Career Target" subtitle="Visible to verified industry partners" />
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Full Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                <InputField
                  label="Academic Program"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="University"
                  value={form.university}
                  onChange={(e) => setForm({ ...form, university: e.target.value })}
                />
                <InputField
                  label="Target Role"
                  value={form.targetRole}
                  onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="GitHub Handle"
                  value={form.github}
                  onChange={(e) => setForm({ ...form, github: e.target.value })}
                />
                <InputField
                  label="LinkedIn URL"
                  value={form.linkedin}
                  onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Executive Summary
                </label>
                <textarea
                  rows={3}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="w-full rounded-xl bg-slate-950/70 border border-slate-800 p-3 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <Button type="submit" variant="primary" icon={Save}>
                Save Profile Changes
              </Button>
            </form>
          </Card>

          <Card className="lg:col-span-5 p-6 space-y-4">
            <CardHeader
              title="Verified Skill Badges"
              subtitle="Cryptographically audited competencies"
              action={<ShieldCheck className="w-4 h-4 text-emerald-400" />}
            />
            <div className="space-y-2.5">
              {STUDENT_SKILLS.map((sk) => (
                <div
                  key={sk.name}
                  className="rounded-xl bg-slate-900/70 border border-slate-800 p-3 flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-100">{sk.name}</p>
                    <p className="text-[11px] text-slate-400">{sk.proof}</p>
                  </div>
                  <Badge tone={sk.verified ? 'emerald' : 'amber'}>
                    {sk.verified ? `${sk.level}% Verified` : 'In Progress'}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === 'preferences' && (
        <Card className="p-6 max-w-2xl space-y-4">
          <CardHeader title="Notification & Signal Preferences" />
          {[
            {
              key: 'opportunityAlerts',
              title: 'High-Match Industry Sprint Alerts',
              desc: 'Notify when new opportunities exceed 85% verified skill alignment.',
            },
            {
              key: 'mentorDigest',
              title: 'Weekly AI Mentor Readiness Digest',
              desc: 'Receive prioritized weekly roadmap actions and interview rubric tips.',
            },
            {
              key: 'publicProofProfile',
              title: 'Discoverable Verified Portfolio',
              desc: 'Allow vetted partner companies to discover your verified skill graph.',
            },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-start justify-between gap-4 p-4 rounded-xl bg-slate-900/60 border border-slate-800 cursor-pointer"
            >
              <div>
                <p className="text-sm font-medium text-white">{item.title}</p>
                <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={prefs[item.key]}
                onChange={(e) => {
                  setPrefs({ ...prefs, [item.key]: e.target.checked });
                  addToast('Preference updated in preview', 'info');
                }}
                className="mt-1 rounded border-slate-700 bg-slate-950 text-indigo-500"
              />
            </label>
          ))}
        </Card>
      )}

      {tab === 'security' && (
        <Card className="p-6 max-w-2xl space-y-4">
          <CardHeader title="Security & Institutional Sharing" />
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-white">University Outcomes Telemetry</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Share anonymized readiness metrics with Demo Institute of Technology career center.
              </p>
            </div>
            <input
              type="checkbox"
              checked={prefs.shareWithUniversities}
              onChange={(e) => {
                setPrefs({ ...prefs, shareWithUniversities: e.target.checked });
                addToast('Privacy consent updated', 'info');
              }}
              className="rounded border-slate-700 bg-slate-950 text-indigo-500"
            />
          </div>
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-white">Multi-Factor Authentication (MFA)</p>
              <p className="text-xs text-slate-400 mt-0.5">Enforced via Part 2 identity service.</p>
            </div>
            <Badge tone="sky">Part 2 Ready</Badge>
          </div>
        </Card>
      )}
    </PageTransition>
  );
}
