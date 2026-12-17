const mongoose = require('mongoose');

const portfolioLinkSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: true },
    url: { type: String, trim: true, required: true },
  },
  { _id: true }
);

const previousProjectSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: true },
    description: { type: String, trim: true },
    year: { type: String, trim: true },
    outcome: { type: String, trim: true },
  },
  { _id: true }
);

const skillProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    headline: {
      type: String,
      trim: true,
      maxlength: 140,
      default: '',
    },
    about: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    skills: {
      type: [String],
      default: [],
    },
    experienceYears: {
      type: Number,
      default: 0,
      min: 0,
      max: 60,
    },
    experienceLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Expert'],
      default: 'Beginner',
    },
    portfolioLinks: {
      type: [portfolioLinkSchema],
      default: [],
    },
    previousProjects: {
      type: [previousProjectSchema],
      default: [],
    },
    expectedBudget: {
      type: Number,
      default: 500,
      min: 0,
    },
    budgetUnit: {
      type: String,
      enum: ['per_task', 'per_hour'],
      default: 'per_task',
    },
    preferredLocation: {
      type: String,
      trim: true,
      default: '',
    },
    workModes: {
      type: [String],
      enum: ['On-site', 'Remote', 'Hybrid'],
      default: ['On-site', 'Remote'],
    },
    availability: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Weekends', 'Evenings', 'Flexible', 'Unavailable'],
      default: 'Flexible',
    },
    availabilityHoursPerWeek: {
      type: Number,
      default: 20,
      min: 0,
      max: 168,
    },
    languages: {
      type: [String],
      default: ['English'],
    },
    isPublic: {
      type: Boolean,
      default: true,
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

skillProfileSchema.index({ skills: 1 });
skillProfileSchema.index({ preferredLocation: 1, availability: 1, experienceLevel: 1 });

module.exports = mongoose.model('SkillProfile', skillProfileSchema);
