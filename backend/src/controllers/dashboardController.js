const Task = require('../models/Task');
const Application = require('../models/Application');
const PaymentStatus = require('../models/PaymentStatus');
const SkillProfile = require('../models/SkillProfile');
const Notification = require('../models/Notification');
const { calculateTaskWorkerMatch } = require('../utils/skillMatcher');

const getDashboardOverview = async (req, res, next) => {
  try {
    const uid = req.user._id;

    const [
      postedTasks,
      assignedTasks,
      applications,
      incomingApplicationsCount,
      payments,
      skillProfile,
      recentNotifications,
      openTasks,
    ] = await Promise.all([
      Task.find({ provider: uid, removedByAdmin: false }).sort({ updatedAt: -1 }).lean(),
      Task.find({ assignedWorker: uid, removedByAdmin: false }).populate('provider', 'fullName avatarUrl location').sort({ updatedAt: -1 }).lean(),
      Application.find({ worker: uid }).populate('task', 'title category budget status location').sort({ createdAt: -1 }).lean(),
      Application.countDocuments({ provider: uid, status: 'Pending' }),
      PaymentStatus.find({ $or: [{ worker: uid }, { provider: uid }] }).populate('task', 'title').sort({ updatedAt: -1 }).lean(),
      SkillProfile.findOne({ user: uid }).lean(),
      Notification.find({ user: uid }).sort({ createdAt: -1 }).limit(8).lean(),
      Task.find({
        status: { $in: ['Open', 'Applied'] },
        provider: { $ne: uid },
        removedByAdmin: false,
      })
        .populate('provider', 'fullName location avatarUrl verificationStatus averageRating')
        .sort({ createdAt: -1 })
        .limit(15)
        .lean(),
    ]);

    const completedWorkerTasks = assignedTasks.filter((t) => t.status === 'Completed').length;
    const completedProviderTasks = postedTasks.filter((t) => t.status === 'Completed').length;
    const totalCompletedTasks = req.user.accountType === 'task_provider'
      ? completedProviderTasks
      : req.user.accountType === 'skill_provider'
      ? completedWorkerTasks
      : completedWorkerTasks + completedProviderTasks;

    const activeStatuses = ['Open', 'Applied', 'Assigned', 'In Progress', 'Awaiting Confirmation'];
    const activeTasksCount =
      postedTasks.filter((t) => activeStatuses.includes(t.status)).length +
      assignedTasks.filter((t) => activeStatuses.includes(t.status)).length;

    const pendingApplicationsCount =
      req.user.accountType === 'task_provider'
        ? incomingApplicationsCount
        : req.user.accountType === 'both'
        ? applications.filter((a) => a.status === 'Pending').length + incomingApplicationsCount
        : applications.filter((a) => a.status === 'Pending').length;

    const workerPayments = payments.filter((p) => String(p.worker) === String(uid));
    const providerPayments = payments.filter((p) => String(p.provider) === String(uid));

    const totalEarnings = workerPayments
      .filter((p) => p.status === 'Completed')
      .reduce((sum, p) => sum + p.agreedAmount, 0);

    const totalPaid = providerPayments
      .filter((p) => p.status === 'Completed')
      .reduce((sum, p) => sum + p.agreedAmount, 0);

    const pendingPaymentsAmount =
      workerPayments.filter((p) => p.status !== 'Completed').reduce((s, p) => s + p.agreedAmount, 0) +
      providerPayments.filter((p) => p.status !== 'Completed').reduce((s, p) => s + p.agreedAmount, 0);

    // Recommended tasks scored with transparent skill matcher
    const recommendedTasks = openTasks
      .map((t) => ({
        ...t,
        match: calculateTaskWorkerMatch(t, req.user, skillProfile),
      }))
      .sort((a, b) => b.match.overallScore - a.match.overallScore)
      .slice(0, 4);

    // Upcoming work (Assigned, In Progress, Awaiting Confirmation)
    const upcomingWork = [
      ...assignedTasks.filter((t) => ['Assigned', 'In Progress', 'Awaiting Confirmation'].includes(t.status)).map((t) => ({ ...t, roleInTask: 'worker' })),
      ...postedTasks.filter((t) => ['Assigned', 'In Progress', 'Awaiting Confirmation'].includes(t.status)).map((t) => ({ ...t, roleInTask: 'provider' })),
    ].slice(0, 5);

    // Monthly performance series (last 6 months from real user tasks/payments)
    const monthLabels = [];
    const now = new Date();
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthLabels.push({
        key: `${d.getFullYear()}-${d.getMonth()}`,
        month: d.toLocaleString('en-IN', { month: 'short' }),
        earnings: 0,
        spending: 0,
        tasks: 0,
      });
    }

    for (const p of workerPayments.filter((w) => w.status === 'Completed')) {
      const dt = new Date(p.paymentConfirmationDate || p.updatedAt);
      const bucket = monthLabels.find((m) => m.key === `${dt.getFullYear()}-${dt.getMonth()}`);
      if (bucket) bucket.earnings += p.agreedAmount;
    }

    for (const p of providerPayments.filter((w) => w.status === 'Completed')) {
      const dt = new Date(p.paymentConfirmationDate || p.updatedAt);
      const bucket = monthLabels.find((m) => m.key === `${dt.getFullYear()}-${dt.getMonth()}`);
      if (bucket) bucket.spending += p.agreedAmount;
    }

    for (const t of [...assignedTasks, ...postedTasks].filter((x) => x.status === 'Completed')) {
      const dt = new Date(t.confirmedAt || t.updatedAt);
      const bucket = monthLabels.find((m) => m.key === `${dt.getFullYear()}-${dt.getMonth()}`);
      if (bucket) bucket.tasks += 1;
    }

    res.json({
      success: true,
      metrics: {
        totalCompletedTasks,
        activeTasksCount,
        pendingApplicationsCount,
        totalEarnings,
        totalPaid,
        pendingPaymentsAmount,
        averageRating: req.user.averageRating || 0,
        reviewCount: req.user.reviewCount || 0,
        verificationStatus: req.user.verificationStatus,
      },
      recommendedTasks,
      upcomingWork,
      recentActivities: recentNotifications,
      performanceChart: monthLabels,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardOverview };
