const mongoose = require('mongoose');

const fileRefSchema = new mongoose.Schema(
  {
    docType: { type: String, trim: true, default: 'Government ID' },
    filename: { type: String, trim: true },
    originalName: { type: String, trim: true },
    mimeType: { type: String, trim: true },
    size: { type: Number },
    path: { type: String, trim: true },
  },
  { _id: false }
);

const proofLinkSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: true },
    url: { type: String, trim: true, required: true },
  },
  { _id: false }
);

const taskPosterVerificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    accountTypeAtSubmission: {
      type: String,
      enum: ['task_provider', 'skill_provider', 'both'],
      default: 'task_provider',
    },
    submittedInfo: {
      fullName: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      location: { type: String, required: true, trim: true },
      introduction: { type: String, required: true, trim: true, maxlength: 1000 },
    },
    profilePhoto: {
      type: fileRefSchema,
      default: null,
    },
    documentRef: {
      type: fileRefSchema,
      default: null,
    },
    proofOfWork: {
      workSummary: { type: String, trim: true, maxlength: 2000, default: '' },
      portfolioUrls: { type: [proofLinkSchema], default: [] },
      files: { type: [fileRefSchema], default: [] },
    },
    status: {
      type: String,
      enum: ['Pending', 'Under Review', 'Verified', 'Rejected', 'Suspended'],
      default: 'Pending',
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    adminRemarks: {
      type: String,
      trim: true,
      default: '',
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: '',
    },
    additionalInfoRequested: {
      type: String,
      trim: true,
      default: '',
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

taskPosterVerificationSchema.index({ status: 1, submittedAt: -1 });

module.exports = mongoose.model('TaskPosterVerification', taskPosterVerificationSchema);
