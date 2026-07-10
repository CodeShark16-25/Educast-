import prisma from '../config/database.js';
import bcrypt from 'bcryptjs';
import { generateToken } from '../utils/jwt.js';
import crypto from 'crypto';

export const login = async (credentials, deviceInfo) => {
  const { email, uniqueId, password } = credentials;
  const { device, ip } = deviceInfo;

  let user;

  if (email) {
    user = await prisma.user.findUnique({ where: { email } });
  } else if (uniqueId) {
    user = await prisma.user.findUnique({ where: { uniqueId } });
  }

  if (!user) {
    throw new Error('Invalid credentials');
  }

  const isValidPassword = await bcrypt.compare(password, user.password);
  if (!isValidPassword) {
    throw new Error('Invalid credentials');
  }

  if (user.role === 'STUDENT') {
    const existingSession = await prisma.activeSession.findFirst({
      where: {
        userId: user.id,
        expiresAt: { gt: new Date() }
      }
    });

    if (existingSession) {
      throw new Error('This account is currently active on another device');
    }

    const sessionToken = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await prisma.activeSession.create({
      data: {
        userId: user.id,
        sessionToken,
        device,
        ip,
        expiresAt
      }
    });
  }

  const token = generateToken({ userId: user.id, role: user.role });

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      uniqueId: user.uniqueId,
      createdAt: user.createdAt
    }
  };
};

export const logout = async (userId) => {
  await prisma.activeSession.deleteMany({
    where: { userId }
  });
  return { message: 'Logged out successfully' };
};

export const forceLogoutAll = async (credentials) => {
  const { email, uniqueId } = credentials;

  let user;
  if (email) {
    user = await prisma.user.findUnique({ where: { email } });
  } else if (uniqueId) {
    user = await prisma.user.findUnique({ where: { uniqueId } });
  }

  if (!user) {
    throw new Error('User not found');
  }

  await prisma.activeSession.deleteMany({
    where: { userId: user.id }
  });

  return { message: 'All sessions terminated. You can now login.' };
};

export const getMe = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      uniqueId: true,
      createdAt: true
    }
  });

  if (!user) {
    throw new Error('User not found');
  }

  return user;
};
