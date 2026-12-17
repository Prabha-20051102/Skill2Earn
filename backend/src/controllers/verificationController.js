const path = require('path');
const fs = require('fs');
const TaskPosterVerification = require('../models/TaskPosterVerification');
const User = require('../models/User');
const AdminAuditLog = require('../models/AdminAuditLog');
const { createNotification } = require('../utils/notifications');
const { logAdminAction } = require('../utils/auditLogger');

const sanitizeVerificationForResponse = (doc) => {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  if (obj.profilePhoto) {
    obj.profilePhoto = {
      originalName: obj.profilePhoto.originalName,
      mimeType: obj.profilePhoto.mimeType,
      size: obj.profilePhoto.size,
      hasFile: Boolean(obj.profilePhoto.filename),
    };
  }
  if (obj.documentRef) {
    obj.documentRef = {
      docType: obj.documentRef.docType,
      originalName: obj.documentRef.originalName,
      mimeType: obj.documentRef.mimeType,
      size: obj.documentRef.size,
      hasFile: Boolean(obj.documentRef.filename),
    };
  }
  if (obj.proofOfWork && Array.isArray(obj.proofOfWork.files)) {
    obj.proofOfWork = {
      workSummary: obj.proofOfWork.workSummary || '',
      portfolioUrls: obj.proofOfWork.portfolioUrls || [],
      files: obj.proofOfWork.files.map((f, index) => ({
        index,
        docType: f.docType || 'Proof of Work',
        originalName: f.originalName,
        mimeType: f.mimeType,
        size: f.size,
        hasFile: Boolean(f.filename),
      })),
    };
  }
  return obj;
};

const submitVerification = async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      phone,
      location,
      introduction,
      docType,
      workSummary = '',
      portfolioUrls: rawPortfolioUrls,
    } = req.body;

    if (!fullName || !email || !phone || !location || !introduction) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all required identity details and introduction.',
      });
    }

    const photoFile = req.files?.profilePhoto?.[0];
    const docFile = req.files?.verificationDocument?.[0];
    const newProofFiles = req.files?.proofOfWorkFiles || [];

    let existing = await TaskPosterVerification.findOne({ user: req.user._id });
    if (existing && existing.status === 'Suspended') {
      return res.status(403).json({
        success: false,
        message: 'Suspended accounts cannot resubmit verification. Contact support/admin.',
      });
    }

    if (!existing && !docFile) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an identity verification document (JPG, PNG, or PDF).',
      });
    }

    let parsedLinks = [];
    if (rawPortfolioUrls) {
      try {
        const arr = typeof rawPortfolioUrls === 'string' ? JSON.parse(rawPortfolioUrls) : rawPortfolioUrls;
        if (Array.isArray(arr)) {
          parsedLinks = arr
            .filter((item) => item && item.title && item.url)
            .map((item) => ({ title: String(item.title).trim(), url: String(item.url).trim() }));
        }
      } catch {
        parsedLinks = [];
      }
    }

    const existingProofFiles = existing?.proofOfWork?.files || [];
    const mappedNewProofFiles = newProofFiles.map((f) => ({
      docType: 'Proof of Work Sample',
      filename: f.filename,
      originalName: f.originalname,
      mimeType: f.mimetype,
      size: f.size,
      path: f.path,
    }));

    const combinedProofFiles =
      mappedNewProofFiles.length > 0 ? [...existingProofFiles, ...mappedNewProofFiles].slice(-5) : existingProofFiles;

    const needsProofOfWork = req.user.accountType === 'skill_provider' || req.user.accountType === 'both';
    if (needsProofOfWork) {
      if (!workSummary.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Skill providers must include a Proof of Work summary describing past tasks or experience.',
        });
      }
      if (combinedProofFiles.length === 0 && parsedLinks.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Please upload at least one Proof of Work file (photo, screenshot, certificate, or PDF) or add a sample work link.',
        });
      }
    }

    const submittedInfo = {
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      location: location.trim(),
      introduction: introduction.trim(),
    };

    const updatePayload = {
      user: req.user._id,
      accountTypeAtSubmission: req.user.accountType === 'both' || req.user.accountType === 'skill_provider' ? req.user.accountType : 'task_provider',
      submittedInfo,
      proofOfWork: {
        workSummary: workSummary.trim(),
        portfolioUrls: parsedLinks,
        files: combinedProofFiles,
      },
      status: 'Pending',
      rejectionReason: '',
      additionalInfoRequested: '',
      submittedAt: new Date(),
    };

    if (photoFile) {
      updatePayload.profilePhoto = {
        filename: photoFile.filename,
        originalName: photoFile.originalname,
        mimeType: photoFile.mimetype,
        size: photoFile.size,
        path: photoFile.path,
      };
    }

    if (docFile) {
      updatePayload.documentRef = {
        docType: docType || 'Government ID',
        filename: docFile.filename,
        originalName: docFile.originalname,
        mimeType: docFile.mimetype,
        size: docFile.size,
        path: docFile.path,
      };
    }

    const verification = await TaskPosterVerification.findOneAndUpdate(
      { user: req.user._id },
      { $set: updatePayload },
      { new: true, upsert: true, runValidators: true }
    );

    req.user.verificationStatus = 'Pending';
    req.user.verificationSubmitted = true;
    await req.user.save();

    await createNotification({
      user: req.user._id,
      type: 'verification',
      title: 'Verification Submitted',
      message: needsProofOfWork
        ? 'Your identity & Proof of Work have been submitted and are Pending admin review.'
        : 'Your Task Poster Verification details have been submitted and are Pending admin review.',
      link: '/dashboard/verification',
      relatedId: verification._id,
    });

    // Notify admins of new verification submission
    const admins = await User.find({ role: 'admin' }).select('_id').lean();
    for (const admin of admins) {
      await createNotification({
        user: admin._id,
        type: 'verification',
        title: 'New Verification Request',
        message: `${req.user.fullName} (${req.user.accountType.replace('_', ' ')}) submitted verification for review.`,
        link: '/admin/verifications',
        relatedId: verification._id,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Verification submitted successfully. Admin review is pending.',
      verification: sanitizeVerificationForResponse(verification),
    });
  } catch (error) {
    next(error);
  }
};

