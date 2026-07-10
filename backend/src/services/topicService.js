import prisma from '../config/database.js';

export const addTopic = async (seminarId, title, instructorId) => {
  const seminar = await prisma.seminar.findUnique({
    where: { id: seminarId }
  });

  if (!seminar) {
    throw new Error('Seminar not found');
  }

  if (seminar.instructorId !== instructorId) {
    throw new Error('Not authorized to add topics to this seminar');
  }

  const maxOrder = await prisma.topic.aggregate({
    where: { seminarId },
    _max: { displayOrder: true }
  });

  const nextOrder = (maxOrder._max.displayOrder || 0) + 1;

  const topic = await prisma.topic.create({
    data: {
      seminarId,
      title,
      displayOrder: nextOrder
    }
  });

  return topic;
};

export const getTopicsBySeminar = async (seminarId) => {
  const topics = await prisma.topic.findMany({
    where: { seminarId },
    orderBy: { displayOrder: 'asc' }
  });

  return topics;
};

export const reorderTopics = async (seminarId, topicOrders, instructorId) => {
  const seminar = await prisma.seminar.findUnique({
    where: { id: seminarId }
  });

  if (!seminar) {
    throw new Error('Seminar not found');
  }

  if (seminar.instructorId !== instructorId) {
    throw new Error('Not authorized to reorder topics in this seminar');
  }

  const updatePromises = topicOrders.map(({ id, displayOrder }) =>
    prisma.topic.update({
      where: { id },
      data: { displayOrder }
    })
  );

  await Promise.all(updatePromises);

  const topics = await prisma.topic.findMany({
    where: { seminarId },
    orderBy: { displayOrder: 'asc' }
  });

  return topics;
};

export const deleteTopic = async (topicId, seminarId, instructorId) => {
  const seminar = await prisma.seminar.findUnique({
    where: { id: seminarId }
  });

  if (!seminar) {
    throw new Error('Seminar not found');
  }

  if (seminar.instructorId !== instructorId) {
    throw new Error('Not authorized to delete topics from this seminar');
  }

  await prisma.topic.delete({
    where: { id: topicId }
  });

  return { message: 'Topic deleted successfully' };
};
