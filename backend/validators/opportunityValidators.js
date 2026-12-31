import { body } from 'express-validator';

export const createOpportunityValidator = [
  body('title').trim().isLength({ min: 4, max: 160 }).withMessage('Title must be 4–160 characters.'),
  body('description')
    .trim()
    .isLength({ min: 15, max: 3000 })
    .withMessage('Description must be at least 15 characters.'),
  body('requiredSkills')
    .isArray({ min: 1 })
    .withMessage('At least one required skill must be provided.'),
  body('type')
    .optional()
    .isIn([
      'Industry Sprint',
      'Paid Internship',
      'Capstone Project',
      'Co-Op Fellowship',
      'Research Collaboration',
      'Full-time Job', 'Part-time Job', 'Freelance Project',
    ])
    .withMessage('Invalid opportunity type.'),
  body('status')
    .optional()
    .isIn(['open', 'paused', 'closed'])
    .withMessage('Status must be open, paused, or closed.'),
];

export const updateOpportunityValidator = [
  body('title').optional().trim().isLength({ min: 4, max: 160 }),
  body('description').optional().trim().isLength({ min: 15, max: 3000 }),
  body('requiredSkills').optional().isArray({ min: 1 }),
  body('status').optional().isIn(['open', 'paused', 'closed']),
];

export const applyOpportunityValidator = [
  body('opportunityId').isMongoId().withMessage('Valid opportunityId is required.'),
  body('coverNote').optional().trim().isLength({ max: 2000 }),
  body('resumeLink').optional().trim().isLength({ max: 400 }),
];

export const updateApplicationStatusValidator = [
  body('status')
    .isIn(['Submitted', 'Under Review', 'Shortlisted', 'Interviewing', 'Offer', 'Selected', 'Rejected', 'Withdrawn'])
    .withMessage('Invalid application status.'),
];
