const mongoose = require('mongoose');

const blockedPhoneSchema = new mongoose.Schema(
  {
    normalizedPhone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    rawPhone: {
      type: String,
      required: true,
      trim: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
    },
    relatedReport: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Report',
      default: null,
    },
    relatedPayment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PaymentStatus',
      default: null,
    },
    blockedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    unblockedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    unblockedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

blockedPhoneSchema.index({ normalizedPhone: 1, isActive: 1 });

module.exports = mongoose.model('BlockedPhone', blockedPhoneSchema);
