const express = require('express');
const router = express.Router();
const verificationController = require('../controllers/verificationController');
const { protect } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/roleCheck');
const { verificationUpload } = require('../config/upload');
const { sensitiveActionLimiter } = require('../middleware/rateLimiter');

router.get('/me', protect, verificationController.getMyVerification);
router.post(
  '/submit',
  protect,
  sensitiveActionLimiter,
  verificationUpload.fields([
    { name: 'profilePhoto', maxCount: 1 },
    { name: 'verificationDocument', maxCount: 1 },
    { name: 'proofOfWorkFiles', maxCount: 5 },
  ]),
  verificationController.submitVerification
);

// Protected file download/preview (only owner or admin)
router.get('/file/:verificationId/:fileType/:fileIndex?', protect, verificationController.getSecureDocument);

// Admin verification routes
router.get('/admin/list', protect, requireAdmin, verificationController.adminListVerifications);
router.get('/admin/:id', protect, requireAdmin, verificationController.adminGetVerificationDetails);
router.patch('/admin/:id/action', protect, requireAdmin, verificationController.adminTakeAction);

module.exports = router;
