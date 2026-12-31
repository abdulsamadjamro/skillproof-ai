import { ENV } from '../config/env.js';
import { getActiveAIProviderConfig } from '../config/aiProviders.js';

export class AIServiceError extends Error {
  constructor(message, { statusCode = 502, retryable = true, quotaExhausted = false } = {}) {
    super(message);
    this.name = 'AIServiceError';
    this.statusCode = statusCode;
    this.retryable = retryable;
    this.quotaExhausted = quotaExhausted;
  }
}

async function callGeminiNative({ baseUrl, model, apiKey, systemPrompt, userPrompt, jsonMode, timeoutMs }) {
  const endpoint = `${baseUrl.replace(/\/$/, '')}/models/${model}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.3,
          ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
        },
      }),
      signal: controller.signal,
    });

    if (response.status === 429) {
      throw new AIServiceError(
        'Google Gemini free-tier quota or rate limit reached (HTTP 429). Please retry shortly.',
        { statusCode: 429, retryable: true, quotaExhausted: true }
      );
    }

    if (!response.ok) {
      throw new AIServiceError(
        `Gemini API returned HTTP ${response.status}. Please retry shortly.`,
        { statusCode: response.status >= 500 ? 502 : 503, retryable: true }
      );
    }

    const data = await response.json();
    const content = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!content) {
      throw new AIServiceError('Gemini API returned an empty completion.', {
        statusCode: 502,
        retryable: true,
      });
    }
    return content;
  } catch (err) {
    if (err instanceof AIServiceError) throw err;
    throw new AIServiceError(
      err.name === 'AbortError'
        ? 'Gemini API request timed out. Please retry.'
        : `Gemini API connection failed: ${err.message}`,
      { statusCode: 503, retryable: true }
    );
  } finally {
    clearTimeout(timeout);
  }
}

async function callLiveChatCompletion({ systemPrompt, userPrompt, jsonMode = false }) {
  const cfg = getActiveAIProviderConfig();

  if (cfg.providerId === 'gemini') {
    return callGeminiNative({
      baseUrl: cfg.baseUrl,
      model: cfg.model,
      apiKey: ENV.aiApiKey,
      systemPrompt,
      userPrompt,
      jsonMode,
      timeoutMs: cfg.timeoutMs,
    });
  }

  const endpoint = `${cfg.baseUrl.replace(/\/$/, '')}/chat/completions`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), cfg.timeoutMs);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ENV.aiApiKey}`,
      },
      body: JSON.stringify({
        model: cfg.model,
        temperature: 0.3,
        ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
      signal: controller.signal,
    });

    if (response.status === 429) {
      throw new AIServiceError('AI provider rate limit exceeded (HTTP 429). Please retry shortly.', {
        statusCode: 429,
        retryable: true,
        quotaExhausted: true,
      });
    }

    if (!response.ok) {
      throw new AIServiceError(
        `Upstream AI provider returned HTTP ${response.status}. Please retry shortly.`,
        { statusCode: response.status >= 500 ? 502 : 503, retryable: true }
      );
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      throw new AIServiceError('Upstream AI provider returned an empty completion.', {
        statusCode: 502,
        retryable: true,
      });
    }
    return content;
  } catch (err) {
    if (err instanceof AIServiceError) throw err;
    throw new AIServiceError(
      err.name === 'AbortError'
        ? 'AI request timed out. Please retry.'
        : `AI provider connection failed: ${err.message}`,
      { statusCode: 503, retryable: true }
    );
  } finally {
    clearTimeout(timeout);
  }
}

