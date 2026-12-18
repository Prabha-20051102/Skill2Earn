const jwt = require('jsonwebtoken');
const User = require('../models/User');
const BlockedPhone = require('../models/BlockedPhone');
const { jwtSecret } = require('../config/env');
const { normalizePhone } = require('../utils/phoneUtils');

const extractToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }
  if (req.query && req.query.token) {
    return req.query.token;
  }
  return null;
};

const protect = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required. Please log in.' });
    }

    const decoded = jwt.verify(token, jwtSecret);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Account no longer exists.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Your account is deactivated.' });
    }

    if (user.isSuspended) {
      return res.status(403).json({
        success: false,
        message: `Your account is suspended${user.suspensionReason ? `: ${user.suspensionReason}` : '.'}`,
      });
    }

    const blockedPhone = await BlockedPhone.findOne({
      normalizedPhone: normalizePhone(user.phone),
      isActive: true,
    });
    if (blockedPhone) {
      return res.status(403).json({
        success: false,
        message: `This phone number is blocked${blockedPhone.reason ? `: ${blockedPhone.reason}` : '.'}`,
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Session expired. Please log in again.' });
    }
    return res.status(401).json({ success: false, message: 'Invalid authentication token.' });
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) {
      return next();
    }
    const decoded = jwt.verify(token, jwtSecret);
    const user = await User.findById(decoded.id);
    if (user && user.isActive && !user.isSuspended) {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional tokens
  }
  next();
};

module.exports = { protect, optionalAuth };
