const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const { avatarUpload } = require('../config/upload');

router.post('/register', authLimiter, authController.register);
router.post('/login', authLimiter, authController.login);
router.post('/forgot-password', authLimiter, authController.forgotPassword);
router.post('/reset-password', authLimiter, authController.resetPassword);

router.get('/me', protect, authController.getMe);
router.put('/account', protect, avatarUpload.single('avatar'), authController.updateAccount);
router.put('/change-password', protect, authController.changePassword);

module.exports = router;
