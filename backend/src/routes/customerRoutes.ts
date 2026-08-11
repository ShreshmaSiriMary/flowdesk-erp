import { Router } from 'express';
import * as customerController from '../controllers/customerController';
import { authenticateToken } from '../middleware/auth';
import { authorizeRoles } from '../middleware/role';
import { validateRequest } from '../middleware/validate';
import { customerSchema } from '../validators/schemas';

const router = Router();

router.use(authenticateToken);

router.get('/', authorizeRoles('ADMIN', 'SALES', 'ACCOUNTS'), customerController.getCustomers);
router.get('/:id', authorizeRoles('ADMIN', 'SALES', 'ACCOUNTS'), customerController.getCustomerById);
router.post('/', authorizeRoles('ADMIN', 'SALES'), validateRequest(customerSchema), customerController.createCustomer);
router.put('/:id', authorizeRoles('ADMIN', 'SALES'), customerController.updateCustomer);
router.delete('/:id', authorizeRoles('ADMIN'), customerController.deleteCustomer);

export default router;
