import { ResumeAnalysis } from '../models/ResumeAnalysis.js';
import { SkillGapReport } from '../models/SkillGapReport.js';
import { MentorConversation } from '../models/MentorConversation.js';
import { InterviewSession } from '../models/InterviewSession.js';
import { SkillDemandRecord } from '../models/SkillDemandRecord.js';
import { Subscription } from '../models/Subscription.js';
import {
  AIServiceError,
  analyzeResumeWithAI,
  generateSkillGapWithAI,
  generateMentorReplyWithAI,
  generateInterviewQuestionsWithAI,
  evaluateInterviewAnswerWithAI,
} from '../services/aiService.js';
import { extractResumeText, validateResumeFile } from '../services/resumeParser.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

async function consumeAiCredit(userId, usageField) {
  const inc = { aiCreditsBalance: -1, aiCreditsUsedThisMonth: 1 };
  if (usageField && ['resumeAudits','skillGapReports','mentorMessages','interviewSessions'].includes(usageField)) {
    inc['usageThisMonth.' + usageField] = 1;
  }
  const sub = await Subscription.findOneAndUpdate(
    { userId, aiCreditsBalance: { $gt: 0 } },
    { $inc: inc },
    { new: true }
  );
  if (!sub) return { insufficient: true, balance: 0 };
  return { insufficient: false, balance: sub.aiCreditsBalance };
}

function handleAiError(res, err, next) {
  if (err instanceof AIServiceError) {
    return res.status(err.statusCode).json({
      success: false,
      retryable: err.retryable,
      error: err.message,
    });
  }
  return next(err);
}

// B. AI Resume Analyzer
export async function analyzeResume(req, res, next) {
  try {
    const targetRole = req.body?.targetRole || req.user.profile?.targetRole || 'Full-Stack AI Engineer';
    let fileName = req.body?.fileName || 'Resume_Text_Input.txt';
    let resumeText = req.body?.resumeText || '';

    if (req.file) {
      const check = validateResumeFile(req.file);
      if (!check.valid) return sendError(res, 400, check.reason);
      fileName = req.file.originalname;
      resumeText = await extractResumeText(req.file);
    }

    if (!resumeText || resumeText.trim().length < 20) {
      return sendError(
        res,
        400,
        'Provide a readable resume file (.pdf, .txt, .md) or at least 20 characters of resume text.'
      );
    }

    const creditCheck = await consumeAiCredit(req.user._id, 'resumeAudits');
    if (creditCheck?.insufficient) {
      return sendError(res, 403, 'Insufficient AI credits. Purchase a credit pack or upgrade plan.');
    }

    const aiResult = await analyzeResumeWithAI({
      resumeText,
      fileName,
      targetRole,
      userSkills: req.user.profile?.verifiedSkills || [],
    });

    const record = await ResumeAnalysis.create({
      userId: req.user._id,
      fileName,
      targetRole,
      overallScore: aiResult.overallScore,
      atsCompatibility: aiResult.atsCompatibility,
      impactScore: aiResult.impactScore,
      skillDensity: aiResult.skillDensity,
      clarityScore: aiResult.clarityScore,
      percentile: aiResult.percentile,
      extractedTextPreview: resumeText.slice(0, 400),
      extractedSkills: aiResult.extractedSkills,
      recommendations: aiResult.recommendations,
      aiMode: aiResult.aiMode,
    });

    return sendSuccess(
      res,
      201,
      {
        analysis: record,
        demoNotice: aiResult.demoNotice || null,
        remainingAiCredits: creditCheck?.balance ?? null,
      },
      'Resume analysis completed.'
    );
  } catch (err) {
    return handleAiError(res, err, next);
  }
}

export async function getResumeHistory(req, res, next) {
  try {
    const items = await ResumeAnalysis.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10);
    return sendSuccess(res, 200, items);
  } catch (err) {
    return next(err);
  }
}

