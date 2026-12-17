const Review = require('../models/Review');
const Task = require('../models/Task');
const User = require('../models/User');
const { createNotification } = require('../utils/notifications');

const recalculateUserRating = async (userId) => {
  const stats = await Review.aggregate([
    { $match: { reviewee: userId } },
    {
      $group: {
        _id: '$reviewee',
        avg: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await User.findByIdAndUpdate(userId, {
      averageRating: Number(stats[0].avg.toFixed(2)),
      reviewCount: stats[0].count,
    });
  } else {
    await User.findByIdAndUpdate(userId, {
      averageRating: 0,
      reviewCount: 0,
    });
  }
};

const submitReview = async (req, res, next) => {
  try {
    const { taskId, rating, comment } = req.body;
    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }
    if (task.status !== 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'Reviews can only be submitted after the task is Completed.',
      });
    }

    const uid = String(req.user._id);
    const isProvider = String(task.provider) === uid;
    const isWorker = task.assignedWorker && String(task.assignedWorker) === uid;

    if (!isProvider && !isWorker) {
      return res.status(403).json({
        success: false,
        message: 'Only users directly associated with this completed task can submit reviews.',
      });
    }

    const revieweeId = isProvider ? task.assignedWorker : task.provider;
    if (!revieweeId) {
      return res.status(400).json({ success: false, message: 'No review target associated with task.' });
    }

    const existing = await Review.findOne({ task: task._id, reviewer: req.user._id });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'You have already submitted a review for this task.',
      });
    }

    const review = await Review.create({
      task: task._id,
      reviewer: req.user._id,
      reviewee: revieweeId,
      reviewerRole: isProvider ? 'provider' : 'worker',
      rating: Number(rating),
      comment,
    });

    await recalculateUserRating(revieweeId);

    await createNotification({
      user: revieweeId,
      type: 'review',
      title: 'New Review Received',
      message: `${req.user.fullName} left you a ${rating}-star review for "${task.title}".`,
      link: '/dashboard/reviews',
      relatedId: review._id,
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully.',
      review,
    });
  } catch (error) {
    next(error);
  }
};

const getReviewsForUser = async (req, res, next) => {
  try {
    const reviews = await Review.find({ reviewee: req.params.userId })
      .populate('reviewer', 'fullName avatarUrl location')
      .populate('task', 'title category completedAt')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, reviews });
  } catch (error) {
    next(error);
  }
};

const getMyReviews = async (req, res, next) => {
  try {
    const [received, given, completedTasks] = await Promise.all([
      Review.find({ reviewee: req.user._id })
        .populate('reviewer', 'fullName avatarUrl location')
        .populate('task', 'title category')
        .sort({ createdAt: -1 })
        .lean(),
      Review.find({ reviewer: req.user._id })
        .populate('reviewee', 'fullName avatarUrl location')
        .populate('task', 'title category')
        .sort({ createdAt: -1 })
        .lean(),
      Task.find({
        status: 'Completed',
        $or: [{ provider: req.user._id }, { assignedWorker: req.user._id }],
      })
        .populate('provider', 'fullName avatarUrl')
        .populate('assignedWorker', 'fullName avatarUrl')
        .sort({ confirmedAt: -1 })
        .lean(),
    ]);

    const reviewedTaskIds = new Set(given.map((r) => String(r.task?._id || r.task)));
    const pendingReviewTasks = completedTasks.filter(
      (t) => t.assignedWorker && !reviewedTaskIds.has(String(t._id))
    );

    res.json({
      success: true,
      received,
      given,
      pendingReviewTasks,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitReview,
  getReviewsForUser,
  getMyReviews,
};
