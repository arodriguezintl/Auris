import { Router } from 'express';
import { getMessages, getMessageById, sendMessage, markAsRead } from '../controllers/message.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { tenantMiddleware } from '../middlewares/tenant.middleware';

const router = Router();

// All message routes require authentication and tenant context
router.use(authenticate, tenantMiddleware);

router.get('/', getMessages);
router.post('/', sendMessage);
router.get('/:id', getMessageById);
router.patch('/:id/read', markAsRead);

export default router;
