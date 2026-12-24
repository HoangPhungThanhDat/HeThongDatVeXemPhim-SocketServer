const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');

module.exports = (socket, next) => {
  const token = socket.handshake.auth?.token;

  if (!token) {
    return next(new Error('Unauthorized: no token'));
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);
    socket.user = decoded;

    // Chuẩn hóa user id (Laravel dùng UserId, một số JWT dùng sub)
    socket.userId = decoded.UserId ?? decoded.userId ?? decoded.id ?? decoded.sub ?? 0;

    next();
  } catch (err) {
    next(new Error('Unauthorized: invalid token'));
  }
};