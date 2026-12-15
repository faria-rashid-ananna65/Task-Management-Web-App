import express from 'express';
const router = express.Router();
import { protect } from '../middleware/auth.js';
import {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  archiveProject,
  inviteMember,
  removeMember,
} from '../controllers/projectController.js';

router.use(protect);

router.route('/').get(getProjects).post(createProject);
router.route('/:id').get(getProject).put(updateProject).delete(deleteProject);
router.put('/:id/archive', archiveProject);
router.post('/:id/invite', inviteMember);
router.delete('/:id/members/:memberId', removeMember);

export default router;
