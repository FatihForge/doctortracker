const jwt = require('jsonwebtoken');
const env = require('../config/env');
const Admin = require('../models/Admin');

function extractToken(req) {
  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }

  return null;
}

/**
 * Verify JWT from HTTP-only cookie or Bearer header and attach req.user.
 */
async function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  if (!env.jwtSecret) {
    return res.status(500).json({ message: 'Authentication configuration error' });
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const admin = await Admin.findById(decoded.sub);

    if (!admin) {
      return res.status(401).json({ message: 'Authenticated admin no longer exists' });
    }

    req.admin = admin;
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token has expired' });
    }
    return res.status(401).json({ message: 'Invalid authentication token' });
  }
}

module.exports = { requireAuth };
