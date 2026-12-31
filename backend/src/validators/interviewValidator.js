import { body, param } from 'express-validator';
import { INTERVIEW_MODES, INTERVIEW_STATUSES, INTERVIEW_TYPES } from '../models/Interview.js';

export const interviewIdValidator = [
  param('id').isMongoId().withMessage('Invalid interview ID.')
];

export const createInterviewValidator = [
  body('candidateId').isMongoId().withMessage('Please select a valid candidate.'),
  body('date').isISO8601().withMessage('Valid interview date is required.'),
  body('startTime')
    .trim()
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('Start time must be in HH:MM format.'),
  body('durationMinutes')
    .optional()
    .isInt({ min: 15, max: 240 })
    .withMessage('Duration must be between 15 and 240 minutes.'),
  body('type').isIn(INTERVIEW_TYPES).withMessage('Invalid interview type.'),
  body('mode').isIn(INTERVIEW_MODES).withMessage('Invalid interview mode.'),
  body('meetingUrl')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Meeting URL must start with http:// or https://.'),
  body('location').optional().trim().isLength({ max: 200 }),
  body('interviewerName')
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Interviewer name is required.'),
  body('interviewerEmail')
    .optional({ values: 'falsy' })
    .trim()
    .isEmail()
    .withMessage('Please enter a valid interviewer email.')
    .normalizeEmail(),
  body('interviewerRole').optional().trim().isLength({ max: 100 }),
  body('notes').optional().trim().isLength({ max: 1000 })
];

export const updateInterviewValidator = [
  param('id').isMongoId().withMessage('Invalid interview ID.'),
  body('date').optional().isISO8601().withMessage('Valid interview date is required.'),
  body('startTime')
    .optional()
    .trim()
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('Start time must be in HH:MM format.'),
  body('durationMinutes')
    .optional()
    .isInt({ min: 15, max: 240 })
    .withMessage('Duration must be between 15 and 240 minutes.'),
  body('type').optional().isIn(INTERVIEW_TYPES).withMessage('Invalid interview type.'),
  body('mode').optional().isIn(INTERVIEW_MODES).withMessage('Invalid interview mode.'),
  body('meetingUrl')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Meeting URL must start with http:// or https://.'),
  body('location').optional().trim().isLength({ max: 200 }),
  body('interviewerName').optional().trim().isLength({ min: 2, max: 120 }).withMessage('Interviewer name must be 2–120 characters.'),
  body('interviewerEmail').optional({ values: 'falsy' }).trim().isEmail().withMessage('Invalid interviewer email.').normalizeEmail(),
  body('interviewerRole').optional().trim().isLength({ max: 100 }),
  body('notes').optional().trim().isLength({ max: 1000 }),
  body('feedback').optional().trim().isLength({ max: 1500 }),
  body('technicalScore').optional().isInt({ min: 0, max: 5 }),
  body('communicationScore').optional().isInt({ min: 0, max: 5 }),
  body('recommendation').optional().isIn(['Strong Hire', 'Hire', 'Hold', 'No Hire', '']),
  body('decision').optional().isIn(['Pending', 'Advance', 'Hold', 'Reject', '']),
  body('status').optional().isIn(INTERVIEW_STATUSES).withMessage('Invalid interview status.')
];
