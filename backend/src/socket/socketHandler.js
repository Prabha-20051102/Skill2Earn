const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');
const User = require('../models/User');
const { setSocketIO } = require('../utils/notifications');
const { setMessageSocketIO } = require('../controllers/messageController');

const initSocket = (io) => {
  setSocketIO(io);
  setMessageSocketIO(io);

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) return next(new Error('Authentication required'));
      const decoded = jwt.verify(token, jwtSecret);
      const user = await User.findById(decoded.id).select('_id fullName isActive isSuspended');
      if (!user || !user.isActive || user.isSuspended) {
        return next(new Error('Unauthorized socket connection'));
      }
      socket.userId = String(user._id);
      next();
    } catch (err) {
      next(new Error('Invalid socket token'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`);

    socket.on('typing', ({ receiverId, isTyping }) => {
      if (receiverId) {
        io.to(`user:${String(receiverId)}`).emit('typing', {
          senderId: socket.userId,
          isTyping: Boolean(isTyping),
        });
      }
    });

    socket.on('disconnect', () => {
      socket.leave(`user:${socket.userId}`);
    });
  });
};

module.exports = initSocket;
