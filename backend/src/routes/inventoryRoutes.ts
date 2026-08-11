import { Router } from 'express';
import * as inventoryController from '../controllers/inventoryController';
import { authenticateToken } from '../middleware/auth';
import { authorizeRoles } from '../middleware/role';
import { validateRequest } from '../middleware/validate';
import { stockInSchema } from '../validators/schemas';

const router = Router();

router.use(authenticateToken);

router.get('/summary', authorizeRoles('ADMIN', 'WAREHOUSE', 'SALES', 'ACCOUNTS'), inventoryController.getSummary);
router.get('/movements', authorizeRoles('ADMIN', 'WAREHOUSE', 'SALES', 'ACCOUNTS'), inventoryController.getMovements);
router.post('/stock-in', authorizeRoles('ADMIN', 'WAREHOUSE'), validateRequest(stockInSchema), inventoryController.addStockIn);

export default router;
