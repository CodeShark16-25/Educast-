import { Router } from 'express';
import * as attendanceController from '../controllers/attendanceController.js';
import { authenticate, authorize } from '../middlewares/auth.js';

const router = Router();

router.post('/', authenticate, authorize('STUDENT'), attendanceController.recordAttendance);
router.get('/student', authenticate, authorize('STUDENT'), attendanceController.getStudentAttendance);
router.get('/:seminarId', authenticate, authorize('INSTRUCTOR', 'ADMIN'), attendanceController.getSeminarAttendance);

export default router;
