import { Router } from 'express';
import * as followupController from '../controllers/followupController';
import { authenticateToken } from '../middleware/auth';
import { authorizeRoles } from '../middleware/role';
import { validateRequest } from '../middleware/validate';
import { followupSchema } from '../validators/schemas';

const router = Router();

router.use(authenticateToken);

router.get('/', authorizeRoles('ADMIN', 'SALES', 'ACCOUNTS'), followupController.listAllFollowups);
router.get('/upcoming', authorizeRoles('ADMIN', 'SALES', 'ACCOUNTS'), followupController.getUpcomingFollowups);
router.post('/', authorizeRoles('ADMIN', 'SALES'), validateRequest(followupSchema), followupController.addFollowup);

export default router;
