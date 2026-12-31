import { body, param } from 'express-validator';
import { TASK_PRIORITIES } from '../models/FollowUpTask.js';

export const taskIdValidator = [
  param('id').isMongoId().withMessage('Invalid task ID.')
];

export const createTaskValidator = [
  body('title').trim().isLength({ min: 2, max: 160 }).withMessage('Task title must be between 2 and 160 characters.'),
  body('candidateId').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid candidate ID.'),
  body('dueDate').isISO8601().withMessage('Valid due date is required.'),
  body('priority').optional().isIn(TASK_PRIORITIES).withMessage('Invalid priority.'),
  body('notes').optional().trim().isLength({ max: 500 })
];

export const updateTaskValidator = [
  param('id').isMongoId().withMessage('Invalid task ID.'),
  body('title').optional().trim().isLength({ min: 2, max: 160 }),
  body('dueDate').optional().isISO8601(),
  body('priority').optional().isIn(TASK_PRIORITIES),
  body('notes').optional().trim().isLength({ max: 500 }),
  body('completed').optional().isBoolean()
];
