const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
console.log(
  'MongoDB URI check:',
  process.env.MONGODB_URI
    ? process.env.MONGODB_URI.substring(0, 15)
    : 'MONGODB_URI is missing'
);
module.exports = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/skill2earn',
  jwtSecret: process.env.JWT_SECRET || 'skill2earn_dev_jwt_secret_change_in_production_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  jwtRememberExpiresIn: process.env.JWT_REMEMBER_EXPIRES_IN || '30d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  maxFileSizeMb: parseInt(process.env.MAX_FILE_SIZE_MB || '5', 10),
  googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || '',
};
