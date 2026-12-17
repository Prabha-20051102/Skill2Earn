const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { protect, optionalAuth } = require('../middleware/auth');
const { requireAccountType } = require('../middleware/roleCheck');

router.get('/', optionalAuth, taskController.getTasks);
router.get('/my/posted', protect, requireAccountType('task_provider'), taskController.getMyPostedTasks);
router.get('/my/assigned', protect, requireAccountType('skill_provider'), taskController.getMyAssignedTasks);
router.get('/:id', optionalAuth, taskController.getTaskById);
router.get('/:id/matches', protect, taskController.getMatchedWorkersForTask);

router.post('/', protect, requireAccountType('task_provider'), taskController.createTask);
router.post('/:id/publish', protect, requireAccountType('task_provider'), taskController.publishTask);
router.put('/:id', protect, requireAccountType('task_provider'), taskController.updateTask);
router.patch('/:id/status', protect, taskController.transitionTaskStatus);
router.delete('/:id', protect, requireAccountType('task_provider'), taskController.deleteDraftTask);

module.exports = router;
