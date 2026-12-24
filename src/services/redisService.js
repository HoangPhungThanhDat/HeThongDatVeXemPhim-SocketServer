const Redis = require('ioredis');
const { redis } = require('../config/env');

// 🔥 Kênh Redis có prefix giống Laravel (APP_NAME=GauPhimAdmin)
// Laravel tự sinh: Str::slug('GauPhimAdmin', '_') . '_database_' . 'booking-events'
// => 'gauphimadmin_database_booking-events'
const CHANNEL = process.env.REDIS_CHANNEL || 'gauphimadmin_database_booking-events';

const subscriber = new Redis({
  host: redis.host,
  port: redis.port,
  // Không set keyPrefix ở đây vì ioredis keyPrefix chỉ áp dụng cho key, không cho pub/sub channel
});

subscriber.on('connect', () => console.log('✅ Redis connected'));
subscriber.on('ready', () => {
  console.log('✅ Redis subscriber ready');
});
subscriber.on('error', (err) => console.error('❌ Redis error:', err.message));

/**
 * Đăng ký nhận event từ Laravel qua Redis pub/sub
 * @param {import('socket.io').Server} io
 */
const subscribeBookingEvents = (io) => {
  subscriber.subscribe(CHANNEL, (err, count) => {
    if (err) {
      console.error(`❌ Subscribe [${CHANNEL}] failed:`, err.message);
    } else {
      console.log(`📡 Subscribed to [${CHANNEL}] (count: ${count})`);
    }
  });

  // Đảm bảo không bị nhân đôi listener nếu hàm gọi lại
  subscriber.removeAllListeners('message');

  subscriber.on('message', (channel, message) => {
    // Bỏ qua message từ kênh khác (nếu sau này subscribe nhiều kênh)
    if (channel !== CHANNEL) return;

    console.log(`📥 Raw message on [${channel}]:`, message);

    try {
      const { room, event, data } = JSON.parse(message);

      if (!room || !event) {
        console.warn('⚠️ Thiếu room hoặc event trong payload:', message);
        return;
      }

      if (room === '*') {
        io.emit(event, data);
        console.log(`📢 [Redis→Socket] ${event} → ALL`);
      } else {
        io.to(room).emit(event, data);
        console.log(`📢 [Redis→Socket] ${event} → ${room}`);
      }
    } catch (err) {
      console.error('❌ Invalid Redis message:', err.message, '| raw:', message);
    }
  });
};

module.exports = { subscriber, subscribeBookingEvents };