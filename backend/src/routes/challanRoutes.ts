import { Router } from 'express';
import * as challanController from '../controllers/challanController';
import { authenticateToken } from '../middleware/auth';
import { authorizeRoles } from '../middleware/role';
import { validateRequest } from '../middleware/validate';
import { challanSchema } from '../validators/schemas';

const router = Router();

router.use(authenticateToken);

router.get('/', authorizeRoles('ADMIN', 'SALES', 'ACCOUNTS', 'WAREHOUSE'), challanController.getChallans);
router.get('/:id', authorizeRoles('ADMIN', 'SALES', 'ACCOUNTS', 'WAREHOUSE'), challanController.getChallanById);
router.post('/', authorizeRoles('ADMIN', 'SALES', 'ACCOUNTS'), validateRequest(challanSchema), challanController.createChallan);
router.post('/:id/confirm', authorizeRoles('ADMIN', 'SALES', 'ACCOUNTS'), challanController.confirmChallan);
router.post('/:id/cancel', authorizeRoles('ADMIN', 'SALES', 'ACCOUNTS'), challanController.cancelChallan);

export default router;
