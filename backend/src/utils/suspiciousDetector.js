const User = require('../models/User');
const Task = require('../models/Task');
const Report = require('../models/Report');
const PaymentStatus = require('../models/PaymentStatus');

/**
 * Rule-based Suspicious Account Detection.
 * Flags accounts with risk indicators for human admin review without assuming guilt.
 */
const evaluateSuspiciousAccounts = async () => {
  const users = await User.find({ role: 'user' }).select('-passwordHash').lean();
  const reports = await Report.find({}).lean();
  const tasks = await Task.find({}).lean();
  const payments = await PaymentStatus.find({}).lean();

  const flagged = [];
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

  for (const user of users) {
    const uid = String(user._id);
    const indicators = [];
    let riskScore = 0;

    // 1. Multiple reports against user
    const userReports = reports.filter((r) => String(r.reportedUser) === uid);
    const openReports = userReports.filter((r) => r.status === 'Open' || r.status === 'Under Investigation');
    if (userReports.length >= 2) {
      indicators.push({
        rule: 'Multiple Reports',
        severity: userReports.length >= 3 ? 'high' : 'medium',
        detail: `${userReports.length} total report(s) filed (${openReports.length} open)`,
      });
      riskScore += userReports.length * 20;
    } else if (openReports.length === 1) {
      indicators.push({
        rule: 'Active Report',
        severity: 'low',
        detail: `1 open report (${openReports[0].category}) awaiting review`,
      });
      riskScore += 15;
    }

    // 2. Tasks removed by admin or cancelled frequently
    const userTasks = tasks.filter((t) => String(t.provider) === uid);
    const removedTasks = userTasks.filter((t) => t.removedByAdmin);
    if (removedTasks.length > 0) {
      indicators.push({
        rule: 'Removed Tasks',
        severity: removedTasks.length >= 2 ? 'high' : 'medium',
        detail: `${removedTasks.length} task(s) previously removed by admin`,
      });
      riskScore += removedTasks.length * 25;
    }

    // 3. Duplicate / misleading task titles posted by same user
    const titleCounts = {};
    for (const t of userTasks) {
      const normTitle = (t.title || '').trim().toLowerCase();
      titleCounts[normTitle] = (titleCounts[normTitle] || 0) + 1;
    }
    const duplicates = Object.entries(titleCounts).filter(([, count]) => count >= 2);
    if (duplicates.length > 0) {
      indicators.push({
        rule: 'Duplicate Task Postings',
        severity: 'medium',
        detail: `Repeated identical task title "${duplicates[0][0]}" (${duplicates[0][1]} times)`,
      });
      riskScore += 20;
    }

    // 4. Rapid task posting burst in 24h
    const recentTasks = userTasks.filter((t) => new Date(t.createdAt) >= oneDayAgo);
    if (recentTasks.length >= 5) {
      indicators.push({
        rule: 'High-Frequency Task Burst',
        severity: 'medium',
        detail: `${recentTasks.length} tasks created within the last 24 hours`,
      });
      riskScore += 20;
    }

    // 5. Rejected verification or overdue pending payments
    if (user.verificationStatus === 'Rejected') {
      indicators.push({
        rule: 'Rejected Verification',
        severity: 'medium',
        detail: 'Task poster verification was previously rejected',
      });
      riskScore += 15;
    }

    const overduePayments = payments.filter(
      (p) =>
        String(p.provider) === uid &&
        p.status === 'Pending' &&
        Date.now() - new Date(p.taskCompletionDate).getTime() > 14 * 24 * 60 * 60 * 1000
    );
    if (overduePayments.length > 0) {
      indicators.push({
        rule: 'Long-Pending Payments',
        severity: 'medium',
        detail: `${overduePayments.length} completed task(s) awaiting payment confirmation for >14 days`,
      });
      riskScore += overduePayments.length * 15;
    }

    if (indicators.length > 0) {
      flagged.push({
        user,
        riskScore: Math.min(100, riskScore),
        riskLevel: riskScore >= 50 ? 'High' : riskScore >= 25 ? 'Medium' : 'Low',
        indicators,
        stats: {
          totalReports: userReports.length,
          totalTasks: userTasks.length,
          removedTasks: removedTasks.length,
          overduePayments: overduePayments.length,
        },
      });
    }
  }

  flagged.sort((a, b) => b.riskScore - a.riskScore);
  return flagged;
};

module.exports = { evaluateSuspiciousAccounts };
