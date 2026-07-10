import prisma from '../config/database.js';

const extractVideoId = (url) => {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([^&?#]+)/);
  return match ? match[1] : null;
};

const sanitizeForStudent = (seminar) => {
  if (!seminar) return null;
  const { youtubeUrl, ...rest } = seminar;
  return {
    ...rest,
    videoId: extractVideoId(youtubeUrl)
  };
};

const sanitizeArrayForStudent = (seminars) => {
  return seminars.map(sanitizeForStudent);
};

export const createSeminar = async (seminarData, instructorId) => {
  const { title, courseName, youtubeUrl, date, startTime, endTime } = seminarData;

  const seminar = await prisma.seminar.create({
    data: {
      title,
      courseName,
      youtubeUrl,
      date: new Date(date),
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      instructorId,
      status: 'DRAFT'
    },
    include: {
      topics: true
    }
  });

  return seminar;
};

export const updateSeminar = async (id, seminarData, instructorId) => {
  const seminar = await prisma.seminar.findUnique({
    where: { id }
  });

  if (!seminar) {
    throw new Error('Seminar not found');
  }

  if (seminar.instructorId !== instructorId) {
    throw new Error('Not authorized to update this seminar');
  }

  const updatedData = {};
  if (seminarData.title) updatedData.title = seminarData.title;
  if (seminarData.courseName) updatedData.courseName = seminarData.courseName;
  if (seminarData.youtubeUrl) updatedData.youtubeUrl = seminarData.youtubeUrl;
  if (seminarData.date) updatedData.date = new Date(seminarData.date);
  if (seminarData.startTime) updatedData.startTime = new Date(seminarData.startTime);
  if (seminarData.endTime) updatedData.endTime = new Date(seminarData.endTime);

  const updated = await prisma.seminar.update({
    where: { id },
    data: updatedData,
    include: {
      topics: true
    }
  });

  return updated;
};

export const deleteSeminar = async (id, instructorId) => {
  const seminar = await prisma.seminar.findUnique({
    where: { id }
  });

  if (!seminar) {
    throw new Error('Seminar not found');
  }

  if (seminar.instructorId !== instructorId) {
    throw new Error('Not authorized to delete this seminar');
  }

  await prisma.seminar.delete({
    where: { id }
  });

  return { message: 'Seminar deleted successfully' };
};

export const getSeminarById = async (id, forStudent = false) => {
  const seminar = await prisma.seminar.findUnique({
    where: { id },
    include: {
      topics: {
        orderBy: { displayOrder: 'asc' }
      },
      instructor: {
        select: { id: true, name: true, email: true }
      },
      _count: {
        select: { attendance: true, doubts: true }
      }
    }
  });

  if (!seminar) {
    throw new Error('Seminar not found');
  }

  return forStudent ? sanitizeForStudent(seminar) : seminar;
};

export const getInstructorSeminars = async (instructorId) => {
  const seminars = await prisma.seminar.findMany({
    where: { instructorId },
    include: {
      _count: {
        select: { attendance: true, doubts: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return seminars;
};

export const getSeminarHistory = async (instructorId) => {
  const seminars = await prisma.seminar.findMany({
    where: {
      instructorId,
      status: 'COMPLETED'
    },
    include: {
      _count: {
        select: { attendance: true, doubts: true }
      }
    },
    orderBy: { date: 'desc' }
  });

  return seminars;
};

export const updateSeminarStatus = async (id, status) => {
  const seminar = await prisma.seminar.findUnique({
    where: { id }
  });

  if (!seminar) {
    throw new Error('Seminar not found');
  }

  const updated = await prisma.seminar.update({
    where: { id },
    data: { status }
  });

  return updated;
};

export const getLiveSeminar = async (forStudent = false) => {
  const seminar = await prisma.seminar.findFirst({
    where: { status: 'LIVE' },
    include: {
      topics: {
        orderBy: { displayOrder: 'asc' }
      },
      instructor: {
        select: { id: true, name: true }
      }
    }
  });

  return forStudent ? sanitizeForStudent(seminar) : seminar;
};

export const getStudentSeminars = async () => {
  const seminars = await prisma.seminar.findMany({
    where: {
      status: { in: ['LIVE', 'SCHEDULED'] }
    },
    include: {
      topics: {
        orderBy: { displayOrder: 'asc' }
      },
      instructor: {
        select: { id: true, name: true }
      }
    },
    orderBy: { date: 'asc' }
  });

  return sanitizeArrayForStudent(seminars);
};
