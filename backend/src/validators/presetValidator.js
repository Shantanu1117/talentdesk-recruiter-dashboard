import { body, param } from 'express-validator';

export const presetIdValidator = [
  param('id').isMongoId().withMessage('Invalid preset ID.')
];

export const createPresetValidator = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Preset name must be between 2 and 60 characters.'),
  body('filters').isObject().withMessage('Filters payload must be an object.')
];
