import * as topicService from '../services/topicService.js';

export const addTopic = async (req, res, next) => {
  try {
    const { seminarId } = req.params;
    const { title } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Topic title is required' });
    }

    const topic = await topicService.addTopic(seminarId, title, req.user.id);
    res.status(201).json(topic);
  } catch (error) {
    next(error);
  }
};

export const getTopicsBySeminar = async (req, res, next) => {
  try {
    const { seminarId } = req.params;
    const topics = await topicService.getTopicsBySeminar(seminarId);
    res.json(topics);
  } catch (error) {
    next(error);
  }
};

export const reorderTopics = async (req, res, next) => {
  try {
    const { seminarId } = req.params;
    const { topics } = req.body;

    if (!topics || !Array.isArray(topics)) {
      return res.status(400).json({ error: 'Topics array is required' });
    }

    const reordered = await topicService.reorderTopics(seminarId, topics, req.user.id);
    res.json(reordered);
  } catch (error) {
    next(error);
  }
};

export const deleteTopic = async (req, res, next) => {
  try {
    const { seminarId, topicId } = req.params;
    const result = await topicService.deleteTopic(topicId, seminarId, req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
};
