import MessageModel from '../models/Message.js';
import User from '../models/User.js';

export const getContacts = async (req, res, next) => {
  try {
    const messages = await MessageModel.aggregate([
      { $match: { $or: [{ sender: req.user._id }, { receiver: req.user._id }] } },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: {
            $cond: [{ $eq: ['$sender', req.user._id] }, '$receiver', '$sender'],
          },
          lastMessage: { $first: '$$ROOT' },
          unreadCount: {
            $sum: {
              $cond: [{ $and: [{ $eq: ['$receiver', req.user._id] }, { $eq: ['$isRead', false] }] }, 1, 0],
            },
          },
        },
      },
      { $sort: { 'lastMessage.createdAt': -1 } },
    ]);

    const contactIds = messages.map((m) => m._id);
    const users = await User.find({ _id: { $in: contactIds } }).select('name email avatar isOnline');

    const contacts = users.map((user) => {
      const msgData = messages.find((m) => m._id.toString() === user._id.toString());
      return {
        user,
        lastMessage: msgData?.lastMessage,
        unreadCount: msgData?.unreadCount || 0,
      };
    });

    res.status(200).json({ success: true, contacts });
  } catch (error) {
    next(error);
  }
};

export const getMessages = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const messages = await MessageModel.find({
      $or: [
        { sender: req.user._id, receiver: userId },
        { sender: userId, receiver: req.user._id },
      ],
    })
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar')
      .sort('createdAt');

    await MessageModel.updateMany(
      { sender: userId, receiver: req.user._id, isRead: false },
      { isRead: true }
    );

    res.status(200).json({ success: true, messages });
  } catch (error) {
    next(error);
  }
};

export const sendMessage = async (req, res, next) => {
  try {
    const { receiverId, text } = req.body;

    const message = await MessageModel.create({
      sender: req.user._id,
      receiver: receiverId,
      text,
    });

    const populatedMessage = await MessageModel.findById(message._id)
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar');

    if (req.io) {
      req.io.to(`user:${receiverId}`).emit('message:received', populatedMessage);
    }

    res.status(201).json({ success: true, message: populatedMessage });
  } catch (error) {
    next(error);
  }
};
