import { Router } from 'express';
import multer from 'multer';
import {
  analyzeResume,
  getResumeHistory,
  analyzeSkillGap,
  getSkillGapHistory,
  toggleRoadmapMilestone,
  listMentorConversations,
  sendMentorMessage,
  startInterviewSession,
  submitInterviewAnswer,
  getInterviewHistory,
  getIndustryAnalytics,
} from '../controllers/aiFeaturesController.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { ENV } from '../config/env.js';
import { getActiveAIProviderConfig } from '../config/aiProviders.js';
import { sendError } from '../utils/apiResponse.js';
// Demo mode is test-only at the API layer. Real requests must never silently generate fake results.
function requireLiveAI(req, res, next) {
  if (ENV.nodeEnv !== 'test' && !getActiveAIProviderConfig().hasApiKey) {
    return sendError(res, 503, 'Live AI is not configured. Use the isolated demo sandbox or configure the AI provider.');
  }
  next();
}
import { handleValidation } from '../middleware/validate.js';
import {
  skillGapValidator,
  mentorChatValidator,
  interviewStartValidator,
  interviewAnswerValidator,
} from '../validators/featureValidators.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const router = Router();

// B. AI Resume Analyzer
router.post('/resume/analyze', protect, requireLiveAI, upload.single('resume'), analyzeResume);
router.get('/resume/history', protect, getResumeHistory);

// C. AI Career & Skill Gap Analyzer
router.post('/skill-gap/analyze', protect, requireLiveAI, skillGapValidator, handleValidation, analyzeSkillGap);
router.get('/skill-gap/history', protect, getSkillGapHistory);
router.patch('/skill-gap/:reportId/milestones/:milestoneId', protect, toggleRoadmapMilestone);

// D. AI Mentors & Voice Assistant
router.get('/mentor/conversations', protect, listMentorConversations);
router.post('/mentor/chat', protect, requireLiveAI, mentorChatValidator, handleValidation, sendMentorMessage);

// E. AI Interview Preparation
router.post(
  '/interview/start',
  protect,
  requireLiveAI,
  interviewStartValidator,
  handleValidation,
  startInterviewSession
);
router.post(
  '/interview/answer',
  protect,
  requireLiveAI,
  interviewAnswerValidator,
  handleValidation,
  submitInterviewAnswer
);
router.get('/interview/history', protect, getInterviewHistory);

// F. Industry Skill Demand Analytics (public preview telemetry + authenticated)
router.get('/analytics/demand', optionalAuth, getIndustryAnalytics);

export default router;