export async function analyzeResumeWithAI({ resumeText, fileName, targetRole, userSkills = [] }) {
  if (ENV.aiApiKey) {
    const raw = await callLiveChatCompletion({
      jsonMode: true,
      systemPrompt:
        'You are SkillProof AI Resume Auditor. Return strict JSON with fields: overallScore (0-100), atsCompatibility (0-100), impactScore (0-100), skillDensity (0-100), clarityScore (0-100), percentile (string), extractedSkills ([{name, category, confidence, verified}]), recommendations ([{id, severity, section, issue, original, improved, impactGain}]).',
      userPrompt: `Target Role: ${targetRole}\nFile: ${fileName}\nVerified Skills: ${userSkills
        .map((s) => s.name)
        .join(', ')}\n\nResume Text:\n${resumeText.slice(0, 8000)}`,
    });
    const parsed = JSON.parse(raw);
    return { ...parsed, aiMode: 'live' };
  }

  // Documented Development Fallback when AI_API_KEY is not configured
  const lower = resumeText.toLowerCase();
  const knownCatalog = [
    { name: 'TypeScript', category: 'Language' },
    { name: 'React', category: 'Frontend' },
    { name: 'Node.js', category: 'Backend' },
    { name: 'Python', category: 'Language' },
    { name: 'FastAPI', category: 'Backend' },
    { name: 'MongoDB', category: 'Database' },
    { name: 'PostgreSQL', category: 'Database' },
    { name: 'Docker', category: 'DevOps' },
    { name: 'Kubernetes', category: 'Cloud' },
    { name: 'RAG / LLM', category: 'AI Systems' },
  ];

  const verifiedNames = new Set(userSkills.filter((s) => s.verified).map((s) => s.name.toLowerCase()));
  const detected = knownCatalog
    .filter((k) => lower.includes(k.name.toLowerCase().split(' ')[0]))
    .map((k) => ({
      name: k.name,
      category: k.category,
      confidence: 88,
      verified: Array.from(verifiedNames).some((v) => v.includes(k.name.toLowerCase())),
    }));

  const extractedSkills =
    detected.length > 0
      ? detected
      : [
          { name: 'TypeScript', category: 'Language', confidence: 90, verified: true },
          { name: 'React', category: 'Frontend', confidence: 88, verified: true },
          { name: 'Python / FastAPI', category: 'Backend', confidence: 84, verified: false },
        ];

  const hasMetrics = /\d+%|\d+ms|\$\d+/.test(resumeText);
  const overallScore = hasMetrics ? 87 : 79;

  return {
    overallScore,
    atsCompatibility: 91,
    impactScore: hasMetrics ? 84 : 72,
    skillDensity: Math.min(95, 70 + extractedSkills.length * 4),
    clarityScore: 85,
    percentile: `Demo Mode Benchmark for ${targetRole}`,
    extractedSkills,
    recommendations: [
      {
        id: 'rec_1',
        severity: 'high',
        section: 'Experience & Projects',
        issue: hasMetrics
          ? 'Expand tail-latency and scale context on secondary bullets.'
          : 'Add quantitative latency, throughput, or adoption metrics.',
        original: 'Built backend endpoints and frontend dashboard components.',
        improved:
          'Engineered RESTful Node.js/MongoDB endpoints and React telemetry views, cutting p95 query latency by 42% across 10k+ records.',
        impactGain: '+4 pts',
      },
      {
        id: 'rec_2',
        severity: 'medium',
        section: 'Verified Competencies',
        issue: 'Link SkillProof verification proofs beside unverified cloud skills.',
        original: 'Listed cloud & containerization tools without benchmark links.',
        improved:
          'Attach verified SkillProof audit URLs to Docker & CI/CD capabilities.',
        impactGain: '+3 pts',
      },
    ],
    aiMode: 'demo_fallback',
    demoNotice: 'Demo mode fallback active (AI_API_KEY not configured in backend/.env).',
  };
}

