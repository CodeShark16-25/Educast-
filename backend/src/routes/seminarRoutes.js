import { Router } from 'express';
import * as seminarController from '../controllers/seminarController.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import { createSeminarValidation, updateSeminarValidation } from '../validators/seminarValidator.js';

const router = Router();

router.get('/live', authenticate, seminarController.getLiveSeminar);
router.get('/student', authenticate, authorize('STUDENT'), seminarController.getStudentSeminars);

router.get('/history', authenticate, authorize('INSTRUCTOR'), seminarController.getSeminarHistory);
router.get('/', authenticate, authorize('INSTRUCTOR'), seminarController.getInstructorSeminars);

router.post('/', authenticate, authorize('INSTRUCTOR'), createSeminarValidation, seminarController.createSeminar);
router.put('/:id', authenticate, authorize('INSTRUCTOR'), updateSeminarValidation, seminarController.updateSeminar);
router.delete('/:id', authenticate, authorize('INSTRUCTOR'), seminarController.deleteSeminar);
router.patch('/:id/status', authenticate, authorize('INSTRUCTOR'), seminarController.updateSeminarStatus);

router.get('/:id', authenticate, seminarController.getSeminarById);

export default router;
