const User = require('../models/User');
const Task = require('../models/Task');
const Application = require('../models/Application');
const PaymentStatus = require('../models/PaymentStatus');
const TaskPosterVerification = require('../models/TaskPosterVerification');
const Report = require('../models/Report');
const Review = require('../models/Review');
const AdminAuditLog = require('../models/AdminAuditLog');
const BlockedPhone = require('../models/BlockedPhone');
const { evaluateSuspiciousAccounts } = require('../utils/suspiciousDetector');
const { logAdminAction } = require('../utils/auditLogger');
const { createNotification } = require('../utils/notifications');
const { normalizePhone } = require('../utils/phoneUtils');

const getAdminOverview = async (req, res, next) => {
  try {
    const [
      users,
      tasks,
      verifications,
      payments,
      reports,
      recentLogs,
    ] = await Promise.all([
      User.find({ role: 'user' }).select('accountType verificationStatus isSuspended createdAt').lean(),
      Task.find({ removedByAdmin: false }).select('status category createdAt').lean(),
      TaskPosterVerification.find({}).select('status').lean(),
      PaymentStatus.find({}).select('status agreedAmount').lean(),
      Report.find({}).select('status reportedUser').lean(),
      AdminAuditLog.find({}).populate('adminId', 'fullName').populate('targetUserId', 'fullName').sort({ timestamp: -1 }).limit(10).lean(),
    ]);

    const totalUsers = users.length;
    const totalTaskProviders = users.filter((u) => u.accountType === 'task_provider' || u.accountType === 'both').length;
    const totalSkillProviders = users.filter((u) => u.accountType === 'skill_provider' || u.accountType === 'both').length;

    const publishedTasks = tasks.filter((t) => t.status !== 'Draft').length;
    const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
    const activeTasks = tasks.filter((t) => ['Open', 'Applied', 'Assigned', 'In Progress', 'Awaiting Confirmation'].includes(t.status)).length;

    const pendingVerifications = verifications.filter((v) => v.status === 'Pending' || v.status === 'Under Review').length;
    const verifiedPosters = verifications.filter((v) => v.status === 'Verified').length;
    const pendingPayments = payments.filter((p) => p.status !== 'Completed').length;
    const reportedAccounts = new Set(reports.filter((r) => r.reportedUser && r.status !== 'Dismissed').map((r) => String(r.reportedUser))).size;

    res.json({
      success: true,
      overview: {
        totalUsers,
        totalTaskProviders,
        totalSkillProviders,
        totalPublishedTasks: publishedTasks,
        completedTasks,
        activeTasks,
        pendingVerificationRequests: pendingVerifications,
        verifiedTaskPosters: verifiedPosters,
        pendingPayments,
        reportedAccounts,
      },
      recentAuditLogs: recentLogs,
    });
  } catch (error) {
    next(error);
  }
};

const listUsers = async (req, res, next) => {
  try {
    const { search, role: accountTypeFilter, status } = req.query;
    const filter = { role: 'user' };
    if (accountTypeFilter && accountTypeFilter !== 'All') filter.accountType = accountTypeFilter;
    if (status === 'Suspended') filter.isSuspended = true;
    if (status === 'Active') filter.isSuspended = false;

    let users = await User.find(filter).select('-passwordHash').sort({ createdAt: -1 }).lean();
    if (search) {
      const q = search.trim().toLowerCase();
      users = users.filter(
        (u) =>
          u.fullName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.phone.toLowerCase().includes(q) ||
          u.location.toLowerCase().includes(q)
      );
    }

    res.json({ success: true, users });
  } catch (error) {
    next(error);
  }
};