export async function generateSkillGapWithAI({ targetRole, userSkills = [] }) {
  if (ENV.aiApiKey) {
    const raw = await callLiveChatCompletion({
      jsonMode: true,
      systemPrompt:
        'You are SkillProof AI Career Architect. Return strict JSON: { targetRole, readinessScore (0-100), salaryBand, demandGrowth, skillsComparison: [{skill, current, required, delta}], roadmap: [{id, week, title, skill, effort, completed, outcome}] }.',
      userPrompt: `Target Role: ${targetRole}\nUser Skills: ${JSON.stringify(userSkills)}`,
    });
    const parsed = JSON.parse(raw);
    return { ...parsed, aiMode: 'live' };
  }

  const benchmarks = {
    'Full-Stack AI Engineer': {
      salaryBand: '$142k – $185k / Competitive Local',
      demandGrowth: '+38% YoY',
      targets: [
        { skill: 'TypeScript & React', required: 85 },
        { skill: 'Python & FastAPI', required: 85 },
        { skill: 'LLM Orchestration & RAG', required: 90 },
        { skill: 'System Design & Cloud', required: 85 },
        { skill: 'SQL & Data Modeling', required: 82 },
        { skill: 'CI/CD & Observability', required: 78 },
      ],
    },
    'Applied ML Systems Engineer': {
      salaryBand: '$155k – $205k / Competitive Local',
      demandGrowth: '+44% YoY',
      targets: [
        { skill: 'Python & FastAPI', required: 92 },
        { skill: 'LLM Orchestration & RAG', required: 94 },
        { skill: 'System Design & Cloud', required: 90 },
        { skill: 'SQL & Data Modeling', required: 85 },
        { skill: 'CI/CD & Observability', required: 86 },
      ],
    },
  };

  const preset = benchmarks[targetRole] || benchmarks['Full-Stack AI Engineer'];
  const skillsComparison = preset.targets.map((t) => {
    const match = userSkills.find((u) =>
      u.name.toLowerCase().includes(t.skill.toLowerCase().split(' ')[0])
    );
    const current = match ? match.level : 55;
    return {
      skill: t.skill,
      current,
      required: t.required,
      delta: current - t.required,
    };
  });

  const avgRatio =
    skillsComparison.reduce((acc, s) => acc + Math.min(1, s.current / s.required), 0) /
    skillsComparison.length;
  const readinessScore = Math.round(avgRatio * 100);

  const gaps = skillsComparison.filter((s) => s.delta < 0).sort((a, b) => a.delta - b.delta);
  const roadmap = (gaps.length > 0 ? gaps : skillsComparison.slice(0, 2)).slice(0, 3).map((g, i) => ({
    id: `rm_${Date.now()}_${i}`,
    week: `Weeks ${i * 2 + 1}–${i * 2 + 2}`,
    title: `Verified Architectural Proof: ${g.skill}`,
    skill: g.skill,
    effort: '8–10 hrs',
    completed: false,
    outcome: `Closes ${Math.abs(g.delta)} pt competency gap toward ${targetRole}`,
  }));

  return {
    targetRole,
    readinessScore,
    salaryBand: preset.salaryBand,
    demandGrowth: preset.demandGrowth,
    skillsComparison,
    roadmap,
    aiMode: 'demo_fallback',
    demoNotice: 'Demo mode fallback active (AI_API_KEY not configured in backend/.env).',
  };
}

export async function generateMentorReplyWithAI({ personaId, message, userProfile, history = [] }) {
  if (ENV.aiApiKey) {
    const reply = await callLiveChatCompletion({
      systemPrompt: `You are SkillProof AI Mentor (${personaId}). Be concise, structured, and grounded in the student's verified profile: ${JSON.stringify(
        {
          targetRole: userProfile?.targetRole,
          readinessScore: userProfile?.readinessScore,
          skills: userProfile?.verifiedSkills?.slice(0, 6),
        }
      )}.`,
      userPrompt: `Recent history:\n${history
        .slice(-4)
        .map((m) => `${m.sender}: ${m.text}`)
        .join('\n')}\n\nStudent Question: ${message}`,
    });
    return { reply, aiMode: 'live' };
  }

  const personaLabel =
    personaId === 'interviewer'
      ? 'Marcus Sterling (Principal Staff Coach)'
      : personaId === 'recruiter'
      ? 'Elena Vance (Executive Talent Strategist)'
      : 'Dr. Aria Chen (AI Career Architect)';

  return {
    reply: `[Demo Mode · ${personaLabel}]\n\nRegarding "${message.slice(0, 120)}":\n1. Your current readiness score is ${
      userProfile?.readinessScore ?? 78
    }/100 for ${userProfile?.targetRole || 'your target role'}.\n2. Focus on shipping one verifiable deliverable with measurable latency or accuracy benchmarks.\n3. Pair your updated resume bullets with a role-calibrated mock session in AI Interview Prep.`,
    aiMode: 'demo_fallback',
    demoNotice: 'Demo mode fallback active (AI_API_KEY not configured in backend/.env).',
  };
}

