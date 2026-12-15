import Task from '../models/Task.js';
import Project from '../models/Project.js';
import APIFeatures from '../utils/apiFeatures.js';
import { createNotification } from '../utils/notifications.js';

export const createTask = async (req, res, next) => {
  try {
    const { title, description, project, assignedTo, priority, dueDate, tags } = req.body;

    const projectDoc = await Project.findById(project);
    if (!projectDoc) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const task = await Task.create({
      title,
      description,
      project,
      assignedTo,
      createdBy: req.user._id,
      priority,
      dueDate,
      tags,
    });

    const populatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar');

    if (assignedTo && assignedTo !== req.user._id.toString()) {
      await createNotification({
        recipient: assignedTo,
        sender: req.user._id,
        type: 'task_assigned',
        message: `${req.user.name} assigned you task "${title}" in project "${projectDoc.name}"`,
        task: task._id,
        project: projectDoc._id,
      });
    }

    if (req.io) {
      req.io.to(`project:${project}`).emit('task:created', populatedTask);
    }

    res.status(201).json({ success: true, task: populatedTask });
  } catch (error) {
    next(error);
  }
};

export const getTasks = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.project) filter.project = req.query.project;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;
    if (req.query.assignedTo) filter.assignedTo = req.query.assignedTo;

    const userProjects = await Project.find({
      $or: [{ owner: req.user._id }, { 'members.user': req.user._id }],
    }).select('_id');

    filter.project = { $in: userProjects.map((p) => p._id) };

    const features = new APIFeatures(Task.find(filter), req.query)
      .search(['title', 'description'])
      .filter()
      .sort()
      .paginate();

    const tasks = await features.query
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('project', 'name color');

    const total = await Task.countDocuments(filter);

    res.status(200).json({
      success: true,
      tasks,
      total,
      page: features.page || 1,
      pages: Math.ceil(total / (features.limit || 20)),
    });
  } catch (error) {
    next(error);
  }
};

export const getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('project', 'name color members');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    res.status(200).json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const previousAssignedTo = task.assignedTo;
    const previousStatus = task.status;

    task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('project', 'name color');

    if (req.body.assignedTo && req.body.assignedTo !== previousAssignedTo?.toString()) {
      await createNotification({
        recipient: req.body.assignedTo,
        sender: req.user._id,
        type: 'task_assigned',
        message: `${req.user.name} assigned you task "${task.title}"`,
        task: task._id,
        project: task.project._id,
      });
    }

    if (req.body.status === 'completed' && previousStatus !== 'completed') {
      await createNotification({
        recipient: task.createdBy._id,
        sender: req.user._id,
        type: 'task_completed',
        message: `${req.user.name} completed task "${task.title}"`,
        task: task._id,
        project: task.project._id,
      });
    }

    if (req.io) {
      req.io.to(`project:${task.project._id}`).emit('task:updated', task);
    }

    res.status(200).json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    await task.deleteOne();

    if (req.io) {
      req.io.to(`project:${task.project}`).emit('task:deleted', { taskId: task._id });
    }

    res.status(200).json({ success: true, message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const getMyTasks = async (req, res, next) => {
  try {
    const features = new APIFeatures(
      Task.find({ assignedTo: req.user._id, status: { $ne: 'completed' } }),
      req.query
    )
      .sort()
      .paginate();

    const tasks = await features.query
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('project', 'name color');

    const total = await Task.countDocuments({
      assignedTo: req.user._id,
      status: { $ne: 'completed' },
    });

    res.status(200).json({
      success: true,
      tasks,
      total,
      page: features.page || 1,
      pages: Math.ceil(total / (features.limit || 20)),
    });
  } catch (error) {
    next(error);
  }
};

export const getUpcomingTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({
      assignedTo: req.user._id,
      dueDate: { $gte: new Date(), $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
      status: { $ne: 'completed' },
    })
      .populate('project', 'name color')
      .sort('dueDate')
      .limit(10);

    res.status(200).json({ success: true, tasks });
  } catch (error) {
    next(error);
  }
};
