import { body } from 'express-validator';

export const loginValidation = [
  body('email').optional().isEmail().withMessage('Valid email required'),
  body('uniqueId').optional().notEmpty().withMessage('Unique ID required'),
  body('password').notEmpty().withMessage('Password required'),
  body().custom((value, { req }) => {
    if (!req.body.email && !req.body.uniqueId) {
      throw new Error('Either email or uniqueId is required');
    }
    return true;
  })
];
