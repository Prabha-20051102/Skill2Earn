const Message = require('../models/Message');
const Application = require('../models/Application');
const Task = require('../models/Task');
const User = require('../models/User');
const { createNotification } = require('../utils/notifications');

let ioRef = null;
const setMessageSocketIO = (io) => {
  ioRef = io;
};

const verifyMessagingRelationship = async (userAId, userBId) => {
  const [userA, userB] = await Promise.all([
    User.findById(userAId).select('role blockedUsers').lean(),
    User.findById(userBId).select('role isSuspended blockedUsers').lean(),
  ]);
  if (!userB || userB.isSuspended) return false;

  const aBlockedB = (userA?.blockedUsers || []).some((id) => String(id) === String(userBId));
  const bBlockedA = (userB?.blockedUsers || []).some((id) => String(id) === String(userAId));
  if (aBlockedB || bBlockedA) return false;

  if (userA?.role === 'admin' || userB.role === 'admin') return true;

  const appExists = await Application.exists({
    $or: [
      { worker: userAId, provider: userBId },
      { worker: userBId, provider: userAId },
    ],
  });
  if (appExists) return true;

  const taskExists = await Task.exists({
    $or: [
      { provider: userAId, assignedWorker: userBId },
      { provider: userBId, assignedWorker: userAId },
    ],
  });
  if (taskExists) return true;

  const priorMsg = await Message.exists({
    conversationId: Message.buildConversationId(userAId, userBId),
  });
  return Boolean(priorMsg);
};

const getConversations = async (req, res, next) => {
  try {
    const uid = String(req.user._id);
    const messages = await Message.find({
      $or: [{ sender: req.user._id }, { receiver: req.user._id }],
    })
      .populate('sender', 'fullName avatarUrl location accountType verificationStatus')
      .populate('receiver', 'fullName avatarUrl location accountType verificationStatus')
      .populate('task', 'title status')
      .sort({ createdAt: -1 })
      .lean();

    const convMap = new Map();
    for (const msg of messages) {
      const peer = String(msg.sender._id) === uid ? msg.receiver : msg.sender;
      const cid = msg.conversationId;
      if (!convMap.has(cid)) {
        convMap.set(cid, {
          conversationId: cid,
          peer,
          lastMessage: msg,
          unreadCount: 0,
        });
      }
      if (String(msg.receiver._id) === uid && !msg.readByReceiver) {
        convMap.get(cid).unreadCount += 1;
      }
    }

    // Also include eligible partners from active applications/assignments so users can start chats easily
    const apps = await Application.find({
      $or: [{ worker: req.user._id }, { provider: req.user._id }],
      status: { $in: ['Pending', 'Accepted'] },
    })
      .populate('worker', 'fullName avatarUrl location accountType verificationStatus')
      .populate('provider', 'fullName avatarUrl location accountType verificationStatus')
      .populate('task', 'title status')
      .lean();

    for (const app of apps) {
      if (!app.worker || !app.provider) continue;
      const peer = String(app.worker._id) === uid ? app.provider : app.worker;
      const cid = Message.buildConversationId(uid, peer._id);
      if (!convMap.has(cid)) {
        convMap.set(cid, {
          conversationId: cid,
          peer,
          lastMessage: null,
          relatedTask: app.task,
          unreadCount: 0,
        });
      }
    }

    res.json({
      success: true,
      conversations: Array.from(convMap.values()),
    });
  } catch (error) {
    next(error);
  }
};

const getMessagesWithPeer = async (req, res, next) => {
  try {
    const peerId = req.params.peerId;
    const allowed = await verifyMessagingRelationship(req.user._id, peerId);
    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: 'You can only message users you share an application or assigned task with.',
      });
    }

    const conversationId = Message.buildConversationId(req.user._id, peerId);

    // Mark incoming unread messages as read
    await Message.updateMany(
      {
        conversationId,
        receiver: req.user._id,
        readByReceiver: false,
      },
      {
        $set: { readByReceiver: true, readAt: new Date() },
      }
    );

    const messages = await Message.find({ conversationId })
      .populate('sender', 'fullName avatarUrl')
      .populate('task', 'title')
      .sort({ createdAt: 1 })
      .lean();

    const peer = await User.findById(peerId).select(
      'fullName avatarUrl location accountType verificationStatus averageRating'
    );

    res.json({
      success: true,
      conversationId,
      peer,
      messages,
    });
  } catch (error) {
    next(error);
  }
};

const sendMessage = async (req, res, next) => {
  try {
    const { receiverId, content, taskId } = req.body;
    if (!receiverId || !content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Receiver and message content are required.' });
    }
    if (String(receiverId) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'Cannot send a message to yourself.' });
    }

    const allowed = await verifyMessagingRelationship(req.user._id, receiverId);
    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: 'Messaging is restricted to users with an active application or task relationship.',
      });
    }

    const conversationId = Message.buildConversationId(req.user._id, receiverId);
    const created = await Message.create({
      conversationId,
      sender: req.user._id,
      receiver: receiverId,
      task: taskId || null,
      content: content.trim(),
    });

    const populated = await Message.findById(created._id)
      .populate('sender', 'fullName avatarUrl')
      .populate('receiver', 'fullName avatarUrl')
      .populate('task', 'title')
      .lean();

    if (ioRef) {
      ioRef.to(`user:${String(receiverId)}`).emit('message:new', populated);
      ioRef.to(`user:${String(req.user._id)}`).emit('message:new', populated);
    }

    await createNotification({
      user: receiverId,
      type: 'message',
      title: `New message from ${req.user.fullName}`,
      message: content.trim().slice(0, 90),
      link: `/dashboard/messages?peer=${req.user._id}`,
      relatedId: created._id,
    });

    res.status(201).json({
      success: true,
      message: populated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  setMessageSocketIO,
  getConversations,
  getMessagesWithPeer,
  sendMessage,
};
