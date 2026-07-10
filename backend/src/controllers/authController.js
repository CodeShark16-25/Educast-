import * as authService from '../services/authService.js';
import { validationResult } from 'express-validator';

export const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const deviceInfo = {
      device: req.headers['user-agent'] || 'Unknown',
      ip: req.ip || req.connection.remoteAddress
    };

    const result = await authService.login(req.body, deviceInfo);

    res.cookie('token', result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const result = await authService.logout(req.user.id);
    res.clearCookie('token');
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const forceLogoutAll = async (req, res, next) => {
  try {
    const { email, uniqueId } = req.body;
    if (!email && !uniqueId) {
      return res.status(400).json({ error: 'Email or uniqueId is required' });
    }
    const result = await authService.forceLogoutAll({ email, uniqueId });
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await authService.getMe(req.user.id);
    res.json(user);
  } catch (error) {
    next(error);
  }
};
