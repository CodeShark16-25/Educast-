import prisma from '../config/database.js';

export const toggleUpvote = async (studentId, doubtId) => {
  const doubt = await prisma.doubt.findUnique({
    where: { id: doubtId }
  });

  if (!doubt) {
    throw new Error('Doubt not found');
  }

  const existingUpvote = await prisma.upvote.findUnique({
    where: {
      studentId_doubtId: {
        studentId,
        doubtId
      }
    }
  });

  if (existingUpvote) {
    await prisma.upvote.delete({
      where: { id: existingUpvote.id }
    });

    return { upvoted: false, message: 'Upvote removed' };
  }

  await prisma.upvote.create({
    data: {
      studentId,
      doubtId
    }
  });

  return { upvoted: true, message: 'Upvoted successfully' };
};

export const getUpvoteStatus = async (studentId, doubtId) => {
  const upvote = await prisma.upvote.findUnique({
    where: {
      studentId_doubtId: {
        studentId,
        doubtId
      }
    }
  });

  return { upvoted: !!upvote };
};

export const getUpvoteCount = async (doubtId) => {
  const count = await prisma.upvote.count({
    where: { doubtId }
  });

  return { count };
};
