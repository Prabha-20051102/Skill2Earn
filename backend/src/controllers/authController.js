const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const SkillProfile = require('../models/SkillProfile');
const TaskPosterVerification = require('../models/TaskPosterVerification');
const BlockedPhone = require('../models/BlockedPhone');
const { jwtSecret, jwtExpiresIn, jwtRememberExpiresIn } = require('../config/env');
const { createNotification } = require('../utils/notifications');
const { normalizePhone } = require('../utils/phoneUtils');
const { sendPasswordResetOtpEmail } = require('../utils/emailService');

const signToken = (user, rememberMe = false) => {
  return jwt.sign({ id: user._id, role: user.role }, jwtSecret, {
    expiresIn: rememberMe ? jwtRememberExpiresIn : jwtExpiresIn,
  });
};

const register = async (req, res, next) => {
  try {
    const { fullName, email, phone, password, confirmPassword, location, accountType, termsAccepted } = req.body;

    if (!fullName || !email || !phone || !password || !location || !accountType) {
      return res.status(400).json({ success: false, message: 'All registration fields are required.' });
    }

    if (termsAccepted !== true && termsAccepted !== 'true') {
      return res.status(400).json({
        success: false,
        message: 'You must read and accept the Skill2Earn Terms & Conditions before creating an account.',
      });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match.' });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    if (!['task_provider', 'skill_provider', 'both'].includes(accountType)) {
      return res.status(400).json({ success: false, message: 'Invalid account type selected.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();
    const canonicalPhone = normalizePhone(normalizedPhone);

    const blockedPhone = await BlockedPhone.findOne({ normalizedPhone: canonicalPhone, isActive: true });
    if (blockedPhone) {
      return res.status(403).json({
        success: false,
        message: 'This phone number has been blocked due to reported fraud or policy violation.',
      });
    }

    const existing = await User.findOne({
      $or: [{ email: normalizedEmail }, { phone: normalizedPhone }],
    });
    if (existing) {
      const conflictField = existing.email === normalizedEmail ? 'email address' : 'phone number';
      return res.status(409).json({
        success: false,
        message: `An account with this ${conflictField} already exists.`,
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const initialVerification = 'Pending';

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      passwordHash,
      location: location.trim(),
      accountType,
      role: 'user',
      verificationStatus: initialVerification,
      verificationSubmitted: false,
      termsAccepted: true,
      termsAcceptedAt: new Date(),
      termsVersion: '1.0',
    });

    if (accountType === 'skill_provider' || accountType === 'both') {
      await SkillProfile.create({
        user: user._id,
        preferredLocation: location.trim(),
        headline: `${fullName.trim()} — Local Skill Provider`,
      });
    }

    await createNotification({
      user: user._id,
      type: 'system',
      title: 'Welcome to Skill2Earn!',
      message:
        accountType === 'skill_provider'
          ? 'Complete your verification and upload proof of work to unlock applying for tasks.'
          : accountType === 'both'
          ? 'Complete your verification (and proof of work) to unlock publishing and applying for tasks.'
          : 'Complete your Task Poster Verification to unlock task publishing.',
      link: '/dashboard/verification',
    });

    const token = signToken(user, false);
    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { identifier, email, phone, password, rememberMe } = req.body;
    const loginId = (identifier || email || phone || '').trim();

    if (!loginId || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email or phone number and password are required.',
      });
    }

    let user = null;
    if (loginId.includes('@')) {
      user = await User.findOne({ email: loginId.toLowerCase() }).select('+passwordHash');
    } else {
      user = await User.findOne({ phone: loginId }).select('+passwordHash');
      if (!user) {
        const canonical = normalizePhone(loginId);
        if (canonical) {
          const allCandidates = await User.find({}).select('+passwordHash');
          user = allCandidates.find((u) => normalizePhone(u.phone) === canonical) || null;
        }
      }
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated.' });
    }

    if (user.isSuspended) {
      return res.status(403).json({
        success: false,
        message: `Your account is suspended${user.suspensionReason ? `: ${user.suspensionReason}` : '.'}`,
      });
    }

    const blockedPhone = await BlockedPhone.findOne({
      normalizedPhone: normalizePhone(user.phone),
      isActive: true,
    });
    if (blockedPhone) {
      return res.status(403).json({
        success: false,
        message: `This phone number is blocked${blockedPhone.reason ? `: ${blockedPhone.reason}` : '.'}`,
      });
    }

    user.lastActiveAt = new Date();
    await user.save();

    const token = signToken(user, Boolean(rememberMe));
    res.json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = req.user.toSafeObject();
    const skillProfile = await SkillProfile.findOne({ user: req.user._id });
    const verification = await TaskPosterVerification.findOne({ user: req.user._id }).select(
      '-profilePhoto.path -documentRef.path'
    );

    res.json({
      success: true,
      user,
      skillProfile,
      verification,
    });
  } catch (error) {
    next(error);
  }
};

const updateAccount = async (req, res, next) => {
  try {
    const { fullName, location, phone, accountType } = req.body;
    const user = req.user;

    if (fullName) user.fullName = fullName.trim();
    if (location) user.location = location.trim();
    if (phone && phone.trim() !== user.phone) {
      const blockedPhone = await BlockedPhone.findOne({
        normalizedPhone: normalizePhone(phone),
        isActive: true,
      });
      if (blockedPhone) {
        return res.status(403).json({
          success: false,
          message: 'This phone number has been blocked from Skill2Earn.',
        });
      }
      const exists = await User.findOne({ phone: phone.trim(), _id: { $ne: user._id } });
      if (exists) {
        return res.status(409).json({ success: false, message: 'Phone number already in use.' });
      }
      user.phone = phone.trim();
    }
    if (accountType && ['task_provider', 'skill_provider', 'both'].includes(accountType)) {
      user.accountType = accountType;
      if ((accountType === 'task_provider' || accountType === 'both') && user.verificationStatus === 'Not Submitted') {
        user.verificationStatus = 'Pending';
      }
      if (accountType === 'skill_provider' || accountType === 'both') {
        const sp = await SkillProfile.findOne({ user: user._id });
        if (!sp) {
          await SkillProfile.create({ user: user._id, preferredLocation: user.location });
        }
      }
    }

    if (req.file) {
      user.avatarUrl = `/uploads/avatars/${req.file.filename}`;
    }

    await user.save();
    res.json({
      success: true,
      message: 'Account settings updated.',
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Provide current password and a new password of at least 6 characters.',
      });
    }

    const user = await User.findById(req.user._id).select('+passwordHash');
    const valid = await user.comparePassword(currentPassword);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ success: true, message: 'Password updated successfully.' });
  } catch (error) {
    next(error);
  }
};

