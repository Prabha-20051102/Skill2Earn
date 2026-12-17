const PaymentStatus = require('../models/PaymentStatus');
const Task = require('../models/Task');
const { createNotification } = require('../utils/notifications');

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

    if (status && ['Pending', 'Completed'].includes(status)) {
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
      .populate('provider', 'fullName email avatarUrl location')
      .populate('worker', 'fullName email avatarUrl location')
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

    // Compute accurate summaries across all non-filtered records for user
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
        .filter((p) => p.status === 'Pending')
        .reduce((sum, p) => sum + p.agreedAmount, 0),
      pendingPaymentsCount: workerRecords.filter((p) => p.status === 'Pending').length,
      paidTasksCount: workerRecords.filter((p) => p.status === 'Completed').length,
      unpaidTasksCount: workerRecords.filter((p) => p.status === 'Pending').length,
    };

    const providerSummary = {
      totalAmountPaid: providerRecords
        .filter((p) => p.status === 'Completed')
        .reduce((sum, p) => sum + p.agreedAmount, 0),
      totalAmountPending: providerRecords
        .filter((p) => p.status === 'Pending')
        .reduce((sum, p) => sum + p.agreedAmount, 0),
      tasksAwaitingPayment: providerRecords.filter((p) => p.status === 'Pending').length,
      completedPaymentsCount: providerRecords.filter((p) => p.status === 'Completed').length,
    };

    res.json({
      success: true,
      disclaimer:
        'Payment status reflects user-entered confirmation of direct offline/external settlement and is not independently verified proof of bank transfer.',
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
      .populate('provider', 'fullName email phone avatarUrl location')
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

const confirmPayment = async (req, res, next) => {
  try {
    const { paymentMethodNote, providerNote } = req.body;
    const payment = await PaymentStatus.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found.' });
    }

    // Security: strictly only the authorized task provider can mark payment Completed (not workers, not admins)
    if (String(payment.provider) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Only the authorized task provider can confirm payment completion.',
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
        message: 'Payment has already been marked Completed.',
      });
    }

    payment.status = 'Completed';
    payment.paymentConfirmationDate = new Date();
    if (paymentMethodNote) payment.paymentMethodNote = paymentMethodNote.trim();
    if (providerNote) payment.providerNote = providerNote.trim();
    payment.statusHistory.push({
      status: 'Completed',
      changedBy: req.user._id,
      note: providerNote?.trim() || 'Provider confirmed direct payment to worker.',
      changedAt: new Date(),
    });

    await payment.save();

    await createNotification({
      user: payment.worker,
      type: 'payment',
      title: 'Payment Confirmed!',
      message: `Payment of ₹${payment.agreedAmount} for "${task.title}" has been marked Completed by the provider.`,
      link: `/dashboard/payments/${payment._id}`,
      relatedId: payment._id,
    });

    res.json({
      success: true,
      message: 'Payment status updated to Completed.',
      payment,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyPayments,
  getPaymentById,
  confirmPayment,
};
