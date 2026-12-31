import React, { useState, useEffect } from 'react';
import {
  Mic,
  Play,
  RotateCcw,
  Lightbulb,
  CheckCircle2,
  Send,
  Award,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { PageTransition } from '../../components/ui/PageTransition';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Counter } from '../../components/ui/Counter';
import { SelectField } from '../../components/ui/Select';
import { ChartTooltip } from '../../components/charts/ChartTooltip';
import { INTERVIEW_QUESTION_BANK } from '../../data/mockData';
import { useAppState } from '../../context/AppStateContext';

const ROLES = Object.keys(INTERVIEW_QUESTION_BANK);

export function InterviewPrepPage() {
  const { addToast } = useAppState();
  const [selectedRole, setSelectedRole] = useState(ROLES[0]);
  const [sessionActive, setSessionActive] = useState(false);
  const [qIndex, setQIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [voiceInputActive, setVoiceInputActive] = useState(false);

  const questions = INTERVIEW_QUESTION_BANK[selectedRole] || [];
  const currentQuestion = questions[qIndex] || questions[0];

  useEffect(() => {
    if (!sessionActive || feedback) return;
    const t = setInterval(() => setSecondsElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [sessionActive, feedback]);

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const startSession = () => {
    setSessionActive(true);
    setQIndex(0);
    setAnswer('');
    setShowHint(false);
    setFeedback(null);
    setSecondsElapsed(0);
    addToast(`Started ${selectedRole} interview simulation`, 'info');
  };

  const handleEvaluateAnswer = (e) => {
    e.preventDefault();
    if (!answer.trim()) return;
    setEvaluating(true);
    setTimeout(() => {
      const lengthFactor = Math.min(18, Math.floor(answer.trim().split(/\s+/).length / 4));
      const base = 74 + lengthFactor;
      setFeedback({
        overall: Math.min(96, base),
        rubric: [
          { metric: 'Technical Depth', score: Math.min(97, base + 2) },
          { metric: 'Architecture Clarity', score: Math.min(95, base - 2) },
          { metric: 'Tradeoff Reasoning', score: Math.min(94, base) },
          { metric: 'Conciseness', score: Math.min(92, base - 4) },
        ],
        strengths:
          'Strong framing of asynchronous decoupling and measurable reliability constraints.',
        improvement:
          'Explicitly quantify failure-recovery SLAs and monitoring alert thresholds in your closing summary.',
      });
      setEvaluating(false);
      addToast('AI Interview rubric evaluation completed', 'success');
    }, 750);
  };

  const handleVoiceSimulate = () => {
    setVoiceInputActive(true);
    setTimeout(() => {
      setAnswer((prev) =>
        prev
          ? `${prev} Additionally, we sample 10% of production traces into an offline golden dataset evaluator to detect embedding drift without impacting p95 user latency.`
          : 'I would separate online serving from offline evaluation using an async event stream, keeping user response latency unaffected while continuously scoring groundedness and retrieval recall on sampled traces.'
      );
      setVoiceInputActive(false);
      addToast('Transcribed simulated voice answer', 'info');
    }, 800);
  };

  const nextQuestion = () => {
    if (qIndex < questions.length - 1) {
      setQIndex((i) => i + 1);
      setAnswer('');
      setShowHint(false);
      setFeedback(null);
      setSecondsElapsed(0);
    } else {
      setSessionActive(false);
      addToast('Completed all questions in this practice bank!', 'success');
    }
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-800/80">
        <div>
          <span className="text-xs font-mono-num uppercase tracking-wider text-[#38BDF8]">
            Module 05 · AI Interview Preparation
          </span>
          <h1 className="font-display text-2xl font-bold text-[#F8FAFC] mt-1">
            Role-Calibrated Interview Studio
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Practice system design, technical, and behavioral prompts with structured rubric scoring.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <SelectField
            ariaLabel="Select target interview role"
            value={selectedRole}
            onChange={(e) => {
              setSelectedRole(e.target.value);
              setSessionActive(false);
              setFeedback(null);
            }}
            options={ROLES}
            className="w-56"
          />
          <Button variant="primary" size="sm" icon={Play} onClick={startSession}>
            {sessionActive ? 'Restart' : 'Start Session'}
          </Button>
        </div>
      </div>

      {!sessionActive ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7 p-6 space-y-5">
            <CardHeader
              title={`${selectedRole} Question Bank`}
              subtitle={`${questions.length} calibrated prompts`}
              action={<Badge tone="violet">Rubric v2.4</Badge>}
            />
            <div className="divide-y divide-slate-800/70">
              {questions.map((q, idx) => (
                <div key={q.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num text-xs text-[#38BDF8]">Q{idx + 1}</span>
                    <Badge tone="neutral">{q.type}</Badge>
                    <Badge tone="sky">{q.difficulty}</Badge>
                  </div>
                  <p className="text-xs sm:text-sm text-[#F8FAFC] leading-relaxed">{q.question}</p>
                </div>
              ))}
            </div>
            <Button variant="primary" icon={Play} onClick={startSession}>
              Launch Mock Interview
            </Button>
          </Card>

          <Card className="lg:col-span-5 p-6 space-y-4">
            <CardHeader
              title="Historical Rubric Baseline"
              subtitle="Recent mock performance"
              action={<Award className="w-4 h-4 text-emerald-400" />}
            />
            <div className="rounded-lg bg-[#0D1220] border border-slate-800 p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#94A3B8]">Average Rubric Score</p>
                <p className="font-mono-num text-2xl font-bold text-[#F8FAFC] mt-1">82 / 100</p>
              </div>
              <Badge tone="emerald">+6 pts vs. last week</Badge>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[
                    { dim: 'Depth', score: 85 },
                    { dim: 'Clarity', score: 82 },
                    { dim: 'Tradeoffs', score: 79 },
                    { dim: 'STAR Fit', score: 84 },
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
                  <XAxis dataKey="dim" stroke="#64748B" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#64748B" fontSize={11} />
                  <Tooltip content={<ChartTooltip unit="%" />} />
                  <Bar dataKey="score" name="Rubric Score" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Badge tone="violet">
                  Question {qIndex + 1} / {questions.length}
                </Badge>
                <Badge tone="sky">{currentQuestion.type}</Badge>
                <Badge tone="neutral">{currentQuestion.difficulty}</Badge>
              </div>
              <span className="font-mono-num text-xs text-[#94A3B8] inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#38BDF8]" />
                {formatTimer(secondsElapsed)}
              </span>
            </div>

            <h2 className="font-display text-lg font-semibold text-[#F8FAFC] leading-snug">
              {currentQuestion.question}
            </h2>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs text-amber-300 hover:text-amber-200 cursor-pointer"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                {showHint ? 'Hide Hint' : 'Show Hint'}
              </button>

              <button
                type="button"
                onClick={handleVoiceSimulate}
                disabled={voiceInputActive}
                className="inline-flex items-center gap-1.5 text-xs text-[#38BDF8] hover:underline cursor-pointer"
              >
                <Mic className={`w-3.5 h-3.5 ${voiceInputActive ? 'animate-pulse text-rose-400' : ''}`} />
                {voiceInputActive ? 'Transcribing...' : 'Simulate Voice Input'}
              </button>
            </div>

            {showHint && (
              <div className="rounded-lg bg-amber-500/10 border border-amber-500/25 p-3.5 text-xs text-amber-200">
                <strong>Interviewer Focus:</strong> {currentQuestion.hint}
              </div>
            )}

            <form onSubmit={handleEvaluateAnswer} className="space-y-4">
              <textarea
                rows={7}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Structure your technical or STAR response here..."
                className="w-full rounded-lg bg-[#0D1220] border border-slate-800 p-4 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#8B5CF6]"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  icon={RotateCcw}
                  onClick={() => {
                    setAnswer('');
                    setFeedback(null);
                  }}
                >
                  Clear
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  icon={Send}
                  loading={evaluating}
                  disabled={!answer.trim()}
                >
                  {evaluating ? 'Evaluating...' : 'Submit for AI Feedback'}
                </Button>
              </div>
            </form>
          </Card>

          <Card className="lg:col-span-5 p-6 space-y-5">
            <CardHeader
              title="Live Rubric Scorecard"
              subtitle="Structured scoring & benchmark answer"
            />

            {!feedback ? (
              <div className="rounded-lg bg-[#0D1220] border border-slate-800 p-8 text-center space-y-2">
                <CheckCircle2 className="w-6 h-6 text-[#64748B] mx-auto" />
                <p className="text-sm font-medium text-[#F8FAFC]">Awaiting Submission</p>
                <p className="text-xs text-[#94A3B8]">
                  Submit a written or simulated voice answer to generate rubric scoring.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-lg bg-[#182235] border border-[#8B5CF6]/40 p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-[#94A3B8]">Rubric Score</p>
                    <p className="font-mono-num text-3xl font-bold text-[#F8FAFC] mt-0.5">
                      <Counter value={feedback.overall} suffix="/100" />
                    </p>
                  </div>
                  <Badge tone="emerald">Strong Signal</Badge>
                </div>

                <div className="space-y-2.5">
                  {feedback.rubric.map((r) => (
                    <div key={r.metric} className="flex items-center justify-between text-xs">
                      <span className="text-[#94A3B8]">{r.metric}</span>
                      <span className="font-mono-num font-semibold text-[#F8FAFC]">{r.score}%</span>
                    </div>
                  ))}
                </div>

                <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/25 p-3 text-xs text-emerald-200">
                  <strong>Strengths:</strong> {feedback.strengths}
                </div>

                <div className="rounded-lg bg-amber-500/10 border border-amber-500/25 p-3 text-xs text-amber-200">
                  <strong>Next Level:</strong> {feedback.improvement}
                </div>

                <div className="rounded-lg bg-[#0D1220] border border-slate-800 p-3 text-xs text-[#CBD5E1]">
                  <p className="text-[10px] uppercase tracking-wider text-[#64748B] mb-1">
                    Reference Benchmark
                  </p>
                  {currentQuestion.sampleStrongAnswer}
                </div>

                <Button variant="primary" className="w-full" onClick={nextQuestion}>
                  {qIndex < questions.length - 1 ? 'Next Question →' : 'Finish Track'}
                </Button>
              </div>
            )}
          </Card>
        </div>
      )}
    </PageTransition>
  );
}
