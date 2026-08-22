import User from '../models/User.js';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import ActivityLog from '../models/ActivityLog.js';

export const getAdminDashboard = async (req, res, next) => {
  try {
    const [
      totalMembers, onlineMembers,
      totalProjects, activeProjects,
      totalTasks, completedTasks, pendingTasks, myAssignedTasks,
    ] = await Promise.all([
      User.countDocuments({ role: 'member' }),
      User.countDocuments({ role: 'member', isOnline: true }),
      Project.countDocuments(),
      Project.countDocuments({ isArchived: false }),
      Task.countDocuments(),
      Task.countDocuments({ status: 'completed' }),
      Task.countDocuments({ status: { $in: ['todo', 'in-progress', 'review'] } }),
      Task.countDocuments({ assignedTo: req.user._id }),
    ]);

    const recentActivity = await ActivityLog.find()
      .populate('user', 'name email role')
      .sort('-createdAt')
      .limit(15);

    const tasksByStatus = await Task.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const tasksByPriority = await Task.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]);

    res.status(200).json({
      success: true,
      dashboard: {
        stats: {
          totalMembers, onlineMembers,
          totalProjects, activeProjects,
          totalTasks, completedTasks, pendingTasks, myAssignedTasks,
        },
        recentActivity,
        tasksByStatus,
        tasksByPriority,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMembers = async (req, res, next) => {
  try {
    const { search } = req.query;
    const query = { role: 'member' };
    if (search) {
      const regex = new RegExp(search, 'i');
      query.$or = [{ name: regex }, { email: regex }];
    }
    const members = await User.find(query).select('-password').sort('-createdAt');
    res.status(200).json({ success: true, members });
  } catch (error) {
    next(error);
  }
};

export const getAdminProjects = async (req, res, next) => {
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

export const getAdminTasks = async (req, res, next) => {
  try {
    const { project, status, priority } = req.query;
    const query = {};
    if (project) query.project = project;
    if (status) query.status = status;
    if (priority) query.priority = priority;

    const tasks = await Task.find(query)
      .populate('project', 'name color')
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email')
      .sort('-createdAt');

    res.status(200).json({ success: true, tasks });
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    const updated = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('project', 'name color')
      .populate('assignedTo', 'name email avatar');

    res.status(200).json({ success: true, task: updated });
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    await task.deleteOne();
    res.status(200).json({ success: true, message: 'Task deleted' });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'owner') return res.status(403).json({ success: false, message: 'Cannot delete the owner' });

    await Task.deleteMany({ createdBy: user._id });
    await user.deleteOne();

    res.status(200).json({ success: true, message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};
