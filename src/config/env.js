
require('dotenv').config();

const required = ['JWT_SECRET'];

required.forEach((key) => {
  if (!process.env[key]) {
    console.error(`❌ Missing env variable: ${key}`);
    process.exit(1);
  }
});

// Danh sách origin cho phép kết nối (Client / Staff / Admin)
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:3005',
  process.env.STAFF_URL  || 'http://localhost:3003',
  process.env.ADMIN_URL  || 'http://localhost:3000',
];

module.exports = {
  port: process.env.PORT || 6001,
  allowedOrigins,
  redis: {
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: Number(process.env.REDIS_PORT) || 6379,
  },
  jwtSecret: process.env.JWT_SECRET,
  laravelApiUrl: process.env.LARAVEL_API_URL || 'http://localhost/api',
};