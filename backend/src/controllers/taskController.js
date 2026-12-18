const Task = require('../models/Task');
const User = require('../models/User');
const SkillProfile = require('../models/SkillProfile');
const Application = require('../models/Application');
const PaymentStatus = require('../models/PaymentStatus');
const { calculateTaskWorkerMatch } = require('../utils/skillMatcher');
const { createNotification } = require('../utils/notifications');

const VERIFICATION_BLOCK_MSG =
  'Your account verification is pending. Complete verification to publish your task on Skill2Earn.';

const createTask = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      requiredSkills,
      location,
      coordinates,
      workMode,
      budget,
      estimatedDuration,
      durationCategory,
      preferredCompletionDate,
      requiredExperience,
      preferredAvailability,
      workersNeeded,
      publishImmediately,
    } = req.body;

    if (publishImmediately && req.user.verificationStatus !== 'Verified') {
      return res.status(403).json({
        success: false,
        code: 'VERIFICATION_REQUIRED',
        verificationStatus: req.user.verificationStatus,
        message: VERIFICATION_BLOCK_MSG,
      });
    }

    const skillsArray = Array.isArray(requiredSkills)
      ? requiredSkills.map((s) => String(s).trim()).filter(Boolean)
      : typeof requiredSkills === 'string'
      ? requiredSkills.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    if (!skillsArray.length) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one required skill.',
      });
    }

    const status = publishImmediately ? 'Open' : 'Draft';

    const task = await Task.create({
      provider: req.user._id,
      title,
      description,
      category,
      requiredSkills: skillsArray,
      location,
      coordinates: coordinates || { lat: null, lng: null },
      workMode: workMode || 'On-site',
      budget: Number(budget),
      estimatedDuration,
      durationCategory: durationCategory || 'Half day',
      preferredCompletionDate: preferredCompletionDate || undefined,
      requiredExperience: requiredExperience || 'Any',
      preferredAvailability: preferredAvailability || 'Flexible',
      workersNeeded: Number(workersNeeded) || 1,
      status,
      publishedAt: publishImmediately ? new Date() : undefined,
    });

    res.status(201).json({
      success: true,
      message: publishImmediately
        ? 'Task published successfully and is now live in the marketplace.'
        : 'Task saved as draft.',
      task,
    });
  } catch (error) {
    next(error);
  }
};

const publishTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }
    if (String(task.provider) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to publish this task.' });
    }
    if (task.status !== 'Draft') {
      return res.status(400).json({ success: false, message: 'Only draft tasks can be published.' });
    }
    if (req.user.verificationStatus !== 'Verified') {
      return res.status(403).json({
        success: false,
        code: 'VERIFICATION_REQUIRED',
        verificationStatus: req.user.verificationStatus,
        message: VERIFICATION_BLOCK_MSG,
      });
    }

    task.status = 'Open';
    task.publishedAt = new Date();
    await task.save();

    res.json({
      success: true,
      message: 'Task published successfully.',
      task,
    });
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }
    if (String(task.provider) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this task.' });
    }
    if (!['Draft', 'Open', 'Applied'].includes(task.status)) {
      return res.status(400).json({
        success: false,
        message: `Tasks in '${task.status}' status cannot be edited.`,
      });
    }

    const allowedFields = [
      'title',
      'description',
      'category',
      'location',
      'workMode',
      'budget',
      'estimatedDuration',
      'durationCategory',
      'preferredCompletionDate',
      'requiredExperience',
      'preferredAvailability',
      'workersNeeded',
      'coordinates',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    }

    if (req.body.requiredSkills !== undefined) {
      const skillsArray = Array.isArray(req.body.requiredSkills)
        ? req.body.requiredSkills.map((s) => String(s).trim()).filter(Boolean)
        : String(req.body.requiredSkills)
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
      if (skillsArray.length) task.requiredSkills = skillsArray;
    }

    await task.save();
    res.json({ success: true, message: 'Task updated successfully.', task });
  } catch (error) {
    next(error);
  }
};

