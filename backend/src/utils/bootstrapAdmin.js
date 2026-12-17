const bcrypt = require('bcryptjs');
const User = require('../models/User');

const ensureAdminAccount = async () => {
  const adminExists = await User.exists({ role: 'admin' });
  if (adminExists) return;

  const passwordHash = await bcrypt.hash(process.env.ADMIN_DEFAULT_PASSWORD || 'Admin@123', 10);
  await User.create({
    fullName: 'Skill2Earn Admin',
    email: process.env.ADMIN_DEFAULT_EMAIL || 'admin@skill2earn.in',
    phone: '+91 90000 00001',
    passwordHash,
    location: 'India',
    accountType: 'both',
    role: 'admin',
    verificationStatus: 'Verified',
    verificationSubmitted: true,
    isDemo: false,
  });
  console.log('Initialized default Skill2Earn admin account.');
};

module.exports = { ensureAdminAccount };