const toggleUserSuspension = async (req, res, next) => {
  try {
    const { suspend, reason = '' } = req.body;
    const user = await User.findById(req.params.id);
    if (!user || user.role === 'admin') {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (suspend && !reason.trim()) {
      return res.status(400).json({ success: false, message: 'Suspension reason is required.' });
    }

    user.isSuspended = Boolean(suspend);
    user.suspensionReason = suspend ? reason.trim() : '';
    if (suspend && user.verificationStatus === 'Verified') {
      user.verificationStatus = 'Suspended';
      await TaskPosterVerification.findOneAndUpdate(
        { user: user._id },
        { $set: { status: 'Suspended', adminRemarks: reason.trim(), adminId: req.user._id, reviewedAt: new Date() } }
      );
    } else if (!suspend && user.verificationStatus === 'Suspended') {
      user.verificationStatus = 'Pending';
      await TaskPosterVerification.findOneAndUpdate(
        { user: user._id },
        { $set: { status: 'Pending', adminRemarks: 'Account reactivated by admin', adminId: req.user._id, reviewedAt: new Date() } }
      );
    }

    await user.save();

    await logAdminAction({
      adminId: req.user._id,
      targetUserId: user._id,
      targetEntity: 'User',
      targetEntityId: user._id,
      action: suspend ? 'USER_SUSPENDED' : 'USER_REACTIVATED',
      reason: reason.trim(),
    });

    await createNotification({
      user: user._id,
      type: 'system',
      title: suspend ? 'Account Suspended' : 'Account Reactivated',
      message: suspend
        ? `Your account has been suspended: ${reason.trim()}`
        : 'Your Skill2Earn account has been reactivated by an administrator.',
      link: '/dashboard',
    });

    res.json({
      success: true,
      message: suspend ? 'User suspended.' : 'User reactivated.',
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

const listAllTasks = async (req, res, next) => {
  try {
    const { status, category, search } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;
    if (category && category !== 'All') filter.category = category;

    let tasks = await Task.find(filter)
      .populate('provider', 'fullName email location verificationStatus')
      .populate('assignedWorker', 'fullName email')
      .sort({ createdAt: -1 })
      .lean();

    if (search) {
      const q = search.trim().toLowerCase();
      tasks = tasks.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.provider?.fullName || '').toLowerCase().includes(q) ||
          t.location.toLowerCase().includes(q)
      );
    }

    res.json({ success: true, tasks });
  } catch (error) {
    next(error);
  }
};

const removeTaskByAdmin = async (req, res, next) => {
  try {
    const { reason } = req.body;
    if (!reason || !reason.trim()) {
      return res.status(400).json({ success: false, message: 'Removal reason is required.' });
    }
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    task.removedByAdmin = true;
    task.removalReason = reason.trim();
    task.status = 'Cancelled';
    task.cancelledAt = new Date();
    await task.save();

    await logAdminAction({
      adminId: req.user._id,
      targetUserId: task.provider,
      targetEntity: 'Task',
      targetEntityId: task._id,
      action: 'TASK_REMOVED',
      reason: reason.trim(),
    });

    await createNotification({
      user: task.provider,
      type: 'task_status',
      title: 'Task Removed by Moderation',
      message: `Your task "${task.title}" was removed by an admin: ${reason.trim()}`,
      link: '/dashboard',
    });

    res.json({ success: true, message: 'Task removed.', task });
  } catch (error) {
    next(error);
  }
};

const listAllApplications = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;

    const applications = await Application.find(filter)
      .populate('task', 'title category budget status location')
      .populate('worker', 'fullName email location averageRating')
      .populate('provider', 'fullName email')
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    res.json({ success: true, applications });
  } catch (error) {
    next(error);
  }
};

const listAllPayments = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;

    let payments = await PaymentStatus.find(filter)
      .populate('task', 'title category location status')
      .populate('provider', 'fullName email location')
      .populate('worker', 'fullName email location')
      .sort({ updatedAt: -1 })
      .lean();

    if (search) {
      const q = search.trim().toLowerCase();
      payments = payments.filter(
        (p) =>
          (p.task?.title || '').toLowerCase().includes(q) ||
          (p.provider?.fullName || '').toLowerCase().includes(q) ||
          (p.worker?.fullName || '').toLowerCase().includes(q)
      );
    }

    const totalPending = payments.filter((p) => p.status !== 'Completed').reduce((s, p) => s + p.agreedAmount, 0);
    const totalCompleted = payments.filter((p) => p.status === 'Completed').reduce((s, p) => s + p.agreedAmount, 0);
    const overdueCount = payments.filter(
      (p) =>
        p.status !== 'Completed' &&
        Date.now() - new Date(p.taskCompletionDate).getTime() > 14 * 24 * 60 * 60 * 1000
    ).length;

    res.json({
      success: true,
      note: 'Read-only monitoring view. Payment completion requires Skill Provider receipt confirmation.',
      summary: { totalPending, totalCompleted, overdueCount, totalRecords: payments.length },
      payments,
    });
  } catch (error) {
    next(error);
  }
};

const listAllReports = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;

    const reports = await Report.find(filter)
      .populate('reporter', 'fullName email phone location')
      .populate('reportedUser', 'fullName email phone location verificationStatus isSuspended')
      .populate('relatedTask', 'title category status budget')
      .populate('relatedPayment', 'agreedAmount status isDisputed')
      .populate('handledBy', 'fullName')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, reports });
  } catch (error) {
    next(error);
  }
};

