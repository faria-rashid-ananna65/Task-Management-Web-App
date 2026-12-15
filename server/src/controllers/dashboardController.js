import Project from '../models/Project.js';
import Task from '../models/Task.js';

export const getDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const userProjects = await Project.find({
      $or: [{ owner: userId }, { 'members.user': userId }],
    }).select('_id');

    const projectIds = userProjects.map((p) => p._id);

    const [
      totalProjects,
      totalTasks,
      completedTasks,
      pendingTasks,
      overdueTasks,
      recentTasks,
      tasksByStatus,
      tasksByPriority,
      projectProgress,
    ] = await Promise.all([
      Project.countDocuments({ _id: { $in: projectIds } }),
      Task.countDocuments({ project: { $in: projectIds } }),
      Task.countDocuments({ project: { $in: projectIds }, status: 'completed' }),
      Task.countDocuments({
        project: { $in: projectIds },
        status: { $in: ['todo', 'in-progress', 'review'] },
      }),
      Task.countDocuments({
        project: { $in: projectIds },
        dueDate: { $lt: new Date() },
        status: { $ne: 'completed' },
      }),
      Task.find({ project: { $in: projectIds } })
        .populate('assignedTo', 'name avatar')
        .populate('project', 'name color')
        .sort('-updatedAt')
        .limit(10),
      Task.aggregate([
        { $match: { project: { $in: projectIds } } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Task.aggregate([
        { $match: { project: { $in: projectIds } } },
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
      Promise.all(
        projectIds.slice(0, 5).map(async (pid) => {
          const project = await Project.findById(pid);
          const total = await Task.countDocuments({ project: pid });
          const completed = await Task.countDocuments({ project: pid, status: 'completed' });
          return {
            _id: project._id,
            name: project.name,
            color: project.color,
            total,
            completed,
            percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
          };
        })
      ),
    ]);

    res.status(200).json({
      success: true,
      dashboard: {
        stats: {
          totalProjects,
          totalTasks,
          completedTasks,
          pendingTasks,
          overdueTasks,
        },
        recentTasks,
        tasksByStatus,
        tasksByPriority,
        projectProgress,
      },
    });
  } catch (error) {
    next(error);
  }
};
