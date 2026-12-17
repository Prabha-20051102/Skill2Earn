const Report = require('../models/Report');
const User = require('../models/User');
const { createNotification } = require('../utils/notifications');

const createReport = async (req, res, next) => {
  try {
    const { reportedUserId, relatedTaskId, relatedPaymentId, category, description } = req.body;

    if (!category || !description) {
      return res.status(400).json({
        success: false,
        message: 'Report category and description are required.',
      });
    }

    const report = await Report.create({
      reporter: req.user._id,
      reportedUser: reportedUserId || null,
      relatedTask: relatedTaskId || null,
      relatedPayment: relatedPaymentId || null,
      category,
      description,
    });

    // Notify admins
    const admins = await User.find({ role: 'admin' }).select('_id').lean();
    for (const admin of admins) {
      await createNotification({
        user: admin._id,
        type: 'report',
        title: `New Report: ${category}`,
        message: `${req.user.fullName} submitted a report requiring review.`,
        link: '/admin/reports',
        relatedId: report._id,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Report submitted successfully. Our moderation team will review it.',
      report,
    });
  } catch (error) {
    next(error);
  }
};

const getMyReports = async (req, res, next) => {
  try {
    const reports = await Report.find({ reporter: req.user._id })
      .populate('reportedUser', 'fullName email')
      .populate('relatedTask', 'title status')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, reports });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReport,
  getMyReports,
};
