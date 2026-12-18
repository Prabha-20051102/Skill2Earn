const PaymentStatus = require('../models/PaymentStatus');
const Task = require('../models/Task');
const User = require('../models/User');
const Report = require('../models/Report');
const { createNotification } = require('../utils/notifications');

const VALID_PAYMENT_STATUSES = ['Pending', 'Awaiting Worker Confirmation', 'Completed', 'Disputed'];

const getMyPayments = async (req, res, next) => {
  try {
    const { view = 'all', status, search, fromDate, toDate } = req.query;
    const userId = req.user._id;

    const filter = {};
    if (view === 'worker') {
      filter.worker = userId;
    } else if (view === 'provider') {
      filter.provider = userId;
    } else {
      filter.$or = [{ worker: userId }, { provider: userId }];
    }

    if (status && VALID_PAYMENT_STATUSES.includes(status)) {
      filter.status = status;
    }

    if (fromDate || toDate) {
      filter.taskCompletionDate = {};
      if (fromDate) filter.taskCompletionDate.$gte = new Date(fromDate);
      if (toDate) {
        const end = new Date(toDate);
        end.setHours(23, 59, 59, 999);
        filter.taskCompletionDate.$lte = end;
      }
    }

    let records = await PaymentStatus.find(filter)
      .populate('task', 'title category location estimatedDuration status')
      .populate('provider', 'fullName email phone avatarUrl location isSuspended')
      .populate('worker', 'fullName email phone avatarUrl location')
      .sort({ updatedAt: -1 })
      .lean();

    if (search) {
      const q = search.trim().toLowerCase();
      records = records.filter(
        (r) =>
          String(r._id).toLowerCase().includes(q) ||
          String(r.task?._id || '').toLowerCase().includes(q) ||
          (r.task?.title || '').toLowerCase().includes(q) ||
          (r.provider?.fullName || '').toLowerCase().includes(q) ||
          (r.worker?.fullName || '').toLowerCase().includes(q)
      );
    }

    const allUserPayments = await PaymentStatus.find({
      $or: [{ worker: userId }, { provider: userId }],
    }).lean();

    const workerRecords = allUserPayments.filter((p) => String(p.worker) === String(userId));
    const providerRecords = allUserPayments.filter((p) => String(p.provider) === String(userId));

    const workerSummary = {
      totalEarnings: workerRecords
        .filter((p) => p.status === 'Completed')
        .reduce((sum, p) => sum + p.agreedAmount, 0),
      completedPaymentsCount: workerRecords.filter((p) => p.status === 'Completed').length,
      pendingAmount: workerRecords
        .filter((p) => p.status !== 'Completed')
        .reduce((sum, p) => sum + p.agreedAmount, 0),
      pendingPaymentsCount: workerRecords.filter((p) => p.status !== 'Completed').length,
      paidTasksCount: workerRecords.filter((p) => p.status === 'Completed').length,
      unpaidTasksCount: workerRecords.filter((p) => p.status !== 'Completed').length,
    };

    const providerSummary = {
      totalAmountPaid: providerRecords
        .filter((p) => p.status === 'Completed')
        .reduce((sum, p) => sum + p.agreedAmount, 0),
      totalAmountPending: providerRecords
        .filter((p) => p.status !== 'Completed')
        .reduce((sum, p) => sum + p.agreedAmount, 0),
      tasksAwaitingPayment: providerRecords.filter((p) => p.status !== 'Completed').length,
      completedPaymentsCount: providerRecords.filter((p) => p.status === 'Completed').length,
    };

    res.json({
      success: true,
      disclaimer:
        'Task providers can mark payment as sent, while only the Skill Provider confirms final receipt. If a provider claims payment without paying, report it immediately to notify admins and block their number.',
      workerSummary,
      providerSummary,
      payments: records,
    });
  } catch (error) {
    next(error);
  }
};

const getPaymentById = async (req, res, next) => {
  try {
    const payment = await PaymentStatus.findById(req.params.id)
      .populate('task', 'title description category location budget estimatedDuration status confirmedAt')
      .populate('provider', 'fullName email phone avatarUrl location isSuspended')
      .populate('worker', 'fullName email phone avatarUrl location')
      .populate('statusHistory.changedBy', 'fullName role')
      .lean();

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found.' });
    }

    const uid = String(req.user._id);
    const isParty = String(payment.provider._id) === uid || String(payment.worker._id) === uid;
    if (!isParty && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this payment record.' });
    }

    res.json({ success: true, payment });
  } catch (error) {
    next(error);
  }
};