export async function generateInterviewQuestionsWithAI({ targetRole, interviewType }) {
  if (ENV.aiApiKey) {
    const raw = await callLiveChatCompletion({
      jsonMode: true,
      systemPrompt:
        'Generate 3 role-specific interview questions as JSON: { questions: [{ id, type, difficulty, question, hint }] }.',
      userPrompt: `Role: ${targetRole}, Interview Type: ${interviewType}`,
    });
    const parsed = JSON.parse(raw);
    return { questions: parsed.questions || [], aiMode: 'live' };
  }

  return {
    questions: [
      {
        id: 'q_1',
        type: interviewType === 'Mixed' ? 'System Design' : interviewType,
        difficulty: 'Senior-Track',
        question: `For a ${targetRole} role, how would you design a low-latency evaluation pipeline that monitors model drift without blocking live user traffic?`,
        hint: 'Discuss async trace queues, sampled golden-set checks, and p95 latency budgets.',
      },
      {
        id: 'q_2',
        type: 'Technical',
        difficulty: 'Core',
        question: `How do you enforce strict authentication, role-based access control, and tenant isolation in a multi-role SaaS API?`,
        hint: 'Cover JWT verification, least-privilege middleware, and query-level tenant filtering.',
      },
      {
        id: 'q_3',
        type: 'Behavioral',
        difficulty: 'Leadership',
        question: `Describe a time you resolved a technical disagreement using objective benchmarks rather than opinion.`,
        hint: 'Frame using STAR: Situation, Task, Action, quantifiable Result.',
      },
    ],
    aiMode: 'demo_fallback',
    demoNotice: 'Demo mode fallback active (AI_API_KEY not configured in backend/.env).',
  };
}

export async function evaluateInterviewAnswerWithAI({ targetRole, question, answer }) {
  if (ENV.aiApiKey) {
    const raw = await callLiveChatCompletion({
      jsonMode: true,
      systemPrompt:
        'Evaluate the candidate interview answer. Return strict JSON: { overallScore (0-100), rubric: [{metric, score}], strengths, improvement, sampleStrongAnswer }.',
      userPrompt: `Role: ${targetRole}\nQuestion: ${question}\nCandidate Answer: ${answer}`,
    });
    const parsed = JSON.parse(raw);
    return { ...parsed, aiMode: 'live' };
  }

  const wordCount = answer.trim().split(/\s+/).length;
  const overallScore = Math.min(94, 70 + Math.min(22, Math.floor(wordCount / 3)));

  return {
    overallScore,
    rubric: [
      { metric: 'Technical Depth', score: Math.min(96, overallScore + 2) },
      { metric: 'Architecture Clarity', score: Math.min(95, overallScore - 1) },
      { metric: 'Tradeoff Reasoning', score: Math.min(93, overallScore - 2) },
      { metric: 'Conciseness', score: Math.min(92, overallScore - 3) },
    ],
    strengths: 'Clear structural intent and direct alignment with production constraints.',
    improvement:
      'Add explicit failure-recovery bounds (timeouts, retries, and SLA thresholds) to strengthen senior-level signal.',
    sampleStrongAnswer:
      'Decouple synchronous user serving from asynchronous evaluation workers via durable queues, enforcing strict timeouts on the critical path while computing offline rubric and drift metrics.',
    aiMode: 'demo_fallback',
    demoNotice: 'Demo mode fallback active (AI_API_KEY not configured in backend/.env).',
  };
}

// Assessment generation/evaluation must never silently use demo fallback.
export async function requestAssessmentJson({systemPrompt,userPrompt}) {
  if(!getActiveAIProviderConfig().hasApiKey)throw new AIServiceError('AI provider is not configured.',{statusCode:503});
  const value=await callLiveChatCompletion({systemPrompt,userPrompt,jsonMode:true});
  try{const parsed=JSON.parse(value.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,''));if(!parsed||Array.isArray(parsed)||typeof parsed!=='object')throw Error('Bad JSON');return parsed}
  catch{throw new AIServiceError('The AI provider returned invalid JSON. Use the question bank or retry.',{statusCode:502})}
}