const getTasks = async (req, res, next) => {
  try {
    const {
      search,
      skill,
      category,
      location,
      minBudget,
      maxBudget,
      experience,
      duration,
      workMode,
      postedWithin,
      sort = 'recent',
    } = req.query;

    const filter = {
      status: { $in: ['Open', 'Applied'] },
      removedByAdmin: false,
    };

    if (category && category !== 'All') filter.category = category;
    if (location) filter.location = { $regex: location.trim(), $options: 'i' };
    if (experience && experience !== 'All') filter.requiredExperience = experience;
    if (duration && duration !== 'All') filter.durationCategory = duration;
    if (workMode && workMode !== 'All') filter.workMode = workMode;

    if (minBudget || maxBudget) {
      filter.budget = {};
      if (minBudget) filter.budget.$gte = Number(minBudget);
      if (maxBudget) filter.budget.$lte = Number(maxBudget);
    }

    if (skill) {
      filter.requiredSkills = { $elemMatch: { $regex: skill.trim(), $options: 'i' } };
    }

    if (postedWithin && postedWithin !== 'all') {
      const now = Date.now();
      const mapMs = {
        '24h': 24 * 60 * 60 * 1000,
        '7d': 7 * 24 * 60 * 60 * 1000,
        '30d': 30 * 24 * 60 * 60 * 1000,
      };
      if (mapMs[postedWithin]) {
        filter.createdAt = { $gte: new Date(now - mapMs[postedWithin]) };
      }
    }

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { requiredSkills: regex }, { location: regex }];
    }

    const tasks = await Task.find(filter)
      .populate('provider', 'fullName location avatarUrl verificationStatus averageRating reviewCount isDemo')
      .sort({ createdAt: -1 })
      .lean();

    let viewerProfile = null;
    if (req.user) {
      viewerProfile = await SkillProfile.findOne({ user: req.user._id }).lean();
    }

    // Fallback baseline profile for anonymous visitors so landing/marketplace preview works transparently
    const enriched = tasks.map((task) => {
      const match = req.user
        ? calculateTaskWorkerMatch(task, req.user, viewerProfile)
        : null;
      return {
        ...task,
        match,
      };
    });

    if (sort === 'highest_budget') {
      enriched.sort((a, b) => b.budget - a.budget);
    } else if (sort === 'best_match' && req.user) {
      enriched.sort((a, b) => (b.match?.overallScore || 0) - (a.match?.overallScore || 0));
    } else if (sort === 'relevant' && search) {
      const q = search.trim().toLowerCase();
      enriched.sort((a, b) => {
        const aTitle = a.title.toLowerCase().includes(q) ? 1 : 0;
        const bTitle = b.title.toLowerCase().includes(q) ? 1 : 0;
        if (bTitle !== aTitle) return bTitle - aTitle;
        return (b.match?.overallScore || 0) - (a.match?.overallScore || 0);
      });
    }

    res.json({
      success: true,
      count: enriched.length,
      tasks: enriched,
    });
  } catch (error) {
    next(error);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('provider', 'fullName location avatarUrl verificationStatus averageRating reviewCount completedTasksCount isDemo')
      .populate('assignedWorker', 'fullName location avatarUrl averageRating reviewCount')
      .lean();

    if (!task || task.removedByAdmin) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const isProvider = req.user && String(task.provider._id) === String(req.user._id);
    if (task.status === 'Draft' && !isProvider && req.user?.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'This draft task is private.' });
    }

    let match = null;
    let myApplication = null;
    if (req.user) {
      const profile = await SkillProfile.findOne({ user: req.user._id }).lean();
      match = calculateTaskWorkerMatch(task, req.user, profile);
      myApplication = await Application.findOne({ task: task._id, worker: req.user._id }).lean();
    }

    let applications = [];
    if (isProvider || req.user?.role === 'admin') {
      const apps = await Application.find({ task: task._id })
        .populate('worker', 'fullName location avatarUrl verificationStatus averageRating reviewCount completedTasksCount')
        .sort({ matchScore: -1, createdAt: -1 })
        .lean();

      const workerIds = apps.map((a) => a.worker._id);
      const profiles = await SkillProfile.find({ user: { $in: workerIds } }).lean();
      const profileMap = new Map(profiles.map((p) => [String(p.user), p]));

      applications = apps.map((app) => {
        const sp = profileMap.get(String(app.worker._id));
        return {
          ...app,
          workerSkillProfile: sp || null,
          liveMatch: calculateTaskWorkerMatch(task, app.worker, sp),
        };
      });
    }

    const similarTasks = await Task.find({
      _id: { $ne: task._id },
      category: task.category,
      status: { $in: ['Open', 'Applied'] },
      removedByAdmin: false,
    })
      .populate('provider', 'fullName location verificationStatus averageRating')
      .limit(3)
      .lean();

    res.json({
      success: true,
      task,
      match,
      myApplication,
      applications,
      similarTasks,
    });
  } catch (error) {
    next(error);
  }
};

const getMatchedWorkersForTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).lean();
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const profiles = await SkillProfile.find({ isPublic: true })
      .populate({
        path: 'user',
        match: {
          _id: { $ne: task.provider },
          isActive: true,
          isSuspended: false,
          role: 'user',
          accountType: { $in: ['skill_provider', 'both'] },
        },
        select: 'fullName location avatarUrl verificationStatus averageRating reviewCount completedTasksCount isDemo',
      })
      .lean();

    const matches = profiles
      .filter((p) => p.user)
      .map((p) => ({
        user: p.user,
        skillProfile: p,
        match: calculateTaskWorkerMatch(task, p.user, p),
      }))
      .sort((a, b) => b.match.overallScore - a.match.overallScore);

    res.json({
      success: true,
      taskId: task._id,
      matches,
    });
  } catch (error) {
    next(error);
  }
};

const getMyPostedTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ provider: req.user._id, removedByAdmin: false })
      .populate('assignedWorker', 'fullName avatarUrl location averageRating')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, tasks });
  } catch (error) {
    next(error);
  }
};

const getMyAssignedTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ assignedWorker: req.user._id, removedByAdmin: false })
      .populate('provider', 'fullName avatarUrl location verificationStatus averageRating')
      .sort({ updatedAt: -1 })
      .lean();

    res.json({ success: true, tasks });
  } catch (error) {
    next(error);
  }
};

