const showtimeHandler = require('./showtimeHandler');
const seatHandler = require('./seatHandler');
const orderHandler = require('./orderHandler'); // 🔥 thêm

module.exports = (socket) => {
  showtimeHandler(socket);
  seatHandler(socket);
  orderHandler(socket); // 🔥 thêm

  socket.on('disconnect', () => {
    console.log(`❌ Disconnected: ${socket.id} | user: ${socket.userId}`);
  });
};