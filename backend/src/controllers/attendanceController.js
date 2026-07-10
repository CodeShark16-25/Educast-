import * as attendanceService from '../services/attendanceService.js';

export const recordAttendance = async (req, res, next) => {
  try {
    const { seminarId } = req.body;

    if (!seminarId) {
      return res.status(400).json({ error: 'Seminar ID is required' });
    }

    const attendance = await attendanceService.recordAttendance(req.user.id, seminarId);
    res.status(201).json(attendance);
  } catch (error) {
    next(error);
  }
};

export const getSeminarAttendance = async (req, res, next) => {
  try {
    const { seminarId } = req.params;
    const attendance = await attendanceService.getSeminarAttendance(seminarId);
    res.json(attendance);
  } catch (error) {
    next(error);
  }
};

export const getStudentAttendance = async (req, res, next) => {
  try {
    const attendance = await attendanceService.getStudentAttendance(req.user.id);
    res.json(attendance);
  } catch (error) {
    next(error);
  }
};
