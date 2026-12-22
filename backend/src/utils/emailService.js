const nodemailer = require('nodemailer');
const {
  smtpHost,
  smtpPort,
  smtpUser,
  smtpPass,
  smtpFrom,
  brevoApiKey,
  resendApiKey,
} = require('../config/env');

let cachedTransporter = null;

const isSmtpConfigured = () => Boolean(smtpHost && smtpUser && smtpPass);
const isEmailConfigured = () => Boolean(brevoApiKey || resendApiKey || isSmtpConfigured());

const parseFromAddress = (rawFrom, fallbackEmail) => {
  const value = String(rawFrom || '').trim();
  const match = value.match(/^(.*)<([^>]+)>$/);
  if (match) {
    return {
      name: match[1].replace(/["']/g, '').trim() || 'Skill2Earn',
      email: match[2].trim(),
    };
  }
  if (value.includes('@')) {
    return { name: 'Skill2Earn', email: value };
  }
  return { name: 'Skill2Earn', email: fallbackEmail || 'no-reply@skill2earn.in' };
};

const getTransporter = () => {
  if (!isSmtpConfigured()) {
    const err = new Error(
      'Email service is not configured on the server. Add BREVO_API_KEY (recommended on Render) or SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS.'
    );
    err.statusCode = 503;
    throw err;
  }

  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: smtpHost.trim(),
      port: smtpPort,
      secure: smtpPort === 465,
      family: 4, // Force IPv4 to avoid IPv6 unreachable errors on cloud hosts
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: {
        user: smtpUser.trim(),
        pass: String(smtpPass).replace(/\s+/g, ''), // Strip spaces from Gmail App Passwords
      },
    });
  }

  return cachedTransporter;
};

const sendViaBrevo = async ({ to, fullName, subject, text, html }) => {
  const sender = parseFromAddress(smtpFrom, smtpUser);
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': brevoApiKey.trim(),
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      sender,
      to: [{ email: to, name: fullName || to }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    const err = new Error(`Brevo email API failed (${res.status}): ${errText}`);
    err.statusCode = 502;
    throw err;
  }
};

const sendViaResend = async ({ to, subject, text, html }) => {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendApiKey.trim()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: smtpFrom || 'Skill2Earn <onboarding@resend.dev>',
      to: [to],
      subject,
      text,
      html,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    const err = new Error(`Resend email API failed (${res.status}): ${errText}`);
    err.statusCode = 502;
    throw err;
  }
};

const sendPasswordResetOtpEmail = async ({ to, fullName, otp }) => {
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

  if (brevoApiKey) {
    return sendViaBrevo({ to, fullName, subject, text, html });
  }
  if (resendApiKey) {
    return sendViaResend({ to, subject, text, html });
  }

  const transporter = getTransporter();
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
  isEmailConfigured,
  sendPasswordResetOtpEmail,
};
