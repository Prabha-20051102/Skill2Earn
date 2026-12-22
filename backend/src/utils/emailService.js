const nodemailer = require('nodemailer');
const { smtpHost, smtpPort, smtpUser, smtpPass, smtpFrom } = require('../config/env');

let cachedTransporter = null;

const isSmtpConfigured = () => Boolean(smtpHost && smtpUser && smtpPass);

const getTransporter = () => {
  if (!isSmtpConfigured()) {
    const err = new Error(
      'Email service (SMTP) is not configured on the server. Please configure SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS.'
    );
    err.statusCode = 503;
    throw err;
  }

  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
  }

  return cachedTransporter;
};

const sendPasswordResetOtpEmail = async ({ to, fullName, otp }) => {
  const transporter = getTransporter();

  const subject = 'Skill2Earn Password Reset OTP';
  const text = `Hi ${fullName || 'there'},

Your Skill2Earn password reset OTP is: ${otp}

This one-time code expires in 10 minutes. If you did not request a password reset, you can safely ignore this email.

— Skill2Earn Team`;

  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; background: #ffffff;">
      <h2 style="margin: 0 0 8px; color: #172033;">Skill2Earn Password Reset</h2>
      <p style="margin: 0 0 18px; color: #64748b; font-size: 14px;">
        Hi ${fullName || 'there'}, use the 6-digit verification code below to reset your password:
      </p>
      <div style="text-align: center; padding: 18px; border-radius: 12px; background: #eef0ff; margin-bottom: 18px;">
        <span style="font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #5145e5;">${otp}</span>
      </div>
      <p style="margin: 0 0 8px; color: #64748b; font-size: 13px;">
        This OTP is valid for <strong>10 minutes</strong>. Do not share this code with anyone.
      </p>
      <p style="margin: 0; color: #94a3b8; font-size: 12px;">
        If you did not request a password reset, please ignore this email.
      </p>
    </div>
  `;

  await transporter.sendMail({
    from: smtpFrom || `Skill2Earn <${smtpUser}>`,
    to,
    subject,
    text,
    html,
  });
};

module.exports = {
  isSmtpConfigured,
  sendPasswordResetOtpEmail,
};
