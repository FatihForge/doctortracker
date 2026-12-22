const jwt = require('jsonwebtoken');
const env = require('../config/env');
const Admin = require('../models/Admin');
const {
  validateLogin,
  validateUpdateProfile,
  validateChangePassword,
} = require('../validators/authValidator');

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

async function updateProfile(req, res, next) {
  try {
    const validation = validateUpdateProfile(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: validation.errors,
      });
    }

    const { name, email, profilePhoto } = validation.data;
    const updated = await Admin.findByIdAndUpdate(
      req.admin._id,
      { name, email, profilePhoto },
      { returnDocument: 'after', runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    return res.status(200).json({
      message: 'Profile updated successfully',
      admin: updated.toJSON(),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'An account with this email already exists',
      });
    }
    return next(error);
  }
}

async function changePassword(req, res, next) {
  try {
    const validation = validateChangePassword(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: validation.errors,
      });
    }

    const { currentPassword, newPassword } = validation.data;
    const admin = await Admin.findById(req.admin._id).select('+password');

    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    const matches = await admin.comparePassword(currentPassword);
    if (!matches) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    admin.password = newPassword;
    await admin.save();

    return res.status(200).json({ message: 'Password updated successfully' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  login,
  logout,
  getCurrentAdmin,
  updateProfile,
  changePassword,
};