const hashResetOtp = (normalizedEmail, otp) => {
  return crypto.createHash('sha256').update(`${normalizedEmail}:${String(otp).trim()}`).digest('hex');
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      return res.status(400).json({ success: false, message: 'Please provide a valid registered email address.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.json({
        success: true,
        message: 'If an account with that email exists, a 6-digit OTP has been sent to your email.',
      });
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    user.resetPasswordToken = hashResetOtp(normalizedEmail, otp);
    user.resetPasswordExpires = new Date(Date.now() + 10 * 60 * 1000);
    user.resetOtpAttempts = 0;
    await user.save();

    try {
      await sendPasswordResetOtpEmail({
        to: user.email,
        fullName: user.fullName,
        otp,
      });
    } catch (mailError) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      user.resetOtpAttempts = 0;
      await user.save();
      console.error('OTP email delivery failed:', mailError.code, mailError.message);

      let userFriendlyMsg = 'Failed to send OTP email. Please verify email settings and try again.';
      if (mailError.statusCode === 503) {
        userFriendlyMsg = mailError.message;
      } else if (mailError.code === 'EAUTH' || mailError.responseCode === 535) {
        userFriendlyMsg = 'Gmail rejected SMTP login. Check SMTP_USER and make sure SMTP_PASS is a valid 16-letter Google App Password.';
      } else if (
        ['ETIMEDOUT', 'ECONNREFUSED', 'ENETUNREACH', 'ESOCKET'].includes(mailError.code) ||
        /timeout/i.test(mailError.message)
      ) {
        userFriendlyMsg =
          'SMTP connection timed out (Render free tier often blocks SMTP ports 587/465). Use BREVO_API_KEY over HTTPS instead.';
      }

      return res.status(mailError.statusCode || 502).json({
        success: false,
        message: userFriendlyMsg,
      });
    }

    res.json({
      success: true,
      message: 'A 6-digit OTP has been sent to your email address (valid for 10 minutes).',
    });
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email, 6-digit OTP, and new password are required.',
      });
    }

    const cleanOtp = String(otp).trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid 6-digit numeric OTP.',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select(
      '+passwordHash +resetPasswordToken +resetPasswordExpires +resetOtpAttempts'
    );

    if (!user || !user.resetPasswordToken || !user.resetPasswordExpires) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP.' });
    }

    if (user.resetPasswordExpires <= new Date()) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      user.resetOtpAttempts = 0;
      await user.save();
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new OTP.' });
    }

    if ((user.resetOtpAttempts || 0) >= 5) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      user.resetOtpAttempts = 0;
      await user.save();
      return res.status(429).json({
        success: false,
        message: 'Too many invalid OTP attempts. Please request a new OTP.',
      });
    }

    const expectedHash = hashResetOtp(normalizedEmail, cleanOtp);
    if (user.resetPasswordToken !== expectedHash) {
      user.resetOtpAttempts = (user.resetOtpAttempts || 0) + 1;
      await user.save();
      return res.status(400).json({ success: false, message: 'Incorrect OTP. Please check your email and try again.' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.resetOtpAttempts = 0;
    await user.save();

    res.json({ success: true, message: 'Password reset successful. You can now log in.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateAccount,
  changePassword,
  forgotPassword,
  resetPassword,
};