const getMyVerification = async (req, res, next) => {
  try {
    const verification = await TaskPosterVerification.findOne({ user: req.user._id });
    res.json({
      success: true,
      verificationStatus: req.user.verificationStatus,
      verificationSubmitted: req.user.verificationSubmitted,
      verification: sanitizeVerificationForResponse(verification),
    });
  } catch (error) {
    next(error);
  }
};

// Secure document access: only the owning user or an authorized admin
const getSecureDocument = async (req, res, next) => {
  try {
    const { verificationId, fileType, fileIndex } = req.params;
    const verification = await TaskPosterVerification.findById(verificationId);
    if (!verification) {
      return res.status(404).json({ success: false, message: 'Verification record not found.' });
    }

    const isOwner = String(verification.user) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Verification documents are strictly confidential.',
      });
    }

    let fileMeta = null;
    if (fileType === 'photo') {
      fileMeta = verification.profilePhoto;
    } else if (fileType === 'document') {
      fileMeta = verification.documentRef;
    } else if (fileType === 'proof') {
      const idx = parseInt(fileIndex || '0', 10);
      fileMeta = verification.proofOfWork?.files?.[idx] || null;
    }

    if (!fileMeta || !fileMeta.path || !fs.existsSync(fileMeta.path)) {
      return res.status(404).json({
        success: false,
        message: 'Document file not found on server (sample placeholder or not uploaded).',
      });
    }

    res.setHeader('Content-Type', fileMeta.mimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `inline; filename="${path.basename(fileMeta.originalName || fileMeta.filename)}"`);
    fs.createReadStream(fileMeta.path).pipe(res);
  } catch (error) {
    next(error);
  }
};

// Admin endpoints
const adminListVerifications = async (req, res, next) => {
  try {
    const { status, search, accountType } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;

    let records = await TaskPosterVerification.find(filter)
      .populate('user', 'fullName email phone location accountType avatarUrl verificationStatus isSuspended createdAt isDemo')
      .populate('adminId', 'fullName')
      .sort({ submittedAt: -1 })
      .lean();

    if (accountType && accountType !== 'All') {
      records = records.filter(
        (r) => (r.user?.accountType || r.accountTypeAtSubmission) === accountType
      );
    }

    if (search) {
      const q = search.trim().toLowerCase();
      records = records.filter(
        (r) =>
          (r.submittedInfo?.fullName || '').toLowerCase().includes(q) ||
          (r.submittedInfo?.email || '').toLowerCase().includes(q) ||
          (r.submittedInfo?.phone || '').toLowerCase().includes(q) ||
          (r.submittedInfo?.location || '').toLowerCase().includes(q) ||
          String(r.user?._id || '').toLowerCase().includes(q)
      );
    }

    const all = await TaskPosterVerification.find({}).select('status').lean();
    const summary = {
      total: all.length,
      pending: all.filter((v) => v.status === 'Pending').length,
      underReview: all.filter((v) => v.status === 'Under Review').length,
      approved: all.filter((v) => v.status === 'Verified').length,
      rejected: all.filter((v) => v.status === 'Rejected').length,
      suspended: all.filter((v) => v.status === 'Suspended').length,
    };

    res.json({
      success: true,
      summary,
      verifications: records.map(sanitizeVerificationForResponse),
    });
  } catch (error) {
    next(error);
  }
};

