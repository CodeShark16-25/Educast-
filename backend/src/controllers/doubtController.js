import * as doubtService from '../services/doubtService.js';
import { validationResult } from 'express-validator';

export const createDoubt = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const doubt = await doubtService.createDoubt(req.body, req.user.id);
    res.status(201).json(doubt);
  } catch (error) {
    next(error);
  }
};

export const getDoubtsBySeminar = async (req, res, next) => {
  try {
    const { seminarId } = req.params;
    const doubts = await doubtService.getDoubtsBySeminar(seminarId);
    res.json(doubts);
  } catch (error) {
    next(error);
  }
};

export const markDoubtAsAnswered = async (req, res, next) => {
  try {
    const { id } = req.params;
    const doubt = await doubtService.markDoubtAsAnswered(id, req.user.id);
    res.json(doubt);
  } catch (error) {
    next(error);
  }
};

export const getDoubtsByStudent = async (req, res, next) => {
  try {
    const doubts = await doubtService.getDoubtsByStudent(req.user.id);
    res.json(doubts);
  } catch (error) {
    next(error);
  }
};
