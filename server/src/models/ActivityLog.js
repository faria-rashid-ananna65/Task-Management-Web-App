import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      enum: [
        'login', 'logout', 'register',
        'create_project', 'update_project', 'delete_project', 'archive_project',
        'create_task', 'update_task', 'delete_task',
        'role_change', 'user_block', 'user_unblock', 'user_delete',
        'admin_created', 'admin_deleted', 'password_reset',
        'send_message', 'delete_message',
        'settings_change',
      ],
      required: true,
    },
    details: {
      type: String,
      default: '',
    },
    targetUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    targetProject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
    },
    targetTask: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

activityLogSchema.index({ createdAt: -1 });
activityLogSchema.index({ user: 1, createdAt: -1 });
activityLogSchema.index({ action: 1 });

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
export default ActivityLog;
