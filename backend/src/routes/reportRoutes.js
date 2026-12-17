const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { protect } = require('../middleware/auth');
const { sensitiveActionLimiter } = require('../middleware/rateLimiter');

router.post('/', protect, sensitiveActionLimiter, reportController.createReport);
router.get('/my', protect, reportController.getMyReports);

module.exports = router;
