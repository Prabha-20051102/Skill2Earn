const User = require('../models/User');
const SkillProfile = require('../models/SkillProfile');
const Review = require('../models/Review');
const Task = require('../models/Task');
const { calculateTaskWorkerMatch } = require('../utils/skillMatcher');

const getMyProfile = async (req, res, next) => {
  try {
    let profile = await SkillProfile.findOne({ user: req.user._id });
    if (!profile) {
      profile = await SkillProfile.create({
        user: req.user._id,
        preferredLocation: req.user.location,
        headline: `${req.user.fullName} — Skill2Earn Member`,
      });
    }
    res.json({
      success: true,
      user: req.user.toSafeObject(),
      profile,
    });
  } catch (error) {
    next(error);
  }
};

const upsertMyProfile = async (req, res, next) => {
  try {
    const {
      fullName,
      location,
      headline,
      about,
      skills,
      experienceYears,
      experienceLevel,
      portfolioLinks,
      previousProjects,
      expectedBudget,
      budgetUnit,
      preferredLocation,
      workModes,
      availability,
      availabilityHoursPerWeek,
      languages,
      isPublic,
    } = req.body;

    if (fullName) req.user.fullName = fullName.trim();
    if (location) req.user.location = location.trim();
    await req.user.save();

    const normalizedSkills = Array.isArray(skills)
      ? [...new Set(skills.map((s) => String(s).trim()).filter(Boolean))]
      : typeof skills === 'string'
      ? [...new Set(skills.split(',').map((s) => s.trim()).filter(Boolean))]
      : undefined;

    const normalizedLanguages = Array.isArray(languages)
      ? languages.map((l) => String(l).trim()).filter(Boolean)
      : typeof languages === 'string'
      ? languages.split(',').map((l) => l.trim()).filter(Boolean)
      : undefined;

    const updateData = {};
    if (headline !== undefined) updateData.headline = headline;
    if (about !== undefined) updateData.about = about;
    if (normalizedSkills !== undefined) updateData.skills = normalizedSkills;
    if (experienceYears !== undefined) updateData.experienceYears = Number(experienceYears) || 0;
    if (experienceLevel !== undefined) updateData.experienceLevel = experienceLevel;
    if (Array.isArray(portfolioLinks)) updateData.portfolioLinks = portfolioLinks;
    if (Array.isArray(previousProjects)) updateData.previousProjects = previousProjects;
    if (expectedBudget !== undefined) updateData.expectedBudget = Number(expectedBudget) || 0;
    if (budgetUnit !== undefined) updateData.budgetUnit = budgetUnit;
    if (preferredLocation !== undefined) updateData.preferredLocation = preferredLocation;
    if (Array.isArray(workModes) && workModes.length) updateData.workModes = workModes;
    if (availability !== undefined) updateData.availability = availability;
    if (availabilityHoursPerWeek !== undefined)
      updateData.availabilityHoursPerWeek = Number(availabilityHoursPerWeek) || 0;
    if (normalizedLanguages !== undefined) updateData.languages = normalizedLanguages;
    if (isPublic !== undefined) updateData.isPublic = Boolean(isPublic);

    const profile = await SkillProfile.findOneAndUpdate(
      { user: req.user._id },
      { $set: updateData },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Skill profile updated successfully.',
      user: req.user.toSafeObject(),
      profile,
    });
  } catch (error) {
    next(error);
  }
};

const listTalent = async (req, res, next) => {
  try {
    const { search, skill, location, availability, experienceLevel, taskId } = req.query;

    const profileFilter = { isPublic: true };
    if (availability && availability !== 'All') profileFilter.availability = availability;
    if (experienceLevel && experienceLevel !== 'All') profileFilter.experienceLevel = experienceLevel;
    if (location) {
      profileFilter.preferredLocation = { $regex: location.trim(), $options: 'i' };
    }
    if (skill) {
      profileFilter.skills = { $elemMatch: { $regex: skill.trim(), $options: 'i' } };
    }

    const profiles = await SkillProfile.find(profileFilter)
      .populate({
        path: 'user',
        match: {
          isActive: true,
          isSuspended: false,
          role: 'user',
          accountType: { $in: ['skill_provider', 'both'] },
        },
        select: 'fullName location avatarUrl verificationStatus averageRating reviewCount completedTasksCount accountType isDemo',
      })
      .lean();

    let results = profiles.filter((p) => p.user);

    if (search) {
      const q = search.trim().toLowerCase();
      results = results.filter(
        (p) =>
          p.user.fullName.toLowerCase().includes(q) ||
          (p.headline || '').toLowerCase().includes(q) ||
          (p.about || '').toLowerCase().includes(q) ||
          (p.skills || []).some((s) => s.toLowerCase().includes(q))
      );
    }

    let referenceTask = null;
    if (taskId) {
      referenceTask = await Task.findById(taskId).lean();
    }

    const formatted = results.map((p) => {
      const match = referenceTask ? calculateTaskWorkerMatch(referenceTask, p.user, p) : null;
      return {
        ...p,
        match,
      };
    });

    if (referenceTask) {
      formatted.sort((a, b) => (b.match?.overallScore || 0) - (a.match?.overallScore || 0));
    } else {
      formatted.sort((a, b) => (b.user.averageRating || 0) - (a.user.averageRating || 0));
    }

    res.json({
      success: true,
      count: formatted.length,
      professionals: formatted,
    });
  } catch (error) {
    next(error);
  }
};

const getPublicProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId).select(
      'fullName location avatarUrl accountType verificationStatus averageRating reviewCount completedTasksCount createdAt isDemo isSuspended'
    );

    if (!user || user.isSuspended) {
      return res.status(404).json({ success: false, message: 'User profile not found.' });
    }

    const skillProfile = await SkillProfile.findOne({ user: user._id });
    const reviews = await Review.find({ reviewee: user._id })
      .populate('reviewer', 'fullName avatarUrl location')
      .populate('task', 'title category')
      .sort({ createdAt: -1 })
      .limit(20);

    const completedTasks = await Task.find({
      $or: [{ assignedWorker: user._id }, { provider: user._id }],
      status: 'Completed',
    })
      .select('title category budget location completedAt')
      .sort({ completedAt: -1 })
      .limit(10);

    res.json({
      success: true,
      user,
      skillProfile,
      reviews,
      completedTasks,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyProfile,
  upsertMyProfile,
  listTalent,
  getPublicProfile,
};
