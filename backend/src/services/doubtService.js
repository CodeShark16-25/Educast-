import prisma from '../config/database.js';

export const createDoubt = async (doubtData, studentId) => {
  const { seminarId, topicId, question } = doubtData;

  const seminar = await prisma.seminar.findUnique({
    where: { id: seminarId }
  });

  if (!seminar) {
    throw new Error('Seminar not found');
  }

  const topic = await prisma.topic.findUnique({
    where: { id: topicId }
  });

  if (!topic || topic.seminarId !== seminarId) {
    throw new Error('Invalid topic for this seminar');
  }

  const doubt = await prisma.doubt.create({
    data: {
      seminarId,
      topicId,
      studentId,
      question
    },
    include: {
      topic: true,
      student: {
        select: { id: true, name: true }
      },
      _count: {
        select: { upvotes: true }
      }
    }
  });

  return {
    ...doubt,
    upvoteCount: doubt._count.upvotes,
    _count: undefined
  };
};

export const getDoubtsBySeminar = async (seminarId) => {
  const doubts = await prisma.doubt.findMany({
    where: { seminarId },
    include: {
      topic: true,
      student: {
        select: { id: true, name: true }
      },
      _count: {
        select: { upvotes: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  const doubtsWithUpvotes = doubts.map(doubt => ({
    ...doubt,
    upvoteCount: doubt._count.upvotes,
    _count: undefined
  }));

  doubtsWithUpvotes.sort((a, b) => b.upvoteCount - a.upvoteCount);

  return doubtsWithUpvotes;
};

export const markDoubtAsAnswered = async (doubtId, instructorId) => {
  const doubt = await prisma.doubt.findUnique({
    where: { id: doubtId },
    include: {
      seminar: true
    }
  });

  if (!doubt) {
    throw new Error('Doubt not found');
  }

  if (doubt.seminar.instructorId !== instructorId) {
    throw new Error('Not authorized to update this doubt');
  }

  const updated = await prisma.doubt.update({
    where: { id: doubtId },
    data: { status: 'ANSWERED' },
    include: {
      topic: true,
      student: {
        select: { id: true, name: true }
      },
      _count: {
        select: { upvotes: true }
      }
    }
  });

  return {
    ...updated,
    upvoteCount: updated._count.upvotes,
    _count: undefined
  };
};

export const getDoubtsByStudent = async (studentId) => {
  const doubts = await prisma.doubt.findMany({
    where: { studentId },
    include: {
      topic: true,
      seminar: {
        select: { id: true, title: true }
      },
      _count: {
        select: { upvotes: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  const doubtsWithUpvotes = doubts.map(doubt => ({
    ...doubt,
    upvoteCount: doubt._count.upvotes,
    _count: undefined
  }));

  return doubtsWithUpvotes;
};
