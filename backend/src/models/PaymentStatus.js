const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['Pending', 'Completed'],
      required: true,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    note: {
      type: String,
      trim: true,
      default: '',
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const paymentStatusSchema = new mongoose.Schema(
  {
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      required: true,
      unique: true, // Prevent duplicate payment records for the same task
    },
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    worker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    agreedAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['Pending', 'Completed'],
      default: 'Pending',
    },
    taskCompletionDate: {
      type: Date,
      required: true,
    },
    paymentConfirmationDate: {
      type: Date,
      default: null,
    },
    paymentMethodNote: {
      type: String,
      trim: true,
      default: '',
    },
    providerNote: {
      type: String,
      trim: true,
      default: '',
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

paymentStatusSchema.index({ provider: 1, status: 1 });
paymentStatusSchema.index({ worker: 1, status: 1 });
paymentStatusSchema.index({ taskCompletionDate: -1 });

module.exports = mongoose.model('PaymentStatus', paymentStatusSchema);
