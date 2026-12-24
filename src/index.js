const { Server } = require('socket.io');
const env = require('./config/env');
const authMiddleware = require('./middlewares/auth');
const registerHandlers = require('./handlers');
const { subscribeBookingEvents } = require('./services/redisService');

const io = new Server(env.port, {
  cors: {
    origin: env.allowedOrigins,
    credentials: true,
  },
});

io.use(authMiddleware);

io.on('connection', (socket) => {
  console.log(`🔌 Connected: ${socket.id} | user: ${socket.user?.id ?? socket.user?.UserId}`);
  registerHandlers(socket);
});

subscribeBookingEvents(io);

console.log(`🚀 Socket.IO running on port ${env.port}`);
console.log(`🌐 Allowed origins: ${env.allowedOrigins.join(', ')}`);
console.log(`🔗 Laravel API: ${env.laravelApiUrl}`);