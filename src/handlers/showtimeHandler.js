module.exports = (socket) => {
  socket.on('join:showtime', (showtimeId) => {
    if (!showtimeId) return;
    socket.join(`showtime:${showtimeId}`);
    console.log(`   → user ${socket.userId} joined showtime:${showtimeId}`);
  });

  socket.on('leave:showtime', (showtimeId) => {
    if (!showtimeId) return;
    socket.leave(`showtime:${showtimeId}`);
    console.log(`   ← user ${socket.userId} left showtime:${showtimeId}`);
  });
};