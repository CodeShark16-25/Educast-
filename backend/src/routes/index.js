import { Router } from 'express';
import authRoutes from './authRoutes.js';
import seminarRoutes from './seminarRoutes.js';
import topicRoutes from './topicRoutes.js';
import attendanceRoutes from './attendanceRoutes.js';
import doubtRoutes from './doubtRoutes.js';
import upvoteRoutes from './upvoteRoutes.js';
import adminRoutes from './adminRoutes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/seminars', seminarRoutes);
router.use('/topics', topicRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/doubts', doubtRoutes);
router.use('/upvote', upvoteRoutes);
router.use('/admin', adminRoutes);

export default router;
