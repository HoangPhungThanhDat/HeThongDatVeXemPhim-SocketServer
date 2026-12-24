module.exports = (socket) => {
  socket.on('seat:lock', ({ showtimeId, seatId }) => {
    if (!showtimeId || !seatId) return;
    socket.to(`showtime:${showtimeId}`).emit('seat:locked', {
      showtimeId,
      seatId,
      userId: socket.userId,
    });
  });

  socket.on('seat:unlock', ({ showtimeId, seatId }) => {
    if (!showtimeId || !seatId) return;
    socket.to(`showtime:${showtimeId}`).emit('seat:unlocked', {
      showtimeId,
      seatId,
    });
  });
};