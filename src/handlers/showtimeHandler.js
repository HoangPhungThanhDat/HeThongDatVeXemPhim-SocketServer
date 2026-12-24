module.exports = (socket) => {
  socket.on('join:showtime', (showtimeId) => {
    socket.join(`showtime:${showtimeId}`);
    console.log(`   → user ${socket.userId} joined showtime:${showtimeId}`);
  });

  socket.on('leave:showtime', (showtimeId) => {
    socket.leave(`showtime:${showtimeId}`);
  });
};