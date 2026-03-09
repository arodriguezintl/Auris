import { Router } from 'express';
import { getRecords } from '../controllers/record.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { tenantMiddleware } from '../middlewares/tenant.middleware';

const router = Router();

// All records routes require authentication and tenant context
router.use(authenticate, tenantMiddleware);

router.get('/', getRecords);

export default router;
