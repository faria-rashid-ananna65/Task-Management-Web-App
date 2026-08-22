import express from 'express';
const router = express.Router();
import { protect, verifyOwner } from '../middleware/auth.js';
import {
  getOwnerDashboard, getAllUsers, createAdmin, updateUser, deleteUser,
  resetUserPassword, getAllProjects, getAllTasks, getActivityLogs,
} from '../controllers/ownerController.js';

router.use(protect, verifyOwner);

router.get('/dashboard', getOwnerDashboard);
router.get('/users', getAllUsers);
router.post('/users/create-admin', createAdmin);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.put('/users/:id/reset-password', resetUserPassword);
router.get('/projects', getAllProjects);
router.get('/tasks', getAllTasks);
router.get('/activity-logs', getActivityLogs);

export default router;