const updateReportStatus = async (req, res, next) => {
  try {
    const { status, adminRemarks = '', resolutionNotes = '' } = req.body;
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }

    if (!['Open', 'Under Investigation', 'Resolved', 'Dismissed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid report status.' });
    }

    report.status = status;
    if (adminRemarks) report.adminRemarks = adminRemarks.trim();
    if (resolutionNotes) report.resolutionNotes = resolutionNotes.trim();
    report.handledBy = req.user._id;
    if (status === 'Resolved' || status === 'Dismissed') {
      report.resolvedAt = new Date();
    }
    report.actionHistory.push({
      adminId: req.user._id,
      action: `STATUS_${status.toUpperCase().replace(/\s+/g, '_')}`,
      remarks: (resolutionNotes || adminRemarks).trim(),
      timestamp: new Date(),
    });
    await report.save();

    await logAdminAction({
      adminId: req.user._id,
      targetUserId: report.reportedUser,
      targetEntity: 'Report',
      targetEntityId: report._id,
      action: `REPORT_${status.toUpperCase().replace(/\s+/g, '_')}`,
      reason: (resolutionNotes || adminRemarks).trim(),
    });

    await createNotification({
      user: report.reporter,
      type: 'report',
      title: `Report Update: ${status}`,
      message: `Your report (${report.category}) status was updated to ${status}.`,
      link: '/dashboard',
      relatedId: report._id,
    });

    res.json({ success: true, message: 'Report updated.', report });
  } catch (error) {
    next(error);
  }
};

const listAllReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({})
      .populate('reviewer', 'fullName email')
      .populate('reviewee', 'fullName email averageRating')
      .populate('task', 'title category')
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    res.json({ success: true, reviews });
  } catch (error) {
    next(error);
  }
};

const getSuspiciousAccounts = async (req, res, next) => {
  try {
    const flaggedAccounts = await evaluateSuspiciousAccounts();
    res.json({
      success: true,
      note: 'Rule-based indicators flag accounts for admin review; flags do not imply automatic guilt.',
      flaggedAccounts,
    });
  } catch (error) {
    next(error);
  }
};

const getAnalytics = async (req, res, next) => {
  try {
    const [users, tasks, verifications, payments] = await Promise.all([
      User.find({ role: 'user' }).select('createdAt accountType isDemo').lean(),
      Task.find({ removedByAdmin: false }).select('category status createdAt budget isDemo').lean(),
      TaskPosterVerification.find({}).select('status submittedAt').lean(),
      PaymentStatus.find({}).select('status agreedAmount createdAt').lean(),
    ]);

    // Category distribution
    const categoryMap = {};
    for (const cat of Task.CATEGORIES) categoryMap[cat] = 0;
    for (const t of tasks) {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + 1;
    }
    const categoryDistribution = Object.entries(categoryMap).map(([name, count]) => ({ name, count }));

    // Task status breakdown
    const statusMap = {};
    for (const t of tasks) {
      statusMap[t.status] = (statusMap[t.status] || 0) + 1;
    }
    const taskStatusStats = Object.entries(statusMap).map(([status, count]) => ({ status, count }));

    // Verification statistics
    const verificationStats = [
      { status: 'Verified', count: verifications.filter((v) => v.status === 'Verified').length },
      { status: 'Pending', count: verifications.filter((v) => v.status === 'Pending').length },
      { status: 'Under Review', count: verifications.filter((v) => v.status === 'Under Review').length },
      { status: 'Rejected', count: verifications.filter((v) => v.status === 'Rejected').length },
      { status: 'Suspended', count: verifications.filter((v) => v.status === 'Suspended').length },
    ];

    // Payment statistics
    const pendingPayments = payments.filter((p) => p.status === 'Pending');
    const completedPayments = payments.filter((p) => p.status === 'Completed');
    const paymentStats = [
      {
        name: 'Completed',
        count: completedPayments.length,
        amount: completedPayments.reduce((s, p) => s + p.agreedAmount, 0),
      },
      {
        name: 'Pending',
        count: pendingPayments.length,
        amount: pendingPayments.reduce((s, p) => s + p.agreedAmount, 0),
      },
    ];

    // Monthly trends computed directly from live MongoDB records (last 6 months)
    const now = new Date();
    const monthlyTrends = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextMonth = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const monthUsers = users.filter((u) => {
        const dt = new Date(u.createdAt);
        return dt >= d && dt < nextMonth;
      }).length;
      const monthTasks = tasks.filter((t) => {
        const dt = new Date(t.createdAt);
        return dt >= d && dt < nextMonth;
      }).length;
      const monthCompleted = tasks.filter((t) => {
        if (t.status !== 'Completed') return false;
        const dt = new Date(t.createdAt);
        return dt >= d && dt < nextMonth;
      }).length;

      monthlyTrends.push({
        month: d.toLocaleString('en-IN', { month: 'short' }),
        users: monthUsers,
        tasks: monthTasks,
        completed: monthCompleted,
      });
    }

    res.json({
      success: true,
      trends: monthlyTrends,
      categoryDistribution,
      taskStatusStats,
      verificationStats,
      paymentStats,
      totals: {
        users: users.length,
        tasks: tasks.length,
        completedTasks: tasks.filter((t) => t.status === 'Completed').length,
        totalPaymentVolume: payments.reduce((s, p) => s + p.agreedAmount, 0),
      },
    });
  } catch (error) {
    next(error);
  }
};

