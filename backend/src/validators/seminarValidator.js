import { body } from 'express-validator';

export const createSeminarValidation = [
  body('title').notEmpty().withMessage('Title is required'),
  body('courseName').notEmpty().withMessage('Course name is required'),
  body('youtubeUrl').notEmpty().withMessage('YouTube URL is required')
    .matches(/(youtube\.com|youtu\.be)/).withMessage('Invalid YouTube URL'),
  body('date').isISO8601().withMessage('Valid date required'),
  body('startTime').isISO8601().withMessage('Valid start time required'),
  body('endTime').isISO8601().withMessage('Valid end time required')
];

export const updateSeminarValidation = [
  body('title').optional().notEmpty().withMessage('Title cannot be empty'),
  body('courseName').optional().notEmpty().withMessage('Course name cannot be empty'),
  body('youtubeUrl').optional().matches(/(youtube\.com|youtu\.be)/).withMessage('Invalid YouTube URL'),
  body('date').optional().isISO8601().withMessage('Valid date required'),
  body('startTime').optional().isISO8601().withMessage('Valid start time required'),
  body('endTime').optional().isISO8601().withMessage('Valid end time required')
];
