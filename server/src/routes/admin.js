import express from 'express';
const router = express.Router();
import { protect, verifyAdmin } from '../middleware/auth.js';
import {
  getAdminDashboard, getMembers, getAdminProjects, getAdminTasks,
  updateTask, deleteTask, deleteUser,
} from '../controllers/adminController.js';

router.use(protect, verifyAdmin);

router.get('/dashboard', getAdminDashboard);
router.get('/members', getMembers);
router.get('/projects', getAdminProjects);
router.get('/tasks', getAdminTasks);
router.put('/tasks/:id', updateTask);
router.delete('/tasks/:id', deleteTask);
router.delete('/users/:id', deleteUser);

export default router;
