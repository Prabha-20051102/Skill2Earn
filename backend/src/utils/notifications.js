const Notification = require('../models/Notification');

let ioInstance = null;

const setSocketIO = (io) => {
  ioInstance = io;
};

const createNotification = async ({ user, type = 'system', title, message, link = '/dashboard', relatedId = null }) => {
  if (!user) return null;
  const notification = await Notification.create({
    user,
    type,
    title,
    message,
    link,
    relatedId,
  });

  if (ioInstance) {
    ioInstance.to(`user:${String(user)}`).emit('notification:new', notification);
  }

  return notification;
};

module.exports = {
  setSocketIO,
  createNotification,
};
