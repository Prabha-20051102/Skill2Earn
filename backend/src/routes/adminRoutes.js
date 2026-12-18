const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/roleCheck');

router.use(protect, requireAdmin);

router.get('/overview', adminController.getAdminOverview);
router.get('/users', adminController.listUsers);
router.patch('/users/:id/suspend', adminController.toggleUserSuspension);
router.post('/users/:id/block-phone', adminController.blockUserPhone);
router.get('/blocked-phones', adminController.listBlockedPhones);
router.patch('/blocked-phones/:id/unblock', adminController.unblockPhone);
router.get('/tasks', adminController.listAllTasks);
router.patch('/tasks/:id/remove', adminController.removeTaskByAdmin);
router.get('/applications', adminController.listAllApplications);
router.get('/payments', adminController.listAllPayments);
router.get('/reports', adminController.listAllReports);
router.patch('/reports/:id', adminController.updateReportStatus);
router.get('/reviews', adminController.listAllReviews);
router.get('/suspicious', adminController.getSuspiciousAccounts);
router.get('/analytics', adminController.getAnalytics);
router.get('/audit-logs', adminController.getAuditLogs);

module.exports = router;
