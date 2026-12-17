const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

router.get('/conversations', protect, messageController.getConversations);
router.get('/:peerId', protect, messageController.getMessagesWithPeer);
router.post('/', protect, messageController.sendMessage);

module.exports = router;
