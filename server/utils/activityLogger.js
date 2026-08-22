import ActivityLog from '../models/ActivityLog.js';

export const logActivity = async ({ user, action, details, targetUser, targetProject, targetTask, metadata }) => {
  try {
    await ActivityLog.create({
      user,
      action,
      details,
      targetUser,
      targetProject,
      targetTask,
      metadata,
    });
  } catch (error) {
    console.error('Activity log error:', error.message);
  }
};
