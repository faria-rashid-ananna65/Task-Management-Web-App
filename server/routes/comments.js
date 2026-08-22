import express from 'express';
const router = express.Router();
import { protect } from '../middleware/auth.js';
import {
  getComments,
  createComment,
  deleteComment,
} from '../controllers/commentController.js';

router.use(protect);

router.route('/:taskId').get(getComments).post(createComment);
router.delete('/:id', deleteComment);

export default router;
