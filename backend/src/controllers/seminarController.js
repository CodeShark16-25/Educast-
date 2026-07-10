import * as seminarService from '../services/seminarService.js';
import { validationResult } from 'express-validator';

export const createSeminar = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const seminar = await seminarService.createSeminar(req.body, req.user.id);
    res.status(201).json(seminar);
  } catch (error) {
    next(error);
  }
};

export const updateSeminar = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const seminar = await seminarService.updateSeminar(req.params.id, req.body, req.user.id);
    res.json(seminar);
  } catch (error) {
    next(error);
  }
};

export const deleteSeminar = async (req, res, next) => {
  try {
    const result = await seminarService.deleteSeminar(req.params.id, req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getSeminarById = async (req, res, next) => {
  try {
    const isStudent = req.user?.role === 'STUDENT';
    const seminar = await seminarService.getSeminarById(req.params.id, isStudent);
    res.json(seminar);
  } catch (error) {
    next(error);
  }
};

export const getInstructorSeminars = async (req, res, next) => {
  try {
    const seminars = await seminarService.getInstructorSeminars(req.user.id);
    res.json(seminars);
  } catch (error) {
    next(error);
  }
};

export const getSeminarHistory = async (req, res, next) => {
  try {
    const seminars = await seminarService.getSeminarHistory(req.user.id);
    res.json(seminars);
  } catch (error) {
    next(error);
  }
};

export const updateSeminarStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const seminar = await seminarService.updateSeminarStatus(req.params.id, status);
    res.json(seminar);
  } catch (error) {
    next(error);
  }
};

export const getLiveSeminar = async (req, res, next) => {
  try {
    const isStudent = req.user?.role === 'STUDENT';
    const seminar = await seminarService.getLiveSeminar(isStudent);
    res.json(seminar);
  } catch (error) {
    next(error);
  }
};

export const getStudentSeminars = async (req, res, next) => {
  try {
    const seminars = await seminarService.getStudentSeminars();
    res.json(seminars);
  } catch (error) {
    next(error);
  }
};
