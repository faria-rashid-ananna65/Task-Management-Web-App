import Comment from '../models/Comment.js';
import Task from '../models/Task.js';
import { createNotification } from '../utils/notifications.js';

export const getComments = async (req, res, next) => {
  try {
    const comments = await Comment.find({ task: req.params.taskId })
      .populate('user', 'name email avatar')
      .populate('mentions', 'name email')
      .sort('-createdAt');

    res.status(200).json({ success: true, comments });
  } catch (error) {
    next(error);
  }
};

export const createComment = async (req, res, next) => {
  try {
    const { text, mentions } = req.body;

    const comment = await Comment.create({
      text,
      task: req.params.taskId,
      user: req.user._id,
      mentions: mentions || [],
    });

    const populatedComment = await Comment.findById(comment._id)
      .populate('user', 'name email avatar')
      .populate('mentions', 'name email');

    const task = await Task.findById(req.params.taskId);

    if (mentions && mentions.length > 0) {
      for (const userId of mentions) {
        if (userId !== req.user._id.toString()) {
          await createNotification({
            recipient: userId,
            sender: req.user._id,
            type: 'mention',
            message: `${req.user.name} mentioned you in a comment on "${task.title}"`,
            task: task._id,
            project: task.project,
          });
        }
      }
    }

    if (task.createdBy.toString() !== req.user._id.toString()) {
      await createNotification({
        recipient: task.createdBy,
        sender: req.user._id,
        type: 'comment',
        message: `${req.user.name} commented on "${task.title}"`,
        task: task._id,
        project: task.project,
      });
    }

    if (req.io) {
      req.io.to(`project:${task.project}`).emit('comment:created', populatedComment);
    }

    res.status(201).json({ success: true, comment: populatedComment });
  } catch (error) {
    next(error);
  }
};

export const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await comment.deleteOne();

    res.status(200).json({ success: true, message: 'Comment deleted' });
  } catch (error) {
    next(error);
  }
};
