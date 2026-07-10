import * as upvoteService from '../services/upvoteService.js';

export const toggleUpvote = async (req, res, next) => {
  try {
    const { doubtId } = req.body;

    if (!doubtId) {
      return res.status(400).json({ error: 'Doubt ID is required' });
    }

    const result = await upvoteService.toggleUpvote(req.user.id, doubtId);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getUpvoteStatus = async (req, res, next) => {
  try {
    const { doubtId } = req.params;
    const status = await upvoteService.getUpvoteStatus(req.user.id, doubtId);
    res.json(status);
  } catch (error) {
    next(error);
  }
};

export const getUpvoteCount = async (req, res, next) => {
  try {
    const { doubtId } = req.params;
    const result = await upvoteService.getUpvoteCount(doubtId);
    res.json(result);
  } catch (error) {
    next(error);
  }
};
