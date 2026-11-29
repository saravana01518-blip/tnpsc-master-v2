import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { getEffectiveStreak } from '../utils/streakHelper.js';

function signToken(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
}

function formatUser(user) {
  const totalAttempted = user.stats?.totalAttempted || 0;
  const totalCorrect = user.stats?.totalCorrect || 0;
  const accuracyPct =
    totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    targetExam: user.targetExam,
    streak: getEffectiveStreak(user.streak),
    stats: {
      totalAttempted,
      totalCorrect,
      accuracyPct,
    },
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, password, targetExam } = req.body;
    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Name, email, and password are required');
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      res.status(409);
      throw new Error('Email is already registered');
    }

    const user = await User.create({
      name,
      email,
      password,
      targetExam: targetExam || 'Group 2',
    });

    const token = signToken(user._id);
    res.status(201).json({
      success: true,
      data: {
        token,
        user: formatUser(user),
      },
      message: 'User registered successfully',
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400);
      throw new Error('Email and password are required');
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
      '+password'
    );
    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    const token = signToken(user._id);
    res.status(200).json({
      success: true,
      data: {
        token,
        user: formatUser(user),
      },
      message: 'Login successful',
    });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req, res, next) {
  try {
    res.status(200).json({
      success: true,
      data: formatUser(req.user),
      message: 'Profile fetched successfully',
    });
  } catch (error) {
    next(error);
  }
}
