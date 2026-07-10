import { Router } from 'express';
import * as topicController from '../controllers/topicController.js';
import { authenticate, authorize } from '../middlewares/auth.js';

const router = Router();

router.get('/:seminarId', topicController.getTopicsBySeminar);

router.post('/:seminarId', authenticate, authorize('INSTRUCTOR'), topicController.addTopic);
router.put('/:seminarId/reorder', authenticate, authorize('INSTRUCTOR'), topicController.reorderTopics);
router.delete('/:seminarId/:topicId', authenticate, authorize('INSTRUCTOR'), topicController.deleteTopic);

export default router;