const blockUserPhone = async (req, res, next) => {
  try {
    const { reason, reportId = null, paymentId = null, suspendAccount = true } = req.body;
    const user = await User.findById(req.params.id);
    if (!user || user.role === 'admin') {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    if (!reason || !reason.trim()) {
      return res.status(400).json({ success: false, message: 'A reason is required to block a phone number.' });
    }

    const canonical = normalizePhone(user.phone);
    const blockedEntry = await BlockedPhone.findOneAndUpdate(
      { normalizedPhone: canonical },
      {
        $set: {
          normalizedPhone: canonical,
          rawPhone: user.phone,
          user: user._id,
          reason: reason.trim(),
          relatedReport: reportId || null,
          relatedPayment: paymentId || null,
          blockedBy: req.user._id,
          isActive: true,
          unblockedBy: null,
          unblockedAt: null,
        },
      },
      { new: true, upsert: true }
    );

    if (suspendAccount) {
      user.isSuspended = true;
      user.suspensionReason = `Phone blocked: ${reason.trim()}`;
      user.verificationStatus = 'Suspended';
      await user.save();

      await TaskPosterVerification.findOneAndUpdate(
        { user: user._id },
        {
          $set: {
            status: 'Suspended',
            adminRemarks: reason.trim(),
            adminId: req.user._id,
            reviewedAt: new Date(),
          },
        }
      );

      await Task.updateMany(
        { provider: user._id, status: { $in: ['Draft', 'Open', 'Applied'] } },
        { $set: { status: 'Cancelled', cancelledAt: new Date(), removalReason: 'Provider phone blocked for fraud' } }
      );
    }

    if (reportId) {
      await Report.findByIdAndUpdate(reportId, {
        $set: {
          status: 'Resolved',
          handledBy: req.user._id,
          resolvedAt: new Date(),
          resolutionNotes: `Phone number ${user.phone} blocked and account suspended.`,
        },
        $push: {
          actionHistory: {
            adminId: req.user._id,
            action: 'PHONE_BLOCKED_AND_SUSPENDED',
            remarks: reason.trim(),
            timestamp: new Date(),
          },
        },
      });
    }

    await logAdminAction({
      adminId: req.user._id,
      targetUserId: user._id,
      targetEntity: 'BlockedPhone',
      targetEntityId: blockedEntry._id,
      action: 'PHONE_NUMBER_BLOCKED',
      reason: reason.trim(),
      metadata: { phone: user.phone, normalizedPhone: canonical },
    });

    await createNotification({
      user: user._id,
      type: 'system',
      title: 'Phone Number Blocked & Account Suspended',
      message: `Your phone number and account were blocked due to: ${reason.trim()}`,
      link: '/dashboard',
    });

    res.json({
      success: true,
      message: `Phone number ${user.phone} has been blocked and account suspended.`,
      blockedPhone: blockedEntry,
    });
  } catch (error) {
    next(error);
  }
};

const listBlockedPhones = async (req, res, next) => {
  try {
    const blockedPhones = await BlockedPhone.find({ isActive: true })
      .populate('user', 'fullName email phone location accountType isSuspended')
      .populate('blockedBy', 'fullName')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, blockedPhones });
  } catch (error) {
    next(error);
  }
};

const unblockPhone = async (req, res, next) => {
  try {
    const entry = await BlockedPhone.findById(req.params.id);
    if (!entry) {
      return res.status(404).json({ success: false, message: 'Blocked phone record not found.' });
    }
    entry.isActive = false;
    entry.unblockedBy = req.user._id;
    entry.unblockedAt = new Date();
    await entry.save();

    await logAdminAction({
      adminId: req.user._id,
      targetUserId: entry.user,
      targetEntity: 'BlockedPhone',
      targetEntityId: entry._id,
      action: 'PHONE_NUMBER_UNBLOCKED',
      reason: 'Unblocked by administrator',
    });

    res.json({ success: true, message: `Phone number ${entry.rawPhone} unblocked.` });
  } catch (error) {
    next(error);
  }
};

const getAuditLogs = async (req, res, next) => {
  try {
    const logs = await AdminAuditLog.find({})
      .populate('adminId', 'fullName email')
      .populate('targetUserId', 'fullName email')
      .sort({ timestamp: -1 })
      .limit(100)
      .lean();

    res.json({ success: true, logs });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminOverview,
  listUsers,
  toggleUserSuspension,
  listAllTasks,
  removeTaskByAdmin,
  listAllApplications,
  listAllPayments,
  listAllReports,
  updateReportStatus,
  listAllReviews,
  getSuspiciousAccounts,
  getAnalytics,
  getAuditLogs,
  blockUserPhone,
  listBlockedPhones,
  unblockPhone,
};
