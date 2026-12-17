const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

router.post('/', protect, reviewController.submitReview);
router.get('/my', protect, reviewController.getMyReviews);
router.get('/user/:userId', reviewController.getReviewsForUser);

module.exports = router;
