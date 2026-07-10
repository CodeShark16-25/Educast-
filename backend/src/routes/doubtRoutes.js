import { Router } from 'express';
import * as doubtController from '../controllers/doubtController.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import { createDoubtValidation } from '../validators/doubtValidator.js';

const router = Router();

router.post('/', authenticate, authorize('STUDENT'), createDoubtValidation, doubtController.createDoubt);
router.get('/student', authenticate, authorize('STUDENT'), doubtController.getDoubtsByStudent);
router.get('/:seminarId', doubtController.getDoubtsBySeminar);
router.patch('/:id/answered', authenticate, authorize('INSTRUCTOR'), doubtController.markDoubtAsAnswered);

export default router;