// Task Provider marks payment as sent -> awaits Skill Provider confirmation
const markPaymentSent = async (req, res, next) => {
  try {
    const { paymentMethodNote, providerNote } = req.body;
    const payment = await PaymentStatus.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found.' });
    }

    if (String(payment.provider) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Only the task provider can mark payment as sent.',
      });
    }

    const task = await Task.findById(payment.task);
    if (!task || task.status !== 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'Payment updates are not allowed before task completion is confirmed.',
      });
    }

    if (payment.status === 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'Payment has already been confirmed by the skill provider.',
      });
    }

    payment.status = 'Awaiting Worker Confirmation';
    payment.providerMarkedSentAt = new Date();
    if (paymentMethodNote) payment.paymentMethodNote = paymentMethodNote.trim();
    if (providerNote) payment.providerNote = providerNote.trim();
    payment.statusHistory.push({
      status: 'Awaiting Worker Confirmation',
      changedBy: req.user._id,
      note: providerNote?.trim() || `Provider marked direct payment (${payment.paymentMethodNote || 'Direct'}) as sent. Awaiting skill provider confirmation.`,
      changedAt: new Date(),
    });

    await payment.save();

    await createNotification({
      user: payment.worker,
      type: 'payment',
      title: 'Action Required: Confirm Payment Receipt',
      message: `${req.user.fullName} marked ₹${payment.agreedAmount} for "${task.title}" as sent. Please confirm once received, or report fraud if not paid.`,
      link: `/dashboard/payments/${payment._id}`,
      relatedId: payment._id,
    });

    res.json({
      success: true,
      message: 'Marked as sent. Waiting for the skill provider to confirm receipt.',
      payment,
    });
  } catch (error) {
    next(error);
  }
};

// Skill Provider (worker) confirms payment receipt -> marks Completed
const confirmPayment = async (req, res, next) => {
  try {
    const { workerNote, paymentMethodNote } = req.body;
    const payment = await PaymentStatus.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found.' });
    }

    // Only the assigned Skill Provider (worker) can confirm payment receipt
    if (String(payment.worker) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Only the assigned skill provider can confirm payment receipt.',
      });
    }

    const task = await Task.findById(payment.task);
    if (!task || task.status !== 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'Payment confirmation is not allowed before task completion is confirmed.',
      });
    }

    if (payment.status === 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'Payment has already been confirmed as Completed.',
      });
    }

    payment.status = 'Completed';
    payment.paymentConfirmationDate = new Date();
    payment.isDisputed = false;
    if (paymentMethodNote) payment.paymentMethodNote = paymentMethodNote.trim();
    if (workerNote) payment.workerNote = workerNote.trim();
    payment.statusHistory.push({
      status: 'Completed',
      changedBy: req.user._id,
      note: workerNote?.trim() || 'Skill provider confirmed payment received.',
      changedAt: new Date(),
    });

    await payment.save();

    await createNotification({
      user: payment.provider,
      type: 'payment',
      title: 'Payment Receipt Confirmed!',
      message: `${req.user.fullName} confirmed receiving ₹${payment.agreedAmount} for "${task.title}".`,
      link: `/dashboard/payments/${payment._id}`,
      relatedId: payment._id,
    });

    res.json({
      success: true,
      message: 'Payment confirmed as Completed.',
      payment,
    });
  } catch (error) {
    next(error);
  }
};

// Skill Provider raises fraud / non-payment issue, blocks poster from contacting them, and alerts Admins
const reportFraudulentPayment = async (req, res, next) => {
  try {
    const { description, blockPosterNumber = true } = req.body;
    const payment = await PaymentStatus.findById(req.params.id).populate('task', 'title');

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found.' });
    }

    if (String(payment.worker) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Only the assigned skill provider can raise a non-payment fraud issue on this record.',
      });
    }

    if (!description || description.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least 10 characters explaining the non-payment or fraud issue.',
      });
    }

    if (payment.status === 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot raise a non-payment issue on a payment already confirmed Completed.',
      });
    }

    const providerUser = await User.findById(payment.provider).select('fullName phone email');

    payment.status = 'Disputed';
    payment.isDisputed = true;
    payment.disputeReason = description.trim();
    payment.statusHistory.push({
      status: 'Disputed',
      changedBy: req.user._id,
      note: `Fraud / Non-payment issue raised by skill provider: ${description.trim()}`,
      changedAt: new Date(),
    });
    await payment.save();

    if (blockPosterNumber && providerUser) {
      await User.findByIdAndUpdate(req.user._id, {
        $addToSet: { blockedUsers: providerUser._id },
      });
    }

    const report = await Report.create({
      reporter: req.user._id,
      reportedUser: payment.provider,
      relatedTask: payment.task?._id || payment.task,
      relatedPayment: payment._id,
      category: 'Fraudulent Non-Payment',
      reportedPhone: providerUser?.phone || '',
      blockNumberRequested: Boolean(blockPosterNumber),
      description: description.trim(),
    });

    const admins = await User.find({ role: 'admin' }).select('_id').lean();
    for (const admin of admins) {
      await createNotification({
        user: admin._id,
        type: 'report',
        title: 'FRAUD ALERT: Non-Payment Reported',
        message: `${req.user.fullName} reported ${providerUser?.fullName || 'task poster'} (${providerUser?.phone || 'N/A'}) for non-payment on "${payment.task?.title || 'task'}" (₹${payment.agreedAmount}).${blockPosterNumber ? ' Phone block requested.' : ''}`,
        link: '/admin/reports',
        relatedId: report._id,
      });
    }

    await createNotification({
      user: payment.provider,
      type: 'payment',
      title: 'Payment Dispute Opened',
      message: `The skill provider raised a non-payment dispute for "${payment.task?.title || 'task'}". Administrators have been notified.`,
      link: `/dashboard/payments/${payment._id}`,
      relatedId: payment._id,
    });

    res.status(201).json({
      success: true,
      message:
        'Fraud / non-payment issue raised. Administrators have been notified' +
        (blockPosterNumber ? ' and this task poster has been blocked from contacting you.' : '.'),
      payment,
      report,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyPayments,
  getPaymentById,
  markPaymentSent,
  confirmPayment,
  reportFraudulentPayment,
};
