import express from 'express';
const router = express.Router();
import { protect } from '../middleware/auth.js';
import {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  getMyTasks,
  getUpcomingTasks,
} from '../controllers/taskController.js';

router.use(protect);

router.route('/').get(getTasks).post(createTask);
router.get('/my-tasks', getMyTasks);
router.get('/upcoming', getUpcomingTasks);
router.route('/:id').get(getTask).put(updateTask).delete(deleteTask);

export default router;
