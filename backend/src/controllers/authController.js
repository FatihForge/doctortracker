const jwt = require('jsonwebtoken');
const env = require('../config/env');
const Admin = require('../models/Admin');
const { validateLogin } = require('../validators/authValidator');

const COOKIE_NAME = 'token';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function getCookieOptions() {
  const isProduction = env.nodeEnv === 'production';
  return {
    httpOnly: true,
    sameSite: isProduction ? 'none' : 'lax',
    secure: isProduction,
    path: '/',
  };
}

async function login(req, res, next) {
  try {
    const validation = validateLogin(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: validation.errors,
      });
    }

    if (!env.jwtSecret) {
      return res.status(500).json({ message: 'Authentication configuration error' });
    }

    const { email, password } = validation.data;
    const admin = await Admin.findOne({ email }).select('+password');

    if (!admin) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isPasswordValid = await admin.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { sub: admin._id.toString(), email: admin.email },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn }
    );

    res.cookie(COOKIE_NAME, token, {
      ...getCookieOptions(),
      maxAge: SEVEN_DAYS_MS,
    });

    return res.status(200).json({
      message: 'Login successful',
      admin: admin.toJSON(),
    });
  } catch (error) {
    return next(error);
  }
}

function logout(_req, res) {
  res.clearCookie(COOKIE_NAME, getCookieOptions());
  return res.status(200).json({ message: 'Logged out successfully' });
}

function getCurrentAdmin(req, res) {
  return res.status(200).json({ admin: req.admin });
}

module.exports = { login, logout, getCurrentAdmin };
