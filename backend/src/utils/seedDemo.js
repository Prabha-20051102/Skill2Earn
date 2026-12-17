const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const SkillProfile = require('../models/SkillProfile');
const Task = require('../models/Task');
const Application = require('../models/Application');
const PaymentStatus = require('../models/PaymentStatus');
const TaskPosterVerification = require('../models/TaskPosterVerification');
const Review = require('../models/Review');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const Report = require('../models/Report');
const { calculateTaskWorkerMatch } = require('./skillMatcher');

const seedDemoData = async ({ force = false } = {}) => {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0 && !force) {
    return { skipped: true };
  }

  if (force) {
    await Promise.all([
      User.deleteMany({}),
      SkillProfile.deleteMany({}),
      Task.deleteMany({}),
      Application.deleteMany({}),
      PaymentStatus.deleteMany({}),
      TaskPosterVerification.deleteMany({}),
      Review.deleteMany({}),
      Message.deleteMany({}),
      Notification.deleteMany({}),
      Report.deleteMany({}),
    ]);
  }

  const passwordHash = await bcrypt.hash('Demo@123', 10);

  // 1. Users
  const admin = await User.create({
    fullName: 'Ananya Kulkarni (Admin)',
    email: 'admin@skill2earn.in',
    phone: '+91 98450 00001',
    passwordHash,
    location: 'Hubli, Karnataka',
    accountType: 'both',
    role: 'admin',
    verificationStatus: 'Verified',
    verificationSubmitted: true,
    isDemo: true,
  });

  const verifiedProvider = await User.create({
    fullName: 'Raghavendra Joshi',
    email: 'provider@skill2earn.in',
    phone: '+91 98450 11111',
    passwordHash,
    location: 'Hubli, Karnataka',
    accountType: 'task_provider',
    role: 'user',
    verificationStatus: 'Verified',
    verificationSubmitted: true,
    averageRating: 4.8,
    reviewCount: 4,
    completedTasksCount: 5,
    isDemo: true,
  });

  const pendingProvider = await User.create({
    fullName: 'Meera Deshpande',
    email: 'pending.provider@skill2earn.in',
    phone: '+91 98450 22222',
    passwordHash,
    location: 'Dharwad, Karnataka',
    accountType: 'task_provider',
    role: 'user',
    verificationStatus: 'Pending',
    verificationSubmitted: true,
    isDemo: true,
  });

  const underReviewProvider = await User.create({
    fullName: 'Suresh Patil',
    email: 'review.provider@skill2earn.in',
    phone: '+91 98450 33333',
    passwordHash,
    location: 'Bengaluru, Karnataka',
    accountType: 'both',
    role: 'user',
    verificationStatus: 'Under Review',
    verificationSubmitted: true,
    isDemo: true,
  });

  const workerA = await User.create({
    fullName: 'Aarav Sharma',
    email: 'worker@skill2earn.in',
    phone: '+91 98450 44444',
    passwordHash,
    location: 'Hubli, Karnataka',
    accountType: 'skill_provider',
    role: 'user',
    verificationStatus: 'Verified',
    verificationSubmitted: true,
    averageRating: 4.9,
    reviewCount: 6,
    completedTasksCount: 8,
    isDemo: true,
  });

  const pendingWorker = await User.create({
    fullName: 'Rohan Verma',
    email: 'pending.worker@skill2earn.in',
    phone: '+91 98450 88888',
    passwordHash,
    location: 'Hubli, Karnataka',
    accountType: 'skill_provider',
    role: 'user',
    verificationStatus: 'Pending',
    verificationSubmitted: true,
    averageRating: 0,
    reviewCount: 0,
    completedTasksCount: 0,
    isDemo: true,
  });

  const workerB = await User.create({
    fullName: 'Priya Nair',
    email: 'priya@skill2earn.in',
    phone: '+91 98450 55555',
    passwordHash,
    location: 'Hubli, Karnataka',
    accountType: 'both',
    role: 'user',
    verificationStatus: 'Verified',
    verificationSubmitted: true,
    averageRating: 4.7,
    reviewCount: 4,
    completedTasksCount: 5,
    isDemo: true,
  });

  const workerC = await User.create({
    fullName: 'Karthik Gowda',
    email: 'karthik@skill2earn.in',
    phone: '+91 98450 66666',
    passwordHash,
    location: 'Bengaluru, Karnataka',
    accountType: 'skill_provider',
    role: 'user',
    verificationStatus: 'Verified',
    verificationSubmitted: true,
    averageRating: 4.6,
    reviewCount: 3,
    completedTasksCount: 4,
    isDemo: true,
  });

  const workerD = await User.create({
    fullName: 'Zoya Khan',
    email: 'zoya@skill2earn.in',
    phone: '+91 98450 77777',
    passwordHash,
    location: 'Pune, Maharashtra',
    accountType: 'skill_provider',
    role: 'user',
    verificationStatus: 'Verified',
    verificationSubmitted: true,
    averageRating: 4.8,
    reviewCount: 5,
    completedTasksCount: 6,
    isDemo: true,
  });

  // 2. Skill Profiles
  const spA = await SkillProfile.create({
    user: workerA._id,
    headline: 'Visual & Poster Designer · Canva, Figma & Print Branding',
    about:
      'Local graphic designer in Hubli specializing in restaurant posters, social media creatives, menus, and small business branding with fast turnaround.',
    skills: ['Graphic Design', 'Poster Design', 'Canva', 'Figma', 'Adobe Illustrator', 'Branding'],
    experienceYears: 3,
    experienceLevel: 'Expert',
    portfolioLinks: [{ title: 'Behance Showcase', url: 'https://www.behance.net' }],
    previousProjects: [
      {
        title: 'Spice Garden Restaurant Menu & Poster',
        description: 'Designed promotional opening posters and table tent menus.',
        year: '2026',
        outcome: 'Delivered in 2 hours',
      },
    ],
    expectedBudget: 500,
    budgetUnit: 'per_task',
    preferredLocation: 'Hubli, Karnataka',
    workModes: ['On-site', 'Remote', 'Hybrid'],
    availability: 'Flexible',
    availabilityHoursPerWeek: 25,
    languages: ['English', 'Hindi', 'Kannada'],
    isDemo: true,
  });

  const spB = await SkillProfile.create({
    user: workerB._id,
    headline: 'Full-Stack Web Developer & Digital Marketing Specialist',
    about:
      'Builds responsive landing pages, React websites, and manages local Instagram/Google Business marketing campaigns.',
    skills: ['React', 'JavaScript', 'HTML/CSS', 'Tailwind CSS', 'Social Media Management', 'Graphic Design', 'Canva'],
    experienceYears: 2,
    experienceLevel: 'Intermediate',
    portfolioLinks: [{ title: 'GitHub Portfolio', url: 'https://github.com' }],
    expectedBudget: 1500,
    budgetUnit: 'per_task',
    preferredLocation: 'Hubli, Karnataka',
    workModes: ['Remote', 'Hybrid', 'On-site'],
    availability: 'Part-time',
    availabilityHoursPerWeek: 20,
    languages: ['English', 'Kannada'],
    isDemo: true,
  });

  const spC = await SkillProfile.create({
    user: workerC._id,
    headline: 'Certified Home Electrician & Appliance Technician',
    about:
      'Licensed electrician for residential wiring, ceiling fan installation, switchboard repairs, and inverter setup.',
    skills: ['Electrical Repair', 'Wiring', 'Switchboard Maintenance', 'Home Maintenance', 'Appliance Setup'],
    experienceYears: 5,
    experienceLevel: 'Expert',
    expectedBudget: 600,
    budgetUnit: 'per_task',
    preferredLocation: 'Bengaluru, Karnataka',
    workModes: ['On-site'],
    availability: 'Full-time',
    availabilityHoursPerWeek: 40,
    languages: ['Kannada', 'English', 'Hindi'],
    isDemo: true,
  });

  const spD = await SkillProfile.create({
    user: workerD._id,
    headline: 'Event Photographer, Reel Video Editor & Content Writer',
    about:
      'Covers local events, birthdays, product shoots, and edits crisp short-form Reels/YouTube Shorts.',
    skills: ['Photography', 'Video Editing', 'Premiere Pro', 'Reels', 'Content Writing', 'Translation'],
    experienceYears: 3,
    experienceLevel: 'Intermediate',
    expectedBudget: 1800,
    budgetUnit: 'per_task',
    preferredLocation: 'Pune, Maharashtra',
    workModes: ['On-site', 'Remote'],
    availability: 'Weekends',
    availabilityHoursPerWeek: 15,
    languages: ['English', 'Hindi', 'Marathi'],
    isDemo: true,
  });

  // 3. Verifications (Task Providers + Skill Providers with Proof of Work)
  await TaskPosterVerification.create([
    {
      user: verifiedProvider._id,
      accountTypeAtSubmission: 'task_provider',
      submittedInfo: {
        fullName: verifiedProvider.fullName,
        email: verifiedProvider.email,
        phone: verifiedProvider.phone,
        location: verifiedProvider.location,
        introduction: 'Owner of Spice Courtyard Cafe in Hubli seeking local designers and technicians for short-term work.',
      },
      documentRef: {
        docType: 'Aadhaar / Business License (Sample)',
        originalName: 'demo-verified-id.pdf',
        mimeType: 'application/pdf',
        size: 124000,
      },
      status: 'Verified',
      adminId: admin._id,
      adminRemarks: 'Sample demo verified provider.',
      submittedAt: new Date(Date.now() - 10 * 86400000),
      reviewedAt: new Date(Date.now() - 9 * 86400000),
    },
    {
      user: workerA._id,
      accountTypeAtSubmission: 'skill_provider',
      submittedInfo: {
        fullName: workerA.fullName,
        email: workerA.email,
        phone: workerA.phone,
        location: workerA.location,
        introduction: 'Freelance graphic & poster designer in Hubli with 3 years of local print and social creative work.',
      },
      documentRef: {
        docType: 'Government ID (Sample)',
        originalName: 'demo-aarav-id.pdf',
        mimeType: 'application/pdf',
        size: 108000,
      },
      proofOfWork: {
        workSummary:
          'Completed 20+ restaurant posters, cafe menus, and event flyers in Hubli-Dharwad using Figma, Canva, and Illustrator.',
        portfolioUrls: [
          { title: 'Behance Poster Portfolio', url: 'https://www.behance.net' },
          { title: 'Restaurant Menu Case Study', url: 'https://dribbble.com' },
        ],
        files: [
          {
            docType: 'Proof of Work Sample',
            originalName: 'spice-garden-poster-sample.png',
            mimeType: 'image/png',
            size: 245000,
          },
        ],
      },
      status: 'Verified',
      adminId: admin._id,
      adminRemarks: 'Verified skill provider with portfolio & print samples.',
      submittedAt: new Date(Date.now() - 9 * 86400000),
      reviewedAt: new Date(Date.now() - 8 * 86400000),
    },
    {
      user: pendingWorker._id,
      accountTypeAtSubmission: 'skill_provider',
      submittedInfo: {
        fullName: pendingWorker.fullName,
        email: pendingWorker.email,
        phone: pendingWorker.phone,
        location: pendingWorker.location,
        introduction: 'Junior React web developer and local computer repair technician seeking short-term projects.',
      },
      documentRef: {
        docType: 'College / Institutional ID (Sample)',
        originalName: 'demo-rohan-id.png',
        mimeType: 'image/png',
        size: 118000,
      },
      proofOfWork: {
        workSummary:
          'Built 3 local business landing pages in React & Tailwind CSS and assisted with campus lab hardware diagnostics.',
        portfolioUrls: [{ title: 'GitHub Web Projects', url: 'https://github.com' }],
        files: [
          {
            docType: 'Proof of Work Sample',
            originalName: 'clinic-landing-preview.png',
            mimeType: 'image/png',
            size: 192000,
          },
        ],
      },
      status: 'Pending',
      submittedAt: new Date(Date.now() - 6 * 3600000),
    },
    {
      user: workerB._id,
      accountTypeAtSubmission: 'both',
      submittedInfo: {
        fullName: workerB.fullName,
        email: workerB.email,
        phone: workerB.phone,
        location: workerB.location,
        introduction: 'Freelance developer and part-time task poster for community tech events.',
      },
      documentRef: {
        docType: 'PAN Card (Sample)',
        originalName: 'demo-priya-id.pdf',
        mimeType: 'application/pdf',
        size: 98000,
      },
      proofOfWork: {
        workSummary: 'Delivered 8+ responsive websites and local Instagram growth campaigns.',
        portfolioUrls: [{ title: 'GitHub Portfolio', url: 'https://github.com' }],
        files: [],
      },
      status: 'Verified',
      adminId: admin._id,
      adminRemarks: 'Verified Both-role account.',
      submittedAt: new Date(Date.now() - 8 * 86400000),
      reviewedAt: new Date(Date.now() - 7 * 86400000),
    },
    {
      user: pendingProvider._id,
      accountTypeAtSubmission: 'task_provider',
      submittedInfo: {
        fullName: pendingProvider.fullName,
        email: pendingProvider.email,
        phone: pendingProvider.phone,
        location: pendingProvider.location,
        introduction: 'Boutique store owner in Dharwad looking for local delivery and graphic design support.',
      },
      documentRef: {
        docType: 'Government ID (Sample)',
        originalName: 'demo-meera-id.png',
        mimeType: 'image/png',
        size: 145000,
      },
      status: 'Pending',
      submittedAt: new Date(Date.now() - 1 * 86400000),
    },
    {
      user: underReviewProvider._id,
      accountTypeAtSubmission: 'both',
      submittedInfo: {
        fullName: underReviewProvider.fullName,
        email: underReviewProvider.email,
        phone: underReviewProvider.phone,
        location: underReviewProvider.location,
        introduction: 'Event coordinator looking for photographers and setup helpers in Bengaluru.',
      },
      documentRef: {
        docType: 'Voter ID (Sample)',
        originalName: 'demo-suresh-id.jpg',
        mimeType: 'image/jpeg',
        size: 112000,
      },
      proofOfWork: {
        workSummary: 'Coordinated 12 college and corporate workshops across Bengaluru.',
        portfolioUrls: [{ title: 'Event Gallery', url: 'https://unsplash.com' }],
        files: [],
      },
      status: 'Under Review',
      adminId: admin._id,
      adminRemarks: 'Checking address proof match.',
      submittedAt: new Date(Date.now() - 2 * 86400000),
      reviewedAt: new Date(Date.now() - 12 * 3600000),
    },
  ]);

  // 4. Tasks (open + workflow examples)
  const openTasks = await Task.create([
    {
      provider: verifiedProvider._id,
      title: 'Design a Restaurant Weekend Special Poster',
      description:
        'Need an eye-catching A3 print and Instagram poster for our weekend South Indian thali festival in Hubli. Should include warm food typography, pricing badges, and clean layout ready for print.',
      category: 'Graphic Design',
      requiredSkills: ['Poster Design', 'Graphic Design', 'Canva'],
      location: 'Hubli, Karnataka',
      workMode: 'Hybrid',
      budget: 500,
      estimatedDuration: '2 hours',
      durationCategory: 'Under 2 hours',
      requiredExperience: 'Intermediate',
      preferredAvailability: 'Flexible',
      status: 'Applied',
      applicationsCount: 2,
      publishedAt: new Date(Date.now() - 3 * 3600000),
      isDemo: true,
    },
    {
      provider: verifiedProvider._id,
      title: 'Electrician Needed for 2 Hours (Switchboard & Fan Setup)',
      description:
        'Looking for a reliable local electrician to replace two 16A power sockets and mount one ceiling fan at our Vidyanagar office.',
      category: 'Home Services',
      requiredSkills: ['Electrical Repair', 'Wiring', 'Home Maintenance'],
      location: 'Hubli, Karnataka',
      workMode: 'On-site',
      budget: 650,
      estimatedDuration: '2 hours',
      durationCategory: 'Under 2 hours',
      requiredExperience: 'Intermediate',
      preferredAvailability: 'Flexible',
      status: 'Open',
      publishedAt: new Date(Date.now() - 6 * 3600000),
      isDemo: true,
    },
    {
      provider: workerB._id,
      title: 'Build a Responsive 3-Page Clinic Landing Website',
      description:
        'Need a fast, mobile-friendly landing website for a dental clinic with appointment enquiry form, doctor bio section, and Google Maps embed.',
      category: 'Technology & IT',
      requiredSkills: ['React', 'Tailwind CSS', 'JavaScript'],
      location: 'Hubli, Karnataka',
      workMode: 'Remote',
      budget: 3500,
      estimatedDuration: '2 days',
      durationCategory: '1-2 days',
      requiredExperience: 'Intermediate',
      preferredAvailability: 'Flexible',
      status: 'Open',
      publishedAt: new Date(Date.now() - 1 * 86400000),
      isDemo: true,
    },
    {
      provider: verifiedProvider._id,
      title: 'Short Event Photography & 60-Second Highlight Reel',
      description:
        'Cover a 3-hour community workshop in Bengaluru/Hubli and deliver 40 edited photos plus one crisp 60-second vertical Instagram Reel.',
      category: 'Photography & Video',
      requiredSkills: ['Photography', 'Video Editing', 'Reels'],
      location: 'Pune, Maharashtra',
      workMode: 'On-site',
      budget: 2400,
      estimatedDuration: '4 hours',
      durationCategory: 'Half day',
      requiredExperience: 'Intermediate',
      preferredAvailability: 'Weekends',
      status: 'Open',
      publishedAt: new Date(Date.now() - 2 * 86400000),
      isDemo: true,
    },
    {
      provider: workerB._id,
      title: 'Class 10 Mathematics & Science Revision Tutoring (4 Sessions)',
      description:
        'Looking for an engaging tutor for weekend revision sessions covering algebra, trigonometry, and physics numericals.',
      category: 'Education & Tutoring',
      requiredSkills: ['Mathematics', 'Science Tutoring', 'Teaching'],
      location: 'Bengaluru, Karnataka',
      workMode: 'Hybrid',
      budget: 1600,
      estimatedDuration: '4 hours',
      durationCategory: 'Half day',
      requiredExperience: 'Beginner',
      preferredAvailability: 'Weekends',
      status: 'Open',
      publishedAt: new Date(Date.now() - 3 * 86400000),
      isDemo: true,
    },
    {
      provider: verifiedProvider._id,
      title: 'Kannada to English Brochure Translation & Proofreading',
      description:
        'Translate a 4-page agricultural equipment brochure from Kannada to clear, professional English and format text neatly.',
      category: 'Writing & Translation',
      requiredSkills: ['Translation', 'Content Writing', 'Proofreading'],
      location: 'Hubli, Karnataka',
      workMode: 'Remote',
      budget: 900,
      estimatedDuration: '1 day',
      durationCategory: '1-2 days',
      requiredExperience: 'Any',
      preferredAvailability: 'Flexible',
      status: 'Open',
      publishedAt: new Date(Date.now() - 4 * 86400000),
      isDemo: true,
    },
    {
      provider: verifiedProvider._id,
      title: 'Local Bakery Same-Day Cake & Gift Box Pickup Assistance',
      description:
        'Need careful pickup of 6 boxed gift hampers from Gokul Road and delivery to 2 addresses in Keshwapur within 3 hours.',
      category: 'Delivery & Assistance',
      requiredSkills: ['Local Delivery', 'Two-Wheeler', 'Time Management'],
      location: 'Hubli, Karnataka',
      workMode: 'On-site',
      budget: 450,
      estimatedDuration: '3 hours',
      durationCategory: 'Half day',
      requiredExperience: 'Any',
      preferredAvailability: 'Flexible',
      status: 'Open',
      publishedAt: new Date(Date.now() - 5 * 3600000),
      isDemo: true,
    },
    {
      provider: workerB._id,
      title: 'Instagram Content Calendar & Local Ad Boost Setup',
      description:
        'Plan 12 Instagram posts for a boutique coffee roaster, write captions with local hashtags, and configure target audience radius.',
      category: 'Digital Marketing',
      requiredSkills: ['Social Media Management', 'Content Writing', 'Canva'],
      location: 'Hubli, Karnataka',
      workMode: 'Remote',
      budget: 1800,
      estimatedDuration: '2 days',
      durationCategory: '1-2 days',
      requiredExperience: 'Intermediate',
      preferredAvailability: 'Part-time',
      status: 'Open',
      publishedAt: new Date(Date.now() - 18 * 3600000),
      isDemo: true,
    },
  ]);

  // Applications for Task 0 (Restaurant Poster)
  const posterTask = openTasks[0];
  const matchA = calculateTaskWorkerMatch(posterTask, workerA, spA);
  const matchB = calculateTaskWorkerMatch(posterTask, workerB, spB);

  await Application.create([
    {
      task: posterTask._id,
      worker: workerA._id,
      provider: verifiedProvider._id,
      message: 'Hi! I have designed 20+ restaurant posters in Hubli and can deliver print-ready PDF + Instagram sizes today.',
      proposedBudget: 500,
      estimatedTimeline: '2 hours',
      status: 'Pending',
      matchScore: matchA.overallScore,
      matchBreakdown: matchA,
    },
    {
      task: posterTask._id,
      worker: workerB._id,
      provider: verifiedProvider._id,
      message: 'Would love to design this poster in Canva with modern typography.',
      proposedBudget: 500,
      estimatedTimeline: '3 hours',
      status: 'Pending',
      matchScore: matchB.overallScore,
      matchBreakdown: matchB,
    },
  ]);

  // 5. Completed Tasks + Payment Records + Reviews
  const completedTask1 = await Task.create({
    provider: verifiedProvider._id,
    title: 'Cafe Menu Card Redesign & QR Table Sticker',
    description: 'Redesigned 2-sided laminated menu card and QR feedback table stickers.',
    category: 'Graphic Design',
    requiredSkills: ['Graphic Design', 'Canva', 'Branding'],
    location: 'Hubli, Karnataka',
    workMode: 'Hybrid',
    budget: 1200,
    estimatedDuration: '4 hours',
    durationCategory: 'Half day',
    status: 'Completed',
    assignedWorker: workerA._id,
    applicationsCount: 1,
    publishedAt: new Date(Date.now() - 12 * 86400000),
    startedAt: new Date(Date.now() - 11 * 86400000),
    completedAt: new Date(Date.now() - 10 * 86400000),
    confirmedAt: new Date(Date.now() - 9 * 86400000),
    isDemo: true,
  });

  const completedTask2 = await Task.create({
    provider: verifiedProvider._id,
    title: 'Festive Banner & Social Media Post Pack',
    description: 'Created 5 festive social media banners for Diwali/New Year campaign.',
    category: 'Digital Marketing',
    requiredSkills: ['Graphic Design', 'Social Media Management', 'Canva'],
    location: 'Hubli, Karnataka',
    workMode: 'Remote',
    budget: 950,
    estimatedDuration: '3 hours',
    durationCategory: 'Half day',
    status: 'Completed',
    assignedWorker: workerA._id,
    applicationsCount: 1,
    publishedAt: new Date(Date.now() - 4 * 86400000),
    startedAt: new Date(Date.now() - 3 * 86400000),
    completedAt: new Date(Date.now() - 2 * 86400000),
    confirmedAt: new Date(Date.now() - 1 * 86400000),
    isDemo: true,
  });

  const inProgressTask = await Task.create({
    provider: verifiedProvider._id,
    title: 'Google Business Profile Optimization & Menu Upload',
    description: 'Update photos, hours, and menu items on Google Business Profile.',
    category: 'Digital Marketing',
    requiredSkills: ['Social Media Management', 'Content Writing'],
    location: 'Hubli, Karnataka',
    workMode: 'Remote',
    budget: 750,
    estimatedDuration: '2 hours',
    durationCategory: 'Under 2 hours',
    status: 'In Progress',
    assignedWorker: workerB._id,
    applicationsCount: 1,
    publishedAt: new Date(Date.now() - 2 * 86400000),
    startedAt: new Date(Date.now() - 6 * 3600000),
    isDemo: true,
  });

  await Application.create([
    {
      task: completedTask1._id,
      worker: workerA._id,
      provider: verifiedProvider._id,
      message: 'Happy to redesign the menu card.',
      proposedBudget: 1200,
      status: 'Accepted',
      matchScore: 95,
      respondedAt: new Date(Date.now() - 11 * 86400000),
    },
    {
      task: completedTask2._id,
      worker: workerA._id,
      provider: verifiedProvider._id,
      message: 'Ready to deliver 5 banners.',
      proposedBudget: 950,
      status: 'Accepted',
      matchScore: 91,
      respondedAt: new Date(Date.now() - 3 * 86400000),
    },
    {
      task: inProgressTask._id,
      worker: workerB._id,
      provider: verifiedProvider._id,
      message: 'I can optimize your Google Business listing today.',
      proposedBudget: 750,
      status: 'Accepted',
      matchScore: 89,
      respondedAt: new Date(Date.now() - 1 * 86400000),
    },
  ]);

  await PaymentStatus.create([
    {
      task: completedTask1._id,
      provider: verifiedProvider._id,
      worker: workerA._id,
      agreedAmount: 1200,
      status: 'Completed',
      taskCompletionDate: completedTask1.confirmedAt,
      paymentConfirmationDate: new Date(Date.now() - 8 * 86400000),
      paymentMethodNote: 'UPI Direct Transfer',
      providerNote: 'Paid via Google Pay after print approval.',
      statusHistory: [
        {
          status: 'Pending',
          changedBy: verifiedProvider._id,
          note: 'Payment record created upon task completion confirmation.',
          changedAt: completedTask1.confirmedAt,
        },
        {
          status: 'Completed',
          changedBy: verifiedProvider._id,
          note: 'Paid via Google Pay after print approval.',
          changedAt: new Date(Date.now() - 8 * 86400000),
        },
      ],
      isDemo: true,
    },
    {
      task: completedTask2._id,
      provider: verifiedProvider._id,
      worker: workerA._id,
      agreedAmount: 950,
      status: 'Pending',
      taskCompletionDate: completedTask2.confirmedAt,
      statusHistory: [
        {
          status: 'Pending',
          changedBy: verifiedProvider._id,
          note: 'Payment record created upon task completion confirmation.',
          changedAt: completedTask2.confirmedAt,
        },
      ],
      isDemo: true,
    },
  ]);

  await Review.create([
    {
      task: completedTask1._id,
      reviewer: verifiedProvider._id,
      reviewee: workerA._id,
      reviewerRole: 'provider',
      rating: 5,
      comment: 'Aarav delivered crisp print-ready files well ahead of time. Highly recommended!',
    },
    {
      task: completedTask1._id,
      reviewer: workerA._id,
      reviewee: verifiedProvider._id,
      reviewerRole: 'worker',
      rating: 5,
      comment: 'Clear brief, quick feedback, and prompt direct payment.',
    },
  ]);

  // 6. Messages
  const convId = Message.buildConversationId(verifiedProvider._id, workerA._id);
  await Message.create([
    {
      conversationId: convId,
      sender: workerA._id,
      receiver: verifiedProvider._id,
      task: posterTask._id,
      content: 'Hello Raghavendra! I applied for the weekend restaurant poster task. Do you have the dish prices ready?',
      readByReceiver: true,
      readAt: new Date(Date.now() - 2 * 3600000),
    },
    {
      conversationId: convId,
      sender: verifiedProvider._id,
      receiver: workerA._id,
      task: posterTask._id,
      content: 'Yes Aarav! Special Thali is ₹249 and Combo is ₹349. Loved your previous menu work.',
      readByReceiver: false,
    },
  ]);

  // 7. Sample Report for Admin Dashboard
  await Report.create({
    reporter: workerB._id,
    reportedUser: underReviewProvider._id,
    category: 'Misleading Information',
    description: 'Sample demo report: Event coordinator listing had unclear timing details in initial draft.',
    status: 'Open',
  });

  // 8. Notifications
  await Notification.create([
    {
      user: workerA._id,
      type: 'payment',
      title: 'Payment Record Created',
      message: 'Completion confirmed for "Festive Banner & Social Media Post Pack". Payment status is Pending.',
      link: '/dashboard/payments',
    },
    {
      user: verifiedProvider._id,
      type: 'application',
      title: 'New Task Application',
      message: 'Aarav Sharma applied for "Design a Restaurant Weekend Special Poster".',
      link: `/tasks/${posterTask._id}`,
    },
  ]);

  console.log('Skill2Earn demo dataset seeded successfully.');
  return { skipped: false };
};

const ensureDemoDataSeeded = async () => {
  return seedDemoData({ force: false });
};

if (require.main === module) {
  connectDB()
    .then(() => seedDemoData({ force: true }))
    .then(() => {
      console.log('Standalone seed complete.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}

module.exports = { seedDemoData, ensureDemoDataSeeded };
