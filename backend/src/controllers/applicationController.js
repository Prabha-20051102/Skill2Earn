const Application = require('../models/Application');
const Task = require('../models/Task');
const SkillProfile = require('../models/SkillProfile');
const { calculateTaskWorkerMatch } = require('../utils/skillMatcher');
const { createNotification } = require('../utils/notifications');

const applyToTask = async (req, res, next) => {
  try {
    if (req.user.verificationStatus !== 'Verified') {
      return res.status(403).json({
        success: false,
        code: 'VERIFICATION_REQUIRED',
        verificationStatus: req.user.verificationStatus,
        message:
          'Your skill provider verification is pending. Submit your identity and proof of work to apply for tasks on Skill2Earn.',
      });
    }

    const { taskId, message, proposedBudget, estimatedTimeline } = req.body;
    const task = await Task.findById(taskId);

    if (!task || task.removedByAdmin) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    if (!['Open', 'Applied'].includes(task.status)) {
      return res.status(400).json({
        success: false,
        message: 'This task is no longer accepting applications.',
      });
    }

    if (String(task.provider) === String(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'You cannot apply to your own task.',
      });
    }

    const existing = await Application.findOne({ task: task._id, worker: req.user._id });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'You have already applied for this task.',
      });
    }

    const profile = await SkillProfile.findOne({ user: req.user._id }).lean();
    const match = calculateTaskWorkerMatch(task, req.user, profile);

    const application = await Application.create({
      task: task._id,
      worker: req.user._id,
      provider: task.provider,
      message,
      proposedBudget: proposedBudget ? Number(proposedBudget) : task.budget,
      estimatedTimeline: estimatedTimeline || task.estimatedDuration,
      matchScore: match.overallScore,
      matchBreakdown: match,
    });

    if (task.status === 'Open') {
      task.status = 'Applied';
    }
    task.applicationsCount += 1;
    await task.save();

    await createNotification({
      user: task.provider,
      type: 'application',
      title: 'New Task Application',
      message: `${req.user.fullName} (${match.overallScore}% match) applied for "${task.title}".`,
      link: `/tasks/${task._id}`,
      relatedId: application._id,
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully.',
      application,
    });
  } catch (error) {
    next(error);
  }
};

const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ worker: req.user._id })
      .populate({
        path: 'task',
        select: 'title category location budget estimatedDuration status workMode createdAt',
      })
      .populate('provider', 'fullName avatarUrl location verificationStatus averageRating')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, applications });
  } catch (error) {
    next(error);
  }
};

const getTaskApplications = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.taskId).lean();
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }
    if (String(task.provider) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view these applications.' });
    }

    const apps = await Application.find({ task: task._id })
      .populate('worker', 'fullName location avatarUrl averageRating reviewCount completedTasksCount')
      .sort({ matchScore: -1, createdAt: -1 })
      .lean();

    const workerIds = apps.map((a) => a.worker._id);
    const profiles = await SkillProfile.find({ user: { $in: workerIds } }).lean();
    const profileMap = new Map(profiles.map((p) => [String(p.user), p]));

    const enriched = apps.map((app) => {
      const sp = profileMap.get(String(app.worker._id));
      return {
        ...app,
        workerSkillProfile: sp || null,
        liveMatch: calculateTaskWorkerMatch(task, app.worker, sp),
      };
    });

    res.json({ success: true, applications: enriched });
  } catch (error) {
    next(error);
  }
};

const respondToApplication = async (req, res, next) => {
  try {
    const { decision } = req.body; // 'Accepted' | 'Rejected'
    if (!['Accepted', 'Rejected'].includes(decision)) {
      return res.status(400).json({ success: false, message: 'Decision must be Accepted or Rejected.' });
    }

    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    const task = await Task.findById(application.task);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Associated task not found.' });
    }

    if (String(task.provider) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only the task provider can respond.' });
    }

    if (application.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot update an application that is already '${application.status}'.`,
      });
    }

    if (decision === 'Accepted') {
      if (!['Open', 'Applied'].includes(task.status)) {
        return res.status(400).json({
          success: false,
          message: 'This task already has an assigned worker or is closed.',
        });
      }

      application.status = 'Accepted';
      application.respondedAt = new Date();
      await application.save();

      task.status = 'Assigned';
      task.assignedWorker = application.worker;
      task.acceptedApplication = application._id;
      await task.save();

      // Reject remaining pending applications cleanly
      const otherPending = await Application.find({
        task: task._id,
        _id: { $ne: application._id },
        status: 'Pending',
      });

      for (const other of otherPending) {
        other.status = 'Rejected';
        other.respondedAt = new Date();
        await other.save();
        await createNotification({
          user: other.worker,
          type: 'application_status',
          title: 'Application Update',
          message: `Another applicant was selected for "${task.title}".`,
          link: '/dashboard/applications',
          relatedId: other._id,
        });
      }

      await createNotification({
        user: application.worker,
        type: 'application_status',
        title: 'Application Accepted!',
        message: `You have been assigned to "${task.title}". You can now start work from My Work.`,
        link: '/dashboard/work',
        relatedId: task._id,
      });
    } else {
      application.status = 'Rejected';
      application.respondedAt = new Date();
      await application.save();

      await createNotification({
        user: application.worker,
        type: 'application_status',
        title: 'Application Not Selected',
        message: `Your application for "${task.title}" was not selected.`,
        link: '/dashboard/applications',
        relatedId: application._id,
      });
    }

    res.json({
      success: true,
      message: `Application ${decision.toLowerCase()} successfully.`,
      application,
      task,
    });
  } catch (error) {
    next(error);
  }
};

const withdrawApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }
    if (String(application.worker) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }
    if (application.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending applications can be withdrawn.',
      });
    }

    application.status = 'Withdrawn';
    application.respondedAt = new Date();
    await application.save();

    res.json({
      success: true,
      message: 'Application withdrawn.',
      application,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyToTask,
  getMyApplications,
  getTaskApplications,
  respondToApplication,
  withdrawApplication,
};