const transitionTaskStatus = async (req, res, next) => {
  try {
    const { status: nextStatus } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const userId = String(req.user._id);
    const isProvider = String(task.provider) === userId;
    const isWorker = task.assignedWorker && String(task.assignedWorker) === userId;

    const VALID_TRANSITIONS = {
      Assigned: {
        'In Progress': {
          actor: 'worker',
          apply: () => {
            task.status = 'In Progress';
            task.startedAt = new Date();
          },
        },
        Cancelled: {
          actor: 'provider',
          apply: () => {
            task.status = 'Cancelled';
            task.cancelledAt = new Date();
          },
        },
      },
      'In Progress': {
        'Awaiting Confirmation': {
          actor: 'worker',
          apply: () => {
            task.status = 'Awaiting Confirmation';
            task.completedAt = new Date();
          },
        },
      },
      'Awaiting Confirmation': {
        Completed: {
          actor: 'provider',
          apply: () => {
            task.status = 'Completed';
            task.confirmedAt = new Date();
          },
        },
      },
      Draft: {
        Cancelled: {
          actor: 'provider',
          apply: () => {
            task.status = 'Cancelled';
            task.cancelledAt = new Date();
          },
        },
      },
      Open: {
        Cancelled: {
          actor: 'provider',
          apply: () => {
            task.status = 'Cancelled';
            task.cancelledAt = new Date();
          },
        },
      },
      Applied: {
        Cancelled: {
          actor: 'provider',
          apply: () => {
            task.status = 'Cancelled';
            task.cancelledAt = new Date();
          },
        },
      },
    };

    const transition = VALID_TRANSITIONS[task.status]?.[nextStatus];
    if (!transition) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${task.status}' to '${nextStatus}'.`,
      });
    }

    if (transition.actor === 'provider' && !isProvider) {
      return res.status(403).json({
        success: false,
        message: 'Only the task provider can perform this transition.',
      });
    }

    if (transition.actor === 'worker' && !isWorker) {
      return res.status(403).json({
        success: false,
        message: 'Only the assigned worker can perform this transition.',
      });
    }

    transition.apply();
    await task.save();

    // Side effects & notifications
    if (nextStatus === 'In Progress') {
      await createNotification({
        user: task.provider,
        type: 'task_status',
        title: 'Work Started',
        message: `The assigned worker has started working on "${task.title}".`,
        link: `/tasks/${task._id}`,
        relatedId: task._id,
      });
    } else if (nextStatus === 'Awaiting Confirmation') {
      await createNotification({
        user: task.provider,
        type: 'task_completion',
        title: 'Work Marked Completed — Confirm Completion',
        message: `Worker marked "${task.title}" as completed. Please review and confirm completion.`,
        link: `/tasks/${task._id}`,
        relatedId: task._id,
      });
    } else if (nextStatus === 'Completed') {
      // Increment completed task counters
      await User.findByIdAndUpdate(task.provider, { $inc: { completedTasksCount: 1 } });
      if (task.assignedWorker) {
        await User.findByIdAndUpdate(task.assignedWorker, { $inc: { completedTasksCount: 1 } });

        // Determine agreed amount (from accepted application if proposed, else task budget)
        let agreedAmount = task.budget;
        if (task.acceptedApplication) {
          const acceptedApp = await Application.findById(task.acceptedApplication).lean();
          if (acceptedApp && acceptedApp.proposedBudget > 0) {
            agreedAmount = acceptedApp.proposedBudget;
          }
        }

        // Prevent duplicate payment records for the same task
        const existingPayment = await PaymentStatus.findOne({ task: task._id });
        if (!existingPayment) {
          await PaymentStatus.create({
            task: task._id,
            provider: task.provider,
            worker: task.assignedWorker,
            agreedAmount,
            status: 'Pending',
            taskCompletionDate: task.confirmedAt || new Date(),
            statusHistory: [
              {
                status: 'Pending',
                changedBy: req.user._id,
                note: 'Payment record created upon task completion confirmation.',
                changedAt: new Date(),
              },
            ],
          });
        }

        await createNotification({
          user: task.assignedWorker,
          type: 'task_completion',
          title: 'Task Completion Confirmed!',
          message: `Completion for "${task.title}" was confirmed. Confirm payment receipt in Payments once you are paid.`,
          link: '/dashboard/payments',
          relatedId: task._id,
        });

        await createNotification({
          user: task.provider,
          type: 'payment',
          title: 'Completed Task Awaiting Payment',
          message: `"${task.title}" is completed. Pay the skill provider directly and mark payment as sent for their confirmation.`,
          link: '/dashboard/payments',
          relatedId: task._id,
        });
      }
    } else if (nextStatus === 'Cancelled' && task.assignedWorker) {
      await createNotification({
        user: task.assignedWorker,
        type: 'task_status',
        title: 'Task Cancelled',
        message: `Task "${task.title}" was cancelled by the provider.`,
        link: `/tasks/${task._id}`,
        relatedId: task._id,
      });
    }

    res.json({
      success: true,
      message: `Task status updated to ${nextStatus}.`,
      task,
    });
  } catch (error) {
    next(error);
  }
};

const deleteDraftTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }
    if (String(task.provider) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }
    if (task.status !== 'Draft') {
      return res.status(400).json({ success: false, message: 'Only Draft tasks can be deleted.' });
    }
    await task.deleteOne();
    res.json({ success: true, message: 'Draft deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  publishTask,
  updateTask,
  getTasks,
  getTaskById,
  getMatchedWorkersForTask,
  getMyPostedTasks,
  getMyAssignedTasks,
  transitionTaskStatus,
  deleteDraftTask,
};
