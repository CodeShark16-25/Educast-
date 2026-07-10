import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth.js';
import prisma from '../config/database.js';

const router = Router();

router.get('/students', authenticate, authorize('ADMIN'), async (req, res, next) => {
  try {
    const students = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      select: {
        id: true,
        email: true,
        name: true,
        uniqueId: true,
        createdAt: true,
        _count: {
          select: { attendance: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(students);
  } catch (error) {
    next(error);
  }
});

router.get('/sessions', authenticate, authorize('ADMIN'), async (req, res, next) => {
  try {
    const seminars = await prisma.seminar.findMany({
      include: {
        instructor: { select: { id: true, name: true } },
        _count: {
          select: { attendance: true, doubts: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(seminars);
  } catch (error) {
    next(error);
  }
});

router.get('/stats', authenticate, authorize('ADMIN'), async (req, res, next) => {
  try {
    const [studentCount, seminarCount, liveSeminar] = await Promise.all([
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.seminar.count(),
      prisma.seminar.findFirst({ where: { status: 'LIVE' } })
    ]);
    res.json({
      students: studentCount,
      seminars: seminarCount,
      liveSession: liveSeminar ? { id: liveSeminar.id, title: liveSeminar.title } : null
    });
  } catch (error) {
    next(error);
  }
});

export default router;
