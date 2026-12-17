const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const { protect } = require('../middleware/auth');
const { requireAccountType } = require('../middleware/roleCheck');

router.post('/', protect, requireAccountType('skill_provider'), applicationController.applyToTask);
router.get('/my', protect, requireAccountType('skill_provider'), applicationController.getMyApplications);
router.get('/task/:taskId', protect, applicationController.getTaskApplications);
router.patch('/:id/respond', protect, requireAccountType('task_provider'), applicationController.respondToApplication);
router.patch('/:id/withdraw', protect, requireAccountType('skill_provider'), applicationController.withdrawApplication);

module.exports = router;
