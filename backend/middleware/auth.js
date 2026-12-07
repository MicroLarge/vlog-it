const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

function extractToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    return header.slice(7);
  }
  return null;
}

function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload?.userId || !mongoose.isValidObjectId(payload.userId)) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
    req.userId = payload.userId;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

function optionalAuth(req, res, next) {
  const token = extractToken(req);
  if (token) {
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      if (payload?.userId && mongoose.isValidObjectId(payload.userId)) {
        req.userId = payload.userId;
      }
    } catch {
      // Ignore invalid or expired tokens; fall back to guest access
    }
  }
  next();
}

module.exports = { requireAuth, optionalAuth };
