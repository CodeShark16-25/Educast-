import { body } from 'express-validator';

export const createDoubtValidation = [
  body('seminarId').notEmpty().withMessage('Seminar ID is required'),
  body('topicId').notEmpty().withMessage('Topic ID is required'),
  body('question')
    .notEmpty().withMessage('Question is required')
    .isLength({ min: 10, max: 500 }).withMessage('Question must be between 10 and 500 characters')
];
