import Notification from '../models/Notification.js';

export const createNotification = async ({ recipient, sender, type, message, task, project }) => {
  try {
    const notification = await Notification.create({
      recipient,
      sender,
      type,
      message,
      task,
      project,
    });

    return notification;
  } catch (error) {
    console.error('Notification creation failed:', error.message);
    return null;
  }
};
