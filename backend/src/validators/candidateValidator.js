import { body, param } from 'express-validator';
import { CANDIDATE_SOURCES, CANDIDATE_STATUSES } from '../models/Candidate.js';

const optionalUrl = (field, label) =>
  body(field)
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage(`${label} must be a valid URL starting with http:// or https://.`);

export const candidateIdValidator = [
  param('id').isMongoId().withMessage('Invalid candidate ID.')
];

export const createCandidateValidator = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Candidate name must be 2–120 characters.'),
  body('email').trim().isEmail().withMessage('Valid email address is required.').normalizeEmail(),
  body('phone').trim().isLength({ min: 7, max: 30 }).withMessage('Valid phone number is required.'),
  body('location').trim().isLength({ min: 2, max: 100 }).withMessage('Current location is required.'),
  optionalUrl('linkedinUrl', 'LinkedIn URL'),
  optionalUrl('portfolioUrl', 'Portfolio URL'),
  body('experience').isFloat({ min: 0, max: 50 }).withMessage('Total experience must be between 0 and 50 years.'),
  body('currentCompany').trim().isLength({ min: 1, max: 120 }).withMessage('Current company is required.'),
  body('currentDesignation').trim().isLength({ min: 2, max: 120 }).withMessage('Current designation is required.'),
  body('roleApplied').optional().trim().isLength({ max: 120 }),
  body('currentCTC').isFloat({ min: 0, max: 500 }).withMessage('Current CTC must be a valid number in LPA.'),
  body('expectedCTC').optional({ values: 'falsy' }).isFloat({ min: 0, max: 600 }).withMessage('Expected CTC must be a valid number in LPA.'),
  body('tenure').isFloat({ min: 0, max: 40 }).withMessage('Current company tenure must be between 0 and 40 years.'),
  body('noticePeriod').optional().trim().isLength({ max: 60 }),
  body('reasonForChange').trim().isLength({ min: 3, max: 500 }).withMessage('Reason for job change is required.'),
  body('skills').optional().isArray().withMessage('Skills must be an array of strings.'),
  body('education').optional().trim().isLength({ max: 200 }),
  body('summary').optional().trim().isLength({ max: 1500 }),
  optionalUrl('resumeUrl', 'Resume URL'),
  body('source').optional().isIn(CANDIDATE_SOURCES).withMessage('Invalid candidate source.'),
  body('status').optional().isIn(CANDIDATE_STATUSES).withMessage('Invalid candidate status.'),
  body('applicationDate').optional({ values: 'falsy' }).isISO8601().withMessage('Invalid application date.')
];

export const updateCandidateValidator = [
  param('id').isMongoId().withMessage('Invalid candidate ID.'),
  body('name').optional().trim().isLength({ min: 2, max: 120 }).withMessage('Candidate name must be 2–120 characters.'),
  body('email').optional().trim().isEmail().withMessage('Valid email address is required.').normalizeEmail(),
  body('phone').optional().trim().isLength({ min: 7, max: 30 }).withMessage('Valid phone number is required.'),
  body('location').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Current location is required.'),
  optionalUrl('linkedinUrl', 'LinkedIn URL'),
  optionalUrl('portfolioUrl', 'Portfolio URL'),
  body('experience').optional().isFloat({ min: 0, max: 50 }).withMessage('Total experience must be between 0 and 50 years.'),
  body('currentCompany').optional().trim().isLength({ min: 1, max: 120 }).withMessage('Current company is required.'),
  body('currentDesignation').optional().trim().isLength({ min: 2, max: 120 }).withMessage('Current designation is required.'),
  body('roleApplied').optional().trim().isLength({ max: 120 }),
  body('currentCTC').optional().isFloat({ min: 0, max: 500 }).withMessage('Current CTC must be a valid number in LPA.'),
  body('expectedCTC').optional({ values: 'falsy' }).isFloat({ min: 0, max: 600 }).withMessage('Expected CTC must be a valid number in LPA.'),
  body('tenure').optional().isFloat({ min: 0, max: 40 }).withMessage('Current company tenure must be between 0 and 40 years.'),
  body('noticePeriod').optional().trim().isLength({ max: 60 }),
  body('reasonForChange').optional().trim().isLength({ min: 3, max: 500 }).withMessage('Reason for job change is required.'),
  body('skills').optional().isArray().withMessage('Skills must be an array of strings.'),
  body('education').optional().trim().isLength({ max: 200 }),
  body('summary').optional().trim().isLength({ max: 1500 }),
  optionalUrl('resumeUrl', 'Resume URL'),
  body('source').optional().isIn(CANDIDATE_SOURCES).withMessage('Invalid candidate source.'),
  body('status').optional().isIn(CANDIDATE_STATUSES).withMessage('Invalid candidate status.')
];

export const updateCandidateStatusValidator = [
  param('id').isMongoId().withMessage('Invalid candidate ID.'),
  body('status').isIn(CANDIDATE_STATUSES).withMessage('Invalid application status.'),
  body('reason').optional().trim().isLength({ max: 300 }).withMessage('Reason cannot exceed 300 characters.')
];

export const evaluateCandidateValidator = [
  param('id').isMongoId().withMessage('Invalid candidate ID.'),
  body('rating').optional().isInt({ min: 0, max: 5 }).withMessage('Rating must be between 0 and 5.'),
  body('favorite').optional().isBoolean().withMessage('Favorite must be a boolean.'),
  body('tags').optional().isArray().withMessage('Tags must be an array of strings.')
];

export const bulkStatusValidator = [
  body('ids').isArray({ min: 1, max: 100 }).withMessage('Provide between 1 and 100 candidate IDs.'),
  body('ids.*').isMongoId().withMessage('Each candidate ID must be valid.'),
  body('status').isIn(CANDIDATE_STATUSES).withMessage('Invalid application status.'),
  body('reason').optional().trim().isLength({ max: 300 })
];

export const scorecardValidator = [
  param('id').isMongoId().withMessage('Invalid candidate ID.'),
  body('technicalSkills').optional().isInt({ min: 0, max: 5 }),
  body('communication').optional().isInt({ min: 0, max: 5 }),
  body('relevantExperience').optional().isInt({ min: 0, max: 5 }),
  body('problemSolving').optional().isInt({ min: 0, max: 5 }),
  body('overallFit').optional().isInt({ min: 0, max: 5 }),
  body('recommendation').optional().isIn(['Strong Yes', 'Yes', 'Neutral', 'No', 'Strong No', '']),
  body('summary').optional().trim().isLength({ max: 1000 })
];


