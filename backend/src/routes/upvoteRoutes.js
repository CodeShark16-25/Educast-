import { Router } from 'express';
import * as upvoteController from '../controllers/upvoteController.js';
import { authenticate, authorize } from '../middlewares/auth.js';

const router = Router();

router.post('/', authenticate, authorize('STUDENT'), upvoteController.toggleUpvote);
router.get('/:doubtId/status', authenticate, upvoteController.getUpvoteStatus);
router.get('/:doubtId/count', upvoteController.getUpvoteCount);

export default router;
