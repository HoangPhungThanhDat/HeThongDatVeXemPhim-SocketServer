

module.exports = (socket) => {
  // 🔥 Staff join room để nhận thông báo đơn mới
  socket.on('join:staff-orders', () => {
    socket.join('staff:orders');
    console.log(`   → Staff ${socket.userId} joined staff:orders`);
  });

  socket.on('leave:staff-orders', () => {
    socket.leave('staff:orders');
  });

  // 🔥 Admin join room để nhận thông báo đơn mới
  socket.on('join:admin-orders', () => {
    socket.join('admin:orders');
    console.log(`   → Admin ${socket.userId} joined admin:orders`);
  });

  socket.on('leave:admin-orders', () => {
    socket.leave('admin:orders');
  });

  // 🔥 Client join room order cụ thể (để nhận trạng thái thanh toán)
  socket.on('join:order', (orderId) => {
    socket.join(`order:${orderId}`);
    console.log(`   → user ${socket.userId} joined order:${orderId}`);
  });

  socket.on('leave:order', (orderId) => {
    socket.leave(`order:${orderId}`);
  });
};