import { body } from 'express-validator';

export const skillGapValidator = [
  body('targetRole').trim().isLength({ min: 2, max: 100 }).withMessage('Target career role is required.'),
];

export const mentorChatValidator = [
  body('message').trim().isLength({ min: 1, max: 2000 }).withMessage('Message cannot be empty.'),
  body('personaId').optional().isIn(['architect', 'interviewer', 'recruiter']),
  body('conversationId').optional().isMongoId(),
];

export const interviewStartValidator = [
  body('targetRole').trim().isLength({ min: 2, max: 100 }).withMessage('Target role is required.'),
  body('interviewType').optional().isIn(['Mixed', 'Technical', 'System Design', 'Behavioral']),
];

export const interviewAnswerValidator = [
  body('sessionId').isMongoId().withMessage('Valid sessionId is required.'),
  body('question').trim().notEmpty().withMessage('Question text is required.'),
  body('answer').trim().isLength({ min: 5, max: 5000 }).withMessage('Answer must be at least 5 characters.'),
];

export const contactInquiryValidator = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name is required.'),
  body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required.'),
  body('subject').trim().isLength({ min: 3, max: 160 }).withMessage('Subject is required.'),
  body('message').trim().isLength({ min: 10, max: 2000 }).withMessage('Message must be at least 10 characters.'),
  body('preferredChannel').optional().isIn(['email', 'whatsapp', 'web_form']),
];
