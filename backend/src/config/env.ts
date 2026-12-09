import dotenv from 'dotenv';
dotenv.config();

export const env = {
  port: Number(process.env.PORT || 8093),
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5181',
  mongoUri: process.env.MONGO_URI || '',
  redisUrl: process.env.REDIS_URL || '',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'buildcore-dev-access-secret',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'buildcore-dev-refresh-secret',
  jwtAccessExpiresIn: '2h',
  jwtRefreshExpiresIn: '7d',
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || 'buildcore_sandbox_secret_key',
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  cloudinaryUrl: process.env.CLOUDINARY_URL || '',
};
