const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      required: true,
    },
    worker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    message: {
      type: String,
      required: [true, 'Application message is required'],
      trim: true,
      minlength: [10, 'Please include a short pitch (at least 10 characters)'],
      maxlength: [1500, 'Application message cannot exceed 1500 characters'],
    },
    proposedBudget: {
      type: Number,
      min: 0,
    },
    estimatedTimeline: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected', 'Withdrawn'],
      default: 'Pending',
    },
    matchScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    matchBreakdown: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    respondedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate applications from the same worker for the same task
applicationSchema.index({ task: 1, worker: 1 }, { unique: true });
applicationSchema.index({ worker: 1, status: 1 });
applicationSchema.index({ provider: 1, status: 1 });

module.exports = mongoose.model('Application', applicationSchema);
