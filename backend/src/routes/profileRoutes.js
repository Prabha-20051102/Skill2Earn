const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const { protect } = require('../middleware/auth');

router.get('/talent', profileController.listTalent);
router.get('/me', protect, profileController.getMyProfile);
router.put('/me', protect, profileController.upsertMyProfile);
router.get('/:userId', profileController.getPublicProfile);

module.exports = router;