// C. AI Career & Skill Gap Analyzer
export async function analyzeSkillGap(req, res, next) {
  try {
    const { targetRole } = req.body;
    const creditCheck = await consumeAiCredit(req.user._id, 'skillGapReports');
    if (creditCheck?.insufficient) {
      return sendError(res, 403, 'Insufficient AI credits.');
    }

    const aiResult = await generateSkillGapWithAI({
      targetRole,
      userSkills: req.user.profile?.verifiedSkills || [],
    });

    const report = await SkillGapReport.create({
      userId: req.user._id,
      targetRole: aiResult.targetRole,
      readinessScore: aiResult.readinessScore,
      salaryBand: aiResult.salaryBand,
      demandGrowth: aiResult.demandGrowth,
      skillsComparison: aiResult.skillsComparison,
      roadmap: aiResult.roadmap,
      aiMode: aiResult.aiMode,
    });

    return sendSuccess(
      res,
      201,
      {
        report,
        demoNotice: aiResult.demoNotice || null,
        remainingAiCredits: creditCheck?.balance ?? null,
      },
      'Skill-gap report generated.'
    );
  } catch (err) {
    return handleAiError(res, err, next);
  }
}

export async function getSkillGapHistory(req, res, next) {
  try {
    const reports = await SkillGapReport.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10);
    return sendSuccess(res, 200, reports);
  } catch (err) {
    return next(err);
  }
}

export async function toggleRoadmapMilestone(req, res, next) {
  try {
    const { reportId, milestoneId } = req.params;
    const report = await SkillGapReport.findOne({ _id: reportId, userId: req.user._id });
    if (!report) return sendError(res, 404, 'Skill-gap report not found.');

    const milestone = report.roadmap.find((m) => m.id === milestoneId);
    if (!milestone) return sendError(res, 404, 'Roadmap milestone not found.');

    milestone.completed = !milestone.completed;
    await report.save();

    return sendSuccess(res, 200, report, 'Milestone status updated.');
  } catch (err) {
    return next(err);
  }
}

// D. AI Mentors & Voice Assistant
export async function listMentorConversations(req, res, next) {
  try {
    const convs = await MentorConversation.find({ userId: req.user._id }).sort({ updatedAt: -1 });
    return sendSuccess(res, 200, convs);
  } catch (err) {
    return next(err);
  }
}

export async function sendMentorMessage(req, res, next) {
  try {
    const { conversationId, personaId = 'architect', message } = req.body;
    const creditCheck = await consumeAiCredit(req.user._id, 'mentorMessages');
    if (creditCheck?.insufficient) {
      return sendError(res, 403, 'Insufficient AI credits.');
    }

    let conv = null;
    if (conversationId) {
      conv = await MentorConversation.findOne({ _id: conversationId, userId: req.user._id });
      if (!conv) return sendError(res, 404, 'Conversation not found.');
    } else {
      conv = new MentorConversation({
        userId: req.user._id,
        personaId,
        title: message.slice(0, 60),
        messages: [],
      });
    }

    const aiRes = await generateMentorReplyWithAI({
      personaId: conv.personaId,
      message,
      userProfile: req.user.profile,
      history: conv.messages,
    });

    conv.messages.push({ sender: 'user', text: message, aiMode: 'user_input' });
    conv.messages.push({ sender: 'assistant', text: aiRes.reply, aiMode: aiRes.aiMode });
    await conv.save();

    return sendSuccess(
      res,
      200,
      {
        conversation: conv,
        reply: aiRes.reply,
        aiMode: aiRes.aiMode,
        demoNotice: aiRes.demoNotice || null,
        remainingAiCredits: creditCheck?.balance ?? null,
      },
      'Mentor reply generated.'
    );
  } catch (err) {
    return handleAiError(res, err, next);
  }
}