const adminGetVerificationDetails = async (req, res, next) => {
  try {
    const verification = await TaskPosterVerification.findById(req.params.id)
      .populate('user', '-passwordHash')
      .populate('adminId', 'fullName email');

    if (!verification) {
      return res.status(404).json({ success: false, message: 'Verification request not found.' });
    }

    const auditLogs = await AdminAuditLog.find({ targetUserId: verification.user._id })
      .populate('adminId', 'fullName email')
      .sort({ timestamp: -1 })
      .limit(30)
      .lean();

    res.json({
      success: true,
      verification: sanitizeVerificationForResponse(verification),
      auditLogs,
    });
  } catch (error) {
    next(error);
  }
};

const adminTakeAction = async (req, res, next) => {
  try {
    const { action, reason = '', remarks = '' } = req.body;
    const verification = await TaskPosterVerification.findById(req.params.id);
    if (!verification) {
      return res.status(404).json({ success: false, message: 'Verification record not found.' });
    }

    const user = await User.findById(verification.user);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const validActions = ['under_review', 'approve', 'reject', 'request_info', 'suspend', 'revoke'];
    if (!validActions.includes(action)) {
      return res.status(400).json({ success: false, message: 'Invalid verification action.' });
    }

    if (['reject', 'suspend', 'revoke'].includes(action) && !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: 'A clear reason is required before rejecting, revoking, or suspending.',
      });
    }

    if (action === 'request_info' && !reason.trim() && !remarks.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please specify what additional information is requested.',
      });
    }

    let notifTitle = '';
    let notifMessage = '';

    switch (action) {
      case 'under_review':
        verification.status = 'Under Review';
        user.verificationStatus = 'Under Review';
        notifTitle = 'Verification Under Review';
        notifMessage = 'An administrator is currently reviewing your verification and submitted documents.';
        break;
      case 'approve':
        verification.status = 'Verified';
        verification.rejectionReason = '';
        verification.additionalInfoRequested = '';
        user.verificationStatus = 'Verified';
        user.isSuspended = false;
        user.suspensionReason = '';
        notifTitle = 'Account Verified!';
        notifMessage =
          user.accountType === 'skill_provider'
            ? 'Congratulations! Your Skill Provider Verification & Proof of Work are approved. You can now apply for tasks on Skill2Earn.'
            : user.accountType === 'both'
            ? 'Congratulations! Your verification is approved. You can now publish tasks and apply for work on Skill2Earn.'
            : 'Congratulations! Your Task Poster Verification is approved. You can now publish tasks on Skill2Earn.';
        break;
      case 'reject':
        verification.status = 'Rejected';
        verification.rejectionReason = reason.trim();
        user.verificationStatus = 'Rejected';
        notifTitle = 'Verification Rejected';
        notifMessage = `Your verification was rejected: ${reason.trim()}. Please update and resubmit.`;
        break;
      case 'request_info':
        verification.status = 'Pending';
        verification.additionalInfoRequested = (reason || remarks).trim();
        user.verificationStatus = 'Pending';
        notifTitle = 'Additional Information Requested';
        notifMessage = `Admin requested more info for verification: ${(reason || remarks).trim()}`;
        break;
      case 'suspend':
        verification.status = 'Suspended';
        verification.rejectionReason = reason.trim();
        user.verificationStatus = 'Suspended';
        user.isSuspended = true;
        user.suspensionReason = reason.trim();
        notifTitle = 'Account Suspended';
        notifMessage = `Your account has been suspended: ${reason.trim()}`;
        break;
      case 'revoke':
        verification.status = 'Rejected';
        verification.rejectionReason = reason.trim();
        user.verificationStatus = 'Rejected';
        notifTitle = 'Verification Revoked';
        notifMessage = `Your verification was revoked: ${reason.trim()}`;
        break;
      default:
        break;
    }

    verification.adminId = req.user._id;
    verification.adminRemarks = remarks.trim();
    verification.reviewedAt = new Date();
    await verification.save();
    await user.save();

    await logAdminAction({
      adminId: req.user._id,
      targetUserId: user._id,
      targetEntity: 'TaskPosterVerification',
      targetEntityId: verification._id,
      action: `VERIFICATION_${action.toUpperCase()}`,
      reason: (reason || remarks).trim(),
      metadata: { newStatus: verification.status, accountType: user.accountType },
    });

    await createNotification({
      user: user._id,
      type: 'verification',
      title: notifTitle,
      message: notifMessage,
      link: '/dashboard/verification',
      relatedId: verification._id,
    });

    res.json({
      success: true,
      message: `Verification updated (${verification.status}).`,
      verification: sanitizeVerificationForResponse(verification),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitVerification,
  getMyVerification,
  getSecureDocument,
  adminListVerifications,
  adminGetVerificationDetails,
  adminTakeAction,
};
