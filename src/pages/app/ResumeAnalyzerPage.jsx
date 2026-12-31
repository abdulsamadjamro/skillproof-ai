import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
  Wand2,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { PageTransition } from '../../components/ui/PageTransition';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Counter } from '../../components/ui/Counter';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { RESUME_ANALYSIS_PRESET } from '../../data/mockData';
import { useAppState } from '../../context/AppStateContext';

const ANALYSIS_STAGES = [
  'Parsing PDF/DOCX structure & ATS tokenization...',
  'Extracting technical entities & competency claims...',
  'Cross-referencing verified SkillProof portfolio artifacts...',
  'Computing impact quantification & role percentile...',
];

export function ResumeAnalyzerPage() {
  const { addToast } = useAppState();
  const fileInputRef = useRef(null);

  const [fileName, setFileName] = useState(RESUME_ANALYSIS_PRESET.fileName);
  const [analyzing, setAnalyzing] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [appliedRecs, setAppliedRecs] = useState([]);

  const bonusPoints = appliedRecs.length * 3;
  const effectiveScore = Math.min(99, RESUME_ANALYSIS_PRESET.overallScore + bonusPoints);

  const triggerAnalysis = (name) => {
    setFileName(name);
    setAnalyzing(true);
    setStageIndex(0);
    setAppliedRecs([]);

    let step = 0;
    const timer = setInterval(() => {
      step += 1;
      if (step < ANALYSIS_STAGES.length) {
        setStageIndex(step);
      } else {
        clearInterval(timer);
        setAnalyzing(false);
        addToast(`Completed AI audit for ${name}`, 'success');
      }
    }, 450);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) triggerAnalysis(file.name);
  };

  const toggleApplySuggestion = (recId) => {
    setAppliedRecs((prev) => {
      const exists = prev.includes(recId);
      addToast(
        exists ? 'Reverted rewrite preview' : 'Applied AI rewrite suggestion to preview score',
        exists ? 'info' : 'success'
      );
      return exists ? prev.filter((id) => id !== recId) : [...prev, recId];
    });
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-800/80">
        <div>
          <span className="text-xs font-mono-num uppercase tracking-wider text-[#8B5CF6]">
            Module 02 · AI Resume Analyzer
          </span>
          <h1 className="font-display text-2xl font-bold text-[#F8FAFC] mt-1">
            Document Audit & Rewrite Studio
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Upload a PDF or DOCX resume to audit ATS compatibility, extracted competencies, and bullet impact.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt,.md"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            variant="secondary"
            size="sm"
            icon={RefreshCw}
            onClick={() => triggerAnalysis('Aarav_Mehta_AI_Engineer_v4.3.pdf')}
          >
            Re-run Audit
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={UploadCloud}
            onClick={() => fileInputRef.current?.click()}
          >
            Upload PDF / DOCX
          </Button>
        </div>
      </div>

      {/* Document Bar */}
      <div className="rounded-xl border border-slate-800 bg-[#0D1220] p-4 sm:p-5">
        {analyzing ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-2 text-[#C4B5FD] font-medium">
                <Sparkles className="w-4 h-4 animate-pulse" />
                Auditing <span className="font-mono-num text-[#F8FAFC]">{fileName}</span>
              </span>
              <span className="font-mono-num text-[#94A3B8]">
                Stage {stageIndex + 1} / {ANALYSIS_STAGES.length}
              </span>
            </div>
            <ProgressBar value={((stageIndex + 1) / ANALYSIS_STAGES.length) * 100} tone="violet" />
            <p className="text-xs text-[#94A3B8]">{ANALYSIS_STAGES[stageIndex]}</p>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-[#182235] border border-slate-700/70 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-[#38BDF8]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-[#F8FAFC] font-mono-num">{fileName}</p>
                  <Badge tone="emerald">Audit Complete</Badge>
                </div>
                <p className="text-xs text-[#94A3B8] mt-0.5">
                  Calibrated for Full-Stack AI Engineer · {RESUME_ANALYSIS_PRESET.percentile}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-xs text-[#38BDF8] hover:underline font-medium cursor-pointer"
            >
              Replace document →
            </button>
          </div>
        )}
      </div>

      {/* Split-Pane Studio: Left Score & Extracted Skills | Right Rewrite Diffs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-5">
          <Card className="p-5 space-y-5">
            <div>
              <p className="text-xs text-[#94A3B8]">Overall Resume Score</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono-num text-4xl font-bold text-[#F8FAFC]">
                  <Counter value={effectiveScore} />
                </span>
                <span className="text-xs text-[#64748B]">/ 100</span>
                {appliedRecs.length > 0 && (
                  <Badge tone="emerald" className="ml-auto">
                    +{bonusPoints} pts
                  </Badge>
                )}
              </div>
              <ProgressBar value={effectiveScore} tone="violet" height="h-2" className="mt-3" />
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-800">
              {[
                { label: 'ATS Compatibility', val: RESUME_ANALYSIS_PRESET.atsCompatibility },
                { label: 'Impact Density', val: Math.min(99, RESUME_ANALYSIS_PRESET.impactScore + bonusPoints) },
                { label: 'Skill Depth', val: RESUME_ANALYSIS_PRESET.skillDensity },
                { label: 'Clarity Index', val: RESUME_ANALYSIS_PRESET.clarityScore },
              ].map((m) => (
                <div key={m.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#94A3B8]">{m.label}</span>
                    <span className="font-mono-num text-[#F8FAFC] font-medium">{m.val}%</span>
                  </div>
                  <ProgressBar value={m.val} tone="sky" />
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <CardHeader
              title="Extracted Skills"
              subtitle="Cross-checked with SkillProof"
              action={<Badge tone="blue">{RESUME_ANALYSIS_PRESET.extractedSkills.length}</Badge>}
            />
            <div className="divide-y divide-slate-800/70">
              {RESUME_ANALYSIS_PRESET.extractedSkills.map((sk) => (
                <div key={sk.name} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {sk.verified ? (
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                    )}
                    <div>
                      <p className="text-xs font-medium text-[#F8FAFC]">{sk.name}</p>
                      <p className="text-[10px] text-[#64748B]">{sk.category}</p>
                    </div>
                  </div>
                  <span className="font-mono-num text-xs text-[#94A3B8]">{sk.confidence}%</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                AI Improvement Diff Inspector
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Apply suggested bullet upgrades to preview score lift
              </p>
            </div>
            <Wand2 className="w-4 h-4 text-[#8B5CF6]" />
          </div>

          {RESUME_ANALYSIS_PRESET.recommendations.map((rec) => {
            const isApplied = appliedRecs.includes(rec.id);
            return (
              <motion.div
                key={rec.id}
                layout
                className={`rounded-xl border p-5 transition-colors ${
                  isApplied
                    ? 'bg-emerald-950/15 border-emerald-500/35'
                    : 'bg-[#111827] border-slate-800'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      tone={
                        rec.severity === 'high' ? 'rose' : rec.severity === 'medium' ? 'amber' : 'sky'
                      }
                    >
                      {rec.severity.toUpperCase()}
                    </Badge>
                    <span className="text-xs font-semibold text-[#F8FAFC]">{rec.section}</span>
                    <span className="font-mono-num text-[11px] text-emerald-400">{rec.impactGain}</span>
                  </div>

                  <Button
                    variant={isApplied ? 'secondary' : 'outline'}
                    size="xs"
                    icon={isApplied ? CheckCircle2 : Sparkles}
                    onClick={() => toggleApplySuggestion(rec.id)}
                  >
                    {isApplied ? 'Applied' : 'Apply Suggestion'}
                  </Button>
                </div>

                <p className="text-xs text-[#94A3B8] mb-3">{rec.issue}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg bg-[#0D1220] border border-slate-800 p-3.5">
                    <p className="text-[10px] uppercase tracking-wider text-[#64748B] mb-1">
                      Original
                    </p>
                    <p className="text-[#94A3B8] leading-relaxed">{rec.original}</p>
                  </div>
                  <div className="rounded-lg bg-[#0D1220] border border-[#8B5CF6]/35 p-3.5">
                    <p className="text-[10px] uppercase tracking-wider text-[#38BDF8] mb-1">
                      Suggested Rewrite
                    </p>
                    <p className="text-[#F8FAFC] leading-relaxed">{rec.improved}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </PageTransition>
  );
}
