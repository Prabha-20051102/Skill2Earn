const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
const { sensitiveActionLimiter } = require('../middleware/rateLimiter');

router.get('/', protect, paymentController.getMyPayments);
router.get('/:id', protect, paymentController.getPaymentById);
router.patch('/:id/mark-sent', protect, sensitiveActionLimiter, paymentController.markPaymentSent);
router.patch('/:id/confirm', protect, sensitiveActionLimiter, paymentController.confirmPayment);
router.post('/:id/report-fraud', protect, sensitiveActionLimiter, paymentController.reportFraudulentPayment);

module.exports = router;