// E. AI Interview Preparation
export async function startInterviewSession(req, res, next) {
  try {
    const { targetRole, interviewType = 'Mixed' } = req.body;
    const creditCheck = await consumeAiCredit(req.user._id, 'interviewSessions');
    if (creditCheck.insufficient) return sendError(res, 403, 'Insufficient AI credits.');
    const aiRes = await generateInterviewQuestionsWithAI({ targetRole, interviewType });

    const session = await InterviewSession.create({
      userId: req.user._id,
      targetRole,
      interviewType,
      entries: [],
      status: 'in_progress',
    });

    return sendSuccess(
      res,
      201,
      {
        session,
        questions: aiRes.questions,
        aiMode: aiRes.aiMode,
        demoNotice: aiRes.demoNotice || null,
      },
      'Interview session initialized.'
    );
  } catch (err) {
    return handleAiError(res, err, next);
  }
}

export async function submitInterviewAnswer(req, res, next) {
  try {
    const { sessionId, question, questionType = 'Technical', difficulty = 'Core', answer } = req.body;
    const session = await InterviewSession.findOne({ _id: sessionId, userId: req.user._id });
    if (!session) return sendError(res, 404, 'Interview session not found.');

    const creditCheck = await consumeAiCredit(req.user._id, 'interviewSessions');
    if (creditCheck?.insufficient) {
      return sendError(res, 403, 'Insufficient AI credits.');
    }

    const evalRes = await evaluateInterviewAnswerWithAI({
      targetRole: session.targetRole,
      question,
      answer,
    });

    session.entries.push({
      question,
      questionType,
      difficulty,
      answer,
      overallScore: evalRes.overallScore,
      rubric: evalRes.rubric,
      strengths: evalRes.strengths,
      improvement: evalRes.improvement,
      sampleStrongAnswer: evalRes.sampleStrongAnswer,
      aiMode: evalRes.aiMode,
    });

    const total = session.entries.reduce((acc, e) => acc + (e.overallScore || 0), 0);
    session.averageScore = Math.round(total / session.entries.length);
    if (session.entries.length >= 3) session.status = 'completed';
    await session.save();

    return sendSuccess(
      res,
      200,
      {
        session,
        latestEvaluation: session.entries[session.entries.length - 1],
        demoNotice: evalRes.demoNotice || null,
        remainingAiCredits: creditCheck?.balance ?? null,
      },
      'Interview answer evaluated.'
    );
  } catch (err) {
    return handleAiError(res, err, next);
  }
}

export async function getInterviewHistory(req, res, next) {
  try {
    const sessions = await InterviewSession.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10);
    return sendSuccess(res, 200, sessions);
  } catch (err) {
    return next(err);
  }
}

// F. Industry Skill Demand Analytics
export async function getIndustryAnalytics(req, res, next) {
  try {
    const { region, sector, dataSource } = req.query;
    const filter = {};
    if (region && region !== 'All') filter.region = region;
    if (sector && sector !== 'All' && sector !== 'All Tech') filter.sector = sector;
    if (dataSource && ['seeded_demo', 'verified_research'].includes(dataSource)) {
      filter.dataSource = dataSource;
    }

    const records = await SkillDemandRecord.find(filter).sort({ quarter: 1, yoyGrowth: -1 });
    const seededCount = records.filter((r) => r.dataSource === 'seeded_demo').length;
    const verifiedCount = records.filter((r) => r.dataSource === 'verified_research').length;

    return sendSuccess(
      res,
      200,
      {
        records,
        dataSourceSummary: {
          seededDemoRecords: seededCount,
          verifiedResearchRecords: verifiedCount,
          disclosure:
            verifiedCount === 0
              ? 'All current analytics records are seeded demonstration data (dataSource: "seeded_demo").'
              : 'Dataset includes both seeded demonstration records and verified market research records.',
        },
      },
      'Industry skill demand analytics retrieved.'
    );
  } catch (err) {
    return next(err);
  }
}
