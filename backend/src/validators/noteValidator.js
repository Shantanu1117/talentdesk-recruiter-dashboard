import { body, param } from 'express-validator';
import { NOTE_CATEGORIES } from '../models/CandidateNote.js';

export const noteIdValidator = [
  param('id').isMongoId().withMessage('Invalid note ID.')
];

export const createNoteValidator = [
  param('id').isMongoId().withMessage('Invalid candidate ID.'),
  body('content')
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Note content must be between 1 and 2000 characters.'),
  body('category').optional().isIn(NOTE_CATEGORIES).withMessage('Invalid note category.'),
  body('isPrivate').optional().isBoolean().withMessage('isPrivate must be a boolean.')
];

export const updateNoteValidator = [
  param('id').isMongoId().withMessage('Invalid note ID.'),
  body('content')
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Note content must be between 1 and 2000 characters.'),
  body('category').optional().isIn(NOTE_CATEGORIES).withMessage('Invalid note category.'),
  body('isPrivate').optional().isBoolean().withMessage('isPrivate must be a boolean.')
];
