import express from 'express';
const router = express.Router();
import { protect } from '../middleware/auth.js';
import {
  getContacts,
  getMessages,
  sendMessage,
} from '../controllers/messageController.js';

router.use(protect);

router.get('/contacts', getContacts);
router.get('/:userId', getMessages);
router.post('/', sendMessage);

export default router;
