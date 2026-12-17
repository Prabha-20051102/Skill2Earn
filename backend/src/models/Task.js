const mongoose = require('mongoose');

const TASK_CATEGORIES = [
  'Technology & IT',
  'Graphic Design',
  'Photography & Video',
  'Home Services',
  'Education & Tutoring',
  'Writing & Translation',
  'Delivery & Assistance',
  'Digital Marketing',
];

const TASK_STATUSES = [
  'Draft',
  'Open',
  'Applied',
  'Assigned',
  'In Progress',
  'Awaiting Confirmation',
  'Completed',
  'Cancelled',
];

const taskSchema = new mongoose.Schema(
  {
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    description: {
      type: String,
      required: [true, 'Task description is required'],
      trim: true,
      minlength: [15, 'Description must be at least 15 characters'],
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    category: {
      type: String,
      enum: TASK_CATEGORIES,
      required: [true, 'Category is required'],
    },
    requiredSkills: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one required skill must be specified',
      },
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    coordinates: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
    },
    workMode: {
      type: String,
      enum: ['On-site', 'Remote', 'Hybrid'],
      default: 'On-site',
    },
    budget: {
      type: Number,
      required: [true, 'Budget in INR is required'],
      min: [50, 'Budget must be at least ₹50'],
    },
    estimatedDuration: {
      type: String,
      required: [true, 'Estimated duration is required'],
      trim: true,
    },
    durationCategory: {
      type: String,
      enum: ['Under 2 hours', 'Half day', '1-2 days', '3-7 days', '1+ week'],
      default: 'Half day',
    },
    preferredCompletionDate: {
      type: Date,
    },
    requiredExperience: {
      type: String,
      enum: ['Any', 'Beginner', 'Intermediate', 'Expert'],
      default: 'Any',
    },
    preferredAvailability: {
      type: String,
      default: 'Flexible',
    },
    workersNeeded: {
      type: Number,
      default: 1,
      min: 1,
      max: 20,
    },
    status: {
      type: String,
      enum: TASK_STATUSES,
      default: 'Draft',
    },
    assignedWorker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    acceptedApplication: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      default: null,
    },
    applicationsCount: {
      type: Number,
      default: 0,
    },
    publishedAt: {
      type: Date,
    },
    startedAt: {
      type: Date,
    },
    completedAt: {
      type: Date,
    },
    confirmedAt: {
      type: Date,
    },
    cancelledAt: {
      type: Date,
    },
    removedByAdmin: {
      type: Boolean,
      default: false,
    },
    removalReason: {
      type: String,
      default: '',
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

taskSchema.index({ provider: 1, status: 1 });
taskSchema.index({ status: 1, category: 1, location: 1 });
taskSchema.index({ budget: 1, createdAt: -1 });
taskSchema.index({ title: 'text', description: 'text', requiredSkills: 'text' });

taskSchema.statics.CATEGORIES = TASK_CATEGORIES;
taskSchema.statics.STATUSES = TASK_STATUSES;

module.exports = mongoose.model('Task', taskSchema);
