import Project from '../models/Project.js';
import Task from '../models/Task.js';
import User from '../models/User.js';
import { createNotification } from '../utils/notifications.js';

export const createProject = async (req, res, next) => {
  try {
    const { name, description, color, deadline } = req.body;

    const project = await Project.create({
      name,
      description,
      color,
      deadline,
      owner: req.user._id,
      members: [{ user: req.user._id, role: 'admin' }],
    });

    res.status(201).json({ success: true, project });
  } catch (error) {
    next(error);
  }
};

export const getProjects = async (req, res, next) => {
  try {
    const query = {
      $or: [{ owner: req.user._id }, { 'members.user': req.user._id }],
      isArchived: req.query.archived === 'true',
    };

    let dbQuery = Project.find(query)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      dbQuery = dbQuery.find({ $or: [{ name: searchRegex }, { description: searchRegex }] });
    }

    dbQuery = dbQuery.sort('-createdAt');

    const projects = await dbQuery;

    res.status(200).json({
      success: true,
      projects,
      total: projects.length,
    });
  } catch (error) {
    next(error);
  }
};

export const getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar isOnline');

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const isMember =
      project.owner._id.toString() === req.user._id.toString() ||
      project.members.some((m) => m.user._id.toString() === req.user._id.toString());

    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const tasks = await Task.find({ project: project._id })
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .sort('order');

    res.status(200).json({ success: true, project, tasks });
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    let project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    project = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    res.status(200).json({ success: true, project });
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the owner can delete this project' });
    }

    await Task.deleteMany({ project: project._id });
    await project.deleteOne();

    res.status(200).json({ success: true, message: 'Project deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const archiveProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    project.isArchived = !project.isArchived;
    await project.save();

    res.status(200).json({ success: true, project });
  } catch (error) {
    next(error);
  }
};

export const inviteMember = async (req, res, next) => {
  try {
    const { email, role } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const isAdmin =
      project.owner.toString() === req.user._id.toString() ||
      project.members.some(
        (m) => m.user.toString() === req.user._id.toString() && m.role === 'admin'
      );

    if (!isAdmin) {
      return res.status(403).json({ success: false, message: 'Only admins can invite members' });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found with this email' });
    }

    const isAlreadyMember = project.members.some(
      (m) => m.user.toString() === user._id.toString()
    );

    if (isAlreadyMember) {
      return res.status(400).json({ success: false, message: 'User is already a member' });
    }

    project.members.push({ user: user._id, role: role || 'member' });
    await project.save();

    await createNotification({
      recipient: user._id,
      sender: req.user._id,
      type: 'project_invite',
      message: `${req.user.name} invited you to project "${project.name}"`,
      project: project._id,
    });

    const updatedProject = await Project.findById(project._id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar isOnline');

    res.status(200).json({ success: true, project: updatedProject });
  } catch (error) {
    next(error);
  }
};

export const removeMember = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    if (project.owner.toString() === req.params.memberId) {
      return res.status(400).json({ success: false, message: 'Cannot remove the owner' });
    }

    project.members = project.members.filter(
      (m) => m.user.toString() !== req.params.memberId
    );
    await project.save();

    const updatedProject = await Project.findById(project._id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar isOnline');

    res.status(200).json({ success: true, project: updatedProject });
  } catch (error) {
    next(error);
  }
};
