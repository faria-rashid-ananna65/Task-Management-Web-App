import User from '../models/User.js';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import ActivityLog from '../models/ActivityLog.js';
import { logActivity } from '../utils/activityLogger.js';

export const getOwnerDashboard = async (req, res, next) => {
  try {
    const [
      totalUsers, totalAdmins, totalMembers, onlineUsers,
      totalProjects, activeProjects, archivedProjects,
      totalTasks, completedTasks, pendingTasks,
    ] = await Promise.all([
      User.countDocuments({ role: { $ne: 'owner' } }),
      User.countDocuments({ role: 'admin' }),
      User.countDocuments({ role: 'member' }),
      User.countDocuments({ isOnline: true, role: { $ne: 'owner' } }),
      Project.countDocuments(),
      Project.countDocuments({ isArchived: false }),
      Project.countDocuments({ isArchived: true }),
      Task.countDocuments(),
      Task.countDocuments({ status: 'completed' }),
      Task.countDocuments({ status: { $in: ['todo', 'in-progress', 'review'] } }),
    ]);

    const recentUsers = await User.find({ role: { $ne: 'owner' } })
      .select('name email role isOnline createdAt')
      .sort('-createdAt')
      .limit(10);

    const recentActivity = await ActivityLog.find()
      .populate('user', 'name email role')
      .sort('-createdAt')
      .limit(20);

    const usersByRole = await User.aggregate([
      { $match: { role: { $ne: 'owner' } } },
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]);

    const tasksByStatus = await Task.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const projectsByStatus = await Project.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const dailyActiveUsers = await User.aggregate([
      { $match: { lastSeen: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$lastSeen' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    const monthlyStats = await ActivityLog.aggregate([
      { $match: { createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    res.status(200).json({
      success: true,
      dashboard: {
        stats: {
          totalUsers, totalAdmins, totalMembers, onlineUsers,
          totalProjects, activeProjects, archivedProjects,
          totalTasks, completedTasks, pendingTasks,
        },
        recentUsers,
        recentActivity,
        usersByRole,
        tasksByStatus,
        dailyActiveUsers,
        monthlyStats,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const { search, role, status, page = 1, limit = 20 } = req.query;
    const query = { role: { $ne: 'owner' } };

    if (search) {
      const regex = new RegExp(search, 'i');
      query.$or = [{ name: regex }, { email: regex }];
    }
    if (role) query.role = role;
    if (status === 'blocked') query.isBlocked = true;
    if (status === 'active') query.isBlocked = false;

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.status(200).json({ success: true, users, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

export const createAdmin = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password' });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    const admin = await User.create({ name, email, password, role: 'admin' });

    await logActivity({ user: req.user._id, action: 'admin_created', details: `Created admin: ${email}`, targetUser: admin._id });

    res.status(201).json({
      success: true,
      user: { _id: admin._id, name: admin.name, email: admin.email, role: admin.role },
    });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'owner') return res.status(403).json({ success: false, message: 'Cannot modify the owner' });

    const { name, email, role, isBlocked } = req.body;
    if (name) user.name = name;
    if (email) user.email = email;
    if (role && ['admin', 'member'].includes(role)) {
      const oldRole = user.role;
      user.role = role;
      await logActivity({ user: req.user._id, action: 'role_change', details: `Changed ${user.email} from ${oldRole} to ${role}`, targetUser: user._id });
    }
    if (typeof isBlocked === 'boolean') {
      user.isBlocked = isBlocked;
      await logActivity({ user: req.user._id, action: isBlocked ? 'user_block' : 'user_unblock', details: `${isBlocked ? 'Blocked' : 'Unblocked'} user: ${user.email}`, targetUser: user._id });
    }

    await user.save();
    res.status(200).json({ success: true, user: { _id: user._id, name: user.name, email: user.email, role: user.role, isBlocked: user.isBlocked } });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'owner') return res.status(403).json({ success: false, message: 'Cannot delete the owner' });

    await logActivity({ user: req.user._id, action: 'user_delete', details: `Deleted user: ${user.email}`, targetUser: user._id });

    await Task.deleteMany({ createdBy: user._id });
    await user.deleteOne();

    res.status(200).json({ success: true, message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};

export const resetUserPassword = async (req, res, next) => {
  try {
    const { newPassword } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'owner') return res.status(403).json({ success: false, message: 'Cannot reset owner password' });

    user.password = newPassword || 'Reset@123';
    await user.save();

    await logActivity({ user: req.user._id, action: 'password_reset', details: `Reset password for: ${user.email}`, targetUser: user._id });

    res.status(200).json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    next(error);
  }
};

export const getAllProjects = async (req, res, next) => {
  try {
    const projects = await Project.find()
      .populate('owner', 'name email role')
      .populate('members.user', 'name email role')
      .sort('-createdAt');

    const projectsWithStats = await Promise.all(
      projects.map(async (project) => {
        const tasks = await Task.find({ project: project._id });
        const total = tasks.length;
        const completed = tasks.filter((t) => t.status === 'completed').length;
        return {
          ...project.toObject(),
          totalTasks: total,
          completedTasks: completed,
          percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
        };
      })
    );

    res.status(200).json({ success: true, projects: projectsWithStats });
  } catch (error) {
    next(error);
  }
};

export const getAllTasks = async (req, res, next) => {
  try {
    const { project, status, priority } = req.query;
    const query = {};
    if (project) query.project = project;
    if (status) query.status = status;
    if (priority) query.priority = priority;

    const tasks = await Task.find(query)
      .populate('project', 'name color')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort('-createdAt');

    res.status(200).json({ success: true, tasks });
  } catch (error) {
    next(error);
  }
};

export const getActivityLogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const total = await ActivityLog.countDocuments();
    const logs = await ActivityLog.find()
      .populate('user', 'name email role')
      .populate('targetUser', 'name email')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.status(200).json({ success: true, logs, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};
