const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin privileges are required to perform this action.',
    });
  }
  next();
};

const requireAccountType = (...allowedTypes) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }
    if (req.user.role === 'admin') {
      return next();
    }
    if (allowedTypes.includes(req.user.accountType) || req.user.accountType === 'both') {
      return next();
    }
    return res.status(403).json({
      success: false,
      message: `This feature requires a ${allowedTypes.join(' or ')} account.`,
    });
  };
};

const requireVerifiedProvider = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }
  if (req.user.verificationStatus !== 'Verified') {
    return res.status(403).json({
      success: false,
      code: 'VERIFICATION_REQUIRED',
      verificationStatus: req.user.verificationStatus,
      message:
        'Your account verification is pending. Complete verification to publish your task on Skill2Earn.',
    });
  }
  next();
};

module.exports = {
  requireAdmin,
  requireAccountType,
  requireVerifiedProvider,
};
