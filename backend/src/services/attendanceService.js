import prisma from '../config/database.js';

export const recordAttendance = async (studentId, seminarId) => {
  const seminar = await prisma.seminar.findUnique({
    where: { id: seminarId }
  });

  if (!seminar) {
    throw new Error('Seminar not found');
  }

  if (seminar.status !== 'LIVE') {
    throw new Error('Can only record attendance for live seminars');
  }

  const existingAttendance = await prisma.attendance.findUnique({
    where: {
      studentId_seminarId: {
        studentId,
        seminarId
      }
    }
  });

  if (existingAttendance) {
    return existingAttendance;
  }

  const attendance = await prisma.attendance.create({
    data: {
      studentId,
      seminarId
    }
  });

  return attendance;
};

export const getSeminarAttendance = async (seminarId) => {
  const attendance = await prisma.attendance.findMany({
    where: { seminarId },
    include: {
      student: {
        select: { id: true, name: true, email: true, uniqueId: true }
      }
    },
    orderBy: { joinedAt: 'asc' }
  });

  return attendance;
};

export const getStudentAttendance = async (studentId) => {
  const attendance = await prisma.attendance.findMany({
    where: { studentId },
    include: {
      seminar: {
        select: { id: true, title: true, courseName: true, date: true }
      }
    },
    orderBy: { joinedAt: 'desc' }
  });

  return attendance;
};
