const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { maxFileSizeMb } = require('./env');

// Store verification documents outside any public static directory
const privateUploadDir = path.resolve(__dirname, '../../private_uploads/verifications');
const avatarUploadDir = path.resolve(__dirname, '../../public_uploads/avatars');

[privateUploadDir, avatarUploadDir].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const ALLOWED_DOC_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'];

const verificationStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, privateUploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
    cb(null, safeName);
  },
});

const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, avatarUploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `avatar-${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
    cb(null, safeName);
  },
});

const verificationUpload = multer({
  storage: verificationStorage,
  limits: { fileSize: maxFileSizeMb * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'profilePhoto' && !ALLOWED_IMAGE_MIMES.includes(file.mimetype)) {
      return cb(new Error('Profile photo must be a JPG, PNG, or WebP image'));
    }
    if (
      (file.fieldname === 'verificationDocument' || file.fieldname === 'proofOfWorkFiles') &&
      !ALLOWED_DOC_MIMES.includes(file.mimetype)
    ) {
      return cb(new Error('Documents and proof of work files must be JPG, PNG, WebP, or PDF files'));
    }
    cb(null, true);
  },
});

const avatarUpload = multer({
  storage: avatarStorage,
  limits: { fileSize: maxFileSizeMb * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_IMAGE_MIMES.includes(file.mimetype)) {
      return cb(new Error('Avatar must be a JPG, PNG, or WebP image'));
    }
    cb(null, true);
  },
});

module.exports = {
  verificationUpload,
  avatarUpload,
  privateUploadDir,
  avatarUploadDir,
};
