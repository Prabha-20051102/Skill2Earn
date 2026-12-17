const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
const { sensitiveActionLimiter } = require('../middleware/rateLimiter');

router.get('/', protect, paymentController.getMyPayments);
router.get('/:id', protect, paymentController.getPaymentById);
router.patch('/:id/confirm', protect, sensitiveActionLimiter, paymentController.confirmPayment);

module.exports = router;
